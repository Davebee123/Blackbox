// Fight music: each virus family has its own theme, synthesized live like the radio (soundtrack.mjs), so there are
// no files and no licences. Dark, gritty industrial synthwave (the designer's round 4): everything through hard
// overdrive with a bit-crushed copy under it, shredded drums, a stamping press, overdriven basses, supersaw pads that
// duck under the kick, tape hiss and a factory rumble. Heat (0-1, how far the fight has gone) brings layers in.
// soundtrack.mjs fades a theme in when a fight starts and out when it ends. The Sprawl's own themes (`family@1`,
// sprawlfight.mjs) play on a clean bus instead, in their form without fills.
import { SPRAWL_THEMES } from './sprawlfight.mjs';
export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
let noiseBuf = null;
const noiseOf = (ctx) => {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return (noiseBuf = b);
};
const curves = new Map(); // one per drive amount: a note no longer builds its own
export const curve = (k) => curves.get(k) || curves.set(k, curveOf(k)).get(k);
const curveOf = (k) => { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(k * x) / Math.tanh(k); } return c; };

// The themes' reverb: 3.2 s of decaying noise, built once a context (a phone took about 180 ms a fight to build it).
const irs = new WeakMap();
function irOf(ctx) {
  if (!irs.has(ctx)) {
    const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.5; }
    irs.set(ctx, ir);
  }
  return irs.get(ctx);
}
// Built ahead on the loading screen (warm.mjs), so the first fight's theme starts without building it.
export function warmMusic(ctx) { irOf(ctx); noiseOf(ctx); }

