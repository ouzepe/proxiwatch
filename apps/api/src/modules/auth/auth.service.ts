import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

import type {
  AuthResponse,
  ChangePasswordInput,
  LoginInput,
  Me,
  ProfileUpdateInput,
  RegisterInput,
  ResetPasswordInput,
  User,
  UserSettings,
} from '@proxiwatch/shared';
import { and, desc, eq, gt, isNull, ne, sql } from 'drizzle-orm';
import type { Request } from 'express';

import { env } from '../../config/env.js';
import { db } from '../../db/client.js';
import {
  alerts,
  guardians,
  missingReports,
  news,
  newsBookmarks,
  notifications,
  passwordResets,
  sessions,
  userSettings,
  users,
} from '../../db/schema.js';
import { parseTtl, signAccessToken } from '../../lib/jwt.js';
import { logger } from '../../lib/logger.js';
import { sendEmail } from '../../lib/mailer.js';
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from '../../lib/password.js';
import { absoluteUrl } from '../../lib/urls.js';
import { HttpError } from '../../middleware/error.js';

const ACCESS_TTL_S = parseTtl(env.JWT_ACCESS_TTL);
const REFRESH_TTL_MS = env.JWT_REFRESH_TTL_DAYS * 86_400_000;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const normalizePhone = (phone: string) => phone.replace(/[^\d+]/g, '');

type UserRow = typeof users.$inferSelect;

const EMAIL_TAKEN = 'Cette adresse e-mail est déjà utilisée par un autre compte. Choisissez-en une autre, ou connectez-vous si c’est la vôtre.';
const PHONE_TAKEN = 'Ce numéro de téléphone est déjà utilisé par un autre compte. Indiquez un autre numéro.';

const isUniqueViolation = (err: unknown) =>
  typeof err === 'object' && err !== null && 'code' in err && (err as { code: unknown }).code === '23505';

/** Traduit une violation d'index unique (inscription ou modification simultanée) en message clair. */
function uniqueToHttp(err: unknown): never {
  if (isUniqueViolation(err)) {
    const constraint = String((err as { constraint_name?: string }).constraint_name ?? '');
    if (constraint.includes('phone')) throw new HttpError(409, 'phone_taken', PHONE_TAKEN);
    throw new HttpError(409, 'email_taken', EMAIL_TAKEN);
  }
  throw err;
}
type SettingsRow = typeof userSettings.$inferSelect;

export const toUser = (req: Request, u: UserRow): User => ({
  id: u.id,
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  phone: u.phone,
  avatarUrl: absoluteUrl(req, u.avatarUrl),
  verified: u.verified,
});

export const toSettings = (s: SettingsRow): UserSettings => ({
  radiusKm: s.radiusKm,
  notifyPush: s.notifyPush,
  notifySms: s.notifySms,
  notifyEmail: s.notifyEmail,
  alertTypes: s.alertTypes,
  silentSos: s.silentSos,
  locationSharing: s.locationSharing,
  biometricUnlock: s.biometricUnlock,
});

/** Crée une session (refresh token aléatoire, seul son hash est stocké). */
async function openSession(req: Request, userId: string) {
  const refreshToken = randomBytes(48).toString('base64url');
  await db.insert(sessions).values({
    userId,
    refreshTokenHash: sha256(refreshToken),
    userAgent: req.get('user-agent')?.slice(0, 300) ?? null,
    deviceName: req.get('x-device-name')?.slice(0, 80) ?? null,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });
  return { accessToken: signAccessToken(userId, env.JWT_ACCESS_SECRET, ACCESS_TTL_S), refreshToken, expiresIn: ACCESS_TTL_S };
}

async function loadMe(req: Request, userId: string): Promise<Me> {
  const [row] = await db
    .select({ user: users, settings: userSettings })
    .from(users)
    .innerJoin(userSettings, eq(userSettings.userId, users.id))
    .where(eq(users.id, userId));
  if (!row) throw new HttpError(401, 'unauthorized', 'Compte introuvable');
  return { user: toUser(req, row.user), settings: toSettings(row.settings) };
}

export async function register(req: Request, input: RegisterInput): Promise<AuthResponse> {
  const email = input.email.trim().toLowerCase();
  const phone = normalizePhone(input.phone);

  const [taken] = await db
    .select({ email: users.email, phone: users.phone })
    .from(users)
    .where(sql`lower(${users.email}) = ${email} OR ${users.phone} = ${phone}`)
    .limit(1);
  if (taken) {
    if (taken.email.toLowerCase() === email) throw new HttpError(409, 'email_taken', EMAIL_TAKEN);
    throw new HttpError(409, 'phone_taken', PHONE_TAKEN);
  }

  const passwordHash = await hashPassword(input.password);
  const userId = await db
    .transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          email,
          phone,
          passwordHash,
          termsAcceptedAt: new Date(),
        })
        .returning({ id: users.id });
      await tx.insert(userSettings).values({ userId: user!.id });
      return user!.id;
    })
    // Inscription simultanée avec le même e-mail ou numéro : index unique.
    .catch(uniqueToHttp);
  logger.info({ userId }, 'Nouveau compte enregistré');

  const tokens = await openSession(req, userId);
  return { ...tokens, ...(await loadMe(req, userId)) };
}

