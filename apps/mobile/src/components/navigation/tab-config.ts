import type { IconName } from '../icons/Icon';

/** Onglets du menu flottant, dans l'ordre de la maquette. */
export const TAB_ITEMS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Accueil', icon: 'shieldCheck' },
  carte: { label: 'Carte', icon: 'pin' },
  annonces: { label: 'Annonces', icon: 'megaphone' },
  actualites: { label: 'Actus', icon: 'newspaper' },
  gardiens: { label: 'Gardiens', icon: 'users' },
};
