// Balance, map layouts and colours for Emberline: Lantern Causeway. Everything the game
// needs to be tuned lives here: the fixed 1280x720 logical field, the 12x8 board geometry,
// the three map grids, combat constants and the dusk palette. Renderers and rules both read
// from this file so a balance change never means hunting through drawing code.

export const FIELD = { width: 1280, height: 720 };

/** The board is 12 columns by 8 rows of 60px tiles, with a 448px sidebar to its right. */
export const BOARD = {
  cols: 12,
  rows: 8,
  tile: 60,
  x: 64,
  y: 146,
  width: 720,
  height: 480,
};

export const SIDEBAR = { x: 808, y: 146, width: 448, height: 480 };
export const TOPBAR = { x: 248, y: 12, width: 1004, height: 58 };
export const OBJECTIVE = { x: 64, y: 80, width: 720, height: 34 };

/** Fixed simulation step: rules advance in whole turns, this only drives effects and pumps. */
export const STEP = 1 / 60;

/** Terrain and combat rules shared by forecasts, AI and resolution. */
export const RULES = {
  waterCost: 2,
  waterHit: -20,
  reedsHit: -25,
  highGroundHit: 15,
  lanternRadius: 2,
  lanternDamage: 0.3,
  flankDamage: 0.25,
  flankCrit: 15,
  guardMultiplier: 0.5,
  critMultiplier: 1.6,
  wraithEvade: 25,
  bellDamage: 2,
  bellHit: 8,
  shrineHeal: 4,
  pushTiles: 2,
  pushDamage: 4,
  pushWaterDamage: 4,
  healAmount: 8,
  flareHit: 20,
  dashTiles: 2,
  maxRounds: 60,
};

/**
 * Colours are dusk-first: deep teal water, slate stone, warm amber light, coral enemies.
 * Terrain tones are lifted from the near-black baseline so the 12x8 grid still reads when
 * the 1280x720 frame is scaled down to a thumbnail, while text stays brighter than any tile.
 */
export const PALETTE = {
  backdrop: '#101b21',
  void: '#0c171c',
  stone: '#4a5660',
  stoneDark: '#3b4650',
  stoneLight: '#5b6873',
  bridge: '#6b553f',
  bridgeLight: '#8c6e52',
  water: '#1a4d5a',
  waterDeep: '#123b46',
  waterLight: '#2a7583',
  reeds: '#2b5b4d',
  reedsLight: '#4a8167',
  reedsBlade: '#96bd81',
  shrine: '#b9772d',
  shrineGlow: '#ffcf7a',
  lantern: '#ffc666',
  lanternGlow: '#ffe6a8',
  heroGold: '#ffd57a',
  heroTeal: '#6fe6d6',
  heroWhite: '#f2f4ec',
  enemyCoral: '#e86152',
  enemyDark: '#6d2a2a',
  enemyGlow: '#ff8a6a',
  text: '#eef3ee',
  muted: '#a9bab6',
  panel: '#16262e',
  panelEdge: '#35515a',
  move: 'rgba(96, 198, 236, 0.32)',
  moveEdge: 'rgba(146, 228, 255, 0.9)',
  attack: 'rgba(255, 106, 80, 0.18)',
  attackEdge: 'rgba(255, 142, 112, 1)',
  good: '#7ee0a8',
  bad: '#ff8d7a',
  warn: '#ffd37a',
  log: '#aac2bd',
};

export const FONT = 'system-ui, "Segoe UI", "Trebuchet MS", sans-serif';

/**
 * Map grids. Legend: . stone causeway, w shallow water, r reeds, l lantern post / high
 * ground, b bridge planks, p broken pillar (blocks movement and line of sight), s ember
 * shrine. Each row is exactly 12 characters; each map has 8 rows.
 */
export const MAPS = [
  {
    id: 'causeway',
    name: 'Lantern Causeway',
    numeral: 'I',
    subtitle: 'Hold the causeway until the ash host breaks',
    rows: [
      '....rr..rr..',
      '..r..ww..r..',
      '.p.l.ww.l.p.',
      '.r...bb..s..',
      '.r...bb...r.',
      '.p.l.ww.l.p.',
      '..r..ww..r..',
      '....rr..rr..',
    ],
    heroes: [
      { kind: 'bram', x: 1, y: 3 },
      { kind: 'sella', x: 1, y: 4 },
      { kind: 'noor', x: 0, y: 4 },
      { kind: 'kit', x: 0, y: 5 },
    ],
    enemies: [
      { kind: 'wraith', x: 9, y: 2 },
      { kind: 'wraith', x: 10, y: 4 },
      { kind: 'wraith', x: 8, y: 6 },
      { kind: 'archer', x: 10, y: 1 },
      { kind: 'archer', x: 9, y: 5 },
      { kind: 'brute', x: 8, y: 3 },
      { kind: 'bell', x: 11, y: 2 },
    ],
    shrine: { x: 10, y: 3 },
  },
  {
    id: 'crossing',
    name: 'Reedwater Crossing',
    numeral: 'II',
    subtitle: 'Break the crossing before the bell tolls',
    rows: [
      '.p.w.rr..w.p',
      '.rr..ww..rr.',
      '..w..bb..w..',
      '.l...bb...l.',
      '.l...bb..s..',
      '..w..bb..w..',
      '.rr..ww..rr.',
      '..w..rr..w..',
    ],
    heroes: [
      { kind: 'bram', x: 1, y: 2 },
      { kind: 'sella', x: 0, y: 3 },
      { kind: 'noor', x: 1, y: 5 },
      { kind: 'kit', x: 0, y: 6 },
    ],
    enemies: [
      { kind: 'wraith', x: 9, y: 1 },
      { kind: 'wraith', x: 10, y: 2 },
      { kind: 'wraith', x: 9, y: 5 },
      { kind: 'wraith', x: 10, y: 6 },
      { kind: 'archer', x: 11, y: 3 },
      { kind: 'archer', x: 8, y: 6 },
      { kind: 'bell', x: 11, y: 1 },
    ],
    shrine: { x: 9, y: 4 },
  },
  {
    id: 'shrine',
    name: 'The Ember Shrine',
    numeral: 'III',
    subtitle: 'Relight the shrine at the heart of the ash',
    rows: [
      '..p..rr..p..',
      '.w...ll...w.',
      '.w.p.bb.p.w.',
      '..r..bs..r..',
      '..r..bb..r..',
      '.w.p.bb.p.w.',
      '.w...ll...w.',
      '..p..rr..p..',
    ],
    heroes: [
      { kind: 'bram', x: 1, y: 2 },
      { kind: 'sella', x: 0, y: 3 },
      { kind: 'noor', x: 1, y: 5 },
      { kind: 'kit', x: 0, y: 4 },
    ],
    enemies: [
      { kind: 'wraith', x: 9, y: 1 },
      { kind: 'wraith', x: 10, y: 3 },
      { kind: 'wraith', x: 9, y: 6 },
      { kind: 'brute', x: 8, y: 4 },
      { kind: 'brute', x: 10, y: 5 },
      { kind: 'archer', x: 11, y: 2 },
      { kind: 'bell', x: 11, y: 6 },
    ],
    shrine: { x: 6, y: 3 },
  },
];

/** UI widths and timings that are style rather than rules. */
export const UI = {
  turnChip: 104,
  turnChipGap: 8,
  logLines: 6,
  bannerTime: 1.0,
  enemyBannerTime: 0.9,
  aiStepTime: 0.16,
};
