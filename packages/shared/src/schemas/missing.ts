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
  /** Vrai si l'annonce a été publiée par l'utilisateur connecté. */
  mine: z.boolean(),
});
export type MissingReport = z.infer<typeof missingReportSchema>;

/** Formulaire « Signaler une disparition ». */
export const missingReportInputSchema = z.object({
  firstName: z.string().trim().min(1, 'Indiquez le prénom').max(60, '60 caractères maximum'),
  lastName: z.string().trim().max(60, '60 caractères maximum').nullable(),
  age: z.number({ error: 'Indiquez l’âge' }).int('Âge invalide').min(0, 'Âge invalide').max(120, 'Âge invalide'),
  lastSeenAt: z.iso.datetime({ error: 'Heure de disparition invalide' }),
  lastSeenLabel: z.string().trim().min(3, 'Indiquez le dernier lieu connu').max(160, '160 caractères maximum'),
  lastSeenPosition: latLngSchema,
  physicalDescription: z.string().trim().min(10, 'Décrivez la personne (10 caractères minimum)').max(400, '400 caractères maximum'),
  extraInfo: z.string().trim().max(1000, '1000 caractères maximum').nullable(),
  photoUrl: z.string().nullable(),
});
export type MissingReportInput = z.infer<typeof missingReportInputSchema>;

export const missingStatusUpdateSchema = z.object({ status: z.enum(['found', 'closed']) });
