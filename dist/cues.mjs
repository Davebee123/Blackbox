// The picked voices (the feel pass's sound rounds; docs/sound-map.md says what plays where): one sound per meaning, the
// rewards', the tell's heartbeat, the floor lift and the step, Enter, the Horizon and the new voices. Each cue is
// (P, t, opts) on a player P (sound.mjs player()):
//   P.take(fn, t, opts, space)   fn(K, o, t, opts, ctx) into B13's buses (o.dry, o.room), at a trim (space.level, dB)
//                                with sends to the room and the hall (space.room, space.hall)
//   P.play(t, fn, opts)          the threat's routing (attackAt's), or a space of its own; returns { cut(at) }
//   P.voice(name, t, opts, trim, pan)   a recipe (sound.mjs RECIPES)        P.key(t, kind)   the prompt's key
// The trims are the prototypes' fitted levels: each voice lands at its measured momentary max LUFS through the chain.
import { V, N, db, noise } from './voicekit.mjs';

// Two voices on one moment (the whole-game pass): the later one waits a beat, ms (feel.mjs: detail.wait, hold, space).
export const BEAT = 250;

// ---------- the palette: one sound per meaning, lightest first, all in D ----------
// Ack, A Relay: your change took. The Latch's relay alone and a low knock; no tone.
function ack(K, o, t) {
  K.S(o.dry, t, 'relay', { gain: 0.32, rate: 1.18, lp: 3600 });
  K.sub(o.dry, t + 0.004, { f0: 96, f1: 50, glide: 0.06, d: 0.09, peak: 0.14 });
}
// News, B Ticker: you learned something. Three teleprinter ticks, then a low FM note (D4) with its fifth.
function news(K, o, t, _, ctx) {
  const fx = V(K, ctx).space(o, { time: 0.1, fb: 0.2, wet: 0.2, far: 0 });
  for (let i = 0; i < 3; i++) K.S(o.dry, t + i * 0.042, 'tick', { gain: 0.11 - i * 0.02, rate: 0.9 + i * 0.05, lp: 4200 });
  const L = t + 0.13;
  K.fm(fx, L, { fc: N(62), ratio: 2, i0: 1.1, i1: 0.1, dur: 0.32, peak: 0.06 });
  K.fm(fx, L + 0.012, { fc: N(69), ratio: 2, i0: 0.8, i1: 0.1, dur: 0.26, peak: 0.028 });
  K.sub(o.dry, L, { f0: 70, f1: 46, glide: 0.08, d: 0.12, peak: 0.07 });
}
// Pack, B Slot: it went into your pack. A drawer's slot takes it (a plate tap and a relay over a thump), a grace note
// up to D6.
function slotBody(K, o, t) {
  K.S(o.dry, t, 'plate-h', { gain: 0.14, rate: 1.5, lp: 3500 });
  K.S(o.dry, t + 0.008, 'relay', { gain: 0.22, rate: 1.3 });
  K.kick(o.dry, t + 0.01, { f0: 120, f1: 48, d: 0.12, peak: 0.18, click: 0 });
}
function pack(K, o, t, _, ctx) {
  const fx = V(K, ctx).space(o, { time: 0.09, fb: 0.22, wet: 0.22, far: 0 });
  slotBody(K, o, t);
  K.fm(fx, t + 0.05, { fc: N(81), ratio: 2, i0: 1, i1: 0.1, dur: 0.07, peak: 0.03 });
  K.fm(fx, t + 0.09, { fc: N(86), ratio: 2, i0: 1.2, i1: 0.1, dur: 0.3, peak: 0.045 });
}
// Opening, A Glint: in a fight, act now. A small crack, a bell on A5 snapping up a fifth to E6, a short D2 under it.
function opening(K, o, t, _, ctx) {
  const X = V(K, ctx), fx = X.space(o, { time: 0.1, fb: 0.24, wet: 0.24, far: 0.2 });
  K.crack(o.dry, t, { peak: 0.12, f: 6500 });
  K.fm(fx, t, { fc: N(81), ratio: 3.5, i0: 1.6, i1: 0.1, dur: 0.12, peak: 0.05 });
  K.fm(fx, t + 0.055, { fc: N(88), ratio: 3.5, i0: 1.6, i1: 0.1, dur: 0.42, peak: 0.06 });
  X.boom(o.dry, t, { n: N(38), d: 0.18, peak: 0.16, body: 0.25, from: 2, sub: 0 });
}
// Bonus, A Tally: a little extra for playing well. D5 F♯5 A5 in quick FM steps, the last ringing, a D2 under the top.
function bonus(K, o, t, _, ctx) {
  const X = V(K, ctx), fx = X.space(o, { time: 0.11, fb: 0.28, wet: 0.28, far: 0.25 });
  [74, 78, 81].forEach((m, i) => K.fm(fx, t + i * 0.055, { fc: N(m), ratio: 2, i0: 1.3, i1: 0.1, dur: i === 2 ? 0.55 : 0.12, peak: 0.045 }));
  X.boom(o.dry, t + 0.11, { n: N(38), d: 0.22, peak: 0.16, body: 0.2, from: 2, sub: 0.2 });
}
// Mend, A Breath: you're whole again. Rest's Breathe in one breath: a warm low fifth swelling, then D5 and A5.
function mend(K, o, t, _, ctx) {
  const X = V(K, ctx), fx = X.space(o, { time: 0.12, fb: 0.3, wet: 0.3, far: 0.3 });
  K.hiss(o.dry, t, { type: 'bandpass', f0: 500, f1: 1400, q: 0.8, glide: 0.3, a: 0.12, d: 0.22, peak: 0.07, color: 'pink' });
  const lp = K.f('lowpass', 1200, 0.7, o.dry);
  K.tone(lp, t + 0.02, { type: 'triangle', f0: N(50), a: 0.1, d: 0.45, peak: 0.12 });
  K.tone(o.dry, t + 0.02, { f0: N(57), a: 0.1, d: 0.45, peak: 0.07 });
  K.tone(K.drive(o.dry, 1.5, 1), t + 0.02, { f0: N(38), a: 0.1, d: 0.42, peak: 0.1 });
  X.bell(fx, t + 0.2, N(74), { peak: 0.06, d: 0.5, bright: 0.6, strike: 0.2 });
  X.bell(fx, t + 0.3, N(81), { peak: 0.06, d: 0.8, bright: 0.6, strike: 0.2 });
}
// New, A Gate: something opened up. A latch gives, a D2 boom, then D5 rising a fifth to A5, ringing into the hall.
function fresh(K, o, t, _, ctx) {
  const X = V(K, ctx), fx = X.space(o, { time: 0.13, fb: 0.38, wet: 0.36, far: 0.42 });
  K.S(o.dry, t, 'relay', { gain: 0.45, rate: 0.8 });
  K.S(o.dry, t + 0.004, 'plate-l', { gain: 0.16, rate: 1.1, lp: 2200 });
  X.boom(o.dry, t + 0.01, { n: N(38), d: 0.45, peak: 0.32, body: 0.35, sub: 0.25 });
  X.fmBell(fx, t + 0.05, N(74), { peak: 0.06, d: 0.45, ratio: 2, i0: 1.6 });
  X.fmBell(fx, t + 0.17, N(81), { peak: 0.065, d: 1.0, ratio: 2, i0: 1.6 });
  X.air(fx, t + 0.2, { gain: 0.07, rate: 1.8, dur: 0.6 });
}
// Earned, A Relay bank: long work finished. Four relays close, each lower; on the last a crack, a D1 boom, low brass,
// D major held.
function earned(K, o, t, _, ctx) {
  const X = V(K, ctx), fx = X.space(o, { time: 0.13, fb: 0.42, wet: 0.4, far: 0.45 });
  [1.35, 1.12, 0.92, 0.72].forEach((r, i) => K.S(o.dry, t + i * 0.075, 'relay', { gain: 0.3 + i * 0.1, rate: r }));
  const L = t + 0.235;
  K.crack(o.dry, L, { peak: 0.32, f: 5200 });
  X.boom(o.dry, L, { n: N(26), d: 0.9, peak: 0.55, body: 0.6, hold: 0.08, sub: 0.25 });
  X.brass(o.dry, L, { notes: [N(38), N(45), N(50)], a: 0.02, hold: 0.25, d: 0.8, peak: 0.12 });
  [74, 78, 81].forEach((m) => X.fmBell(fx, L + 0.04, N(m), { peak: 0.05, d: 1.6, ratio: 2, i0: 1.2, i1: 0.1 }));
  X.air(fx, L + 0.2, { gain: 0.1, rate: 1.8, dur: 0.8 });
  K.rumble(o.room, L + 0.03, { f: 110, d: 0.7, peak: 0.1 });
}
// Each voice: its take, its space (a light one is dry) and its trim. target: the momentary max (LUFS) it lands at once
// the chain has settled (Ack, Pack and Opening re-trimmed to it; the prototypes measured them on a fresh chain).
export const PALETTE = {
  ack: { fn: ack, space: { room: 0.08, hall: 0.05, level: -3.5 }, target: -38 },
  news: { fn: news, space: { room: 0.14, hall: 0.22, level: 0.8 }, target: -34 },
  pack: { fn: pack, space: { room: 0.16, hall: 0.35, level: -3.9 }, target: -32 },
  opening: { fn: opening, space: { room: 0.2, hall: 0.5, level: -2.3 }, target: -30 },
  bonus: { fn: bonus, space: { room: 0.2, hall: 0.6, level: -1.7 }, target: -29 },
  mend: { fn: mend, space: { room: 0.22, hall: 0.7, level: -2.6 }, target: -28 },
  fresh: { fn: fresh, space: { room: 0.24, hall: 0.85, level: -4.7 }, target: -25 },
  earned: { fn: earned, space: { room: 0.24, hall: 0.85, level: -6.4 }, target: -19 },
};
const palette = (k, less = 0) => (P, t) => { const v = PALETTE[k]; P.take(v.fn, t, {}, { ...v.space, level: v.space.level + less }); };

// ---------- drops by rarity: B Signal ----------
// A slice of glass stuck and climbing (a lock working) resolves into FM bells. t: the row's landing; a rare drop's swell
// starts before it (LEAD). All in D; the set piece in A.
const SIGNAL = {
  stock(K, o, t, _, ctx) {
    const X = V(K, ctx), fx = X.space(o, { time: 0.09, fb: 0.2, wet: 0.2, far: 0 });
    X.fmBell(fx, t, N(74), { peak: 0.05, d: 0.25, ratio: 2, i0: 1.2 });
    X.boom(o.dry, t, { n: N(38), d: 0.14, peak: 0.15, body: 0.15, from: 2 });
  },
  tuned(K, o, t, _, ctx) {
    const X = V(K, ctx), fx = X.space(o, { time: 0.1, fb: 0.3, wet: 0.3, far: 0.25 });
    X.grains(fx, t - 0.035, 3, 0.03, { gain: 0.08, names: ['glitch'] });
    X.fmBell(fx, t, N(81), { peak: 0.07, d: 0.55, ratio: 3.5, i0: 2 });
    X.fmBell(fx, t, N(69), { peak: 0.04, d: 0.4, ratio: 2, i0: 1 });
    X.boom(o.dry, t, { n: N(38), d: 0.26, peak: 0.26, body: 0.3 });
  },
  custom(K, o, t, _, ctx) {
    const X = V(K, ctx), fx = X.space(o, { time: 0.11, fb: 0.38, wet: 0.36, far: 0.35 });
    X.stuck(fx, t - 0.26, 5, 0.05, 'glass-h', { rate: 1.1, rise: 1.08, gain: 0.09, grow: true, hp: 900 });
    K.crack(o.dry, t, { peak: 0.18, f: 6000 });
    X.boom(o.dry, t, { n: N(38), d: 0.5, peak: 0.45, body: 0.4 });
    X.fmBell(fx, t, N(86), { peak: 0.07, d: 0.7 });
    X.fmBell(fx, t + 0.12, N(93), { peak: 0.07, d: 1.0 });
    X.fmBell(fx, t + 0.12, N(81), { peak: 0.035, d: 0.9, ratio: 2, i0: 1 });
    X.grains(fx, t + 0.01, 5, 0.12, { gain: 0.08 });
  },
  zeroday(K, o, t, _, ctx) {
    const X = V(K, ctx), fx = X.space(o, { time: 0.14, fb: 0.44, wet: 0.42, far: 0.5 });
    X.stuck(fx, t - 0.55, 9, 0.055, 'glass-h', { rate: 0.8, rise: 1.07, gain: 0.11, grow: true, hp: 700 }); // the lock working
    K.fm(fx, t - 0.5, { fc: N(38), f1: N(50), ratio: 2, i0: 1.5, i1: 5, dur: 0.5, peak: 0.07 }); // charging up to D3
    K.crack(o.dry, t, { peak: 0.5, f: 5600 });
    K.buzz(fx, t, { d: 0.05, peak: 0.12, f0: 6000, f1: 1500 });
    X.boom(o.dry, t, { n: N(26), d: 1.0, peak: 0.6, body: 0.7, hold: 0.1, sub: 0.25 });
    X.air(fx, t + 0.3, { gain: 0.18, rate: 1.9, dur: 1.0, f: N(110) });
    X.brass(o.dry, t, { notes: [N(38), N(45), N(50)], a: 0.02, hold: 0.3, d: 0.9, peak: 0.13 });
    [62, 66, 69, 74, 78, 81, 86, 90, 93, 98].forEach((m, i) => X.fmBell(fx, t + 0.02 + i * 0.03, N(m), { peak: 0.032, d: 0.25, i0: 1.5 })); // the cascade, turned upward
    [74, 78, 81].forEach((m) => X.fmBell(fx, t + 0.32, N(m), { peak: 0.055, d: 1.8, ratio: 2, i0: 1.2, i1: 0.1 })); // the chord held
    X.fmBell(fx, t + 0.42, N(98), { peak: 0.05, d: 1.4 });
    X.stuck(fx, t + 0.05, 2, 0.04, 'glitch', { rate: 0.9, gain: 0.12 });
    K.rumble(o.room, t + 0.03, { f: 110, d: 0.8, peak: 0.12 });
  },
  set(K, o, t, _, ctx) {
    const X = V(K, ctx), fx = X.space(o, { time: 0.13, fb: 0.42, wet: 0.4, far: 0.45 });
    for (const f0 of [N(66), N(72)]) K.tone(fx, t - 0.52, { type: 'triangle', f0, f1: N(69), glide: 0.48, a: 0.3, hold: 0.18, d: 0.06, peak: 0.035 }); // two voices closing on one note
    X.grains(fx, t - 0.06, 4, 0.05, { gain: 0.08, names: ['glitch'] });
    K.crack(o.dry, t, { peak: 0.45, f: 5000 });
    X.boom(o.dry, t, { n: N(33), d: 0.9, peak: 0.55, body: 0.7, hold: 0.1, sub: 0.25 });
    X.air(fx, t + 0.32, { gain: 0.15, rate: 1.6, dur: 0.9 });
    X.brass(o.dry, t, { notes: [N(33), N(40), N(45)], a: 0.02, hold: 0.25, d: 0.8, peak: 0.12 });
    [69, 73, 76, 80, 81, 85, 88, 92].forEach((m, i) => X.fmBell(fx, t + 0.02 + i * 0.035, N(m), { peak: 0.032, d: 0.3, ratio: 2.5, i0: 1.4 })); // A major 7, rising
    [69, 73, 76, 80].forEach((m) => X.fmBell(fx, t + 0.32, N(m), { peak: 0.045, d: 1.6, ratio: 2, i0: 1.1, i1: 0.1 }));
    X.choir(fx, t + 0.3, { notes: [N(57), N(64)], a: 0.25, hold: 0.2, d: 1.0, peak: 0.05 });
  },
};
// How far before its landing each starts (its swell), and its trim. White −30, blue −26, yellow −21, unique −15,
// set piece −16 LUFS.
export const DROP = {
  stock: { lead: 0.05, level: -0.8 }, tuned: { lead: 0.06, level: -3.2 }, custom: { lead: 0.32, level: -5.3 },
  zeroday: { lead: 0.58, level: -4.1 }, set: { lead: 0.58, level: -5.8 },
};
export const dropRarity = (r) => (SIGNAL[r] ? r : 'stock');

