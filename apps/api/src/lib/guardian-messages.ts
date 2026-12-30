import { and, eq } from 'drizzle-orm';

import { db } from '../db/client.js';
import { guardians, notifications, users } from '../db/schema.js';
import { logger } from './logger.js';
import { sendEmail } from './mailer.js';

type GuardianRow = typeof guardians.$inferSelect;

async function senderName(userId: string): Promise<string> {
  const [u] = await db.select({ firstName: users.firstName, lastName: users.lastName }).from(users).where(eq(users.id, userId));
  return u ? `${u.firstName} ${u.lastName}` : 'Un utilisateur ProxiWatch';
}

/** Invitation envoyée au gardien quand il est ajouté (ou sur « Renvoyer l'invitation »). */
export async function sendGuardianInvite(g: GuardianRow): Promise<void> {
  const name = await senderName(g.userId);
  await sendEmail({
    to: g.email,
    subject: `${name} vous a choisi comme gardien sur ProxiWatch`,
    text:
      `Bonjour ${g.name},\n\n${name} vous a ajouté comme gardien sur ProxiWatch.\n` +
      'Si cette personne déclenche une alerte, vous serez prévenu immédiatement avec sa position.\n\n' +
      'Installez ProxiWatch avec cette adresse e-mail pour accepter l’invitation.',
  });
}

/**
 * Prévient les gardiens au déclenchement d'une alerte :
 * e-mail si activé, SMS si activé (journalisé tant qu'aucun fournisseur SMS n'est branché),
 * et notification dans l'app pour les gardiens qui ont un compte.
 * Une erreur d'envoi ne bloque jamais l'alerte.
 */
export async function notifyGuardiansOfAlert(alert: { id: string; userId: string; addressLabel: string | null }) {
  const [name, list] = await Promise.all([
    senderName(alert.userId),
    db.select().from(guardians).where(and(eq(guardians.userId, alert.userId))),
  ]);
  const where = alert.addressLabel ? ` près de ${alert.addressLabel}` : '';
  const message = `ALERTE ProxiWatch : ${name} a déclenché une alerte${where}. Essayez de la joindre, et appelez le 112 en cas de doute.`;

  const results = await Promise.allSettled(
    list.flatMap((g) => {
      const jobs: Promise<unknown>[] = [];
      if (g.notifyEmail) jobs.push(sendEmail({ to: g.email, subject: `🚨 ${name} a besoin d’aide`, text: message }));
      if (g.notifySms && g.phone) {
        logger.info({ to: g.phone }, `📱 SMS (non envoyé, aucun fournisseur SMS configuré)\n${message}`);
      }
      if (g.guardianUserId) {
        jobs.push(
          db.insert(notifications).values({
            userId: g.guardianUserId,
            type: 'alert_nearby',
            title: `${name} a déclenché une alerte`,
            body: alert.addressLabel ?? 'Position partagée dans l’app',
            targetId: alert.id,
          }),
        );
      }
      return jobs;
    }),
  );
  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length) logger.error({ failed: failed.length, alertId: alert.id }, 'Certains gardiens n’ont pas pu être prévenus');
  logger.info({ alertId: alert.id, guardians: list.length }, 'Gardiens prévenus de l’alerte');
}
