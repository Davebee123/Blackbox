// The soundtrack: music under the game and radio chatter drifting past, both behind Sound.
//
// MUSIC plays files from dist/music/ (CC0 tracks, see music/CREDITS.md). Each mood has a track:
// home (your server), run (tapped into someone else's), fight. A mood with no file of its own
// plays the home track, so one file covers the whole game; with none the game is just quiet.
// When two moods land on the same file it keeps playing through and only the level changes.
// A fight against a family with a theme (fightmusic.mjs) plays that instead: the track fades out
// as the theme fades in, and back when the fight is over. The theme builds with the fight's heat.
//
// RADIO is synthesized, so it needs no files and no licence: now and then a transmission breaks
// through the static on one side of the room. A squelch, a voice you can't quite make out (a
// buzzing vocal cord through shifting vowel formants, crushed into a 3 kHz radio band), a roger
// beep, a reply. It never says anything, on purpose. What the band carries is the world (the designer's pick, The
// world; RADIO_AT): LANTERN's numbers at home, the server's handshakes on a run, a rival crew's chatter and callsign
// while it races you (closer as it gains), a signal breaking up two rooms from the boss, a jamming burst at its door,
// nothing through the boss fight, and LANTERN counting again after it falls.
import { FIGHT_THEMES, playTheme, ERAS, eraChain, curve, lfo, amp } from './fightmusic.mjs';
import { HUB_PIECES, playHub, playPiece } from './hubmusic.mjs';
import { FLOOR_PIECES } from './floormusic.mjs';
import { outputOf } from './mixout.mjs';
import { samplerOf } from './sound.mjs';
import { STREET_OF, BEDS, BLOCK, MOVERS, FOG, fogHorn, windStart, windBlock, samplesFor } from './windowsound.mjs';

// Only the files that ship (dist/music): a fight plays the home track under its theme.
const HOME = ['music/home.ogg'];
export const MUSIC = {
  home: HOME,
  run: ['music/run.ogg', ...HOME],
  fight: HOME,
};
// A file's seam (createSoundtrack track): where the music starts past its silent head, and how long the crossfade over
// its quiet tail runs, in seconds.
export const SEAM = { 'music/home.ogg': { lead: 0.76, xf: 1.5 } };
export const MUSIC_VOLUME = { home: 0.32, run: 0.28, fight: 0.3 };
export const RADIO_EVERY = { home: [22, 55], run: [14, 38], fight: [40, 90] }; // seconds between transmissions
const FADE = 2.2;
export const THEME_FADE = 3; // seconds a fight theme takes to fade in, and out (one picked up mid-fight, or left without an end)
export const THEME_LEVEL = 0.4; // a fight theme's level: about 2 dB under the home track as it plays
// Carry (the designer's pick): the fight's boot takes the track down under the theme (its top closing to 600 Hz and
// half its level over 1.8 s, gone at 2.6 s); on the win the theme's last chord hangs and the track comes back under
// it 4 s on, from where it was when the fight began, its top opening from 700 Hz over 5 s.
export const CARRY_TRACK = { cut: 600, dip: 0.55, at: 1.8, gone: 2.6, back: 4, open: 700, fadeIn: 5 };
// The losing hit cuts the music (Cut): silence through NO CARRIER's static (nocarrier.mjs NC.done), then the track.
export const LOSS_HOLD = 2.85;
// A fight's theme: a floor boss's own, else the floor's own for the family (the Sprawl's, sprawlfight.mjs:
// `ransomware@1`; the run's floor where the fight's look is off), else the family's (fightmusic.mjs FIGHT_THEMES).
export function themeFor(w) {
  if (w.boss && FIGHT_THEMES[w.boss]) return w.boss;
  const f = w.floor || w.room, own = f && `${w.family}@${f}`;
  return own && FIGHT_THEMES[own] ? own : FIGHT_THEMES[w.family] ? w.family : null;
}

// ---------- the floor's room (the designer's pick, Room) ----------
// The run track played through the floor it's on: what the place does to sound. gain evens the loudness.
const flt = (ctx, type, f, q = 0.7, gain = 0) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = gain; return b; };
function echoTap(ctx, from, to, { time, fb, wet, lp }) { const d = ctx.createDelay(1.5), f = ctx.createGain(), l = flt(ctx, 'lowpass', lp, 0.5), w = ctx.createGain(); d.delayTime.value = time; f.gain.value = fb; w.gain.value = wet; from.connect(d).connect(l).connect(f).connect(d); l.connect(w).connect(to); }
export const ROOMS = {
  1: { name: 'The Sprawl', gain: 1, build: (ctx, i, o) => i.connect(o) }, // as it was
  2: { name: 'Backhaul', gain: 1.12, build(ctx, i, o) { // a duct's echo, the lows cut
    const hp = flt(ctx, 'highpass', 140), lp = flt(ctx, 'lowpass', 5200, 0.5); i.connect(hp).connect(lp).connect(o);
    echoTap(ctx, lp, o, { time: 0.37, fb: 0.38, wet: 0.32, lp: 900 }); } },
  3: { name: 'The Stacks', gain: 0.96, build(ctx, i, o) { // muffled between the racks, a short slap
    const lp = flt(ctx, 'lowpass', 2200, 0.5), lp2 = flt(ctx, 'lowpass', 3400, 0.5); i.connect(lp).connect(lp2).connect(o);
    echoTap(ctx, lp2, o, { time: 0.06, fb: 0.18, wet: 0.28, lp: 1800 }); } },
  4: { name: 'Coldline', gain: 0.95, build(ctx, i, o, hold) { eraChain(ctx, i, o, ERAS[4], hold); } }, // its fight theme's 2071 tape
  5: { name: 'Deep Core', gain: 0.42, build(ctx, i, o, hold) { // heat haze: driven, its top wavering
    const ls = flt(ctx, 'lowshelf', 90, 0.7, 4), pre = amp(ctx, 1.4), sh = ctx.createWaveShaper(), post = amp(ctx, 0.72), lp = flt(ctx, 'lowpass', 2200, 1.1);
    sh.curve = curve(2.2); i.connect(ls).connect(pre).connect(sh).connect(post).connect(lp).connect(o);
    lfo(ctx, lp.frequency, 0.09, 900, hold); } },
  6: { name: 'Kernel Space', gain: 1.56, build(ctx, i, o) { // thin and dry, a clinical top
    const hp = flt(ctx, 'highpass', 340, 0.6), pk = flt(ctx, 'peaking', 4200, 0.9, 3); i.connect(hp).connect(pk).connect(o); } },
  7: { name: 'The Sink', gain: 1.11, build(ctx, i, o) { // a cistern, under water
    const lp = flt(ctx, 'lowpass', 1500, 0.6), dry = amp(ctx, 0.75); i.connect(lp).connect(dry).connect(o);
    echoTap(ctx, lp, o, { time: 0.41, fb: 0.45, wet: 0.5, lp: 1300 }); echoTap(ctx, lp, o, { time: 0.67, fb: 0.3, wet: 0.28, lp: 1000 }); } },
  8: { name: 'Bedrock', gain: 0.87, build(ctx, i, o, hold) { eraChain(ctx, i, o, ERAS[8], hold); } }, // its fight theme's 6-bit 2041
};