// ---------- achievement earned: B Signal, growing with the points ----------
// g: 0 for 5 points, 1 for 10, 2 for 25, 3 for 50. t: the stamp; the glass climbs over the 0.36 s before it.
function achSignal(K, o, t, { g = 1 }, ctx) {
  const X = V(K, ctx), fx = X.space(o, { time: 0.11, fb: 0.32 + 0.04 * g, wet: 0.32 + 0.03 * g, far: 0.25 + 0.08 * g });
  const k = 3 + 2 * g;
  X.stuck(fx, t - 0.36, k, 0.36 / k, 'glass-h', { rate: 0.95, rise: 1.06, gain: 0.08, grow: true, hp: 900 });
  K.crack(o.dry, t, { peak: 0.25 + 0.07 * g, f: 5600 });
  X.boom(o.dry, t, { n: g >= 2 ? N(33) : N(45), d: 0.3 + 0.25 * g, peak: 0.3 + 0.12 * g, body: 0.6, sub: 0.2 });
  const run = [57, 61, 64, 69, 73, 76, 81, 85, 88, 93, 97, 100].slice(-[4, 6, 9, 12][g]);
  run.forEach((m, i) => X.fmBell(fx, t + 0.02 + i * 0.032, N(m), { peak: 0.03, d: 0.25, i0: 1.5 }));
  const t1 = t + 0.02 + run.length * 0.032;
  (g >= 2 ? [69, 73, 76, 81] : [69, 73, 76]).forEach((m) => X.fmBell(fx, t1, N(m), { peak: 0.045, d: 0.8 + 0.4 * g, ratio: 2, i0: 1.2, i1: 0.1 }));
  if (g >= 2) X.brass(o.dry, t, { notes: [N(33), N(45), N(52)], a: 0.02, hold: 0.2, d: 0.5 + 0.2 * g, peak: 0.07 + 0.03 * g });
  if (g >= 1) X.sweep(fx, t - 0.1, t + 0.8, { gain: 0.07 + 0.04 * g });
  X.stuck(fx, t + 0.04, 1 + g, 0.04, 'glitch', { rate: 0.9, gain: 0.1 });
}
const ACH_LEVEL = [-3.4, -4.7, -6.1, -5.3]; // −24 at 5 points up to −16 at 50
export const achGrade = (points) => (points >= 50 ? 3 : points >= 25 ? 2 : points >= 10 ? 1 : 0);
export const ACH_STAMP = 0.4; // s from the moment to the stamp: the glass climbs before it

// ---------- you were paid: C Coins ----------
// A cash drawer, a counter wheel, coins flicked and piling up, the drawer shut on its bell. In D, a step a coin.
const STEP = [0, 2, 4, 7, 9, 12], PAN = 0.6; // the meter, top right
const COINS = {
  open(K, o, t, _, ctx) {
    const X = V(K, ctx);
    K.S(o.dry, t, 'plate-h', { gain: 0.2, rate: 1.2, lp: 3000 });
    K.S(o.dry, t, 'relay', { gain: 0.3, rate: 0.75 });
    K.S(o.dry, t + 0.06, 'relay', { gain: 0.22, rate: 0.9 });
    X.boom(o.dry, t, { n: N(45), d: 0.2, peak: 0.15, body: 0.5, sub: 0 });
  },
  tick(K, o, t, { i }) { K.S(o.dry, t, 'key', { gain: 0.14, rate: 0.85 + 0.03 * i, lp: 5000 }); },
  flight(K, o, t, { i }) { K.S(K.pan(o.dry, 0.1), t, 'metal-h', { gain: 0.6, rate: 2.4 + 0.08 * i, hp: 2500, dur: 0.06, fade: 0.01 }); },
  land(K, o, t, { i }, ctx) {
    const X = V(K, ctx), fx = X.space(o, { time: 0.08, fb: 0.18, wet: 0.18, far: 0 });
    X.coin(fx, t, N(86 + STEP[i]), { gain: 0.2, pan: PAN });
    K.S(K.pan(fx, PAN), t + 0.028, 'tin', { gain: 0.08, rate: 1.9 + 0.05 * i, hp: 900 }); // it settles on the pile
  },
  close(K, o, t, _, ctx) {
    const X = V(K, ctx), fx = X.space(o, { time: 0.12, fb: 0.36, wet: 0.36, far: 0.4 }), m = K.pan(o.dry, 0.35);
    K.S(m, t, 'plate-l', { gain: 0.45, rate: 0.6, lp: 2000, jitter: 0 }); // the drawer shut
    K.S(m, t + 0.003, 'relay', { gain: 0.4, rate: 0.8 });
    K.crack(m, t, { peak: 0.3, f: 4800 });
    X.boom(o.dry, t, { n: N(38), d: 0.7, peak: 0.5, body: 0.6, sub: 0.2 });
    X.brass(o.dry, t + 0.01, { notes: [N(38), N(50), N(54)], a: 0.03, hold: 0.15, d: 0.55, peak: 0.09 });
    const b = K.pan(fx, 0.4);
    X.bell(b, t + 0.06, N(98), { peak: 0.09, d: 1.6, bright: 1 }); // the drawer's bell: a ding, its answer a fifth down
    X.bell(b, t + 0.2, N(93), { peak: 0.06, d: 1.4, bright: 1 });
    K.S(b, t + 0.06, 'tin', { gain: 0.12, rate: 2.2, hp: 1500 });
  },
};
const COIN_LEVEL = { open: -0.4, tick: 3.4, flight: 2, land: 7.5, close: -5.9 };
// The payout's timeline (s from the card opening): rows land 0.26 s in, 0.11 apart; the credits count up in six steps
// from 0.12 s after their row lands (0.6 s, easing out); each coin flies 0.52 s to the meter; the drawer shuts as the
// last coin lands.
const FLY = 0.52;
export function payTimeline() {
  const at = 0.26 + 0.12;
  const steps = Array.from({ length: 6 }, (_, k) => { const t = at + 0.6 * (1 - Math.pow(1 - (k + 1) / 6, 1.6)); return { i: k, t, land: t + FLY }; });
  return { at, steps, close: at + 0.66 + FLY };
}
// The whole payout runs about 2 s, so its parts share one set of buses, each part at its own trim: a part's dry and
// its room's way to the dry go through its trim, its room's own sends don't (as on buses of its own). The same sound
// for a seventh of the buses.
const trimmed = (K, o, level) => { const dry = K.g(db(level), o.dry), room = K.g(1); room.connect(dry); room.connect(o.sends); return { dry, room }; };
function coinsFull(P, t) {
  const T = payTimeline();
  P.take((K, o, t0, _, ctx) => {
    const part = (name, at, opts = {}) => COINS[name](K, trimmed(K, o, COIN_LEVEL[name]), at, opts, ctx);
    part('open', t0);
    for (const s of T.steps) { part('tick', t0 + s.t, { i: s.i }); part('flight', t0 + s.t, { i: s.i }); part('land', t0 + s.land, { i: s.i }); }
    part('close', t0 + T.close);
  }, t, {}, { level: 0 }, 6);
}
// With no card (a notice): the drawer, three coins on the pile, the drawer shut; 2.5 dB under the card's.
function coinsShort(P, t) {
  P.take((K, o, t0, _, ctx) => {
    const part = (name, at, opts = {}) => COINS[name](K, trimmed(K, o, COIN_LEVEL[name] - 2.5), at, opts, ctx);
    part('open', t0);
    [0, 2, 4].forEach((i, k) => part('land', t0 + 0.16 + k * 0.09, { i }));
    part('close', t0 + 0.48);
  }, t, {}, { level: 0 }, 4);
}

// The meter counting up (paid.mjs, the *Count up*): one coin as it settles on the pile, at the card's level.
function coinOne(P, t) {
  P.take((K, o, t0, _, ctx) => COINS.land(K, trimmed(K, o, COIN_LEVEL.land), t0, { i: 3 }, ctx), t, {}, { level: 0 }, 2);
}


// ---------- handling gear (round 3): Seat, a unique's first time on, a set's click, the Melt ----------
// Real-object foley for the physical (a module into its rack, a part melting into its bits), glitch resolving into tone
// for a reward (a set clicking together), Trailer's weight for the big ones. dB levels measured against Bash.
const GEAR_LEVEL = { seat: -2, unique: -4, set: 1.5, full: -2, scrap: -2.5 };
const gearN = (m) => 440 * Math.pow(2, (m - 69) / 12);
const gLatch = (K, d, t, w = 1) => { K.S(d, t, 'relay', { gain: 0.5 * w, rate: 0.82 }); K.S(d, t + 0.003, 'metal-h', { gain: 0.14 * w, rate: 1.2, lp: 6500, dur: 0.1, fade: 0.04 }); K.crack(d, t, { peak: 0.1 * w, f: 4200, d: 0.012 }); };
const gThud = (K, d, t, w = 1, low = 1) => { K.boom(K.g(1, d), t, { f0: 112 * low, f1: 46 * low, glide: 0.07, d: 0.22, peak: 0.36 * w, body: 0.22 }); K.thwack(d, t, { f: 380, d: 0.06, peak: 0.1 * w, tone: 130 * low }); };
const gSlide = (K, d, t0, t1, g = 1) => { K.flight(d, t0, t1, { f0: 700, f1: 2400, q: 0.8, peak: 0.05 * g, color: 'pink' }); K.S(d, t0, 'scratch', { gain: 0.05 * g, rate: 1.5, hp: 1800, dur: Math.max(0.05, t1 - t0), fade: 0.03 }); };
const gEject = (K, d, t) => { K.S(d, t, 'relay', { gain: 0.22, rate: 1.15 }); K.S(d, t + 0.01, 'tick', { gain: 0.08, rate: 1.3 }); };
const gShine = (K, d, t, n) => { const m = [79, 86]; for (let i = 0; i < n; i++) { K.modes(d, t + i * 0.07, [[gearN(m[i]), 1, 0.5], [gearN(m[i]) * 2.01, 0.2, 0.25]], { peak: 0.07 }); K.S(d, t + i * 0.07, 'glassui', { gain: 0.12, rate: 1 + i * 0.12, lp: 7000 }); } };
// Seat (B Rack): the old piece's latch letting go (swap), the slide in from the rig's side, the latch, the thud; a
// glass note on top for blue, two for yellow. at: when it clicks home (s after t).
function seatCue(P, t, { rarity = 'custom', at = 0.2, swap = true } = {}) {
  const L = t + at;
  P.play(t, (K, o) => {
    if (swap) gEject(K, o.dry, t);
    gSlide(K, o.dry, t + 0.02, L, rarity === 'stock' ? 0.7 : 1);
    gLatch(K, o.dry, L, rarity === 'stock' ? 0.8 : 1);
    gThud(K, o.room, L, rarity === 'stock' ? 0.55 : 1);
    gShine(K, o.room, L + 0.03, rarity === 'tuned' ? 1 : rarity === 'stock' ? 0 : 2);
  }, { gain: db(GEAR_LEVEL.seat), send: 0.18, hall: 0.35, far: 0.3, ring: 3 });
}
// A unique's first time on: Trailer's weight under the seat (a swell into a metal slam, a long boom, low brass, a bell).
function seatUniqueCue(P, t, { at = 0.2, swap = true } = {}) {
  const L = t + at;
  P.play(t, (K, o) => {
    if (swap) gEject(K, o.dry, t);
    K.S(o.dry, 0, 'whoosh', { reverse: true, end: L, dur: Math.max(0.25, at + 0.1), gain: 0.16, rate: 0.7, lp: 2600 });
    K.S(o.dry, 0, 'bell', { reverse: true, end: L, dur: 0.3, gain: 0.08, rate: 0.6, lp: 2400 });
    gLatch(K, o.dry, L, 1.1);
    K.S(o.dry, L, 'plate-l', { gain: 0.42, rate: 0.62, lp: 3200 });
    K.S(o.dry, L + 0.002, 'metal-l', { gain: 0.3, rate: 0.7, lp: 3000 });
    K.boom(K.g(1, o.room), L, { f0: 90, f1: 30, glide: 0.2, d: 0.85, peak: 0.5, body: 0.3 });
    K.rumble(o.room, L + 0.02, { f: 120, d: 0.9, peak: 0.12 });
    K.fm(o.room, L + 0.03, { fc: gearN(38), ratio: 1, i0: 2.5, i1: 0.6, dur: 1.1, peak: 0.12 });
    K.fm(o.room, L + 0.05, { fc: gearN(45), ratio: 1, i0: 2.2, i1: 0.5, dur: 0.9, peak: 0.07 });
    K.S(o.room, L + 0.06, 'bell', { gain: 0.22, rate: 1.0, lp: 6000 });
    K.modes(o.room, L + 0.06, [[gearN(74), 1, 1.4], [gearN(74) * 2.76, 0.25, 0.6], [gearN(62), 0.5, 1.6]], { peak: 0.05 });
  }, { gain: db(GEAR_LEVEL.unique), send: 0.2, hall: 0.65, far: 0.55, ring: 5 });
}
// A set clicking together (B Count): each worn piece's stuck glass climbing into its note (beats, s after t), then the
// bonus (at) on FM bells and a held chord, a note a piece; the full set with Trailer's weight under it.
const SET_CHORD = [62, 69, 66, 74];
function setClickCue(P, t, { beats = [0, 0.14], at = 0.5, n = 2 } = {}) {
  const full = n >= 4;
  P.play(t, (K, o) => {
    beats.forEach((b, i) => {
      const x = t + b, m = SET_CHORD[i % SET_CHORD.length] + 12;
      for (let k = 0; k < 3; k++) K.S(o.dry, x + k * 0.028, 'glassui', { gain: 0.1, rate: 0.9 + 0.12 * k + 0.08 * i, off: 0.05, dur: 0.03, fade: 0.006, jitter: 0 });
      K.S(o.dry, x, 'pluck', { gain: 0.22, rate: Math.pow(2, (m - 72) / 12), lp: 6000 });
      K.modes(o.room, x + 0.085, [[gearN(m), 1, 0.45], [gearN(m) * 2.0, 0.15, 0.2]], { peak: 0.06 });
    });
    const L = t + at;
    SET_CHORD.slice(0, Math.max(2, n)).forEach((m, i) => {
      K.fm(o.room, L + i * 0.018, { fc: gearN(m + 12), ratio: 3.5, i0: 2.2, i1: 0.2, dur: 0.7, peak: 0.05 });
      K.tone(o.room, L + i * 0.018, { type: 'triangle', f0: gearN(m), a: 0.03, hold: full ? 0.5 : 0.25, d: full ? 1.4 : 0.9, peak: 0.045 });
    });
    K.S(o.dry, L, 'glassui', { gain: 0.16, rate: 1.0, lp: 8000 });
    K.boom(K.g(1, o.room), L, { f0: 80, f1: 38, glide: 0.12, d: full ? 0.7 : 0.35, peak: full ? 0.42 : 0.22, body: 0.2 });
    if (full) {
      K.S(o.dry, 0, 'whoosh', { reverse: true, end: L, dur: 0.35, gain: 0.12, rate: 0.75, lp: 3000 });
      K.S(o.dry, L, 'plate-l', { gain: 0.3, rate: 0.7, lp: 3000 });
      K.fm(o.room, L + 0.02, { fc: gearN(38), ratio: 1, i0: 2.4, i1: 0.5, dur: 1.3, peak: 0.12 });
      K.S(o.room, L + 0.05, 'bell', { gain: 0.16, rate: Math.pow(2, (62 - 69) / 12) * 1.19, lp: 5000 });
    }
  }, { gain: db(full ? GEAR_LEVEL.full : GEAR_LEVEL.set), send: 0.2, hall: 0.6, far: 0.5, ring: 5 });
}
// Scrap (A Melt): each row comes apart (crush, s after t) as a short stutter of its data falling away, its bits into the
// tray; each part landing on Materials (parts) a counter step higher, the last a little bell.
function meltCue(P, t, { crush = [0], parts = [0.45, 0.52, 0.59] } = {}) {
  P.play(t, (K, o) => {
    crush.forEach((c, i) => {
      const x = t + c, w = i ? 0.75 : 1;
      for (let k = 0; k < 4; k++) K.S(o.dry, x + k * 0.035, 'glitch', { gain: 0.07 * w, rate: 1.3 - k * 0.12, off: 0.1 + k * 0.1, dur: 0.03, fade: 0.008 });
      K.hiss(o.dry, x, { type: 'bandpass', f0: 3000, f1: 900, glide: 0.18, q: 0.8, a: 0.004, d: 0.2, peak: 0.05 * w });
      K.boom(K.g(1, o.room), x + 0.02, { f0: 90, f1: 40, glide: 0.1, d: 0.2, peak: 0.18 * w, body: 0.2 });
      K.spray(x + 0.07, 4, 0.18, (y, j) => K.S(o.dry, y, j % 2 ? 'tin' : 'metal-h', { gain: 0.07 * w, rate: 1.4 + Math.random() * 0.5, hp: 1200, dur: 0.08, fade: 0.03 }));
    });
    parts.forEach((p, i) => { const y = t + p; K.S(o.dry, y, 'tick', { gain: 0.16, rate: 1 + i * 0.06 }); K.S(o.dry, y + 0.002, 'tin', { gain: 0.08, rate: 1.5 + i * 0.08, hp: 2000 }); });
    K.modes(o.room, t + parts[parts.length - 1] + 0.05, [[gearN(84), 1, 0.35], [gearN(84) * 2.4, 0.2, 0.15]], { peak: 0.05 });
  }, { gain: db(GEAR_LEVEL.scrap) * 2, send: 0.16, hall: 0.3, far: 0.25, ring: 3 }); // the melt has no press in it: brought up to the crush
}

