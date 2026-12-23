// Track building: road segments with curves and hills, roadside scenery,
// item-box rows, boost pads, coconut mines and the signed beach shortcut.

import { SEG_LEN, RUMBLE } from './config.js';

function lastY(segments) {
  return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
}

function addSegment(segments, curve, y) {
  const n = segments.length;
  segments.push({
    index: n,
    curve,
    p1: { world: { y: lastY(segments), z: n * SEG_LEN }, camera: {}, screen: {} },
    p2: { world: { y, z: (n + 1) * SEG_LEN }, camera: {}, screen: {} },
    sprites: [],
    boxes: [],        // item boxes: {offset, taken, respawn}
    pads: [],         // boost pads: {offset}
    mines: [],        // dropped/pre-placed coconut mines: {offset, armed}
    shortcut: 0,      // 1 = paved cut on the right verge, -1 = left
    fog: 0,
    clip: 0,
    looped: false,
    band: Math.floor(n / RUMBLE) % 2,
  });
}

function easeInOut(a, b, t) {
  return a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5);
}

function addRoad(segments, enter, hold, leave, curve, y) {
  const startY = lastY(segments);
  const endY = startY + y * SEG_LEN;
  const total = enter + hold + leave;
  for (let n = 0; n < enter; n++) {
    addSegment(segments, easeInOut(0, curve, n / enter), easeInOut(startY, endY, n / total));
  }
  for (let n = 0; n < hold; n++) {
    addSegment(segments, curve, easeInOut(startY, endY, (enter + n) / total));
  }
  for (let n = 0; n < leave; n++) {
    addSegment(segments, easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
  }
}

// Deterministic pseudo-random so every load (and every screenshot) matches.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildTrack(trackDef) {
  const segments = [];
  for (const [enter, hold, leave, curve, y] of trackDef.sections) {
    addRoad(segments, enter, hold, leave, curve, y);
  }
  // Close the loop: ease the height back to the start line.
  const drop = -lastY(segments) / SEG_LEN;
  addRoad(segments, 25, 25, 25, 0, drop);

  const rand = seeded(1234567 + trackDef.id.length * 977);
  const N = segments.length;

  // Roadside scenery, denser on the outside of curves.
  for (let i = 6; i < N; i++) {
    const seg = segments[i];
    if (i % 2 === 0 && rand() < 0.82) {
      const type = trackDef.spriteSet[Math.floor(rand() * trackDef.spriteSet.length)];
      seg.sprites.push({ type, offset: -(1.7 + rand() * 2.6), scale: 0.85 + rand() * 0.7, seed: rand() });
    }
    if (i % 2 === 1 && rand() < 0.82) {
      const type = trackDef.spriteSet[Math.floor(rand() * trackDef.spriteSet.length)];
      seg.sprites.push({ type, offset: 1.7 + rand() * 2.6, scale: 0.85 + rand() * 0.7, seed: rand() });
    }
    if (i % 37 === 0) {
      seg.sprites.push({ type: 'billboard', offset: (i % 74 === 0 ? -2.6 : 2.6), scale: 1.15, seed: rand() });
    }
  }

  // Start/finish gantry sits over segment 0; grid slots are just behind it,
  // which on a loop means the last segments of the track.
  segments[2].sprites.push({ type: 'gantry', offset: 0, scale: 1, seed: 0 });

  // Item-box rows: three boxes across the road, again and again.
  for (let i = 30; i < N - 20; i += 58) {
    for (const offset of [-0.55, 0, 0.55]) {
      segments[i].boxes.push({ offset, taken: false, respawn: 0 });
    }
  }

  // Boost pads on straights and corner exits.
  for (let i = 90; i < N - 30; i += 97) {
    segments[i].pads.push({ offset: (i % 194 === 90 ? -0.45 : 0.45) });
    segments[i + 1].pads.push({ offset: (i % 194 === 90 ? -0.45 : 0.45) });
  }

  // The beach shortcut: a paved cut on the right verge through the long
  // left-hander, chained with boost pads. Signed, but you have to commit.
  const cutStart = Math.floor(N * 0.52);
  for (let i = cutStart; i < cutStart + 46 && i < N; i++) {
    segments[i].shortcut = 1;
    if (i % 9 === 0) segments[i].pads.push({ offset: 1.55 });
  }
  segments[cutStart - 6].sprites.push({ type: 'shortcutSign', offset: 1.9, scale: 1, seed: 0.3 });
  segments[cutStart + 20].sprites.push({ type: 'shortcutSign', offset: 2.5, scale: 0.9, seed: 0.7 });

  // A few coconut mines guarding the racing line on later corners.
  for (let i = 160; i < N - 40; i += 173) {
    segments[i].mines.push({ offset: (i % 346 === 160 ? 0.3 : -0.35), armed: true, placed: true });
  }

  return {
    def: trackDef,
    segments,
    length: N * SEG_LEN,
    count: N,
  };
}

export function findSegment(track, z) {
  const n = track.count;
  const idx = Math.floor(z / SEG_LEN) % n;
  return track.segments[(idx + n) % n];
}

export function segmentIndexAt(track, z) {
  const n = track.count;
  const idx = Math.floor(z / SEG_LEN) % n;
  return (idx + n) % n;
}
