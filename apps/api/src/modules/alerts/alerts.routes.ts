import { latLngSchema, type NearbyAlert } from '@proxiwatch/shared';
import { and, asc, eq, isNotNull, ne } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';

import { db } from '../../db/client.js';
import { alerts } from '../../db/schema.js';
import { distanceFrom, latOf, lngOf, point, within } from '../../lib/geo.js';
import { notifyGuardiansOfAlert } from '../../lib/guardian-messages.js';
import { logger } from '../../lib/logger.js';
import { idParamsSchema, originQuerySchema, type OriginQuery } from '../../lib/query.js';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error.js';
import { validate } from '../../middleware/validate.js';

const startSchema = z.object({
  position: latLngSchema.nullable(),
  addressLabel: z.string().trim().max(160).nullable().optional(),
  silent: z.boolean().default(false),
});

export const alertRoutes = Router();
alertRoutes.use('/alerts', requireAuth);

/** Alertes actives des autres utilisateurs dans le rayon. */
alertRoutes.get('/alerts/nearby', validate({ query: originQuerySchema }), async (req, res) => {
  const q = req.query as unknown as OriginQuery;
  const rows = await db
    .select({
      id: alerts.id,
      status: alerts.status,
      startedAt: alerts.startedAt,
      addressLabel: alerts.addressLabel,
      lat: latOf(alerts.position),
      lng: lngOf(alerts.position),
      distanceM: distanceFrom(alerts.position, q),
    })
    .from(alerts)
    .where(
      and(
        eq(alerts.status, 'active'),
        isNotNull(alerts.position),
        ne(alerts.userId, currentUserId(req)),
        within(alerts.position, q, q.radiusKm * 1000),
      ),
    )
    .orderBy(asc(distanceFrom(alerts.position, q)));
  res.json(
    rows.map(
      (a): NearbyAlert => ({
        id: a.id,
        status: a.status,
        startedAt: a.startedAt.toISOString(),
        position: { lat: Number(a.lat), lng: Number(a.lng) },
        distanceM: Number(a.distanceM),
        addressLabel: a.addressLabel ?? 'Position partagée',
      }),
    ),
  );
});

/** Déclenche mon alerte SOS (ou renvoie celle déjà active). */
alertRoutes.post('/alerts', validate({ body: startSchema }), async (req, res) => {
  const userId = currentUserId(req);
  const body = req.body as z.infer<typeof startSchema>;
  const [existing] = await db
    .select({ id: alerts.id, startedAt: alerts.startedAt })
    .from(alerts)
    .where(and(eq(alerts.userId, userId), eq(alerts.status, 'active')));
  if (existing) {
    res.json({ id: existing.id, startedAt: existing.startedAt.toISOString() });
    return;
  }
  const [row] = await db
    .insert(alerts)
    .values({
      userId,
      silent: body.silent,
      position: body.position ? point(body.position) : null,
      addressLabel: body.addressLabel ?? null,
    })
    .returning({ id: alerts.id, startedAt: alerts.startedAt });
  // Envoi en arrière-plan : la réponse à l'app ne doit pas attendre les e-mails.
  void notifyGuardiansOfAlert({ id: row!.id, userId, addressLabel: body.addressLabel ?? null }).catch((err) =>
    logger.error({ err, alertId: row!.id }, 'Échec de la notification des gardiens'),
  );
  res.status(201).json({ id: row!.id, startedAt: row!.startedAt.toISOString() });
});

/** « Je suis en sécurité » : clôture mon alerte. */
alertRoutes.post('/alerts/:id/close', validate({ params: idParamsSchema }), async (req, res) => {
  const [row] = await db
    .update(alerts)
    .set({ status: 'closed', endedAt: new Date() })
    .where(and(eq(alerts.id, req.params.id as string), eq(alerts.userId, currentUserId(req)), eq(alerts.status, 'active')))
    .returning({ id: alerts.id });
  if (!row) throw new HttpError(404, 'alert_not_found', 'Aucune alerte active');
  res.status(204).end();
});