// A theme's chain: dry and pumped (ducked by the kick) into a hard overdrive with a loud bit-crushed copy under it and a presence lift, plus reverb and a filtered feedback
// delay, into its fader. A faint tape hiss and a low factory rumble run under it all. On an old floor (ERAS) the theme
// plays through that floor's own hardware.
function makeBus(ctx, dest, delayTime, fb = 0.4, floor = null, clean = false) {
  if (clean) return cleanBus(ctx, dest, delayTime, fb);
  const fader = ctx.createGain(), dry = ctx.createGain(), pump = ctx.createGain(), rev = ctx.createGain(), del = ctx.createGain();
  const drive = ctx.createWaveShaper(), tape = ctx.createBiquadFilter();
  drive.curve = curve(7); drive.oversample = '2x'; tape.type = 'lowpass'; tape.frequency.value = 9000;
  const conv = ctx.createConvolver();
  conv.buffer = irOf(ctx);
  const dl = ctx.createDelay(2), fbk = ctx.createGain(), lp = ctx.createBiquadFilter();
  dl.delayTime.value = delayTime; fbk.gain.value = fb; lp.type = 'lowpass'; lp.frequency.value = 2200;
  del.connect(dl).connect(lp).connect(fbk).connect(dl); lp.connect(drive); lp.connect(rev);
  rev.gain.value = 1; rev.connect(conv).connect(drive);
  dry.connect(drive); pump.connect(drive); const pres = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 2600; pres.gain.value = 5; pres.Q.value = 0.8; hp.type = 'highpass'; hp.frequency.value = 35;
  drive.connect(tape).connect(pres).connect(hp); fader.connect(dest);
  const cr = ctx.createWaveShaper(), cg = ctx.createGain(); cr.curve = crush(5); cg.gain.value = 0.5; drive.connect(cr).connect(cg).connect(tape); // a bit-crushed copy under it all
  const bus = { ctx, fader, dry, pump, rev, del, held: [] };
  if (ERAS[floor]) eraChain(ctx, hp, fader, ERAS[floor], (n) => hold(bus, n)); else hp.connect(fader);
  const h = ctx.createBufferSource(), hb = ctx.createBiquadFilter(), hg = ctx.createGain();
  h.buffer = noiseOf(ctx); h.loop = true; hb.type = 'bandpass'; hb.frequency.value = 5200; hb.Q.value = 0.4; hg.gain.value = 0.006;
  h.connect(hb).connect(hg).connect(fader); hold(bus, h);
  {
    const r = ctx.createBufferSource(), rb = ctx.createBiquadFilter(), rg = ctx.createGain(); // the factory floor: a low rumble
    r.buffer = noiseOf(ctx); r.loop = true; rb.type = 'lowpass'; rb.frequency.value = 90; rb.Q.value = 3; rg.gain.value = 0.05;
    r.connect(rb).connect(rg).connect(fader); hold(bus, r);
  }
  return bus;
}
// A clean bus (the Sprawl's themes): dry, the hall and the delay, no drive, crush, hiss or rumble.
function cleanBus(ctx, dest, delayTime, fb) {
  const fader = ctx.createGain(), dry = ctx.createGain(), pump = ctx.createGain(), rev = ctx.createGain(), del = ctx.createGain(), sum = ctx.createGain();
  const conv = ctx.createConvolver(); conv.buffer = irOf(ctx);
  const dl = ctx.createDelay(2), fbk = ctx.createGain(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter();
  dl.delayTime.value = delayTime; fbk.gain.value = fb; lp.type = 'lowpass'; lp.frequency.value = 2600; hp.type = 'highpass'; hp.frequency.value = 35;
  del.connect(dl).connect(lp).connect(fbk).connect(dl); lp.connect(sum); lp.connect(rev);
  rev.connect(conv).connect(sum); dry.connect(sum); pump.connect(sum); sum.connect(hp).connect(fader); fader.connect(dest);
  return { ctx, fader, dry, pump, rev, del, held: [] };
}
export function out(bus, node, { rev = 0, del = 0, pan = 0, pumped = false } = {}) {
  const { ctx } = bus; let n = node;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; }
  n.connect(pumped ? bus.pump : bus.dry);
  if (rev) { const g = ctx.createGain(); g.gain.value = rev; n.connect(g).connect(bus.rev); }
  if (del) { const g = ctx.createGain(); g.gain.value = del; n.connect(g).connect(bus.del); }
}
const crushes = new Map(); // one per depth, like curve: a note no longer builds its own
const crush = (n) => crushes.get(n) || crushes.set(n, crushOf(n)).get(n);
const crushOf = (n) => { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; c[i] = Math.round(x * n) / n; } return c; };
// A note: an oscillator through an optional (enveloped) filter and shaper, with an attack/decay envelope.
function tone0(bus, t, f, dur, { type = 'sine', peak = 0.1, a = 0.004, cut = 0, cutTo = 0, q = 1, shape = 0, bits = 0, glideTo = 0, glideFrom = 0, detune = 0, ...send } = {}) {
  const { ctx } = bus, o = ctx.createOscillator(), g = silent(ctx);
  o.type = type; o.detune.value = detune;
  if (glideFrom) { o.frequency.setValueAtTime(glideFrom, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); } else o.frequency.setValueAtTime(f, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  let n = o;
  if (cut) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.Q.value = q; if (cutTo) fl.frequency.exponentialRampToValueAtTime(cutTo, t + dur * 0.8); n.connect(fl); n = fl; }
  if (shape) { const s = ctx.createWaveShaper(); s.curve = curve(shape); n.connect(s); n = s; }
  if (bits) { const s = ctx.createWaveShaper(); s.curve = crush(bits); n.connect(s); n = s; }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(g); out(bus, g, send); o.start(t); o.stop(t + dur + 0.05);
}
// A supersaw chord: three detuned saws a note, one swelling filter, held then released. The synthwave pad.
function pad0(bus, t, notes, dur, { peak = 0.03, a = 0.5, cut = 900, cutTo = 0, q = 2, spread = 14, ...send } = {}) {
  const { ctx } = bus, fl = ctx.createBiquadFilter(), g = silent(ctx);
  fl.type = 'lowpass'; fl.Q.value = q; fl.frequency.setValueAtTime(cut, t); if (cutTo) fl.frequency.linearRampToValueAtTime(cutTo, t + dur);
  const rel = Math.min(0.25, dur * 0.3), at = Math.min(a, dur - rel); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + at); g.gain.setValueAtTime(peak, t + dur - rel); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  notes.forEach((m) => [-spread, 0, spread].forEach((d) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = d + rnd(-3, 3); o.connect(fl); o.start(t); o.stop(t + dur + 0.05); }));
  fl.connect(g); out(bus, g, send);
}
// A lead: two detuned saws with vibrato, sliding in from the last note.
function lead0(bus, t, f, dur, { peak = 0.035, cut = 2400, from = 0, ...send } = {}) {
  const { ctx } = bus, fl = ctx.createBiquadFilter(), g = silent(ctx), lfo = ctx.createOscillator(), lg = ctx.createGain();
  fl.type = 'lowpass'; fl.frequency.value = cut; fl.Q.value = 3; lfo.frequency.value = 5.2; lg.gain.value = 9; lfo.connect(lg);
  [-8, 8].forEach((d) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.detune.value = d; if (from) { o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12); } else o.frequency.setValueAtTime(f, t); lg.connect(o.detune); o.connect(fl); o.start(t); o.stop(t + dur + 0.05); });
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.05); g.gain.setValueAtTime(peak, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  fl.connect(g); out(bus, g, send); lfo.start(t); lfo.stop(t + dur + 0.05);
}
function noise0(bus, t, dur, { peak = 0.05, type = 'highpass', f = 6000, q = 0.7, a = 0.002, sweepTo = 0, ...send } = {}) {
  const { ctx } = bus, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = silent(ctx);
  s.buffer = noiseOf(ctx); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (sweepTo) fl.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g); out(bus, g, send); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
}
// A kick, driven; `duck` pumps everything routed through the bus's pump (pads, bass) out of its way.
function kick0(bus, t, { peak = 0.3, f0 = 120, f1 = 42, dur = 0.34, drive = 10, duck = true, ...send } = {}) {
  const { ctx } = bus, o = ctx.createOscillator(), g = silent(ctx), sh = ctx.createWaveShaper();
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.5); sh.curve = curve(drive);
  g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(sh).connect(g); out(bus, g, send); o.start(t); o.stop(t + dur + 0.05);
  noise(bus, t, 0.02, { peak: peak * 0.5, type: 'bandpass', f: 3000, q: 0.8 });
  if (duck) { const p = (bus.main || bus).pump.gain; p.cancelScheduledValues(t); p.setValueAtTime(0.22, t); p.linearRampToValueAtTime(1, t + 0.3); }
}
// The snare: a body thump and a burst of driven, crushed noise into a big room, the tail cut short.
function snare0(bus, t, { peak = 0.12, rev = 0.9, gate = 0.22, grit = 8, bits = 4, ...send } = {}) {
  tone(bus, t, 190, 0.12, { peak: peak * 0.8, glideTo: 140, ...send });
  const { ctx } = bus, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = silent(ctx);
  s.buffer = noiseOf(ctx); fl.type = 'highpass'; fl.frequency.value = 900;
  g.gain.setValueAtTime(peak, t); g.gain.setValueAtTime(peak * 0.55, t + gate * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + gate);
  const sh = ctx.createWaveShaper(), cr = ctx.createWaveShaper(); sh.curve = curve(grit); cr.curve = crush(bits);
  s.connect(fl).connect(sh).connect(cr).connect(g); out(bus, g, { rev, ...send }); s.start(t, Math.random()); s.stop(t + gate + 0.05);
}
function bell0(bus, t, f, dur, { peak = 0.06, ratio = 1.41, index = 2.5, ...send } = {}) {
  const { ctx } = bus, c = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = silent(ctx);
  c.frequency.value = f; m.frequency.value = f * ratio;
  mg.gain.setValueAtTime(f * index, t); mg.gain.exponentialRampToValueAtTime(1, t + dur);
  m.connect(mg).connect(c.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  c.connect(g); out(bus, g, send); c.start(t); m.start(t); c.stop(t + dur + 0.05); m.stop(t + dur + 0.05);
}
// Metal: four detuned square partials through a band, struck and ringing out (a clang, a rivet, a door).
function metal0(bus, t, { f = 540, peak = 0.04, dur = 0.18, cut = 4200, ...send } = {}) {
  const { ctx } = bus, bp = ctx.createBiquadFilter(), g = silent(ctx);
  bp.type = 'bandpass'; bp.frequency.value = cut; bp.Q.value = 1.2;
  [1, 1.47, 2.09, 2.76].forEach((r) => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f * r; o.connect(bp); o.start(t); o.stop(t + dur + 0.05); });
  g.gain.setValueAtTime(peak * 2.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  bp.connect(g); out(bus, g, send);
}
// A hydraulic piston letting go: a hiss sweeping down.
const piston = (bus, t, dur, { peak = 0.05, ...send } = {}) => noise(bus, t, dur, { peak: peak * 2, type: 'bandpass', f: 6500, sweepTo: 700, q: 1.5, a: 0.01, ...send });
// A stamping press: a low metal slam, a thud and a burst of grit. Every theme runs one on its own pattern.
function press0(bus, t, { peak = 0.08, f = 150, ...send } = {}) {
  metal(bus, t, { f, peak: peak * 0.5, dur: 0.3, cut: 1600, ...send });
  kick(bus, t, { peak: peak * 2, f0: 90, f1: 50, dur: 0.18, drive: 12, duck: false, ...send });
  noise(bus, t, 0.09, { peak: peak * 0.8, type: 'bandpass', f: 1200, q: 0.7, ...send });
}
// A held sound for the theme's whole life (a drone, a fan): started now, stopped with the theme.
function hold(bus, node) { bus.held.push(node); node.start(); return node; }
// Every voice a theme's step calls passes the form's router first (routed, below): the bare voices are tone0 and so on.
// (tone, bell, noise, kick, metal: the hubs' music plays on them too, hubmusic.mjs)
export const tone = routed('tone', tone0), pad = routed('pad', pad0), lead = routed('lead', lead0), noise = routed('noise', noise0), kick = routed('kick', kick0), snare = routed('snare', snare0), bell = routed('bell', bell0), metal = routed('metal', metal0), press = routed('press', press0);

export const THEMES = [
  {
    id: 'ransomware', name: 'Ransomware', stem: 'CRYPTJACK', bpm: 100, gain: 0.07,
    feel: 'Darksynth in D minor: an octave-pumping driven bass under a ducking supersaw, a clock that never stops ticking and metal on the offbeats. Heat adds four on the floor, an arpeggio, a gated snare and a sliding lead.',
    delay: 3, step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16) % 4;
      const roots = [38, 34, 31, 33], chords = [[50, 53, 57, 62], [46, 50, 53, 58], [43, 46, 50, 55], [45, 49, 52, 57]];
      if (k === 0) pad(b, t, chords[bar], s * 16, { peak: 0.016, a: 0.6, cut: 800 + I * 1400, rev: 0.4, pumped: true });
      if (k % 2 === 0) tone(b, t, mtof(roots[bar] - (k % 4 === 0 ? 12 : 0)), s * 1.7, { type: 'sawtooth', peak: 0.085, cut: 420 + I * 900, cutTo: 160, q: 7, shape: 9, pumped: true });
      if (k % 2 === 0) { noise(b, t, 0.02, { peak: k % 4 === 0 ? 0.05 : 0.03, f: 8000, pan: k % 4 === 0 ? -0.35 : 0.35 }); tone(b, t, k % 4 === 0 ? 2100 : 1500, 0.025, { peak: 0.018, type: 'square', cut: 3000, pan: k % 4 === 0 ? -0.35 : 0.35 }); }
      if (I > 0.25 ? k % 4 === 0 : k === 0) kick(b, t, { peak: 0.3 });
      if (k % 4 === 2) metal(b, t, { f: 420, peak: 0.018 + 0.02 * I, dur: 0.09, pan: 0.4 });
      if (k === 14 && bar % 2 === 1) piston(b, t, 0.35, { peak: 0.04, pan: -0.4 });
      if (k === 10 || (I > 0.5 && k === 3)) press(b, t, { peak: 0.07, pan: 0.2 });
      if (I > 0.4) tone(b, t, mtof(chords[bar][k % 4] + 12), s * 0.9, { type: 'square', peak: 0.022, cut: 2400, cutTo: 600, del: 0.3, pan: 0.25 });
      if (I > 0.5 && (k === 4 || k === 12)) snare(b, t, { peak: 0.11 });
      if (I > 0.7 && k === 0) { const mel = [74, 70, 67, 69]; lead(b, t, mtof(mel[bar]), s * 14, { peak: 0.03, from: mtof(mel[(bar + 3) % 4]), del: 0.25, rev: 0.3 }); }
    },
  },
  {
    id: 'worm', name: 'Worm', stem: 'SPLINTER', bpm: 112, gain: 0.07,
    feel: 'Melodic: a rolling octave bass and a ducking supersaw in E minor under a four-note pluck motif. Heat adds copies of the motif, each entering late and higher, until it plays as a canon.',
    delay: 3, step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16) % 4;
      const roots = [28, 24, 21, 23], chords = [[52, 55, 59], [48, 52, 55], [45, 48, 52], [47, 51, 54]];
      const mot = [[64, 67, 71, 67], [64, 67, 72, 67], [64, 69, 72, 69], [63, 66, 71, 66]][bar], at = [0, 3, 6, 10];
      if (k === 0) pad(b, t, chords[bar], s * 16, { peak: 0.014, a: 0.5, cut: 700 + I * 1000, rev: 0.4, pumped: true });
      if (k % 2 === 0) tone(b, t, mtof(roots[bar] + (k % 4 === 2 ? 12 : 0)), s * 1.6, { type: 'sawtooth', peak: 0.075, cut: 500 + I * 600, cutTo: 180, q: 5, shape: 6, pumped: true });
      const voices = [[0, 0, 0.034, 0]].concat(I > 0.3 ? [[3, 12, 0.022, 0.45]] : [], I > 0.6 ? [[6, 7, 0.018, -0.45]] : []);
      voices.forEach(([lag, up, peak, pan]) => { const j = at.indexOf((k - lag + 16) % 16); if (j >= 0) tone(b, t, mtof(mot[j] + up), s * 2.5, { type: 'square', peak, cut: 2600, cutTo: 500, q: 3, del: 0.3, rev: 0.2, pan }); });
      if (k === 0 || k === 8 || (I > 0.4 && k % 4 === 0)) kick(b, t, { peak: 0.28 });
      if (k % 4 === 2) noise(b, t, 0.03, { peak: 0.03, f: 8000, pan: 0.3 });
      if (I > 0.5 && (k === 4 || k === 12)) snare(b, t, { peak: 0.1 });
      if (k === 14 && bar === 3) press(b, t, { peak: 0.06, f: 160 });
    },
  },
  {
    id: 'ghostroot', name: 'Ghostroot', stem: 'GHOSTROOT', bpm: 76, gain: 0.125, soft: true, trim: 0.32,
    feel: 'Dark industrial ambient: a grinding supersaw drone breathing through its filter, low glass bells on a whole-tone scale, swells that play backwards, whispers and slow metal scrapes. Heat brings a heartbeat, a distant gated snare and scrambled blips.',
    delay: 4, fb: 0.5, start(b) {
      const { ctx } = b, lfo = ctx.createOscillator(), lg = ctx.createGain(), cl = ctx.createOscillator(), cg = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 4; g.gain.value = 0.012;
      lfo.frequency.value = 0.09; lg.gain.value = 18; lfo.connect(lg); cl.frequency.value = 0.06; cg.gain.value = 320; cl.connect(cg).connect(lp.frequency);
      [36, 42, 48].forEach((m) => [-16, 0, 16].forEach((d) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = d; lg.connect(o.detune); o.connect(lp); hold(b, o); }));
      const grind = ctx.createWaveShaper(); grind.curve = curve(6); // the drone grinds
      lp.connect(grind).connect(g); out(b, g, { rev: 0.6, pumped: true }); hold(b, lfo); hold(b, cl);
    },
    step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16), WT = [0, 2, 4, 6, 8, 10];
      if (k % 2 === 0 && Math.random() < 0.16) bell(b, t, mtof(60 + pick(WT) + 12 * (Math.random() < 0.3)), 2.4, { peak: 0.035, ratio: 3.5, index: 1.6, rev: 0.8, del: 0.3, pan: rnd(-0.5, 0.5) });
      if (k === 0 && bar % 2 === 0) tone(b, t, mtof(48 + pick(WT)), s * 8, { type: 'sawtooth', peak: 0.04, a: s * 7.6, cut: 900, rev: 0.6 });
      if (Math.random() < 0.05) noise(b, t, 0.7, { peak: 0.03, type: 'bandpass', f: rnd(600, 2600), q: 9, a: 0.25, sweepTo: rnd(500, 2800), rev: 0.7, pan: rnd(-0.8, 0.8) });
      if (I > 0.25 && (k === 0 || k === 3)) kick(b, t, { peak: 0.12 + 0.16 * I, f0: 70, f1: 32, dur: 0.45, drive: 2 });
      if (I > 0.55 && k === 8) snare(b, t, { peak: 0.06, rev: 1.4, gate: 0.3 });
      if (k === 0 && bar % 4 === 2) noise(b, t, s * 12, { peak: 0.028, type: 'bandpass', f: 300, sweepTo: 2400, q: 18, a: s * 4, rev: 0.8, pan: rnd(-0.6, 0.6) });
      if (k === 0 && bar % 2 === 1) press(b, t, { peak: 0.06, f: 110, rev: 0.9 });
      if (I > 0.4 && k === 12 && bar % 2 === 1) metal(b, t, { f: 180, peak: 0.03, dur: 0.7, cut: 2000, rev: 0.9, pan: rnd(-0.5, 0.5) });
      if (I > 0.65 && Math.random() < 0.08) tone(b, t, rnd(900, 3200), 0.05, { type: 'square', peak: 0.016, bits: 4, del: 0.4, pan: rnd(-0.8, 0.8) });
    },
  },
  {
    id: 'trojan', name: 'Trojan', stem: 'TROJAN', bpm: 92, gain: 0.08, trim: -1.01,
    feel: 'A music box gone wrong: a minor bell arpeggio over a supersaw, and a bass that lands a tritone wrong at the end of every bar. Two knocks on a metal door every other bar. Heat brings half-time drums, and the wrong note takes over the bar.',
    delay: 2, step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16), c = bar % 4;
      const roots = [33, 29, 26, 28], chords = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]];
      if (k === 0) pad(b, t, chords[c].map((m) => m - 12), s * 16, { peak: 0.014, a: 0.5, cut: 700 + I * 700, rev: 0.4, pumped: true });
      if (k % 2 === 0) { const arp = [0, 1, 2, 1, 0, 1, 2, 2], j = arp[(k / 2) % 8], m = chords[c][j] + 12 + (k === 14 ? 12 : 0); bell(b, t, mtof(m), 0.9, { peak: 0.04, ratio: 2, index: 1.4, rev: 0.45, del: 0.2 }); }
      const wrong = I > 0.75 || k === 12 || (I > 0.5 && k === 6);
      if (k === 0 || k === 12 || (I > 0.5 && k === 6)) tone(b, t, mtof(roots[c] + (wrong ? 6 : 0)), s * (k === 0 ? 6 : 4), { type: 'sawtooth', peak: 0.1, cut: 360, q: 4, shape: 8, pumped: true });
      if (bar % 2 === 1 && (k === 12 || k === 14)) { kick(b, t, { peak: 0.18, f0: 160, f1: 70, dur: 0.12, drive: 2, duck: false, rev: 0.15 }); metal(b, t, { f: 140, peak: 0.05, dur: 0.16, cut: 1200, rev: 0.25 }); }
      if (I > 0.3 && k === 0) kick(b, t, { peak: 0.28, f0: 100 });
      if (I > 0.3 && k === 8) snare(b, t, { peak: 0.1 });
      if (k === 4 || (I > 0.6 && k === 10)) press(b, t, { peak: 0.06, f: 130 });
      if (I > 0.45 && k % 2 === 0) metal(b, t, { f: 800, peak: 0.012, dur: 0.04, cut: 7000 });
      if (I > 0.55 && bar % 2 === 0 && k === 8) [-0.6, 0.6].forEach((p, j) => tone(b, t + j * s, 1300, 0.14, { type: 'square', peak: 0.025, glideTo: 220, cut: 3000, bits: 6, pan: p, del: 0.2 }));
    },
  },
  {
    id: 'cryptominer', name: 'Cryptominer', stem: 'XMRIG', bpm: 118, gain: 0.059,
    feel: 'An industrial darksynth machine room: fan hum, pistons, a distorted four-on-the-floor kick and a rolling 16th bass whose filter and drive open over eight bars as the rig heats, then vent. The hash ping climbs a step every bar.',
    delay: 3, start(b) {
      const { ctx } = b, s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseOf(ctx); s.loop = true; bp.type = 'bandpass'; bp.frequency.value = 300; bp.Q.value = 0.6; g.gain.value = 0.045;
      s.connect(bp).connect(g); out(b, g); hold(b, s);
      const h = ctx.createOscillator(), hg = ctx.createGain(); h.frequency.value = 55; hg.gain.value = 0.03; h.connect(hg); out(b, hg); hold(b, h);
    },
    step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16) % 8, heat = (bar + k / 16) / 8, cut = 260 + 2400 * heat * (0.35 + 0.65 * I);
      if (k % 4 === 0) kick(b, t, { peak: 0.3, f0: 110, f1: 44, dur: 0.26, drive: 5 });
      tone(b, t, mtof(33 + [0, 0, 12, 0][k % 4] + (bar >= 4 && k >= 8 ? -2 : 0)), s * 0.95, { type: 'sawtooth', peak: 0.07, cut, q: 8, shape: 5 + 8 * heat * I, bits: heat * I > 0.45 ? 6 : 0, pumped: true });
      if (k === 0 && bar % 2 === 0) pad(b, t, bar < 4 ? [57, 60, 64] : [55, 59, 62], s * 32, { peak: 0.011, a: 0.3, cut: 600 + 1200 * heat, rev: 0.3, pumped: true });
      if (k % 8 === 4) bell(b, t, mtof(81 + bar), 0.3, { peak: 0.035, ratio: 1.41, index: 3, del: 0.3, pan: 0.3 });
      if (I > 0.3 && k % 4 === 2) metal(b, t, { f: 600, peak: 0.015 + 0.02 * I, dur: 0.05, cut: 6000 });
      if (k === 2 || k === 10) press(b, t, { peak: 0.06, f: 170, pan: k === 2 ? -0.3 : 0.3 });
      if (k === 10) piston(b, t, 0.3, { peak: 0.025 + 0.03 * heat, pan: 0.35 });
      if (I > 0.45 && (k === 4 || k === 12)) snare(b, t, { peak: 0.1 });
      if (bar === 7 && k === 8) noise(b, t, s * 8, { peak: 0.05, type: 'bandpass', f: 400, sweepTo: 5000, q: 2, a: s * 7 });
      if (bar === 0 && k === 0) noise(b, t, 1.2, { peak: 0.06, type: 'lowpass', f: 5000, sweepTo: 300, rev: 0.3 });
    },
  },
  {
    id: 'wiper', name: 'Wiper', stem: 'SHAMOON', bpm: 108, gain: 0.065,
    feel: 'The harshest: a bitcrushed Locrian bass, a diminished supersaw that loses random steps, a broken kick, gated snares and a CRT degauss thoom every four bars, pistons and stray clangs. Heat adds tape stops.',
    delay: 3, step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16);
      const pat = [0, null, 0, 12, null, 0, 1, null, 0, null, null, 13, 0, null, 6, null];
      if (pat[k] != null) tone(b, t, mtof(34 + pat[k]), s * 0.9, { type: 'sawtooth', peak: 0.06, cut: 1000, cutTo: 300, q: 4, shape: 12, bits: 3, pumped: true });
      if (k === 0) b.wiped = new Set([pick([1, 3, 5, 7]), pick([9, 11, 13, 15]), Math.floor(rnd(0, 16))]);
      if (!b.wiped?.has(k)) pad(b, t, [58, 61, 64], s * 0.75, { peak: 0.012, a: 0.005, cut: 1600, spread: 20 });
      if (k === 0 && bar % 4 === 0) { tone(b, t, 60, 1.3, { peak: 0.2, glideTo: 48, a: 0.01, rev: 0.2 }); tone(b, t, 120, 1.1, { type: 'sawtooth', peak: 0.04, cut: 500, glideTo: 96 }); noise(b, t, 0.9, { peak: 0.05, type: 'lowpass', f: 220 }); }
      if ([0, 6, 10].includes(k)) kick(b, t, { peak: 0.3, f0: 100, drive: 6 });
      if (I > 0.35 && (k === 4 || k === 12)) snare(b, t, { peak: 0.11, gate: 0.18, grit: 6, bits: 4 });
      if (I > 0.5 && bar % 4 === 3 && k === 12) tone(b, t, mtof(58), s * 4, { type: 'sawtooth', peak: 0.06, cut: 1200, glideTo: 22, a: 0.01, shape: 3 });
      if (Math.random() < 0.05) noise(b, t, 0.05, { peak: 0.03, f: 3000, pan: rnd(-0.8, 0.8) });
      if (k === 8 && bar % 2 === 1) piston(b, t, 0.4, { peak: 0.045, pan: -0.3 });
      if (k === 3 || k === 13 || Math.random() < 0.06) press(b, t, { peak: 0.07, f: rnd(110, 200), pan: rnd(-0.5, 0.5) });
      if (Math.random() < 0.04) metal(b, t, { f: rnd(200, 700), peak: 0.025, dur: 0.12, cut: rnd(2000, 6000), pan: rnd(-0.8, 0.8) });
    },
  },
];

