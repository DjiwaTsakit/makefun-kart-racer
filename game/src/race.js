// Race simulation: player physics with drift-to-boost, rival AI with
// rubber-banding, item boxes and comeback items, laps and standings.

import {
  SEG_LEN, MAX_SPEED, CENTRIFUGAL, PLAYER_Z, RACERS, RIVAL_NAMES, ITEM_POOL,
} from './config.js';
import { buildTrack, findSegment, segmentIndexAt, seeded } from './track.js';
import { sfx } from './audio.js';

export function createRace({ trackDef, racer, difficulty, laps }) {
  const track = buildTrack(trackDef);
  const rand = seeded(987654 + laps * 131);
  const startZ = track.length - 13 * SEG_LEN;

  const rivals = RIVAL_NAMES.map((name, i) => {
    const row = Math.floor(i / 2);
    return {
      name,
      racer: { ...RACERS[(i + 1) % RACERS.length], number: [4, 9, 2, 12, 6, 8, 10][i] },
      dist: (13.5 - row * 3.2) * SEG_LEN + (i % 2) * SEG_LEN * 0.7,
      offset: i % 2 === 0 ? -0.48 : 0.48,
      lane: i % 2 === 0 ? -0.48 : 0.48,
      laneTimer: 2 + rand() * 4,
      speed: 0,
      skill: 0.9 + rand() * 0.16,
      spinT: 0,
      finished: false,
      finishTime: null,
      wobble: rand() * Math.PI * 2,
      dropTimer: 9 + rand() * 14,
      isPlayer: false,
    };
  });

  return {
    track,
    trackDef,
    racer,
    difficulty,
    lapsTotal: laps,
    startZ,
    finishDist: 13 * SEG_LEN + laps * track.length,
    phase: 'countdown',
    countdownT: 3.9,
    lights: 0,
    lastBeep: -1,
    holdT: 0,
    // position is the camera; the kart itself sits PLAYER_Z ahead of it,
    // and totalDist 0 is the kart's grid slot at startZ.
    position: startZ - PLAYER_Z,
    totalDist: 0,
    playerX: -0.48,
    speed: 0,
    steerVis: 0,
    drift: { active: false, dir: 0, charge: 0 },
    boostT: 0,
    boostPower: 1,
    shieldT: 0,
    spinT: 0,
    invulnT: 0,
    item: null,
    rouletteT: 0,
    rouletteShown: 'turbo',
    lap: 0,
    lapStartT: 0,
    lapTimes: [],
    bestLap: null,
    raceT: 0,
    rank: 8,
    offroad: false,
    onShortcut: false,
    shake: 0,
    banner: null,
    particles: [],
    waves: [],
    rivals,
    skyOffset: 0,
    hillOffset: 0,
    finished: false,
    finishTime: null,
    finalRank: null,
    padCooldown: 0,
    bumpCooldown: 0,
    sparkCooldown: 0,
    time: 0,
  };
}

export function playerSegment(race) {
  return findSegment(race.track, race.position + PLAYER_Z);
}

export function standings(race) {
  const entries = [
    {
      name: 'YOU', racer: race.racer, dist: race.totalDist, isPlayer: true,
      finished: race.finished, finishTime: race.finishTime,
    },
    ...race.rivals.map((r) => ({
      name: r.name, racer: r.racer, dist: r.dist, isPlayer: false,
      finished: r.finished, finishTime: r.finishTime,
    })),
  ];
  entries.sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.dist - a.dist;
  });
  return entries;
}

function setBanner(race, text, sub, dur = 2.2) {
  race.banner = { text, sub, t: dur, dur };
}

function burst(race, dist, offset, colors, count, spread = 1) {
  for (let i = 0; i < count; i++) {
    race.particles.push({
      dist: dist + (Math.random() - 0.5) * SEG_LEN * 0.6,
      offset: offset + (Math.random() - 0.5) * 0.3,
      y: 30 + Math.random() * 90,
      vx: (Math.random() - 0.5) * 1.6 * spread,
      vy: 140 + Math.random() * 260,
      life: 0.55 + Math.random() * 0.6,
      maxLife: 1.1,
      color: colors[i % colors.length],
      size: 5 + Math.random() * 9,
    });
  }
}

