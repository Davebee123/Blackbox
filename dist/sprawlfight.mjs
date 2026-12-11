// The Sprawl's fight themes (the designer's picks, December 2026): each wakes out of Far away (floormusic.mjs), its
// chords and arpeggio at 120 bpm, twice its tempo. At the fight's start it is Far away behind its wall; as the virus
// breaks (heat) the wall lifts and the virus's own layers come in. Played by fightmusic.mjs playTheme on a clean bus
// (no drive, crush, hiss or rumble), in its form without fills; a theme sets `F.chord` for the win's hanging chord.
//   Ransomware  Lockdown: four on the floor, a driven octave bass, the pad pumping, a cell door's clank every two bars.
//   Worm        Spread: copies of the arpeggio join a sixteenth behind, a fifth, an octave and a twelfth up, panned
//               wider; a half-time groove.
//   Ghostroot   Whisper: the wall lifts halfway; a heartbeat for a kick, bells in the dark, breath and whispers.
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const flt = (ctx, type, f, q = 0.7) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
const amp = (ctx, v) => { const g = ctx.createGain(); g.gain.value = v; return g; };

// Far away's chords, two bars each at 60 (four at 120): Am9, Fmaj7, Cmaj7/G, Em7.
const CHORDS = [
  { bass: 33, pad: [55, 59, 60, 64], arp: [57, 60, 64, 67, 71] },
  { bass: 29, pad: [52, 55, 57, 60], arp: [53, 57, 60, 64, 69] },
  { bass: 31, pad: [52, 55, 59, 60], arp: [55, 60, 64, 67, 71] },
  { bass: 28, pad: [50, 55, 59, 62], arp: [52, 55, 59, 62, 67] },
];
const ORDER = [0, 1, 2, 3, 4, 3, 2, 1];
// The lead, in beats at 60 (doubled at 120): sung once the fight is hot.
const LEAD = [[76, 4], [79, 2], [81, 2], [79, 4], [76, 2], [72, 2], [74, 4], [76, 2], [79, 2], [76, 6], [null, 2]];
const BEAT = 0.5;
// Heat: the game's runs 0.15 (a fresh virus) to 1 (its last part); the theme's layers go by h, 0 to 1 over that.
export const heatOf = (I) => Math.max(0, Math.min(1, (I - 0.15) / 0.85));