// ---------- the borrowers' own (round 4, New for all four) ----------
// They used to play other families' themes. MIRAINET (Botnet): the C&C calls and its Zombies answer at once, each a little
// late and somewhere else; heat brings more online and into lockstep. TIMEBOMB (Logic Bomb): eight bars count down over
// an F pedal whose filter burns open; the tick doubles, a fuse hisses up, a beat of nothing, and it goes off on bar 1.
// POPUPZ (Adware): a bright jingle over a minor pumping groove, its last note sticking; with heat a second ad pops up a
// tritone away and is closed. FAKEAV (Scareware): a phrygian drone and a heartbeat, a hi-lo siren cut mid-cycle, a fake
// scan beeping up to a triple alert.
THEMES.push(
  {
    id: 'botnet', name: 'Botnet', stem: 'MIRAINET', bpm: 104, gain: 0.068, trim: -0.21, first: [48, 51, 55],
    feel: 'The C&C calls and its Zombies answer at once, each a little late and somewhere else. Heat brings more of them online and pulls them into lockstep.',
    delay: 3, step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16) % 4;
      const roots = [36, 32, 39, 34], chords = [[48, 51, 55], [44, 48, 51], [51, 55, 58], [46, 50, 53]]; // Cm Ab Eb Bb
      const call = [[79, 75, 72], [80, 75, 72], [82, 79, 75], [82, 77, 74]][bar], answer = [[72, 75, 79], [72, 75, 80], [75, 79, 82], [74, 77, 82]][bar];
      if (k === 0) pad(b, t, chords[bar], s * 16, { peak: 0.015, a: 0.5, cut: 700 + I * 1200, rev: 0.4, pumped: true });
      if (k % 2 === 0) tone(b, t, mtof(roots[bar] + (k % 4 === 2 ? 12 : 0)), s * 1.6, { type: 'sawtooth', peak: 0.075, cut: 480 + I * 800, cutTo: 170, q: 6, shape: 7, pumped: true });
      // the C&C: three notes down, a beacon
      if (k === 0 || k === 3 || k === 6) lead(b, t, mtof(call[k / 3]), s * 2.4, { peak: 0.028, cut: 2200, del: 0.25, rev: 0.25 });
      // the Volley: every Zombie answers, sloppy at first, in lockstep when the fight is hot
      const zombies = 2 + Math.round(3 * I), spread = 0.045 * (1 - 0.75 * I);
      const volley = (at) => answer.forEach((m, j) => { for (let z = 0; z < zombies; z++) tone(b, at + j * s + Math.random() * spread, mtof(m + (z % 3 === 2 ? 12 : 0)), s * 0.9, { type: 'square', peak: 0.0075, cut: 3200, cutTo: 900, detune: rnd(-14, 14), pan: ((z + 0.5) / zombies - 0.5) * 1.6 }); });
      if (k === 8) volley(t);
      if (I > 0.65 && k === 12 && bar % 2 === 1) volley(t);
      // drums: a kick and the chatter of many machines
      if (k === 0 || k === 8 || (I > 0.35 && k % 4 === 0)) kick(b, t, { peak: 0.28 });
      if (I > 0.5 && (k === 4 || k === 12)) snare(b, t, { peak: 0.1 });
      if (k % 2 === 1 && Math.random() < 0.35 + 0.5 * I) tone(b, t, rnd(2400, 4200), 0.012, { type: 'square', peak: 0.012, cut: 6000, pan: rnd(-0.8, 0.8) });
      if (k % 4 === 2) noise(b, t, 0.025, { peak: 0.028, f: 8000, pan: 0.3 });
      if (k === 14 && bar % 2 === 1) press(b, t, { peak: 0.065, f: 140 });
      if (I > 0.4 && k === 6 && bar === 2) piston(b, t, 0.3, { peak: 0.035, pan: -0.4 });
    },
  },
  {
    id: 'logicbomb', name: 'Logic Bomb', stem: 'TIMEBOMB', bpm: 120, gain: 0.07, trim: -0.23, first: [53, 56, 60],
    feel: 'A clock. Eight bars count down, a bell a bar, over an F pedal whose filter burns open; the tick doubles in the last two, a fuse hisses up, a beat of nothing, and it goes off on bar 1.',
    delay: 2, step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16) % 8, fuse = (bar + k / 16) / 8;
      const chords = [[53, 56, 60], [53, 56, 60], [53, 56, 61], [53, 56, 61], [53, 58, 61], [53, 58, 61], [52, 55, 58, 60], [54, 58, 61]]; // Fm, Db/F, Bbm/F, C7, Gb/F
      const count = [84, 82, 80, 79, 77, 75, 73, 72][bar]; // the countdown, a note a bar
      const quiet = bar === 7 && k >= 13; // the beat of nothing before it goes
      if (k === 0) pad(b, t, chords[bar], s * 16, { peak: 0.014, a: 0.2, cut: 600 + 1400 * fuse, rev: 0.35, pumped: true });
      if (!quiet && k % 2 === 0) tone(b, t, mtof(29 + (k % 4 === 0 ? 0 : 12)), s * 1.7, { type: 'sawtooth', peak: 0.085, cut: 260 + (700 + 900 * I) * fuse, cutTo: 150, q: 7, shape: 6 + 6 * fuse, pumped: true });
      if (k === 0) bell(b, t, mtof(count), 1.6, { peak: 0.045, ratio: 3.5, index: 1.4, rev: 0.4, del: 0.2 });
      if (k === 8 && bar >= 4) bell(b, t, mtof(count + 12), 0.8, { peak: 0.022, ratio: 3.5, index: 1.2, rev: 0.3 });
      // the clock: tick on the beat, tock between; doubles in the last two bars, again in the last when hot
      const rate = bar >= 6 ? (I > 0.75 && bar === 7 ? 1 : 2) : I > 0.45 ? 2 : 4;
      if (!quiet && k % rate === 0) { const tick = (k / rate) % 2 === 0; metal(b, t, { f: tick ? 1700 : 1150, peak: 0.016 + 0.008 * fuse, dur: 0.035, cut: tick ? 7000 : 5000, pan: tick ? -0.3 : 0.3 }); }
      if (!quiet && (k === 0 || k === 8 || (I > 0.3 && k % 4 === 0))) kick(b, t, { peak: 0.28 + 0.04 * fuse });
      if (!quiet && I > 0.5 && (k === 4 || k === 12)) snare(b, t, { peak: 0.1 });
      if (bar === 6 && k === 0) noise(b, t, s * 29, { peak: 0.04, type: 'bandpass', f: 300, sweepTo: 6000, q: 2, a: s * 28 }); // the fuse
      if (bar === 0 && k === 0) { press(b, t, { peak: 0.1, f: 95 }); kick(b, t, { peak: 0.36, f0: 140, f1: 32, dur: 0.9, drive: 12, duck: true }); noise(b, t, 2.2, { peak: 0.07, type: 'lowpass', f: 3000, sweepTo: 120, rev: 0.6 }); tone(b, t, 55, 1.6, { peak: 0.12, glideTo: 30, a: 0.005, rev: 0.3 }); }
      if (k === 10 && bar % 2 === 1 && !quiet) press(b, t, { peak: 0.06, f: 150, pan: 0.2 });
      if (I > 0.6 && k === 14 && bar < 6) piston(b, t, 0.25, { peak: 0.03, pan: -0.4 });
    },
  },
  {
    id: 'adware', name: 'Adware', stem: 'POPUPZ', bpm: 116, gain: 0.066, trim: -0.88, first: [48, 51, 55],
    feel: 'A bright jingle on an electric piano over a minor pumping groove; its last note sticks like a skipping disc. Heat pops a second ad up a tritone away, closed after three notes.',
    delay: 3, step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16) % 4;
      const roots = [36, 32, 39, 31], chords = [[48, 51, 55], [44, 48, 51], [51, 55, 58], [43, 47, 50]]; // Cm Ab Eb G
      const jingle = [[67, 72, 75, 79, 77], [68, 72, 75, 80, 79], [70, 75, 79, 82, 84], [71, 74, 79, 83, 86]][bar], at = [0, 2, 4, 6, 10];
      if (k === 0) pad(b, t, chords[bar], s * 16, { peak: 0.013, a: 0.3, cut: 900 + I * 1000, rev: 0.35, pumped: true });
      if (k % 2 === 0) tone(b, t, mtof(roots[bar] + (k % 4 === 2 ? 12 : 0)), s * 1.5, { type: 'sawtooth', peak: 0.07, cut: 600 + I * 700, cutTo: 200, q: 5, shape: 5, pumped: true });
      // the jingle: an electric piano and a toy square an octave up
      const j = at.indexOf(k);
      if (j >= 0) {
        const last = j === 4, wrong = last && bar % 2 === 1; // the last note sags like a slowing tape
        bell(b, t, mtof(jingle[j]), last ? 1.2 : 0.6, { peak: 0.04, ratio: 1, index: 1.3, rev: 0.3, del: 0.2 });
        tone(b, t, mtof(jingle[j] + 12), s * (last ? 4 : 1.6), { type: 'square', peak: 0.012, cut: 3200, cutTo: 1200, glideTo: wrong ? mtof(jingle[j] + 11) : 0, del: 0.2 });
      }
      if (bar === 3 && (k === 11 || k === 12 || (I > 0.5 && k === 13))) bell(b, t, mtof(jingle[4]), 0.25, { peak: 0.03, ratio: 1, index: 1.3 }); // the disc skips
      // a pop-up: another ad a tritone away, closed after three notes
      if (I > 0.4 && bar % 2 === 1 && k >= 8 && k <= 12 && k % 2 === 0) tone(b, t, mtof(jingle[(k - 8) / 2 + 1] + 6 + 12), s * 1.4, { type: 'square', peak: 0.016, cut: 2600, bits: 6, pan: 0.7, del: 0.1 });
      if (I > 0.4 && bar % 2 === 1 && k === 14) noise(b, t, 0.03, { peak: 0.05, type: 'bandpass', f: 2400, q: 2, pan: 0.7 }); // closed
      if (k === 0 && bar % 3 === 0) [0, 1].forEach((n) => bell(b, t + n * s * 0.75, mtof(n ? 96 : 91), 0.5, { peak: 0.018, ratio: 3.5, index: 1, pan: -0.6 })); // an Ad spawns: ding-ding
      if (k % 4 === 0 && (I > 0.3 || k % 8 === 0)) kick(b, t, { peak: 0.27 });
      if (I > 0.45 && (k === 4 || k === 12)) snare(b, t, { peak: 0.1, grit: 5 });
      if (k % 2 === 1) tone(b, t, 5200, 0.014, { type: 'square', peak: 0.01, cut: 7000 }); // a toy hat
      if (k === 14 && bar % 2 === 0) press(b, t, { peak: 0.06, f: 150 });
    },
  },
  {
    id: 'scareware', name: 'Scareware', stem: 'FAKEAV', bpm: 84, gain: 0.075, soft: true, trim: 3.2, first: [47, 50, 54],
    feel: 'A phrygian drone and a heartbeat; a hi-lo siren that cuts out mid-cycle; a fake scan that beeps up to a triple alert, then nothing. Real blips land on the beat, bluffs flicker off it.',
    delay: 3, fb: 0.45, start(b) {
      const { ctx } = b, lp = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), sh = ctx.createWaveShaper();
      lp.type = 'lowpass'; lp.frequency.value = 380; lp.Q.value = 5; g.gain.value = 0.012; l.frequency.value = 0.07; lg.gain.value = 160; l.connect(lg).connect(lp.frequency);
      [35, 47, 48].forEach((m, j) => [-12, 12].forEach((d) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = d + j * 3; o.connect(lp); hold(b, o); }));
      sh.curve = curve(5); lp.connect(sh).connect(g); out(b, g, { rev: 0.5, pumped: true }); hold(b, l);
    },
    step(b, i, t, s, I) {
      const k = i % 16, bar = Math.floor(i / 16) % 4;
      const roots = [35, 36, 33, 31], chords = [[47, 50, 54], [48, 52, 55], [45, 48, 52], [43, 47, 50]]; // Bm C Am G: B phrygian
      if (k === 0) pad(b, t, chords[bar], s * 16, { peak: 0.012, a: 1.2, cut: 600 + I * 900, rev: 0.5, pumped: true });
      if (k === 0 || k === 6 || k === 10) tone(b, t, mtof(roots[bar]), s * (k ? 3 : 5), { type: 'sawtooth', peak: 0.08, cut: 340, q: 5, shape: 7, pumped: true });
      // the siren: hi-lo, cut dead mid-cycle
      const siren = bar === 0 || (I > 0.7 && bar === 2);
      if (siren && k < 11 && k % 2 === 0) tone(b, t, (k / 2) % 2 ? 698 : 880, s * 2, { type: 'square', peak: 0.024, cut: 2400, a: 0.01, rev: 0.4, del: 0.15, pan: -0.25 });
      if (siren && k === 11) noise(b, t, 0.02, { peak: 0.05, type: 'bandpass', f: 1800, q: 1.5 }); // cut
      // the fake scan: beeps climbing, a triple alert, and then nothing
      if (bar === 2 && k < 8) tone(b, t, mtof(71 + k * 2), s * 0.5, { type: 'square', peak: 0.014, cut: 4000, del: 0.2, pan: 0.35 });
      if (bar === 2 && k >= 8 && k <= 10) tone(b, t, 3300, s * 0.6, { type: 'square', peak: 0.02, cut: 5000, rev: 0.3, pan: 0.35 });
      // real blips on the beat, bluffs off it
      if (k % 4 === 0 && bar % 2 === 1) tone(b, t, mtof(83), s * 0.8, { type: 'triangle', peak: 0.03, rev: 0.3 });
      if (k % 4 !== 0 && bar % 2 === 1 && Math.random() < 0.18) tone(b, t, mtof(83 + (Math.random() < 0.5 ? 1 : -1)), 0.04, { type: 'square', peak: 0.012, bits: 4, pan: rnd(-0.8, 0.8) });
      if (I > 0.5 && bar === 3 && k === 0) { pad(b, t, [59, 60, 65, 66], s * 3, { peak: 0.02, a: 0.005, cut: 3000, rev: 0.7 }); metal(b, t, { f: 210, peak: 0.04, dur: 0.6, cut: 2400, rev: 0.6 }); } // a stinger
      if (I > 0.25 && (k === 0 || k === 3)) kick(b, t, { peak: 0.12 + 0.16 * I, f0: 72, f1: 34, dur: 0.42, drive: 3 });
      if (I > 0.55 && k === 8) snare(b, t, { peak: 0.07, rev: 1.3, gate: 0.28 });
      if (k === 8 && bar % 2 === 1) press(b, t, { peak: 0.055, f: 120, rev: 0.6 });
      if (I > 0.4 && k === 12 && bar === 1) piston(b, t, 0.5, { peak: 0.03, pan: rnd(-0.5, 0.5), rev: 0.5 });
    },
  });

