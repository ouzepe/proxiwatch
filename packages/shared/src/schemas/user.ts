import { z } from 'zod';

export const userSchema = z.object({
  id: z.string(),
  firstName: z.string().min(1).max(60),
  lastName: z.string().min(1).max(60),
  email: z.email(),
  phone: z.string().min(6).max(20),
  avatarUrl: z.string().url().nullable(),
  verified: z.boolean(),
});
export type User = z.infer<typeof userSchema>;
