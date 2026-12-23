// Ember Coast Kart GP — boot, input, state machine and screenshot scenes.
// States: dashboard -> countdown/racing (race.js) -> finish podium, plus pause.

import { VIEW_W, VIEW_H, RACERS, TRACKS, DIFFICULTIES, SEG_LEN, MAX_SPEED, PLAYER_Z } from './config.js';
import { createRace, updateRace, useItem } from './race.js';
import { renderRace } from './render.js';
import { drawHud } from './hud.js';
import { drawDashboard, drawPause, drawFinish, dashboardRegions, finishRegions } from './dashboard.js';
import { initAudio, engineSound, startMusic, stopMusic, setSound, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const ui = { racerIdx: 0, trackIdx: 0, diffIdx: 1, laps: 3, sound: true };
let state = 'dashboard'; // dashboard | race | finish
let race = null;
let paused = false;
let finishDelay = 0;
const keys = {};
const input = { left: false, right: false, up: false, down: false, drift: false };

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) document.body.classList.add('shot');

function startRace() {
  race = createRace({
    trackDef: TRACKS[ui.trackIdx],
    racer: RACERS[ui.racerIdx],
    difficulty: DIFFICULTIES[ui.diffIdx],
    laps: ui.laps,
  });
  state = 'race';
  paused = false;
  finishDelay = 0;
  initAudio();
  setSound(ui.sound);
  startMusic();
}

function toDashboard() {
  state = 'dashboard';
  race = null;
  paused = false;
  engineSound(0, false);
  stopMusic();
}

function refreshInput() {
  input.left = !!(keys.ArrowLeft || keys.KeyA);
  input.right = !!(keys.ArrowRight || keys.KeyD);
  input.up = !!(keys.ArrowUp || keys.KeyW);
  input.down = !!(keys.ArrowDown || keys.KeyS);
  input.drift = !!(keys.ShiftLeft || keys.ShiftRight || keys.KeyK);
}