// ---------- the bosses' own (round 4, Own theme) ----------
// A theme built from each floor boss's motif, in its family's sound, each act developing it (combat's act: the form's).
//   RELAY-KING (floor 1): the Broadcast, a station call (E A B E): relays answer a fourth up; act 2 the call hops and
//                         turns upside down; act 3 (Flood) every relay at once, fragments scattering after it.
//   SHAKEDOWN (floor 2):  the Demand, A F D C#, is the bass, under a ticking clock; act 2 a second Demand in thirds;
//                         act 3 its last note leaks into a long low boom.
//   RECURSION (floor 3):  main(), C F# E D, at three speeds; act 2 every level backwards; act 3 five frames stacked.
//   BYZANTINE (floor 4):  the Vote, a brass chorale in four voices, a stamp when it closes; act 2 one voice a semitone
//                         off (the traitor); act 3 a second choir a tritone away. On Coldline, through its 2071 hardware.
// Low brass: two detuned saws through a filter that opens on the attack and settles, a sine an octave under the bass
// voice. Not routed: it takes the act's step (A step up) and the strip's silence from the form itself.
function horn(b, t, m, dur, { peak = 0.03, a = 0.05, bright = 1, pan = 0, rev = 0.35, del = 0.12, sub = 0 } = {}) {
  const F = b.form; if (F && !F.bypass && F.mute?.has('lead')) return;
  m += F?.tr?.lead || 0;
  const { ctx } = b, f = mtof(m), fl = ctx.createBiquadFilter(), g = ctx.createGain(); g.gain.value = 0;
  const c0 = Math.max(120, f * 1.4), c1 = Math.min(5200, f * (3.5 + 4 * bright));
  fl.type = 'lowpass'; fl.Q.value = 1.4;
  fl.frequency.setValueAtTime(c0, t); fl.frequency.exponentialRampToValueAtTime(c1, t + a + 0.07); fl.frequency.exponentialRampToValueAtTime(Math.max(c0, c1 * 0.5), t + a + Math.min(0.5, dur));
  for (const d of [-7, 7]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.12); }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + Math.max(a, dur * 0.75)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
  fl.connect(g); out(b, g, { rev, del, pan });
  if (sub) { const o = ctx.createOscillator(), sg = ctx.createGain(); o.frequency.value = f / 2; sg.gain.value = 0; sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(peak * sub, t + 0.04); sg.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1); o.connect(sg); out(b, sg, { pumped: true }); o.start(t); o.stop(t + dur + 0.12); }
}
const actOf = (F) => F?.act ?? 0;