// ---------- the new voices ----------
// NO CARRIER's beats from its start (nocarrier.mjs): it clears at 1.7 s, gone at 2.05 s. The Reboot's (bootfx.mjs).
export const NC = { hold: 0.8, clear: 1.7, gone: 2.05 };
export const RB = { wire: 0.16, run: 0.42, trace: 0.6, side: 0.11, lit: 1.08, fill: 0.48, done: 1.9 };
// A carrier cutting out: a tone chopped faster and faster, gone at t + d.
function chop(K, dest, t, d, f, peak) {
  const g = K.g(0, dest);
  let on = true, x = t, gap = 0.04;
  while (x < t + d) { g.gain.setValueAtTime(on ? 1 : 0, x); on = !on; x += gap * (0.6 + Math.random() * 0.8); gap = Math.max(0.006, gap * 0.82); }
  g.gain.setValueAtTime(0, t + d);
  K.tone(g, t, { f0: f, f1: f * 0.94, glide: d, a: 0.002, hold: d, d: 0.01, peak });
}
// Static, A Snow (t: the static comes up): the line's tone stutters out, a relay drops, then a set's snow through a
// small speaker, narrowing as it clears.
function staticSnow(K, o, t, { clear = NC.clear, gone = NC.gone } = {}, ctx) {
  chop(K, o.dry, t, 0.24, 2100, 0.045);
  K.S(o.dry, t, 'relay', { gain: 0.22, rate: 0.72, lp: 3000 });
  const sn = noise(ctx, o.dry, t + 0.03, t + gone, { color: 'white', filters: [['highpass', 900, 0.5], ['lowpass', 6500, 0.5], ['peaking', 3200, 0.8]], gain: 0.045, a: 0.05, r: 0.3 });
  sn.fl[2].gain.value = 4;
  noise(ctx, o.dry, t + 0.03, t + gone, { color: 'crackle', filters: [['bandpass', 2600, 0.7]], gain: 0.16, a: 0.04, r: 0.3 });
  sn.fl[1].frequency.setValueAtTime(6500, t + clear); sn.fl[1].frequency.exponentialRampToValueAtTime(1400, t + gone);
}
// Reboot, A Trace (t: it starts as NO CARRIER clears): your signal runs home as a soft glide, a relay where it lands,
// four glass ticks as HOME's outline draws round; Mend as HOME lights (the cue adds it).
function rebootTrace(K, o, t, _, ctx) {
  const X = V(K, ctx), w0 = t + RB.wire, w1 = w0 + RB.run;
  X.trail(o.dry, w0, w1, { f0: 1500, f1: 900, peak: 0.016, p0: 0.55, p1: 0 }); // the Carrier backwards: falling as it comes home
  K.S(o.dry, w1, 'relay', { gain: 0.2, rate: 1.05, lp: 3200 });
  K.sub(o.dry, w1 + 0.003, { f0: 92, f1: 50, glide: 0.07, d: 0.1, peak: 0.1 });
  for (let i = 0; i < 4; i++) K.S(o.dry, t + RB.trace + i * RB.side, 'glass-h', { gain: 0.11, rate: 1.2 * Math.pow(1.06, i), jitter: 0, off: 0.03, dur: 0.022, fade: 0.002, hp: 1400, lp: 6000 });
}
// The No carrier card, A Quiet (t: the card shows; its rows land 260 ms in, 110 apart): no tick a row, one soft knock
// as the last row settles.
function cardQuiet(K, o, t, { rows = 2 } = {}) {
  const at = t + 0.26 + (rows - 1) * 0.11 + 0.06;
  K.S(o.dry, at, 'relay', { gain: 0.14, rate: 0.78, lp: 2200 });
  K.sub(o.dry, at + 0.003, { f0: 80, f1: 46, glide: 0.06, d: 0.1, peak: 0.08 });
}
// Your program's EXCEPTION, B Over to you: the program's reading (a glass slice) sticks twice and stops; then two pips,
// D5 down to D4.
function overToYou(K, o, t) {
  const fx = K.echo(o.dry, { time: 0.12, fb: 0.18, wet: 0.3, lp: 1100 });
  for (const i of [0, 1]) K.S(o.dry, t + i * 0.034, 'glass-h', { gain: 0.12, rate: 1.3, jitter: 0, off: 0.03, dur: 0.022, fade: 0.002, hp: 1400, lp: 6000 });
  for (const [at, f, d] of [[0.1, N(74), 0.12], [0.22, N(62), 0.3]]) { K.fm(fx, t + at, { fc: f, ratio: 2, i0: 1.3, i1: 0.15, dur: d, peak: 0.07 }); K.tone(o.dry, t + at, { f0: f / 2, a: 0.002, d: d * 1.2, peak: 0.06 }); }
}
// A hit on a crewmate, A Their line: the hurt's punch and body without its sub or its saw, through a radio band, a
// crackle on it, to their side.
function theirLine(K, o, t, { pan = -0.45 } = {}) {
  const p = K.pan(o.dry, pan), cr = K.crush(p, 12, 1.6, 0.7), lp = K.f('lowpass', 2400, 1.1, cr), hp = K.f('highpass', 260, 0.7, lp);
  K.S(hp, t, 'punch-h', { gain: 0.55, rate: 0.82, lp: 1800 });
  K.S(hp, t, 'soft-h', { gain: 0.55, rate: 1.0 });
  K.stat(hp, t + 0.012, { d: 0.07, peak: 0.05, hp: 900 });
}
// LANTERN's cancel round, A Numbers: its squelch and three of its tones on LANTERN's radio, then eight relays let go,
// each lower, a soft knock under the last.
const radio = (K, o, pan = 0.4, level = 0.14) => K.f('highpass', 420, 0.7, K.f('lowpass', 2900, 2, K.drive(K.g(level, K.pan(o.dry, pan)), 4, 1)));
function cancelNumbers(K, o, t) {
  const r = radio(K, o);
  K.hiss(r, t, { type: 'bandpass', f0: 2600, q: 0.6, a: 0.01, d: 0.12, peak: 0.25 });
  for (let i = 0; i < 3; i++) K.tone(r, t + 0.16 + i * 0.3, { f0: 880, a: 0.005, hold: 0.13, d: 0.03, peak: 0.12 });
  K.hiss(r, t + 1.0, { type: 'bandpass', f0: 2400, q: 0.6, a: 0.01, d: 0.16, peak: 0.2 });
  const r0 = t + 1.25;
  for (let i = 0; i < 8; i++) K.S(o.dry, r0 + i * 0.085, 'relay', { gain: 0.3 + 0.03 * i, rate: 1.4 * Math.pow(0.93, i), lp: 3600, jitter: 0.01 });
  K.sub(o.dry, r0 + 7 * 0.085 + 0.01, { f0: 88, f1: 46, glide: 0.08, d: 0.14, peak: 0.2 });
}
// Look back, C Chime (r13-fight-cues): while your program plays, one tubular FM bell (ratio 1.4, a timbre no other
// cue uses) high on D6, its contour the meaning: struck twice for a tell, falling D6 B5 F♯5 for Low, climbing D6 F♯6 A6
// for a rare drop.
const bell = (K, out, t, m, peak = 0.05, dur = 0.6) => K.fm(out, t, { fc: N(m), ratio: 1.4, i0: 2.2, i1: 0.2, dur, peak });
const CHIME = {
  tell(K, o, t) { const fx = K.echo(o.dry, { time: 0.13, fb: 0.22, wet: 0.25, lp: 3800 }); bell(K, fx, t, 86, 0.05, 0.22); bell(K, fx, t + 0.16, 86, 0.055, 0.6); },
  low(K, o, t) { const fx = K.echo(o.dry, { time: 0.13, fb: 0.22, wet: 0.25, lp: 3800 }); [86, 83, 78].forEach((m, i) => bell(K, fx, t + i * 0.14, m, 0.05, i === 2 ? 0.8 : 0.24)); },
  drop(K, o, t) { const fx = K.echo(o.dry, { time: 0.11, fb: 0.28, wet: 0.3, lp: 5200 }); [86, 90, 93].forEach((m, i) => bell(K, fx, t + i * 0.1, m, 0.045, i === 2 ? 0.9 : 0.2)); },
};
const chime = (k) => (P, t) => P.take(CHIME[k], t, {}, { room: 0.08, hall: 0.1, level: 3 });
// Tone, a pip (a puzzle's software reading resolves): a low FM pip on E, its octave under, one short dark repeat.
function pip(K, o, t) {
  const e = K.echo(o.dry, { time: 0.12, fb: 0.18, wet: 0.3, lp: 1100 }), f = N(64);
  K.fm(e, t, { fc: f, ratio: 2, i0: 1.3, i1: 0.15, dur: 0.14, peak: 0.16 });
  K.tone(o.dry, t, { f0: f / 2, a: 0.002, d: 0.17, peak: 0.14 });
}

// ---------- the tell's heartbeat: C Carrier ----------
// The virus's carrier hum swelling on each beat and chopped on the dub, a stuck slice for its edge, a boom under; in the
// race the carrier holds and climbs, the beats its gate. The dub carries the kind: a charge growls, a seal latches, a
// cast compiles. The threat's voice (virussound.mjs Corrupt's bus: crushed, then dulled); a beat sits about 12 dB under
// the Bash.
const vbus = (K, o, { time = 0.11, fb = 0.4, wet = 0.4, lp = 1700, far = 0.35 } = {}) => {
  const fx = K.echo(o.dry, { time, fb, wet, lp });
  if (far) fx.connect(K.echo(K.g(far, o.room), { time: time * 2.6, fb: 0.45, wet: 1, lp: 1200 }));
  return fx;
};
const crushed = (K, o, e, top = 1100) => { const fx = vbus(K, o, e); return { fx, b: K.crush(K.f('lowpass', top, 0.7, fx), 10, 2.8, 0.5) }; };
const sagging = (K, dest, t, n, gap, name, { rate = 0.6, gain = 0.45, lp = 2200 } = {}) => { for (let i = 0; i <= n; i++) K.S(dest, t + i * gap * (1 + 0.12 * i), name, { gain: gain * (1 - i / (n + 2)), rate: rate * Math.pow(0.88, i), jitter: 0, off: 0.02, dur: gap * 0.8, fade: 0.002, lp }); };
const dropout = (K, dest, t, d, { f = 110, f1 = f * 0.6, peak = 0.12, bright = 1100 } = {}) => {
  const g = K.g(0, dest);
  let on = true;
  for (let x = t; x < t + d; x += 0.012 + Math.random() * 0.035) { g.gain.setValueAtTime(on ? 1 : 0, x); on = !on; }
  g.gain.setValueAtTime(0, t + d);
  K.hum(g, t, { f, f1, d, peak, bright, a: 0.002 });
};
const heart = (K, o, t, w, p, d = 0.42, f0 = 64) => K.boom(K.g(1, o.dry), t, { f0: f0 * p, f1: 26, glide: 0.2, d, peak: 0.62 * w, body: 0.32 });
const CARRIER = {
  bus: (K, o) => crushed(K, o, { time: 0.12, fb: 0.4, wet: 0.34, lp: 1200, far: 0.4 }, 1200),
  lub(K, o, x, t, w, p) {
    heart(K, o, t, w, p, 0.38, 60);
    K.hum(x.fx, t, { f: 55 * p, f1: 52 * p, d: 0.24, peak: 0.17 * w, bright: 650, a: 0.01 });
    K.S(x.b, t, 'glitch', { gain: 0.34 * w, rate: 0.45, jitter: 0.02, off: 0.02, dur: 0.035, fade: 0.003, lp: 1300 });
  },
  dub(K, o, x, t, w, p, kind) {
    heart(K, o, t, w * 0.66, p * 0.88, 0.3, 56);
    dropout(K, x.fx, t, 0.16, { f: 49 * p, f1: 44 * p, peak: 0.15 * w, bright: 700 });
    if (kind === 'charge') K.tone(x.b, t, { type: 'square', f0: 84 * p, f1: 30, glide: 0.08, a: 0.001, d: 0.1, peak: 0.2 * w });
    if (kind === 'seal') K.S(x.b, t, 'relay', { gain: 0.32 * w, rate: 0.5, lp: 1600 });
    if (kind === 'cast') K.hum(x.fx, t + 0.02, { f: 55 * p, f1: 84 * p, d: 0.26, peak: 0.08 * w, bright: 800, a: 0.03 });
  },
  rise(K, o, x, t0, t1) { K.hum(x.fx, t0, { f: 49, f1: 82, d: t1 - t0, a: (t1 - t0) * 0.7, peak: 0.07, bright: 600 }); },
  off(K, o, x, t, kind) {
    dropout(K, x.fx, t, 0.75, { f: kind === 'cast' ? 82 : 66, f1: 24, peak: 0.2, bright: 900 });
    sagging(K, x.b, t, 4, 0.05, 'glitch', { rate: 0.5, gain: 0.32, lp: 1300 });
    K.boom(K.g(1, o.dry), t + 0.02, { f0: 50, f1: 23, glide: 0.5, d: 0.8, peak: 0.4, body: 0.3 });
    K.rumble(o.room, t + 0.1, { f: 120, d: 0.9, peak: 0.14, a: 0.12 });
  },
};
const TELL_LEVEL = { beat: -11.8, off: -6.7, land: -7.8 }, THREAT = { send: 0.2, hall: 0.6, far: 0.5 };
export const TELL_KINDS = ['charge', 'seal', 'cast'];
// The race's beats over dur (s), closing up, held a breath before it ends.
export function raceTimes(dur) { const out = []; let x = 0, gap = 0.36; while (x < dur - 0.3) { out.push(x); x += gap; gap = Math.max(0.12, gap * 0.8); } return out; }
function beat(P, t, kind, w = 1, p = 1, { dub = true, gap = 0.19 } = {}) {
  p *= 0.985 + Math.random() * 0.03; // no two beats quite alike
  return P.play(t, (K, o) => { const x = CARRIER.bus(K, o); CARRIER.lub(K, o, x, t, w, p); if (dub) CARRIER.dub(K, o, x, t + gap, w, p, kind); }, { ...THREAT, gain: db(TELL_LEVEL.beat), ring: 4 });
}
// The heartbeat's moments (opts.kind: charge, seal or cast):
//   announce  IN 3, the tell locks on: one beat          turn (opts.left: 2, 1, 0)  IN 2 one beat, IN 1 two, NOW two closer
//   windup    its last 1.5 s: racing, rising, held a breath before it lands (opts.dur)
//   land      the beat once more under the landing      off   called off: the carrier lets go and falls
export const TELL = {
  announce(P, t, { kind = 'charge' } = {}) { beat(P, t, kind, 1, 1); },
  turn(P, t, { kind = 'charge', left = 2 } = {}) {
    const n = { 2: 1, 1: 2, 0: 2 }[left] ?? 1, gap = { 2: 1, 1: 0.62, 0: 0.46 }[left] ?? 1, p = { 2: 1.01, 1: 1.03, 0: 1.05 }[left] ?? 1;
    for (let i = 0; i < n; i++) beat(P, t + 0.05 + i * gap, kind, 0.85 + 0.05 * i, p);
  },
  windup(P, t, { kind = 'charge', dur = 1.5 } = {}) {
    const times = raceTimes(dur);
    return P.play(t, (K, o) => {
      const x = CARRIER.bus(K, o);
      CARRIER.rise(K, o, x, t, t + dur - 0.3);
      times.forEach((u, i) => { const k = u / dur, w = 0.62 + 0.38 * k, p = 1.05 + 0.08 * k, g = times[i + 1] != null ? times[i + 1] - u : 0.3; CARRIER.lub(K, o, x, t + u, w, p); if (g > 0.22) CARRIER.dub(K, o, x, t + u + Math.min(0.19, g * 0.48), w * 0.85, p, kind); });
    }, { ...THREAT, gain: db(TELL_LEVEL.beat), ring: 5 });
  },
  land(P, t) { P.play(t, (K, o) => { const x = CARRIER.bus(K, o); CARRIER.lub(K, o, x, t, 1.15, 0.92); }, { ...THREAT, gain: db(TELL_LEVEL.land), ring: 4 }); },
  off(P, t, { kind = 'charge' } = {}) { P.play(t, (K, o) => { const x = CARRIER.bus(K, o); CARRIER.off(K, o, x, t, kind); }, { ...THREAT, gain: db(TELL_LEVEL.off), ring: 5 }); },
};

