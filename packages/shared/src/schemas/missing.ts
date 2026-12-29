import { z } from 'zod';
import { latLngSchema } from './common';

export const missingStatusSchema = z.enum(['searching', 'found', 'closed']);

export const missingReportSchema = z.object({
  id: z.string(),
  firstName: z.string().min(1).max(60),
  lastName: z.string().max(60).nullable(),
  age: z.number().int().min(0).max(120),
  summary: z.string().max(200),
  physicalDescription: z.string().max(400),
  description: z.string().max(2000),
  extraInfo: z.string().max(1000).nullable(),
  photoUrl: z.string().url().nullable(),
  lastSeenAt: z.iso.datetime(),
  lastSeenLabel: z.string(),
  lastSeenPosition: latLngSchema,
  searchRadiusKm: z.number().positive(),
  distanceM: z.number().nonnegative(),
  status: missingStatusSchema,
});
export type MissingReport = z.infer<typeof missingReportSchema>;
