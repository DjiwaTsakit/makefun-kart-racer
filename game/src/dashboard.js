// Pre-game dashboard (racer, track, difficulty, laps, sound), pause overlay
// and the finish podium. Click regions are rebuilt every frame for main.js.

import { VIEW_W, VIEW_H, RACERS, TRACKS, DIFFICULTIES, ordinal, fmtTime } from './config.js';
import { drawBackdrop } from './scenery.js';
import { drawKart, drawItemIcon } from './kart-art.js';
import { standings } from './race.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';
export let dashboardRegions = [];
export let finishRegions = [];

function panel(ctx, x, y, w, h, r = 18, alpha = 0.84) {
  ctx.fillStyle = `rgba(13,11,30,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function label(ctx, text, x, y, size = 19, color = '#ffd23f', align = 'left') {
  ctx.textAlign = align;
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

export function drawDashboard(ctx, ui, t) {
  dashboardRegions = [];
  drawBackdrop(ctx, TRACKS[ui.trackIdx], Math.sin(t * 0.05) * 0.4, Math.sin(t * 0.03) * 0.5, t);
  const shade = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  shade.addColorStop(0, 'rgba(10,8,26,0.42)');
  shade.addColorStop(0.55, 'rgba(10,8,26,0.18)');
  shade.addColorStop(1, 'rgba(10,8,26,0.72)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // title
  ctx.textAlign = 'center';
  ctx.font = `900 68px ${FONT}`;
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(13,11,30,0.85)';
  ctx.strokeText('EMBER COAST KART GP', VIEW_W / 2, 82);
  const tg = ctx.createLinearGradient(0, 22, 0, 86);
  tg.addColorStop(0, '#ffffff');
  tg.addColorStop(0.55, '#ffd23f');
  tg.addColorStop(1, '#ff7a2e');
  ctx.fillStyle = tg;
  ctx.fillText('EMBER COAST KART GP', VIEW_W / 2, 82);
  ctx.font = `800 21px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 5;
  const sub = '8 karts · drift boosts · coconut mines · one signed shortcut';
  ctx.strokeText(sub, VIEW_W / 2, 116);
  ctx.fillText(sub, VIEW_W / 2, 116);
  ctx.textAlign = 'left';

  // ---- racer cards ----------------------------------------------------
  panel(ctx, 36, 138, 588, 472);
  label(ctx, 'CHOOSE YOUR RACER', 60, 174, 22);
  RACERS.forEach((racer, i) => {
    const cx = 56 + (i % 2) * 288;
    const cy = 190 + Math.floor(i / 2) * 204;
    const cw = 272;
    const ch = 192;
    dashboardRegions.push({ id: 'racer', value: i, x: cx, y: cy, w: cw, h: ch });
    const selected = ui.racerIdx === i;
    ctx.fillStyle = selected ? 'rgba(255,210,63,0.16)' : 'rgba(255,255,255,0.055)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 16);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd23f' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = selected ? 4 : 1.5;
    ctx.stroke();
    // kart preview on a chequer plinth
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx + 10, cy + 8, cw - 20, 104, 12);
    ctx.clip();
    const pg = ctx.createLinearGradient(0, cy, 0, cy + 112);
    pg.addColorStop(0, '#3a2a63');
    pg.addColorStop(1, '#191430');
    ctx.fillStyle = pg;
    ctx.fillRect(cx + 10, cy + 8, cw - 20, 104);
    for (let s = 0; s < 10; s++) {
      ctx.fillStyle = s % 2 ? '#14151a' : '#f7f4ea';
      ctx.fillRect(cx + 10 + s * ((cw - 20) / 10), cy + 98, (cw - 20) / 10, 14);
    }
    drawKart(ctx, cx + cw / 2, cy + 106, 122, racer, {
      steer: Math.sin(t * 1.6 + i * 1.7) * 0.35,
      boost: selected ? 0.75 : 0,
    });
    ctx.restore();
    label(ctx, `${racer.name}  ·  ${racer.kart}`, cx + 16, cy + 138, 18, '#ffffff');
    const stats = [['SPD', racer.speed], ['ACC', racer.accel], ['GRP', racer.grip]];
    stats.forEach(([name, v], s) => {
      const bx = cx + 16 + s * 86;
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = `800 12px ${FONT}`;
      ctx.fillText(name, bx, cy + 158);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.roundRect(bx, cy + 164, 74, 9, 4);
      ctx.fill();
      ctx.fillStyle = racer.body;
      ctx.beginPath();
      ctx.roundRect(bx, cy + 164, 74 * v, 9, 4);
      ctx.fill();
    });
  });
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `italic 700 17px ${FONT}`;
  ctx.fillText(RACERS[ui.racerIdx].blurb, 60, 596);

  // ---- track / difficulty / options -----------------------------------
  panel(ctx, 648, 138, 596, 472);
  label(ctx, 'TRACK', 672, 174, 22);
  TRACKS.forEach((track, i) => {
    const cx = 668 + i * 192;
    const cy = 190;
    const cw = 180;
    const ch = 132;
    dashboardRegions.push({ id: 'track', value: i, x: cx, y: cy, w: cw, h: ch });
    const selected = ui.trackIdx === i;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 14);
    ctx.clip();
    const g = ctx.createLinearGradient(0, cy, 0, cy + ch);
    g.addColorStop(0, track.sky[1]);
    g.addColorStop(0.62, track.sky[2]);
    g.addColorStop(0.63, track.vergeA);
    g.addColorStop(1, track.vergeB);
    ctx.fillStyle = g;
    ctx.fillRect(cx, cy, cw, ch);
    // mini road wedge
    ctx.fillStyle = track.roadA;
    ctx.beginPath();
    ctx.moveTo(cx + cw * 0.38, cy + ch * 0.62);
    ctx.lineTo(cx + cw * 0.62, cy + ch * 0.62);
    ctx.lineTo(cx + cw * 0.94, cy + ch);
    ctx.lineTo(cx + cw * 0.06, cy + ch);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = track.kerbB;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + cw * 0.38, cy + ch * 0.62);
    ctx.lineTo(cx + cw * 0.06, cy + ch);
    ctx.moveTo(cx + cw * 0.62, cy + ch * 0.62);
    ctx.lineTo(cx + cw * 0.94, cy + ch);
    ctx.stroke();
    ctx.fillStyle = track.sun;
    ctx.beginPath();
    ctx.arc(cx + cw * 0.76, cy + 34, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = selected ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = selected ? 4 : 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 14);
    ctx.stroke();
    label(ctx, track.name, cx + cw / 2, cy + ch + 24, 16, selected ? '#ffd23f' : '#ffffff', 'center');
  });
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = `700 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(TRACKS[ui.trackIdx].sub, 946, 374);
  ctx.textAlign = 'left';

  label(ctx, 'DIFFICULTY', 672, 412, 19);
  DIFFICULTIES.forEach((diff, i) => {
    const cx = 668 + i * 192;
    const cy = 426;
    dashboardRegions.push({ id: 'diff', value: i, x: cx, y: cy, w: 180, h: 52 });
    const selected = ui.diffIdx === i;
    ctx.fillStyle = selected ? '#ffd23f' : 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, 180, 52, 13);
    ctx.fill();
    label(ctx, diff.name, cx + 90, cy + 33, 20, selected ? '#191430' : '#ffffff', 'center');
  });
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `italic 700 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(DIFFICULTIES[ui.diffIdx].note, 946, 502);
  ctx.textAlign = 'left';

  // laps + sound toggles
  const toggles = [
    { id: 'laps', text: `LAPS  ${ui.laps}`, x: 668 },
    { id: 'sound', text: `SOUND  ${ui.sound ? 'ON' : 'OFF'}`, x: 860 },
  ];
  for (const tg2 of toggles) {
    dashboardRegions.push({ id: tg2.id, value: 0, x: tg2.x, y: 522, w: 180, h: 52 });
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(tg2.x, 522, 180, 52, 13);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    label(ctx, tg2.text, tg2.x + 90, 555, 18, '#ffffff', 'center');
  }
  // item legend
  const legend = [['turbo', 'Turbo'], ['mine', 'Mine'], ['shield', 'Shield'], ['wave', 'Wave']];
  legend.forEach(([id, name], i) => {
    const lx = 1082 + (i % 2) * 82;
    const ly = 534 + Math.floor(i / 2) * 34;
    drawItemIcon(ctx, id, lx, ly, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `700 14px ${FONT}`;
    ctx.fillText(name, lx + 20, ly + 5);
  });

  // start button
  const pulse = 1 + Math.sin(t * 4) * 0.012;
  ctx.save();
  ctx.translate(VIEW_W / 2, 668);
  ctx.scale(pulse, pulse);
  dashboardRegions.push({ id: 'start', value: 0, x: VIEW_W / 2 - 230, y: 632, w: 460, h: 72 });
  const sg = ctx.createLinearGradient(0, -36, 0, 36);
  sg.addColorStop(0, '#ff7a2e');
  sg.addColorStop(1, '#d63a2a');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.roundRect(-230, -36, 460, 72, 20);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `900 36px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('🏁  START GRAND PRIX', 0, 13);
  ctx.restore();
  ctx.textAlign = 'left';

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText('Drive ↑↓←→ / WASD   ·   Drift SHIFT (release for boost)   ·   Item SPACE   ·   Pause P   ·   Mute M',
    VIEW_W / 2, 744);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText('Grab item boxes, chain the boost pads, and keep an eye out for the signed beach shortcut.',
    VIEW_W / 2, 770);
  ctx.textAlign = 'left';
}

export function drawPause(ctx, race) {
  ctx.fillStyle = 'rgba(10,8,26,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, VIEW_W / 2 - 260, 220, 520, 330, 24, 0.85);
  label(ctx, 'PAUSED', VIEW_W / 2, 292, 52, '#ffd23f', 'center');
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText(`${race.trackDef.name} · Lap ${Math.max(1, race.lap)}/${race.lapsTotal} · ${ordinal(race.rank)} place`,
    VIEW_W / 2, 336);
  const rows = [
    ['P / Esc', 'Resume'],
    ['R', 'Restart race'],
    ['Q', 'Quit to dashboard'],
    ['M', 'Mute / unmute'],
  ];
  rows.forEach(([key, what], i) => {
    const y = 388 + i * 38;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd23f';
    ctx.font = `900 19px ${FONT}`;
    ctx.fillText(key, VIEW_W / 2 - 18, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 19px ${FONT}`;
    ctx.fillText(what, VIEW_W / 2 + 18, y);
  });
  ctx.textAlign = 'left';
}