// ---------- the threat outside fights (feel pass build 7): Wire and Carrier ----------
// The world acting on you, in the tell's language: it hums, it thuds, it comes through walls. Distance (rooms; 0 = in
// sight next door) sets the cut-off through the walls, the level and the hall. Levels: a knock about −19.5 LUFS, a far
// beat −29, steps −34 far to −23 in sight, a wake −24, losing you −30, the pack's step about a step's, the vault taken
// −30, the Open vault's clunks −31 to −28 and its seal −23, the radio's squelch −31 (the prototypes', on this chain).
const muffle = (K, o, f) => ({ dry: K.f('lowpass', f, 0.7, o.dry), room: K.f('lowpass', f, 0.7, o.room) });
const FAR = { 3: { lp: 300, dB: -11, hall: 1.1, far: 1 }, 2: { lp: 560, dB: -7, hall: 0.9, far: 0.8 }, 1: { lp: 1200, dB: -3.5, hall: 0.7, far: 0.6 }, 0: { lp: 6000, dB: 0, hall: 0.5, far: 0.4 } };
const farOf = (d) => FAR[Math.max(0, Math.min(3, Math.round(d)))];
export const THREAT_LEVEL = { depart: -12.7, arrive: -9.9, step: -7.5, wake: -8, lost: -9.9, pack: -8.5, vault: -14, tick: -15, seal: -11.5, radio: 3 };
const carrierStep = (K, m, x, t, dist, p) => {
  const w = dist >= 3 ? 0.8 : 1;
  CARRIER.lub(K, m, x, t, w, p);
  if (dist <= 1) CARRIER.dub(K, m, x, t + 0.19, w * 0.85, p, 'charge');
  if (dist === 0) sagging(K, x.b, t + 0.3, 3, 0.05, 'glitch', { rate: 0.5, gain: 0.3, lp: 1400 });
};
export const THREAT_OUT = {
  // An invasion sets out: one far beat, muffled, deep in the hall.
  depart(P, t) {
    P.play(t, (K, o) => { const m = muffle(K, o, 380), x = CARRIER.bus(K, m); CARRIER.lub(K, m, x, t, 1, 0.95); CARRIER.dub(K, m, x, t + 0.21, 0.85, 0.95, 'charge'); K.hum(x.fx, t, { f: 44, f1: 41, d: 0.9, a: 0.25, peak: 0.07, bright: 400 }); },
      { gain: db(THREAT_LEVEL.depart), send: 0.3, hall: 1.1, far: 1, ring: 5 });
  },
  // It reaches HOME: the knock. The carrier comes up the line (t) and lands 0.42 s later.
  arrive(P, t) {
    P.play(t, (K, o) => {
      const x = CARRIER.bus(K, o), hit = t + 0.42;
      K.hum(x.fx, t, { f: 44, f1: 55, d: 0.46, a: 0.4, peak: 0.13, bright: 520 });
      CARRIER.lub(K, o, x, hit, 1.25, 1); CARRIER.dub(K, o, x, hit + 0.2, 1.05, 1, 'charge');
      K.S(x.b, hit, 'punch-h', { gain: 0.45, rate: 0.48, lp: 600 });
      K.S(o.room, hit, 'plate-l', { gain: 0.32, rate: 0.3, lp: 700, jitter: 0 });
      K.boom(K.g(1, o.dry), hit + 0.01, { f0: 58, f1: 24, glide: 0.6, d: 1.1, peak: 0.6, body: 0.35 });
      sagging(K, x.b, hit + 0.22, 4, 0.055, 'glitch', { rate: 0.5, gain: 0.3, lp: 1300 });
      dropout(K, x.fx, hit + 0.5, 1.1, { f: 52, f1: 46, peak: 0.08, bright: 560 }); // it holds at the door, dim
      K.rumble(o.room, hit + 0.08, { f: 110, d: 1.2, peak: 0.14, a: 0.1 });
    }, { gain: db(THREAT_LEVEL.arrive), send: 0.2, hall: 0.7, far: 0.6, ring: 6 });
  },
  // A step (the hunter's, a rival's): a lone low beat far off, lub-dub close, a stuck slice in sight. opts.dist.
  step(P, t, { dist = 3 } = {}) {
    const d = farOf(dist), p = 0.97 + Math.random() * 0.06;
    P.play(t, (K, o) => { const m = muffle(K, o, d.lp); carrierStep(K, m, CARRIER.bus(K, m), t, dist, p); }, { gain: db(THREAT_LEVEL.step + d.dB), send: 0.2, hall: d.hall, far: d.far, ring: 4 });
  },
  // A Tracker wakes: its carrier rising out of the floor, a latch, then its first weight.
  wake(P, t, { dist = 1 } = {}) {
    const d = farOf(dist), p = 0.97 + Math.random() * 0.06;
    P.play(t, (K, o) => {
      const m = muffle(K, o, Math.max(900, d.lp)), x = CARRIER.bus(K, m);
      K.hum(x.fx, t, { f: 36, f1: 55, d: 0.9, a: 0.7, peak: 0.13, bright: 600 });
      K.S(x.b, t + 0.62, 'relay', { gain: 0.35, rate: 0.45, lp: 1600 });
      sagging(K, x.b, t + 0.66, 3, 0.05, 'glitch', { rate: 0.48, gain: 0.26, lp: 1300 });
      carrierStep(K, m, x, t + 0.7, dist, p);
    }, { gain: db(THREAT_LEVEL.wake + d.dB * 0.5), send: 0.2, hall: d.hall, far: d.far, ring: 5 });
  },
  // It loses you: the carrier falls away.
  lost(P, t) {
    P.play(t, (K, o) => { const m = muffle(K, o, 700), x = CARRIER.bus(K, m); dropout(K, x.fx, t, 0.9, { f: 55, f1: 26, peak: 0.16, bright: 700 }); K.boom(K.g(1, m.dry), t + 0.02, { f0: 46, f1: 22, glide: 0.6, d: 0.9, peak: 0.35, body: 0.3 }); },
      { gain: db(THREAT_LEVEL.lost), send: 0.25, hall: 1, far: 0.9, ring: 5 });
  },
  // A hunter pack's step: three bodies, the lub three times, ragged, the elite first and heaviest. opts.dist.
  pack(P, t, { dist = 3 } = {}) {
    const d = farOf(dist), p = 0.97 + Math.random() * 0.06;
    P.play(t, (K, o) => {
      const m = muffle(K, o, d.lp), x = CARRIER.bus(K, m);
      [[0, 1, 1], [0.085 + Math.random() * 0.02, 0.62, 1.07], [0.19 + Math.random() * 0.03, 0.72, 1.02]].forEach(([dt, w, q]) => CARRIER.lub(K, m, x, t + dt, w * (dist >= 3 ? 0.85 : 1), p * q));
      if (dist <= 1) CARRIER.dub(K, m, x, t + 0.36, 0.7, p, 'charge');
      if (dist === 0) sagging(K, x.b, t + 0.42, 3, 0.05, 'glitch', { rate: 0.5, gain: 0.3, lp: 1400 });
    }, { gain: db(THREAT_LEVEL.pack + d.dB), send: 0.2, hall: d.hall, far: d.far, ring: 4 });
  },
  // A rival takes the vault: the knock, far off and through the walls.
  vault(P, t) {
    P.play(t, (K, o) => {
      const m = muffle(K, o, 520), x = CARRIER.bus(K, m), hit = t + 0.3;
      K.hum(x.fx, t, { f: 44, f1: 55, d: 0.34, a: 0.3, peak: 0.1, bright: 420 });
      CARRIER.lub(K, m, x, hit, 1.1, 0.96); CARRIER.dub(K, m, x, hit + 0.2, 0.95, 0.96, 'seal');
      K.S(m.room, hit, 'plate-l', { gain: 0.3, rate: 0.28, lp: 520, jitter: 0 });
      K.boom(K.g(1, m.dry), hit + 0.01, { f0: 52, f1: 24, glide: 0.6, d: 1, peak: 0.5, body: 0.35 });
    }, { gain: db(THREAT_LEVEL.vault), send: 0.3, hall: 1.1, far: 1, ring: 6 });
  },
  // The Open vault's last three moves (opts.left: 3, 2, 1): a bulkhead's clunk in the walls, a little nearer each time.
  tick(P, t, { left = 3 } = {}) {
    const near = 3 - Math.max(1, Math.min(3, left));
    P.play(t, (K, o) => {
      const m = muffle(K, o, 420 + near * 260), e = K.echo(m.dry, { time: 0.13, fb: 0.32, wet: 0.35, lp: 700 });
      K.S(e, t, 'plate-l', { gain: 0.6, rate: 0.34, lp: 900, jitter: 0.01 });
      K.S(e, t + 0.008, 'metal-l', { gain: 0.32, rate: 0.42, lp: 1200 });
      K.boom(K.g(1, m.dry), t + 0.005, { f0: 66, f1: 32, glide: 0.1, d: 0.3, peak: 0.45, body: 0.3 });
      K.S(m.dry, t + 0.11, 'relay', { gain: 0.22, rate: 0.48, lp: 1300 });
    }, { gain: db(THREAT_LEVEL.tick + near * 1.5), send: 0.25, hall: 0.9, far: 0.8, ring: 3 });
  },
  // It seals: two heavy plates meeting, the latch, a boom, the carrier cut under it.
  seal(P, t) {
    P.play(t, (K, o) => {
      const m = muffle(K, o, 1100), x = CARRIER.bus(K, m);
      K.hum(x.fx, t - 0.02, { f: 52, f1: 40, d: 0.5, a: 0.04, peak: 0.12, bright: 600 });
      K.S(m.room, t + 0.04, 'plate-l', { gain: 0.6, rate: 0.26, lp: 900, jitter: 0 });
      K.S(m.dry, t + 0.05, 'metal-l', { gain: 0.4, rate: 0.36, lp: 1500 });
      K.boom(K.g(1, m.dry), t + 0.05, { f0: 56, f1: 23, glide: 0.5, d: 1, peak: 0.6, body: 0.35 });
      K.S(m.dry, t + 0.2, 'relay', { gain: 0.3, rate: 0.42, lp: 1500 });
      K.rumble(m.room, t + 0.08, { f: 100, d: 0.8, peak: 0.12, a: 0.06 });
    }, { gain: db(THREAT_LEVEL.seal), send: 0.25, hall: 0.8, far: 0.7, ring: 5 });
  },
  // A world event on the air: a squelch, two pips (the roger beep a step up), the squelch's tail, like a set across the room.
  radio(P, t) {
    P.play(t, (K, o) => {
      const band = K.f('highpass', 380, 0.7, K.f('lowpass', 3400, 0.7, o.dry));
      K.hiss(band, t, { type: 'bandpass', f0: 2100, f1: 1400, q: 0.8, glide: 0.12, a: 0.004, d: 0.13, peak: 0.16 });
      K.tone(band, t + 0.16, { type: 'sine', f0: 1180, d: 0.07, peak: 0.08, a: 0.004 });
      K.tone(band, t + 0.27, { type: 'sine', f0: 1480, d: 0.09, peak: 0.08, a: 0.004 });
      K.hiss(band, t + 0.4, { type: 'bandpass', f0: 1600, f1: 900, q: 0.9, glide: 0.2, a: 0.002, d: 0.22, peak: 0.1 });
    }, { gain: db(THREAT_LEVEL.radio), send: 0.15, hall: 0.25, far: 0.2, ring: 3 });
  },
};

