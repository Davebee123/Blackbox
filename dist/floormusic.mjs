// A floor's own piece in place of the home and run tracks while you're on it (soundtrack.mjs), played like a hub's
// (hubmusic.mjs playPiece). Each: name, bpm, spb, beats, gain, bus, line, init(S), step(b, i, t, s, S).
//   The Sprawl  Far away: a slow A minor arpeggio on a soft filtered synth, a warm pad and a deep bass, heard as if
//               through a wall: the top rolled off at 2.4 kHz, the effects' range carved out, the arp mostly echo.
import { out, mtof } from './fightmusic.mjs';

const flt = (ctx, type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
// A synth voice: n detuned oscillators through a lowpass with its own envelope (cut, up to peak in a, down to rest).
function voice(b, t, m, len, { vol = 0.05, type = 'sawtooth', cut = 1200, peak = cut, rest = cut, q = 1, a = 0.01, d = 0.2, r = 0.3, det = 7, n = 2, ...send } = {}) {
  const { ctx } = b, f = flt(ctx, 'lowpass', cut, q), g = ctx.createGain(), end = t + len + r + 0.05;
  for (let k = 0; k < n; k++) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = mtof(m); o.detune.value = n === 1 ? 0 : (k / (n - 1) - 0.5) * 2 * det; o.connect(f); o.start(t); o.stop(end); }
  f.frequency.setValueAtTime(cut, t); f.frequency.linearRampToValueAtTime(peak, t + a); f.frequency.setTargetAtTime(rest, t + a, d);
  g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + len); g.gain.linearRampToValueAtTime(0, t + len + r);
  f.connect(g); out(b, g, send);
}
// Am9 – Fmaj7 – Cmaj7/G – Em7, two bars each; the last chord's second bar lifts to Em(add11).
const CHORDS = [
  { bass: 33, pad: [55, 59, 60, 64], arp: [57, 60, 64, 67, 71] },
  { bass: 29, pad: [52, 55, 57, 60], arp: [53, 57, 60, 64, 69] },
  { bass: 31, pad: [52, 55, 59, 60], arp: [55, 60, 64, 67, 71] },
  { bass: 28, pad: [50, 55, 59, 62], arp: [52, 55, 59, 62, 67], last: { pad: [50, 55, 59, 64], arp: [52, 55, 59, 64, 67] } },
];
const ORDER = [0, 1, 2, 3, 4, 3, 2, 1];

export const FLOOR_PIECES = {
  1: {
    name: 'Far away', bpm: 60, spb: 4, beats: 4, gain: 0.14,
    bus: { wet: 0.9, delay: 0.75, fb: 0.38, dlp: 2600, lp: 2400, carve: { f: 1800, gain: -5 } },
    line: 'A slow A minor arpeggio on a soft synth over a warm pad and a deep bass, as if through a wall.',
    init: () => {},
    step(b, i, t, s, S) {
      const k = i % 16, bar = Math.floor(i / 16), c = CHORDS[Math.floor(bar / 2) % 4], second = bar % 2 === 1, use = second && c.last ? c.last : c;
      if (k === 0) {
        if (!second || c.last) use.pad.forEach((m, j) => voice(b, t, m, (c.last && !second ? 16 : 32) * s - 0.2, { vol: 0.03, cut: 900, peak: 1440, rest: 900, q: 0.8, a: 1.5, d: 2, r: 2.5, det: 9, n: 3, rev: 1.2, pan: (j / 3 - 0.5) * 0.8 }));
        voice(b, t, c.bass, 15 * s, { vol: 0.095, cut: 160, peak: 400, rest: 160, q: 4, a: 0.005, d: 0.5, r: 0.08, det: 4, rev: 0.05 });
        voice(b, t, c.bass - 12, 15 * s, { vol: 0.066, type: 'sine', cut: 400, n: 1, a: 0.005, r: 0.08 });
      }
      if (k % 4 && S.rnd() < 0.08) return; // a rest now and then, off the beat: no two passes alike
      const open = (500 + 1900 * Math.sin(Math.PI * (bar % 16) / 16)) * 0.6, acc = k % 4 === 0 ? 1.4 : 1;
      voice(b, t, use.arp[ORDER[k % 8]], Math.min(s * 0.6, 0.3), { vol: 0.009 * acc, cut: open * 0.5, peak: open * 1.4, rest: open * 0.45, q: 1.5, a: 0.004, d: 0.08, r: 0.08, rev: 4, del: 2.25, pan: Math.sin(k / 16 * Math.PI * 2) * 0.35 });
    },
  },
};
