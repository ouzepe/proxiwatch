/**
 * Icônes de la maquette (viewBox 24×24, tracé « stroke »).
 * Chaque icône est une liste de formes SVG reprises à l'identique des fichiers `*.dc.html`.
 */

export type IconShape =
  | { type: 'path'; d: string; filled?: boolean }
  | { type: 'circle'; cx: number; cy: number; r: number; dash?: string; filled?: boolean }
  | { type: 'rect'; x: number; y: number; width: number; height: number; rx: number };

const pin: IconShape[] = [
  { type: 'path', d: 'M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z' },
  { type: 'circle', cx: 12, cy: 10, r: 2.2 },
];

const megaphoneBase: IconShape[] = [
  { type: 'path', d: 'M4 10v4h3l6 4V6L7 10H4z' },
  { type: 'path', d: 'M16.5 9a4 4 0 0 1 0 6' },
];

const shield = 'M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z';

const lock: IconShape[] = [
  { type: 'rect', x: 5, y: 10.5, width: 14, height: 10, rx: 2.5 },
  { type: 'path', d: 'M8 10.5V8a4 4 0 0 1 8 0v2.5' },
];

const person: IconShape[] = [
  { type: 'circle', cx: 12, cy: 8.5, r: 3.5 },
  { type: 'path', d: 'M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6' },
];

const defineIcons = <T extends Record<string, IconShape[]>>(icons: T) =>
  icons as { [K in keyof T]: IconShape[] };

