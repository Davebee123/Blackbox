// The hubs' music (the designer's round 7 picks): each faction's hub its own piece in place of the home track, its bed
// under it. Synthesized live on the fight music's voices (fightmusic.mjs) and a few held voices of its own, each a step
// sequencer with its own random, so no two visits play the same.
//   Halcyon    Actuary: an F minor pattern on a cold FM piano that a model rewrites a note at a time; a deep sine bass,
//              a held pad. 72 bpm, 4/4.
//   GLASSJAW   Sealed bid: a muted ostinato in 5/4, B minor; a glass offer climbs a semitone a bar until it's sold. 84 bpm.
//   Kestrel    Rent roll: a procession in D minor, 3/4: a lament bass stepping down in low piano octaves, strings over it.
//   LANTERN    Every name: a slow toll in G minor, one low bell for each name read, in fours and nines; dark strings.
//   NULL CHOIR Next floor: an E minor techno party through the squat's wall, and now and then a door opens on it.
// Levels: matched to the home track through mixout.mjs (−32.7 LUFS integrated, −27.1 momentary max), each held back
// where its momentary max would pass that by more than 1 LU (Actuary sits 1.7 LU under). Nothing new is scheduled while
// the page is hidden, and a piece stops when you leave its hub.
import { tone, bell, noise, kick, out, mtof } from './fightmusic.mjs';

export const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const flt = (ctx, type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
const amp = (ctx, v) => { const g = ctx.createGain(); g.gain.value = v; return g; };

// The hubs' hall: 3.2 s of decaying noise like the fight themes', but seeded, so it's the same room every visit (a random
// one colours a held chord differently each time, by up to 2.5 dB). Built once a context.
const halls = new WeakMap();
function hallOf(ctx) {
  if (!halls.has(ctx)) {
    const len = Math.round(ctx.sampleRate * 3.2), ir = ctx.createBuffer(2, len, ctx.sampleRate), r = seeded(77);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (r() * 2 - 1) * (1 - i / len) ** 2.5; }
    halls.set(ctx, ir);
  }
  return halls.get(ctx);
}
// A clean bus: dry, the hall and a filtered delay; muff a lowpass after it all that a piece can move (a wall).
// carve: a peaking cut { f, gain } where the game's effects sit, for a piece that stays under them.
function hubBus(ctx, dest, { wet = 0.5, delay = 0.45, fb = 0.32, dlp = 2600, lp = 7000, hp = 40, send = 0, muff = 0, carve = null } = {}) {
  const fader = ctx.createGain(), dry = ctx.createGain(), pump = ctx.createGain(), rev = ctx.createGain(), del = ctx.createGain(), sum = ctx.createGain();
  const conv = ctx.createConvolver(); conv.buffer = hallOf(ctx);
  rev.connect(conv).connect(amp(ctx, wet)).connect(sum);
  const dl = ctx.createDelay(2), f = amp(ctx, fb), dl2 = flt(ctx, 'lowpass', dlp); dl.delayTime.value = delay;
  del.connect(dl).connect(dl2).connect(f).connect(dl); dl2.connect(sum); dl2.connect(amp(ctx, 0.5)).connect(rev);
  dry.connect(sum); pump.connect(sum); if (send) dry.connect(amp(ctx, send)).connect(rev);
  let n = sum.connect(flt(ctx, 'highpass', hp)).connect(flt(ctx, 'lowpass', lp));
  if (carve) { const c = flt(ctx, 'peaking', carve.f, 0.8); c.gain.value = carve.gain; n = n.connect(c); }
  let mf = null; if (muff) { mf = flt(ctx, 'lowpass', muff, 0.9); n = n.connect(mf); }
  n.connect(fader); fader.connect(dest);
  return { ctx, fader, dry, pump, rev, del, held: [], muff: mf };
}
const SC = { minor: [0, 2, 3, 5, 7, 8, 10] };
const deg = (sc, root, d) => root + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7];
const chordOf = (sc, root, d, n = 4) => Array.from({ length: n }, (_, k) => deg(sc, root, d + 2 * k));
const pick = (r, a) => a[Math.floor(r() * a.length)];
// A held voice: oscillators through one lowpass, a slow attack, held, a slow release (strings, a pad, a bass).
function swell(b, t, m, dur, { type = 'sawtooth', peak = 0.01, a = 1, r = 1.5, cut = 900, cutTo = 0, q = 0.7, det = [-7, 7], f = 0, name = '', ...send } = {}) { // name: what it plays, for reading
  const { ctx } = b, fr = f || mtof(m), fl = flt(ctx, 'lowpass', cut, q), g = ctx.createGain();
  const A = Math.min(a, dur * 0.6), R = Math.min(r, dur - A);
  if (cutTo) { fl.frequency.setValueAtTime(cut, t); fl.frequency.linearRampToValueAtTime(cutTo, t + A + (dur - A - R) * 0.6); }
  g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + A); g.gain.setValueAtTime(peak, t + dur - R); g.gain.linearRampToValueAtTime(0, t + dur);
  for (const d of det) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = fr; o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.05); }
  fl.connect(g); out(b, g, send);
}
const keys = (b, t, m, dur, o = {}) => bell(b, t, mtof(m), dur, { peak: 0.02, ratio: 1, index: 0.8, ...o }); // a soft FM piano
const glass = (b, t, m, dur, o = {}) => bell(b, t, mtof(m), dur, { peak: 0.012, ratio: 2.76, index: 1.4, ...o });
const toll = (b, t, m, dur, o = {}) => bell(b, t, mtof(m), dur, { peak: 0.03, ratio: 2.005, index: 3.2, ...o }); // a bell's hum and strike

