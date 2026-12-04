// The window's sound (soundtrack.mjs runs it while the window shows): each district's own layers over the street, what
// moves outside (the train, the lighthouse's horn and a ship's, the Stacks' steam), the wind and the fog. Everything
// goes into the ambience bus through the street's muffle or its far-away chain, so it stays ten floors down and behind
// the glass. The city stays the one recording under every district; the Sprawl keeps it as it always was.
//
// A bed's held layers (a fan, a hum, the water) start when its district shows and fade when it goes; what happens now
// and then (a coupling, a halyard, the chaser bulbs) is scheduled a block ahead at a time, so nothing runs while the
// window is hidden.
import { kit } from './abilitysound.mjs';
import { noise, chainOf } from './voicekit.mjs';

const rnd = (a, b) => a + Math.random() * (b - a);
export const BLOCK = 20; // s of a bed's one-shots scheduled at a time

// The street under each district: its muffle (Hz), its level, how far down the street its horns are (0 near, 1 far;
// null: anywhere). The Sprawl's is the street as it always was.
export const STREET_OF = {
  sprawl: { lp: 700, level: 0.2, hornFar: null },
  backhaul: { lp: 460, level: 0.13, hornFar: 0.8 },
  stacks: { lp: 600, level: 0.11, hornFar: 0.6 },
  coldline: { lp: 380, level: 0.09, hornFar: 1 },
  tarbeach: { lp: 460, level: 0.12, hornFar: 0.9 },
};

// W: { ctx, out (the ambience bus), S (sample → dest, t, name, opts), far (the far-away chain: { cut, gain, pan } →
// its input) }. A held layer returns its stop(t).
const fadeIn = (g, t, v, a = 1.5) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); };
function hum(W, t, f, { type = 'sawtooth', lp = 400, gain = 0.003, pan = 0 } = {}) {
  const { ctx } = W, o = ctx.createOscillator(), g = ctx.createGain(), c = chainOf(ctx, g, [['lowpass', lp, 0.7]]);
  let to = W.out;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(W.out); to = p; }
  g.connect(to); o.type = type; o.frequency.value = f; o.connect(c.input);
  fadeIn(g, t, gain); o.start(t);
  return (at) => { g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(g.gain.value, at); g.gain.linearRampToValueAtTime(0, at + 1.2); o.stop(at + 1.3); };
}
// Noise held from t (loopBuf, 4 s looping), through filters; gain: its level, or null to shape g.gain yourself.
function held(W, t, { color, filters, gain, pan = 0 }) {
  const { ctx } = W;
  let to = W.out;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(W.out); to = p; }
  const n = noise(ctx, to, t, t + 3600, { color, filters, gain: null });
  if (gain != null) fadeIn(n.g, t, gain);
  else n.g.gain.setValueAtTime(0, t);
  n.stop = (at) => { n.g.gain.cancelScheduledValues(at); n.g.gain.setValueAtTime(n.g.gain.value, at); n.g.gain.linearRampToValueAtTime(0, at + 1.2); n.s.stop(at + 1.3); };
  return n;
}
// Random gusts on a gain param through [lo, hi]: a new target every min to max s, from t0 to t1.
function gusts(param, t0, t1, lo, hi, { min = 1.5, max = 5 } = {}) {
  for (let t = t0; t < t1;) { const d = min + Math.random() * (max - min); param.setTargetAtTime(lo + (hi - lo) * Math.pow(Math.random(), 1.4), t, d * 0.4); t += d; }
}
const wobble = (ctx, param, t0, rate, depth) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(param); o.start(t0); return (at) => o.stop(at + 1.3); };

