// Synthesized sound: engine hum, a marimba-ish race tune and item SFX.
// No audio files — everything is WebAudio oscillators and noise.

let ctx = null;
let master = null;
let engineOsc = null;
let engineGain = null;
let engineFilter = null;
let musicTimer = null;
let step = 0;
export let soundOn = true;

export function setSound(on) {
  soundOn = on;
  if (master) master.gain.value = on ? 0.9 : 0;
}

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = soundOn ? 0.9 : 0;
  master.connect(ctx.destination);

  // engine: two detuned saws through a lowpass, pitch follows speed
  engineOsc = ctx.createOscillator();
  engineOsc.type = 'sawtooth';
  engineOsc.frequency.value = 55;
  const sub = ctx.createOscillator();
  sub.type = 'square';
  sub.frequency.value = 28;
  engineFilter = ctx.createBiquadFilter();
  engineFilter.type = 'lowpass';
  engineFilter.frequency.value = 420;
  engineGain = ctx.createGain();
  engineGain.gain.value = 0;
  engineOsc.connect(engineFilter);
  sub.connect(engineFilter);
  engineFilter.connect(engineGain);
  engineGain.connect(master);
  engineOsc.start();
  sub.start();
  engineOsc._sub = sub;
}

export function engineSound(speedPercent, racing) {
  if (!ctx || !engineOsc) return;
  const t = ctx.currentTime;
  const freq = 52 + speedPercent * 168;
  engineOsc.frequency.setTargetAtTime(freq, t, 0.06);
  engineOsc._sub.frequency.setTargetAtTime(freq / 2, t, 0.06);
  engineFilter.frequency.setTargetAtTime(360 + speedPercent * 1500, t, 0.08);
  engineGain.gain.setTargetAtTime(racing ? 0.038 + speedPercent * 0.042 : 0, t, 0.12);
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  select() { tone(523, 0.09, 'triangle', 0.14); tone(784, 0.12, 'triangle', 0.14, null, 0.07); },
  countBeep(final) {
    if (final) { tone(880, 0.5, 'square', 0.13); tone(1320, 0.5, 'triangle', 0.12); }
    else tone(440, 0.22, 'square', 0.11);
  },
  pickup() {
    tone(784, 0.09, 'triangle', 0.16);
    tone(1047, 0.09, 'triangle', 0.16, null, 0.07);
    tone(1319, 0.16, 'triangle', 0.16, null, 0.14);
  },
  rouletteTick() { tone(1180, 0.04, 'square', 0.05); },
  boost() { noiseBurst(0.7, 0.22, 900); tone(220, 0.65, 'sawtooth', 0.07, 880); },
  driftSpark(level) { tone(900 + level * 500, 0.06, 'square', 0.045); },
  dropMine() { tone(320, 0.14, 'triangle', 0.15, 160); },
  shieldUp() { tone(520, 0.35, 'sine', 0.16, 1040); },
  wave() { noiseBurst(0.55, 0.2, 600); tone(300, 0.5, 'sine', 0.13, 90); },
  spinHit() {
    tone(700, 0.7, 'square', 0.1, 140);
    noiseBurst(0.35, 0.2, 500);
  },
  bump() { noiseBurst(0.12, 0.18, 300); tone(120, 0.14, 'triangle', 0.16, 70); },
  pad() { tone(587, 0.1, 'triangle', 0.14); tone(880, 0.18, 'triangle', 0.14, null, 0.06); },
  lap(final) {
    const notes = final ? [659, 784, 1047, 1319] : [659, 880, 1047];
    notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.16, null, i * 0.11));
  },
  finish(win) {
    const notes = win ? [523, 659, 784, 1047, 784, 1047, 1319] : [392, 440, 523, 659];
    notes.forEach((n, i) => tone(n, 0.34, 'triangle', 0.17, null, i * 0.16));
    noiseBurst(0.8, 0.06, 3000, 0.2);
  },
};

// A sunny pentatonic loop: marimba melody, round bass, shaker off-beats.
const MELODY = [
  659, 0, 784, 880, 0, 784, 659, 587, 659, 0, 587, 523, 587, 0, 0, 0,
  659, 0, 784, 880, 1047, 0, 880, 784, 880, 784, 659, 587, 523, 0, 587, 0,
];
const BASS = [131, 0, 0, 196, 0, 0, 147, 0, 110, 0, 0, 165, 0, 0, 196, 0];

export function startMusic() {
  if (!ctx || musicTimer) return;
  step = 0;
  musicTimer = setInterval(() => {
    if (!soundOn) return;
    const m = MELODY[step % MELODY.length];
    if (m) tone(m, 0.24, 'triangle', 0.075);
    const b = BASS[step % BASS.length];
    if (b) tone(b, 0.3, 'sine', 0.13);
    if (step % 2 === 1) noiseBurst(0.05, 0.018, 6500);
    step++;
  }, 172);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