// ---------- the floor lift: B Plumb ----------
// A lead line: the catch lets go, the reel clicks as the line pays out (longer the deeper), the weight hits bottom far
// below with a dull thud and the plate, its echo back up the shaft. The deeper the floor the later the answer, the
// darker, the quieter and the further into the shaft.
export const rideOf = (n) => Math.min(0.46, 0.18 + 0.04 * n); // the lit row's ride (s), as the map draws it
export function depthOf(to, n) {
  const d = to - 1;
  return { at: rideOf(n) + 0.1 + 0.12 * d, lp: 5200 * Math.pow(0.72, d), g: Math.pow(0.86, d), far: 0.35 + 0.09 * d, again: to >= 4 };
}
const SHAFT = { seconds: 2.6, decay: 0.85, dark: 0.7, pre: 0.02, early: [[70, 0.22], [150, 0.12]], wet: 0.55 };
const PLUMB = {
  out(K, o, t, D) {
    K.S(o.dry, t, 'relay', { gain: 0.4, rate: 0.7 });
    K.S(o.dry, t + 0.005, 'metal-h', { gain: 0.24, rate: 0.75, lp: 4000 });
    K.boom(K.g(1, o.dry), t, { f0: 100, f1: 46, glide: 0.06, d: 0.16, peak: 0.26, body: 0.25 });
    const end = t + D.at - 0.03; // the reel paying out: clicks quickening as the weight falls, until it lands
    for (let x = t + 0.06, gap = 0.07; x < end; x += gap, gap = Math.max(0.028, gap * 0.86)) K.S(o.dry, x, 'tick', { gain: 0.11, rate: 0.75 + 0.3 * ((x - t) / Math.max(0.1, D.at)), lp: 3500 });
  },
  back(K, o, d, t, D) {
    K.S(d, t, 'plate-l', { gain: 0.5 * D.g, rate: 0.45, lp: 1600, jitter: 0 });
    K.S(d, t + 0.004, 'mining', { gain: 0.22 * D.g, rate: 0.55, off: 0.02, dur: 0.25, fade: 0.08 });
    K.boom(K.g(1, o.dry), t, { f0: 72, f1: 28, glide: 0.14, d: 0.42, peak: 0.42 * D.g, body: 0.3 });
    K.S(d, t + 0.06, 'relay', { gain: 0.16 * D.g, rate: 0.6 }); // the line goes slack
  },
};
const LIFT_LEVEL = -4.8;
function lift(P, t, { from = 1, to = 2 } = {}) {
  const n = Math.max(1, Math.abs(to - from)), D = depthOf(to, n), space = P.space('shaft', SHAFT), g = db(LIFT_LEVEL);
  P.play(t, (K, o) => PLUMB.out(K, o, t, D), { gain: g, send: 0.16, hall: 0.45, far: 0.4, space, ring: 4 });
  P.play(t, (K, o) => { // the answer: its own buses, darker and further the deeper
    const dark = K.f('lowpass', D.lp, 0.7, o.dry), at = t + D.at;
    PLUMB.back(K, o, dark, at, D, to);
    if (D.again) { const e = K.g(0.32, K.f('lowpass', D.lp * 0.6, 0.7, o.room)); PLUMB.back(K, { dry: e, room: e }, e, at + D.at * 0.85, { ...D, g: D.g * 0.7 }, to); } // the second bounce
  }, { gain: g, send: 0.16, hall: D.far, far: D.far + 0.2, space, ring: 5 });
}

// ---------- the step: C Line ----------
// The Plumb lift in miniature, every room you walk into: a catch as you leave, three faint line ticks, a dull touch
// down in the floor's material as you arrive (0.46 s after the click; travelfx.mjs), gone 0.3 s later. Each floor its
// own short room.
export const ARRIVE = 0.46;
const pick3 = (v, a) => a[v % a.length];
const STEP_SPACE = {
  1: { seconds: 0.5, decay: 0.12, dark: 0.45, early: [[95, 0.25]] },
  2: { seconds: 0.6, decay: 0.16, dark: 0.6, early: [[140, 0.16]] },
  3: { seconds: 0.3, decay: 0.06, dark: 0.3, early: [[11, 0.3], [23, 0.18]] },
  4: { seconds: 0.6, decay: 0.22, dark: 0.78, pre: 0.02 },
  5: { seconds: 0.45, decay: 0.12, dark: 0.45, early: [[17, 0.3], [31, 0.2]] },
  6: null, // Kernel Space: no room
  7: { seconds: 0.6, decay: 0.24, dark: 0.72, pre: 0.02, early: [[62, 0.2]] },
  8: { seconds: 0.5, decay: 0.16, dark: 0.66, early: [[35, 0.2]] },
};
// The material touched: the kerb, a sleeper, a floor tile, the quay, the grating, a pure tone, the pool, stone.
const TOUCH = {
  1(K, d, t, v, k) { K.S(d, t, 'soft-m', { gain: 0.5 * k, rate: pick3(v, [1.4, 1.3, 1.5]), lp: 3000, hp: 160 }); K.hiss(d, t + 0.006, { type: 'bandpass', f0: 2600, f1: 1700, q: 0.9, glide: 0.05, a: 0.002, d: 0.06, peak: 0.035 * k }); },
  2(K, d, t, v, k) { K.S(d, t, 'plate-l', { gain: 0.32 * k, rate: pick3(v, [0.62, 0.58, 0.66]), lp: 1800, hp: 110, dur: 0.22, fade: 0.1 }); K.tone(d, t, { f0: 110, f1: 70, glide: 0.05, a: 0.002, d: 0.08, peak: 0.07 * k }); },
  3(K, d, t, v, k) { K.S(d, t, 'relay', { gain: 0.26 * k, rate: pick3(v, [0.9, 0.85, 0.95]), lp: 3200 }); K.S(d, t + 0.003, 'soft-m', { gain: 0.25 * k, rate: 1.3, lp: 2400, hp: 150 }); },
  4(K, d, t, v, k) { K.S(d, t, 'soft-m', { gain: 0.36 * k, rate: pick3(v, [1.0, 0.95, 1.05]), lp: 1800, hp: 140 }); K.hiss(d, t + 0.01, { type: 'bandpass', f0: 650, f1: 1150, q: 0.8, glide: 0.09, a: 0.02, d: 0.14, peak: 0.07 * k, color: 'pink' }); },
  5(K, d, t, v, k) { K.S(d, t, 'tin', { gain: 0.2 * k, rate: pick3(v, [0.62, 0.58, 0.66]), lp: 2400, dur: 0.2, fade: 0.08 }); K.S(d, t, 'soft-m', { gain: 0.3 * k, rate: 0.9, lp: 1800, hp: 130 }); },
  6(K, d, t, v, k) { K.tone(d, t, { f0: pick3(v, [1760, 1568, 1975]), a: 0.004, d: 0.05, peak: 0.03 * k }); },
  7(K, d, t, v, k) { const f = pick3(v, [820, 740, 900]); K.tone(d, t, { f0: f, f1: f * 2.1, glide: 0.022, a: 0.002, d: 0.05, peak: 0.07 * k }); K.tone(d, t, { f0: f * 0.25, f1: f * 0.17, glide: 0.03, a: 0.003, d: 0.04, peak: 0.04 * k }); },
  8(K, d, t, v, k) { K.S(d, t, 'mining', { gain: 0.22 * k, rate: pick3(v, [0.7, 0.66, 0.74]), lp: 1800, off: 0.02, dur: 0.16, fade: 0.06 }); K.S(d, t + 0.002, 'soft-m', { gain: 0.25 * k, rate: 0.8, lp: 1800, hp: 130 }); },
};
const STEP_LEVEL = { 1: -2.9, 2: 0.2, 3: 0, 4: 0.8, 5: -0.2, 6: 4.5, 7: 7.2, 8: -0.7 };
const turn = {};
// Into a room a live virus holds (opts.virus), the *Hum* on the touch-down: the virus's low buzz swells a beat, red,
// gone in half a second, with a slow relay under it. Its level holds on every floor.
const HUM_LEVEL = -8;
function hum(K, o, t) {
  const lp = K.f('lowpass', 900, 1.2, o.dry);
  for (const det of [-14, 9]) K.tone(lp, t + 0.02, { type: 'sawtooth', f0: 55, f1: 52, glide: 0.5, a: 0.12, hold: 0.08, d: 0.32, peak: 0.12, detune: det });
  K.ring(lp, t + 0.05, { fc: 330, fmod: 57, d: 0.38, peak: 0.04 });
  K.S(o.dry, t + 0.02, 'relay', { gain: 0.12, rate: 0.55, lp: 1800 });
}
function step(P, t, { floor = 1, virus = false } = {}) {
  const f = TOUCH[floor] ? floor : 1, v = turn[f] ?? 0;
  turn[f] = (v + 1) % 3; // a take that never repeats twice running
  const sp = STEP_SPACE[f], space = sp && P.space(`step${f}`, { ...sp, wet: 0.5 });
  P.play(t, (K, o) => {
    if (f === 6) K.tone(o.dry, t + 0.03, { f0: 2637, a: 0.002, d: 0.03, peak: 0.012 });
    else K.S(o.dry, t + 0.03, 'relay', { gain: 0.1, rate: 0.7, lp: 3000 }); // the catch lets go
    for (const x of [0.12, 0.23, 0.36]) K.S(o.dry, t + x, 'tick', { gain: 0.045, rate: 0.75 + 0.15 * x, lp: 3500 }); // the line, slowing with the train
    TOUCH[f](K, o.dry, t + ARRIVE, v, 0.75);
    if ([2, 5, 8].includes(f)) K.boom(K.g(1, o.dry), t + ARRIVE, { f0: 90, f1: 48, glide: 0.05, d: 0.1, peak: 0.06, body: 0.25 }); // weight only on the heavy floors
  }, { gain: db(STEP_LEVEL[f]), send: sp ? 0.06 : 0, more: 0, hall: sp ? 0.35 : 0, far: 0, space, ring: 1.6 });
  if (virus) P.take((K, o) => hum(K, o, t + ARRIVE), t, {}, { room: 0.15, hall: 0.2, level: HUM_LEVEL });
}

// ---------- Enter: Latch ----------
// The key, then a small relay catching under it, and a soft low knock: the machine has taken the line.
function latch(P, t) {
  P.key(t, 'enter');
  P.play(t, (K, { dry, room }) => {
    K.S(dry, t + 0.05, 'relay', { gain: 0.2, rate: 1.05, lp: 3200 });
    K.S(room, t + 0.05, 'relay', { gain: 0.06, rate: 0.7, lp: 1400 });
    K.sub(dry, t + 0.052, { f0: 92, f1: 46, glide: 0.07, d: 0.12, peak: 0.12 });
  }, { gain: 1, send: 0.12, hall: 0.12, far: 0.1, ring: 1.4 });
}

