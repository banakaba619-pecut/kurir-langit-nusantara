// Audio sintesis WebAudio: mesin baling-baling, angin, chime paket, dentum crash.
// Tanpa aset; mulai setelah interaksi pertama pemain.
let ctx = null;
let engineOsc = null;
let engineGain = null;
let windGain = null;
let musicGain = null;
let musicTimer = null;
let musicStep = 0;
export let musicOn = true;

export function initAudio() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  engineOsc = ctx.createOscillator();
  engineOsc.type = 'sawtooth';
  engineGain = ctx.createGain();
  engineGain.gain.value = 0.0;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
  engineOsc.start();

  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 700;
  windGain = ctx.createGain();
  windGain.gain.value = 0.0;
  noise.connect(band).connect(windGain).connect(ctx.destination);
  noise.start();
  startMusic();
}

// Musik latar ringan: gamelan pentatonik sintesis, pelan di bawah mesin.
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
const MELODY = [4, -1, 5, 4, 2, -1, 3, 2, 0, -1, 2, 3, 4, -1, -1, -1];
function startMusic() {
  if (!ctx || musicTimer) return;
  musicGain = ctx.createGain();
  musicGain.gain.value = musicOn ? 0.5 : 0;
  musicGain.connect(ctx.destination);
  musicTimer = setInterval(() => {
    if (!musicOn) return;
    const note = MELODY[musicStep % MELODY.length];
    musicStep += 1;
    if (note < 0) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = SCALE[note];
    g.gain.setValueAtTime(0.045, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    osc.connect(g).connect(musicGain);
    osc.start(t);
    osc.stop(t + 0.95);
    if (musicStep % 8 === 1) { // gong lembut tiap dua birama
      const go = ctx.createOscillator();
      const gg = ctx.createGain();
      go.type = 'sine';
      go.frequency.value = 131;
      gg.gain.setValueAtTime(0.05, t);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      go.connect(gg).connect(musicGain);
      go.start(t);
      go.stop(t + 2.3);
    }
  }, 430);
}

export function toggleMusic() {
  musicOn = !musicOn;
  if (musicGain && ctx) {
    musicGain.gain.setTargetAtTime(musicOn ? 0.5 : 0, ctx.currentTime, 0.1);
  }
  return musicOn;
}

export function engineSound(throttle, speed01) {
  if (!ctx) return;
  const t = ctx.currentTime;
  engineOsc.frequency.setTargetAtTime(52 + throttle * 68, t, 0.08);
  engineGain.gain.setTargetAtTime(0.018 + throttle * 0.035, t, 0.1);
  windGain.gain.setTargetAtTime(speed01 * 0.05, t, 0.15);
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export function chime() {
  tone(880, 0.18);
  tone(1318, 0.28, 'sine', 0.1, 0.09);
}

export function thud() {
  tone(72, 0.5, 'triangle', 0.3);
  tone(48, 0.7, 'sine', 0.28, 0.03);
}

export function shutter() {
  tone(1900, 0.05, 'square', 0.10);
  tone(1200, 0.09, 'square', 0.08, 0.055);
}

export function coin() {
  tone(1320, 0.10, 'sine', 0.09);
  tone(1760, 0.16, 'sine', 0.09, 0.07);
}

export function click() {
  tone(660, 0.07, 'square', 0.05);
}
