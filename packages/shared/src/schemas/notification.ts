import { z } from 'zod';

export const notificationTypeSchema = z.enum([
  'alert_nearby',
  'missing_new',
  'missing_found',
  'guardian_accepted',
  'search_extended',
  'missing_seen',
]);
export type NotificationType = z.infer<typeof notificationTypeSchema>;

export const appNotificationSchema = z.object({
  id: z.string(),
  type: notificationTypeSchema,
  title: z.string(),
  body: z.string(),
  createdAt: z.iso.datetime(),
  readAt: z.iso.datetime().nullable(),
  /** Cible éventuelle : alerte ou annonce concernée. */
  targetId: z.string().nullable(),
});
export type AppNotification = z.infer<typeof appNotificationSchema>;
