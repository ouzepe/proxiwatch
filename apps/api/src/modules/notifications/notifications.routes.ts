import type { AppNotification } from '@proxiwatch/shared';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { Router } from 'express';

import { db } from '../../db/client.js';
import { notifications } from '../../db/schema.js';
import { idParamsSchema } from '../../lib/query.js';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';

type Row = typeof notifications.$inferSelect;

const toNotification = (n: Row): AppNotification => ({
  id: n.id,
  type: n.type,
  title: n.title,
  body: n.body,
  createdAt: n.createdAt.toISOString(),
  readAt: n.readAt?.toISOString() ?? null,
  targetId: n.targetId,
});

async function listFor(userId: string) {
  const rows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(100);
  return rows.map(toNotification);
}

export const notificationRoutes = Router();
notificationRoutes.use('/notifications', requireAuth);

notificationRoutes.get('/notifications', async (req, res) => {
  res.json(await listFor(currentUserId(req)));
});

notificationRoutes.post('/notifications/read-all', async (req, res) => {
  const userId = currentUserId(req);
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
  res.json(await listFor(userId));
});

notificationRoutes.post('/notifications/:id/read', validate({ params: idParamsSchema }), async (req, res) => {
  const userId = currentUserId(req);
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.id, req.params.id as string), eq(notifications.userId, userId), isNull(notifications.readAt)));
  res.json(await listFor(userId));
});
