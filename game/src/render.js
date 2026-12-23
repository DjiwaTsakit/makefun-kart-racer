// Pseudo-3D road renderer: projected segments with curves and hills,
// roadside sprites, rival karts, item boxes, boost pads and particles.

import {
  VIEW_W, VIEW_H, SEG_LEN, ROAD_W, CAM_H, CAM_DEPTH, PLAYER_Z,
  DRAW_DIST, FOG_DENSITY, MAX_SPEED,
} from './config.js';
import { findSegment, segmentIndexAt } from './track.js';
import { drawBackdrop, drawSprite, drawGantry } from './scenery.js';
import { drawKart, drawItemIcon } from './kart-art.js';

const SPRITE_HEIGHTS = {
  palm: 1750, pine: 1950, torch: 820, rock: 520, lamp: 1550,
  crate: 680, sign: 830, billboard: 1520, shortcutSign: 980,
};
const KART_WORLD_W = 570;

function project(p, cameraX, cameraY, cameraZ) {
  p.camera.x = (p.world.x || 0) - cameraX;
  p.camera.y = p.world.y - cameraY;
  p.camera.z = p.world.z - cameraZ;
  p.screen.scale = CAM_DEPTH / Math.max(1, p.camera.z);
  p.screen.x = Math.round(VIEW_W / 2 + (p.screen.scale * p.camera.x * VIEW_W) / 2);
  p.screen.y = Math.round(VIEW_H / 2 - (p.screen.scale * p.camera.y * VIEW_H) / 2);
  p.screen.w = Math.round((p.screen.scale * ROAD_W * VIEW_W) / 2);
}

function polygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function expFog(distance, density) {
  return 1 / Math.pow(Math.E, distance * distance * density);
}

function renderSegment(ctx, race, seg) {
  const def = race.trackDef;
  const p1 = seg.p1.screen;
  const p2 = seg.p2.screen;
  const band = seg.band;

  // verge
  ctx.fillStyle = band ? def.vergeA : def.vergeB;
  ctx.fillRect(0, p2.y, VIEW_W, p1.y - p2.y);

  // shortcut pavement on the right verge
  if (seg.shortcut === 1) {
    polygon(ctx,
      p1.x + p1.w * 0.98, p1.y, p1.x + p1.w * 2.25, p1.y,
      p2.x + p2.w * 2.25, p2.y, p2.x + p2.w * 0.98, p2.y,
      band ? '#c9a06a' : '#bd945e');
    polygon(ctx,
      p1.x + p1.w * 2.18, p1.y, p1.x + p1.w * 2.25, p1.y,
      p2.x + p2.w * 2.25, p2.y, p2.x + p2.w * 2.18, p2.y, '#ffd23f');
  }

  // kerbs
  const k1 = p1.w * 1.13;
  const k2 = p2.w * 1.13;
  polygon(ctx, p1.x - k1, p1.y, p1.x + k1, p1.y, p2.x + k2, p2.y, p2.x - k2, p2.y,
    band ? def.kerbA : def.kerbB);
  // asphalt
  polygon(ctx, p1.x - p1.w, p1.y, p1.x + p1.w, p1.y, p2.x + p2.w, p2.y, p2.x - p2.w, p2.y,
    band ? def.roadA : def.roadB);

  // start/finish chequer band
  if (seg.index === 0 || seg.index === 1) {
    const cols = 12;
    for (let i = 0; i < cols; i++) {
      const fx1 = -1 + (2 * i) / cols;
      const fx2 = -1 + (2 * (i + 1)) / cols;
      polygon(ctx,
        p1.x + p1.w * fx1, p1.y, p1.x + p1.w * fx2, p1.y,
        p2.x + p2.w * fx2, p2.y, p2.x + p2.w * fx1, p2.y,
        (i + seg.index) % 2 ? '#14151a' : '#f7f4ea');
    }
  } else if (band) {
    // lane lines
    for (const laneX of [-0.34, 0.34]) {
      const lw1 = Math.max(1, p1.w * 0.022);
      const lw2 = Math.max(1, p2.w * 0.022);
      polygon(ctx,
        p1.x + p1.w * laneX - lw1, p1.y, p1.x + p1.w * laneX + lw1, p1.y,
        p2.x + p2.w * laneX + lw2, p2.y, p2.x + p2.w * laneX - lw2, p2.y, def.line);
    }
    // edge lines
    for (const edgeX of [-0.96, 0.96]) {
      const lw1 = Math.max(1, p1.w * 0.03);
      const lw2 = Math.max(1, p2.w * 0.03);
      polygon(ctx,
        p1.x + p1.w * edgeX - lw1, p1.y, p1.x + p1.w * edgeX + lw1, p1.y,
        p2.x + p2.w * edgeX + lw2, p2.y, p2.x + p2.w * edgeX - lw2, p2.y, def.line);
    }
  }

  // boost pads: glowing chevrons lying on the asphalt
  for (const pad of seg.pads) {
    const cx1 = p1.x + p1.w * pad.offset;
    const cx2 = p2.x + p2.w * pad.offset;
    const hw1 = p1.w * 0.4;
    const hw2 = p2.w * 0.4;
    polygon(ctx, cx1 - hw1, p1.y, cx1 + hw1, p1.y, cx2 + hw2, p2.y, cx2 - hw2, p2.y,
      'rgba(30,140,190,0.85)');
    ctx.strokeStyle = '#9be7ff';
    ctx.lineWidth = Math.max(1.5, p1.w * 0.035);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx1 - hw1 * 0.62, p1.y - (p1.y - p2.y) * 0.18);
    ctx.lineTo(cx1, p2.y + (p1.y - p2.y) * 0.12);
    ctx.lineTo(cx1 + hw1 * 0.62, p1.y - (p1.y - p2.y) * 0.18);
    ctx.stroke();
  }

  // fog
  if (seg.fog < 0.98) {
    ctx.globalAlpha = 1 - seg.fog;
    ctx.fillStyle = def.fog;
    ctx.fillRect(0, p2.y, VIEW_W, p1.y - p2.y);
    ctx.globalAlpha = 1;
  }
}

