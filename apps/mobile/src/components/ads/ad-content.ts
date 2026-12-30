/** Contenu de démonstration de l’encart publicitaire, affiché tant qu’AdMob n’est pas branché (étape h). */
export const mockAd = {
  advertiser: 'Brisa Vélos',
  initial: 'B',
  label: 'Sponsorisé',
  cta: 'En savoir plus',
  captions: [
    { kicker: 'NOUVEAU', title: 'Brisa Vélos' },
    { kicker: null, title: 'Traversez la ville sans effort' },
    { kicker: null, title: 'Essai gratuit en boutique' },
  ],
} as const;
