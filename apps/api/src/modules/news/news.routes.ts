import { newsShareInputSchema, type NewsItem, type NewsShareInput } from '@proxiwatch/shared';
import { and, desc, eq, isNull, or, sql } from 'drizzle-orm';
import { Router, type Request } from 'express';

import { db } from '../../db/client.js';
import { news, newsBookmarks, users } from '../../db/schema.js';
import { distanceFrom, latOf, lngOf, point, within } from '../../lib/geo.js';
import { idParamsSchema, originQuerySchema, type OriginQuery } from '../../lib/query.js';
import { absoluteUrl } from '../../lib/urls.js';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { HttpError } from '../../middleware/error.js';
import { validate } from '../../middleware/validate.js';

type Selected = {
  row: typeof news.$inferSelect;
  lat: number | null;
  lng: number | null;
  distanceM: number | null;
  saved: boolean;
};

const toNews = (req: Request, { row: n, lat, lng, distanceM, saved }: Selected): NewsItem => ({
  id: n.id,
  category: n.category,
  title: n.title,
  summary: n.summary,
  source: n.source,
  publishedAt: n.publishedAt.toISOString(),
  periodLabel: n.periodLabel,
  position: lat === null || lng === null ? null : { lat: Number(lat), lng: Number(lng) },
  distanceM: distanceM === null ? null : Number(distanceM),
  featured: n.featured,
  isWarning: n.isWarning,
  photoUrl: absoluteUrl(req, n.photoUrl),
  saved: Boolean(saved),
});

const columns = (origin: OriginQuery, userId: string) => ({
  row: news,
  lat: latOf(news.position),
  lng: lngOf(news.position),
  distanceM: distanceFrom(news.position, origin),
  saved: sql<boolean>`EXISTS (SELECT 1 FROM ${newsBookmarks} WHERE ${newsBookmarks.newsId} = ${news.id} AND ${newsBookmarks.userId} = ${userId})`,
});

export const newsRoutes = Router();
newsRoutes.use('/news', requireAuth);

/** Actualités dans le rayon, plus les infos de secteur (sans position). */
newsRoutes.get('/news', validate({ query: originQuerySchema }), async (req, res) => {
  const q = req.query as unknown as OriginQuery;
  const rows = await db
    .select(columns(q, currentUserId(req)))
    .from(news)
    .where(or(isNull(news.position), within(news.position, q, q.radiusKm * 1000)))
    .orderBy(desc(news.publishedAt))
    .limit(100);
  res.json(rows.map((r) => toNews(req, r as Selected)));
});

/** « Partager une info » depuis l'app. */
newsRoutes.post('/news', validate({ body: newsShareInputSchema }), async (req, res) => {
  const userId = currentUserId(req);
  const input = req.body as NewsShareInput;
  if (input.photoUrl && !input.photoUrl.startsWith('/uploads/')) {
    throw new HttpError(400, 'invalid_photo', 'Envoyez d’abord la photo avec /v1/uploads');
  }
  const [author] = await db.select({ firstName: users.firstName }).from(users).where(eq(users.id, userId));
  const [row] = await db
    .insert(news)
    .values({
      authorId: userId,
      category: input.category,
      title: input.title,
      summary: input.summary,
      source: input.anonymous ? 'Partagé anonymement' : `Partagé par ${author?.firstName ?? 'un voisin'}`,
      position: input.position ? point(input.position) : null,
      photoUrl: input.photoUrl,
      anonymous: input.anonymous,
    })
    .returning({ id: news.id });
  const origin = input.position ?? { lat: 0, lng: 0 };
  const [created] = await db.select(columns({ ...origin, radiusKm: 1 }, userId)).from(news).where(eq(news.id, row!.id));
  res.status(201).json(toNews(req, created as Selected));
});

/** Enregistrer une actualité (signet). */
newsRoutes.put('/news/:id/bookmark', validate({ params: idParamsSchema }), async (req, res) => {
  const newsId = req.params.id as string;
  const [exists] = await db.select({ id: news.id }).from(news).where(eq(news.id, newsId));
  if (!exists) throw new HttpError(404, 'news_not_found', 'Cette actualité n’existe plus');
  await db.insert(newsBookmarks).values({ userId: currentUserId(req), newsId }).onConflictDoNothing();
  res.json({ saved: true });
});

newsRoutes.delete('/news/:id/bookmark', validate({ params: idParamsSchema }), async (req, res) => {
  await db
    .delete(newsBookmarks)
    .where(and(eq(newsBookmarks.userId, currentUserId(req)), eq(newsBookmarks.newsId, req.params.id as string)));
  res.json({ saved: false });
});
