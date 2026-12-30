import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  customType,
  index,
  integer,
  pgSchema,
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/**
 * Toutes les tables de ProxiWatch vivent dans le schéma `app`.
 * Ce schéma n'est PAS exposé par l'API REST automatique de Supabase (PostgREST) :
 * seules notre API et ses règles métier peuvent lire ou écrire ces données.
 *
 * Défense en profondeur : RLS activé sur chaque table, sans aucune policy.
 * Les rôles Supabase `anon` / `authenticated` n'ont donc accès à aucune ligne même si le
 * schéma venait à être exposé. Notre API se connecte avec un rôle BYPASSRLS (non concerné).
 *
 * Les énumérations et les limites suivent les schémas zod de `@proxiwatch/shared`.
 */
export const app = pgSchema('app');

/**
 * Point WGS 84 (PostGIS). Les distances calculées sont en mètres.
 * Écriture : sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography`
 * Lecture  : ST_Y(col::geometry) = lat, ST_X(col::geometry) = lng
 */
const geographyPoint = customType<{ data: string }>({
  dataType: () => 'geography(Point,4326)',
});

const createdAt = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// --- Énumérations ---

export const alertStatus = app.enum('alert_status', ['active', 'closed', 'cancelled']);
export const alertType = app.enum('alert_type', ['danger', 'missing', 'found']);
export const guardianInviteStatus = app.enum('guardian_invite_status', [
  'pending',
  'accepted',
  'declined',
]);
export const missingStatus = app.enum('missing_status', ['searching', 'found', 'closed']);
export const newsCategory = app.enum('news_category', ['security', 'traffic', 'event', 'weather', 'community']);
export const notificationType = app.enum('notification_type', [
  'alert_nearby',
  'missing_new',
  'missing_found',
  'guardian_accepted',
  'search_extended',
  'missing_seen',
]);

// --- Utilisateurs ---

export const users = app.table(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    passwordHash: text('password_hash').notNull(),
    avatarUrl: text('avatar_url'),
    verified: boolean('verified').notNull().default(false),
    termsAcceptedAt: timestamp('terms_accepted_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('users_email_unique').on(sql`lower(${t.email})`),
    uniqueIndex('users_phone_unique').on(t.phone),
  ],
).enableRLS();

export const userSettings = app.table(
  'user_settings',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    radiusKm: smallint('radius_km').notNull().default(2),
    notifyPush: boolean('notify_push').notNull().default(true),
    notifySms: boolean('notify_sms').notNull().default(true),
    notifyEmail: boolean('notify_email').notNull().default(false),
    alertTypes: alertType('alert_types')
      .array()
      .notNull()
      .default(sql`'{danger,missing,found}'::app.alert_type[]`),
    silentSos: boolean('silent_sos').notNull().default(false),
    locationSharing: boolean('location_sharing').notNull().default(true),
    biometricUnlock: boolean('biometric_unlock').notNull().default(false),
    updatedAt: updatedAt(),
  },
  (t) => [check('user_settings_radius_km_check', sql`${t.radiusKm} BETWEEN 1 AND 20`)],
).enableRLS();

/**
 * Sessions (un refresh token par appareil connecté).
 * Seul le hash SHA-256 du token est stocké ; la rotation remplace la ligne à chaque refresh.
 * Supprimer / révoquer une ligne déconnecte l'appareil correspondant.
 */
export const sessions = app.table(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    refreshTokenHash: text('refresh_token_hash').notNull(),
    /** Libellé lisible de l'appareil (ex. « iPhone de Léa »). */
    deviceName: text('device_name'),
    userAgent: text('user_agent'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex('sessions_refresh_token_hash_unique').on(t.refreshTokenHash),
    index('sessions_user_id_idx').on(t.userId),
    index('sessions_expires_at_idx').on(t.expiresAt),
  ],
).enableRLS();

/** Dernière position de veille, arrondie par l'API (WATCH_POSITION_PRECISION_M). */
export const userPositions = app.table(
  'user_positions',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    position: geographyPoint('position').notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [index('user_positions_position_idx').using('gist', t.position)],
).enableRLS();

// --- Gardiens ---

