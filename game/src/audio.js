// Small WebAudio chimes, synthesised live: no audio files, no network.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFound(combo = 0) {
  const base = 659.25 * Math.pow(2, Math.min(combo, 7) / 12);
  tone(base, 0, 0.32, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.38, 'sine', 0.14);
  tone(base * 2, 0.14, 0.44, 'triangle', 0.1);
}

export function playMiss() {
  tone(196, 0, 0.22, 'triangle', 0.13);
  tone(164.81, 0.09, 0.3, 'triangle', 0.11);
}

export function playHint() {
  tone(1174.66, 0, 0.24, 'sine', 0.1);
  tone(1567.98, 0.1, 0.3, 'sine', 0.09);
}

export function playClick() {
  tone(880, 0, 0.09, 'triangle', 0.07);
}

export function playSceneClear() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.5, 'sine', 0.15));
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach(
    (f, i) => tone(f, i * 0.13, 0.62, 'triangle', 0.15),
  );
}

export function playTimeUp() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.42, 'sine', 0.13));
}
