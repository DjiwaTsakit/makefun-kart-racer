// Ember Coast Kart GP — racers, tracks, items and tuning constants.
// Everything original: names, colours and item ideas are this game's own.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const SEG_LEN = 200;          // world units per road segment
export const RUMBLE = 3;             // segments per rumble-strip band
export const ROAD_W = 1200;          // half-width of the road in world units
export const CAM_H = 1180;           // camera height above the road
export const CAM_DEPTH = 0.84;       // 1 / tan(fov/2)
export const PLAYER_Z = CAM_H * CAM_DEPTH;
export const DRAW_DIST = 150;        // segments drawn ahead
export const FOG_DENSITY = 4.6;
export const MAX_SPEED = SEG_LEN * 62;
export const CENTRIFUGAL = 0.315;

export const RACERS = [
  {
    id: 'sari', name: 'SARI', kart: 'Ember Dart', number: 7,
    body: '#e63b2e', bodyDark: '#a91f16', accent: '#ffd23f',
    suit: '#27356e', helmet: '#f4f1e6', stripe: '#e63b2e', skin: '#8a5a3b',
    speed: 0.72, accel: 0.74, grip: 0.74,
    blurb: 'Balanced all-rounder from the black-sand coast.',
  },
  {
    id: 'kiko', name: 'KIKO', kart: 'Tide Skipper', number: 3,
    body: '#0e9aa7', bodyDark: '#076b75', accent: '#b8f1e4',
    suit: '#f2f0e4', helmet: '#0e9aa7', stripe: '#ffffff', skin: '#c98a5e',
    speed: 0.66, accel: 0.78, grip: 0.92,
    blurb: 'Drifts like a wave curling — grip for days.',
  },
  {
    id: 'bram', name: 'BRAM', kart: 'Basalt Bruiser', number: 11,
    body: '#33383f', bodyDark: '#1d2025', accent: '#ff8c1a',
    suit: '#ff8c1a', helmet: '#33383f', stripe: '#ff8c1a', skin: '#e8b48c',
    speed: 0.94, accel: 0.62, grip: 0.6,
    blurb: 'Slow off the line, terrifying on the straight.',
  },
  {
    id: 'lila', name: 'LILA', kart: 'Orchid Wasp', number: 5,
    body: '#b83a8c', bodyDark: '#7e2260', accent: '#ffe45e',
    suit: '#3b2a63', helmet: '#ffe45e', stripe: '#b83a8c', skin: '#6e452a',
    speed: 0.7, accel: 0.95, grip: 0.7,
    blurb: 'Launches first, asks questions at the podium.',
  },
];

export const RIVAL_NAMES = ['PIPPA', 'RENO', 'TOMAS', 'NIA', 'OTTO', 'MIRA', 'JUN'];

export const ITEMS = {
  turbo:  { id: 'turbo',  name: 'SAMBAL TURBO', color: '#ff4d2e', hint: 'SPACE — fiery boost' },
  mine:   { id: 'mine',   name: 'COCONUT MINE', color: '#7a4a21', hint: 'SPACE — drop it behind you' },
  shield: { id: 'shield', name: 'TIDE SHIELD',  color: '#37c8d9', hint: 'SPACE — bubble that eats one hit' },
  wave:   { id: 'wave',   name: 'TIDE WAVE',    color: '#2e7de6', hint: 'SPACE — spin the kart ahead' },
};
export const ITEM_POOL = ['turbo', 'turbo', 'mine', 'shield', 'wave', 'turbo', 'mine', 'wave'];

