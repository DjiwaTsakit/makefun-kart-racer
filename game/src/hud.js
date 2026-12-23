// Race HUD: big position numeral, lap counter, item slot, speedometer,
// drift/boost meter, standings tower and the track minimap.

import { VIEW_W, VIEW_H, MAX_SPEED, ITEMS, ordinal, fmtTime } from './config.js';
import { standings } from './race.js';
import { drawItemIcon } from './kart-art.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

function panel(ctx, x, y, w, h, r = 14, alpha = 0.55) {
  ctx.fillStyle = `rgba(14,12,28,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function drawHud(ctx, race, t) {
  // position, huge, top-left
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const posText = ordinal(race.rank);
  ctx.font = `900 86px ${FONT}`;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(14,12,28,0.75)';
  ctx.strokeText(posText, 34, 102);
  const pg = ctx.createLinearGradient(0, 24, 0, 104);
  pg.addColorStop(0, '#ffffff');
  pg.addColorStop(0.55, '#ffd23f');
  pg.addColorStop(1, '#ff8c1a');
  ctx.fillStyle = pg;
  ctx.fillText(posText, 34, 102);
  ctx.font = `800 21px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.strokeStyle = 'rgba(14,12,28,0.7)';
  ctx.lineWidth = 5;
  const ofText = 'of 8 karts';
  ctx.strokeText(ofText, 40, 132);
  ctx.fillText(ofText, 40, 132);

  // lap + times, bottom-left
  panel(ctx, 28, VIEW_H - 118, 252, 92);
  ctx.fillStyle = '#ffd23f';
  ctx.font = `900 40px ${FONT}`;
  ctx.fillText(`LAP ${Math.max(1, Math.min(race.lap, race.lapsTotal))}/${race.lapsTotal}`, 46, VIEW_H - 70);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = `700 19px ${FONT}`;
  ctx.fillText(`TIME  ${fmtTime(race.raceT)}`, 46, VIEW_H - 42);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = `700 16px ${FONT}`;
  ctx.fillText(`BEST  ${fmtTime(race.bestLap)}`, 168, VIEW_H - 42);

  // item slot, top-centre
  const slotX = VIEW_W / 2 - 52;
  const slotY = 24;
  const hasItem = race.item || race.rouletteT > 0;
  panel(ctx, slotX, slotY, 104, 104, 18, hasItem ? 0.72 : 0.4);
  ctx.strokeStyle = hasItem ? '#ffd23f' : 'rgba(255,255,255,0.25)';
  ctx.lineWidth = hasItem ? 3.5 : 1.5;
  ctx.beginPath();
  ctx.roundRect(slotX, slotY, 104, 104, 18);
  ctx.stroke();
  if (hasItem) {
    const id = race.rouletteT > 0 ? race.rouletteShown : race.item;
    const pulse = race.rouletteT > 0 ? 1 + Math.sin(t * 26) * 0.07 : 1 + Math.sin(t * 5) * 0.035;
    drawItemIcon(ctx, id, VIEW_W / 2, slotY + 50, 76 * pulse);
    if (race.rouletteT <= 0) {
      ctx.textAlign = 'center';
      ctx.font = `900 17px ${FONT}`;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = 'rgba(14,12,28,0.8)';
      ctx.lineWidth = 4;
      const label = ITEMS[race.item].name;
      ctx.strokeText(label, VIEW_W / 2, slotY + 128);
      ctx.fillText(label, VIEW_W / 2, slotY + 128);
      ctx.font = `700 14px ${FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(ITEMS[race.item].hint, VIEW_W / 2, slotY + 149);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = `900 44px ${FONT}`;
    ctx.fillText('?', VIEW_W / 2, slotY + 70);
    ctx.font = `700 13px ${FONT}`;
    ctx.fillText('ITEM', VIEW_W / 2, slotY + 94);
    ctx.textAlign = 'left';
  }

  // standings tower, top-right
  const table = standings(race);
  panel(ctx, VIEW_W - 212, 24, 184, 8 * 27 + 16, 14, 0.5);
  table.forEach((entry, i) => {
    const y = 24 + 14 + i * 27;
    if (entry.isPlayer) {
      ctx.fillStyle = 'rgba(255,210,63,0.28)';
      ctx.beginPath();
      ctx.roundRect(VIEW_W - 204, y - 3, 168, 25, 8);
      ctx.fill();
    }
    ctx.fillStyle = entry.racer.body;
    ctx.beginPath();
    ctx.arc(VIEW_W - 186, y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = entry.isPlayer ? '#ffd23f' : 'rgba(255,255,255,0.92)';
    ctx.font = `${entry.isPlayer ? 900 : 700} 16px ${FONT}`;
    ctx.fillText(`${i + 1}  ${entry.name}`, VIEW_W - 170, y + 16);
    if (entry.finished) {
      ctx.fillStyle = '#2ee66b';
      ctx.font = `900 13px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText('FIN', VIEW_W - 44, y + 16);
      ctx.textAlign = 'left';
    }
  });

  drawMinimap(ctx, race, table);
  drawSpeedo(ctx, race);

  // drift / boost meter above the player kart
  if (race.drift.active || race.boostT > 0) {
    const mw = 252;
    const mx = 28;
    const my = VIEW_H - 162;
    panel(ctx, mx, my, mw, 30, 15, 0.55);
    let frac;
    let label;
    let color;
    if (race.boostT > 0) {
      frac = Math.min(1, race.boostT / 2.3);
      label = 'BOOST!';
      color = '#ff8c1a';
    } else {
      frac = Math.min(1, race.drift.charge / 1.5);
      label = race.drift.charge >= 1.5 ? 'RELEASE — ×2 BOOST!' : race.drift.charge >= 0.65 ? 'RELEASE FOR BOOST!' : 'DRIFTING…';
      color = race.drift.charge >= 1.5 ? '#ff4dd2' : race.drift.charge >= 0.65 ? '#37c8d9' : '#ffd23f';
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(mx + 4, my + 4, (mw - 8) * frac, 22, 11);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = `900 15px ${FONT}`;
    ctx.fillStyle = '#14151a';
    ctx.fillText(label, mx + mw / 2, my + 21);
    ctx.textAlign = 'left';
  }

  // shield timer chip
  if (race.shieldT > 0) {
    panel(ctx, VIEW_W / 2 - 92, 186, 184, 32, 16, 0.55);
    drawItemIcon(ctx, 'shield', VIEW_W / 2 - 62, 202, 30);
    ctx.fillStyle = '#9be7ff';
    ctx.font = `900 16px ${FONT}`;
    ctx.fillText(`TIDE SHIELD ${race.shieldT.toFixed(0)}s`, VIEW_W / 2 - 40, 208);
  }

  // wrong-way / offroad hints
  if (race.onShortcut && race.phase === 'racing') {
    ctx.textAlign = 'center';
    ctx.font = `900 24px ${FONT}`;
    ctx.fillStyle = '#ffd23f';
    ctx.strokeStyle = 'rgba(14,12,28,0.8)';
    ctx.lineWidth = 5;
    ctx.strokeText('★ BEACH SHORTCUT ★', VIEW_W / 2, 196);
    ctx.fillText('★ BEACH SHORTCUT ★', VIEW_W / 2, 196);
    ctx.textAlign = 'left';
  }

  // centre banner
  if (race.banner) {
    const b = race.banner;
    const age = b.dur - b.t;
    const scale = age < 0.18 ? 0.6 + (age / 0.18) * 0.4 : 1;
    const alpha = b.t < 0.35 ? b.t / 0.35 : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(VIEW_W / 2, VIEW_H * 0.34);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.font = `900 74px ${FONT}`;
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(14,12,28,0.85)';
    ctx.strokeText(b.text, 0, 0);
    const bg = ctx.createLinearGradient(0, -62, 0, 8);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.6, '#ffd23f');
    bg.addColorStop(1, '#ff8c1a');
    ctx.fillStyle = bg;
    ctx.fillText(b.text, 0, 0);
    if (b.sub) {
      ctx.font = `800 25px ${FONT}`;
      ctx.lineWidth = 6;
      ctx.strokeText(b.sub, 0, 40);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(b.sub, 0, 40);
    }
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // countdown numbers
  if (race.phase === 'countdown') {
    const n = Math.ceil(race.countdownT - 0.9);
    if (n >= 1 && n <= 3) {
      const frac = (race.countdownT - 0.9) % 1;
      const scale = 1.25 - frac * 0.25;
      ctx.save();
      ctx.translate(VIEW_W / 2, VIEW_H * 0.36);
      ctx.scale(scale, scale);
      ctx.textAlign = 'center';
      ctx.font = `900 150px ${FONT}`;
      ctx.lineWidth = 16;
      ctx.strokeStyle = 'rgba(14,12,28,0.85)';
      ctx.strokeText(String(n), 0, 52);
      ctx.fillStyle = '#ff3348';
      ctx.fillText(String(n), 0, 52);
      ctx.restore();
      ctx.textAlign = 'left';
    }
    ctx.textAlign = 'center';
    ctx.font = `800 22px ${FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = 'rgba(14,12,28,0.8)';
    ctx.lineWidth = 5;
    const hint = 'Hold ↑ / W just before GO for a launch boost — too early bogs you down!';
    ctx.strokeText(hint, VIEW_W / 2, VIEW_H - 168);
    ctx.fillText(hint, VIEW_W / 2, VIEW_H - 168);
    ctx.textAlign = 'left';
  }
}

function drawSpeedo(ctx, race) {
  const cx = VIEW_W - 128;
  const cy = VIEW_H - 108;
  const r = 84;
  panel(ctx, cx - r - 14, cy - r - 14, (r + 14) * 2, (r + 14) * 2, 24, 0.5);
  const frac = Math.min(1.18, race.speed / MAX_SPEED);
  const start = Math.PI * 0.78;
  const sweep = Math.PI * 1.44;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 14, start, start + sweep);
  ctx.stroke();
  const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
  grad.addColorStop(0, '#37c8d9');
  grad.addColorStop(0.6, '#ffd23f');
  grad.addColorStop(1, '#ff4d2e');
  ctx.strokeStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 14, start, start + sweep * Math.min(1, frac / 1.18));
  ctx.stroke();
  const kmh = Math.round(frac * 148);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 52px ${FONT}`;
  ctx.fillText(String(kmh), cx, cy + 16);
  ctx.font = `800 16px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('km/h', cx, cy + 42);
  ctx.textAlign = 'left';
}

// Minimap: a stylised circuit outline per track (control points smoothed
// into a closed loop), with a dot per kart by race progress.
const CIRCUITS = {
  ember: [[0.5, 0.06], [0.82, 0.14], [0.94, 0.42], [0.78, 0.66], [0.86, 0.9], [0.52, 0.96], [0.2, 0.86], [0.08, 0.55], [0.24, 0.3], [0.14, 0.12]],
  highlands: [[0.5, 0.05], [0.88, 0.2], [0.72, 0.45], [0.92, 0.72], [0.62, 0.95], [0.3, 0.8], [0.1, 0.92], [0.06, 0.5], [0.3, 0.32], [0.16, 0.14]],
  harbor: [[0.28, 0.08], [0.74, 0.08], [0.92, 0.3], [0.92, 0.74], [0.7, 0.94], [0.34, 0.86], [0.1, 0.94], [0.08, 0.44], [0.3, 0.3]],
};
let minimapCache = null;
function trackOutline(race) {
  if (minimapCache && minimapCache.id === race.trackDef.id) return minimapCache.points;
  const ctrl = CIRCUITS[race.trackDef.id] || CIRCUITS.ember;
  const points = [];
  const W = 168;
  const H = 162;
  // Catmull-Rom through the control points, closed.
  for (let i = 0; i < ctrl.length; i++) {
    const p0 = ctrl[(i + ctrl.length - 1) % ctrl.length];
    const p1 = ctrl[i];
    const p2 = ctrl[(i + 1) % ctrl.length];
    const p3 = ctrl[(i + 2) % ctrl.length];
    for (let j = 0; j < 14; j++) {
      const t = j / 14;
      const t2 = t * t;
      const t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t
        + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
        + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t
        + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
        + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      points.push({ x: x * W, y: y * H });
    }
  }
  minimapCache = { id: race.trackDef.id, points };
  return points;
}

function drawMinimap(ctx, race, table) {
  const points = trackOutline(race);
  const ox = VIEW_W - 212;
  const oy = 272;
  panel(ctx, ox, oy, 184, 196, 14, 0.5);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `800 13px ${FONT}`;
  ctx.fillText(race.trackDef.name, ox + 12, oy + 20);
  const mx = ox + 8;
  const my = oy + 24;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(mx + p.x, my + p.y);
    else ctx.lineTo(mx + p.x, my + p.y);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,21,26,0.85)';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // start tick
  const start = points[0];
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(mx + start.x - 5, my + start.y - 2, 10, 4);

  const dotFor = (dist, color, r, ring) => {
    const z = ((race.startZ + dist) % race.track.length + race.track.length) % race.track.length;
    const frac = z / race.track.length;
    const p = points[Math.floor(frac * points.length) % points.length];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(mx + p.x, my + p.y, r, 0, Math.PI * 2);
    ctx.fill();
    if (ring) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  };
  for (const rival of race.rivals) dotFor(rival.dist, rival.racer.body, 5, false);
  const pulse = 7 + Math.sin(race.time * 6) * 1.2;
  dotFor(race.totalDist, '#ffd23f', pulse, true);
  void table;
}
