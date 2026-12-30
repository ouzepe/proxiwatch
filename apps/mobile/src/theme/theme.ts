/**
 * Design tokens ProxiWatch — valeurs relevées dans la maquette (`ProxiWatch-sources/project`).
 * Aucun écran ne doit contenir de couleur, rayon ou taille de police en dur : tout passe par ce fichier.
 */

export const colors = {
  // Fonds
  background: '#EAF7F6',
  surface: '#FFFFFF',
  surfaceTranslucent: 'rgba(255,255,255,0.6)',
  map: '#E3EEEB',
  mapPark: '#CBE7D5',
  mapRoad: '#FFFFFF',
  mapWater: '#CFE3F0',
  photoPlaceholder: '#DDE8EB',
  photoPlaceholderLarge: '#C9D7DC',
  photoIcon: '#7C879B',
  photoIconLarge: '#4F5B70',

  // Textes
  text: '#1E2433',
  textSecondary: '#5B647D',
  textBody: '#4A5368',
  textMuted: '#6B7491',
  placeholder: '#8A93A8',
  onDark: '#FFFFFF',

  // Marque (logo)
  brandNavy: '#0E1F3D',
  brandBlue: '#2F68F5',
  brandRed: '#E11D2E',

  // Action principale (boutons foncés)
  primary: '#1E2433',
  onPrimary: '#FFFFFF',

  // Alerte / SOS
  danger: '#E5484D',
  dangerStrong: '#C8303A',
  dangerText: '#B4232A',
  dangerDeep: '#A3222B',
  dangerSoft: '#FDECEC',
  dangerHalo1: 'rgba(229,72,77,0.08)',
  dangerHalo2: 'rgba(229,72,77,0.14)',
  dangerHalo3: 'rgba(229,72,77,0.24)',
  dangerZone: 'rgba(229,72,77,0.1)',

  // Sécurité / validé
  safe: '#0F9488',
  safeText: '#0B7A70',
  safeSoft: '#D5F3EF',
  safeRing: '#CFF0EC',
  safeArea: 'rgba(15,148,136,0.07)',

  // Disparitions
  missing: '#D97706',
  missingIcon: '#B45309',
  missingText: '#92400E',
  missingSoft: '#FEF3E2',

  // Teintes d'icônes (tuiles de réglages)
  infoSoft: '#E3EEFF',
  info: '#1F5BB8',
  violetSoft: '#ECE7FF',
  violet: '#4B3BA8',
  neutralSoft: '#E6E9F2',

  // Bordures et séparateurs
  border: '#D5DBE6',
  borderDashed: '#8FA0B5',
  separator: '#EDF0F5',
  divider: '#CBD8DA',
  toggleOff: '#C9D0DC',

  // Barre d'onglets
  tabPillActive: '#9FE6DD',
  tabPillInactive: '#EEF1F8',

  // Carte
  myLocation: '#2563EB',
  myLocationHalo: 'rgba(37,99,235,0.15)',

  // Avatars (fond / texte)
  avatar: {
    peach: { bg: '#FFD9B8', fg: '#7A3E0C' },
    blue: { bg: '#C9E4FF', fg: '#164A80' },
    lavender: { bg: '#D9D2FF', fg: '#3E2F8F' },
  },

  // Écran d'alerte active (texte blanc sur rouge)
  alertOverlay: {
    pill: 'rgba(255,255,255,0.16)',
    dotRing: 'rgba(255,255,255,0.3)',
    halo1: 'rgba(255,255,255,0.1)',
    halo2: 'rgba(255,255,255,0.16)',
    card: 'rgba(255,255,255,0.12)',
    separator: 'rgba(255,255,255,0.18)',
    outline: 'rgba(255,255,255,0.7)',
  },

  // Encart publicitaire (maquette « Brisa Vélos »)
  ad: {
    sky: '#1B2A4A',
    building1: '#24365C',
    building2: '#2A3E68',
    road: '#2C313D',
    roadLine: '#F5D76E',
    accent: '#FFD166',
    brand: '#FF8A3D',
    wheel: '#E8ECF5',
    spokes: '#8C9BBE',
    badge: 'rgba(0,0,0,0.5)',
    control: 'rgba(0,0,0,0.55)',
    progressTrack: 'rgba(255,255,255,0.2)',
  },

  // Feuilles d'options et boîtes de dialogue
  scrim: 'rgba(14,24,48,0.48)',
  sheetHandle: '#D5DBE6',
  neutralButton: '#F3F6F9',

  // Actualités
  news: {
    warningBg: '#FFF4D6',
    warningIcon: '#FFD166',
    warningText: '#5C3D00',
    warningSub: '#7A5600',
    overlay: 'rgba(14,24,48,0.94)',
    onImageMuted: '#E3E9F5',
    shareSub: '#C3CCE6',
    bookmarkBg: '#F3F6F9',
    separatorDot: '#8A93A8',
    /** Illustration « Marché de Noël » de la carte À la une. */
    scene: {
      sky: '#1B2A4A',
      wire: '#3A4C74',
      moon: '#FFE8A3',
      lightYellow: '#FFD166',
      lightOrange: '#FF8A3D',
      lightTeal: '#9FE6DD',
      tree: '#1F6F5C',
      treeLight: '#258A72',
      stall: '#F4E3C3',
      counter: '#C98B4B',
      counterDark: '#B9773C',
      awningLight: '#FFF7EC',
      awningRed: '#E5484D',
      awningTeal: '#0F9488',
      awningBlue: '#2F68F5',
      ground: '#24365C',
      star: '#FFFFFF',
    },
  },

  transparent: 'transparent',
} as const;

