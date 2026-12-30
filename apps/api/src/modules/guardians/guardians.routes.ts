import { guardianInputSchema, phoneSchema, type Guardian } from '@proxiwatch/shared';
import { and, asc, eq, sql } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';

import { db } from '../../db/client.js';
import { guardians, users } from '../../db/schema.js';
import { sendGuardianInvite } from '../../lib/guardian-messages.js';
import { logger } from '../../lib/logger.js';
import { idParamsSchema } from '../../lib/query.js';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error.js';
import { validate } from '../../middleware/validate.js';

type Row = typeof guardians.$inferSelect;

const toGuardian = (g: Row): Guardian => ({
  id: g.id,
  name: g.name,
  relation: g.relation,
  email: g.email,
  phone: g.phone,
  notifySms: g.notifySms,
  notifyEmail: g.notifyEmail,
  inviteStatus: g.inviteStatus,
});

/** Modification partielle (ex. un seul canal) ; la règle SMS ⇒ numéro est revérifiée après fusion. */
const guardianPatchSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    relation: z.string().trim().min(1).max(40),
    email: z.string().trim().toLowerCase().pipe(z.email('Adresse e-mail invalide')),
    phone: phoneSchema.nullable(),
    notifySms: z.boolean(),
    notifyEmail: z.boolean(),
  })
  .partial();

async function findOwned(userId: string, id: string): Promise<Row> {
  const [row] = await db.select().from(guardians).where(and(eq(guardians.id, id), eq(guardians.userId, userId)));
  if (!row) throw new HttpError(404, 'guardian_not_found', 'Gardien introuvable');
  return row;
}

/** Compte ProxiWatch existant pour cet e-mail (le gardien pourra alors être prévenu par push). */
async function accountIdFor(email: string): Promise<string | null> {
  const [u] = await db.select({ id: users.id }).from(users).where(sql`lower(${users.email}) = ${email.toLowerCase()}`);
  return u?.id ?? null;
}

export const guardianRoutes = Router();
guardianRoutes.use('/guardians', requireAuth);

guardianRoutes.get('/guardians', async (req, res) => {
  const rows = await db
    .select()
    .from(guardians)
    .where(eq(guardians.userId, currentUserId(req)))
    .orderBy(asc(guardians.createdAt));
  res.json(rows.map(toGuardian));
});

guardianRoutes.post('/guardians', validate({ body: guardianInputSchema }), async (req, res) => {
  const userId = currentUserId(req);
  const input = req.body as z.infer<typeof guardianInputSchema>;
  const [dup] = await db
    .select({ id: guardians.id })
    .from(guardians)
    .where(and(eq(guardians.userId, userId), sql`lower(${guardians.email}) = ${input.email}`));
  if (dup) throw new HttpError(409, 'guardian_exists', 'Ce proche est déjà dans vos gardiens avec cette adresse e-mail. Modifiez-le plutôt que de l’ajouter à nouveau.');

  const [row] = await db
    .insert(guardians)
    .values({ ...input, userId, guardianUserId: await accountIdFor(input.email), inviteStatus: 'pending' })
    .returning();
  void sendGuardianInvite(row!).catch((err) => logger.error({ err, guardianId: row!.id }, 'Invitation gardien non envoyée'));
  res.status(201).json(toGuardian(row!));
});

guardianRoutes.patch('/guardians/:id', validate({ params: idParamsSchema, body: guardianPatchSchema }), async (req, res) => {
  const userId = currentUserId(req);
  const current = await findOwned(userId, req.params.id as string);
  const patch = req.body as z.infer<typeof guardianPatchSchema>;
  const merged = { ...current, ...patch };
  if (merged.notifySms && !merged.phone) {
    throw new HttpError(400, 'sms_requires_phone', 'Ajoutez un numéro pour activer les SMS');
  }
  if (patch.email && patch.email.toLowerCase() !== current.email.toLowerCase()) {
    const [dup] = await db
      .select({ id: guardians.id })
      .from(guardians)
      .where(and(eq(guardians.userId, userId), sql`lower(${guardians.email}) = ${patch.email.toLowerCase()}`));
    if (dup) throw new HttpError(409, 'guardian_exists', 'Un autre de vos gardiens utilise déjà cette adresse e-mail. Choisissez-en une autre.');
  }
  const [row] = await db
    .update(guardians)
    .set({
      ...patch,
      ...(patch.email ? { guardianUserId: await accountIdFor(patch.email) } : {}),
      notifySms: merged.notifySms && merged.phone !== null,
    })
    .where(and(eq(guardians.id, current.id), eq(guardians.userId, userId)))
    .returning();
  res.json(toGuardian(row!));
});

guardianRoutes.delete('/guardians/:id', validate({ params: idParamsSchema }), async (req, res) => {
  const userId = currentUserId(req);
  const current = await findOwned(userId, req.params.id as string);
  await db.delete(guardians).where(and(eq(guardians.id, current.id), eq(guardians.userId, userId)));
  res.status(204).end();
});

guardianRoutes.post('/guardians/:id/resend-invite', validate({ params: idParamsSchema }), async (req, res) => {
  const current = await findOwned(currentUserId(req), req.params.id as string);
  await sendGuardianInvite(current);
  res.status(202).json(toGuardian(current));
});
