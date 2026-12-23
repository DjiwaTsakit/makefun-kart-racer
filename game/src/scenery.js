// Roadside scenery sprites and the parallax backdrop for each track:
// volcano coast at sunset, misty highlands at dawn, neon harbor at night.

import { VIEW_W, VIEW_H } from './config.js';

// Draw a roadside sprite. (x, y) ground point, h pixel height.
export function drawSprite(ctx, type, x, y, h, seed, t, theme) {
  ctx.save();
  ctx.translate(x, y);
  if (type === 'palm') {
    const lean = (seed - 0.5) * h * 0.35;
    ctx.strokeStyle = '#6b4a2f';
    ctx.lineWidth = h * 0.045;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(lean * 0.3, -h * 0.55, lean, -h * 0.92);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = h * 0.02;
    for (let i = 1; i < 6; i++) {
      const yy = -h * 0.15 * i;
      const xx = lean * (i / 6) * (i / 6);
      ctx.beginPath();
      ctx.moveTo(xx - h * 0.03, yy);
      ctx.lineTo(xx + h * 0.03, yy - h * 0.02);
      ctx.stroke();
    }
    // fronds
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI * 0.95 + (i / 7) * Math.PI * 0.95;
      const len = h * (0.42 + (i % 3) * 0.06);
      const sway = Math.sin(t * 1.4 + seed * 9 + i) * h * 0.012;
      ctx.strokeStyle = i % 2 ? '#1e7d4f' : '#27a05f';
      ctx.lineWidth = h * 0.028;
      ctx.beginPath();
      ctx.moveTo(lean, -h * 0.92);
      ctx.quadraticCurveTo(
        lean + Math.cos(ang) * len * 0.6, -h * 0.92 + Math.sin(ang) * len * 0.55 - h * 0.06,
        lean + Math.cos(ang) * len, -h * 0.92 + Math.sin(ang) * len + h * 0.14 + sway,
      );
      ctx.stroke();
    }
    ctx.fillStyle = '#7a4a21';
    for (const dx of [-0.05, 0.04, 0]) {
      ctx.beginPath();
      ctx.arc(lean + dx * h, -h * 0.9, h * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'pine') {
    ctx.fillStyle = '#5d3a22';
    ctx.fillRect(-h * 0.03, -h * 0.22, h * 0.06, h * 0.22);
    for (let i = 0; i < 4; i++) {
      const w = h * (0.52 - i * 0.11);
      const yy = -h * (0.18 + i * 0.2);
      ctx.fillStyle = i % 2 ? '#1f5c40' : '#27754f';
      ctx.beginPath();
      ctx.moveTo(-w / 2, yy);
      ctx.lineTo(0, yy - h * 0.34);
      ctx.lineTo(w / 2, yy);
      ctx.closePath();
      ctx.fill();
    }
  } else if (type === 'torch') {
    ctx.fillStyle = '#4a3320';
    ctx.fillRect(-h * 0.025, -h * 0.62, h * 0.05, h * 0.62);
    ctx.fillStyle = '#2c1e12';
    ctx.beginPath();
    ctx.moveTo(-h * 0.09, -h * 0.62);
    ctx.lineTo(h * 0.09, -h * 0.62);
    ctx.lineTo(h * 0.05, -h * 0.78);
    ctx.lineTo(-h * 0.05, -h * 0.78);
    ctx.closePath();
    ctx.fill();
    const flick = 0.85 + Math.sin(t * 13 + seed * 40) * 0.15 + Math.sin(t * 29 + seed * 7) * 0.08;
    const fh = h * 0.3 * flick;
    const g = ctx.createLinearGradient(0, -h * 0.78, 0, -h * 0.78 - fh);
    g.addColorStop(0, 'rgba(255,120,30,0.95)');
    g.addColorStop(0.55, 'rgba(255,190,60,0.9)');
    g.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-h * 0.07, -h * 0.78);
    ctx.quadraticCurveTo(-h * 0.02, -h * 0.78 - fh * 0.7, h * 0.015, -h * 0.78 - fh);
    ctx.quadraticCurveTo(h * 0.07, -h * 0.78 - fh * 0.55, h * 0.07, -h * 0.78);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(0, -h * 0.88, 0, 0, -h * 0.88, h * 0.42);
    glow.addColorStop(0, 'rgba(255,170,60,0.28)');
    glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -h * 0.88, h * 0.42, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'rock') {
    ctx.fillStyle = theme === 'harbor' ? '#2a2f3d' : '#4d4048';
    ctx.beginPath();
    ctx.moveTo(-h * 0.34, 0);
    ctx.lineTo(-h * 0.26, -h * 0.3);
    ctx.lineTo(-h * 0.05, -h * 0.46);
    ctx.lineTo(h * 0.2, -h * 0.38);
    ctx.lineTo(h * 0.36, -h * 0.14);
    ctx.lineTo(h * 0.3, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(-h * 0.26, -h * 0.3);
    ctx.lineTo(-h * 0.05, -h * 0.46);
    ctx.lineTo(h * 0.08, -h * 0.2);
    ctx.lineTo(-h * 0.12, -h * 0.12);
    ctx.closePath();
    ctx.fill();
  } else if (type === 'lamp') {
    ctx.strokeStyle = '#39415e';
    ctx.lineWidth = h * 0.035;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -h * 0.92);
    ctx.quadraticCurveTo(0, -h, h * 0.22, -h);
    ctx.stroke();
    const glow = ctx.createRadialGradient(h * 0.24, -h * 0.98, 0, h * 0.24, -h * 0.98, h * 0.4);
    glow.addColorStop(0, 'rgba(155,231,255,0.5)');
    glow.addColorStop(1, 'rgba(155,231,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(h * 0.24, -h * 0.98, h * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dff6ff';
    ctx.beginPath();
    ctx.arc(h * 0.24, -h * 0.98, h * 0.045, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'crate') {
    const s = h * 0.52;
    ctx.fillStyle = seed > 0.5 ? '#7a4a21' : '#2e6e8c';
    ctx.fillRect(-s / 2, -s, s, s);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = h * 0.03;
    ctx.strokeRect(-s / 2, -s, s, s);
    ctx.beginPath();
    ctx.moveTo(-s / 2, -s);
    ctx.lineTo(s / 2, 0);
    ctx.moveTo(s / 2, -s);
    ctx.lineTo(-s / 2, 0);
    ctx.stroke();
    ctx.fillStyle = seed > 0.5 ? '#8c5a2b' : '#37809f';
    ctx.fillRect(-s * 0.32, -s * 1.55, s * 0.64, s * 0.55);
    ctx.strokeRect(-s * 0.32, -s * 1.55, s * 0.64, s * 0.55);
  } else if (type === 'sign') {
    ctx.fillStyle = '#5d4a33';
    ctx.fillRect(-h * 0.025, -h * 0.55, h * 0.05, h * 0.55);
    ctx.fillStyle = '#f2ede0';
    ctx.save();
    ctx.translate(0, -h * 0.68);
    ctx.rotate((seed - 0.5) * 0.1);
    ctx.fillRect(-h * 0.3, -h * 0.14, h * 0.6, h * 0.28);
    ctx.strokeStyle = '#d63a2a';
    ctx.lineWidth = h * 0.035;
    ctx.strokeRect(-h * 0.3, -h * 0.14, h * 0.6, h * 0.28);
    // chevrons
    ctx.strokeStyle = '#27356e';
    ctx.lineWidth = h * 0.05;
    ctx.lineCap = 'round';
    for (const dx of [-0.16, 0, 0.16]) {
      ctx.beginPath();
      ctx.moveTo(dx * h - h * 0.06, -h * 0.07);
      ctx.lineTo(dx * h + h * 0.05, 0);
      ctx.lineTo(dx * h - h * 0.06, h * 0.07);
      ctx.stroke();
    }
    ctx.restore();
  } else if (type === 'shortcutSign') {
    ctx.fillStyle = '#4a3320';
    ctx.fillRect(-h * 0.03, -h * 0.7, h * 0.06, h * 0.7);
    ctx.save();
    ctx.translate(0, -h * 0.85);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-h * 0.52, -h * 0.17, h * 1.04, h * 0.34);
    ctx.strokeStyle = '#27356e';
    ctx.lineWidth = h * 0.04;
    ctx.strokeRect(-h * 0.52, -h * 0.17, h * 1.04, h * 0.34);
    ctx.fillStyle = '#27356e';
    ctx.font = `900 ${Math.round(h * 0.19)}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHORTCUT →', 0, h * 0.01);
    ctx.restore();
  } else if (type === 'billboard') {
    ctx.fillStyle = '#3a3d45';
    ctx.fillRect(-h * 0.32, -h * 0.55, h * 0.07, h * 0.55);
    ctx.fillRect(h * 0.25, -h * 0.55, h * 0.07, h * 0.55);
    const words = [
      ['EMBER', 'COLA', '#e63b2e', '#ffd23f'],
      ['SAMBAL', 'TURBO!', '#ff8c1a', '#ffffff'],
      ['TIDE', 'SHIELD', '#0e9aa7', '#ffffff'],
      ['KART GP', '★ ★ ★', '#27356e', '#ffd23f'],
    ];
    const [a, b, bg, fg] = words[Math.floor(seed * words.length) % words.length];
    ctx.fillStyle = bg;
    ctx.fillRect(-h * 0.75, -h * 1.28, h * 1.5, h * 0.78);
    ctx.strokeStyle = '#f2ede0';
    ctx.lineWidth = h * 0.045;
    ctx.strokeRect(-h * 0.75, -h * 1.28, h * 1.5, h * 0.78);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(h * 0.3)}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.fillText(a, 0, -h * 1.05);
    ctx.font = `900 ${Math.round(h * 0.26)}px "Trebuchet MS", Verdana, sans-serif`;
    ctx.fillText(b, 0, -h * 0.72);
  }
  ctx.restore();
}

// Start/finish gantry spanning the road. (cx, roadY) centre at road level,
// roadHalfW = projected half width of the road there, scaleH = gantry height.
export function drawGantry(ctx, cx, roadY, roadHalfW, height, lights) {
  const topY = roadY - height;
  const postW = Math.max(6, roadHalfW * 0.055);
  ctx.fillStyle = '#23242b';
  ctx.fillRect(cx - roadHalfW - postW, topY, postW, height);
  ctx.fillRect(cx + roadHalfW, topY, postW, height);
  // truss beam
  const beamH = height * 0.17;
  ctx.fillStyle = '#27356e';
  ctx.fillRect(cx - roadHalfW - postW, topY, roadHalfW * 2 + postW * 2, beamH);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = Math.max(1.5, postW * 0.22);
  const cells = 14;
  for (let i = 0; i < cells; i++) {
    const x0 = cx - roadHalfW + (i * roadHalfW * 2) / cells;
    const x1 = cx - roadHalfW + ((i + 1) * roadHalfW * 2) / cells;
    ctx.beginPath();
    ctx.moveTo(x0, topY + beamH);
    ctx.lineTo(x1, topY);
    ctx.stroke();
  }
  // chequered banner strip
  const sq = (roadHalfW * 2) / 24;
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#14151a' : '#f7f4ea';
      ctx.fillRect(cx - roadHalfW + i * sq, topY + beamH + j * sq * 0.62, sq, sq * 0.62);
    }
  }
  // title plate
  const plateW = Math.min(roadHalfW * 1.05, 560);
  const plateH = Math.min(beamH * 1.25, 64);
  ctx.fillStyle = '#e63b2e';
  ctx.fillRect(cx - plateW / 2, topY - plateH * 0.55, plateW, plateH);
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = Math.max(2, postW * 0.3);
  ctx.strokeRect(cx - plateW / 2, topY - plateH * 0.55, plateW, plateH);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(plateH * 0.52)}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EMBER COAST KART GP', cx, topY - plateH * 0.55 + plateH / 2 + 1);
  // countdown lights under the beam
  if (lights != null) {
    const ly = topY + beamH + sq * 1.24 + height * 0.055;
    const lr = Math.max(5, height * 0.032);
    for (let i = 0; i < 3; i++) {
      const on = lights > i;
      ctx.fillStyle = on ? (lights >= 3 ? '#2ee66b' : '#ff3348') : 'rgba(20,21,26,0.75)';
      if (on) {
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = lr * 1.6;
      }
      ctx.beginPath();
      ctx.arc(cx + (i - 1) * lr * 3.1, ly, lr, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#f2ede0';
      ctx.lineWidth = Math.max(1.5, lr * 0.22);
      ctx.stroke();
    }
  }
}

// Parallax backdrop. skyOffset/hillOffset accumulate with steering & curves.
export function drawBackdrop(ctx, track, skyOffset, hillOffset, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H * 0.62);
  sky.addColorStop(0, track.sky[0]);
  sky.addColorStop(0.45, track.sky[1]);
  sky.addColorStop(0.78, track.sky[2]);
  sky.addColorStop(1, track.sky[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const horizon = VIEW_H * 0.52;

  // ground below the horizon (the road covers most of it while racing;
  // dashboard and podium sit on it)
  const ground = ctx.createLinearGradient(0, horizon, 0, VIEW_H);
  ground.addColorStop(0, track.vergeA);
  ground.addColorStop(1, track.vergeB);
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, VIEW_W, VIEW_H - horizon);

  if (track.scene === 'harbor') {
    // stars
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 90; i++) {
      const sx = ((i * 173.3 - skyOffset * 30) % VIEW_W + VIEW_W) % VIEW_W;
      const sy = (i * 97.7) % (VIEW_H * 0.36);
      ctx.globalAlpha = 0.35 + ((i * 37) % 10) / 16;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // moon
    const mx = VIEW_W * 0.78 - skyOffset * 60;
    ctx.fillStyle = '#eef1ff';
    ctx.beginPath();
    ctx.arc(mx, 96, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = track.sky[0];
    ctx.beginPath();
    ctx.arc(mx + 16, 86, 30, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // sun with halo
    const sx = VIEW_W * (track.scene === 'volcano' ? 0.7 : 0.26) - skyOffset * 70;
    const sy = track.scene === 'volcano' ? horizon - 128 : horizon - 190;
    const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, 190);
    halo.addColorStop(0, 'rgba(255,220,150,0.75)');
    halo.addColorStop(1, 'rgba(255,180,90,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 200, sy - 200, 400, 400);
    ctx.fillStyle = track.sun;
    ctx.beginPath();
    ctx.arc(sx, sy, track.scene === 'volcano' ? 52 : 40, 0, Math.PI * 2);
    ctx.fill();
    // clouds
    ctx.fillStyle = track.scene === 'volcano' ? 'rgba(90,35,80,0.55)' : 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 263 - skyOffset * 46 - t * 4) % (VIEW_W + 320) + VIEW_W + 320) % (VIEW_W + 320) - 160;
      const cy = 52 + (i % 3) * 46 + (i * 13) % 22;
      cloud(ctx, cx, cy, 52 + (i % 4) * 16);
    }
  }

  if (track.scene === 'volcano') {
    // the volcano, smoking, left of the sun
    const vx = VIEW_W * 0.3 - hillOffset * 130;
    ctx.fillStyle = track.far;
    ctx.beginPath();
    ctx.moveTo(vx - 330, horizon);
    ctx.quadraticCurveTo(vx - 120, horizon - 215, vx - 42, horizon - 252);
    ctx.lineTo(vx + 46, horizon - 252);
    ctx.quadraticCurveTo(vx + 150, horizon - 200, vx + 350, horizon);
    ctx.closePath();
    ctx.fill();
    // glowing crater rim
    ctx.strokeStyle = 'rgba(255,122,42,0.9)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(vx - 40, horizon - 250);
    ctx.quadraticCurveTo(vx + 2, horizon - 242, vx + 46, horizon - 250);
    ctx.stroke();
    // ash-darkened upper cone
    ctx.fillStyle = 'rgba(20,10,26,0.35)';
    ctx.beginPath();
    ctx.moveTo(vx - 118, horizon - 168);
    ctx.quadraticCurveTo(vx - 60, horizon - 228, vx - 42, horizon - 252);
    ctx.lineTo(vx + 46, horizon - 252);
    ctx.quadraticCurveTo(vx + 82, horizon - 214, vx + 128, horizon - 162);
    ctx.quadraticCurveTo(vx, horizon - 196, vx - 118, horizon - 168);
    ctx.closePath();
    ctx.fill();
    // smoke puffs
    ctx.fillStyle = 'rgba(70,45,80,0.5)';
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.07 + i / 5) % 1;
      ctx.globalAlpha = 0.5 * (1 - p);
      ctx.beginPath();
      ctx.arc(vx + 6 + p * 90, horizon - 262 - p * 105, 16 + p * 38, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ridge(ctx, horizon, hillOffset * 210, track.mid, 74, 0.9);
    // sea band on the right
    ctx.fillStyle = track.sea;
    ctx.fillRect(0, horizon - 6, VIEW_W, 26);
    ctx.fillStyle = track.seaHi;
    for (let i = 0; i < 26; i++) {
      const wx = ((i * 149 - hillOffset * 300 - t * 26) % VIEW_W + VIEW_W) % VIEW_W;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(wx, horizon + 2 + (i % 3) * 6, 34, 3);
    }
    ctx.globalAlpha = 1;
  } else if (track.scene === 'highlands') {
    ridge(ctx, horizon, hillOffset * 120, track.far, 150, 1.7);
    // mist bands
    ctx.fillStyle = 'rgba(240,248,242,0.4)';
    ctx.fillRect(0, horizon - 96, VIEW_W, 30);
    ctx.fillStyle = 'rgba(240,248,242,0.55)';
    ctx.fillRect(0, horizon - 52, VIEW_W, 26);
    ridge(ctx, horizon + 4, hillOffset * 230, track.mid, 92, 2.6);
    // terrace stripes
    ctx.strokeStyle = 'rgba(215,240,180,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, horizon - 14 - i * 13);
      for (let x = 0; x <= VIEW_W; x += 80) {
        ctx.lineTo(x, horizon - 14 - i * 13 + Math.sin(x * 0.008 + i * 2 + hillOffset * 4) * 6);
      }
      ctx.stroke();
    }
  } else {
    // harbor skyline + cranes
    ctx.fillStyle = track.far;
    for (let i = 0; i < 16; i++) {
      const bw = 74 + (i % 4) * 26;
      const bh = 90 + ((i * 53) % 150);
      const bx = ((i * 127 - hillOffset * 150) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
      ctx.fillRect(bx, horizon - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,210,110,0.85)';
      for (let wy = 0; wy < bh - 18; wy += 17) {
        for (let wx = 8; wx < bw - 10; wx += 15) {
          if ((i * 31 + wy * 7 + wx * 13) % 5 < 2) ctx.fillRect(bx + wx, horizon - bh + 10 + wy, 7, 9);
        }
      }
      ctx.fillStyle = track.far;
    }
    ctx.strokeStyle = track.mid;
    ctx.lineWidth = 9;
    for (const baseX of [0.16, 0.58, 0.88]) {
      const cx = VIEW_W * baseX - hillOffset * 260;
      ctx.beginPath();
      ctx.moveTo(cx, horizon);
      ctx.lineTo(cx, horizon - 196);
      ctx.lineTo(cx + 168, horizon - 196);
      ctx.moveTo(cx, horizon - 196);
      ctx.lineTo(cx - 66, horizon - 196);
      ctx.moveTo(cx + 128, horizon - 196);
      ctx.lineTo(cx + 128, horizon - 128);
      ctx.stroke();
      ctx.fillStyle = '#ff2e88';
      ctx.beginPath();
      ctx.arc(cx, horizon - 204, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = track.mid;
    }
    ctx.fillStyle = track.sea;
    ctx.fillRect(0, horizon - 4, VIEW_W, 22);
    ctx.fillStyle = track.seaHi;
    for (let i = 0; i < 22; i++) {
      const wx = ((i * 173 - hillOffset * 320 - t * 18) % VIEW_W + VIEW_W) % VIEW_W;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(wx, horizon + 3 + (i % 3) * 5, 40, 3);
    }
    ctx.globalAlpha = 1;
  }
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, s, s * 0.32, 0, 0, Math.PI * 2);
  ctx.ellipse(x - s * 0.55, y + s * 0.1, s * 0.6, s * 0.24, 0, 0, Math.PI * 2);
  ctx.ellipse(x + s * 0.55, y + s * 0.08, s * 0.66, s * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
}

function ridge(ctx, horizon, offset, color, amp, freq) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, horizon + 30);
  for (let x = 0; x <= VIEW_W; x += 32) {
    const y = horizon - Math.abs(Math.sin((x + offset) * 0.004 * freq)) * amp
      - Math.sin((x + offset) * 0.011 * freq) * amp * 0.28;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, horizon + 30);
  ctx.closePath();
  ctx.fill();
}