function screenPointFor(race, dist, offset) {
  // Interpolate a rival/particle position from its segment's projection.
  const z = ((race.startZ + dist) % race.track.length + race.track.length) % race.track.length;
  const seg = findSegment(race.track, z);
  if (seg._frame !== race._frame) return null;
  const pct = (z % SEG_LEN) / SEG_LEN;
  const scale = seg.p1.screen.scale + (seg.p2.screen.scale - seg.p1.screen.scale) * pct;
  const baseX = seg.p1.screen.x + (seg.p2.screen.x - seg.p1.screen.x) * pct;
  const baseY = seg.p1.screen.y + (seg.p2.screen.y - seg.p1.screen.y) * pct;
  return {
    x: baseX + (scale * offset * ROAD_W * VIEW_W) / 2,
    y: baseY,
    scale,
    clip: seg.clip,
    fog: seg.fog,
  };
}

export function renderRace(ctx, race, t) {
  race._frame = (race._frame || 0) + 1;
  drawBackdrop(ctx, race.trackDef, race.skyOffset, race.hillOffset, t);

  const track = race.track;
  const baseSegment = findSegment(track, race.position);
  const basePercent = (race.position % SEG_LEN) / SEG_LEN;
  const playerSegment = findSegment(track, race.position + PLAYER_Z);
  const playerPercent = ((race.position + PLAYER_Z) % SEG_LEN) / SEG_LEN;
  const playerY = playerSegment.p1.world.y
    + (playerSegment.p2.world.y - playerSegment.p1.world.y) * playerPercent;

  let maxY = VIEW_H;
  let x = 0;
  let dx = -(baseSegment.curve * basePercent);

  for (let n = 0; n < DRAW_DIST; n++) {
    const seg = track.segments[(baseSegment.index + n) % track.count];
    seg.looped = seg.index < baseSegment.index;
    seg.fog = expFog(n / DRAW_DIST, FOG_DENSITY);
    seg.clip = maxY;
    seg._frame = race._frame;
    const camZ = race.position - (seg.looped ? track.length : 0);
    project(seg.p1, race.playerX * ROAD_W - x, playerY + CAM_H, camZ);
    project(seg.p2, race.playerX * ROAD_W - x - dx, playerY + CAM_H, camZ);
    x += dx;
    dx += seg.curve;
    if (seg.p1.camera.z <= CAM_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxY) {
      seg._hidden = true;
      continue;
    }
    seg._hidden = false;
    renderSegment(ctx, race, seg);
    maxY = seg.p1.screen.y;
  }

  // sprites, items and karts, far to near
  for (let n = DRAW_DIST - 1; n >= 1; n--) {
    const seg = track.segments[(baseSegment.index + n) % track.count];
    if (seg._hidden) continue;
    const p1 = seg.p1.screen;

    for (const sprite of seg.sprites) {
      if (sprite.type === 'gantry') {
        const lights = race.phase === 'countdown' ? race.lights : race.phase === 'racing' && race.raceT < 1.2 ? 3 : null;
        drawGantry(ctx, p1.x, p1.y, p1.w * 1.12, 1420 * p1.scale * (VIEW_W / 2), lights);
        continue;
      }
      const hWorld = (SPRITE_HEIGHTS[sprite.type] || 900) * sprite.scale;
      const destH = hWorld * p1.scale * (VIEW_W / 2);
      if (destH < 4) continue;
      const destX = p1.x + (p1.scale * sprite.offset * ROAD_W * VIEW_W) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, VIEW_W, seg.clip);
      ctx.clip();
      if (seg.fog < 0.92) ctx.globalAlpha = Math.max(0.25, seg.fog + 0.25);
      drawSprite(ctx, sprite.type, destX, p1.y, destH, sprite.seed, t, race.trackDef.id);
      ctx.restore();
    }

    // item boxes: floating, spinning, impossible to miss
    for (const box of seg.boxes) {
      if (box.taken) continue;
      const size = 400 * p1.scale * (VIEW_W / 2);
      if (size < 5) continue;
      const bx = p1.x + (p1.scale * box.offset * ROAD_W * VIEW_W) / 2;
      const bob = Math.sin(t * 3.2 + seg.index) * size * 0.14;
      const by = p1.y - size * 0.95 + bob;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, VIEW_W, seg.clip);
      ctx.clip();
      const glow = ctx.createRadialGradient(bx, by, size * 0.1, bx, by, size * 1.15);
      glow.addColorStop(0, 'rgba(255,210,63,0.5)');
      glow.addColorStop(1, 'rgba(255,210,63,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, size * 1.15, 0, Math.PI * 2);
      ctx.fill();
      const squash = 0.72 + Math.abs(Math.sin(t * 2.6 + seg.index * 0.7)) * 0.28;
      ctx.translate(bx, by);
      ctx.scale(squash, 1);
      const g = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
      g.addColorStop(0, '#ffe45e');
      g.addColorStop(0.5, '#ffb347');
      g.addColorStop(1, '#ff7a2e');
      ctx.fillStyle = g;
      const r = size * 0.18;
      ctx.beginPath();
      ctx.roundRect(-size / 2, -size / 2, size, size, r);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, size * 0.055);
      ctx.stroke();
      ctx.fillStyle = '#a91f16';
      ctx.font = `900 ${Math.round(size * 0.72)}px "Trebuchet MS", Verdana, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, size * 0.04);
      ctx.restore();
    }

    // coconut mines on the asphalt
    for (const mine of seg.mines) {
      if (!mine.armed) continue;
      const size = 300 * p1.scale * (VIEW_W / 2);
      if (size < 4) continue;
      const mx = p1.x + (p1.scale * mine.offset * ROAD_W * VIEW_W) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, VIEW_W, seg.clip);
      ctx.clip();
      drawItemIcon(ctx, 'mine', mx, p1.y - size * 0.42, size);
      if (Math.sin(t * 9 + seg.index) > 0.2) {
        ctx.fillStyle = '#ff3348';
        ctx.beginPath();
        ctx.arc(mx, p1.y - size * 0.98, Math.max(1.5, size * 0.07), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // rival karts on this segment
    for (const rival of race.rivals) {
      const z = ((race.startZ + rival.dist) % track.length + track.length) % track.length;
      if (segmentIndexAt(track, z) !== seg.index) continue;
      const gap = rival.dist - race.totalDist;
      if (gap < -SEG_LEN * 1.2 || gap > DRAW_DIST * SEG_LEN) continue;
      const pt = screenPointFor(race, rival.dist, rival.offset);
      if (!pt) continue;
      const w = KART_WORLD_W * pt.scale * (VIEW_W / 2);
      if (w < 6) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, VIEW_W, Math.max(pt.clip, pt.y));
      ctx.clip();
      const bounce = Math.sin(t * 17 + rival.wobble * 4) * w * 0.012 * (rival.speed / MAX_SPEED);
      drawKart(ctx, pt.x, pt.y + bounce, w, rival.racer, {
        steer: Math.max(-1, Math.min(1, (rival.lane - rival.offset) * 2.4)),
        lean: Math.max(-0.16, Math.min(0.16, (rival.offset - rival.lane) * 0.22)),
        boost: rival.spinT > 0 ? 0 : (rival.speed > MAX_SPEED * 0.94 ? 0.55 : 0),
        spin: rival.spinT > 0 ? (1.5 - rival.spinT) * 9 : 0,
      });
      // name tag when close enough to read
      if (w > 74 && race.phase !== 'countdown') {
        ctx.font = `800 ${Math.round(Math.min(17, w * 0.13))}px "Trebuchet MS", Verdana, sans-serif`;
        ctx.textAlign = 'center';
        const label = rival.name;
        const tw = ctx.measureText(label).width + 14;
        ctx.fillStyle = 'rgba(16,14,28,0.62)';
        ctx.beginPath();
        ctx.roundRect(pt.x - tw / 2, pt.y - w * 0.98, tw, 21, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, pt.x, pt.y - w * 0.98 + 11);
      }
      ctx.restore();
    }
  }

  // tide-wave projectiles
  for (const wave of race.waves) {
    const pt = screenPointFor(race, wave.dist, wave.offset);
    if (!pt) continue;
    const size = 900 * pt.scale * (VIEW_W / 2);
    if (size < 8) continue;
    drawItemIcon(ctx, 'wave', pt.x, pt.y - size * 0.4, size);
    ctx.fillStyle = 'rgba(190,233,255,0.7)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(pt.x + (Math.random() - 0.5) * size * 0.9, pt.y - Math.random() * size * 0.3,
        size * 0.06 * (0.6 + Math.random()), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // particles
  for (const p of race.particles) {
    const pt = screenPointFor(race, p.dist, p.offset);
    if (!pt) continue;
    const size = Math.max(1.5, p.size * pt.scale * 1900);
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y - p.y * pt.scale * (VIEW_W / 2) * 0.55, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // player kart, big and centre-frame
  const speedPercent = race.speed / MAX_SPEED;
  const bounce = Math.sin(t * 21) * 2.2 * speedPercent
    + (race.offroad ? Math.sin(t * 47) * 4.5 : 0);
  const shakeX = race.shake > 0 ? (Math.random() - 0.5) * race.shake * 9 : 0;
  const kartW = 338 + (race.boostT > 0 ? 14 : 0);
  const kartX = VIEW_W / 2 + race.steerVis * 26 + shakeX;
  const kartY = VIEW_H - 14 + bounce;
  drawKart(ctx, kartX, kartY, kartW, race.racer, {
    steer: race.steerVis,
    lean: race.drift.active ? race.drift.dir * 0.14 : race.steerVis * 0.045,
    boost: race.boostT > 0 ? 1 : speedPercent > 0.93 ? 0.4 : 0,
    spin: race.spinT > 0 ? (1.35 - race.spinT) * 10 : 0,
    shield: race.shieldT > 0,
    brake: race._braking,
  });

  // speed streaks + boost vignette
  if (speedPercent > 0.72 || race.boostT > 0) {
    const intensity = Math.min(1, (speedPercent - 0.6) * 1.8 + (race.boostT > 0 ? 0.45 : 0));
    ctx.strokeStyle = `rgba(255,255,255,${0.1 * intensity})`;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      const y = ((i * 211 + t * 1900) % VIEW_H);
      const x0 = VIEW_W / 2 + side * (400 + (i % 4) * 58);
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + side * 30 * intensity, y + 74 * intensity);
      ctx.stroke();
    }
  }
  if (race.boostT > 0) {
    const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.95);
    vg.addColorStop(0, 'rgba(255,120,40,0)');
    vg.addColorStop(1, 'rgba(255,80,30,0.3)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