export function drawFinish(ctx, race, t) {
  finishRegions = [];
  drawBackdrop(ctx, race.trackDef, race.skyOffset, race.hillOffset, t);
  ctx.fillStyle = 'rgba(10,8,26,0.52)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // confetti
  const colors = ['#ffd23f', '#ff4d2e', '#37c8d9', '#b83a8c', '#2ee66b', '#ffffff'];
  for (let i = 0; i < 110; i++) {
    const cx = ((i * 137.5) % VIEW_W);
    const cy = ((i * 89.3 + t * (46 + (i % 5) * 17)) % (VIEW_H + 40)) - 20;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * (1 + (i % 4) * 0.6) + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.9;
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  const table = standings(race);
  const rank = race.finalRank || table.findIndex((e) => e.isPlayer) + 1;
  ctx.textAlign = 'center';
  ctx.font = `900 64px ${FONT}`;
  ctx.lineWidth = 11;
  ctx.strokeStyle = 'rgba(13,11,30,0.85)';
  const headline = rank === 1 ? '🏆 YOU WIN THE GP!' : `FINISHED ${ordinal(rank).toUpperCase()}`;
  ctx.strokeText(headline, VIEW_W / 2, 92);
  const hg = ctx.createLinearGradient(0, 36, 0, 96);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(0.6, '#ffd23f');
  hg.addColorStop(1, '#ff8c1a');
  ctx.fillStyle = hg;
  ctx.fillText(headline, VIEW_W / 2, 92);
  ctx.font = `800 21px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 5;
  const sub = `${race.trackDef.name} · ${race.lapsTotal} laps · your time ${fmtTime(race.finishTime)} · best lap ${fmtTime(race.bestLap)}`;
  ctx.strokeText(sub, VIEW_W / 2, 128);
  ctx.fillText(sub, VIEW_W / 2, 128);
  ctx.textAlign = 'left';

  // podium: 2nd, 1st, 3rd
  const podium = [
    { entry: table[1], place: 2, x: VIEW_W / 2 - 252, h: 118, color: '#c8ccd4' },
    { entry: table[0], place: 1, x: VIEW_W / 2, h: 168, color: '#ffd23f' },
    { entry: table[2], place: 3, x: VIEW_W / 2 + 252, h: 88, color: '#e09a5a' },
  ];
  const baseY = 560;
  for (const step of podium) {
    if (!step.entry) continue;
    const bob = Math.abs(Math.sin(t * 3.4 + step.place * 1.3)) * 9;
    drawKart(ctx, step.x, baseY - step.h - bob, step.place === 1 ? 204 : 168, step.entry.racer, {
      steer: Math.sin(t * 2 + step.place) * 0.3,
      boost: step.place === 1 ? 0.65 : 0,
    });
    ctx.fillStyle = step.color;
    ctx.beginPath();
    ctx.roundRect(step.x - 118, baseY - step.h, 236, step.h, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(13,11,30,0.88)';
    ctx.textAlign = 'center';
    ctx.font = `900 ${step.place === 1 ? 58 : 44}px ${FONT}`;
    ctx.fillText(String(step.place), step.x, baseY - step.h + (step.place === 1 ? 62 : 50));
    ctx.font = `900 21px ${FONT}`;
    ctx.fillText(step.entry.isPlayer ? 'YOU' : step.entry.name, step.x, baseY - 16);
    ctx.textAlign = 'left';
  }

  // full standings, left
  panel(ctx, 36, 168, 300, 8 * 34 + 52, 16, 0.72);
  label(ctx, 'FINAL STANDINGS', 58, 202, 19);
  table.forEach((entry, i) => {
    const y = 232 + i * 34;
    if (entry.isPlayer) {
      ctx.fillStyle = 'rgba(255,210,63,0.26)';
      ctx.beginPath();
      ctx.roundRect(48, y - 21, 276, 30, 8);
      ctx.fill();
    }
    ctx.fillStyle = entry.racer.body;
    ctx.beginPath();
    ctx.arc(72, y - 6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = entry.isPlayer ? '#ffd23f' : '#ffffff';
    ctx.font = `${entry.isPlayer ? 900 : 700} 18px ${FONT}`;
    ctx.fillText(`${i + 1}  ${entry.isPlayer ? 'YOU' : entry.name}`, 92, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = `700 16px ${FONT}`;
    ctx.fillText(entry.finishTime != null ? fmtTime(entry.finishTime) : 'racing…', 316, y);
    ctx.textAlign = 'left';
  });

  // lap times, right
  panel(ctx, VIEW_W - 336, 168, 300, 196, 16, 0.72);
  label(ctx, 'YOUR LAPS', VIEW_W - 314, 202, 19);
  race.lapTimes.forEach((lapTime, i) => {
    const y = 238 + i * 32;
    const isBest = lapTime === race.bestLap;
    ctx.fillStyle = isBest ? '#2ee66b' : '#ffffff';
    ctx.font = `${isBest ? 900 : 700} 18px ${FONT}`;
    ctx.fillText(`Lap ${i + 1}${isBest ? '  ★ best' : ''}`, VIEW_W - 314, y);
    ctx.textAlign = 'right';
    ctx.fillText(fmtTime(lapTime), VIEW_W - 58, y);
    ctx.textAlign = 'left';
  });

  // buttons
  const buttons = [
    { id: 'again', text: '↻  RACE AGAIN', x: VIEW_W / 2 - 330, primary: true },
    { id: 'dashboard', text: 'DASHBOARD', x: VIEW_W / 2 + 30, primary: false },
  ];
  for (const btn of buttons) {
    finishRegions.push({ id: btn.id, x: btn.x, y: 636, w: 300, h: 64 });
    ctx.fillStyle = btn.primary ? '#e63b2e' : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(btn.x, 636, 300, 64, 17);
    ctx.fill();
    ctx.strokeStyle = btn.primary ? '#ffd23f' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 3;
    ctx.stroke();
    label(ctx, btn.text, btn.x + 150, 678, 24, '#ffffff', 'center');
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = `700 16px ${FONT}`;
  ctx.fillText('Enter — race again · Q — dashboard', VIEW_W / 2, 736);
  ctx.textAlign = 'left';
}
