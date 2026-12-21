// audio.js — tiny WebAudio synth: clicks, dial turns, locks, and the door. No files, no network.

let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, when = 0, freq = 1200) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  dial() { noise(0.05, 0.1, 0, 2400); tone(220, 0.05, 'square', 0.04); },
  denied() { tone(140, 0.22, 'sawtooth', 0.07); tone(110, 0.26, 'sawtooth', 0.06, 0.05); },
  unlock() {
    noise(0.08, 0.12, 0, 900);
    tone(520, 0.12, 'triangle', 0.1, 0.06);
    tone(780, 0.18, 'triangle', 0.1, 0.16);
  },
  pickup() { tone(880, 0.09, 'sine', 0.1); tone(1320, 0.14, 'sine', 0.08, 0.07); },
  coin() { tone(1560, 0.08, 'square', 0.05); tone(2090, 0.16, 'square', 0.04, 0.06); },
  crank() {
    noise(0.3, 0.07, 0, 500);
    tone(180, 0.3, 'triangle', 0.06, 0, 320);
  },
  key() { tone(1040, 0.06, 'square', 0.05); },
  door() {
    noise(0.7, 0.1, 0, 300);
    tone(98, 0.8, 'sawtooth', 0.05, 0, 65);
    tone(523, 0.4, 'sine', 0.09, 0.5);
    tone(659, 0.4, 'sine', 0.09, 0.65);
    tone(784, 0.7, 'sine', 0.1, 0.8);
  },
};