export async function login(req: Request, input: LoginInput): Promise<AuthResponse> {
  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(sql`lower(${users.email}) = ${input.email.trim().toLowerCase()}`)
    .limit(1);
  // Même travail de hachage que l'e-mail existe ou non.
  const ok = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  if (!user || !ok) throw new HttpError(401, 'invalid_credentials', 'E-mail ou mot de passe incorrect. Vérifiez vos identifiants (attention aux majuscules du mot de passe).');

  const tokens = await openSession(req, user.id);
  return { ...tokens, ...(await loadMe(req, user.id)) };
}

/** Rotation : l'ancien refresh token est révoqué et remplacé. */
export async function refresh(req: Request, refreshToken: string) {
  const hash = sha256(refreshToken);
  const [session] = await db
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.refreshTokenHash, hash), isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date())))
    .returning({ userId: sessions.userId });
  if (!session) throw new HttpError(401, 'invalid_refresh_token', 'Session expirée, reconnectez-vous');
  return openSession(req, session.userId);
}

export async function logout(refreshToken: string) {
  await db
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(sessions.refreshTokenHash, sha256(refreshToken)), isNull(sessions.revokedAt)));
}

export const me = loadMe;

// --- Unicité de l'e-mail ---

/** Vrai si aucun autre compte n'utilise cette adresse (insensible à la casse). */
export async function isEmailAvailable(email: string, exceptUserId?: string): Promise<boolean> {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`, exceptUserId ? ne(users.id, exceptUserId) : undefined))
    .limit(1);
  return !row;
}

// --- Infos du compte ---

export async function updateProfile(req: Request, userId: string, input: ProfileUpdateInput): Promise<User> {
  const email = input.email.trim().toLowerCase();
  const phone = normalizePhone(input.phone);
  if (input.avatarUrl && !input.avatarUrl.startsWith('/uploads/')) {
    throw new HttpError(400, 'invalid_photo', 'Photo invalide : envoyez-la d’abord avec /v1/uploads');
  }

  const [taken] = await db
    .select({ email: users.email })
    .from(users)
    .where(and(ne(users.id, userId), sql`(lower(${users.email}) = ${email} OR ${users.phone} = ${phone})`))
    .limit(1);
  if (taken) {
    throw taken.email.toLowerCase() === email
      ? new HttpError(409, 'email_taken', 'Cette adresse e-mail est déjà utilisée par un autre compte. Choisissez-en une autre.')
      : new HttpError(409, 'phone_taken', PHONE_TAKEN);
  }

  const [current] = await db.select({ email: users.email }).from(users).where(eq(users.id, userId));
  if (!current) throw new HttpError(401, 'unauthorized', 'Compte introuvable');

  const [row] = await db
    .update(users)
    .set({
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email,
      phone,
      // Nouvelle adresse : elle devra être vérifiée à nouveau.
      ...(current.email.toLowerCase() !== email ? { verified: false } : {}),
      ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
    })
    .where(eq(users.id, userId))
    .returning()
    .catch(uniqueToHttp);
  return toUser(req, row!);
}

// --- Mot de passe ---

async function checkPassword(userId: string, password: string, code = 'wrong_password') {
  const [u] = await db.select({ hash: users.passwordHash }).from(users).where(eq(users.id, userId));
  if (!u) throw new HttpError(401, 'unauthorized', 'Compte introuvable');
  if (!(await verifyPassword(password, u.hash))) {
    throw new HttpError(400, code, 'Mot de passe incorrect. Vérifiez votre saisie (attention aux majuscules).');
  }
}

const revokeAllSessions = (userId: string) =>
  db.update(sessions).set({ revokedAt: new Date() }).where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));

/** Change le mot de passe, déconnecte les autres appareils et renvoie une nouvelle session pour celui-ci. */
export async function changePassword(req: Request, userId: string, input: ChangePasswordInput) {
  await checkPassword(userId, input.currentPassword);
  await db.update(users).set({ passwordHash: await hashPassword(input.newPassword) }).where(eq(users.id, userId));
  await revokeAllSessions(userId);
  return openSession(req, userId);
}

const RESET_TTL_MS = 15 * 60_000;
const RESET_MAX_ATTEMPTS = 5;
const codeHash = (userId: string, code: string) => sha256(`${userId}:${code}`);

/** Envoie un code à 6 chiffres par e-mail. Réponse identique que le compte existe ou non. */
export async function forgotPassword(email: string): Promise<void> {
  const [user] = await db
    .select({ id: users.id, firstName: users.firstName, email: users.email })
    .from(users)
    .where(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`);
  if (!user) {
    logger.info('Mot de passe oublié : aucun compte pour cette adresse');
    return;
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  await db
    .update(passwordResets)
    .set({ usedAt: new Date() })
    .where(and(eq(passwordResets.userId, user.id), isNull(passwordResets.usedAt)));
  await db.insert(passwordResets).values({
    userId: user.id,
    codeHash: codeHash(user.id, code),
    expiresAt: new Date(Date.now() + RESET_TTL_MS),
  });
  await sendEmail({
    to: user.email,
    subject: 'Votre code ProxiWatch',
    text: `Bonjour ${user.firstName},\n\nVotre code pour choisir un nouveau mot de passe : ${code}\nIl est valable 15 minutes.\n\nSi vous n’êtes pas à l’origine de cette demande, ignorez ce message.`,
  });
}

