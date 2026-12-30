import { z } from 'zod';

import { userSettingsSchema } from './settings';
import { userSchema } from './user';

/** Numéro français ou international : 10 à 15 chiffres, espaces / points / tirets tolérés. */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9 .-]+$/, 'Numéro de téléphone invalide')
  .refine((v) => {
    const digits = v.replace(/\D/g, '').length;
    return digits >= 10 && digits <= 15;
  }, 'Numéro de téléphone invalide');

/** Mot de passe : 8 caractères minimum, au moins une lettre et un chiffre. */
export const passwordSchema = z
  .string()
  .min(8, '8 caractères minimum')
  .max(128, '128 caractères maximum')
  .regex(/[A-Za-zÀ-ÿ]/, 'Au moins une lettre')
  .regex(/[0-9]/, 'Au moins un chiffre');

const nameSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Indiquez votre ${label}`)
    .max(60, '60 caractères maximum');

export const registerInputSchema = z.object({
  firstName: nameSchema('prénom'),
  lastName: nameSchema('nom'),
  email: z.string().trim().toLowerCase().pipe(z.email('Adresse e-mail invalide')),
  phone: phoneSchema,
  password: passwordSchema,
  acceptTerms: z.literal(true, { error: 'Vous devez accepter les conditions d’utilisation' }),
});
export type RegisterInput = z.infer<typeof registerInputSchema>;

const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Adresse e-mail invalide'));

/** Modification des infos du compte (écran « Infos du compte »). */
export const profileUpdateSchema = z.object({
  firstName: nameSchema('prénom'),
  lastName: nameSchema('nom'),
  email: emailSchema,
  phone: phoneSchema,
  /** Chemin renvoyé par /v1/uploads, ou null pour retirer la photo. */
  avatarUrl: z.string().nullable().optional(),
});
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Indiquez votre mot de passe actuel'),
    newPassword: passwordSchema,
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: 'Le nouveau mot de passe doit être différent de l’actuel',
    path: ['newPassword'],
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const deleteAccountSchema = z.object({ password: z.string().min(1, 'Indiquez votre mot de passe') });
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  email: emailSchema,
  code: z.string().trim().regex(/^\d{6}$/, 'Le code contient 6 chiffres'),
  password: passwordSchema,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const loginInputSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Adresse e-mail invalide')),
  password: z.string().min(1, 'Indiquez votre mot de passe'),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const refreshInputSchema = z.object({ refreshToken: z.string().min(20) });

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  /** Durée de validité du jeton d'accès, en secondes. */
  expiresIn: z.number().int().positive(),
});
export type AuthTokens = z.infer<typeof authTokensSchema>;

export const meSchema = z.object({ user: userSchema, settings: userSettingsSchema });
export type Me = z.infer<typeof meSchema>;

export const authResponseSchema = authTokensSchema.extend({ user: userSchema, settings: userSettingsSchema });
export type AuthResponse = z.infer<typeof authResponseSchema>;
