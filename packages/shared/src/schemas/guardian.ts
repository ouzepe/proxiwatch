import { z } from 'zod';

export const guardianInviteStatusSchema = z.enum(['pending', 'accepted', 'declined']);

export const guardianSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  relation: z.string().max(40),
  phone: z.string().nullable(),
  email: z.email().nullable(),
  notifySms: z.boolean(),
  notifyEmail: z.boolean(),
  inviteStatus: guardianInviteStatusSchema,
});
export type Guardian = z.infer<typeof guardianSchema>;