export const ICONS = defineIcons({
  pin,
  bell: [
    { type: 'path', d: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z' },
    { type: 'path', d: 'M10 20.5a2 2 0 0 0 4 0' },
  ],
  shieldCheck: [
    { type: 'path', d: shield },
    { type: 'path', d: 'M9 12l2 2 4-4' },
  ],
  shieldAlert: [
    { type: 'path', d: shield },
    { type: 'path', d: 'M12 8v4M12 15h.01' },
  ],
  megaphone: [...megaphoneBase, { type: 'path', d: 'M19 6.5a7.5 7.5 0 0 1 0 11' }],
  megaphoneSmall: megaphoneBase,
  soundOff: [
    { type: 'path', d: 'M4 10v4h3l6 4V6L7 10H4z' },
    { type: 'path', d: 'M17 9.5l4 5M21 9.5l-4 5' },
  ],
  users: [
    { type: 'circle', cx: 9, cy: 8, r: 3.2 },
    { type: 'path', d: 'M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5' },
    { type: 'path', d: 'M15.5 5.2a3 3 0 0 1 0 5.6' },
    { type: 'path', d: 'M17.5 14.3c1.8.6 3 2.2 3.4 4.7' },
  ],
  userCheck: [
    { type: 'circle', cx: 9, cy: 8, r: 3.2 },
    { type: 'path', d: 'M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5' },
    { type: 'path', d: 'M16 11l2 2 4-4' },
  ],
  userPlus: [
    { type: 'circle', cx: 10, cy: 8, r: 3.4 },
    { type: 'path', d: 'M4 19c.6-3.4 3-5.2 6-5.2 1.3 0 2.5.3 3.5 1' },
    { type: 'path', d: 'M18 14v6M15 17h6' },
  ],
  user: person,
  photoPerson: [
    { type: 'circle', cx: 12, cy: 9, r: 3.6 },
    { type: 'path', d: 'M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6' },
  ],
  radius: [
    { type: 'circle', cx: 12, cy: 12, r: 8.5, dash: '3 3' },
    { type: 'circle', cx: 12, cy: 12, r: 2.5 },
  ],
  search: [
    { type: 'circle', cx: 11, cy: 11, r: 6.5 },
    { type: 'path', d: 'M16 16l4 4' },
  ],
  plus: [{ type: 'path', d: 'M12 5v14M5 12h14' }],
  minus: [{ type: 'path', d: 'M5 12h14' }],
  locate: [
    { type: 'circle', cx: 12, cy: 12, r: 6.5 },
    { type: 'circle', cx: 12, cy: 12, r: 2, filled: true },
    { type: 'path', d: 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3' },
  ],
  more: [
    { type: 'circle', cx: 5, cy: 12, r: 1.8, filled: true },
    { type: 'circle', cx: 12, cy: 12, r: 1.8, filled: true },
    { type: 'circle', cx: 19, cy: 12, r: 1.8, filled: true },
  ],
  sms: [{ type: 'path', d: 'M4 5h16v11H9l-5 4V5z' }],
  mail: [
    { type: 'rect', x: 3, y: 5, width: 18, height: 14, rx: 2 },
    { type: 'path', d: 'M3.5 6.5l8.5 6 8.5-6' },
  ],
  lock,
  phone: [
    {
      type: 'path',
      d: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
    },
  ],
  chevronLeft: [{ type: 'path', d: 'M15 5l-7 7 7 7' }],
  chevronRight: [{ type: 'path', d: 'M9 5l7 7-7 7' }],
  check: [{ type: 'path', d: 'M5 12.5l4.5 4.5L19 7.5' }],
  share: [
    { type: 'circle', cx: 18, cy: 5.5, r: 2.5 },
    { type: 'circle', cx: 6, cy: 12, r: 2.5 },
    { type: 'circle', cx: 18, cy: 18.5, r: 2.5 },
    { type: 'path', d: 'M8.2 10.8l7.6-4M8.2 13.2l7.6 4' },
  ],
  eye: [
    { type: 'path', d: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z' },
    { type: 'circle', cx: 12, cy: 12, r: 2.8 },
  ],
  camera: [
    { type: 'path', d: 'M4 8h3l2-3h6l2 3h3v11H4z' },
    { type: 'circle', cx: 12, cy: 13, r: 3.4 },
  ],
  document: [
    {
      type: 'path',
      d: 'M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z',
    },
    { type: 'path', d: 'M9.5 12h5M9.5 15.5h5' },
  ],
  logout: [
    { type: 'path', d: 'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4' },
    { type: 'path', d: 'M10 8l-4 4 4 4M6 12h10' },
  ],
  faceId: [
    {
      type: 'path',
      d: 'M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16',
    },
    { type: 'path', d: 'M9 10v1M15 10v1M12 10v3h-1M9.5 15.5c1.5 1 3.5 1 5 0' },
  ],
  download: [{ type: 'path', d: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14' }],
  trash: [{ type: 'path', d: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13' }],
  newspaper: [
    { type: 'path', d: 'M5 5h11v14H6a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1z' },
    { type: 'path', d: 'M16 9h3a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2h-2' },
    { type: 'path', d: 'M8 9h5M8 12.5h5M8 16h3' },
  ],
  snowflake: [
    { type: 'path', d: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9' },
    { type: 'path', d: 'M10 4.5l2 1.5 2-1.5M10 19.5l2-1.5 2 1.5' },
  ],
  barrier: [
    { type: 'rect', x: 3, y: 8, width: 18, height: 5, rx: 1 },
    { type: 'path', d: 'M7 13v7M17 13v7M7 8l2.5-3M14 8l2.5-3' },
  ],
  home: [
    { type: 'path', d: 'M4 11l8-6 8 6v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z' },
    { type: 'path', d: 'M10 20v-5h4v5' },
  ],
  calendar: [
    { type: 'rect', x: 4, y: 5, width: 16, height: 15, rx: 2 },
    { type: 'path', d: 'M4 10h16M9 3v4M15 3v4' },
  ],
  calendarCheck: [
    { type: 'rect', x: 4, y: 5, width: 16, height: 15, rx: 2 },
    { type: 'path', d: 'M4 10h16M9 3v4M15 3v4' },
    { type: 'path', d: 'M10.5 14.5l1.5 1.5 2.5-3' },
  ],
  bookmark: [{ type: 'path', d: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z' }],
  bookmarkFilled: [{ type: 'path', d: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z', filled: true }],
  refresh: [
    { type: 'path', d: 'M20 11a8 8 0 0 0-14.5-4.5L4 8' },
    { type: 'path', d: 'M4 4v4h4' },
    { type: 'path', d: 'M4 13a8 8 0 0 0 14.5 4.5L20 16' },
    { type: 'path', d: 'M20 20v-4h-4' },
  ],
  chevronDown: [{ type: 'path', d: 'M6 9l6 6 6-6' }],
  pencil: [
    { type: 'path', d: 'M4 20h4L19 9l-4-4L4 16v4z' },
    { type: 'path', d: 'M13.5 6.5l4 4' },
  ],
  send: [{ type: 'path', d: 'M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z' }],
  contacts: [
    { type: 'rect', x: 4, y: 3, width: 16, height: 18, rx: 3 },
    { type: 'circle', cx: 12, cy: 10, r: 2.8 },
    { type: 'path', d: 'M7.5 17c.8-2 2.5-3 4.5-3s3.7 1 4.5 3' },
  ],
  info: [
    { type: 'circle', cx: 12, cy: 12, r: 9 },
    { type: 'path', d: 'M12 11v5M12 8h.01' },
  ],
});

export type IconName = keyof typeof ICONS;
