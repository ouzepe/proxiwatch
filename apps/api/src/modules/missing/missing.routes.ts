import { latLngSchema, missingReportInputSchema, missingStatusUpdateSchema, type MissingReport, type MissingReportInput } from '@proxiwatch/shared';
import { and, asc, eq, sql } from 'drizzle-orm';
import { Router, type Request } from 'express';
import { z } from 'zod';

import { db } from '../../db/client.js';
import { missingReports, notifications, users } from '../../db/schema.js';
import { distanceFrom, latOf, lngOf, point, within } from '../../lib/geo.js';
import { idParamsSchema, originQuerySchema, type OriginQuery } from '../../lib/query.js';
import { absoluteUrl } from '../../lib/urls.js';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error.js';
import { validate } from '../../middleware/validate.js';

const listQuerySchema = originQuerySchema.extend({ scope: z.enum(['nearby', 'all']).default('nearby') });

const columns = (origin: OriginQuery) => ({
  row: missingReports,
  lat: latOf(missingReports.lastSeenPosition),
  lng: lngOf(missingReports.lastSeenPosition),
  distanceM: distanceFrom(missingReports.lastSeenPosition, origin),
});

type Selected = { row: typeof missingReports.$inferSelect; lat: number; lng: number; distanceM: number };

const toReport = (req: Request, { row: m, lat, lng, distanceM }: Selected): MissingReport => ({
  id: m.id,
  firstName: m.firstName,
  lastName: m.lastName,
  age: m.age,
  summary: m.summary,
  physicalDescription: m.physicalDescription,
  description: m.description,
  extraInfo: m.extraInfo,
  photoUrl: absoluteUrl(req, m.photoUrl),
  lastSeenAt: m.lastSeenAt.toISOString(),
  lastSeenLabel: m.lastSeenLabel,
  lastSeenPosition: { lat: Number(lat), lng: Number(lng) },
  searchRadiusKm: m.searchRadiusKm,
  distanceM: Number(distanceM),
  status: m.status,
  mine: m.reporterId === currentUserId(req),
});

export const missingRoutes = Router();
missingRoutes.use('/missing', requireAuth);

missingRoutes.get('/missing', validate({ query: listQuerySchema }), async (req, res) => {
  const q = req.query as unknown as z.infer<typeof listQuerySchema>;
  const rows = await db
    .select(columns(q))
    .from(missingReports)
    .where(
      and(
        eq(missingReports.status, 'searching'),
        q.scope === 'nearby' ? within(missingReports.lastSeenPosition, q, q.radiusKm * 1000) : sql`true`,
      ),
    )
    .orderBy(asc(distanceFrom(missingReports.lastSeenPosition, q)));
  res.json(rows.map((r) => toReport(req, r as Selected)));
});

missingRoutes.get('/missing/:id', validate({ params: idParamsSchema, query: originQuerySchema }), async (req, res) => {
  const q = req.query as unknown as OriginQuery;
  const [row] = await db.select(columns(q)).from(missingReports).where(eq(missingReports.id, req.params.id as string));
  if (!row) throw new HttpError(404, 'missing_not_found', 'Annonce introuvable');
  res.json(toReport(req, row as Selected));
});

