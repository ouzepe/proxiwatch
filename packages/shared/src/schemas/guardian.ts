import { z } from 'zod';

import { phoneSchema } from './auth';

export const guardianInviteStatusSchema = z.enum(['pending', 'accepted', 'declined']);

export const guardianSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  relation: z.string().max(40),
  /** Obligatoire : l'invitation et les alertes sont envoyées par e-mail. */
  email: z.email(),
  /** Facultatif : permet les alertes par SMS. */
  phone: z.string().nullable(),
  notifySms: z.boolean(),
  notifyEmail: z.boolean(),
  inviteStatus: guardianInviteStatusSchema,
});
export type Guardian = z.infer<typeof guardianSchema>;

/** Formulaire d'ajout / de modification d'un gardien. */
export const guardianInputSchema = z
  .object({
    name: z.string().trim().min(1, 'Indiquez le prénom').max(80),
    relation: z.string().trim().min(1, 'Choisissez le lien avec vous').max(40),
    email: z.string().trim().toLowerCase().pipe(z.email('Adresse e-mail invalide')),
    phone: phoneSchema.nullable(),
    notifySms: z.boolean(),
    notifyEmail: z.boolean(),
  })
  .refine((g) => !g.notifySms || g.phone !== null, {
    path: ['notifySms'],
    message: 'Ajoutez un numéro pour activer les SMS',
  });
export type GuardianInput = z.infer<typeof guardianInputSchema>;