export const guardians = app.table(
  'guardians',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Compte ProxiWatch du gardien, s'il en a un. */
    guardianUserId: uuid('guardian_user_id').references(() => users.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    relation: text('relation').notNull().default(''),
    phone: text('phone'),
    /** Obligatoire : invitation et alertes envoyées par e-mail. */
    email: text('email').notNull(),
    notifySms: boolean('notify_sms').notNull().default(true),
    notifyEmail: boolean('notify_email').notNull().default(false),
    inviteStatus: guardianInviteStatus('invite_status').notNull().default('pending'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('guardians_user_id_idx').on(t.userId),
    index('guardians_guardian_user_id_idx').on(t.guardianUserId),
  ],
).enableRLS();

// --- Alertes SOS ---

export const alerts = app.table(
  'alerts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    status: alertStatus('status').notNull().default('active'),
    silent: boolean('silent').notNull().default(false),
    /** Position courante ; remise à NULL par la purge (ALERT_LOCATION_RETENTION_HOURS). */
    position: geographyPoint('position'),
    addressLabel: text('address_label'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (t) => [
    // Une seule alerte active à la fois par utilisateur.
    uniqueIndex('alerts_one_active_per_user')
      .on(t.userId)
      .where(sql`${t.status} = 'active'`),
    index('alerts_user_id_started_at_idx').on(t.userId, t.startedAt),
    index('alerts_active_position_idx')
      .using('gist', t.position)
      .where(sql`${t.status} = 'active'`),
    index('alerts_ended_at_idx').on(t.endedAt),
  ],
).enableRLS();

/** Trajet pendant une alerte ; lignes supprimées 48 h après la clôture. */
export const alertPositions = app.table(
  'alert_positions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    alertId: uuid('alert_id')
      .notNull()
      .references(() => alerts.id, { onDelete: 'cascade' }),
    position: geographyPoint('position').notNull(),
    recordedAt: timestamp('recorded_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('alert_positions_alert_id_recorded_at_idx').on(t.alertId, t.recordedAt)],
).enableRLS();

// --- Disparitions ---

export const missingReports = app.table(
  'missing_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    reporterId: uuid('reporter_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    firstName: text('first_name').notNull(),
    lastName: text('last_name'),
    age: integer('age').notNull(),
    summary: text('summary').notNull().default(''),
    physicalDescription: text('physical_description').notNull().default(''),
    description: text('description').notNull().default(''),
    extraInfo: text('extra_info'),
    photoUrl: text('photo_url'),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull(),
    lastSeenLabel: text('last_seen_label').notNull(),
    lastSeenPosition: geographyPoint('last_seen_position').notNull(),
    searchRadiusKm: real('search_radius_km').notNull().default(2),
    status: missingStatus('status').notNull().default('searching'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index('missing_reports_reporter_id_idx').on(t.reporterId),
    index('missing_reports_status_created_at_idx').on(t.status, t.createdAt),
    index('missing_reports_position_idx').using('gist', t.lastSeenPosition),
    check('missing_reports_age_check', sql`${t.age} BETWEEN 0 AND 120`),
    check('missing_reports_search_radius_km_check', sql`${t.searchRadiusKm} > 0`),
  ],
).enableRLS();

// --- Notifications ---

export const notifications = app.table(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: notificationType('type').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    /** Alerte, annonce ou gardien concerné selon `type` (pas de clé étrangère). */
    targetId: uuid('target_id'),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    index('notifications_user_id_created_at_idx').on(t.userId, t.createdAt),
    index('notifications_unread_idx')
      .on(t.userId)
      .where(sql`${t.readAt} IS NULL`),
  ],
).enableRLS();

// --- Actualités locales ---

export const news = app.table(
  'news',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Auteur quand l'info est partagée par un utilisateur ; NULL pour une source officielle. */
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'set null' }),
    category: newsCategory('category').notNull(),
    title: text('title').notNull(),
    summary: text('summary'),
    source: text('source').notNull(),
    periodLabel: text('period_label'),
    /** NULL : l'info concerne tout le secteur (météo…). */
    position: geographyPoint('position'),
    photoUrl: text('photo_url'),
    featured: boolean('featured').notNull().default(false),
    isWarning: boolean('is_warning').notNull().default(false),
    anonymous: boolean('anonymous').notNull().default(false),
    publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: createdAt(),
  },
  (t) => [
    index('news_published_at_idx').on(t.publishedAt),
    index('news_position_idx').using('gist', t.position),
    check('news_title_length_check', sql`char_length(${t.title}) BETWEEN 3 AND 160`),
  ],
).enableRLS();

/** Actualités enregistrées (signet) par chaque utilisateur. */
export const newsBookmarks = app.table(
  'news_bookmarks',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    newsId: uuid('news_id')
      .notNull()
      .references(() => news.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.newsId] })],
).enableRLS();

/**
 * Codes de réinitialisation du mot de passe (« Mot de passe oublié »).
 * Seul le hash du code à 6 chiffres est stocké ; il expire après 15 minutes et 5 essais.
 */
export const passwordResets = app.table(
  'password_resets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    codeHash: text('code_hash').notNull(),
    attempts: smallint('attempts').notNull().default(0),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index('password_resets_user_id_idx').on(t.userId)],
).enableRLS();