export function useItem(race) {
  if (race.phase !== 'racing' || !race.item || race.spinT > 0) return;
  const item = race.item;
  race.item = null;
  if (item === 'turbo') {
    race.boostT = Math.max(race.boostT, 2.3);
    race.boostPower = 1.5;
    sfx.boost();
    setBanner(race, 'SAMBAL TURBO!', 'Feel the heat', 1.1);
  } else if (item === 'mine') {
    const idx = segmentIndexAt(race.track, race.position + PLAYER_Z - SEG_LEN * 1.6);
    race.track.segments[idx].mines.push({ offset: race.playerX, armed: true, placed: false, fresh: 1.2 });
    sfx.dropMine();
  } else if (item === 'shield') {
    race.shieldT = 9;
    sfx.shieldUp();
  } else if (item === 'wave') {
    race.waves.push({
      dist: race.totalDist + SEG_LEN * 1.2,
      offset: race.playerX,
      speed: race.speed + MAX_SPEED * 0.55,
      life: 3.2,
    });
    sfx.wave();
  }
}

function spinRival(race, rival) {
  if (rival.spinT > 0 || rival.finished) return;
  rival.spinT = 1.5;
  burst(race, rival.dist, rival.offset, ['#ffd23f', '#ffffff', '#ff8c1a'], 16);
}

function hitPlayer(race, cause) {
  if (race.invulnT > 0 || race.spinT > 0) return;
  if (race.shieldT > 0) {
    race.shieldT = 0;
    race.invulnT = 1.4;
    burst(race, race.totalDist, race.playerX, ['#9be7ff', '#ffffff', '#37c8d9'], 22);
    setBanner(race, 'SHIELD POPPED!', 'The tide took that one for you', 1.4);
    sfx.shieldUp();
    return;
  }
  race.spinT = 1.35;
  race.invulnT = 2.2;
  race.drift.active = false;
  race.drift.charge = 0;
  race.boostT = 0;
  burst(race, race.totalDist, race.playerX, ['#ffd23f', '#ffffff', '#ff4d2e'], 24);
  setBanner(race, cause === 'mine' ? 'COCONUT MINE!' : 'WIPED OUT!', 'One spin — shake it off', 1.5);
  sfx.spinHit();
}