// ---------- the districts: held layers (start), and one block's one-shots (block) ----------
export const BEDS = {
  // Backhaul, A Yard: the catenary's faint hum; couplings clank far down the yard; a signal relay.
  backhaul: {
    start(W, t) { return [hum(W, t, 100, { lp: 360, gain: 0.0035 }), hum(W, t, 3100, { type: 'sine', lp: 6000, gain: 0.0007, pan: 0.3 })]; },
    block(W, t0) {
      for (const at of [2.4, 7.8, 13.6]) { const p = rnd(-0.6, 0.6); W.S(W.far({ cut: 750, gain: 0.14, pan: p }), t0 + at, 'metal-l', { gain: 0.9, rate: 0.42, lp: 900 }); W.S(W.far({ cut: 650, gain: 0.12, pan: p }), t0 + at + 0.03, 'plate-l', { gain: 0.6, rate: 0.33 }); }
      for (const at of [5.2, 16.4]) { W.S(W.far({ cut: 1600, gain: 0.08, pan: 0.5 }), t0 + at, 'relay', { gain: 0.8, rate: 0.7 }); W.S(W.far({ cut: 1600, gain: 0.08, pan: 0.5 }), t0 + at + 0.16, 'relay', { gain: 0.7, rate: 0.66 }); }
    },
  },
  // The Stacks, A Cooling: a broad fan roar, two fan blades beating faintly; and the stacks venting (A Vent): a soft
  // steady hiss up in the band, swelling with each puff.
  stacks: {
    start(W, t) {
      const f1 = held(W, t, { color: 'pink', filters: [['bandpass', 380, 0.6], ['lowpass', 2400, 0.6]], gain: 0.024 });
      const wob = wobble(W.ctx, f1.g.gain, t + 1.5, 0.09, 0.004);
      const f2 = held(W, t, { color: 'pink', filters: [['bandpass', 1100, 1.2]], gain: 0.006 });
      const steam = held(W, t, { color: 'white', filters: [['highpass', 1300, 0.7], ['bandpass', 2900, 0.7]], gain: null, pan: 0.3 });
      this.steam = steam.g.gain; steam.g.gain.setValueAtTime(0.0055, t);
      return [f1.stop, wob, f2.stop, steam.stop, hum(W, t, 830, { type: 'sine', lp: 4000, gain: 0.0012, pan: -0.4 }), hum(W, t, 836, { type: 'sine', lp: 4000, gain: 0.0012, pan: 0.4 })];
    },
    block(W, t0) { if (this.steam) gusts(this.steam, t0, t0 + BLOCK, 0.0055, 0.016, { min: 1.2, max: 3 }); },
  },
  // Coldline, A Water: black water lapping at the quay; a halyard tapping a mast now and then.
  coldline: {
    start(W, t) { const w = held(W, t, { color: 'brown', filters: [['highpass', 110, 0.7], ['lowpass', 650, 0.7]], gain: null }); this.water = w.g.gain; w.g.gain.setValueAtTime(0.01, t); return [w.stop]; },
    block(W, t0) {
      if (this.water) gusts(this.water, t0, t0 + BLOCK, 0.01, 0.05, { min: 0.8, max: 2.4 });
      for (let at = rnd(0.5, 3); at < BLOCK; at += rnd(3, 6.5)) W.S(W.far({ cut: 3200, gain: 0.04, pan: rnd(-0.7, 0.7) }), t0 + at, 'metal-h', { gain: 0.6, rate: 2.2 });
    },
  },
  // Tar Beach, A Up top: an AC unit's fan close by; the sign's chaser bulbs ticking round.
  tarbeach: {
    start(W, t) {
      const fan = held(W, t, { color: 'pink', filters: [['bandpass', 260, 0.8]], gain: 0.03, pan: 0.5 });
      this.bulbs = W.pan(-0.5);
      return [fan.stop, hum(W, t, 190, { type: 'triangle', lp: 900, gain: 0.0018, pan: 0.5 }), () => this.bulbs?.disconnect()];
    },
    block(W, t0) { for (let at = 0; at < BLOCK; at += 0.4) W.S(this.bulbs, t0 + at, 'relay', { gain: 0.03, rate: 1.5, lp: 2600, jitter: 0.01 }); },
  },
};

