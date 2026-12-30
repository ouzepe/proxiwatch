/**
 * Données de démonstration : `pnpm db:seed` (depuis la racine ou apps/api).
 *
 * Idempotent : les comptes de démo (e-mails ci-dessous) et les actualités de démo sont supprimés
 * puis recréés à chaque exécution. Aucune autre donnée n'est touchée.
 * Les images sont dans apps/api/public/uploads (servies sous /uploads).
 *
 * Toutes les données sont dessinées autour de l'Hôtel de Ville (Paris 4e) :
 * sur le simulateur iOS, choisir Features › Location › Custom Location… (48.8566, 2.3522).
 */
import { inArray } from 'drizzle-orm';

import { hashPassword } from '../lib/password.js';
import { point } from '../lib/geo.js';
import { logger } from '../lib/logger.js';
import { db, sql } from './client.js';
import { alerts, guardians, missingReports, news, notifications, userSettings, users } from './schema.js';

if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
  logger.error('Refusé en production (ajoutez --force si c’est vraiment voulu).');
  process.exit(1);
}

/** Mot de passe commun à tous les comptes de démo. */
export const DEMO_PASSWORD = 'ProxiWatch2026!';

const minutesAgo = (min: number) => new Date(Date.now() - min * 60_000);
const atTime = (h: number, m: number, daysAgo = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d;
};

const DEMO_USERS = [
  { key: 'lea', firstName: 'Léa', lastName: 'Martin', email: 'lea.martin@email.com', phone: '0612345678', avatar: 'lea' },
  { key: 'marie', firstName: 'Marie', lastName: 'Dubois', email: 'marie@email.com', phone: '0611223344', avatar: 'marie' },
  { key: 'julien', firstName: 'Julien', lastName: 'Martin', email: 'julien@email.com', phone: '0622334455', avatar: 'julien' },
  { key: 'sarah', firstName: 'Sarah', lastName: 'Benali', email: 'sarah@email.com', phone: '0633445566', avatar: 'sarah' },
  { key: 'karim', firstName: 'Karim', lastName: 'Haddad', email: 'karim@email.com', phone: '0644556677', avatar: 'karim' },
  { key: 'claire', firstName: 'Claire', lastName: 'Petit', email: 'claire@email.com', phone: '0655667788', avatar: 'claire' },
] as const;
type UserKey = (typeof DEMO_USERS)[number]['key'];

/** Identifiants fixes des actualités de démo (pour pouvoir les remplacer sans toucher aux autres). */
const newsId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const DEMO_NEWS = [
  { id: newsId(1), category: 'event', title: 'Marché de Noël du quartier : stands et animations tout le week-end', summary: 'Artisans, vin chaud et manège pour les enfants sur la place du marché, de 10 h à 20 h.', source: 'Agenda local', publishedAt: minutesAgo(120), periodLabel: 'Sam. et dim.', position: { lat: 48.8567, lng: 2.3592 }, photo: 'marche-noel', featured: true, isWarning: false },
  { id: newsId(2), category: 'weather', title: 'Vigilance verglas cette nuit', summary: 'Risque de verglas sur les trottoirs et les pistes cyclables. Prudence lors de vos déplacements.', source: 'Météo locale', publishedAt: minutesAgo(180), periodLabel: 'de 22 h à 9 h', position: null, photo: null, featured: false, isWarning: true },
  { id: newsId(3), category: 'security', title: 'Vols de vélos signalés près de la gare', summary: null, source: 'Signalé par 4 voisins', publishedAt: minutesAgo(35), periodLabel: null, position: { lat: 48.8575, lng: 2.363 }, photo: 'velos', featured: false, isWarning: false },
  { id: newsId(4), category: 'traffic', title: 'Travaux : rue fermée à la circulation jusqu’à vendredi', summary: null, source: 'Info trafic', publishedAt: minutesAgo(60), periodLabel: 'Jusqu’à vendredi', position: { lat: 48.8554, lng: 2.3564 }, photo: 'travaux', featured: false, isWarning: false },
  { id: newsId(5), category: 'community', title: 'Collecte des sapins après les fêtes, place du marché', summary: null, source: 'Vie du quartier', publishedAt: atTime(17, 30, 1), periodLabel: 'Jusqu’au 15 janvier', position: { lat: 48.8561, lng: 2.3582 }, photo: 'sapins', featured: false, isWarning: false },
  { id: newsId(6), category: 'traffic', title: 'Ligne de bus déviée ce soir à cause d’un concert', summary: null, source: 'Info trafic', publishedAt: minutesAgo(150), periodLabel: 'Ce soir', position: { lat: 48.858, lng: 2.3606 }, photo: null, featured: false, isWarning: false },
  { id: newsId(7), category: 'event', title: 'Concert gratuit à la médiathèque samedi soir', summary: null, source: 'Agenda local', publishedAt: minutesAgo(200), periodLabel: 'Samedi, 20 h', position: { lat: 48.86, lng: 2.3639 }, photo: 'concert', featured: false, isWarning: false },
  { id: newsId(8), category: 'security', title: 'Faux agents du gaz : démarchage frauduleux signalé', summary: null, source: 'Signalé par 2 voisins', publishedAt: atTime(11, 10, 1), periodLabel: null, position: { lat: 48.8537, lng: 2.3648 }, photo: null, featured: false, isWarning: false },
  { id: newsId(9), category: 'community', title: 'Une boîte à livres installée dans le square', summary: null, source: 'Vie du quartier', publishedAt: atTime(9, 0, 2), periodLabel: null, position: { lat: 48.8544, lng: 2.3536 }, photo: 'boite-livres', featured: false, isWarning: false },
  { id: newsId(10), category: 'event', title: 'Brocante solidaire dimanche matin', summary: null, source: 'Agenda local', publishedAt: atTime(15, 0, 2), periodLabel: 'Dimanche, 8 h', position: { lat: 48.8458, lng: 2.3745 }, photo: null, featured: false, isWarning: false },
] as const;