// ---------- RELAY-KING: the Broadcast ----------
const CALL = [[0, 0, 3], [3, 5, 3], [6, 7, 2], [8, 12, 7]]; // step, semitones over the root, steps held: E A B E
const INV = [[0, 0, 3], [3, -5, 3], [6, -7, 2], [8, -12, 7]]; // upside down
function callAt(b, k, t, s, root, shape, voice, o = {}) {
  for (const [at, iv, len] of shape) if (at === k) {
    const m = root + iv;
    if (voice === 'lead') lead(b, t, mtof(m), s * len, { peak: o.peak ?? 0.03, cut: 2200, del: o.del ?? 0.3, rev: 0.3, pan: o.pan || 0 });
    else if (voice === 'bell') bell(b, t, mtof(m), s * len + 0.6, { peak: o.peak ?? 0.032, ratio: 2, index: 1.6, rev: 0.4, del: 0.25, pan: o.pan || 0 });
    else horn(b, t, m, s * len, { peak: o.peak ?? 0.034, pan: o.pan || 0, sub: o.sub || 0 });
  }
}
function fragments(b, k, t, s, root) { if (k >= 11 && k <= 15 && Math.random() < 0.6) bell(b, t, mtof(root + 12 + (Math.random() < 0.5 ? 0 : 7)), 0.3, { peak: 0.016, ratio: 2, index: 1, pan: rnd(-0.9, 0.9), del: 0.2 }); }
// ---------- SHAKEDOWN: the Demand ----------
const DEMAND = [[57, 53, 50, 49], [53, 50, 46, 45], [55, 50, 46, 45], [57, 53, 50, 49]]; // the ransomware's bars Dm Bb Gm A
const D_AT = [0, 4, 6, 8], D_LEN = [4, 2, 2, 7];
function demand(b, k, t, s, bar, { up = 0, peak = 0.036, pan = 0, leak = false } = {}) {
  const j = D_AT.indexOf(k); if (j < 0) return;
  const m = DEMAND[bar][j] + up, len = leak && j === 3 ? 16 : D_LEN[j];
  horn(b, t, m, s * len, { peak: j === 0 ? peak * 1.15 : peak, pan, sub: up ? 0 : 0.5, rev: 0.4, bright: j === 0 ? 1.4 : 1 });
  if (j === 0 && !up) metal(b, t, { f: 95, peak: 0.03, dur: 0.5, cut: 1400, rev: 0.5 }); // the slam under its first note
  if (leak && j === 3 && !up) { kick(b, t, { peak: 0.2, f0: 70, f1: 28, dur: 1.6, drive: 3, duck: false, rev: 0.4 }); noise(b, t, s * 14, { peak: 0.03, type: 'lowpass', f: 900, sweepTo: 90, a: 0.2, rev: 0.5 }); }
}
// ---------- RECURSION: main() ----------
const MAIN = [0, 6, 4, 2]; // C F# E D
const RET = [2, 4, 6, 0];
// ---------- BYZANTINE: the Vote ----------
const CHORALE = [[50, 57, 62, 65], [46, 58, 62, 65], [43, 58, 62, 67], [45, 57, 61, 64]]; // Dm Bb Gm A in four voices
const SOP2 = [69, 69, 70, 64]; // the top voice's second note, half a bar in
function chorale(b, k, t, s, bar, { len = 8, traitor = -1, fork = false, gain = 1 } = {}) {
  if (k !== 0 && k !== 8) return;
  const v = CHORALE[bar].slice(); if (k === 8) v[3] = SOP2[bar];
  const voices = k === 8 ? [3] : [0, 1, 2, 3];
  for (const n of voices) horn(b, t, v[n] + (n === traitor ? 1 : 0), s * (k === 8 ? len : n === 3 ? 8 : 16) - 0.02, { peak: (n === 0 ? 0.02 : 0.014) * gain * (n === traitor ? 1.5 : 1), pan: n === traitor ? 0.8 : (n - 1.5) * 0.25, sub: n === 0 ? 0.5 : 0, rev: 0.45, a: 0.08, bright: 0.8 });
  if (fork) for (const n of voices) horn(b, t + s, v[n] + 6, s * (k === 8 ? len : n === 3 ? 7 : 15), { peak: 0.009 * gain, pan: -0.7, rev: 0.5, a: 0.08, bright: 0.7 });
}
const stamp = (b, t) => { press(b, t, { peak: 0.08, f: 110 }); metal(b, t, { f: 140, peak: 0.04, dur: 0.4, cut: 1500, rev: 0.4 }); };
export const BOSS_THEMES = {
  relayking: {
    id: 'relayking', name: 'RELAY-KING', stem: 'RELAY', trim: -0.77, first: [52, 57, 59], bpm: 112, gain: 0.07, delay: 3,
    feel: 'Sus chords on the call’s roots (E A C B); the bass plays the call’s rhythm; the call on a lead every other bar, relays entering behind it a fourth up as the fight heats.',
    step(b, i, t, s, I) {
      const F = b.form, k = i % 16, bar = Math.floor(i / 16) % 4, act = actOf(F);
      const roots = [28, 33, 24, 35], r = roots[bar], top = r + 36;
      if (k === 0) pad(b, t, [r + 24, r + 29, r + 31], s * 16, { peak: 0.015, a: 0.4, cut: 700 + I * 1100, rev: 0.4, pumped: true });
      const bassAt = [0, 3, 6, 8, 10, 12, 14], bassIv = [0, 5, 7, 12, 0, 12, 0], j = bassAt.indexOf(k);
      if (j >= 0) tone(b, t, mtof(r + bassIv[j]), s * 1.6, { type: 'sawtooth', peak: 0.075, cut: 500 + I * 600, cutTo: 180, q: 5, shape: 6, pumped: true });
      const relays = 1 + (I > 0.35) + (I > 0.65);
      if (act === 2) { callAt(b, k, t, s, top, CALL, 'lead', { peak: 0.028 }); callAt(b, k, t, s, top + 5, CALL, 'bell', { pan: 0.6, peak: 0.022 }); callAt(b, k, t, s, top - 12, CALL, 'horn', { peak: 0.022, sub: 0.3 }); fragments(b, k, t, s, top); }
      else if (bar % 2 === 0) {
        if (act === 1 && bar === 2) callAt(b, k, t, s, top - 12, INV, 'horn', { sub: 0.4 }); else callAt(b, k, t, s, top, CALL, 'lead');
      } else for (let n = 1; n < relays + 1; n++) { const lag = 3 * (n - 1); if (k >= lag) callAt(b, k - lag, t, s, top + [0, 5, -7, 12][n], act === 1 ? INV : CALL, 'bell', { pan: n % 2 ? 0.55 : -0.55, peak: 0.026 / n ** 0.5 }); }
      if (k === 0 || k === 8 || (I > 0.4 && k % 4 === 0)) kick(b, t, { peak: 0.28 });
      if (k % 4 === 2) noise(b, t, 0.03, { peak: 0.03, f: 8000, pan: 0.3 });
      if (I > 0.5 && (k === 4 || k === 12)) snare(b, t, { peak: 0.1 });
      if (k === 14 && bar === 3) press(b, t, { peak: 0.06, f: 160 });
    },
    B: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true },
  },
  shakedown: {
    id: 'shakedown', name: 'SHAKEDOWN', stem: 'DEMAND', trim: 0.29, first: [50, 53, 57], bpm: 100, gain: 0.068, delay: 3,
    feel: 'The Demand is the bass: A F D C# a bar each, a lament under a ticking clock and a countdown bell; the Demand on low brass at each section, the Lockbox’s clank on the last beat.',
    step(b, i, t, s, I) {
      const F = b.form, k = i % 16, bar = Math.floor(i / 16) % 4, act = actOf(F);
      const roots = [33, 29, 26, 25], chords = [[50, 53, 57], [53, 57, 60], [50, 53, 57], [49, 52, 57]];
      if (k === 0) pad(b, t, chords[bar], s * 16, { peak: 0.015, a: 0.5, cut: 800 + I * 1300, rev: 0.4, pumped: true });
      if (k % 2 === 0) tone(b, t, mtof(roots[bar] - (k % 4 === 0 ? 0 : -12)), s * 1.7, { type: 'sawtooth', peak: 0.08, cut: 420 + I * 900, cutTo: 160, q: 7, shape: 9, pumped: true });
      if (k % 2 === 0) { noise(b, t, 0.02, { peak: k % 4 === 0 ? 0.05 : 0.03, f: 8000, pan: k % 4 === 0 ? -0.35 : 0.35 }); tone(b, t, k % 4 === 0 ? 2100 : 1500, 0.025, { peak: 0.018, type: 'square', cut: 3000, pan: k % 4 === 0 ? -0.35 : 0.35 }); }
      if (k === 0) bell(b, t, mtof([86, 85, 84, 83][bar]), 1.2, { peak: 0.026, ratio: 3.5, index: 1.2, rev: 0.4, pan: -0.3 });
      const head = F?.secBar === 0 || F?.secBar === 4 || act === 2;
      if (head && F?.sec !== 'BK') { const D = [[69, 65, 62, 61], [72, 69, 65, 60], [69, 65, 62, 61], [69, 64, 61, 57]]; const j = D_AT.indexOf(k); if (j >= 0) { horn(b, t, D[bar][j] - 12, s * (act === 2 && j === 3 ? 12 : D_LEN[j]), { peak: 0.034, sub: 0.5, bright: j ? 1 : 1.4 }); if (act >= 1) horn(b, t, D[bar][j] - 9, s * D_LEN[j], { peak: 0.024, pan: 0.45 }); if (j === 0) metal(b, t, { f: 95, peak: 0.03, dur: 0.5, cut: 1400, rev: 0.5 }); if (act === 2 && j === 3) kick(b, t, { peak: 0.2, f0: 70, f1: 28, dur: 1.4, drive: 3, duck: false, rev: 0.4 }); } }
      if (F?.sec === 'BK' && F?.secBar === 0) demand(b, k, t, s, 0, { peak: 0.026 });
      if (I > 0.25 ? k % 4 === 0 : k === 0) kick(b, t, { peak: 0.3 });
      if (k === 12) metal(b, t, { f: 130, peak: 0.04, dur: 0.2, cut: 1300, pan: 0.3 }); // the Lockbox
      if (k === 10 || (I > 0.5 && k === 3)) press(b, t, { peak: 0.065, pan: 0.2 });
      if (I > 0.5 && (k === 4 || k === 12)) snare(b, t, { peak: 0.11 });
      if (I > 0.4 && k % 2 === 1) tone(b, t, mtof(chords[bar][(k >> 1) % 3] + 24), s * 0.8, { type: 'square', peak: 0.018, cut: 2200, cutTo: 600, del: 0.3, pan: 0.25 });
    },
    B: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true },
  },
  recursion: {
    id: 'recursion', name: 'RECURSION', stem: 'FRAMES', trim: -0.41, soft: true, bpm: 76, gain: 0.12, delay: 4, fb: 0.5,
    feel: 'main() at three speeds at once: a bar a note in the low brass, a beat a note on glass, a sixteenth a note far above when the fight heats. Act 2 plays every level backwards; act 3 stacks five frames.',
    start: (b) => FIGHT_THEMES.ghostroot.start(b), // the Ghostroot's grinding drone
    step(b, i, t, s, I) {
      const F = b.form, k = i % 16, bar = Math.floor(i / 16) % 4, act = actOf(F);
      const shape = act === 1 ? RET : MAIN, off = shape[bar];
      if (k === 0 && F?.sec !== 'BK') horn(b, t, 48 + off, s * 15.5, { peak: 0.028, sub: 0.7, rev: 0.6, bright: 0.5 });
      if (k % 4 === 0) { const m = 72 + off + shape[k / 4]; bell(b, t, mtof(m), 1.8, { peak: 0.032, ratio: 3.5, index: 1.6, rev: 0.6, del: 0.3, pan: -0.3 }); if (act === 2) [4, 8].forEach((up, n) => bell(b, t + s * (n + 1) * 0.5, mtof(m + up), 1.4, { peak: 0.02 / (n + 1), ratio: 3.5, index: 1.4, rev: 0.6, pan: n ? 0.6 : 0.3 })); }
      if (I > 0.35) bell(b, t, mtof(96 + off + shape[k >> 2] + shape[k % 4]), 0.25, { peak: 0.008 + 0.006 * I, ratio: 2.76, index: 0.8, del: 0.35, pan: ((k % 4) - 1.5) * 0.4 });
      if (k === 0 && bar % 2 === 0 && Math.random() < 0.5) noise(b, t, s * 12, { peak: 0.022, type: 'bandpass', f: 300, sweepTo: 2400, q: 18, a: s * 4, rev: 0.8, pan: rnd(-0.6, 0.6) });
      if (I > 0.25 && (k === 0 || k === 3)) kick(b, t, { peak: 0.12 + 0.16 * I, f0: 70, f1: 32, dur: 0.45, drive: 2 });
      if (I > 0.55 && k === 8) snare(b, t, { peak: 0.06, rev: 1.4, gate: 0.3 });
      if (k === 0 && bar % 2 === 1) press(b, t, { peak: 0.06, f: 110, rev: 0.9 });
      if (I > 0.65 && Math.random() < 0.06) tone(b, t, rnd(900, 3200), 0.05, { type: 'square', peak: 0.014, bits: 4, del: 0.4, pan: rnd(-0.8, 0.8) });
    },
    B: { bars: [2, 3, 0, 1, 2, 3, 0, 1], half: false }, A2: { keys: 12 },
  },
  byzantine: {
    id: 'byzantine', name: 'BYZANTINE', stem: 'COUNCIL', trim: 0.27, bpm: 100, gain: 0.07, delay: 3,
    feel: 'The chorale is the harmony: four brass voices a bar, a driven bass on its lowest, a march on the snare, the Vote’s stamp every fourth bar. Act 2 a traitor voice a semitone off; act 3 a second choir a tritone away.',
    step(b, i, t, s, I) {
      const F = b.form, k = i % 16, bar = Math.floor(i / 16) % 4, act = actOf(F);
      const traitor = act >= 1 ? 1 + ((bar + (F?.secBar || 0)) % 3) : -1;
      chorale(b, k, t, s, bar, { traitor, fork: act === 2, gain: 0.9 });
      if (k % 2 === 0) tone(b, t, mtof(CHORALE[bar][0] - 12 + (k % 4 === 2 ? 12 : 0)), s * 1.7, { type: 'sawtooth', peak: 0.075, cut: 420 + I * 800, cutTo: 160, q: 6, shape: 8, pumped: true });
      if (k % 2 === 0) noise(b, t, 0.02, { peak: k % 4 === 0 ? 0.045 : 0.028, f: 8000, pan: k % 4 === 0 ? -0.35 : 0.35 });
      if (k === 0 || k === 8 || (I > 0.3 && k % 4 === 0)) kick(b, t, { peak: 0.29 });
      if (I > 0.3 && (k === 4 || k === 12)) snare(b, t, { peak: 0.1 });
      if (I > 0.6 && bar === 2 && k >= 12) snare(b, t, { peak: 0.05 + 0.012 * (k - 12) }); // a march roll into the vote
      if (bar === 3 && k === 12) stamp(b, t);
      if (k === 6 && bar % 2 === 0) press(b, t, { peak: 0.055, f: 150, pan: -0.2 });
      if (I > 0.6 && (k === 0 || k === 8)) lead(b, t, mtof((k ? SOP2[bar] : CHORALE[bar][3]) + 12), s * 7, { peak: 0.024, cut: 2000, del: 0.3, rev: 0.4, pan: 0.3 });
    },
    B: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true },
  },
};

