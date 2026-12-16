// audio.js — tiny original WebAudio chimes. No audio files, no network:
// every sound is a few oscillators shaped by an envelope.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

/** One soft note: frequency, start offset, length, peak volume, wave shape. */
function note(freq, at, length, volume = 0.16, type = 'sine') {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export const sfx = {
  click() { note(660, 0, 0.09, 0.07, 'triangle'); },
  /** A find rings brighter as the combo climbs. */
  found(combo = 1) {
    const base = 523.25 * Math.pow(1.0595, Math.min(combo - 1, 7));
    note(base, 0, 0.22, 0.16, 'sine');
    note(base * 1.5, 0.07, 0.26, 0.14, 'sine');
    note(base * 2, 0.14, 0.34, 0.1, 'triangle');
  },
  wrong() {
    note(196, 0, 0.2, 0.14, 'square');
    note(147, 0.08, 0.26, 0.12, 'square');
  },
  hint() {
    note(880, 0, 0.3, 0.1, 'sine');
    note(1174.66, 0.12, 0.36, 0.09, 'sine');
  },
  tick() { note(1046.5, 0, 0.07, 0.06, 'triangle'); },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => note(f, i * 0.11, 0.5, 0.15, 'triangle'));
    note(1568, 0.58, 0.7, 0.1, 'sine');
  },
  lose() {
    [392, 329.63, 261.63].forEach((f, i) => note(f, i * 0.16, 0.42, 0.13, 'triangle'));
  },
  unlock() {
    note(783.99, 0, 0.2, 0.12, 'sine');
    note(1046.5, 0.1, 0.34, 0.12, 'sine');
  },
};
