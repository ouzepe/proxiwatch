import { z } from 'zod';
import { latLngSchema } from './common';

export const newsCategorySchema = z.enum(['security', 'traffic', 'event', 'weather', 'community']);
export type NewsCategory = z.infer<typeof newsCategorySchema>;

/** Actualité locale affichée dans l'onglet « Actus », filtrée selon la position et le rayon de l'utilisateur. */
export const newsItemSchema = z.object({
  id: z.string(),
  category: newsCategorySchema,
  title: z.string().max(160),
  summary: z.string().max(400).nullable(),
  /** Origine de l'info : « Info trafic », « Signalé par 4 voisins »… */
  source: z.string(),
  publishedAt: z.iso.datetime(),
  /** Période concernée : « Sam. et dim. », « de 22 h à 9 h »… */
  periodLabel: z.string().nullable(),
  position: latLngSchema.nullable(),
  /** Null quand l'info concerne tout le secteur (météo…). */
  distanceM: z.number().nonnegative().nullable(),
  /** Mise en avant « À la une ». */
  featured: z.boolean(),
  /** Vigilance affichée en bandeau en haut du fil. */
  isWarning: z.boolean(),
  photoUrl: z.string().nullable().optional(),
  /** Enregistrée par l'utilisateur connecté. */
  saved: z.boolean(),
});
export type NewsItem = z.infer<typeof newsItemSchema>;

/** Info partagée par un utilisateur depuis « Vous avez vu quelque chose ? ». */
export const newsShareInputSchema = z.object({
  category: newsCategorySchema,
  title: z.string().trim().min(3).max(80),
  summary: z.string().trim().max(400).nullable(),
  position: latLngSchema.nullable(),
  photoUrl: z.string().nullable(),
  anonymous: z.boolean(),
});
export type NewsShareInput = z.infer<typeof newsShareInputSchema>;