// ---------- the Horizon, heard: A Trailer (a first launch's power-up) ----------
// tube (the monitor comes on), spread (the horizon spreads, 0.5 s), land (the box stands on the line, 1.1 s), edge
// (each side of the outline latching; opts.i 0–3), leak (the light leaking round the edges: a brass chord in the hall),
// key (the player starts).
function pad(ctx, K, dest, t, freqs, { a = 0.6, hold = 0.4, r = 2, peak = 0.08, lp0 = 300, lp1 = 1400, q = 0.9, type = 'sawtooth', drive = 0 } = {}) {
  const lp = K.f('lowpass', lp0, q), g = K.g(0), end = t + a + hold + r;
  (drive ? g.connect(K.drive(dest, drive, 1)) : g.connect(dest));
  lp.connect(g);
  lp.frequency.setValueAtTime(lp0, t); lp.frequency.exponentialRampToValueAtTime(lp1, t + a); lp.frequency.setValueAtTime(lp1, t + a + hold); lp.frequency.exponentialRampToValueAtTime(Math.max(80, lp0 * 0.7), end);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, end);
  for (const f of freqs) for (const det of [-6, 5]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(lp); o.start(t); o.stop(end + 0.05); }
}
const sag = (K, dest, t, n, gap, name, { rate = 0.6, gain = 0.5, lp = 2400 } = {}) => { for (let i = 0; i <= n; i++) K.S(dest, t + i * gap, name, { gain: gain * (1 - i / (n + 2)), rate: rate * Math.pow(0.94, i), jitter: 0, off: 0.02, dur: gap * 0.8, fade: 0.002, lp }); };
const deep = (K, o, { time = 0.12, fb = 0.5, wet = 0.5, lp = 2200, far = 0.4 } = {}) => { const fx = K.echo(o.dry, { time, fb, wet, lp }); if (far) fx.connect(K.echo(K.g(far, o.room), { time: time * 2.6, fb: 0.45, wet: 1, lp: 1500 })); return fx; };
const weight = (K, o, t, { f0 = 95, f1 = 27, d = 1.4, peak = 0.9, body = 0.55, drop = 0.55, rumble = 0.25, rd = 1.1 } = {}) => {
  K.boom(o.dry, t, { f0, f1, glide: d * 0.35, d, peak, body });
  if (drop) K.S(o.dry, t, 'subdrop', { gain: drop, rate: 0.85, jitter: 0 });
  if (rumble) K.rumble(o.dry, t + 0.03, { f: 130, d: rd, peak: rumble });
};
const slam = (K, d, t, { rate = 0.38, gain = 0.75, lp = 1700, edge = 0.3 } = {}) => {
  if (edge) K.crack(d, t, { peak: edge, f: 4200 });
  K.S(d, t, 'plate-l', { gain, rate, lp, jitter: 0 });
  K.S(d, t + 0.004, 'metal-l', { gain: gain * 0.6, rate: rate * 1.2, lp: lp * 0.9 });
};
export const TRAILER_RING = { leak: 3.8, other: 1.2 }; // s each part of the Trailer rings on (the leak's brass chord the longest): the home track waits it out
const TRAILER = {
  tube: { space: { level: -4, room: 0.3 }, fn(K, o, t, _, ctx) {
    K.boom(o.dry, t, { f0: 70, f1: 34, glide: 0.2, d: 0.7, peak: 0.45, body: 0.3 });
    K.S(o.dry, t, 'relay', { gain: 0.5, rate: 0.5, lp: 3000 });
    K.S(o.room, t + 0.01, 'metal-l', { gain: 0.25, rate: 0.5, lp: 1200 });
    pad(ctx, K, o.dry, t + 0.05, [55], { a: 0.4, hold: 0.2, r: 0.9, peak: 0.05, lp0: 160, lp1: 520 });
  } },
  spread: { space: { level: -6, room: 0.3 }, fn(K, o, t, _, ctx) {
    const land = t + 0.6;
    K.S(o.room, 0, 'shimmer', { reverse: true, end: land, dur: 0.6, gain: 0.5, rate: 0.62, lp: 4000 });
    K.flight(o.dry, t, land, { f0: 55, f1: 240, q: 0.7, peak: 0.3, color: 'brown', type: 'lowpass' });
    pad(ctx, K, o.dry, t, [41.2, 61.7], { a: 0.58, hold: 0, r: 0.06, peak: 0.07, lp0: 140, lp1: 900, drive: 2 });
  } },
  land: { space: { level: -8 }, fn(K, o, t) {
    const fx = deep(K, o, { time: 0.15, fb: 0.45, wet: 0.42, lp: 1700, far: 0.35 }), d = K.drive(K.g(0.75, fx), 2.4, 1.1);
    slam(K, d, t, { rate: 0.34, gain: 0.8, edge: 0.35 });
    K.surge(d, t, { f0: 98, f1: 31, d: 0.9, peak: 0.42, drive: 6, bright: 2000 }); // the low brass
    sag(K, d, t + 0.07, 2, 0.07, 'plate-l', { rate: 0.34, gain: 0.3, lp: 1300 });
    weight(K, o, t, { f0: 92, f1: 25, d: 1.8, peak: 0.95, body: 0.6, drop: 0.6, rumble: 0.3, rd: 1.6 });
  } },
  edge: { space: { level: -3, room: 0.3, hall: 0.6 }, fn(K, o, t, { i = 0 }) {
    K.S(o.dry, t, 'relay', { gain: 0.75, rate: 0.52 + 0.07 * i, lp: 3500 });
    K.S(o.room, t + 0.003, 'metal-l', { gain: 0.3, rate: 0.6 + 0.08 * i, lp: 1600 });
    K.kick(o.dry, t, { f0: 90, f1: 45, d: 0.12, peak: 0.25, click: 0 });
  } },
  leak: { space: { level: -4.5, room: 0.3, hall: 1.1 }, fn(K, o, t, _, ctx) {
    pad(ctx, K, o.dry, t, [55, 82.4, 110], { a: 0.7, hold: 0.5, r: 2.6, peak: 0.075, lp0: 220, lp1: 1500, drive: 1.8 });
    K.S(o.room, t + 0.2, 'shimmer', { gain: 0.2, rate: 0.55, lp: 3000, jitter: 0 });
    K.boom(o.dry, t, { f0: 60, f1: 38, glide: 0.5, d: 1.6, peak: 0.35, body: 0.2 });
  } },
  key: { space: { level: -5.5 }, fn(K, o, t) {
    const fx = deep(K, o, { time: 0.14, fb: 0.4, wet: 0.35, lp: 2000, far: 0.3 }), d = K.drive(K.g(0.7, fx), 2, 1.1);
    K.S(d, 0, 'shimmer', { reverse: true, end: t + 0.12, dur: 0.12, gain: 0.3, rate: 0.9 });
    slam(K, d, t + 0.12, { rate: 0.44, gain: 0.6, edge: 0.3 });
    K.S(d, t + 0.1, 'relay', { gain: 0.6, rate: 0.62 });
    weight(K, o, t + 0.12, { f0: 100, f1: 30, d: 1.0, peak: 0.7, body: 0.5, drop: 0.35, rumble: 0.18, rd: 0.8 });
  } },
};
// ---------- First light: B Badge ----------
// From > start --as <class> to the first map: the commit in the class's own rhythm over the weight (the Breaker cuts
// dead, the Bastion rings on, the Infiltrator's spreads out late, the Operator's comes in three beats), the square's
// flight to the top bar (a swell ending as it lands) and its seat in the Level chip.
const flGrains = (K, dest, t, n, span, { names = ['glitch', 'scratch'], lo = 0.6, hi = 1.8, gain = 0.4, pan = 0.5, lp } = {}) => { for (let i = 0; i < n; i++) { const u = i / n; K.S(K.pan(dest, (Math.random() * 2 - 1) * pan), t + span * u * u, names[i % names.length], { gain: gain * (1 - 0.6 * u), rate: lo + Math.random() * (hi - lo), off: Math.random() * 0.5, dur: 0.012 + Math.random() * 0.03, fade: 0.002, lp }); } };
const COMMIT = {
  breaker(K, o, fx, d, t) {
    K.S(d, t, 'relay', { gain: 0.7, rate: 0.55 });
    slam(K, d, t + 0.012, { rate: 0.42, gain: 0.7, edge: 0.4 });
    K.surge(d, t + 0.012, { f0: 120, f1: 32, d: 0.32, peak: 0.42, drive: 6, bright: 2600 });
    const g = o.dryGate.gain; g.setValueAtTime(1, t + 0.34); g.linearRampToValueAtTime(0.0001, t + 0.37); // cut dead: its echoes carry
  },
  bastion(K, o, fx, d, t) {
    K.S(d, t, 'relay', { gain: 0.6, rate: 0.7 });
    K.S(d, t + 0.006, 'metal-h', { gain: 0.45, rate: 0.6 });
    K.modes(o.room, t + 0.006, [[392, 1, 1.8], [941, 0.55, 1.2], [1530, 0.3, 0.8], [2210, 0.18, 0.5]], { peak: 0.16 }); // steel ringing on
    K.surge(d, t, { f0: 98, f1: 40, d: 0.5, peak: 0.3, drive: 4, bright: 1800 });
  },
  infiltrator(K, o, fx, d, t) {
    K.S(d, t, 'key', { gain: 0.6, rate: 0.8 });
    K.crack(d, t + 0.004, { peak: 0.3, f: 6500, d: 0.01 });
    K.S(d, t + 0.006, 'glass-l', { gain: 0.45, rate: 0.62 });
    flGrains(K, fx, t + 0.12, 14, 0.6, { names: ['glass-h', 'glitch'], lo: 0.6, hi: 1.5, gain: 0.26, pan: 0.85 }); // spreading out late
    K.S(K.pan(o.room, -0.3), t + 0.25, 'shimmer', { gain: 0.14, rate: 0.9, hp: 1200, dur: 0.9 });
  },
  operator(K, o, fx, d, t) {
    for (let i = 0; i < 3; i++) { K.S(d, t + i * 0.09, 'relay', { gain: 0.55, rate: 0.7 + 0.1 * i }); K.kick(d, t + i * 0.09, { f0: 110 + 18 * i, f1: 48, d: 0.1, peak: 0.32, click: 0.1 }); } // three beats
    K.S(d, t + 0.18, 'plate-h', { gain: 0.35, rate: 0.7, lp: 3000 });
  },
};
const FIRSTLIGHT = {
  commit: { space: (cls) => ({ level: -10 + ({ operator: -1.2, infiltrator: 0.6 }[cls] || 0) }), fn(K, o, t, { cls = 'breaker' }) {
    const fx = deep(K, o, { time: 0.13, fb: 0.48, wet: 0.45, lp: 2000, far: 0.4 }), gate = K.g(1);
    gate.connect(o.dry); gate.connect(fx);
    (COMMIT[cls] || COMMIT.breaker)(K, { dry: gate, room: o.room, dryGate: gate }, fx, K.drive(K.g(0.8, gate), 2, 1.1), t);
    weight(K, o, t + 0.01, { f0: 96, f1: 28, d: cls === 'breaker' ? 1.0 : 1.3, peak: 0.85, body: 0.55, drop: 0.45, rumble: 0.2, rd: 1 });
  } },
  fly: { space: () => ({ level: -6, room: 0.3 }), fn(K, o, t, { dur = 0.55 }) {
    K.S(o.room, 0, 'shimmer', { reverse: true, end: t + dur, dur, gain: 0.4, rate: 0.85, lp: 5000 });
    K.flight(o.dry, t, t + dur, { f0: 90, f1: 420, q: 0.7, peak: 0.2, color: 'brown', type: 'lowpass' });
  } },
  ping: { space: () => ({ level: 2, room: 0.3, hall: 0.9 }), fn(K, o, t) { // SPRAWL-00 answers: the Sounding's ping
    const f0 = 440 * Math.pow(2, (86 - 1.5 - 69) / 12), delay = 0.125, dark = K.f('lowpass', 6300, 0.7, o.dry), gain = 1.4;
    K.S(o.dry, t, 'click', { gain: 0.16 * gain, rate: 0.85 });
    K.S(o.dry, t + 0.01, 'glassui', { gain: 0.18 * gain, rate: 1.45 });
    K.tone(o.dry, t + 0.01, { f0, f1: f0 * 0.99, glide: 0.2, a: 0.003, peak: 0.12 * gain, d: 0.28 });
    K.tone(dark, t + 0.01 + delay, { f0: f0 * 0.985, a: 0.004, peak: 0.047 * gain, d: 0.26 });
    K.tone(dark, t + 0.01 + delay * 2, { f0: f0 * 0.98, a: 0.006, peak: 0.018 * gain, d: 0.24 });
  } },
  seat: { space: () => ({ level: -6, room: 0.3, hall: 0.9 }), fn(K, o, t, _, ctx) {
    K.S(o.dry, t, 'relay', { gain: 0.5, rate: 1.0 });
    K.S(o.dry, t + 0.005, 'glassui', { gain: 0.5, rate: 1.0 });
    pad(ctx, K, o.dry, t, [110, 164.8, 220], { a: 0.08, hold: 0.2, r: 1.5, peak: 0.06, lp0: 500, lp1: 2600, type: 'triangle' });
    K.boom(o.dry, t, { f0: 80, f1: 42, glide: 0.25, d: 0.9, peak: 0.42, body: 0.3 });
  } },
};
function firstlight(P, t, { part = 'commit', cls = 'breaker', dur = 0.55 } = {}) {
  const v = FIRSTLIGHT[part];
  if (v) P.take(v.fn, t, { cls, dur }, v.space(cls));
}
function horizon(P, t, { part = 'tube', i = 0 } = {}) {
  const v = TRAILER[part];
  if (v) P.take(v.fn, t, { i }, { room: 0.24, hall: 0.85, ...v.space, level: v.space.level + (part === 'edge' ? i * 0.5 : 0) });
}

// ---------- the opening read: B Sweep ----------
// The playhead runs once over the board as a fight opens: a tell's chip rings with a lock-on (two crushed teeth falling
// a minor third over an octave, a low metal touch), any other chip a tick.
function tooth(K, o, t, semis, k = 1) {
  const f = N(45 + semis), lp = K.f('lowpass', 1500, 0.707, o.dry);
  K.tone(K.crush(lp, 10, 2.4, 0.5), t, { type: 'square', f0: f, a: 0.002, peak: 0.16 * k, d: 0.09 });
  K.tone(o.dry, t, { f0: f / 2, a: 0.002, peak: 0.12 * k, d: 0.12 });
  K.S(o.dry, t, 'tick', { gain: 0.3 * k, rate: 0.8 });
}
function sweepLock(K, o, t) { tooth(K, o, t, 15); tooth(K, o, t + 0.11, 12); K.S(o.dry, t, 'metal-l', { gain: 0.14, rate: 0.5, lp: 1800 }); }
function sweepTick(K, o, t) { K.S(o.dry, t, 'tick', { gain: 0.2, rate: 1.2 }); }

// ---------- a boss's arrival and fall: A Toll, A Resolve (the bosses round) ----------
// Today's digital hit taken apart and timed to the moment, a long full boom of real bass under it, deep echoes with a far
// repeat, the hall; the boss's own motif is the act break's, a low G against its tritone. Both land at −12.5 LUFS.
const BG = 49;
// The deep echo of B13: a repeating echo with a far repeat into the room, a crushed bus in front of it.
function bDeep(K, o, { time = 0.11, fb = 0.5, wet = 0.5, lp = 2600 } = {}) {
  const fx = K.echo(o.dry, { time: time * 1.2, fb: Math.min(0.8, fb + 0.12), wet: wet + 0.3, lp });
  fx.connect(K.echo(K.g(0.4, o.room), { time: time * 2.6, fb: 0.5, wet: 1, lp: 1700 }));
  return { fx, b: K.crush(fx, 12, 2.8, 0.5) };
}
// A long full boom: a clipped sub falling, its body an octave up, and the sub-drop.
function bWeight(K, o, t, { f0 = 90, f1 = 24, d = 1.4, peak = 0.9, drop = 0.6 } = {}) {
  K.boom(K.g(1.2, o.dry), t, { f0, f1, glide: d * 0.4, d, peak, body: 0.8 });
  K.S(o.dry, t, 'subdrop', { gain: drop, rate: 0.85, jitter: 0 });
}
// The chord struck: G and its tritone in squares through a lowpass that opens and closes, a sine an octave under. bend:
// the tritone rising to the fifth (s after t). cut: when each voice stops (sub, fifth, root, octave), for the breakers.
function bChord(K, ctx, dest, room, t, { hold = 0.6, d = 1.8, peak = 0.11, bend = null, cut = null, open = 900, sub = 0.32 } = {}) {
  const lp = K.f('lowpass', 140, 3, dest), c = cut || [];
  lp.frequency.setValueAtTime(140, t); lp.frequency.exponentialRampToValueAtTime(open, t + 0.14); lp.frequency.exponentialRampToValueAtTime(260, t + hold + d * 0.6);
  if (bend != null) { lp.frequency.setValueAtTime(320, t + bend); lp.frequency.exponentialRampToValueAtTime(open * 1.3, t + bend + 0.5); lp.frequency.exponentialRampToValueAtTime(380, t + hold + d); }
  const voice = (ratio, det, gain, end, to = null) => {
    const os = ctx.createOscillator(), g = ctx.createGain();
    os.type = 'square'; os.frequency.value = BG * ratio; os.detune.value = det;
    if (to) { os.frequency.setValueAtTime(BG * ratio, t + bend); os.frequency.exponentialRampToValueAtTime(BG * to, t + bend + 0.42); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    const stop = end ?? t + hold + d;
    if (end != null) { g.gain.setValueAtTime(gain, Math.max(t + 0.03, end - 0.012)); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.01); }
    else { g.gain.setValueAtTime(gain, t + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + hold + d); }
    os.connect(g).connect(lp); os.start(t); os.stop(stop + 0.05);
  };
  for (const det of [-7, 7]) { voice(1, det, peak, c[2] ?? null); voice(1.414, det, peak, c[1] ?? null, bend != null ? 1.4983 : null); voice(2.003, det, peak * 0.9, c[3] ?? null); }
  const sn = ctx.createOscillator(), sg = ctx.createGain(), send = c[0] ?? t + hold + d;
  sn.frequency.value = BG / 2;
  sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(sub, t + 0.05);
  if (c[0] != null) { sg.gain.setValueAtTime(sub, Math.max(t + 0.06, send - 0.012)); sg.gain.exponentialRampToValueAtTime(0.0001, send + 0.01); }
  else { sg.gain.setValueAtTime(sub, t + hold); sg.gain.exponentialRampToValueAtTime(0.0001, t + hold + d); }
  sn.connect(sg).connect(dest); sn.start(t); sn.stop(send + 0.05);
  if (room) { const far = K.f('lowpass', 420, 1, room); for (const r of [2.003, 2.828]) K.tone(far, t + 0.32, { type: 'square', f0: BG * r, a: 0.03, hold: 0.12, d: 0.9, peak: peak * 0.5 }); } // a second toll, far off
}
// Today's digital hit in its pieces: the impact, the FM drop, the pings.
function bHit(K, b, fx, t, { p = 1, pings = 0.45 } = {}) {
  K.impact(b, t, 1, true, p);
  K.fm(b, t + 0.015, { fc: 110 * p, f1: 40 * p, ratio: 1.5, i0: 8, i1: 0.5, dur: 0.3, peak: 0.38 });
  if (pings) [2093, 1568, 1047, 784].forEach((f, i) => K.tone(fx, t + 0.12 + i * 0.06, { type: 'square', f0: f * p, a: 0.001, peak: 0.1 * pings, d: 0.05 }));
}
// A stuck buffer: one slice again and again, sagging.
function bStuck(K, dest, t, n, gap, name, { rate = 0.6, gain = 0.5, lp = 2400, sag = 0.94 } = {}) {
  for (let i = 0; i <= n; i++) K.S(dest, t + i * gap, name, { gain: gain * (1 - i / (n + 2)), rate: rate * Math.pow(sag, i), jitter: 0, off: 0.02, dur: gap * 0.8, fade: 0.002, lp });
}
// Grains thrown about, crowding toward the end (rise).
function bGrains(K, dest, t, n, span, { names = ['glitch', 'scratch'], lo = 0.6, hi = 1.8, gain = 0.4, pan = 0.5 } = {}) {
  for (let i = 0; i < n; i++) { const u = i / n; K.S(K.pan(dest, (Math.random() * 2 - 1) * pan), t + span * Math.sqrt(u), names[i % names.length], { gain: gain * (0.4 + 0.6 * u), rate: lo + Math.random() * (hi - lo), off: Math.random() * 0.5, dur: 0.012 + Math.random() * 0.03, fade: 0.002 }); }
}
// The Toll, as the boot brings a boss in. t: the boot's start; its beats (bootfx.mjs BOOT, without the brackets): the cut,
// the picture decoding, landing in its panel. The cut a thump with the carrier dropping; the decode the hit's pieces
// chattering faster over a reversed shimmer; as the picture lands, a crack, the hit low, a metal slam, low brass, a long
// boom, the chord struck with a bell over it.
export const TOLL = { cut: 0.05, decode: [0.14, 0.66], land: 1.1, level: -8.3 };
function toll(K, o, t0, _, ctx) {
  const { fx, b } = bDeep(K, o, { time: 0.13, fb: 0.5, wet: 0.45 }), d = K.drive(K.g(0.7, fx), 2.2, 1.2);
  const T = t0 + TOLL.land, [d0, d1] = TOLL.decode.map((x) => t0 + x), c = t0 + TOLL.cut;
  K.tone(b, c, { type: 'square', f0: 110, f1: 36, glide: 0.08, a: 0.001, peak: 0.22, d: 0.12 });
  K.surge(d, c, { f0: 260, f1: 40, d: 0.22, peak: 0.16, drive: 4, bright: 2400 });
  K.S(o.dry, c, 'relay', { gain: 0.4, rate: 0.55 });
  bGrains(K, d, d0, 16, d1 - d0, { lo: 0.5, hi: 1.4, gain: 0.32 });
  for (let i = 0; i < 5; i++) K.stat(b, d0 + (i * (d1 - d0)) / 5, { d: 0.05, peak: 0.12 * (1 - i / 6), hp: 1600 });
  bStuck(K, d, d1, 3, 0.05, 'metal-l', { rate: 0.4, gain: 0.3, lp: 1500, sag: 1.08 });
  K.S(fx, 0, 'shimmer', { reverse: true, end: T, dur: TOLL.land - 0.3, gain: 0.32, rate: 0.6 });
  K.whine(fx, T - 0.5, T, { f0: 55, f1: 98, peak: 0.07, lp: 600 });
  K.crack(d, T, { peak: 0.36, f: 4200 });
  bHit(K, b, fx, T, { p: 0.7, pings: 0.4 });
  K.S(d, T, 'plate-l', { gain: 0.6, rate: 0.32, lp: 1500, jitter: 0 });
  K.surge(d, T, { f0: BG * 2, f1: BG, d: 1.1, peak: 0.36, drive: 6, bright: 1600 });
  K.rumble(o.dry, T + 0.03, { f: 110, d: 1.2, peak: 0.26 });
  bWeight(K, o, T, { f0: 82, f1: 22, d: 1.6, peak: 0.95, drop: 0.55 });
  bChord(K, ctx, K.g(0.9, fx), o.room, T + 0.01, { hold: 0.5, d: 1.9, peak: 0.1, open: 1000, sub: 0.26 });
  K.modes(o.room, T + 0.01, [[BG * 4, 1, 1.6], [BG * 4 * 1.414, 0.6, 1.3], [BG * 8, 0.35, 0.9], [BG * 8 * 1.414, 0.2, 0.7]], { peak: 0.07 });
  bStuck(K, d, T + 0.3, 2, 0.11, 'plate-l', { rate: 0.32, gain: 0.26, lp: 1200 });
}
// Resolve, the boss going down. t: the winning number's beat. The kill the hit taken apart over a slam and a long boom,
// stuck and sagging as it slows, a tape stop; the chord rises out of it and its tritone resolves up to the fifth under
// low brass; then four breakers, each a clunk in the hall cutting one voice (sub, fifth, root, octave). Your class's
// flourish stays (its own sound, app.js winSound).
export const RESOLVE = { breakers: [1.55, 1.9, 2.25, 2.6], level: -8.7 };
function resolve(K, o, t, _, ctx) {
  const { fx, b } = bDeep(K, o, { time: 0.12, fb: 0.5, wet: 0.45 }), d = K.drive(K.g(0.7, fx), 2.2, 1.2);
  K.crack(d, t, { peak: 0.4, f: 5000 });
  bHit(K, b, fx, t, { p: 0.85, pings: 0.35 });
  K.S(d, t, 'plate-l', { gain: 0.6, rate: 0.36, lp: 1700, jitter: 0 });
  bWeight(K, o, t, { f0: 90, f1: 22, d: 1.9, peak: 0.95, drop: 0.6 });
  bStuck(K, d, t + 0.05, 5, 0.07, 'metal-l', { rate: 0.5, gain: 0.36, lp: 1800, sag: 0.88 });
  K.surge(d, t + 0.18, { f0: 420, f1: 34, d: 0.42, peak: 0.16, drive: 4, bright: 3000 });
  const c0 = t + 0.42, cut = RESOLVE.breakers.map((x) => t + x);
  bChord(K, ctx, K.g(0.95, fx), o.room, c0, { hold: 2.4, d: 0.5, peak: 0.085, bend: 0.55, cut, open: 1000, sub: 0.26 });
  K.S(fx, 0, 'shimmer', { reverse: true, end: c0 + 0.55, dur: 0.5, gain: 0.2, rate: 0.7 });
  K.surge(d, c0 + 0.55, { f0: BG * 2, f1: BG * 2 * 0.995, d: 1.1, peak: 0.24, drive: 5, bright: 1300 });
  RESOLVE.breakers.forEach((x, i) => {
    const at = t + x;
    K.S(d, at, 'relay', { gain: 0.6, rate: 0.5 - 0.04 * i });
    K.tone(b, at, { type: 'square', f0: 90 - 10 * i, f1: 30, glide: 0.06, a: 0.001, peak: 0.24, d: 0.12 });
    K.S(o.dry, at + 0.004, 'plate-l', { gain: 0.32, rate: 0.28 - 0.02 * i, lp: 900, jitter: 0 });
    K.boom(K.g(0.6, o.dry), at, { f0: 70 - 6 * i, f1: 26, glide: 0.2, d: 0.5, peak: 0.42, body: 0.4 });
  });
  K.hum(fx, t + RESOLVE.breakers[3], { f: 60, f1: 30, d: 0.6, peak: 0.05 });
}


