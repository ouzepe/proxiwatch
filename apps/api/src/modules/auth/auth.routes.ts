import {
  changePasswordSchema,
  deleteAccountSchema,
  forgotPasswordSchema,
  loginInputSchema,
  profileUpdateSchema,
  refreshInputSchema,
  registerInputSchema,
  resetPasswordSchema,
  userSettingsPatchSchema,
} from '@proxiwatch/shared';
import { eq } from 'drizzle-orm';
import { Router } from 'express';
import { z } from 'zod';

import { db } from '../../db/client.js';
import { userSettings } from '../../db/schema.js';
import { currentUserId, requireAuth } from '../../middleware/auth.js';
import { rateLimit } from '../../middleware/rate-limit.js';
import { validate } from '../../middleware/validate.js';
import * as auth from './auth.service.js';

export const authRoutes = Router();

const MINUTE = 60_000;
const byIp = (prefix: string) => (req: { ip?: string }) => `${prefix}:${req.ip ?? 'unknown'}`;

authRoutes.post(
  '/auth/register',
  rateLimit({ windowMs: 60 * MINUTE, max: 10, key: byIp('register') }),
  validate({ body: registerInputSchema }),
  async (req, res) => {
    res.status(201).json(await auth.register(req, req.body));
  },
);

authRoutes.post(
  '/auth/login',
  rateLimit({ windowMs: 15 * MINUTE, max: 10, key: (req) => `login:${req.ip}:${String(req.body?.email ?? '').toLowerCase()}` }),
  validate({ body: loginInputSchema }),
  async (req, res) => {
    res.json(await auth.login(req, req.body));
  },
);

authRoutes.post('/auth/refresh', validate({ body: refreshInputSchema }), async (req, res) => {
  res.json(await auth.refresh(req, req.body.refreshToken));
});

authRoutes.post('/auth/logout', validate({ body: refreshInputSchema }), async (req, res) => {
  await auth.logout(req.body.refreshToken);
  res.status(204).end();
});

authRoutes.get('/me', requireAuth, async (req, res) => {
  res.json(await auth.me(req, currentUserId(req)));
});

authRoutes.patch('/me/settings', requireAuth, validate({ body: userSettingsPatchSchema }), async (req, res) => {
  const userId = currentUserId(req);
  const [row] = await db.update(userSettings).set(req.body).where(eq(userSettings.userId, userId)).returning();
  res.json(auth.toSettings(row!));
});

/** Vérifie qu'une adresse n'est pas déjà prise (formulaire d'inscription ou d'infos du compte). */
authRoutes.get(
  '/auth/email-available',
  rateLimit({ windowMs: 15 * MINUTE, max: 60, key: byIp('email-available') }),
  validate({ query: z.object({ email: z.string().trim().toLowerCase().pipe(z.email('Adresse e-mail invalide')) }) }),
  async (req, res) => {
    const { email } = req.query as unknown as { email: string };
    res.json({ available: await auth.isEmailAvailable(email) });
  },
);

authRoutes.post(
  '/auth/password/forgot',
  rateLimit({ windowMs: 60 * MINUTE, max: 5, key: (req) => `forgot:${req.ip}:${String(req.body?.email ?? '').toLowerCase()}` }),
  validate({ body: forgotPasswordSchema }),
  async (req, res) => {
    await auth.forgotPassword(req.body.email);
    res.status(202).json({
      message: 'Si un compte existe avec cette adresse, un code à 6 chiffres vient d’y être envoyé. Il est valable 15 minutes.',
    });
  },
);

authRoutes.post(
  '/auth/password/reset',
  rateLimit({ windowMs: 15 * MINUTE, max: 10, key: byIp('reset') }),
  validate({ body: resetPasswordSchema }),
  async (req, res) => {
    res.json(await auth.resetPassword(req, req.body));
  },
);

authRoutes.patch('/me', requireAuth, validate({ body: profileUpdateSchema }), async (req, res) => {
  res.json(await auth.updateProfile(req, currentUserId(req), req.body));
});

authRoutes.post('/me/password', requireAuth, validate({ body: changePasswordSchema }), async (req, res) => {
  res.json(await auth.changePassword(req, currentUserId(req), req.body));
});

authRoutes.get('/me/export', requireAuth, async (req, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename="proxiwatch-mes-donnees.json"');
  res.json(await auth.exportData(req, currentUserId(req)));
});

authRoutes.delete('/me', requireAuth, validate({ body: deleteAccountSchema }), async (req, res) => {
  await auth.deleteAccount(currentUserId(req), req.body.password);
  res.status(204).end();
});