// ---------- the floor under the theme ----------
const flt = (ctx, type, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
// A note's gain, silent until its envelope starts: a new GainNode at 1 lets a full-level sample through when a note
// lands on a sample boundary (sound.mjs does the same).
const silent = (ctx) => { const g = ctx.createGain(); g.gain.value = 0; return g; };
export const amp = (ctx, v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
const loopNoise = (ctx, hold) => { const n = ctx.createBufferSource(); n.buffer = noiseOf(ctx); n.loop = true; n.loopStart = Math.random(); hold(n); return n; };
export const lfo = (ctx, param, rate, depth, hold) => { const o = ctx.createOscillator(), g = amp(ctx, depth); o.frequency.value = rate; o.connect(g).connect(param); hold(o); };
// The theme through an old floor's own hardware: fewer bits, the small speaker's band, a tape's wobble, its hiss and hum.
export const ERAS = {
  4: { bits: 10, band: [70, 6500], wow: [0.35, 6], flutter: [6, 1.5], hiss: 0.0002, hum: 0, gain: 1 }, // Coldline, 2071
  8: { bits: 6, band: [160, 3000], wow: [0.55, 16], flutter: [7, 4], hiss: 0.0006, hum: 0.0005, gain: 1.35 }, // gain: as loud as the theme // Bedrock, 2041
};
export function eraChain(ctx, from, to, E, hold) {
  const crushed = ctx.createWaveShaper(); crushed.curve = crush(2 ** (E.bits - 1));
  const dl = ctx.createDelay(0.1); dl.delayTime.value = 0.02; // a drifting delay: the tape's wow and flutter
  const cents = (c, f) => (2 ** (c / 1200) - 1) / (2 * Math.PI * f); // the delay's swing that bends the pitch by c cents
  lfo(ctx, dl.delayTime, E.wow[0], cents(E.wow[1], E.wow[0]), hold); lfo(ctx, dl.delayTime, E.flutter[0], cents(E.flutter[1], E.flutter[0]), hold);
  const hp = flt(ctx, 'highpass', E.band[0]), lp = flt(ctx, 'lowpass', E.band[1]), lp2 = flt(ctx, 'lowpass', E.band[1]);
  from.connect(amp(ctx, 0.5)).connect(crushed).connect(amp(ctx, 2)).connect(dl).connect(hp).connect(lp).connect(lp2).connect(amp(ctx, E.gain)).connect(to);
  if (E.hiss) { const g = amp(ctx, E.hiss); loopNoise(ctx, hold).connect(flt(ctx, 'highpass', 2000)).connect(g).connect(to); }
  if (E.hum) { const o = ctx.createOscillator(), g = amp(ctx, E.hum); o.frequency.value = 50; o.connect(g).connect(to); hold(o); }
}
export const FIGHT_THEMES = Object.fromEntries([...THEMES, ...Object.values(BOSS_THEMES), ...SPRAWL_THEMES].map((t) => [t.id, t]));
// Each theme's first chord, swelling in under the boot ahead of bar 1 (Carry). A theme that opens on a drone has none.
const FIRST = { ransomware: [50, 53, 57, 62], worm: [52, 55, 59], trojan: [45, 48, 52], cryptominer: [57, 60, 64], wiper: [58, 61, 64] };
for (const [id, ch] of Object.entries(FIRST)) FIGHT_THEMES[id].first = ch;

// ---------- the router: every voice a step calls, sorted into a layer ----------
// A bus with a form (playTheme) mutes or transposes each call by its layer and remembers the last chord for the hang;
// one without plays as written. A voice called from inside another (a kick's click, a snare's body) is the caller's.
export const LAYERS = ['drums', 'press', 'bass', 'pad', 'keys', 'lead'];
const byTone = (a) => (a[3]?.pumped ? 'bass' : a[2] < 0.06 ? 'drums' : 'keys'); // tone(bus, t, f, dur, opts)
export const LAYER_OF = { kick: 'drums', snare: 'drums', metal: 'drums', noise: 'drums', press: 'press', pad: 'pad', lead: 'lead', bell: 'keys', tone: byTone };
const R = (st) => 2 ** (st / 12);
function transpose(name, a, st) {
  const r = R(st), o = a[3] && typeof a[3] === 'object' ? { ...a[3] } : a[3];
  if (name === 'pad') return [a[0], a[1].map((m) => m + st), a[2], a[3]];
  if (name === 'tone') { if (o?.glideTo) o.glideTo *= r; if (o?.glideFrom) o.glideFrom *= r; return [a[0], a[1] * r, a[2], o]; }
  if (name === 'lead') { if (o?.from) o.from *= r; return [a[0], a[1] * r, a[2], o]; }
  if (name === 'bell') return [a[0], a[1] * r, a[2], a[3]];
  return a;
}
let depth = 0;
function routed(name, f) {
  return function (bus, ...a) {
    const F = bus.form;
    if (!F || depth) return f(bus, ...a);
    if (!F.bypass) {
      const layer = typeof LAYER_OF[name] === 'function' ? LAYER_OF[name](a) : LAYER_OF[name];
      if (F.mute.has(layer)) return;
      const st = F.tr[layer] || 0;
      if (st) a = transpose(name, a, st);
    }
    if (name === 'pad' && a[1].length >= 3) F.chord = a[1].slice();
    depth++;
    try { return f(bus, ...a); } finally { depth--; }
  };
}

// ---------- the form (the designer's pick, Form) ----------
// 32 bars from the theme's own material: A (as written), A2 (revoiced), B (its bars reordered, half time once the
// fight is hot), a 4-bar break (heat 0, a riser) and a 4-bar turn (hot), with fills from its own drums and a crash on
// each section's first bar. Each act starts again from A's bar 1, a semitone up (A step up).
const CLOCK = [['A', 8], ['A2', 8], ['B', 8], ['BK', 4], ['TN', 4]];
// B: which of the theme's bars play, in order; or a key shift where its bars don't change chord.
export const B_OF = {
  ransomware: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true }, // Gm A Gm A Bb Bb Gm A
  worm: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true },
  trojan: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true },
  cryptominer: { bars: [4, 5, 6, 7, 4, 5, 6, 7], half: true }, // the rig's hot half, twice
  wiper: { tr: 1, half: false }, // a semitone up: its bars don't change chord
  ghostroot: { keys: 12, half: false }, // the bells an octave up
};
// A2: the same bars revoiced (no new layers, so the fight's heat still builds): the pad an octave up, unless named here.
export const A2_OF = { ghostroot: { keys: -12 }, wiper: { pad: -12 } };
// The borrowers' and the bosses' own.
Object.assign(B_OF, {
  botnet: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true },
  logicbomb: { bars: [2, 3, 2, 3, 6, 7, 6, 7], half: true },
  adware: { bars: [2, 3, 2, 3, 1, 1, 2, 3], half: true },
  scareware: { bars: [1, 3, 1, 3, 2, 1, 0, 3], half: false },
});
A2_OF.scareware = { keys: -12 };
for (const th of Object.values(BOSS_THEMES)) { B_OF[th.id] = th.B; if (th.A2) A2_OF[th.id] = th.A2; }
const HEAT_OF = { A: (h) => h, A2: (h) => h, B: (h) => h, BK: () => 0, TN: (h) => Math.min(1, h + 0.2) };
// The same fight plays the same fills: a small seeded random.
export const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const SHORT = {
  roll: (b, t, s, p) => { kick(b, t, { peak: 0.26 * p }); for (let n = 0; n < 4; n++) snare(b, t + n * s, { peak: (0.05 + 0.02 * n) * p }); },
  stagger: (b, t, s, p) => { kick(b, t, { peak: 0.28 * p }); kick(b, t + s, { peak: 0.22 * p, f0: 150 }); snare(b, t + 2 * s, { peak: 0.1 * p }); press(b, t + 3 * s, { peak: 0.07 * p }); },
  flam: (b, t, s, p) => { snare(b, t, { peak: 0.07 * p }); snare(b, t + 0.03, { peak: 0.09 * p }); kick(b, t + s, { peak: 0.24 * p }); snare(b, t + 2 * s, { peak: 0.1 * p }); snare(b, t + 3 * s, { peak: 0.12 * p }); },
  stutter: 'stutter', // the last beat's drums again, twice: a stuck buffer
  gap: 'gap', // everything but the pad drops for the last two steps
};
const LONG = {
  roll8: (b, t, s, p) => { for (let n = 0; n < 8; n++) { if (n < 4 && n % 2) continue; snare(b, t + n * s, { peak: (0.04 + 0.011 * n) * p }); } kick(b, t, { peak: 0.26 * p }); noise(b, t, s * 8, { peak: 0.035 * p, type: 'bandpass', f: 300, sweepTo: 4500, q: 2, a: s * 7.5, rev: 0.3 }); },
  toms: (b, t, s, p) => { for (let n = 0; n < 8; n++) { if (n % 3 === 2) snare(b, t + n * s, { peak: 0.08 * p }); else kick(b, t + n * s, { peak: 0.2 * p, f0: 230 - 18 * n, f1: 95 - 7 * n, dur: 0.2, drive: 4, duck: false, rev: 0.2 }); } },
  stutter8: 'stutter8',
  drop: (b, t, s, p) => { for (const n of [6, 7]) snare(b, t + n * s, { peak: (0.09 + 0.02 * (n - 6)) * p }); },
};
const crash = (b, t, p = 1) => { noise(b, t, 1.6, { peak: 0.03 * p, type: 'highpass', f: 5200, a: 0.002, rev: 0.5 }); noise(b, t, 0.25, { peak: 0.028 * p, type: 'bandpass', f: 2800, q: 0.6 }); press(b, t, { peak: 0.05 * p }); };
const riser = (b, t, dur, p = 1) => noise(b, t, dur, { peak: 0.035 * p, type: 'bandpass', f: 250, sweepTo: 5000, q: 2, a: Math.max(0.05, dur - 0.04), rev: 0.4 });
const hang = (b, t, chord, dur) => pad(b, t, chord, dur, { peak: 0.018, a: 0.03, cut: 1600, cutTo: 260, rev: 0.7, del: 0.2 });
const NOT_DRUMS = new Set(LAYERS.filter((l) => l !== 'drums'));