// ---------- radio ----------
const VOWELS = [[730, 1090, 2440], [270, 2290, 3010], [530, 1840, 2480], [570, 840, 2410], [300, 870, 2240], [640, 1190, 2390], [490, 1350, 1690]];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const between = (lo, hi) => lo + Math.random() * (hi - lo);

function noiseBuffer(ctx, secs = 2) {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * secs), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function crushCurve(k = 6) {
  const n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(k * x) / Math.tanh(k); }
  return c;
}

// The radio's own chain: a narrow band, some crunch, panned to one side.
function band(ctx, dest, pan, { lo = 420, hi = 2900, crunch = 4 } = {}) {
  const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), sh = ctx.createWaveShaper(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  hp.type = 'highpass'; hp.frequency.value = lo; lp.type = 'lowpass'; lp.frequency.value = hi; lp.Q.value = 2;
  sh.curve = crushCurve(crunch); g.gain.value = 1;
  hp.connect(lp).connect(sh).connect(g);
  if (p) { p.pan.value = pan; g.connect(p).connect(dest); } else g.connect(dest);
  return { input: hp, nodes: [hp, lp, sh, g, p].filter(Boolean) };
}

function hiss(ctx, out, buf, t, dur, peak, f = 2600) {
  const s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 0.6;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  g.gain.setValueAtTime(peak, t + Math.max(0.02, dur - 0.04)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function beep(ctx, out, t, f, dur, peak = 0.08, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
  g.gain.setValueAtTime(peak, t + dur - 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}

// A voice: a buzz at speaking pitch, through three formant filters that jump vowel to vowel,
// gated into syllables and words. Returns when it ends.
function voice(ctx, out, t, { pitch = 120, secs = 2.4, peak = 0.5, drop = 0 } = {}) {
  const src = ctx.createOscillator(), vib = ctx.createOscillator(), vibg = ctx.createGain(), gate = ctx.createGain(), sum = ctx.createGain();
  src.type = 'sawtooth'; src.frequency.setValueAtTime(pitch, t);
  vib.frequency.value = between(4.5, 6.5); vibg.gain.value = pitch * 0.025;
  vib.connect(vibg).connect(src.frequency);
  const fs = [0, 1, 2].map((i) => { const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = [9, 12, 14][i]; const g = ctx.createGain(); g.gain.value = [1, 0.6, 0.35][i]; src.connect(f).connect(g).connect(sum); return f; });
  sum.connect(gate).connect(out);
  gate.gain.setValueAtTime(0.0001, t);
  let at = t;
  const end = t + secs;
  while (at < end - 0.1) {
    const syllables = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < syllables && at < end - 0.1; i++) {
      const len = between(0.08, 0.2), v = pick(VOWELS), lost = drop && Math.random() < drop; // a dropout: the signal breaks up
      fs.forEach((f, k) => f.frequency.setTargetAtTime(v[k] * between(0.92, 1.08), at, 0.015));
      src.frequency.setTargetAtTime(pitch * between(0.85, 1.25) * (drop ? 0.97 : 1), at, 0.04); // intonation
      gate.gain.setTargetAtTime(lost ? 0.0001 : peak * between(0.6, 1), at, 0.012);
      gate.gain.setTargetAtTime(peak * 0.08, at + len * 0.8, 0.02); // consonant dip
      at += len;
    }
    gate.gain.setTargetAtTime(0.0001, at, 0.02);
    at += between(0.06, 0.28); // between words
  }
  gate.gain.setTargetAtTime(0.0001, end, 0.03);
  src.start(t); vib.start(t); src.stop(end + 0.3); vib.stop(end + 0.3);
  return end;
}

const KINDS = ['exchange', 'exchange', 'exchange', 'call', 'numbers', 'modem'];
// One transmission, start to finish. `level` is the overall loudness.
export function transmission(ctx, dest, { level = 0.05, kind = pick(KINDS) } = {}) {
  const bus = ctx.createGain(); bus.gain.value = level; bus.connect(dest);
  const { input, nodes } = band(ctx, bus, (Math.random() < 0.5 ? -1 : 1) * between(0.35, 0.85));
  const buf = noiseBuffer(ctx);
  let t = ctx.currentTime + 0.05;
  const squelch = (d = between(0.08, 0.16)) => { hiss(ctx, input, buf, t, d, 0.5); t += d; };
  const bed = (d) => hiss(ctx, input, buf, t, d, 0.07, 1800);
  const roger = () => { beep(ctx, input, t, pick([1000, 1200, 1500]), 0.09, 0.25); t += 0.1; };
  const speak = (pitch) => { const secs = between(1.2, 3.2); bed(secs + 0.1); t = voice(ctx, input, t, { pitch, secs }) + 0.05; };
  if (kind === 'numbers') {
    squelch(0.12);
    const tone = pick([660, 880, 740]);
    const n = 4 + Math.floor(Math.random() * 5);
    bed(n * 0.55 + 0.4);
    for (let i = 0; i < n; i++) { beep(ctx, input, t, tone, 0.18, 0.2); if (Math.random() < 0.35) beep(ctx, input, t + 0.22, tone * 1.5, 0.12, 0.14); t += 0.55; }
    squelch(0.2);
  } else if (kind === 'modem') {
    squelch(0.08);
    const n = 10 + Math.floor(Math.random() * 14);
    for (let i = 0; i < n; i++) { beep(ctx, input, t, pick([1070, 1270, 2025, 2225]), 0.035, 0.16, 'square'); t += 0.036; }
    hiss(ctx, input, buf, t, 0.35, 0.3, 2200); t += 0.35;
  } else {
    const a = between(95, 150), b = Math.random() < 0.4 ? between(170, 230) : between(90, 140);
    squelch(); speak(a); if (Math.random() < 0.6) roger(); squelch(between(0.1, 0.22));
    if (kind === 'exchange') { t += between(0.6, 1.6); squelch(); speak(b); if (Math.random() < 0.5) roger(); squelch(between(0.1, 0.2)); }
  }
  const ms = (t - ctx.currentTime + 0.6) * 1000;
  setTimeout(() => { for (const n of nodes) n.disconnect(); bus.disconnect(); }, ms);
  return ms;
}

// A rival crew on the band: two voices trading short turns, their callsign beeped after each; near (0-1) brings them
// closer (a wider band, less crunch, nearer the middle).
const CREW = { pitches: [142, 104], call: [1500, 1180, 1500] };
export function crewChatter(ctx, dest, { level = 0.067, near = 0 } = {}) {
  const bus = ctx.createGain(); bus.gain.value = level; bus.connect(dest);
  const { input, nodes } = band(ctx, bus, 0.75 - 0.45 * near, { lo: 380 - 120 * near, hi: 3000 + 900 * near, crunch: 4 - 1.5 * near });
  const buf = noiseBuffer(ctx);
  let t = ctx.currentTime + 0.05;
  hiss(ctx, input, buf, t, 0.1, 0.5); t += 0.1;
  const turns = 3 + Math.floor(Math.random() * 2);
  for (let n = 0; n < turns; n++) {
    const secs = between(0.4, 0.95); hiss(ctx, input, buf, t, secs + 0.1, 0.06, 1800);
    t = voice(ctx, input, t, { pitch: CREW.pitches[n % 2] * between(0.97, 1.03), secs, peak: 0.55 }) + 0.03;
    CREW.call.forEach((f, j) => beep(ctx, input, t + j * 0.045, f, 0.04, 0.2, 'square')); t += 0.15;
    hiss(ctx, input, buf, t, 0.06, 0.35); t += between(0.08, 0.25);
  }
  return done(ctx, t, nodes, bus);
}
// Two rooms from the boss: a voice breaking up, its syllables dropping out.
export function brokenUp(ctx, dest, { level = 0.02 } = {}) {
  const bus = ctx.createGain(); bus.gain.value = level; bus.connect(dest);
  const { input, nodes } = band(ctx, bus, (Math.random() < 0.5 ? -1 : 1) * 0.6, { lo: 600, hi: 2200, crunch: 9 });
  const buf = noiseBuffer(ctx);
  let t = ctx.currentTime + 0.05;
  hiss(ctx, input, buf, t, 0.2, 0.55); t += 0.2;
  const secs = between(1.2, 2.2); hiss(ctx, input, buf, t, secs + 0.3, 0.16, 1500);
  t = voice(ctx, input, t, { pitch: between(95, 140), secs, peak: 0.5, drop: 0.45 });
  hiss(ctx, input, buf, t, 0.35, 0.5, 1200);
  return done(ctx, t + 0.35, nodes, bus);
}
// At the boss's door: the band jammed, a warble sweeping down, then nothing.
export function jam(ctx, dest, { level = 0.018 } = {}) {
  const bus = ctx.createGain(); bus.gain.value = level; bus.connect(dest);
  const { input, nodes } = band(ctx, bus, 0, { lo: 300, hi: 3500, crunch: 6 });
  const t = ctx.currentTime + 0.05, o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(260, t + 1.3); lfo.frequency.value = 23; lg.gain.value = 180; lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.03); g.gain.setValueAtTime(0.3, t + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
  o.connect(g).connect(input); o.start(t); lfo.start(t); o.stop(t + 1.4); lfo.stop(t + 1.4);
  hiss(ctx, input, noiseBuffer(ctx), t, 1.35, 0.4, 2200);
  return done(ctx, t + 1.4, nodes, bus);
}
const done = (ctx, end, nodes, bus) => { const ms = (end - ctx.currentTime + 0.6) * 1000; setTimeout(() => { for (const n of nodes) n.disconnect(); bus.disconnect(); }, ms); return ms; };

// Where the band is, from where you are (places.mjs radioPlace): its first transmission (s after you arrive), the gap
// to the next, what it carries (kind weights) and how loud. The boss's door plays its jam once; the boss fight none.
export const RADIO_AT = {
  home: { first: [10, 20], every: RADIO_EVERY.home, kinds: { numbers: 2, exchange: 2, call: 1 }, level: 0.05 },
  run: { first: [8, 8], every: RADIO_EVERY.run, kinds: { modem: 2, exchange: 2, call: 1 }, level: 0.05 },
  fight: { first: RADIO_EVERY.fight, every: RADIO_EVERY.fight, kinds: { exchange: 3, call: 1, numbers: 1, modem: 1 }, level: 0.035 },
  rival: { first: [3, 3], every: [7, 15], closer: 0.4, kinds: { crew: 1 }, level: 0.067 }, // closer: the gaps shrink as they gain
  near: { first: [6, 6], every: [24, 40], kinds: { broken: 1 }, level: 0.02 },
  door: { first: [2, 2], every: null, kinds: { jam: 1 }, level: 0.018 },
  boss: null,
  after: { first: [6, 6], every: RADIO_EVERY.run, kinds: { numbers: 1 }, then: 'run', level: 0.05 }, // LANTERN, after the boss falls
};
const weighted = (w) => { let x = Math.random() * Object.values(w).reduce((a, b) => a + b, 0); for (const [k, v] of Object.entries(w)) if ((x -= v) < 0) return k; return Object.keys(w)[0]; };
export function playRadio(ctx, dest, kind, { level = 0.05, near = 0 } = {}) {
  if (kind === 'crew') return crewChatter(ctx, dest, { level: level + 0.023 * near, near });
  if (kind === 'broken') return brokenUp(ctx, dest, { level });
  if (kind === 'jam') return jam(ctx, dest, { level });
  return transmission(ctx, dest, { level, kind });
}

// ---------- Halcyon's first transmission (the designer's pick, Carrier) ----------
// Under the pager a line opens, a data warble climbs with the decode bar and stutters where it stalls, and the lock
// lands as Halcyon's logo (B E F# B) on an electric piano over a low swell; the line stays low under the letter.
// t0 is the pager; HALCYON.decrypted the lock (intro.mjs transmission: the bar fills over 0.9 s, decrypted 0.7 s on).
export const HALCYON = { decrypted: 1.6, logo: [71, 76, 78, 83] };
const barAt = (x) => { const k = Math.min(1, Math.max(0, x / 1.5)); return k < 0.4 ? 0.34 * (k / 0.4) : k < 0.55 ? 0.34 + 0.04 * ((k - 0.4) / 0.15) : 0.38 + 0.62 * ((k - 0.55) / 0.45); }; // style.css rx-bar's fill
let hallIr = null;
const hallOf = (ctx) => { if (hallIr && hallIr.sampleRate === ctx.sampleRate) return hallIr; const len = Math.floor(ctx.sampleRate * 3.4), b = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { lp += 0.45 * ((Math.random() * 2 - 1) - lp); d[i] = lp * (1 - i / len) ** 2.6; } } return (hallIr = b); };
export function halcyonCarrier(ctx, dest, t0 = ctx.currentTime + 0.02) {
  const mtof = (m) => 440 * 2 ** ((m - 69) / 12), nodes = [];
  const mk = (n) => (nodes.push(n), n), flt = (type, f, q = 0.7) => { const b = mk(ctx.createBiquadFilter()); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const osc = (out, t, f, dur, { type = 'sine', peak = 0.1, a = 0.01 } = {}) => { const o = ctx.createOscillator(), g = mk(ctx.createGain()); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05); };
  // the sound bar's deep echo: dry, a hall and a long low echo
  const bus = mk(ctx.createGain()), conv = mk(ctx.createConvolver()), wet = mk(ctx.createGain()), d = mk(ctx.createDelay(1)), fb = mk(ctx.createGain()), lp = flt('lowpass', 1800);
  conv.buffer = hallOf(ctx); wet.gain.value = 0.5; d.delayTime.value = 0.36; fb.gain.value = 0.38;
  bus.connect(dest); bus.connect(conv).connect(wet).connect(dest); bus.connect(d).connect(lp).connect(fb).connect(d); lp.connect(wet);
  const D = t0 + HALCYON.decrypted;
  // the line opens: a low warm pair and a soft band of noise, settling low under the letter
  const line = mk(ctx.createGain()); line.gain.setValueAtTime(0.0001, t0); line.gain.exponentialRampToValueAtTime(0.7, t0 + 0.35); line.gain.setValueAtTime(0.7, D); line.gain.exponentialRampToValueAtTime(0.16, D + 1.2); line.gain.setValueAtTime(0.16, t0 + 7); line.gain.exponentialRampToValueAtTime(0.0001, t0 + 10.5); line.connect(bus);
  [55, 82.4].forEach((f, j) => osc(line, t0, f, 10.6, { peak: j ? 0.05 : 0.09, a: 0.3 }));
  { const s = ctx.createBufferSource(), bp = flt('bandpass', 900, 0.6), g = mk(ctx.createGain()); s.buffer = noiseBuffer(ctx, 11); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.012, t0 + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 10.6); s.connect(bp).connect(g).connect(line); s.start(t0); s.stop(t0 + 10.65); }
  // the decode: a data warble whose pitch follows the bar, stuttering in its stall
  const w = ctx.createOscillator(), wg = mk(ctx.createGain()), wf = flt('bandpass', 1200, 3), lfo = ctx.createOscillator(), lg = mk(ctx.createGain());
  w.type = 'square'; lfo.type = 'square'; lfo.frequency.value = 31; lg.gain.value = 140; lfo.connect(lg).connect(w.frequency);
  for (let x = 0; x <= 1.5; x += 0.05) { const b = barAt(x); w.frequency.setValueAtTime(380 + 1500 * b, t0 + 0.1 + x); wf.frequency.setValueAtTime(700 + 2600 * b, t0 + 0.1 + x); }
  wg.gain.setValueAtTime(0.0001, t0 + 0.1); wg.gain.exponentialRampToValueAtTime(0.032, t0 + 0.2);
  for (let x = 0.6; x < 0.83; x += 0.06) { wg.gain.setValueAtTime(0.005, t0 + 0.1 + x); wg.gain.setValueAtTime(0.032, t0 + 0.13 + x); } // the stall
  wg.gain.setValueAtTime(0.032, t0 + 1.5); wg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.62);
  w.connect(wf).connect(wg).connect(bus); w.start(t0 + 0.1); lfo.start(t0 + 0.1); w.stop(t0 + 1.7); lfo.stop(t0 + 1.7);
  // the lock: the logo on an electric piano (FM, ratio 1) over a low swell
  HALCYON.logo.forEach((m, j) => {
    const t = D + j * 0.16, dur = j === 3 ? 2.8 : 1.4, f = mtof(m), c = ctx.createOscillator(), md = ctx.createOscillator(), mg = mk(ctx.createGain()), g = mk(ctx.createGain());
    c.frequency.value = f; md.frequency.value = f; mg.gain.setValueAtTime(f * 1.2, t); mg.gain.exponentialRampToValueAtTime(1, t + dur); md.connect(mg).connect(c.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    c.connect(g).connect(bus); c.start(t); md.start(t); c.stop(t + dur + 0.05); md.stop(t + dur + 0.05);
  });
  osc(bus, D, 41.2, 3, { peak: 0.16, a: 0.04 }); osc(bus, D, 61.7, 2.4, { peak: 0.05, a: 0.06 });
  setTimeout(() => { for (const n of nodes) n.disconnect(); }, (t0 - ctx.currentTime + 15) * 1000);
}