export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  brandRegular: 'Poppins_400Regular',
  brandBold: 'Poppins_700Bold',
} as const;

export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

/** Tailles de police utilisées dans la maquette. */
export const fontSizes = {
  micro: 11,
  xxs: 12,
  xs: 13,
  sm: 14,
  md: 15,
  base: 16,
  lg: 17,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 26,
  '5xl': 28,
  '6xl': 30,
  '7xl': 32,
  '8xl': 34,
  '9xl': 36,
  timer: 44,
  sos: 46,
} as const;

export type FontSize = keyof typeof fontSizes;

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  ml: 10,
  lg: 12,
  xl: 14,
  '2xl': 16,
  '3xl': 18,
  '4xl': 20,
  '5xl': 24,
  '6xl': 26,
  '7xl': 32,
  '8xl': 44,
} as const;

export const radii = {
  xs: 4,
  sm: 6,
  md: 12,
  tile: 13,
  lg: 14,
  input: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 22,
  card: 24,
  sheet: 28,
  tabBar: 30,
  hero: 32,
  pill: 999,
} as const;

/** Ombres CSS (prop `boxShadow`, supportée nativement par React Native). */
export const shadows = {
  soft: '0 4px 14px rgba(30,36,51,0.06)',
  input: '0 4px 14px rgba(30,36,51,0.05)',
  button: '0 4px 14px rgba(30,36,51,0.08)',
  raised: '0 4px 14px rgba(30,36,51,0.12)',
  marker: '0 4px 10px rgba(30,36,51,0.15)',
  search: '0 6px 18px rgba(30,36,51,0.08)',
  avatarLarge: '0 10px 24px rgba(30,36,51,0.1)',
  primaryButton: '0 12px 26px rgba(30,36,51,0.22)',
  dangerButton: '0 12px 26px rgba(229,72,77,0.32)',
  sheet: '0 14px 34px rgba(30,36,51,0.14)',
  tabBar: '0 14px 34px rgba(30,36,51,0.12), 0 2px 6px rgba(30,36,51,0.05)',
  sos: '0 18px 40px rgba(229,72,77,0.38), inset 0 -6px 0 rgba(0,0,0,0.08)',
  alertBadge: '0 14px 30px rgba(0,0,0,0.18)',
  toggleKnob: '0 2px 6px rgba(0,0,0,0.18)',
  logo: '0 16px 24px rgba(31,72,214,0.3)',
  logoSmall: '0 14px 22px rgba(31,72,214,0.3)',
  featured: '0 10px 26px rgba(27,42,74,0.22)',
  bottomSheet: '0 -10px 30px rgba(14,24,48,0.18)',
  dialog: '0 20px 50px rgba(14,24,48,0.25)',
} as const;

export const layout = {
  /** Marge horizontale des écrans. */
  screenPaddingX: 20,
  /** Espace sous la barre d'état (la maquette place le contenu à 56 px du haut d'un iPhone 14). */
  screenPaddingTop: 9,
  tabBar: {
    height: 84,
    inset: 16,
    bottom: 24,
  },
  /** Hauteurs standard. */
  control: {
    chip: 40,
    input: 56,
    inputCompact: 54,
    button: 56,
    buttonLarge: 58,
    iconButton: 44,
    avatar: 48,
  },
} as const;

/** Espace à réserver sous un contenu défilant pour ne pas passer sous la barre d'onglets. */
export const TAB_BAR_CLEARANCE = layout.tabBar.height + layout.tabBar.bottom + 16;

export const theme = { colors, fonts, fontSizes, spacing, radii, shadows, layout } as const;
export type Theme = typeof theme;