// A theme's form, bar by bar as the fight plays it (it never knows how long an act runs). next(heat) is the next bar:
// its section, the theme bar it plays (j0), each layer's shift, and per step (0-15) the calls: [j, mute], the fills first.
export function createForm(id, seed = 1) {
  const B = B_OF[id] || B_OF.ransomware, a2 = A2_OF[id] || { pad: 12 }, rnd = seeded(seed);
  const p = FIGHT_THEMES[id]?.soft ? 0.55 : 1; // fills at the theme's own drum level
  const plain = !!FIGHT_THEMES[id]?.plain; // its sections and breaks, no fills, crashes, risers or half time
  let act = 0, n = -1, ci = 0, secBar = -1, lastFill = '';
  const pickFill = (set) => { const keys = Object.keys(set).filter((k) => k !== lastFill), k = keys[Math.floor(rnd() * keys.length)]; lastFill = k; return k; };
  return {
    get act() { return act; },
    newAct() { act++; n = -1; ci = 0; secBar = -1; },
    restart() { n = -1; ci = 0; secBar = -1; }, // bar 1 again, the same act (the opening strip)
    next(h) {
      n++; secBar++;
      if (secBar >= CLOCK[ci][1]) { ci = (ci + 1) % CLOCK.length; secBar = 0; }
      const sec = CLOCK[ci][0], nextSec = secBar + 1 >= CLOCK[ci][1] ? CLOCK[(ci + 1) % CLOCK.length][0] : sec;
      const tr = { bass: act, pad: act, keys: act, lead: act }, mute = new Set();
      let j0 = n, half = false;
      if (sec === 'B') {
        if (B.bars) j0 = B.bars[secBar % B.bars.length];
        if (B.tr) for (const k of ['bass', 'pad', 'keys', 'lead']) tr[k] += B.tr;
        if (B.keys) tr.keys += B.keys;
        half = !plain && B.half && h >= 0.5; // half time once the theme has its backbeat to halve
      }
      if (sec === 'A2') for (const [k, v] of Object.entries(a2)) tr[k] += v;
      const pf = p * (0.55 + 0.45 * h); // fills grow with the fight
      if (sec === 'BK' || half) mute.add('drums');
      let fill = null, from = 16;
      if (sec !== 'BK' && !plain) { if (nextSec !== sec) { fill = pickFill(LONG); from = 8; } else if (secBar % 4 === 3) { fill = pickFill(SHORT); from = 12; } }
      const steps = Array.from({ length: 16 }, () => []), extras = Array.from({ length: 16 }, () => []);
      for (let k = 0; k < 16; k++) {
        const m = new Set(mute);
        if (fill && k >= from) {
          m.add('drums');
          if (fill === 'gap' && k >= 14) ['bass', 'keys', 'lead', 'press'].forEach((l) => m.add(l));
          if (fill === 'drop' && k >= 8 && k < 14) ['drums', 'bass', 'keys', 'lead', 'press'].forEach((l) => m.add(l));
        }
        steps[k].push([j0 * 16 + k, m]);
        if (fill && k >= from && (fill === 'stutter' || fill === 'stutter8')) { const st = fill === 'stutter', src = from - (st ? 4 : 8) + ((k - from) % (st ? 2 : 4)); steps[k].push([j0 * 16 + src, NOT_DRUMS]); }
      }
      if (half) { extras[0].push((b, t) => kick(b, t, { peak: 0.3 * p, f0: 110, f1: 36, dur: 0.5 })); extras[8].push((b, t) => snare(b, t, { peak: 0.12 * p, rev: 1.2, gate: 0.3 })); }
      if (typeof SHORT[fill] === 'function') extras[from].push((b, t, s) => SHORT[fill](b, t, s, pf));
      if (typeof LONG[fill] === 'function') extras[from].push((b, t, s) => LONG[fill](b, t, s, pf));
      if (!plain && n > 0 && secBar === 0) extras[0].push((b, t) => crash(b, t, pf));
      if (!plain && sec === 'BK' && secBar === 2) extras[0].push((b, t, s) => riser(b, t, s * 32, p));
      return { sec, secBar, n, act, tr, fill, heat: HEAT_OF[sec], steps, extras };
    },
  };
}