// ---------- the player ----------
// The music's level while Tune is open (about -10 dB), under the station.
export const TUNE_DUCK = 0.3;
export function createSoundtrack(getCtx) {
  let want = { on: false, music: true, radio: true, mood: 'home', family: null, boss: null, heat: 0, duck: false, low: false, room: null, floorAt: null, radioAt: null, near: 0, hub: null, entrance: false };
  let ctx = null, out = null, mus = null, playing = null, theme = null, radioTimer = null;
  let piece = null; // a hub's own piece (hubmusic.mjs), while its hub shows
  let over = null, overTimer = null, fightAt = -1; // over: a fight's end ({ kind, until }) the music is holding for; fightAt: when the boot began
  const vol = { music: 0.8, ambience: 0.8, radio: 0.8 }; // sliders; 0.8 is the level it was mixed at
  let rad = null; // the radio's bus: the chatter and LANTERN's broadcasts, on the Radio slider
  // While Tune is open (want.duck) the music sits TUNE_DUCK under and the chatter holds (radio()).
  const applyVol = () => {
    if (out) out.gain.value = vol.ambience / 0.8;
    if (rad) rad.gain.value = vol.radio / 0.8;
    if (mus) { const v = (vol.music / 0.8) * (want.duck ? TUNE_DUCK : 1); if (ctx) mus.gain.setTargetAtTime(v, ctx.currentTime, 0.15); else mus.gain.value = v; }
  };
  const missing = new Set();

  // Which files exist, checked once up front so a mood can fall back without a false start.
  let probed = null, known = false;
  const probe = () => (probed ||= Promise.all([...new Set(Object.values(MUSIC).flat())].map((f) =>
    fetch(f, { method: 'HEAD' }).then((r) => { if (!r.ok) missing.add(f); }).catch(() => missing.add(f)))).then(() => { known = true; }));
  const fileFor = (mood) => (MUSIC[mood] || []).find((f) => !missing.has(f)) || null;
  function setup() {
    ctx = getCtx();
    if (!ctx) return false;
    // Two buses: music, and everything else here (radio, rain, thunder, the street).
    if (!out) { out = ctx.createGain(); out.connect(outputOf(ctx)); mus = ctx.createGain(); mus.connect(outputOf(ctx)); rad = ctx.createGain(); rad.connect(outputOf(ctx)); applyVol(); }
    return true;
  }
  // A track: one file, kept once it has played, so a mood that comes back resumes it where it left off. A file in
  // SEAM loops on two elements crossfading over its edges (home.ogg's silent head and quiet tail), streamed, never
  // decoded whole; any other loops on its own.
  const tracks = new Map();
  function track(file) {
    if (tracks.has(file)) return tracks.get(file);
    const seam = SEAM[file], bus = ctx.createGain(), lp = ctx.createBiquadFilter(), room = ctx.createGain(), t = { file, bus, lp, room, els: [], gains: [], cur: 0, crossing: false, mood: null, token: 0, place: null, held: [], mark: null }; // place: the floor whose room it plays through
    lp.type = 'lowpass'; lp.frequency.value = 20000; lp.Q.value = 0.5;
    bus.gain.value = 0; bus.connect(lp).connect(room); room.connect(mus);
    for (let i = 0; i < (seam ? 2 : 1); i++) {
      const el = new Audio(), g = ctx.createGain();
      el.loop = !seam; el.preload = 'auto'; el.crossOrigin = 'anonymous';
      try { ctx.createMediaElementSource(el).connect(g); } catch { return null; }
      g.gain.value = i === 0 ? 1 : 0; g.connect(bus);
      el.addEventListener('error', () => { if (missing.has(file)) return; missing.add(file); tracks.delete(file); if (playing === t) { playing = null; music(); } });
      if (seam) el.addEventListener('timeupdate', () => { if (i === t.cur && !t.crossing && el.duration && el.currentTime >= el.duration - seam.xf) cross(t); });
      if (seam) el.addEventListener('ended', () => { if (t.crossing && i !== t.cur) { t.crossing = false; el.currentTime = seam.lead; } else if (i === t.cur) { el.currentTime = seam.lead; el.play().catch(() => {}); } }); // the seam done; or a tail that slipped past it (a throttled tab)
      el.src = file;
      t.els.push(el); t.gains.push(g);
    }
    tracks.set(file, t);
    return t;
  }
  // The seam: the other element starts past the silent head as this one's tail fades.
  function cross(t) {
    const seam = SEAM[t.file], a = t.cur, b = 1 - a, A = t.els[a], B = t.els[b], now = ctx.currentTime, left = Math.max(0.05, A.duration - A.currentTime);
    t.crossing = true;
    B.currentTime = seam.lead;
    B.play().catch(() => {});
    t.gains[a].gain.cancelScheduledValues(now); t.gains[a].gain.setValueAtTime(1, now); t.gains[a].gain.linearRampToValueAtTime(0, now + left);
    t.gains[b].gain.cancelScheduledValues(now); t.gains[b].gain.setValueAtTime(0, now); t.gains[b].gain.linearRampToValueAtTime(1, now + seam.xf);
    t.cur = b;
  }
  // The floor's room on a track (ROOMS): rebuilt when the floor changes, its LFOs and hiss stopped while the track waits.
  function roomOf(t, floor) {
    const f = ROOMS[floor] ? floor : null;
    if (t.place === f) return;
    t.lp.disconnect(); t.room.disconnect();
    t.room = ctx.createGain(); t.room.connect(mus);
    const R = ROOMS[f] || ROOMS[1], hold = (n) => { t.held.push(n); n.start(); return n; };
    R.build(ctx, t.lp, t.room, hold); t.room.gain.value = R.gain; t.place = f;
  }
  function pauseTrack(t) {
    if (t.crossing) { // mid-seam: settle on the new element
      const old = t.els[1 - t.cur]; old.pause(); old.currentTime = SEAM[t.file].lead; t.crossing = false;
      t.gains[1 - t.cur].gain.cancelScheduledValues(ctx.currentTime); t.gains[1 - t.cur].gain.value = 0;
      t.gains[t.cur].gain.cancelScheduledValues(ctx.currentTime); t.gains[t.cur].gain.value = 1;
    }
    for (const el of t.els) el.pause();
    if (t.held.length) { for (const n of t.held) { try { n.stop(); } catch {} } t.held = []; t.place = undefined; } // nothing runs while it waits: built again on resume
  }
  const resumeTrack = (t) => { if (t.place === undefined) roomOf(t, t.mood === 'run' ? want.room : null); return t.els[t.cur].play().catch(() => {}); };
  function fadeOut(t) {
    if (!t) return;
    const now = ctx.currentTime, g = t.bus.gain, token = ++t.token;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + FADE);
    setTimeout(() => { if (t.token === token && playing !== t) pauseTrack(t); }, FADE * 1000 + 100); // kept where it is, to resume
  }
  function fadeTo(t, mood, fade = FADE) {
    const now = ctx.currentTime, g = t.bus.gain;
    t.mood = mood; t.token++;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(MUSIC_VOLUME[mood] ?? 0.3, now + fade);
  }
  function start(mood, { carry = false } = {}) {
    const file = fileFor(mood), t = file && track(file);
    if (!t) return null;
    roomOf(t, mood === 'run' ? want.room : null);
    const now = ctx.currentTime, f = t.lp.frequency;
    f.cancelScheduledValues(now);
    if (carry) { // back under the hanging chord, from where it was when the fight began, its top opening
      if (t.mark != null) { t.els[t.cur].currentTime = t.mark; t.mark = null; }
      f.setValueAtTime(CARRY_TRACK.open, now); f.exponentialRampToValueAtTime(20000, now + CARRY_TRACK.fadeIn);
      fadeTo(t, mood, CARRY_TRACK.fadeIn);
    } else { f.setValueAtTime(20000, now); fadeTo(t, mood); }
    if (!(typeof document !== 'undefined' && document.hidden)) resumeTrack(t);
    return t;
  }
  // The boot takes the track down under the theme (Carry): its top closes and it dips, then it's gone.
  function carryOut(t) {
    if (!t) return;
    const now = ctx.currentTime, g = t.bus.gain, f = t.lp.frequency, C = CARRY_TRACK, token = ++t.token;
    t.mark = t.els[t.cur].currentTime;
    f.cancelScheduledValues(now); f.setValueAtTime(f.value, now); f.exponentialRampToValueAtTime(C.cut, now + C.at);
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(g.value * C.dip, now + C.at); g.linearRampToValueAtTime(0, now + C.gone);
    setTimeout(() => { if (t.token === token && playing !== t) pauseTrack(t); }, C.gone * 1000 + 100);
  }
  let lastMood = 'home'; // a fight with no theme of its own keeps the track that was playing (a run's, at home the home one)
  // A fight's theme: a floor boss's own, else its family's (fightmusic.mjs FIGHT_THEMES).
  const themeOf = themeFor;
  function music() {
    const should = want.on && want.music;
    if (!should) { fadeOut(playing); playing = null; theme?.stop(THEME_FADE); theme = null; piece?.stop(); piece = null; return; }
    // A hub's own piece in place of the track, its bed under it; it stops when you leave, and while the page is hidden.
    const hidden = typeof document !== 'undefined' && document.hidden;
    const hub = want.mood !== 'fight' && HUB_PIECES[want.hub] && !hidden ? want.hub : null;
    // A floor's own piece in place of the track (floormusic.mjs): on a run its floor's, at home the floor you're on; a
    // fight with no theme of its own keeps it.
    const away = want.mood === 'fight' && !themeOf(want) ? lastMood : want.mood, at = away === 'run' ? want.room : away === 'home' ? want.floorAt : null;
    const floor = !hub && !hidden && FLOOR_PIECES[at] ? `floor${at}` : null;
    if (piece && piece.id !== hub && piece.id !== floor) { piece.stop(); piece = null; }
    if (hub) { if (!piece) { fadeOut(playing); playing = null; piece = playHub(ctx, mus, hub); } return; }
    if (over?.pending) return; // the fight is won or lost, its beat still to come: the theme plays on until it lands
    // A fight with a theme of its own: the track makes way for it. Once the fight is won or lost the theme is done.
    const id = want.mood === 'fight' && !over ? themeOf(want) : null;
    if (theme && (theme.id !== id || theme.floor !== (want.floor || null))) { theme.stop(id && ctx.currentTime - fightAt < 0.5 ? 0.05 : THEME_FADE); theme = null; } // a floor's room and era are its own (known a moment into the boot: the first gives way at once)
    if (id) {
      if (!theme) {
        const carry = fightAt >= 0 && ctx.currentTime - fightAt < 0.5; // the boot is now: Carry; otherwise picked up mid-fight
        if (carry) carryOut(playing); else fadeOut(playing);
        playing = null;
        theme = playTheme(ctx, mus, id, { level: THEME_LEVEL, fadeIn: THEME_FADE, heat: want.heat, floor: want.floor || null, carry, entrance: carry && !!want.entrance });
      }
      theme?.setHeat(want.heat);
      theme?.low(want.low);
      return;
    }
    if (over && Date.now() < over.until) return; // the hanging chord, or the static: the track waits its turn
    const back = over?.kind === 'win';
    if (over && want.mood !== 'fight') over = null;
    if (want.mood !== 'fight') lastMood = want.mood;
    if (floor) { if (!piece) { fadeOut(playing); playing = null; piece = playPiece(ctx, mus, FLOOR_PIECES[at], floor, { fadeIn: back ? CARRY_TRACK.fadeIn : 3 }); } return; }
    if (!known) { probe().then(() => music()); return; }
    const mood = want.mood === 'fight' ? lastMood : want.mood;
    if (playing && playing.file === fileFor(mood)) {
      if (playing.mood !== mood) fadeTo(playing, mood); // same file, new mood: keep playing, just move the level
      roomOf(playing, mood === 'run' ? want.room : null);
      if (playing.els[playing.cur].paused && !(typeof document !== 'undefined' && document.hidden)) resumeTrack(playing);
      return;
    }
    fadeOut(playing);
    playing = start(mood, { carry: back });
  }
  // A fight won or lost (app.js): fightOver as the event lands (the screen may leave the fight before its beat), then
  // fightEnd on the beat: the theme hangs its chord (Carry) or cuts (Cut); the track waits, then comes back.
  function fightOver(kind) {
    if (over && !over.pending) return;
    over = { kind, pending: true };
    clearTimeout(overTimer); overTimer = setTimeout(() => fightEnd(kind), 3000); // a beat that never comes
  }
  function fightEnd(kind) {
    if (over && !over.pending) return;
    clearTimeout(overTimer); over = null;
    if (kind === 'win' && radioAt === 'boss') afterBoss = true; // LANTERN counts again once you're back on the run
    if (!want.on || !want.music || !ctx) { music(); return; }
    if (kind === 'loss' && piece) { piece.stop(0.06); piece = null; } // a floor's piece cuts like the track (Cut)
    if (theme) { if (kind === 'win') theme.win(); else theme.cut(); theme = null; }
    else if (kind === 'loss' && playing) { const g = playing.bus.gain, now = ctx.currentTime, t = playing; t.token++; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + 0.06); playing = null; setTimeout(() => { if (playing !== t) pauseTrack(t); }, 200); }
    else if (kind === 'win') { music(); return; } // a fight with no theme kept its track: nothing to carry
    const hold = kind === 'win' ? CARRY_TRACK.back : LOSS_HOLD;
    over = { kind, until: Date.now() + hold * 1000 };
    clearTimeout(overTimer); overTimer = setTimeout(() => music(), hold * 1000 + 20);
  }
  // The band follows where you are (RADIO_AT): a new place starts its own clock.
  let radioAt = null, afterBoss = false;
  function radio() {
    const should = want.on && want.radio && !want.duck;
    if (!should) { clearTimeout(radioTimer); radioTimer = null; radioAt = null; return; }
    if (want.radioAt && want.radioAt !== 'run' && want.radioAt !== 'boss') afterBoss = false;
    const at = afterBoss && want.radioAt === 'run' ? 'after' : want.radioAt || (want.mood === 'fight' ? 'fight' : want.mood);
    if (at === radioAt) return;
    clearTimeout(radioTimer); radioTimer = null; radioAt = at;
    const plan = at in RADIO_AT ? RADIO_AT[at] : RADIO_AT.home;
    if (!plan) return; // the boss fight: nothing on the band
    const next = (plan, [lo, hi], first = false) => {
      radioTimer = setTimeout(() => {
        radioTimer = null;
        if (!want.on || !want.radio) return;
        if (ctx?.state === 'running' && !(typeof document !== 'undefined' && document.hidden)) playRadio(ctx, rad, weighted(plan.kinds), { level: plan.level, near: want.near || 0 });
        if (plan.then) { afterBoss = false; radioAt = plan.then; plan = RADIO_AT[plan.then]; }
        if (plan.every) next(plan, plan.every);
      }, between(lo, hi) * (plan.closer && !first ? 1 - plan.closer * (want.near || 0) : 1) * 1000);
    };
    next(plan, plan.first, true);
  }
  // Weather through the glass: rain as a muffled hiss, thunder a while after the flash.
  let rainBus = null, rainLevel = 0;
  function rainBed() {
    if (rainBus || !ctx) return;
    const len = ctx.sampleRate * 3, b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let p = 0; for (let i = 0; i < len; i++) { p = p * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = p + (Math.random() < 0.0008 ? (Math.random() - 0.5) * 3 : 0); } } // hiss plus the odd fat drop
    const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = b; src.loop = true; lp.type = 'lowpass'; lp.frequency.value = 1400; hp.type = 'highpass'; hp.frequency.value = 180;
    gain.gain.value = 0; src.connect(hp).connect(lp).connect(gain).connect(out); src.start();
    rainBus = gain;
  }
  function weatherLevel() {
    if (!ctx || !out) return;
    const level = want.on ? rainLevel : 0;
    if (level > 0) rainBed();
    if (rainBus) { const t = ctx.currentTime; rainBus.gain.cancelScheduledValues(t); rainBus.gain.setValueAtTime(rainBus.gain.value, t); rainBus.gain.linearRampToValueAtTime(level * 0.05, t + 8); }
  }
  // The street below the window, ten floors down: a muffled city bed, a horn now and then, and
  // once in a while a siren going past. Everything from the street goes through the same muffle:
  // highs gone (distance and the glass), a little low end trimmed, and slaps off the buildings.
  const STREET = { bed: 'sfx/city/city-ambience.mp3', horns: ['sfx/city/horn-double.mp3'], level: 0.2, every: [25, 70], sirenEvery: [100, 260] };
  let streetOn = false, street = null, hornBufs = null, hornTimer = null, sirenTimer = null;
  function streetLevel() {
    if (!street) return;
    const t = ctx.currentTime, on = want.on && streetOn, rain = rainLevel, d = STREET_OF[district] || STREET_OF.sprawl, fog = fogged();
    const g = street.gain.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(on ? d.level * (1 - 0.45 * rain) * (fog ? FOG.gain : 1) : 0, t + 3);
    street.lp.frequency.setTargetAtTime(d.lp * (1 - 0.43 * rain) * (fog ? FOG.lp : 1), t, 2); // rain on the glass muffles it more; fog closes it in
    if (on && street.el.paused) street.el.play().catch(() => {});
    if (!on) setTimeout(() => { if (!(want.on && streetOn)) street.el.pause(); }, 3200);
  }
  function startStreet() {
    if (street || !setup()) return;
    const el = new Audio(STREET.bed); el.loop = true; el.crossOrigin = 'anonymous';
    const lp = ctx.createBiquadFilter(), gain = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 0.5; gain.gain.value = 0;
    try { ctx.createMediaElementSource(el).connect(lp).connect(gain).connect(out); } catch { return; }
    street = { el, lp, gain };
    hornBufs = Promise.all(STREET.horns.map((f) => fetch(f).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null)));
  }
  // The far-away chain: returns the input node, and a cleanup for when the sound is done.
  function faraway({ cut = 520, gain = 0.06, pan = 0, into = null } = {}) {
    const nodes = [];
    const mk = (n) => (nodes.push(n), n);
    const hp = mk(ctx.createBiquadFilter()), lp1 = mk(ctx.createBiquadFilter()), lp2 = mk(ctx.createBiquadFilter()), g = mk(ctx.createGain());
    hp.type = 'highpass'; hp.frequency.value = 140;
    lp1.type = lp2.type = 'lowpass'; lp1.frequency.value = lp2.frequency.value = cut - rainLevel * 150; lp1.Q.value = lp2.Q.value = 0.4; // two in a row: steep, like through a wall
    g.gain.value = gain * (1 - 0.4 * rainLevel);
    const p = ctx.createStereoPanner ? mk(ctx.createStereoPanner()) : null;
    if (p) p.pan.value = pan;
    const tail = p || into || out;
    hp.connect(lp1).connect(lp2).connect(g);
    g.connect(tail);
    // the street canyon: a few late, soft reflections, so it sounds far off rather than just quiet
    for (const [dt, lvl] of [[0.11, 0.5], [0.23, 0.38], [0.41, 0.26], [0.67, 0.16]]) {
      const d = mk(ctx.createDelay(1)), dg = mk(ctx.createGain());
      d.delayTime.value = dt * (0.85 + Math.random() * 0.3); dg.gain.value = lvl;
      g.connect(d).connect(dg).connect(tail);
    }
    if (p) p.connect(into || out);
    return { input: hp, done: (sec) => setTimeout(() => { for (const n of nodes) n.disconnect(); }, (sec + 1.5) * 1000) };
  }
  async function horn() {
    const bufs = (await hornBufs)?.filter(Boolean);
    if (!bufs?.length || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.05, src = ctx.createBufferSource();
    src.buffer = bufs[Math.floor(Math.random() * bufs.length)];
    src.playbackRate.value = 0.85 + Math.random() * 0.25; // a different car each time
    const fog = fogged(), far = fog ? FOG.hornFar : STREET_OF[district]?.hornFar ?? Math.random(); // how far down the street: a district's own distance; fog takes them further off
    const chain = faraway({ cut: 650 - 250 * far - (fog ? FOG.hornCut : 0), gain: 0.07 - 0.04 * far, pan: (Math.random() - 0.5) * 0.7 });
    src.connect(chain.input);
    src.start(t);
    chain.done(src.buffer.duration / src.playbackRate.value);
  }
  // A siren going past down on the street: wail, yelp or hi-lo, coming closer and fading away,
  // the pitch sagging a little as it goes by.
  function siren() {
    if (!want.on || !setup() || ctx.state !== 'running') return;
    const kind = ['wail', 'wail', 'yelp', 'hilo'][Math.floor(Math.random() * 4)];
    const t0 = ctx.currentTime + 0.05, dur = 14 + Math.random() * 10, pass = 0.35 + Math.random() * 0.25; // when it's closest
    const base = 0.92 + Math.random() * 0.16;
    const pts = [];
    const doppler = (u) => 1 + 0.035 * Math.tanh((pass - u) * 6); // a touch higher coming, lower going
    if (kind === 'wail') {
      for (let x = 0; x < dur;) { const up = 1.4 + Math.random() * 0.4, down = 1.8 + Math.random() * 0.6; pts.push([x, 620]); pts.push([x + up, 1350]); x += up + down; }
    } else if (kind === 'yelp') {
      for (let x = 0; x < dur; x += 0.32) { pts.push([x, 650]); pts.push([x + 0.3, 1400]); }
    } else {
      for (let x = 0, hi = true; x < dur; x += 0.62, hi = !hi) { pts.push([x, hi ? 960 : 720]); pts.push([x + 0.6, hi ? 960 : 720]); }
    }
    const chain = faraway({ cut: 900, gain: 0.05, pan: (Math.random() < 0.5 ? -1 : 1) * 0.25 });
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(1, t0 + dur * pass);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    env.connect(chain.input);
    const oscs = [['square', 1, 0.5], ['sawtooth', 1.004, 0.35]].map(([type, det, lvl]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; g.gain.value = lvl;
      o.frequency.setValueAtTime(pts[0][1] * base * det, t0);
      for (const [x, f] of pts) if (x <= dur) o.frequency.linearRampToValueAtTime(f * base * det * doppler(x / dur), t0 + x);
      o.connect(g).connect(env); o.start(t0); o.stop(t0 + dur + 0.1);
      return [o, g];
    });
    setTimeout(() => { for (const [o, g] of oscs) { o.disconnect(); g.disconnect(); } env.disconnect(); }, (dur + 2) * 1000);
    chain.done(dur);
  }
  function horns() {
    clearTimeout(hornTimer); hornTimer = null;
    clearTimeout(sirenTimer); sirenTimer = null;
    if (!(want.on && streetOn)) return;
    const wait = ([lo, hi]) => (lo + Math.random() * (hi - lo)) * 1000;
    const nextHorn = () => { hornTimer = setTimeout(() => { if (!document.hidden) horn(); nextHorn(); }, wait(STREET.every)); };
    const nextSiren = () => { sirenTimer = setTimeout(() => { if (!document.hidden) siren(); nextSiren(); }, wait(STREET.sirenEvery)); };
    nextHorn(); nextSiren();
  }
  function applyStreet() {
    if (want.on && streetOn) startStreet();
    streetLevel();
    if (!hornTimer || !(want.on && streetOn)) horns();
    beds();
  }
  // The window's own sound (windowsound.mjs), while it shows: the district's bed, the wind, the fog's horn. Its
  // one-shots go a block ahead at a time; everything stops with the window.
  let district = 'sprawl', weather = { fog: 0, wind: 0 }, bed = null, wind = null, blockTimer = null, fogAt = 0;
  const fogged = () => weather.fog >= 0.6;
  const W = () => ({ ctx, out, S: samplesFor(ctx, samplerOf(ctx)), far: (o) => { const c = faraway(o); c.done(BLOCK + 40); return c.input; }, pan: (p) => { const n = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (n.pan) n.pan.value = p; n.connect(out); return n; } });
  function beds() {
    const on = want.on && streetOn && !!ctx && ctx.state !== 'closed' && !!samplerOf(ctx);
    const now = ctx?.currentTime || 0;
    if (bed && (!on || bed.id !== district)) { for (const f of bed.stops) f(now); bed = null; }
    if (wind && (!on || !(weather.wind > 0))) { wind.stop(now); wind = null; }
    if (!on) { clearTimeout(blockTimer); blockTimer = null; return; }
    if (!bed && BEDS[district]) bed = { id: district, stops: BEDS[district].start(W(), now + 0.05) };
    if (!wind && weather.wind > 0) { wind = windStart(W(), now + 0.05); wind.gain.setValueAtTime(0.05 * weather.wind, now + 0.05); }
    if (!blockTimer) block(now + 0.05);
  }
  function block(t0) {
    const w = W();
    if (bed && BEDS[bed.id].block) BEDS[bed.id].block(w, t0);
    if (wind) windBlock(wind.gain, t0, weather.wind);
    if (fogged() && t0 >= fogAt) { fogAt = t0 + FOG.every; fogHorn(w, t0 + 13.2); }
    blockTimer = setTimeout(() => { blockTimer = null; if (want.on && streetOn && ctx.state === 'running') block(Math.max(ctx.currentTime + 0.05, t0 + BLOCK)); else beds(); }, Math.max(0, (t0 + BLOCK - 1 - ctx.currentTime) * 1000));
  }

  function thunder(delay) {
    if (!want.on || !setup() || ctx.state !== 'running') return;
    const t = ctx.currentTime + delay, dur = 3 + Math.random() * 3, far = Math.min(1, delay / 3.4);
    const len = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    let br = 0;
    for (let i = 0; i < len; i++) { br = (br + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = br * 3.5 * (1 + 0.6 * Math.sin(i / ctx.sampleRate * (2 + Math.random()) * 6.28)); }
    const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = b; lp.type = 'lowpass'; lp.frequency.value = 320 - far * 180;
    const peak = 0.22 * (1 - far * 0.6);
    gain.gain.setValueAtTime(0.0001, t); gain.gain.exponentialRampToValueAtTime(peak, t + 0.08 + far * 0.5);
    gain.gain.setTargetAtTime(peak * 0.5, t + 0.6, 0.4); gain.gain.setTargetAtTime(0.0001, t + dur * 0.5, dur * 0.2);
    src.connect(lp).connect(gain).connect(out); src.start(t); src.stop(t + dur + 0.1);
  }

  if (typeof document !== 'undefined') {
    // Browsers hold play() until a click or key, so the first one after that starts the music.
    const wake = () => { if (want.on && setup()) { music(); radio(); weatherLevel(); applyStreet(); } };
    document.addEventListener('pointerdown', wake, true);
    document.addEventListener('keydown', wake, true);
    document.addEventListener('visibilitychange', () => {
      if (piece && document.hidden) { piece.stop(0.2); piece = null; } else if (!document.hidden && want.on && want.music && (HUB_PIECES[want.hub] || FLOOR_PIECES[want.mood === 'home' ? want.floorAt : want.room]) && setup()) music();
      if (!playing) return; if (document.hidden) pauseTrack(playing); else if (want.on && want.music) resumeTrack(playing);
    });
  }
  return {
    // { on, music, radio, mood }: call whenever any of them might have changed; it's cheap.
    set(next) {
      const changed = Object.keys(next).some((k) => next[k] !== want[k]), ducked = !!next.duck !== !!want.duck;
      if (next.mood === 'fight' && want.mood !== 'fight') { over = null; clearTimeout(overTimer); fightAt = ctx ? ctx.currentTime : 0; } // a new fight: its boot
      want = { ...want, ...next };
      if (ducked) applyVol();
      if (!want.on && !playing && !theme && !piece && !radioTimer) { if (rainBus) weatherLevel(); if (street) applyStreet(); return; }
      if (!changed && (playing || theme || piece || !want.music) && (radioTimer || !want.radio || want.duck)) return;
      if (!setup()) return;
      music(); radio(); weatherLevel(); applyStreet();
    },
    // The window's weather: how hard it's raining (0–1), and a lightning strike `delay` seconds away.
    rain(level) { rainLevel = level; if (setup()) { weatherLevel(); streetLevel(); } },
    // The city outside the window (on while the window shows).
    street(on) { if (!!on === streetOn && (street || !on)) return; streetOn = !!on; if (setup()) applyStreet(); },
    // The district the window shows (windowsound.mjs: its bed and its street), and the weather's fog and wind (0–1).
    district(id) { const d = STREET_OF[id] ? id : 'sprawl'; if (d === district) return; district = d; if (setup()) applyStreet(); },
    weather(x = {}) { const was = fogged(); weather = { fog: x.fog || 0, wind: x.wind || 0 }; if (fogged() && !was) fogAt = 0; if (setup()) { streetLevel(); beds(); } },
    // Something moving outside (windowsound.mjs MOVERS: train { dur, ltr }, foghorn, ship), while the window shows.
    mover(kind, opts) { if (!(want.on && streetOn) || !setup() || ctx.state !== 'running' || !MOVERS[kind] || !samplerOf(ctx)) return; MOVERS[kind](W(), ctx.currentTime + 0.05, opts); },
    thunder,
    // A fight's end ('win' or 'loss'), and a boss's act break (the strip, ms long: actbreak.mjs actBreakMs).
    fightOver,
    fightEnd,
    actBreak(ms, o) { theme?.actBreak(ms, o); },
    volumes(v = {}) { for (const k of ['music', 'ambience', 'radio']) if (v[k] != null) vol[k] = v[k]; applyVol(); },
    test() { if (setup()) transmission(ctx, rad, { level: 0.08 }); },
    // LANTERN's courier broadcast (events.mjs): a numbers transmission, a little louder.
    numbers() { if (want.on && setup()) transmission(ctx, rad, { level: 0.09, kind: 'numbers' }); },
  };
}