/** Vérifie le code, enregistre le nouveau mot de passe et connecte l'utilisateur. */
export async function resetPassword(req: Request, input: ResetPasswordInput): Promise<AuthResponse> {
  const invalid = new HttpError(400, 'invalid_code', 'Code invalide ou expiré. Demandez un nouveau code.');
  const [user] = await db.select({ id: users.id }).from(users).where(sql`lower(${users.email}) = ${input.email}`);
  if (!user) throw invalid;

  const [reset] = await db
    .select()
    .from(passwordResets)
    .where(and(eq(passwordResets.userId, user.id), isNull(passwordResets.usedAt), gt(passwordResets.expiresAt, new Date())))
    .orderBy(desc(passwordResets.createdAt))
    .limit(1);
  if (!reset) throw invalid;
  if (reset.attempts >= RESET_MAX_ATTEMPTS) {
    throw new HttpError(400, 'too_many_attempts', 'Trop d’essais avec ce code. Demandez-en un nouveau.');
  }

  const expected = Buffer.from(reset.codeHash, 'hex');
  const given = Buffer.from(codeHash(user.id, input.code), 'hex');
  if (!timingSafeEqual(expected, given)) {
    await db.update(passwordResets).set({ attempts: reset.attempts + 1 }).where(eq(passwordResets.id, reset.id));
    const left = RESET_MAX_ATTEMPTS - reset.attempts - 1;
    throw new HttpError(
      400,
      'wrong_code',
      left > 0 ? `Code incorrect. Il vous reste ${left} essai${left > 1 ? 's' : ''}.` : 'Code incorrect. Demandez un nouveau code.',
    );
  }

  await db.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.id, reset.id));
  await db.update(users).set({ passwordHash: await hashPassword(input.password) }).where(eq(users.id, user.id));
  await revokeAllSessions(user.id);
  const tokens = await openSession(req, user.id);
  return { ...tokens, ...(await loadMe(req, user.id)) };
}

// --- Données personnelles ---

/** Suppression définitive : toutes les données liées partent en cascade. */
export async function deleteAccount(userId: string, password: string): Promise<void> {
  await checkPassword(userId, password);
  await db.delete(users).where(eq(users.id, userId));
  logger.info({ userId }, 'Compte supprimé à la demande de l’utilisateur');
}

/** Export RGPD : toutes les données du compte, au format JSON. */
export async function exportData(req: Request, userId: string) {
  const me = await loadMe(req, userId);
  const [g, a, m, n, b, notif, s] = await Promise.all([
    db.select().from(guardians).where(eq(guardians.userId, userId)),
    db
      .select({ id: alerts.id, status: alerts.status, silent: alerts.silent, addressLabel: alerts.addressLabel, startedAt: alerts.startedAt, endedAt: alerts.endedAt })
      .from(alerts)
      .where(eq(alerts.userId, userId)),
    db
      .select({ id: missingReports.id, firstName: missingReports.firstName, lastName: missingReports.lastName, status: missingReports.status, lastSeenLabel: missingReports.lastSeenLabel, createdAt: missingReports.createdAt })
      .from(missingReports)
      .where(eq(missingReports.reporterId, userId)),
    db.select({ id: news.id, title: news.title, category: news.category, publishedAt: news.publishedAt }).from(news).where(eq(news.authorId, userId)),
    db.select({ newsId: newsBookmarks.newsId, createdAt: newsBookmarks.createdAt }).from(newsBookmarks).where(eq(newsBookmarks.userId, userId)),
    db.select({ title: notifications.title, createdAt: notifications.createdAt, readAt: notifications.readAt }).from(notifications).where(eq(notifications.userId, userId)),
    db
      .select({ deviceName: sessions.deviceName, userAgent: sessions.userAgent, createdAt: sessions.createdAt, revokedAt: sessions.revokedAt })
      .from(sessions)
      .where(eq(sessions.userId, userId)),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    account: me.user,
    settings: me.settings,
    guardians: g.map(({ userId: _u, guardianUserId: _g, ...rest }) => rest),
    alerts: a,
    missingReports: m,
    sharedNews: n,
    savedNews: b,
    notifications: notif,
    sessions: s,
  };
}