async function main() {
  const emails = DEMO_USERS.map((u) => u.email);
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await db.transaction(async (tx) => {
    // 1. Nettoyage (cascade : réglages, sessions, gardiens, alertes, annonces, notifications).
    await tx.delete(users).where(inArray(users.email, emails));
    await tx.delete(news).where(inArray(news.id, DEMO_NEWS.map((n) => n.id)));

    // 2. Comptes.
    const created = await tx
      .insert(users)
      .values(
        DEMO_USERS.map((u) => ({
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          phone: u.phone,
          passwordHash,
          avatarUrl: `/uploads/avatars/${u.avatar}.jpg`,
          verified: true,
          termsAcceptedAt: new Date(),
        })),
      )
      .returning({ id: users.id, email: users.email });
    const id = (key: UserKey) => created.find((c) => c.email === DEMO_USERS.find((u) => u.key === key)!.email)!.id;

    await tx.insert(userSettings).values(
      created.map((c) =>
        c.id === id('lea')
          ? { userId: c.id, radiusKm: 2, notifyPush: true, notifySms: true, notifyEmail: false, alertTypes: ['danger', 'missing'] as ('danger' | 'missing' | 'found')[], biometricUnlock: true }
          : { userId: c.id },
      ),
    );

    // 3. Gardiens de Léa (comptes liés, invitations acceptées).
    await tx.insert(guardians).values([
      { userId: id('lea'), guardianUserId: id('marie'), name: 'Marie', relation: 'Maman', email: 'marie@email.com', phone: '06 11 22 33 44', notifySms: true, notifyEmail: true, inviteStatus: 'accepted' },
      { userId: id('lea'), guardianUserId: id('julien'), name: 'Julien', relation: 'Frère', email: 'julien@email.com', phone: '06 22 33 44 55', notifySms: true, notifyEmail: false, inviteStatus: 'accepted' },
      { userId: id('lea'), guardianUserId: id('sarah'), name: 'Sarah', relation: 'Amie', email: 'sarah@email.com', phone: '06 33 44 55 66', notifySms: false, notifyEmail: true, inviteStatus: 'accepted' },
    ]);

    // 4. Alerte SOS active de Karim, rue du Temple.
    const [alert] = await tx
      .insert(alerts)
      .values({ userId: id('karim'), status: 'active', position: point({ lat: 48.8585, lng: 2.3558 }), addressLabel: 'Rue du Temple', startedAt: minutesAgo(2) })
      .returning({ id: alerts.id });

    // 5. Annonces de disparition.
    const reports = await tx
      .insert(missingReports)
      .values([
        { reporterId: id('claire'), firstName: 'Thomas', age: 16, summary: 'Vu pour la dernière fois près du métro Saint-Paul', physicalDescription: 'Cheveux bruns · 1,75 m · veste noire', description: 'Thomas porte une veste noire, un jean et des baskets blanches. Il a quitté le lycée en fin d’après-midi sans rentrer chez lui.', photoUrl: '/uploads/missing/thomas.jpg', lastSeenAt: atTime(18, 40, 1), lastSeenLabel: 'Métro Saint-Paul', lastSeenPosition: point({ lat: 48.8575, lng: 2.363 }), searchRadiusKm: 2, status: 'searching' },
        { reporterId: id('marie'), firstName: 'Rose', age: 82, summary: 'Partie à pied de la rue de Rivoli, manteau bleu', physicalDescription: 'Cheveux blancs · 1,60 m · manteau bleu', description: 'Rose peut paraître désorientée. Elle porte un manteau bleu marine, un pantalon beige et un sac en toile. Elle est partie à pied de son domicile en direction du parc.', photoUrl: '/uploads/missing/rose.jpg', lastSeenAt: atTime(9, 15), lastSeenLabel: 'Rue de Rivoli', lastSeenPosition: point({ lat: 48.8548, lng: 2.3551 }), searchRadiusKm: 2, status: 'searching' },
        { reporterId: id('karim'), firstName: 'Noah', age: 9, summary: 'Jardin de l’Arsenal, sweat rouge et casquette grise', physicalDescription: 'Cheveux châtains · 1,30 m · sweat rouge', description: 'Noah porte un sweat rouge, une casquette grise et un pantalon de jogging noir. Il jouait au jardin de l’Arsenal avant de disparaître.', photoUrl: '/uploads/missing/noah.jpg', lastSeenAt: atTime(13, 5), lastSeenLabel: 'Jardin de l’Arsenal', lastSeenPosition: point({ lat: 48.8507, lng: 2.368 }), searchRadiusKm: 2, status: 'searching' },
        { reporterId: id('sarah'), firstName: 'Sophie', lastName: 'M.', age: 34, summary: 'Retrouvée saine et sauve', physicalDescription: 'Cheveux longs bruns · 1,65 m · pull vert', description: 'Sophie a été retrouvée grâce aux signalements des voisins.', photoUrl: '/uploads/missing/sophie.jpg', lastSeenAt: atTime(20, 0, 2), lastSeenLabel: 'Place des Vosges', lastSeenPosition: point({ lat: 48.8556, lng: 2.3655 }), searchRadiusKm: 2, status: 'found' },
      ])
      .returning({ id: missingReports.id, firstName: missingReports.firstName });
    const report = (name: string) => reports.find((r) => r.firstName === name)!.id;

    // 6. Actualités locales.
    await tx.insert(news).values(
      DEMO_NEWS.map((n) => ({
        id: n.id,
        category: n.category,
        title: n.title,
        summary: n.summary,
        source: n.source,
        publishedAt: n.publishedAt,
        periodLabel: n.periodLabel,
        position: n.position ? point(n.position) : null,
        photoUrl: n.photo ? `/uploads/news/${n.photo}.jpg` : null,
        featured: n.featured,
        isWarning: n.isWarning,
      })),
    );

    // 7. Notifications de Léa.
    await tx.insert(notifications).values([
      { userId: id('lea'), type: 'alert_nearby', title: 'Alerte à 350 m', body: 'Une personne a besoin d’aide rue du Temple.', targetId: alert!.id, createdAt: minutesAgo(2) },
      { userId: id('lea'), type: 'missing_new', title: 'Nouvelle disparition', body: 'Rose, 82 ans, a été vue pour la dernière fois rue de Rivoli.', targetId: report('Rose'), createdAt: minutesAgo(8) },
      { userId: id('lea'), type: 'missing_found', title: 'Personne retrouvée', body: 'Bonne nouvelle : Sophie M. a été retrouvée saine et sauve. Merci pour votre aide.', targetId: report('Sophie'), createdAt: minutesAgo(120), readAt: minutesAgo(60) },
      { userId: id('lea'), type: 'guardian_accepted', title: 'Nouveau gardien', body: 'Julien a accepté de devenir votre gardien.', createdAt: minutesAgo(300), readAt: minutesAgo(200) },
      { userId: id('lea'), type: 'search_extended', title: 'Zone de recherche élargie', body: 'Les recherches pour Thomas, 16 ans, s’étendent vers le secteur sud-est.', targetId: report('Thomas'), createdAt: atTime(18, 45, 1), readAt: atTime(19, 0, 1) },
    ]);
  });

  logger.info(
    { comptes: DEMO_USERS.map((u) => u.email), motDePasse: DEMO_PASSWORD },
    'Données de démo insérées. Connectez-vous avec un de ces comptes.',
  );
}

try {
  await main();
} finally {
  await sql.end();
}