const AHEAD = 1; // seconds of notes scheduled ahead: a part breaking holds the page up long enough that 0.4 s ran dry and the music dropped out
// Carry: on the boot the theme's fader comes up with the virus's picture and its first chord swells in; bar 1 lands with
// the board (bootfx.mjs BOOT: virus, board).
export const CARRY = { virus: 0.34, swell: 1.2, board: 1.79 };
// Thin: while you're under a quarter of your bar the theme loses its top and dips 1.5 dB, and gets them back.
export const THIN = { under: 0.25, cut: 1400, gain: 0.84, in: 0.6, out: 0.8 };

// Play a theme into dest in its form. Returns { id, floor, setHeat(0-1), actBreak(ms), win(), cut(), low(bool), stop(fade) },
// or null for a family with no theme. While the page is hidden nothing new is scheduled (timers there run late).
//   carry   the boot's entrance (CARRY); otherwise it fades in over fadeIn.
//   actBreak(ms)  a boss's act ends: the groove cuts, the factory floor holds, a riser under the refill, and the next act
//           lands on bar 1 a semitone up, ms later (actbreak.mjs actBreakMs).
//   win()   the drums stop, the last chord hangs 6 s and closes; cut() the losing hit cuts it in 60 ms.
export function playTheme(ctx, dest, id, { level = 1, fadeIn = 3, heat = 0.2, floor = null, carry = false, entrance = false, seed = Math.floor(Math.random() * 2 ** 31) } = {}) {
  const th = FIGHT_THEMES[id];
  if (!th) return null;
  const s = 60 / th.bpm / 4, main = makeBus(ctx, dest, s * (th.delay || 3), th.fb ?? 0.4, floor, !!th.clean), g = main.fader.gain, t0 = ctx.currentTime;
  const full = th.gain * level * 10 ** ((th.trim || 0) / 20);
  // The notes go through a gate of their own (the strip and the win cut them); held drones, the hiss and the rumble don't.
  const notes = { ctx, main, held: main.held, form: { mute: new Set(), tr: {}, chord: null } };
  for (const k of ['dry', 'pump', 'rev', 'del']) { notes[k] = ctx.createGain(); notes[k].connect(main[k]); }
  const gate = (v, at, ramp) => { for (const k of ['dry', 'pump', 'rev', 'del']) { const p = notes[k].gain; p.cancelScheduledValues(at); p.setValueAtTime(p.value, at); p.linearRampToValueAtTime(v, at + ramp); } };
  const F = notes.form, form = createForm(id, seed);
  let next = t0 + 0.05;
  if (carry) {
    g.setValueAtTime(0, t0); g.setValueAtTime(0, t0 + CARRY.virus); g.linearRampToValueAtTime(full, t0 + CARRY.virus + CARRY.swell);
    if (th.first) pad(main, t0 + CARRY.virus, th.first, CARRY.board - CARRY.virus + 0.3, { peak: 0.016, a: CARRY.swell, cut: 500, cutTo: 1100, rev: 0.4 });
    next = t0 + CARRY.board;
  } else { g.setValueAtTime(0, t0); g.linearRampToValueAtTime(full, t0 + fadeIn); }
  th.start?.(main);
  let bar = null, k = 16, held = false, stopped = false, done = null;
  const run = (horizon) => {
    while (!held && next < horizon) {
      if (k >= 16) { bar = form.next(heat); k = 0; }
      F.bypass = true;
      for (const play of bar.extras[k]) play(notes, next, s);
      F.bypass = false;
      Object.assign(F, { tr: bar.tr, sec: bar.sec, secBar: bar.secBar, act: bar.act, n: bar.n });
      for (const [j, mute] of bar.steps[k]) { F.mute = mute; th.step(notes, j, next, s, bar.heat(heat)); }
      k++; next += s;
    }
  };
  const tick = () => {
    if (typeof document !== 'undefined' && document.hidden) { if (!held) next = ctx.currentTime + 0.05; return; }
    if (!held && next < ctx.currentTime) next = ctx.currentTime + 0.02;
    run(ctx.currentTime + AHEAD);
  };
  const timer = setInterval(tick, 25);
  tick();
  // Thin: a lowpass and a gain after the fader.
  const thinLp = ctx.createBiquadFilter(), thinG = ctx.createGain();
  thinLp.type = 'lowpass'; thinLp.frequency.value = 18000; thinLp.Q.value = 0.5;
  main.fader.disconnect(); main.fader.connect(thinG).connect(thinLp).connect(dest);
  let low = false, resume = null;
  // A boss's entrance: after the swell the theme waits for act 1's strip (actBreak with open), then lands on bar 1; with
  // no strip (Motion off) it lands a moment after the board.
  if (entrance) { held = true; resume = setTimeout(() => { if (stopped || !held) return; held = false; if (next < ctx.currentTime) next = ctx.currentTime + 0.02; tick(); }, (CARRY.board + 0.6) * 1000); }
  const end = (after) => { clearTimeout(resume); setTimeout(() => { clearInterval(timer); main.held.forEach((n) => { try { n.stop(); } catch {} }); thinLp.disconnect(); }, after * 1000); };
  return {
    id,
    floor,
    get act() { return form.act; },
    get done() { return done; },
    setHeat(h) { heat = Math.max(0, Math.min(1, h)); },
    // open: act 1's strip at the boss's entrance (or a fight's opening act): the theme holds the same way, and lands
    // on bar 1 of act 1 in its own key. tail: the riser's length (the strip's fade or refill).
    actBreak(ms, { open = false, tail = Math.max(0.3, ms / 1000 - 5.9) } = {}) {
      if (stopped) return;
      const t = ctx.currentTime, back = t + ms / 1000;
      gate(0, t, 0.03); held = true;
      riser(main, back - tail, tail, 1);
      clearTimeout(resume);
      resume = setTimeout(() => { if (stopped) return; if (open) form.restart(); else form.newAct(); bar = null; k = 16; next = back; gate(1, back - 0.01, 0.01); held = false; tick(); }, Math.max(0, (back - AHEAD - ctx.currentTime) * 1000));
    },
    win() {
      if (stopped) return;
      stopped = true; held = true; done = 'win';
      const t = ctx.currentTime;
      gate(0, t, 0.03);
      hang(main, t, F.chord || [48, 54, 60].map((m) => m + form.act), 6);
      g.cancelScheduledValues(t + 2); g.setValueAtTime(full, t + 2); g.linearRampToValueAtTime(0, t + 6.4); // its own entrance finishes first
      end(6.7);
    },
    cut() {
      if (stopped) return;
      stopped = true; held = true; done = 'cut';
      const t = ctx.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + 0.06);
      end(0.3);
    },
    low(on) {
      if (!!on === low || stopped) return;
      low = !!on;
      const t = ctx.currentTime, f = thinLp.frequency, v = thinG.gain, d = low ? THIN.in : THIN.out;
      f.cancelScheduledValues(t); f.setValueAtTime(f.value, t); f.exponentialRampToValueAtTime(low ? THIN.cut : 18000, t + d);
      v.cancelScheduledValues(t); v.setValueAtTime(v.value, t); v.linearRampToValueAtTime(low ? THIN.gain : 1, t + d);
    },
    stop(fade = 3) {
      if (stopped) return;
      stopped = true; held = true;
      const t = ctx.currentTime;
      g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + fade);
      end(fade + 0.3);
    },
  };
}