// Each: name, bpm, spb (steps a beat), beats (a bar), gain (its level, matched), bus, line, why, init(S), step(b, i, t, s, S).
export const HUB_PIECES = {
  halcyon: {
    name: 'Actuary', bpm: 72, spb: 2, beats: 4, gain: 0.812, bus: { wet: 0.4, delay: 0.625, fb: 0.32, lp: 6500 },
    line: 'An F minor pattern on a cold FM piano that a model rewrites a note at a time; a deep sine bass, a held pad.',
    why: 'ACTUARY chooses which trades die: patient arithmetic, the same figure re-weighed every two bars, clean and without mercy.',
    init: (S) => { S.pat = [0, 2, 1, 3, 2, 0, 3, 1]; S.oct = [0, 0, 0, 0, 1, 0, 0, 0]; },
    step(b, i, t, s, S) {
      const k = i % 8, bar = Math.floor(i / 8), sc = SC.minor, root = 53; // F minor
      const d = [0, 5, 3, 6, 0, 2, 5, 4][Math.floor(bar / 2) % 8];
      if (k === 0 && bar % 2 === 0) { // the model reweighs: one or two notes of the figure move; the pad under it
        const n = S.rnd() < 0.4 ? 2 : 1;
        for (let j = 0; j < n; j++) { const x = Math.floor(S.rnd() * 8); S.pat[x] = Math.floor(S.rnd() * 5); S.oct[x] = S.rnd() < 0.15 ? 1 : 0; }
        S.rest = S.rnd() < 0.35 ? Math.floor(S.rnd() * 8) : -1;
        chordOf(sc, 41, d, 3).forEach((m, j) => swell(b, t + j * 0.05, m, s * 16 + 1.2, { peak: 0.0042, a: 2.5, r: 2.5, cut: 560, det: [-9, 9], name: 'pad', rev: 0.4 }));
      }
      const ch = [...chordOf(sc, root, d, 4), deg(sc, root, d + 8)]; // a ninth on top
      if (k !== S.rest) keys(b, t, ch[S.pat[k]] + 12 * S.oct[k], s * 3, { peak: k % 4 === 0 ? 0.022 : 0.016, index: 0.7, del: 0.18, rev: 0.25, pan: k % 2 ? 0.25 : -0.25 });
      if (k === 0) tone(b, t, mtof(deg(sc, root - 24, d)), s * 7.5, { peak: 0.07, a: 0.04, cut: 220 });
      if (k === 5 && S.rnd() < 0.3) tone(b, t, mtof(deg(sc, root - 24, d + 4)), s * 2.5, { peak: 0.05, a: 0.03, cut: 220 });
    },
  },
  glassjaw: {
    name: 'Sealed bid', bpm: 84, spb: 2, beats: 5, gain: 1.361, bus: { wet: 0.45, delay: 0.357, fb: 0.3, lp: 7000 },
    line: 'A muted ostinato in 5/4, B minor; a glass offer that climbs a semitone a bar until it is sold, then drops back.',
    why: 'A broker selling INIT’s reports to the highest bidder: the odd meter of a careful count, the price rising, a knock when it goes.',
    init: (S) => { S.bid = 0; S.left = 4; },
    step(b, i, t, s, S) {
      const k = i % 10, bar = Math.floor(i / 10), root = 35; // B1
      const CH = [[0, 3, 7, 14], [-4, 3, 8, 12], [5, 8, 12, 15], [-2, 5, 10, 14], [0, 3, 7, 10], [1, 5, 8, 13]];
      const c = Math.floor(bar / 2) % 6, ch = CH[c];
      if (k === 0) { S.ost = [0, -1, 12, -1, 0, 3, -1, 7, -1, -1].map((x) => (x < 0 ? (S.rnd() < 0.25 ? pick(S.rnd, [7, 10, 12]) : -1) : x)); if (S.rnd() < 0.3) S.ost[Math.floor(S.rnd() * 10)] = -1; }
      const o = S.ost[k]; if (o >= 0) tone(b, t, mtof(root + ch[0] + o), s * 1.4, { type: 'triangle', peak: k === 0 ? 0.075 : 0.05, a: 0.004, cut: 700, cutTo: 160, q: 2 });
      if (k === 0 && bar % 2 === 0) ch.forEach((m, j) => swell(b, t + j * 0.03, root + 24 + m, s * 20 + 0.8, { peak: 0.0045, a: 1.4, r: 1.2, cut: 600, det: [-8, 8], name: 'pad', rev: 0.4 }));
      if (k === 0) { // the offer: up a semitone a bar, until sold
        if (S.left <= 0) { S.bid = 0; S.left = 3 + Math.floor(S.rnd() * 5); }
        const m = 71 + S.bid; glass(b, t + s * 0.02, m, 2.6, { peak: 0.011, rev: 0.4, del: 0.3, pan: -0.2 });
        if (S.rnd() < 0.45) glass(b, t + s * 5, m + pick(S.rnd, [0, 7, -5]), 1.6, { peak: 0.006, rev: 0.4, del: 0.3, pan: 0.3 });
        S.bid++; S.left--;
        if (S.left === 0) { const at = t + s * 8; tone(b, at, 300, 0.08, { peak: 0.05, glideTo: 200, rev: 0.3 }); noise(b, at, 0.03, { peak: 0.03, type: 'bandpass', f: 1800, q: 1.2, rev: 0.2 }); glass(b, at + s, 71, 3.5, { peak: 0.008, rev: 0.6, del: 0.4 }); }
      }
      if (k === 4 || k === 9) noise(b, t, 0.03, { peak: 0.006, f: 8000, pan: k === 4 ? -0.3 : 0.3 });
    },
  },
  kestrel: {
    name: 'Rent roll', bpm: 63, spb: 2, beats: 3, gain: 1.102, bus: { wet: 0.5, delay: 0.476, fb: 0.25, lp: 6500, send: 0.25 },
    line: 'A procession in D minor, 3/4: a lament bass stepping down in low piano octaves, strings held over it, a figure that answers.',
    why: 'Kestrel is a landlord: measured, heavy and inevitable, the rent coming round as surely as the bass walks down.',
    init: (S) => { S.n = 0; },
    step(b, i, t, s, S) {
      const k = i % 6, bar = Math.floor(i / 6), sc = SC.minor, root = 50; // D minor
      const LINES = [[0, -1, -2, -3, -4, -5, -3, -3], [0, -1, -2, -3, -2, -5, -4, -3], [0, -2, -3, -4, -5, -3, -1, -3], [5, 4, 3, 2, 1, 0, -2, -3]];
      if (bar % 8 === 0 && k === 0) S.L = pick(S.rnd, LINES);
      const bd = S.L[bar % 8], bm = deg(sc, root - 24, bd);
      if (k === 0) { keys(b, t, bm, s * 8, { peak: 0.04, index: 1.3, rev: 0.3 }); keys(b, t + 0.01, bm + 12, s * 6, { peak: 0.022, index: 1.0, rev: 0.3 }); }
      const hd = [0, 5, 3, 4, 0, 2, 5, 4][bar % 8], ch = chordOf(sc, root - 12, bd >= -1 ? 0 : bd === -3 ? 4 : bd === -2 ? 5 : bd === -4 ? 3 : 5, 3);
      if (k === 0 && bar % 2 === 0) ch.forEach((m, j) => swell(b, t + j * 0.05, m + 12, s * 12 + 0.8, { peak: 0.0055, a: 1.4, r: 1.2, cut: 950, det: [-8, 0, 8], name: 'str', rev: 0.45 }));
      if (k === 0) S.fig = S.rnd() < 0.75 ? [[2, pick(S.rnd, [2, 3, 4])], [4, pick(S.rnd, [4, 5, 6, 7])]].concat(S.rnd() < 0.3 ? [[5, pick(S.rnd, [1, 3, 5])]] : []) : [[pick(S.rnd, [2, 3]), pick(S.rnd, [0, 2, 4, 7, 9])]];
      for (const [at, dd] of S.fig) if (at === k) keys(b, t, deg(sc, root, dd + (hd % 3)), s * 3, { peak: 0.012, index: 0.6, rev: 0.4, del: 0.2 });
      if (bar % 16 === 15 && k === 3) keys(b, t, deg(sc, root, 4) + 12, s * 6, { peak: 0.01, index: 0.5, rev: 0.6, del: 0.3 }); // the half close
    },
  },
  lantern: {
    name: 'Every name', bpm: 46, spb: 2, beats: 4, gain: 0.647, bus: { wet: 0.65, delay: 0.652, fb: 0.3, lp: 6000, send: 0.4 },
    line: 'A slow toll in G minor, one low bell for each name read, in counts of four and nine; dark strings held under it.',
    why: 'LANTERN is old Kessler staff reading out the dead accounts: a memorial, settled one name at a time, through the night.',
    init: (S) => { S.q = []; },
    step(b, i, t, s, S) {
      const k = i % 8, bar = Math.floor(i / 8), sc = SC.minor, root = 43; // G minor, G2
      if (k === 0 && bar % 4 === 0) { const c = [0, 5, 3, 4, 0, 2, 5, 6][Math.floor(bar / 4) % 8]; S.c = c;
        chordOf(sc, root, c, 3).forEach((m, j) => swell(b, t + j * 0.08, m + (j ? 0 : 0), s * 32 + 2, { peak: 0.0055, a: 3, r: 2.5, cut: 650, det: [-9, 0, 9], name: 'str', rev: 0.5 }));
        swell(b, t, deg(sc, root - 12, c), s * 32 + 2, { type: 'triangle', peak: 0.035, a: 2.5, r: 2.5, cut: 300, det: [0], name: 'bass' }); }
      if (!S.q.length && k === 0) { const n = pick(S.rnd, [4, 9, 9, 4, 3]); S.q = Array.from({ length: n }, () => pick(S.rnd, [0, 0, 4, 7, -5, 3, -2, 10])); S.wait = S.rnd() < 0.4 ? 1 : 0; }
      if (S.wait && k === 0) { S.wait--; if (S.far && S.far[0] > 0) S.far = null; return; }
      if (k === 0) S.far = S.rnd() < 0.55 ? [Math.floor(S.rnd() * 8), pick(S.rnd, [74, 77, 79, 81, 82, 86])] : null;
      if (S.far && S.far[0] === k) bell(b, t, mtof(S.far[1]), 3, { peak: 0.003, ratio: 1, index: 0.25, rev: 0.8, del: 0.35, pan: -0.5 });
      if (k % 4 === 0 && S.q.length) { const m = root + 7 + S.q.shift() + (S.c === 5 ? -2 : 0); toll(b, t, m, 6, { peak: 0.026, rev: 0.5, del: 0.15 }); if (!S.q.length) S.wait = 1; }
      if (k === 2 && bar % 8 === 6 && S.rnd() < 0.6) bell(b, t, mtof(pick(S.rnd, [79, 81, 86])), 4, { peak: 0.004, ratio: 1, index: 0.3, rev: 0.8, del: 0.4, pan: 0.5 }); // a beacon far off
    },
  },
  nullchoir: {
    name: 'Next floor', bpm: 124, spb: 4, beats: 4, gain: 0.577, bus: { wet: 0.4, delay: 0.363, fb: 0.3, lp: 9000, muff: 260 },
    line: 'An E minor techno party through the squat’s wall: a muffled kick and bass, and now and then a door opens on it for a few bars.',
    why: 'NULL CHOIR breaks corporate servers for fun: the hub is a squat with a party on the next floor that never quite stops.',
    init: (S) => { S.door = 0; S.next = 10; },
    step(b, i, t, s, S) {
      const k = i % 16, bar = Math.floor(i / 16), root = 40; // E
      if (k === 0) {
        S.open = S.door > 0 || S.shut > 0; if (S.shut > 0) S.shut--; // the hats come in with the door, and stay a bar after it shuts
        if (S.door > 0 && --S.door === 0) { b.muff?.frequency.setTargetAtTime(260, t, 0.25); S.next = 12 + Math.floor(S.rnd() * 24); S.shut = 1; }
        else if (S.door === 0 && --S.next <= 0) { S.door = 2 + Math.floor(S.rnd() * 3); b.muff?.frequency.setTargetAtTime(2400, t, 0.06); S.open = true; }
        if (bar % 4 !== 0 && S.rnd() < 0.6) { const x = Math.floor(S.rnd() * 8); S.riff = S.riff.slice(); S.riff[x] = S.riff[x] < 0 ? pick(S.rnd, [0, 7, 12]) : S.rnd() < 0.4 ? -1 : pick(S.rnd, [0, 3, 5, 7, 10, 12]); }
        S.oh = S.rnd() < 0.7 ? 2 + 4 * Math.floor(S.rnd() * 4) : -1; S.stab = S.rnd() < 0.6 ? pick(S.rnd, [3, 6, 10, 14, 7]) : -1;
        if (bar % 4 === 0) S.riff = pick(S.rnd, [[0, -1, 0, 12, -1, 0, 3, -1], [0, 0, -1, 10, 0, -1, 7, 0], [0, -1, 3, -1, 0, 5, -1, 3], [0, 12, 0, -1, 7, -1, 10, -1]]).map((x) => (x >= 0 && S.rnd() < 0.15 ? pick(S.rnd, [3, 5, 7, -2]) : x));
        S.drop = bar % 32 >= 28;
        if (S.drop) noise(b, t, s * 16, { peak: 0.01, type: 'bandpass', f: pick(S.rnd, [400, 600, 900]), sweepTo: 3000, q: 3, a: s * 14, rev: 0.3 }); // the room building back up
      }
      if (k % 4 === 0 && !(S.drop && k > 0)) kick(b, t, { peak: 0.12, f0: 110, f1: 45, dur: 0.3, drive: 3, duck: false });
      if (k % 2 === 1) { const x = S.riff[(k - 1) / 2]; if (x >= 0 && !S.drop) tone(b, t, mtof(root - 12 + x), s * 1.6, { type: 'sawtooth', peak: 0.03, a: 0.004, cut: 900, cutTo: 200, q: 3 }); }
      if (k === 4 || k === 12) noise(b, t, 0.12, { peak: 0.035, type: 'bandpass', f: 1600, q: 1, rev: 0.3 });
      if (k % 2 === 0 && S.open) noise(b, t, k === S.oh ? 0.2 : 0.04, { peak: 0.012, f: 7000 }); // shut, the wall (260 Hz) takes them ~57 dB down: not made
      if (k === S.stab) [0, 3, 7, 10].forEach((x) => tone(b, t, mtof(root + 12 + x + (bar % 8 >= 4 ? -2 : 0)), 0.25, { type: 'sawtooth', peak: 0.008, a: 0.003, cut: 1800, cutTo: 500, del: 0.4 }));
    },
  },
};