// The wall: lowpasses on every send, opening with h (Far away's 2.4 kHz to the theme's own top).
function wallOf(b) {
  if (b.wall) return b.wall;
  const { ctx } = b, W = { ctx };
  for (const k of ['dry', 'pump', 'rev', 'del']) { W[k] = flt(ctx, 'lowpass', 2400, 0.6); W[k].connect(b[k]); }
  return (b.wall = W);
}
function openWall(b, t, to, h) {
  const W = wallOf(b), f = 2400 + (to - 2400) * h;
  for (const k of ['dry', 'pump', 'rev', 'del']) W[k].frequency.setTargetAtTime(f, t, 0.8);
}
function out(b, node, { dry = 1, rev = 0, del = 0, pan = 0, pumped = false } = {}) {
  const { ctx } = b, W = wallOf(b); let n = node;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; }
  const to = (bus, v) => { if (v) n.connect(amp(ctx, v)).connect(bus); };
  to(pumped ? W.pump : W.dry, dry); to(W.rev, rev); to(W.del, del);
}
// A synth voice: n detuned oscillators through an enveloped lowpass.
function voice(b, t, m, len, { vol = 0.05, type = 'sawtooth', cut = 1200, peak = cut, rest = cut, q = 1, a = 0.01, d = 0.2, r = 0.3, det = 7, n = 2, ...send } = {}) {
  const { ctx } = b, f = flt(ctx, 'lowpass', cut, q), g = ctx.createGain(), end = t + len + r + 0.05;
  for (let k = 0; k < n; k++) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = mtof(m); o.detune.value = n === 1 ? 0 : (k / (n - 1) - 0.5) * 2 * det; o.connect(f); o.start(t); o.stop(end); }
  f.frequency.setValueAtTime(cut, t); f.frequency.linearRampToValueAtTime(peak, t + a); f.frequency.setTargetAtTime(rest, t + a, d);
  g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + len); g.gain.linearRampToValueAtTime(0, t + len + r);
  f.connect(g); out(b, g, send);
}
const pad = (b, t, notes, len, h, o = {}) => notes.forEach((m, j) => voice(b, t, m, len, { vol: 0.021, cut: 900 + 700 * h, peak: (900 + 700 * h) * 1.6, rest: 900 + 700 * h, q: 0.8, a: 1.2 - 0.6 * h, d: 2, r: 1.5, det: 9, n: 3, rev: 0.7, pan: (j / 3 - 0.5) * 0.8, ...o }));
function bass(b, t, m, len, { vol = 0.12, cut = 160, peak = 400, d = 0.5, drive = null } = {}) {
  const o = { vol, cut, peak, rest: cut, q: 4, a: 0.005, d, r: 0.08, det: 4, rev: 0.05 };
  if (drive) voice(drive, t, m, len, o); else voice(b, t, m, len, o);
  voice(b, t, m - 12, len, { vol: vol * 0.7, type: 'sine', cut: 400, n: 1, a: 0.005, r: 0.08 });
}
function bell(b, t, m, { vol = 0.05, dec = 2, ratio = 3.5, idx = 2, ...send } = {}) {
  const { ctx } = b, f = mtof(m), c = ctx.createOscillator(), mo = ctx.createOscillator(), mg = amp(ctx, f * idx), g = amp(ctx, 0);
  c.frequency.value = f; mo.frequency.value = f * ratio;
  mg.gain.setValueAtTime(f * idx, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + dec * 0.6);
  mo.connect(mg).connect(c.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + dec);
  c.connect(g); out(b, g, send); c.start(t); mo.start(t); c.stop(t + dec + 0.1); mo.stop(t + dec + 0.1);
}
function kick(b, t, vol = 0.45, duck = false) {
  const { ctx } = b, o = ctx.createOscillator(), g = amp(ctx, 0);
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45); o.connect(g); o.start(t); o.stop(t + 0.5); out(b, g, { rev: 0.05 });
  if (duck) { const p = (b.main || b).pump.gain; p.cancelScheduledValues(t); p.setValueAtTime(0.35, t); p.linearRampToValueAtTime(1, t + BEAT * 0.7); }
}
const noiseBufs = new WeakMap();
function noiseOf(ctx) {
  if (!noiseBufs.has(ctx)) { const n = Math.round(ctx.sampleRate * 2), bf = ctx.createBuffer(1, n, ctx.sampleRate), d = bf.getChannelData(0), r = seeded(9); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; noiseBufs.set(ctx, bf); }
  return noiseBufs.get(ctx);
}
function hit(b, t, { type, f, q = 1, vol, dec, ...send }) {
  const { ctx } = b, s = ctx.createBufferSource(), x = flt(ctx, type, f, q), g = amp(ctx, 0);
  s.buffer = noiseOf(ctx); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dec);
  s.connect(x).connect(g); s.start(t, (t * 7.3) % 1.5); s.stop(t + dec + 0.05); out(b, g, send);
}
function snare(b, t, vol = 0.2) {
  hit(b, t, { type: 'bandpass', f: 1900, q: 0.8, vol, dec: 0.22, dry: 0.6, rev: 1.1 });
  const { ctx } = b, o = ctx.createOscillator(), g = amp(ctx, 0); o.type = 'triangle';
  o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
  g.gain.setValueAtTime(vol * 0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(g); o.start(t); o.stop(t + 0.15); out(b, g, { dry: 0.6, rev: 0.8 });
}
const hat = (b, t, vol = 0.03, pan = 0.25) => hit(b, t, { type: 'highpass', f: 7500, vol, dec: 0.045, rev: 0.15, pan });
function driven(b) { // a driven send for the bass, built once a fight
  if (b.drive) return b.drive;
  const { ctx } = b, sh = ctx.createWaveShaper(), c = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; c[i] = Math.tanh(4 * x) / Math.tanh(4); }
  sh.curve = c; sh.connect(amp(ctx, 0.5)).connect(wallOf(b).dry);
  return (b.drive = { ctx, main: b.main, form: b.form, wall: { ...wallOf(b), dry: sh } });
}

