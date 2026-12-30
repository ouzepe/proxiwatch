import type { NewsCategory } from '@proxiwatch/shared';

import type { IconName } from '../icons/Icon';
import type { TileTone } from '../ui/IconTile';

/** Libellé, icône et couleur de chaque catégorie d'actualité (maquette « Actualités »). */
export const NEWS_CATEGORIES: Record<NewsCategory, { label: string; singular: string; icon: IconName; tone: TileTone }> = {
  security: { label: 'Sécurité', singular: 'Sécurité', icon: 'shieldAlert', tone: 'danger' },
  traffic: { label: 'Circulation', singular: 'Circulation', icon: 'barrier', tone: 'missing' },
  event: { label: 'Événements', singular: 'Événement', icon: 'calendarCheck', tone: 'violet' },
  weather: { label: 'Météo', singular: 'Météo', icon: 'snowflake', tone: 'info' },
  community: { label: 'Vie locale', singular: 'Vie locale', icon: 'home', tone: 'safe' },
};

export type NewsFilter = 'all' | NewsCategory;

/** Ordre des pastilles de filtre. */
export const NEWS_FILTERS: NewsFilter[] = ['all', 'security', 'traffic', 'event', 'weather', 'community'];

export function newsFilterLabel(filter: NewsFilter): string {
  return filter === 'all' ? 'Tout' : NEWS_CATEGORIES[filter].label;
}