// Play a hub's piece into dest, fading in over fadeIn seconds. Returns { id, stop(fade) }, or null for a hub with none.
export const playHub = (ctx, dest, id, o) => playPiece(ctx, dest, HUB_PIECES[id], id, o);
// Any piece in HUB_PIECES' shape (a floor's too, floormusic.mjs).
export function playPiece(ctx, dest, H, id, { fadeIn = 3, seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
  if (!H) return null;
  const s = 60 / H.bpm / H.spb, bus = hubBus(ctx, dest, H.bus), g = bus.fader.gain, t0 = ctx.currentTime + 0.05;
  g.setValueAtTime(0, t0); g.linearRampToValueAtTime(H.gain, t0 + fadeIn);
  const S = { rnd: seeded(seed) }; H.init?.(S);
  let i = 0, next = t0, stopped = false;
  const tick = () => {
    if (typeof document !== 'undefined' && document.hidden) return; // nothing new while hidden
    if (next < ctx.currentTime) next = ctx.currentTime + 0.02;
    while (next < ctx.currentTime + 1) { H.step(bus, i++, next, s, S); next += s; }
  };
  const timer = setInterval(tick, 50);
  tick();
  return {
    id,
    stop(fade = 2.2) {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade);
      setTimeout(() => { clearInterval(timer); bus.fader.disconnect(); }, (fade + 0.3) * 1000);
    },
  };
}