// Far away's own bar under every theme: the pad, its arpeggio (8ths, 16ths once doubled), the held root.
function farBar(b, t0, n, h, c, { step = BEAT / 2, order = ORDER, open = null, arpVol = 1, pumped = false } = {}) {
  const op = open ?? 600 + 2600 * h + 900 * Math.sin(n / 8 * Math.PI), keys = !b.form?.mute?.has('keys');
  if (n % 4 === 0 && keys) pad(b, t0, c.pad, 16 * BEAT - 0.2, h, { pumped });
  if (!keys) return;
  const steps = Math.round(4 * BEAT / step);
  for (let s = 0; s < steps; s++) {
    const acc = Math.abs((s * step) % BEAT) < 1e-6 ? 1.4 : 1;
    voice(b, t0 + s * step, c.arp[order[s % order.length]], Math.min(step * 0.6, 0.3), { vol: (0.03 + 0.02 * h) * acc * arpVol, cut: op * 0.5, peak: op * 1.4, rest: op * 0.45, q: 1.5 + 3 * h, a: 0.004, d: 0.06, r: 0.06, dry: 0.25 + 0.5 * h, rev: 0.8 - 0.4 * h, del: 0.45, pan: Math.sin(s / steps * Math.PI * 2) * 0.35 });
  }
}
const heldRoot = (b, t0, n, c) => { if (n % 4 === 0) bass(b, t0, c.bass, 16 * BEAT * 0.95); };
function lead(b, t0, n, h, S, { vol = 0.045, low = false } = {}) {
  if (h < 0.7 || b.form?.mute?.has('lead')) { S.leadFrom = null; return; }
  if (S.leadFrom == null) { if (h < 0.8) return; S.leadFrom = n; }
  const from = ((n - S.leadFrom) % 16) * 4; let at = 0; // the bar's place in the lead, in 120's beats
  for (const [m, beats] of LEAD) {
    const len = beats * 2;
    if (m && at >= from && at < from + 4) {
      const t = t0 + (at - from) * BEAT, d = len * BEAT;
      if (low) voice(b, t, m - 12, d - 0.1, { vol: 0.04, type: 'sine', cut: 2000, n: 1, a: 0.3, r: 1.2, dry: 0.4, rev: 0.9, del: 0.5 });
      else voice(b, t, m, d - 0.1, { vol, type: 'square', cut: 1800, peak: 3200, rest: 2000, q: 1, a: 0.06, d: 0.5, r: 0.6, n: 2, det: 6, dry: 0.6, rev: 0.6, del: 0.35 });
    }
    at += len;
  }
}