window.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys[e.code] = true;
  refreshInput();
  initAudio();

  if (e.code === 'KeyM') {
    ui.sound = !ui.sound;
    setSound(ui.sound);
    return;
  }
  if (state === 'dashboard') {
    if (e.code === 'Enter' || e.code === 'Space') { sfx.select(); startRace(); }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') ui.racerIdx = (ui.racerIdx + RACERS.length - 1) % RACERS.length;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') ui.racerIdx = (ui.racerIdx + 1) % RACERS.length;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') ui.trackIdx = (ui.trackIdx + TRACKS.length - 1) % TRACKS.length;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') ui.trackIdx = (ui.trackIdx + 1) % TRACKS.length;
    if (e.code === 'Digit1') ui.diffIdx = 0;
    if (e.code === 'Digit2') ui.diffIdx = 1;
    if (e.code === 'Digit3') ui.diffIdx = 2;
    return;
  }
  if (state === 'race' && race) {
    if (e.code === 'KeyP' || e.code === 'Escape') paused = !paused;
    if (e.code === 'KeyR') startRace();
    if (e.code === 'KeyQ') toDashboard();
    if ((e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyJ') && !paused) useItem(race);
    return;
  }
  if (state === 'finish') {
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR') startRace();
    if (e.code === 'KeyQ' || e.code === 'Escape') toDashboard();
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  refreshInput();
});

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((e.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  const p = canvasPoint(e);
  if (state === 'dashboard') {
    for (const region of dashboardRegions) {
      if (p.x >= region.x && p.x <= region.x + region.w && p.y >= region.y && p.y <= region.y + region.h) {
        if (region.id === 'racer') { ui.racerIdx = region.value; sfx.click(); }
        if (region.id === 'track') { ui.trackIdx = region.value; sfx.click(); }
        if (region.id === 'diff') { ui.diffIdx = region.value; sfx.click(); }
        if (region.id === 'laps') { ui.laps = ui.laps === 3 ? 5 : 3; sfx.click(); }
        if (region.id === 'sound') { ui.sound = !ui.sound; setSound(ui.sound); sfx.click(); }
        if (region.id === 'start') { sfx.select(); startRace(); }
        return;
      }
    }
  } else if (state === 'finish') {
    for (const region of finishRegions) {
      if (p.x >= region.x && p.x <= region.x + region.w && p.y >= region.y && p.y <= region.y + region.h) {
        if (region.id === 'again') startRace();
        if (region.id === 'dashboard') toDashboard();
        return;
      }
    }
  } else if (state === 'race' && race && !paused) {
    useItem(race);
  }
});

// Touch halves: left/right thirds steer, middle uses the item; gas is automatic
// while touching. Enough to play on a tablet without a keyboard.
let touchSteer = 0;
canvas.addEventListener('touchstart', (e) => {
  initAudio();
  if (state !== 'race') return;
  const p = canvasPoint(e.touches[0]);
  touchSteer = p.x < VIEW_W * 0.36 ? -1 : p.x > VIEW_W * 0.64 ? 1 : 0;
  if (touchSteer === 0 && race) useItem(race);
  e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', () => { touchSteer = 0; });

// ---- deterministic screenshot scenes -----------------------------------
// ?shot=cover|dashboard|grid|finish stages a frozen, representative frame.
function stageShot(name) {
  ui.sound = false;
  if (name === 'dashboard') {
    state = 'dashboard';
    return;
  }
  startRace();
  stopMusic();
  if (name === 'grid') {
    race.phase = 'countdown';
    race.countdownT = 2.55;
    race.lights = 2;
    race.rank = 8;
    return;
  }
  // cover & finish: mid-race on lap 2, just behind the leading pack,
  // item boxes and the gantry ahead, drift boost lit.
  race.phase = 'racing';
  race.lights = 4;
  race.lap = 2;
  race.raceT = 74.6;
  race.lapStartT = 38.2;
  race.lapTimes = [36.4];
  race.bestLap = 36.4;
  const z = race.track.length - 15 * SEG_LEN;
  race.position = z - PLAYER_Z;
  race.totalDist = race.track.length + 13 * SEG_LEN - 17 * SEG_LEN;
  race.playerX = -0.18;
  race.speed = MAX_SPEED * 0.99;
  race.boostT = 1.4;
  race.boostPower = 1.5;
  race.item = 'turbo';
  race.rank = 4;
  race.steerVis = 0.55;
  race.drift.active = true;
  race.drift.dir = 1;
  race.drift.charge = 1.62;
  race.banner = { text: 'LAP 2 / 3', sub: 'Chasing the leaders', t: 2, dur: 2.2 };
  const gaps = [5.5, 9.5, 13.5, -7, -12, -17, -22];
  race.rivals.forEach((rival, i) => {
    rival.dist = race.totalDist + gaps[i] * SEG_LEN;
    rival.offset = [-0.55, 0.52, -0.05, -0.62, 0.3, -0.15, 0.66][i];
    rival.lane = rival.offset;
    rival.speed = MAX_SPEED * 0.92;
  });
  if (name === 'finish') {
    race.phase = 'finished';
    race.finished = true;
    race.finishTime = 112.4;
    race.raceT = 112.4;
    race.lapTimes = [36.4, 37.1, 38.9];
    race.bestLap = 36.4;
    race.finalRank = 1;
    race.banner = null;
    race.drift.active = false;
    race.rivals.forEach((rival, i) => {
      rival.finished = i < 4;
      rival.finishTime = i < 4 ? 114.8 + i * 2.3 : null;
      rival.dist = race.totalDist - (i + 1) * SEG_LEN * 9;
    });
    state = 'finish';
  }
}
if (shot) stageShot(shot);

let last = performance.now();
let elapsed = shot ? 12.34 : 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shot) dt = 0;
  elapsed += dt;
  const t = elapsed;

  if (state === 'dashboard') {
    drawDashboard(ctx, ui, t);
    return;
  }
  if (!race) return;

  if (state === 'race') {
    if (!paused && dt > 0) {
      const raceInput = { ...input };
      if (touchSteer !== 0) {
        raceInput.left = touchSteer < 0;
        raceInput.right = touchSteer > 0;
        raceInput.up = true;
      }
      race._braking = raceInput.down && race.speed > MAX_SPEED * 0.1;
      updateRace(race, raceInput, dt);
      engineSound(race.speed / MAX_SPEED, race.phase !== 'finished');
      if (race.phase === 'finished') {
        finishDelay += dt;
        if (finishDelay > 2.4) {
          state = 'finish';
          engineSound(0, false);
          stopMusic();
        }
      }
    }
    renderRace(ctx, race, t);
    drawHud(ctx, race, t);
    if (paused) drawPause(ctx, race);
    return;
  }
  if (state === 'finish') {
    drawFinish(ctx, race, t);
  }
}
requestAnimationFrame(frame);