// ---------- text into space: C Tone (BLACKBOX reading a server into the map) ----------
// Signal's grammar at a whisper: a slice of glass stuck and climbing as it reads; a low FM pip on A major where each
// room resolves; one short dark repeat. Each moment's beats are seconds from t (worldfx.mjs and textspace.mjs time
// them): the read, the rooms resolving, the close, each on a bus of its own with its trim (dB), 10 to 17 LU under the
// Bash. o.lead: the line out, the view moving.
const TA = [N(45), N(52), N(57), N(61), N(64), N(69), N(73), N(76)]; // A2 E3 A3 C#4 E4 A4 C#5 E5
const PENT = [57, 59, 61, 64, 66, 69, 71, 73, 76, 78, 81, 83, 85, 88].map(N); // A major pentatonic from A3
const panned = (K, d, pan) => (pan ? K.pan(d, pan) : d);
function glass(K, d, t, i, { g = 1, pan = 0, base = 1.2, rise = 1.03 } = {}) {
  K.S(panned(K, d, pan), t, 'glass-h', { gain: 0.3 * g, rate: base * Math.pow(rise, i), jitter: 0, off: 0.03, dur: 0.022, fade: 0.002, hp: 1400, lp: 6000 });
}
function tpip(K, d, t, f, { g = 1, pan = 0, dur = 0.14 } = {}) {
  const p = panned(K, d, pan);
  K.fm(p, t, { fc: f, ratio: 2, i0: 1.3, i1: 0.15, dur, peak: 0.16 * g });
  K.tone(p, t, { f0: f / 2, a: 0.002, d: dur * 1.2, peak: 0.14 * g });
}
const repeat = (K, d) => K.echo(d, { time: 0.12, fb: 0.18, wet: 0.3, lp: 1100 });
const rise = (K, d, t0, t1, peak = 0.03) => K.tone(d, t0, { f0: N(33), f1: N(40), glide: Math.max(0.1, t1 - t0), a: Math.max(0.05, (t1 - t0) * 0.4), hold: (t1 - t0) * 0.3, d: 0.3, peak });
// Rooms that land together ripple in a few ms apart, left to right, softer the more there are.
export function ripple(lands, gap = 0.016) {
  const groups = [];
  for (const L of [...lands].sort((a, b) => a.t - b.t)) { const g = groups[groups.length - 1]; if (g && L.t - g[0].t < 0.03) g.push(L); else groups.push([L]); }
  return groups.flatMap((g) => g.sort((a, b) => (a.pan ?? 0) - (b.pan ?? 0)).map((L, i) => ({ ...L, t: L.t + i * gap, k: 1 / Math.sqrt(g.length), first: i === 0, n: g.length })));
}
// b's times shifted to context time.
function shiftBeats(b, t0) {
  const s = (x) => (x == null ? x : x + t0), out = {};
  for (const [k, v] of Object.entries(b || {})) {
    if (typeof v === 'number') out[k] = ['pan', 'n'].includes(k) ? v : s(v);
    else if (Array.isArray(v)) out[k] = v.map((x) => (typeof x === 'number' ? s(x) : x && typeof x === 'object' ? { ...x, t: s(x.t) } : x));
    else out[k] = v;
  }
  return out;
}
const TONE = {
  // First entry. wire [t0, t1] (the Carrier's line), reads [t] (the tree printing), lands [{ t, depth, x }], arrive.
  entry(K, o, b) {
    if (b.wire) { rise(K, o.lead, b.wire[0], b.wire[1]); tpip(K, repeat(K, o.lead), b.wire[1], TA[0], { g: 0.6 }); }
    (b.reads || []).forEach((t, i) => glass(K, o.read, t, i));
    const e = repeat(K, o.res);
    for (const L of ripple((b.lands || []).map((L) => ({ ...L, pan: ((L.x ?? 0.5) - 0.5) * 0.9, depth: L.depth ?? 1 })))) tpip(K, e, L.t, TA[Math.min(4, L.depth + 1)], { g: 0.8 * L.k, pan: L.pan });
    if (b.arrive != null) { const c = repeat(K, o.close); tpip(K, c, b.arrive, TA[0], { dur: 0.3 }); tpip(K, c, b.arrive + 0.05, TA[1], { g: 0.7, dur: 0.3 }); }
  },
  // A new trace. reads [t] (the readout's lines), node (the server lands), outs [{ t, pan }] (each new ?), pan.
  trace(K, o, b) {
    const e = repeat(K, o.res), p = b.pan || 0;
    (b.reads || []).forEach((t, i) => glass(K, o.read, t, i * 2, { pan: p * 0.6, g: 1.1 }));
    if (b.node != null) { tpip(K, e, b.node, TA[0], { pan: p, dur: 0.22 }); tpip(K, e, b.node + 0.04, TA[2], { pan: p, g: 0.6, dur: 0.2 }); }
    (b.outs || []).forEach((L, i) => tpip(K, e, L.t, TA[3 + (i % 2)], { g: 0.45, pan: L.pan, dur: 0.1 }));
  },
  // Half cleared, the map drawn. pull [t0, t1] (the view easing out), reads [t], lands [{ t, pan }], settle.
  drawn(K, o, b) {
    if (b.pull) rise(K, o.lead, b.pull[0], b.pull[1]);
    (b.reads || []).forEach((t, i) => glass(K, o.read, t, i));
    const e = repeat(K, o.res);
    ripple(b.lands || []).forEach((L, i) => tpip(K, e, L.t, TA[1 + (i % 5)], { g: 0.75 * L.k, pan: L.pan }));
    if (b.settle != null) { const c = repeat(K, o.close); tpip(K, c, b.settle, TA[0], { g: 0.8, dur: 0.28 }); tpip(K, c, b.settle + 0.04, TA[1], { g: 0.6, dur: 0.28 }); }
  },
  // Mapped. reads [t] (the listing printing), ticks [{ t, i, pan }] (each room stamped), stamp (MAPPED lands).
  mapped(K, o, b, X) {
    (b.reads || []).forEach((t, i) => glass(K, o.read, t, i * 0.5, { g: 0.7 }));
    const e = repeat(K, o.res);
    for (const k of b.ticks || []) tpip(K, e, k.t, PENT[Math.min(PENT.length - 1, k.i)], { g: 0.4, pan: k.pan || 0, dur: 0.08 });
    if (b.stamp != null) { const c = repeat(K, o.close); tpip(K, c, b.stamp, TA[0], { dur: 0.35 }); [TA[2], TA[3], TA[4]].forEach((f, i) => X.fmBell(c, b.stamp + 0.02 + i * 0.03, f, { peak: 0.03, d: 0.8, ratio: 2, i0: 1.2, i1: 0.1 })); }
  },
};
// Each phase's trim (dB), from the prototype's offline check; the whole at its measured level under the Bash.
const TONE_TRIM = {
  entry: { lead: 3.8, read: 6.5, res: 6.1, close: 0.2 },
  trace: { read: 12.8, res: 4.4 },
  drawn: { lead: 3.9, read: 11.1, res: 5.5, close: -0.6 },
  mapped: { read: 6.7, res: 5.9, close: 3.7 },
};
export const TONE_LEVEL = { entry: 1.4, trace: 0, drawn: -0.4, mapped: 2.3 }; // dB: each moment at its measured level under the Bash, through the game's chain
const phases = (K, o, trim) => Object.fromEntries(['lead', 'read', 'res', 'close'].map((k) => [k, K.g(db(trim[k]), o.dry)]));
const tone = (name) => (P, t, beats = {}) => P.take((K, o, _t, b, ctx) => TONE[name](K, phases(K, o, TONE_TRIM[name]), shiftBeats(b, t), V(K, ctx)), t, beats, { room: 0.1, hall: 0.07, level: TONE_LEVEL[name] });

// ---------- the hidden room: F Rewind ----------
// Relay's body (a print head's tick as `.master/` is typed, three faint relay tries in the pause, a key's soft bottom
// as the dot falls, the Latch as the chip comes up) and the bell played backwards into the dot falling away, then
// forwards as the chip comes up; one dark repeat of it from a far room. reads [t], lock [t0, t1], drop, land, pan.
const FAR_ROOM = { seconds: 1.5, decay: 0.38, dark: 0.86, pre: 0.035, early: [[70, 0.1]], wet: 0.9 };
function rTick(K, d, t, { g = 1, pan = 0, i = 0 } = {}) {
  const p = panned(K, d, pan);
  K.S(p, t, 'tick!', { gain: 0.12 * g, rate: 0.7 + 0.06 * (i % 3), hp: 400, lp: 4500, jitter: 0.03 });
  K.S(p, t + 0.002, 'key!', { gain: 0.16 * g, rate: 0.6, lp: 1200, dur: 0.045, fade: 0.003, jitter: 0.03 });
}
function rLatch(K, d, t, { g = 1, pan = 0, rate = 1.05, low = 1 } = {}) {
  const p = panned(K, d, pan);
  K.S(p, t, 'relay', { gain: 0.22 * g, rate, lp: 3200, jitter: 0.02 });
  K.sub(p, t + 0.003, { f0: 92 * low, f1: 46 * low, glide: 0.07, d: 0.12, peak: 0.13 * g });
}
function rewind(K, o, b, X) {
  const p = b.pan || 0, side = Math.sign(p || 1), tries = b.lock ? [0, 1, 2].map((i) => b.lock[0] + ((b.lock[1] - b.lock[0]) * (i + 0.5)) / 3) : [];
  (b.reads || []).forEach((t, i) => rTick(K, o.read, t, { i, pan: p * 0.5 }));
  tries.forEach((t, i) => K.S(panned(K, o.read, p * 0.5), t, 'relay', { gain: 0.05 + 0.02 * i, rate: 1.3 + 0.08 * i, lp: 2600 })); // the lock tried
  if (b.drop != null) {
    K.S(panned(K, o.res, p), b.drop, 'key!', { gain: 0.16, rate: 0.55, lp: 1500, dur: 0.05, fade: 0.004 }); // the dot falls away
    K.S(panned(K, o.far, -0.25 * side), 0, 'bell', { reverse: true, end: b.drop, dur: 0.34, gain: 0.3, rate: 1.16, lp: 3200, hp: 250, jitter: 0 }); // the bell backwards into it
  }
  if (b.land == null) return;
  rLatch(K, o.close, b.land, { pan: p, g: 1.1 });
  const bell = (d, t, o2 = {}) => X.bell(d, t, TA[5], { peak: 0.035, d: 0.55, bright: 0.6, strike: 0.15, ...o2 });
  bell(panned(K, o.close, p), b.land + 0.03);
  bell(panned(K, o.far, -0.5 * side), b.land + 0.33, { peak: 0.03, d: 0.6, bright: 0.3, strike: 0 }); // one dark repeat, far off
}
const REWIND_TRIM = { read: 6.3, res: 6.7, close: 10.2, far: 5 }, REWIND_LEVEL = -0.6;
function hiddenRoom(P, t, beats = {}) {
  const far = P.space('far', FAR_ROOM);
  P.take((K, o, _t, b, ctx) => {
    const ph = phases(K, o, REWIND_TRIM), f = K.g(db(REWIND_TRIM.far));
    f.connect(K.g(0.3, o.dry)); f.connect(far); ph.far = f;
    rewind(K, ph, shiftBeats(b, t), V(K, ctx));
  }, t, beats, { room: 0.08, hall: 0.03, level: REWIND_LEVEL });
}