// Track palettes. road/grass alternate in RUMBLE bands; kerb is the rumble strip.
export const TRACKS = [
  {
    id: 'ember', name: 'EMBER COAST', sub: 'Volcano sunset · black sand · sea breeze',
    scene: 'volcano',
    sky: ['#2b1b4d', '#7a2a5e', '#e65c33', '#ffb347'],
    sun: '#ffd98a', far: '#4a2358', mid: '#5e2a4a', sea: '#14666e', seaHi: '#2fa3a0',
    fog: '#e8794a',
    roadA: '#4b4a52', roadB: '#45444d', kerbA: '#f2ede0', kerbB: '#d63a2a',
    vergeA: '#3d2b33', vergeB: '#37262e', line: '#f5eeda',
    spriteSet: ['palm', 'torch', 'rock', 'palm', 'sign'],
    sections: [
      [25, 25, 25, 0, 0], [30, 30, 30, 2, 12], [25, 25, 25, 0, -6],
      [35, 35, 35, -3, 18], [20, 20, 20, 0, 0], [30, 30, 30, 4, -14],
      [25, 25, 25, 1, 8], [40, 40, 40, -2, 22], [20, 20, 20, 0, -18],
      [30, 30, 30, 3, 6], [35, 35, 35, -4, 0], [25, 25, 25, 0, -8],
      [30, 30, 30, 2, 14], [45, 45, 45, 0, -20],
    ],
  },
  {
    id: 'highlands', name: 'MISTY HIGHLANDS', sub: 'Dawn terraces · pine switchbacks',
    scene: 'highlands',
    sky: ['#274b73', '#5d8aa8', '#cfe3d8', '#f7e8b0'],
    sun: '#fff3c4', far: '#3d6373', mid: '#2e5d4b', sea: '#7fb069', seaHi: '#a7c957',
    fog: '#cfe3d8',
    roadA: '#55565c', roadB: '#4f5056', kerbA: '#f2ede0', kerbB: '#2e7d5b',
    vergeA: '#3f7d4e', vergeB: '#386f45', line: '#ffffff',
    spriteSet: ['pine', 'rock', 'sign', 'pine', 'torch'],
    sections: [
      [20, 20, 20, 0, 10], [35, 35, 35, -4, 26], [25, 25, 25, 3, -10],
      [40, 40, 40, 5, 16], [20, 20, 20, 0, -22], [35, 35, 35, -5, 8],
      [30, 30, 30, 2, 20], [25, 25, 25, -2, -16], [45, 45, 45, 4, 0],
      [30, 30, 30, -3, 12], [25, 25, 25, 0, -12], [35, 35, 35, 1, -18],
    ],
  },
  {
    id: 'harbor', name: 'NEON HARBOR', sub: 'Night docks · cranes · wet asphalt',
    scene: 'harbor',
    sky: ['#070b24', '#14204d', '#27356e', '#3a4a8c'],
    sun: '#e8ecff', far: '#101736', mid: '#1a2450', sea: '#0d2b4d', seaHi: '#1d5f8c',
    fog: '#27356e',
    roadA: '#33363f', roadB: '#2e313a', kerbA: '#e8ecff', kerbB: '#ff2e88',
    vergeA: '#1c2030', vergeB: '#181c2a', line: '#9be7ff',
    spriteSet: ['lamp', 'crate', 'sign', 'lamp', 'rock'],
    sections: [
      [30, 30, 30, 0, 0], [25, 25, 25, 3, 8], [35, 35, 35, -2, -8],
      [20, 20, 20, 5, 14], [40, 40, 40, 0, -14], [30, 30, 30, -4, 10],
      [25, 25, 25, 2, 0], [35, 35, 35, 4, -10], [20, 20, 20, -5, 16],
      [40, 40, 40, 1, -16], [30, 30, 30, -3, 6], [45, 45, 45, 0, -6],
    ],
  },
];

export const DIFFICULTIES = [
  { id: 'casual', name: 'CASUAL', aiTop: 0.87, aiSkill: 0.55, note: 'Sunday drivers' },
  { id: 'pro', name: 'PRO', aiTop: 0.96, aiSkill: 0.8, note: 'They defend the line' },
  { id: 'legend', name: 'LEGEND', aiTop: 1.03, aiSkill: 0.97, note: 'No mercy on the coast' },
];

export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function fmtTime(sec) {
  if (!isFinite(sec) || sec == null) return '--:--.-';
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1);
}