/** « Signaler une disparition » : l'annonce est enregistrée puis visible des utilisateurs à proximité. */
missingRoutes.post('/missing', validate({ body: missingReportInputSchema }), async (req, res) => {
  const input = req.body as MissingReportInput;
  if (input.photoUrl && !input.photoUrl.startsWith('/uploads/')) {
    throw new HttpError(400, 'invalid_photo', 'Photo invalide : envoyez-la d’abord avec /v1/uploads');
  }
  if (new Date(input.lastSeenAt).getTime() > Date.now() + 5 * 60_000) {
    throw new HttpError(400, 'last_seen_in_future', 'L’heure de disparition ne peut pas être dans le futur');
  }
  const summary = [input.age ? `${input.age} ans` : null, input.lastSeenLabel].filter(Boolean).join(' · ');
  const [row] = await db
    .insert(missingReports)
    .values({
      reporterId: currentUserId(req),
      firstName: input.firstName,
      lastName: input.lastName || null,
      age: input.age,
      summary: summary.slice(0, 200),
      physicalDescription: input.physicalDescription,
      description: input.physicalDescription,
      extraInfo: input.extraInfo || null,
      photoUrl: input.photoUrl,
      lastSeenAt: new Date(input.lastSeenAt),
      lastSeenLabel: input.lastSeenLabel,
      lastSeenPosition: point(input.lastSeenPosition),
    })
    .returning({ id: missingReports.id });
  const [created] = await db
    .select(columns({ ...input.lastSeenPosition, radiusKm: 1 }))
    .from(missingReports)
    .where(eq(missingReports.id, row!.id));
  res.status(201).json(toReport(req, created as Selected));
});

/** L'auteur de l'annonce indique que la personne est retrouvée, ou clôt l'annonce. */
missingRoutes.patch(
  '/missing/:id/status',
  validate({ params: idParamsSchema, body: missingStatusUpdateSchema }),
  async (req, res) => {
    const id = req.params.id as string;
    const [existing] = await db.select({ reporterId: missingReports.reporterId }).from(missingReports).where(eq(missingReports.id, id));
    if (!existing) throw new HttpError(404, 'missing_not_found', 'Annonce introuvable : elle a peut-être été supprimée');
    if (existing.reporterId !== currentUserId(req)) {
      throw new HttpError(403, 'not_reporter', 'Seule la personne qui a publié l’annonce peut la modifier');
    }
    await db.update(missingReports).set({ status: req.body.status }).where(eq(missingReports.id, id));
    const [updated] = await db.select(columns({ lat: 0, lng: 0, radiusKm: 1 })).from(missingReports).where(eq(missingReports.id, id));
    res.json(toReport(req, updated as Selected));
  },
);

/** « Je l'ai vue » : l'auteur de l'annonce est prévenu (avec la distance au dernier lieu connu si la position est partagée). */
missingRoutes.post(
  '/missing/:id/sightings',
  validate({ params: idParamsSchema, body: z.object({ position: latLngSchema.nullable() }) }),
  async (req, res) => {
    const userId = currentUserId(req);
    const id = req.params.id as string;
    const position = req.body.position as { lat: number; lng: number } | null;
    const [report] = await db
      .select({
        reporterId: missingReports.reporterId,
        firstName: missingReports.firstName,
        status: missingReports.status,
        distanceM: position ? distanceFrom(missingReports.lastSeenPosition, position) : sql<number | null>`NULL`,
      })
      .from(missingReports)
      .where(eq(missingReports.id, id));
    if (!report) throw new HttpError(404, 'missing_not_found', 'Annonce introuvable : elle a peut-être été supprimée');
    if (report.reporterId === userId) throw new HttpError(400, 'own_report', 'C’est votre annonce : vous ne pouvez pas signaler l’avoir vue');
    if (report.status !== 'searching') {
      throw new HttpError(409, 'report_closed', `${report.firstName} a déjà été retrouvée ou l’annonce est close. Merci !`);
    }
    const [seer] = await db.select({ firstName: users.firstName }).from(users).where(eq(users.id, userId));
    const where =
      report.distanceM === null || report.distanceM === undefined
        ? 'Position non partagée.'
        : `À environ ${report.distanceM < 1000 ? `${Math.round(Number(report.distanceM) / 10) * 10} m` : `${(Number(report.distanceM) / 1000).toFixed(1)} km`} du dernier lieu connu.`;
    await db.insert(notifications).values({
      userId: report.reporterId,
      type: 'missing_seen',
      title: `${seer?.firstName ?? 'Un voisin'} pense avoir vu ${report.firstName}`,
      body: `Signalé à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })}. ${where}`,
      targetId: id,
    });
    res.status(201).json({ message: `Merci ! La personne qui a publié l’annonce a été prévenue.` });
  },
);
