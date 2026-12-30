import { env } from '../config/env.js';
import { logger } from './logger.js';

type Email = { to: string; subject: string; text: string };

/**
 * Envoi d'un e-mail.
 * - `console` (développement) : le message est affiché dans le terminal de l'API ;
 * - `resend` : envoi réel via l'API Resend (RESEND_API_KEY).
 */
export async function sendEmail(mail: Email): Promise<void> {
  if (env.EMAIL_PROVIDER === 'console') {
    logger.info({ to: mail.to, subject: mail.subject }, `✉️  E-mail (non envoyé, EMAIL_PROVIDER=console)\n${mail.text}`);
    return;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [mail.to], subject: mail.subject, text: mail.text }),
  });
  if (!res.ok) {
    logger.error({ status: res.status, body: await res.text().catch(() => '') }, 'Échec de l’envoi de l’e-mail');
    throw new Error(`Resend a refusé l’e-mail (HTTP ${res.status})`);
  }
}