// ---------- what moves outside ----------
const near = (u) => Math.exp(-Math.pow((u - 0.5) / 0.26, 2)); // a pass: how near, 0 → 1 across it
function passEnv(param, t0, t1, peak, steps = 24) {
  param.setValueAtTime(0, t0);
  for (let i = 1; i <= steps; i++) { const u = i / steps; param.linearRampToValueAtTime(peak * near(u), t0 + (t1 - t0) * u); }
}
function panSweep(ctx, dest, t0, t1, p0, p1) {
  if (!ctx.createStereoPanner) return dest;
  const p = ctx.createStereoPanner(); p.pan.setValueAtTime(p0, t0); p.pan.linearRampToValueAtTime(p1, t1); p.connect(dest); return p;
}
// A diaphone foghorn far off: a buzzy low note, then its drop, through the street's chain.
export function foghorn(W, t, { cut = 820, gain = 0.1, pan = 0.4, f = 190 } = {}) {
  const { ctx } = W, g = ctx.createGain(), bp = ctx.createBiquadFilter();
  bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.9; bp.connect(g).connect(W.far({ cut, gain, pan }));
  for (const det of [0, 7]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = det;
    o.frequency.setValueAtTime(f, t); o.frequency.setValueAtTime(f, t + 1.3); o.frequency.exponentialRampToValueAtTime(f * 0.78, t + 1.45);
    o.connect(bp); o.start(t); o.stop(t + 2.5);
  }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.18); g.gain.setValueAtTime(0.5, t + 1.3); g.gain.linearRampToValueAtTime(0.35, t + 1.45);
  g.gain.setValueAtTime(0.35, t + 2.1); g.gain.linearRampToValueAtTime(0, t + 2.45);
}
export const MOVERS = {
  // The train, A Rails: its rumble swelling and going, the wheels on the rail joints in pairs, across the window.
  train(W, t, { dur = 18, ltr = true } = {}) {
    const { ctx } = W, a = t, b = t + dur, out = panSweep(ctx, W.out, a, b, ltr ? -0.8 : 0.8, ltr ? 0.8 : -0.8);
    const r = noise(ctx, out, a, b, { color: 'brown', filters: [['highpass', 55, 0.7], ['lowpass', 210, 0.7]], gain: null });
    passEnv(r.g.gain, a, b, 0.045);
    const ch = W.far({ cut: 900, gain: 0.5, into: out });
    for (let x = a + 0.3; x < b - 0.3; x += 0.85) { const k = near((x - a) / (b - a)); for (const dt of [0, 0.12]) W.S(ch, x + dt, 'soft-m', { gain: 0.25 * k, rate: 0.7, lp: 1000 }); }
    return b;
  },
  // The lighthouse, A Horn: its foghorn far across the water, every other sweep.
  foghorn(W, t) { foghorn(W, t, { cut: 820, gain: 0.032, pan: 0.45 }); return t + 2.5; },
  // A passing ship answers with its own.
  ship(W, t) {
    const { ctx } = W, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    for (const [f, d] of [[163, 0], [164.5, 4]]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(g); o.start(t); o.stop(t + 2.8); }
    lp.type = 'lowpass'; lp.frequency.value = 600; g.connect(lp).connect(W.far({ cut: 700, gain: 0.022, pan: -0.5 }));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.4, t + 0.25); g.gain.setValueAtTime(0.4, t + 2.2); g.gain.linearRampToValueAtTime(0, t + 2.7);
    return t + 2.8;
  },
};

// ---------- weather ----------
// Wind, A Gusts: wind round the building in slow gusts, by how hard it blows (0–1); held while it blows.
export function windStart(W, t) {
  const g = held(W, t, { color: 'pink', filters: [['bandpass', 430, 0.7], ['lowpass', 1500, 0.7]], gain: null });
  return { gain: g.g.gain, stop: g.stop };
}
export const windBlock = (gain, t0, w) => gusts(gain, t0, t0 + BLOCK, 0.05 * w, 0.28 * w, { min: 1.8, max: 4.5 });
// Fog, B: the hush (the street's muffle closes to 380 Hz and it drops 5 dB; horns go further off) and the harbour's
// foghorn far across the city, once a minute.
export const FOG = { lp: 380 / 700, gain: 0.56, hornCut: 120, hornFar: 0.95, every: 60 };
export const fogHorn = (W, t) => foghorn(W, t, { cut: 560, gain: 0.032, pan: -0.5, f: 182 });

// A kit's sample call on the ambience bus: S(dest, t, name, opts), or nothing until the samples are in.
export function samplesFor(ctx, pick) { const K = pick && kit(ctx, pick); return (dest, t, name, opts) => { if (K && dest) K.S(dest, t, name, opts); }; }