const BARS = {
  ransomware(b, t0, n, h, c, S, drums) {
    const fast = h >= 0.45;
    farBar(b, t0, n, h, c, { step: fast ? BEAT / 4 : BEAT / 2, order: fast ? [0, 1, 2, 3, 4, 3, 2, 4] : ORDER, pumped: h >= 0.3 });
    if (h < 0.3) heldRoot(b, t0, n, c);
    else if (!b.form?.mute?.has('bass')) for (let e = 0; e < 8; e++) bass(b, t0 + e * BEAT / 2, c.bass + (e % 2 ? 12 : 0), BEAT / 2 * 0.75, { vol: 0.1, cut: 200 + 300 * h, peak: 800 + 800 * h, d: 0.08, drive: driven(b) });
    if (drums) {
      if (h >= 0.15) for (let e = 0; e < 8; e++) hat(b, t0 + e * BEAT / 2, e % 2 ? 0.035 * h + 0.01 : 0.01);
      if (h >= 0.3) for (let k = 0; k < 4; k++) kick(b, t0 + k * BEAT, 0.42, true);
      if (h >= 0.6) { snare(b, t0 + BEAT); snare(b, t0 + 3 * BEAT); }
    }
    if (h >= 0.2 && n % 2 === 1) { bell(b, t0 + 3.5 * BEAT, 45, { vol: 0.05 + 0.04 * h, dec: 1.2, ratio: 1.41, idx: 4, dry: 0.6, rev: 0.6, del: 0.2, pan: -0.3 }); hit(b, t0 + 3.5 * BEAT, { type: 'bandpass', f: 1200, q: 3, vol: 0.05, dec: 0.12, dry: 0.7, rev: 0.5 }); }
    lead(b, t0, n, h, S);
  },
  worm(b, t0, n, h, c, S, drums) {
    const s16 = BEAT / 4, op = 600 + 2600 * h;
    farBar(b, t0, n, h, c, { step: h >= 0.45 ? s16 : BEAT / 2 });
    if (!b.form?.mute?.has('keys')) for (const [lag, up, pan] of [[0.5, 7, -0.6], [1, 12, 0.6], [1.5, 19, 0]].filter((x, i) => h >= 0.3 + 0.2 * i)) {
      for (let s = 0; s < 16; s++) voice(b, t0 + s * s16 + lag * s16, c.arp[ORDER[s % 8]] + up, 0.1, { vol: 0.016, cut: op * 0.5, peak: op * 1.3, rest: op * 0.4, q: 3, a: 0.004, d: 0.05, r: 0.05, dry: 0.5, rev: 0.5, del: 0.3, pan });
    }
    if (h < 0.3) heldRoot(b, t0, n, c);
    else if (!b.form?.mute?.has('bass')) for (let e = 0; e < 8; e++) bass(b, t0 + e * BEAT / 2, c.bass, BEAT / 2 * 0.7, { vol: 0.1, cut: 200 + 200 * h, peak: 600 + 700 * h, d: 0.08 });
    if (drums) {
      if (h >= 0.15) for (let e = 0; e < 8; e++) hat(b, t0 + e * BEAT / 2, e % 2 ? 0.03 : 0.012);
      if (h >= 0.3) { kick(b, t0); kick(b, t0 + 2 * BEAT, 0.38); kick(b, t0 + 3.5 * BEAT, 0.22); }
      if (h >= 0.6) { snare(b, t0 + BEAT, 0.18); snare(b, t0 + 3 * BEAT, 0.18); }
    }
    lead(b, t0, n, h, S, { vol: 0.04 });
  },
  ghostroot(b, t0, n, h, c, S, drums) {
    const r = S.rnd, lydian = [69, 71, 72, 74, 76, 79, 81, 83, 84];
    farBar(b, t0, n, h, c, { open: 500 + 1400 * h, arpVol: 1 - 0.4 * h });
    heldRoot(b, t0, n, c);
    if (drums && h >= 0.3) { kick(b, t0, 0.3); kick(b, t0 + 0.35, 0.18); if (h >= 0.7) { kick(b, t0 + 2 * BEAT, 0.24); kick(b, t0 + 2 * BEAT + 0.35, 0.14); } }
    if (h >= 0.15) for (let s = 0; s < 8; s++) if (r() < 0.25 + 0.25 * h) bell(b, t0 + s * BEAT / 2, lydian[Math.floor(r() * lydian.length)], { vol: 0.035, dec: 2.6, ratio: 2.01, idx: 1.3, dry: 0.4, rev: 0.9, del: 0.7, pan: r() - 0.5 });
    if (h >= 0.4 && r() < 0.5 + 0.4 * h) { // a whisper: noise through two formants
      const at = t0 + Math.floor(r() * 8) * BEAT / 2, [f1, f2] = [[700, 1100], [400, 2000], [600, 1700], [300, 900]][Math.floor(r() * 4)], v = 0.05 + 0.05 * h;
      for (const [f, a] of [[f1, 1], [f2, 0.6]]) hit(b, at, { type: 'bandpass', f, q: 9, vol: v * a, dec: 0.35 + r() * 0.4, dry: 0.3, rev: 1, del: 0.4, pan: r() - 0.5 });
    }
    if (drums && h >= 0.55) for (let e = 0; e < 4; e++) hit(b, t0 + (e + 0.5) * BEAT, { type: 'highpass', f: 6000, vol: 0.008 + 0.01 * h, dec: 0.12, dry: 0.5, rev: 0.8, pan: 0.3 });
    if (h >= 0.6 && n % 2 === 0) { // a breath rising through the hall
      const { ctx } = b, sw = ctx.createBufferSource(), bp = flt(ctx, 'bandpass', 400, 4), g = amp(ctx, 0);
      sw.buffer = noiseOf(ctx); bp.frequency.setValueAtTime(400, t0); bp.frequency.exponentialRampToValueAtTime(2400, t0 + 3.5);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05 * h, t0 + 3); g.gain.linearRampToValueAtTime(0, t0 + 4);
      sw.connect(bp).connect(g); sw.start(t0, (t0 * 1.7) % 1.5); sw.stop(t0 + 4.1); out(b, g, { dry: 0.4, rev: 1 });
    }
    lead(b, t0, n, h, S, { low: true });
  },
};
const WALL_TO = { ransomware: 9000, worm: 9000, ghostroot: 4800 };

// Each a theme in fightmusic.mjs's shape: the whole bar is laid down on its first step (the gate still cuts it).
const theme = (family, name, stem, gain, feel) => ({
  id: `${family}@1`, name, stem, bpm: 120, gain, delay: 3, fb: 0.35, clean: true, plain: true, first: CHORDS[0].pad,
  feel,
  step(b, i, t, s, I) {
    if (i % 16) return;
    const F = b.form, n = F?.n ?? Math.floor(i / 16), h = heatOf(I), c = CHORDS[Math.floor(n / 4) % 4], S = (b.sprawl ||= { rnd: seeded(n + 7), leadFrom: null });
    if (F) F.chord = c.pad;
    openWall(b, t, WALL_TO[family], h);
    BARS[family](b, t, n, h, c, S, !F?.mute?.has('drums'));
  },
});
export const SPRAWL_THEMES = [
  theme('ransomware', 'Ransomware', 'LOCKDOWN', 0.26, 'Far away woken: four on the floor, a driven octave bass, the pad pumping, a cell door every two bars.'),
  theme('worm', 'Worm', 'SPREAD', 0.39, 'Far away woken: copies of the arpeggio joining behind it, higher and wider; a half-time groove.'),
  theme('ghostroot', 'Ghostroot', 'WHISPER', 0.48, 'Far away barely woken: a heartbeat, bells in the dark, breath and whispers; the wall lifts halfway.'),
];