function pickItem(race) {
  // Comeback weighting: the further back you are, the hotter the box.
  let pool = ITEM_POOL;
  if (race.rank >= 6) pool = ['turbo', 'turbo', 'wave', 'turbo', 'wave', 'shield'];
  else if (race.rank === 1) pool = ['mine', 'shield', 'mine', 'turbo', 'shield'];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function updateRace(race, input, dt) {
  race.time += dt;
  if (race.banner) {
    race.banner.t -= dt;
    if (race.banner.t <= 0) race.banner = null;
  }
  for (const p of race.particles) {
    p.life -= dt;
    p.offset += p.vx * dt;
    p.y += p.vy * dt;
    p.vy -= 620 * dt;
    if (p.y < 0) { p.y = 0; p.vy *= -0.35; }
  }
  race.particles = race.particles.filter((p) => p.life > 0);
  race.padCooldown = Math.max(0, race.padCooldown - dt);
  race.bumpCooldown = Math.max(0, race.bumpCooldown - dt);
  race.sparkCooldown = Math.max(0, race.sparkCooldown - dt);
  race.invulnT = Math.max(0, race.invulnT - dt);
  race.shieldT = Math.max(0, race.shieldT - dt);

  const seg = playerSegment(race);
  const speedPercent = race.speed / MAX_SPEED;

  if (race.phase === 'countdown') {
    race.countdownT -= dt;
    race.lights = race.countdownT > 2.9 ? 0 : race.countdownT > 1.9 ? 1 : race.countdownT > 0.9 ? 2 : 3;
    const beepStage = race.countdownT > 2.9 ? 0 : race.countdownT > 1.9 ? 1 : race.countdownT > 0.9 ? 2 : 3;
    if (beepStage !== race.lastBeep && beepStage > 0) {
      race.lastBeep = beepStage;
      sfx.countBeep(false);
    }
    if (input.up) race.holdT += dt; else race.holdT = 0;
    race.steerVis += ((input.right ? 1 : 0) - (input.left ? 1 : 0) - race.steerVis) * Math.min(1, dt * 10);
    if (race.countdownT <= 0) {
      race.phase = 'racing';
      race.lights = 4;
      sfx.countBeep(true);
      if (race.holdT > 0 && race.holdT < 1.15) {
        race.boostT = 1.5;
        race.boostPower = 1.38;
        setBanner(race, 'GO!  LAUNCH BOOST!', 'Perfect rev off the line', 1.6);
        sfx.boost();
      } else if (race.holdT >= 1.15) {
        race.speed = -MAX_SPEED * 0.02;
        setBanner(race, 'GO!', 'Over-revved — bogged down!', 1.6);
      } else {
        setBanner(race, 'GO!', '', 1.1);
      }
    }
    updateRivals(race, dt, false);
    return;
  }

  if (race.phase === 'finished') {
    // coast to a stop while the podium is prepared
    race.speed = Math.max(0, race.speed - MAX_SPEED * 0.24 * dt);
    advance(race, dt);
    updateRivals(race, dt, true);
    return;
  }

  race.raceT += dt;

  // ---- player physics -------------------------------------------------
  const racer = race.racer;
  let maxSpeed = MAX_SPEED * (0.93 + racer.speed * 0.12);
  if (race.boostT > 0) {
    race.boostT -= dt;
    maxSpeed *= race.boostPower;
  }
  const accel = MAX_SPEED * (0.3 + racer.accel * 0.24);
  const braking = -MAX_SPEED * 0.85;
  const decel = -MAX_SPEED * 0.16;

  if (race.spinT > 0) {
    race.spinT -= dt;
    race.speed = Math.max(MAX_SPEED * 0.12, race.speed - MAX_SPEED * 0.75 * dt);
  } else if (input.up) {
    race.speed += accel * dt * (race.boostT > 0 ? 1.7 : 1);
  } else if (input.down) {
    race.speed += braking * dt;
  } else {
    race.speed += decel * dt;
  }
  race.speed = Math.max(0, Math.min(maxSpeed, race.speed));

  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  race.steerVis += (steer - race.steerVis) * Math.min(1, dt * 9);

  // drift: hold SHIFT while steering at speed, release for the boost
  const wasDrifting = race.drift.active;
  if (input.drift && steer !== 0 && speedPercent > 0.42 && race.spinT <= 0) {
    if (!race.drift.active) {
      race.drift.active = true;
      race.drift.dir = steer;
      race.drift.charge = 0;
    }
    if (steer === race.drift.dir) race.drift.charge += dt;
  } else if (race.drift.active && (!input.drift || steer === 0)) {
    race.drift.active = false;
    if (race.drift.charge >= 1.5) {
      race.boostT = Math.max(race.boostT, 1.7);
      race.boostPower = 1.5;
      setBanner(race, 'DRIFT BOOST ×2!', '', 0.9);
      sfx.boost();
    } else if (race.drift.charge >= 0.65) {
      race.boostT = Math.max(race.boostT, 0.95);
      race.boostPower = 1.36;
      setBanner(race, 'DRIFT BOOST!', '', 0.8);
      sfx.boost();
    }
    race.drift.charge = 0;
  }
  if (race.drift.active && race.sparkCooldown <= 0) {
    const level = race.drift.charge >= 1.5 ? 2 : race.drift.charge >= 0.65 ? 1 : 0;
    burst(race, race.totalDist - SEG_LEN * 0.4, race.playerX - race.drift.dir * 0.42,
      level === 2 ? ['#ff4dd2', '#ffd23f'] : level === 1 ? ['#37c8d9', '#ffffff'] : ['#ffd23f', '#ff8c1a'], 3, 0.5);
    if (level > 0) sfx.driftSpark(level);
    race.sparkCooldown = 0.07;
  }
  void wasDrifting;

  const gripFactor = 0.82 + racer.grip * 0.36;
  let dx = dt * 2.3 * (0.32 + 0.68 * speedPercent) * gripFactor;
  if (race.drift.active) dx *= 1.5;
  if (race.spinT <= 0) race.playerX += steer * dx;

  // centrifugal push on curves — the racing line matters
  race.playerX -= dt * 2 * speedPercent * seg.curve * CENTRIFUGAL * (1.18 - racer.grip * 0.38)
    * (race.drift.active ? 0.5 : 1);

  // offroad / shortcut verge
  race.onShortcut = seg.shortcut === 1 && race.playerX > 0.95;
  const roadLimit = seg.shortcut === 1 ? 2.2 : 1.02;
  race.offroad = Math.abs(race.playerX) > roadLimit;
  if (race.offroad && race.speed > MAX_SPEED * 0.36) {
    race.speed += -MAX_SPEED * 0.62 * dt;
    race.shake = Math.min(1, race.shake + dt * 7);
    if (Math.random() < 0.65) {
      burst(race, race.totalDist - SEG_LEN * 0.3, race.playerX,
        race.trackDef.id === 'ember' ? ['#5a4038', '#8a6a52'] : ['#6a7d4a', '#a7c957'], 2, 0.7);
    }
  } else {
    race.shake = Math.max(0, race.shake - dt * 5);
  }
  race.playerX = Math.max(-2.65, Math.min(2.65, race.playerX));

  advance(race, dt);

  // parallax follows curves and steering
  race.skyOffset += seg.curve * speedPercent * dt * 0.16;
  race.hillOffset += seg.curve * speedPercent * dt * 0.34;

  interact(race, dt);
  updateRivals(race, dt, true);
  updateWaves(race, dt);

  // roulette
  if (race.rouletteT > 0) {
    race.rouletteT -= dt;
    const ids = Object.keys({ turbo: 1, mine: 1, shield: 1, wave: 1 });
    race.rouletteShown = ids[Math.floor(race.time * 11) % ids.length];
    if (Math.floor(race.time * 11) !== Math.floor((race.time - dt) * 11)) sfx.rouletteTick();
    if (race.rouletteT <= 0) {
      race.item = pickItem(race);
      race.rouletteShown = race.item;
      sfx.pickup();
    }
  }

  const table = standings(race);
  race.rank = table.findIndex((e) => e.isPlayer) + 1;
}

function advance(race, dt) {
  const prevKartZ = (race.position + PLAYER_Z) % race.track.length;
  race.position = (race.position + race.speed * dt) % race.track.length;
  race.totalDist += race.speed * dt;
  const kartZ = (race.position + PLAYER_Z) % race.track.length;
  if (race.phase === 'racing' && prevKartZ > kartZ && race.speed > 0) {
    // crossed the start/finish line
    if (race.lap === 0) {
      race.lap = 1;
      race.lapStartT = race.raceT;
    } else {
      const lapTime = race.raceT - race.lapStartT;
      race.lapTimes.push(lapTime);
      if (race.bestLap == null || lapTime < race.bestLap) race.bestLap = lapTime;
      race.lapStartT = race.raceT;
      race.lap += 1;
      if (race.lap > race.lapsTotal) {
        race.phase = 'finished';
        race.finished = true;
        race.finishTime = race.raceT;
        const table = standings(race);
        race.finalRank = table.findIndex((e) => e.isPlayer) + 1;
        setBanner(race, 'FINISH!', '', 3);
        sfx.finish(race.finalRank <= 3);
        burst(race, race.totalDist, race.playerX,
          ['#ffd23f', '#ff4d2e', '#37c8d9', '#b83a8c', '#ffffff'], 60, 2.2);
      } else if (race.lap === race.lapsTotal) {
        setBanner(race, 'FINAL LAP!', 'Everything on the last lap', 2.2);
        sfx.lap(true);
      } else {
        setBanner(race, 'LAP ' + race.lap + ' / ' + race.lapsTotal, '', 1.8);
        sfx.lap(false);
      }
    }
  }
}

function interact(race, dt) {
  const idx = segmentIndexAt(race.track, race.position + PLAYER_Z);
  for (let k = 0; k <= 1; k++) {
    const seg = race.track.segments[(idx + k) % race.track.count];
    for (const box of seg.boxes) {
      if (box.taken) {
        box.respawn -= dt;
        if (box.respawn <= 0) box.taken = false;
        continue;
      }
      if (k === 0 && !race.item && race.rouletteT <= 0
        && Math.abs(race.playerX - box.offset) < 0.4 && race.spinT <= 0) {
        box.taken = true;
        box.respawn = 9;
        race.rouletteT = 0.95;
        sfx.pickup();
        burst(race, race.totalDist, box.offset, ['#ffd23f', '#ffffff', '#ff8c1a'], 14);
      }
    }
    for (const pad of seg.pads) {
      if (k === 0 && Math.abs(race.playerX - pad.offset) < 0.44 && race.padCooldown <= 0) {
        race.boostT = Math.max(race.boostT, 0.9);
        race.boostPower = Math.max(race.boostPower, 1.4);
        race.padCooldown = 1.1;
        sfx.pad();
        burst(race, race.totalDist, pad.offset, ['#37c8d9', '#ffffff'], 10);
      }
    }
    for (const mine of seg.mines) {
      if (mine.fresh > 0) mine.fresh -= dt;
      if (k === 0 && mine.armed && !(mine.fresh > 0)
        && Math.abs(race.playerX - mine.offset) < 0.34) {
        mine.armed = false;
        hitPlayer(race, 'mine');
        burst(race, race.totalDist, mine.offset, ['#7a4a21', '#ffd23f', '#ffffff'], 20);
      }
    }
  }

  // rival contact: a bump, not a wall
  for (const rival of race.rivals) {
    const gap = rival.dist - race.totalDist;
    if (Math.abs(gap) < SEG_LEN * 0.85 && Math.abs(rival.offset - race.playerX) < 0.44
      && rival.spinT <= 0 && race.spinT <= 0) {
      if (race.speed > rival.speed) race.speed = Math.max(rival.speed * 0.94, race.speed * 0.82);
      race.playerX += (race.playerX < rival.offset ? -1 : 1) * 0.14;
      rival.lane += (rival.offset < race.playerX ? -1 : 1) * 0.2;
      if (race.bumpCooldown <= 0) {
        sfx.bump();
        race.bumpCooldown = 0.5;
        race.shake = Math.min(1, race.shake + 0.45);
      }
    }
  }
}

function updateWaves(race, dt) {
  for (const wave of race.waves) {
    wave.dist += wave.speed * dt;
    wave.life -= dt;
    for (const rival of race.rivals) {
      if (rival.spinT <= 0 && Math.abs(rival.dist - wave.dist) < SEG_LEN * 0.9
        && Math.abs(rival.offset - wave.offset) < 0.85) {
        spinRival(race, rival);
        wave.life = 0;
        setBanner(race, 'TIDE WAVE HIT!', rival.name + ' is spinning', 1.4);
        sfx.spinHit();
        break;
      }
    }
  }
  race.waves = race.waves.filter((w) => w.life > 0);
}

function updateRivals(race, dt, racing) {
  const diff = race.difficulty;
  for (const rival of race.rivals) {
    if (!racing) continue;
    const z = (race.startZ + rival.dist) % race.track.length;
    const seg = findSegment(race.track, z);
    const ahead = findSegment(race.track, z + SEG_LEN * 9);

    let target = MAX_SPEED * diff.aiTop * rival.skill;
    // slow for curves ahead, less so for skilled rivals
    const curveLoad = Math.max(Math.abs(seg.curve), Math.abs(ahead.curve));
    target *= 1 - Math.min(0.24, curveLoad * 0.036 * (1.25 - diff.aiSkill));
    // rubber-banding keeps the pack honest but beatable
    const gap = rival.dist - race.totalDist;
    if (gap > 3000) target *= 0.955;
    else if (gap < -3000) target *= 1.05;
    if (rival.spinT > 0) {
      rival.spinT -= dt;
      target = MAX_SPEED * 0.14;
    }
    const accelRate = MAX_SPEED * (rival.speed < target ? 0.34 : 0.8);
    rival.speed += Math.max(-accelRate * dt, Math.min(accelRate * dt, target - rival.speed));
    rival.dist += rival.speed * dt;

    // lane choice: racing line, sometimes the shortcut, always some wobble
    rival.laneTimer -= dt;
    if (rival.laneTimer <= 0) {
      rival.laneTimer = 2.5 + Math.random() * 4;
      if (seg.shortcut === 1 && Math.random() < diff.aiSkill * 0.75) {
        rival.lane = 1.55;
      } else {
        const line = Math.max(-0.72, Math.min(0.72, -ahead.curve * 0.16));
        rival.lane = line + (Math.random() - 0.5) * 0.7;
      }
    }
    rival.offset += (rival.lane - rival.offset) * Math.min(1, dt * 1.6);
    rival.wobble += dt * 3;

    // rivals drop the odd coconut mine of their own
    rival.dropTimer -= dt;
    if (rival.dropTimer <= 0 && gap > SEG_LEN * 4 && gap < SEG_LEN * 60 && !rival.finished) {
      rival.dropTimer = 16 + Math.random() * 18;
      const idx = segmentIndexAt(race.track, z - SEG_LEN * 1.5);
      race.track.segments[idx].mines.push({ offset: rival.offset, armed: true, placed: false, fresh: 0 });
    }

    // rival vs mine
    const segIdx = segmentIndexAt(race.track, z);
    const here = race.track.segments[segIdx];
    for (const mine of here.mines) {
      if (mine.armed && Math.abs(rival.offset - mine.offset) < 0.32 && rival.spinT <= 0) {
        mine.armed = false;
        spinRival(race, rival);
      }
    }

    if (!rival.finished && rival.dist >= race.finishDist) {
      rival.finished = true;
      rival.finishTime = race.raceT;
    }
  }
}
