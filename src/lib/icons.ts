// Line icons as SVG path data, shared by the app and the /api preview image.
// No imports, so the server functions can use this file too.

// Card-type glyphs, drawn on a 100×100 grid.
export const GLYPHS = {
  blocks: 'M20 60h25v25H20zM55 60h25v25H55zM37 28h25v25H37z',
  gear: 'M50 30a20 20 0 1 0 0.01 0M50 12v10M50 78v10M12 50h10M78 50h10M23 23l7 7M70 70l7 7M77 23l-7 7M30 70l-7 7',
  whale: 'M12 58c10-22 50-26 66-6 4-8 8-12 12-12-2 8-4 14-10 20-8 16-36 22-56 12-6-3-10-8-12-14zM30 54h1M40 30c0-6 4-10 4-14M44 30c2-6 8-8 8-12',
  coin: 'M50 18a32 32 0 1 0 0.01 0M42 34h12a8 8 0 0 1 0 16H42zM42 50h14a8 8 0 0 1 0 16H42zM42 30v40M48 28v6M48 66v6',
  book: 'M18 28h30v50H18zM52 28h30v50H52zM24 40h18M24 50h18M24 60h12M58 40h18M58 50h18M58 60h12',
  box: 'M50 15l32 16v38L50 85 18 69V31zM18 31l32 16 32-16M50 47v38',
  vault: 'M18 22h64v58H18zM50 51a14 14 0 1 0 0.01 0M50 37v-6M50 71v-6M36 51h-6M70 51h-6M24 80v6M76 80v6',
  swap: 'M20 38h52l-12-12M80 62H28l12 12',
  moon: 'M62 16a36 36 0 1 0 22 52A30 30 0 0 1 62 16zM24 24l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  compass: 'M50 14a36 36 0 1 0 0.01 0M62 38L56 56 38 62 44 44zM50 18v6M50 76v6M18 50h6M76 50h6',
  drop: 'M50 12C38 32 24 46 24 62a26 26 0 0 0 52 0c0-16-14-30-26-50zM38 62a12 12 0 0 0 12 12',
  ghost: 'M26 84V46a24 24 0 0 1 48 0v38l-8-8-8 8-8-8-8 8-8-8zM40 46h1M60 46h1',
} as const

export type GlyphKind = keyof typeof GLYPHS

// Small UI icons, drawn on a 24×24 grid.
export const ICONS = {
  diamond: 'M6 4h12l4 5-10 12L2 9zM2 9h20M10 4L8 9l4 12 4-12-2-5',
  blocks: 'M3 14h8v7H3zM13 14h8v7h-8zM8 4h8v7H8z',
  flame: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4.5 3-6.5 1 2 2 3 3 3 0-3-1-5 0-7.5z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  compass: 'M12 3a9 9 0 1 0 0.01 0M15.5 8.5l-2 5-5 2 2-5z',
  coins: 'M9 5a5 5 0 1 0 0.01 0M15 9a5 5 0 1 0 0.01 0',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  bitcoin: 'M9 5v14M9 5h5a3 3 0 0 1 0 6H9M9 11h6a3.5 3.5 0 0 1 0 7H9M11 3v2M11 19v2',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  book: 'M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 8a1.5 1.5 0 1 0 0.01 0',
  tag: 'M3 3h8l10 10-8 8L3 11zM7.5 6a1.5 1.5 0 1 0 0.01 0',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9',
  sunrise: 'M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.5 10.5l2 2M19.5 10.5l-2 2M7 21h10',
  moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
  sun: 'M12 8a4 4 0 1 0 0.01 0M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  fuel: 'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M6 8h6M14 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3',
  retry: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  coffee: 'M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3',
  hourglass: 'M6 3h12M6 21h12M7 3v2a5 5 0 0 0 10 0V3M7 21v-2a5 5 0 0 1 10 0v2',
  wave: 'M2 10c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1M2 16c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1',
  swap: 'M4 8h14l-4-4M20 16H6l4 4',
  bank: 'M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18',
  candles: 'M7 3v4M7 17v4M5 7h4v10H5zM17 3v6M17 15v3M15 9h4v6h-4z',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  clock: 'M12 3a9 9 0 1 0 0.01 0M12 7v5l3 2',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  heart: 'M12 20s-8-4.6-8-10.2A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.8C20 15.4 12 20 12 20z',
  check: 'M4 12.5l5 5L20 6.5',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2',
  download: 'M12 3v12M7 10l5 5 5-5M4 20h16',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  share: 'M12 3v13M7 8l5-5 5 5M5 14v6h14v-6',
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  search: 'M11 4a7 7 0 1 0 0.01 0M16 16l5 5',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6',
} as const

export type IconName = keyof typeof ICONS
