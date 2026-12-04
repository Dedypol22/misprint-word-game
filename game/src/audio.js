// audio.js — pressroom sounds, synthesized live with WebAudio.
// No audio files, no network: a stamp thud, a paper flip, a bright
// chime for a clean fix and a dull buzz for a mistake. Sounds start
// only after the player's first interaction, and the front page
// carries a mute switch.

let ctx = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) {
  muted = !!value;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, dur, type, gain) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  amp.gain.setValueAtTime(gain || 0.08, ac.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

function noiseBurst(start, dur, gain, freq) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = freq || 900;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain || 0.12, ac.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  source.connect(filter);
  filter.connect(amp);
  amp.connect(ac.destination);
  source.start(ac.currentTime + start);
}

export function playStamp() {
  noiseBurst(0, 0.16, 0.22, 500);
  tone(90, 0, 0.18, "sine", 0.16);
}

export function playFlip() {
  noiseBurst(0, 0.09, 0.06, 2400);
}

export function playGood() {
  tone(660, 0, 0.09, "triangle", 0.07);
  tone(880, 0.07, 0.12, "triangle", 0.07);
}

export function playBad() {
  tone(150, 0, 0.16, "square", 0.05);
}

export function playUnmask() {
  tone(523, 0, 0.12, "triangle", 0.08);
  tone(659, 0.1, 0.12, "triangle", 0.08);
  tone(784, 0.2, 0.2, "triangle", 0.09);
  noiseBurst(0.05, 0.2, 0.08, 700);
}