// ---------- the world read into space (r4-world) and the floor arriving (firsts) ----------
// A line printing: a soft synthesized tick; a name decoding: fainter ticks; a node landing: glass, a small bell, a knock.
const wRead = (K, d, t, i = 0, k = 1) => { K.hiss(d, t, { type: 'bandpass', f0: 3000 + 200 * (i % 3), q: 2.2, a: 0.001, d: 0.018, peak: 0.09 * k }); K.tone(d, t, { f0: 2400 + 120 * (i % 3), a: 0.001, d: 0.025, peak: 0.018 * k }); };
const wDecode = (K, d, t0, t1, k = 1) => { const n = 6; for (let i = 0; i < n; i++) K.hiss(d, t0 + ((t1 - t0) * i) / n, { type: 'bandpass', f0: 4200 + 300 * (i % 3), q: 2.5, a: 0.001, d: 0.012, peak: 0.035 * k }); };
const sonar = (K, d, t, m, k) => { const f = N(m); K.modes(d, t, [[f, 1, 0.45], [f * 2.01, 0.16, 0.2]], { peak: 0.06 * k, a: 0.003 }); K.tone(d, t, { type: 'triangle', f0: f / 2, a: 0.006, d: 0.25, peak: 0.02 * k }); };
export const WORLD_BEATS = {
  ping: { out: 0, back: 0.3, reads: [0.45, 0.53], decode: [0.53, 0.8] },
  ring: { back: 0.42, reads: [0.5] },
  unseal: { reads: [0.2, 0.32], decode: [0.32, 0.7], open: 0.85 },
  label: { at: 0.15 },
};
const WORLD = {
  // A relay's ping: a small sonar out, its answer a fourth lower, then the family's line printing.
  ping(K, o, t, b) { sonar(K, o.dry, t + b.out, 84, 1); sonar(K, o.room, t + b.back, 79, 0.7); b.reads.forEach((x, i) => wRead(K, o.dry, t + x, i, 0.8)); wDecode(K, o.dry, t + b.decode[0], t + b.decode[1], 0.8); },
  // A count on the Map tab: the ping as a ring, a soft knock as it lands.
  ring(K, o, t, b) { K.flight(o.dry, t, t + b.back, { f0: 1800, f1: 3200, q: 2.5, peak: 0.03, color: 'pink' }); sonar(K, o.room, t + b.back, 79, 0.8); K.tone(o.dry, t + b.back, { f0: 900, f1: 620, glide: 0.02, a: 0.001, d: 0.04, peak: 0.05 }); b.reads.forEach((x, i) => wRead(K, o.dry, t + x, i, 0.7)); },
  // /core resolving: the reads, then a dark release (a plate let down, a short weight), no clicks (the Dial's).
  unseal(K, o, t, b) {
    b.reads.forEach((x, i) => wRead(K, o.dry, t + x, i)); wDecode(K, o.dry, t + b.decode[0], t + b.decode[1]);
    const u = t + b.open;
    K.S(o.room, 0, 'shimmer', { reverse: true, end: u, dur: 0.35, gain: 0.12, rate: 0.6, lp: 2200 });
    K.S(o.dry, u, 'plate-l', { gain: 0.36, rate: 0.42, lp: 1300, dur: 0.6, fade: 0.25 });
    K.boom(K.g(1, o.dry), u, { f0: 76, f1: 32, glide: 0.16, d: 0.4, peak: 0.34, body: 0.3 });
    K.tone(o.room, u + 0.02, { type: 'triangle', f0: N(38), a: 0.04, d: 0.9, peak: 0.05 });
  },
  // A hub's name settling: a long soft boom and a low fifth, a little air over it (the hub's own bed is already in).
  label(K, o, t, b) {
    const u = t + b.at;
    K.boom(K.g(1, o.dry), u, { f0: 70, f1: 30, glide: 0.3, d: 1.1, peak: 0.34, body: 0.3 });
    for (const [m, k] of [[43, 1], [50, 0.7], [55, 0.35]]) K.tone(o.room, u + 0.06, { type: 'triangle', f0: N(m), a: 0.35, hold: 0.6, d: 1.6, peak: 0.06 * k, detune: m === 50 ? 4 : 0 });
    K.hiss(o.room, u + 0.1, { type: 'bandpass', f0: 5200, f1: 3800, q: 1.2, glide: 1.2, a: 0.5, d: 1.2, peak: 0.012, color: 'pink' });
  },
};
const WORLD_LEVEL = { ping: 2.9, ring: 5.9, unseal: -3.1, label: -6.1 };
const world = (name) => (P, t) => P.play(t, (K, o) => WORLD[name](K, o, t, WORLD_BEATS[name]), { gain: db(WORLD_LEVEL[name]), send: 0.14, more: 0.5, hall: 0.4, far: 0.4, ring: 4 });
// A floor reached for the first time (Label): the lift's line goes down and the floor answers on the Plumb's beat, a
// long boom and a low brass fifth pitched by its depth (floor 1 about B1, a step down each floor), glass on the light.
function arrive(P, t, { from = 1, to = 2 } = {}) {
  lift(P, t, { from, to });
  const n = to, at = t + depthOf(to, Math.max(1, Math.abs(to - from))).at;
  P.take((K, o, _t, _o, ctx) => {
    const fx = K.echo(o.dry, { time: 0.16 + 0.01 * n, fb: 0.5, wet: 0.45, lp: Math.max(900, 2400 - 170 * n) });
    fx.connect(K.echo(K.g(0.45, o.room), { time: (0.16 + 0.01 * n) * 2.6, fb: 0.45, wet: 1, lp: 1500 }));
    const root = N(35 - n);
    K.S(K.f('lowpass', Math.max(700, 2600 - 220 * n), 0.7, fx), at, 'metal-l', { gain: 0.35, rate: 0.5 - 0.02 * n, jitter: 0 }); // the floor ringing far down
    pad(ctx, K, o.dry, at, [root, root * 1.5, root * 2], { a: 0.35, hold: 1.4, r: 2.4, peak: 0.07, lp0: 200, lp1: 1300 - 60 * n, drive: 1.8 });
    K.S(o.room, at + 0.15, 'shimmer', { gain: 0.16, rate: 0.7 - 0.02 * n, lp: 3200, jitter: 0 });
    K.boom(o.dry, at, { f0: 92 - 3 * n, f1: 24, glide: (1.6 + 0.08 * n) * 0.35, d: 1.6 + 0.08 * n, peak: 0.85, body: 0.5 });
    K.S(o.dry, at, 'subdrop', { gain: 0.5, rate: 0.85, jitter: 0 });
    K.rumble(o.dry, at + 0.03, { f: 130, d: 1.4, peak: 0.22 });
  }, t, {}, { room: 0.3, hall: 1.1, level: -11 }, 9);
}

// ---------- the Reel's typing (jr-reel.mjs; *By the medium*, December 2026) ----------
// A journal types out in its writer's medium: Sabine on a typewriter, moth and Dace on keys, Margit's night desk on a
// dot-matrix printhead, everyone else a tick a word. Each voice: char(K, o, t, c, prev) a character landing, end(K, o, t)
// the paragraph whole. level: dB, each fitted to the same loudness (the audition's), then all a step under the prompt's keys.
const R = (lo, hi) => lo + Math.random() * (hi - lo);
export const TYPE = {
  typed: { level: -8.3, // C · Typewriter: slugs on the platen, the space bar lighter; the bell and the carriage's return
    char(K, o, t, c) {
      if (c === ' ') { K.S(o.dry, t, 'punch-m', { dur: 0.05, rate: 1.9, gain: 0.18, lp: 1200 }); return; }
      K.hiss(o.dry, t, { type: 'highpass', f0: 2500, d: 0.01, peak: 0.3 });
      K.S(o.dry, t, 'punch-m', { dur: 0.05, rate: R(2.2, 2.6), gain: R(0.35, 0.45), lp: 3200, jitter: 0 });
      K.S(o.dry, t + 0.004, 'tin', { dur: 0.03, rate: R(1.4, 1.7), gain: 0.07, hp: 1500, jitter: 0 });
    },
    end(K, o, t) {
      K.S(o.dry, t + 0.15, 'bell', { gain: 0.22, rate: 1.9, jitter: 0 });
      for (let i = 0; i < 9; i++) K.S(o.dry, t + 0.45 + i * 0.03, 'tin', { dur: 0.02, rate: 1.1 + i * 0.03, gain: 0.12, hp: 900, jitter: 0 });
      K.S(o.dry, t + 0.75, 'punch-m', { dur: 0.08, rate: 1.4, gain: 0.45, lp: 1500, jitter: 0 });
    } },
  notes: { level: -7.8, // A · Keys: the prompt's own keys, quiet, the space the wide key; Enter when it's whole
    char(K, o, t, c) { if (c === ' ') K.S(o.dry, t, 'key', { gain: 0.32, rate: 0.82, lp: 2500 }); else K.S(o.dry, t, 'key', { gain: R(0.3, 0.45), rate: R(0.95, 1.08), lp: 6000 }); },
    end(K, o, t) { K.S(o.dry, t + 0.15, 'key-enter', { gain: 0.5, lp: 4000 }); } },
  desk: { level: 12.3, // E · Printhead: a dot-matrix head's seven pins a character, its slide on a space; the paper feeding
    char(K, o, t, c) {
      if (c === ' ') { K.hiss(o.dry, t, { f0: 900, q: 1.5, d: 0.015, peak: 0.06, color: 'pink' }); return; }
      const bp = K.f('bandpass', R(1900, 2300), 4, o.dry);
      for (let p = 0; p < 7; p++) K.tone(bp, t + p * 0.0017, { type: 'square', f0: 2100, a: 0.0003, d: 0.0012, peak: R(0.1, 0.22) });
      K.hiss(o.dry, t, { f0: 600, q: 2, d: 0.012, peak: 0.05 });
    },
    end(K, o, t) { for (let i = 0; i < 12; i++) K.hiss(o.dry, t + 0.1 + i / 38, { f0: 700, q: 2, a: 0.004, d: 0.018, peak: 0.16, color: 'pink' }); } },
  plain: { level: 5, // D · Tick: one quiet tick a word; Ack's relay when it's whole
    char(K, o, t, c, prev) { if (c !== ' ' && (prev == null || prev === ' ')) K.S(o.dry, t, 'click', { gain: 0.35, rate: R(1.2, 1.35), hp: 800 }); },
    end(K, o, t) { K.S(o.dry, t + 0.15, 'relay', { gain: 0.45, rate: 1.1 }); } },
};

// ---------- every cue by name (sound.play(name, opts)) ----------
export const CUES = {
  ack: palette('ack'), news: palette('news'), pack: palette('pack'), opening: palette('opening'), bonus: palette('bonus'),
  mend: palette('mend'), fresh: palette('fresh'), earned: palette('earned'),
  'news-quiet': palette('news', -4), // News a step quieter, for what comes often (an offer)
  'opening-mid': palette('opening', -3), // Glint 3 dB down: a key back from its cooldown (the Charge)
  'nope-firm'(P, t) { P.voice('nope', t, {}, -5); }, // a press that can't act (keysfx.mjs)
  // Pack in the daemon's voice (a daemon caught): Slot's drawer without its grace notes, then the daemon's chirp.
  'pack-violet'(P, t) { const l = -4.9; P.take(slotBody, t, {}, { ...PALETTE.pack.space, level: l }); P.voice('daemon', t + 0.045, {}, l - 9); },
  // A drop by rarity (opts.rarity). t is its landing: the swell of a rare one starts before it.
  drop(P, t, { rarity = 'stock' } = {}) { const r = dropRarity(rarity), d = DROP[r]; P.take(SIGNAL[r], t + d.lead, {}, { level: d.level }); },
  // An achievement (opts.points): its stamp ACH_STAMP s from now.
  achievement(P, t, { points = 10 } = {}) { const g = achGrade(points); P.take(achSignal, t + ACH_STAMP, { g }, { level: ACH_LEVEL[g] }); },
  coins: coinsFull, 'coins-short': coinsShort, coin: coinOne, seat: seatCue, 'seat-unique': seatUniqueCue, 'set-click': setClickCue, melt: meltCue,
  pip(P, t) { P.take(pip, t, {}, { room: 0.06, hall: 0.05, level: 0 }); },
  'key-back'(P, t) { P.key(t, 'back'); },
  'hangup-far'(P, t) { P.voice('hangup', t, {}, -8, -0.5); },
  static(P, t, opts) { P.take(staticSnow, t, opts, { room: 0.06, hall: 0, level: -3.9 }); }, // opts.clear, opts.gone: NO CARRIER's beats (s)
  reboot(P, t) { P.take(rebootTrace, t, {}, { room: 0.1, hall: 0.15, level: -1 }); const m = PALETTE.mend; P.take(m.fn, t + RB.lit, {}, { ...m.space, level: m.space.level - 1 }); },
  'loss-card'(P, t, opts) { P.take(cardQuiet, t, opts, { room: 0.06, hall: 0, level: -1.8 }); },
  yours(P, t) { P.take(overToYou, t, {}, { room: 0.1, hall: 0.12, level: 3.8 }); },
  'crew-hit'(P, t, opts) { P.take(theirLine, t, opts, { room: 0.08, hall: 0.05, level: 2.9 }); },
  'cancel-round'(P, t) { P.take(cancelNumbers, t, {}, { room: 0.1, hall: 0.12, level: -5.3 }); },
  'chime-tell': chime('tell'), 'chime-low': chime('low'), 'chime-drop': chime('drop'), // Look back, C Chime
  'boss-toll'(P, t) { P.take(toll, t, {}, { room: 0.24, hall: 0.85, level: TOLL.level }, 7); },
  'boss-fall'(P, t) { P.take(resolve, t, {}, { room: 0.24, hall: 0.85, level: RESOLVE.level }, 8); },
  'sweep-lock'(P, t) { P.take(sweepLock, t, {}, { room: 0.06, hall: 0.05, level: -5 }); },
  'sweep-tick'(P, t) { P.take(sweepTick, t, {}, { room: 0.04, hall: 0, level: -5 }); },
  latch, lift, step, horizon, firstlight,
  // Text into space (worldfx.mjs, textspace.mjs): opts are each moment's beats (s from now).
  'ts-entry': tone('entry'), 'ts-trace': tone('trace'), 'ts-drawn': tone('drawn'), 'ts-mapped': tone('mapped'), 'ts-hidden': hiddenRoom,
  'ts-ping': world('ping'), 'ts-ring': world('ring'), 'ts-unseal': world('unseal'), 'hub-label': world('label'), arrive,
  // The tell's heartbeat (opts.phase: announce, turn, windup, land, off). The race returns a handle to cut it short.
  tell(P, t, opts = {}) { return TELL[opts.phase]?.(P, t, opts); },
  // The threat outside fights (opts.what: depart, arrive, step, wake, lost, pack, vault, tick, seal, radio; opts.dist, opts.left).
  threat(P, t, opts = {}) { return THREAT_OUT[opts.what]?.(P, t, opts); },
};
// How long each cue rings (s), for the buses' release; the rest ring under 8 s.
export const RING = { coins: 9, 'coins-short': 8, 'cancel-round': 10, arrive: 9 };
