// The voice kit: the layers the picked one-shots share (the feel pass's sound lanes), built on abilitysound.mjs kit().
// Every voice is in B13's grammar: an attack, a body of real bass, a tail of deep echoes into the hall. cues.mjs
// builds the voices from these; sound.mjs plays them through the game's chain.
export const N = (m) => 440 * Math.pow(2, (m - 69) / 12); // MIDI → Hz
export const db = (x) => Math.pow(10, (x || 0) / 20);

// V(K, ctx): the layers on a kit.
export function V(K, ctx) {
  const X = {};
  // Deep echo with a far repeat ringing into the room (abilitysound.mjs core() with W ≈ 1: B13's bus).
  X.space = (o, { time = 0.12, fb = 0.4, wet = 0.4, lp = 2600, far = 0.42 } = {}) => {
    const fx = K.echo(o.dry, { time: time * 1.21, fb: Math.min(0.8, fb + 0.126), wet: wet + 0.315, lp });
    if (far) fx.connect(K.echo(K.g(far, o.room), { time: time * 2.6, fb: 0.505, wet: 1, lp: 1700 }));
    return fx;
  };
  // A long full boom on a note: the clipped falling sine (K.boom) landing on n, then the note held under it.
  X.boom = (dest, t, { n = 36.71, d = 0.9, peak = 0.6, body = 0.45, from = 2.6, hold = 0, sub = 0.3 } = {}) => {
    K.boom(dest, t, { f0: n * from, f1: n, glide: 0.06, d, peak, body });
    if (sub) K.tone(K.drive(dest, 1.5, 1), t + 0.02, { f0: n, a: 0.03, hold, d, peak: peak * sub });
  };
  // Air over the bass: the shimmer played forward and high, glints, a high bell (what makes loot read bright).
  X.air = (dest, t, { gain = 0.2, rate = 1.8, dur = 0.8, pan = 0.25, f = 0 } = {}) => {
    K.S(K.pan(dest, pan), t, 'shimmer', { gain, rate, hp: 2500, dur });
    K.S(K.pan(dest, -pan), t + 0.02, 'shimmer', { gain: gain * 0.7, rate: rate * 1.26, hp: 3500, dur: dur * 0.8 });
    if (f) K.modes(dest, t, [[f, 1, 0.9], [f * 2, 0.4, 0.5], [f * 3, 0.15, 0.3]], { peak: gain * 0.25 });
  };
  // Low brass: two detuned saws a note, through a filter that opens on the attack and closes as it fades, driven.
  // a: its attack (a long one swells, the Trailer's crescendo).
  X.brass = (dest, t, { notes = [73.42], a = 0.05, hold = 0.2, d = 0.7, peak = 0.12, lo = 220, hi = 1500, drive = 2.2, q = 1.3 } = {}) => {
    const sat = K.drive(dest, drive, 1), end = t + a + hold + d;
    for (const f of notes) for (const det of [-9, 8]) {
      const o = ctx.createOscillator(), lp = K.f('lowpass', lo, q), g = K.g(0, sat);
      o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      lp.frequency.setValueAtTime(lo, t); lp.frequency.exponentialRampToValueAtTime(hi, t + a);
      lp.frequency.setValueAtTime(hi, t + a + hold * 0.4); lp.frequency.exponentialRampToValueAtTime(lo, end);
      K.env(g.gain, t, { a, peak: peak / Math.sqrt(notes.length), hold, d });
      o.connect(lp).connect(g); o.start(t); o.stop(end + 0.05);
    }
  };
  // A warm struck bar: harmonic partials (consonant, so chords stay sweet), the hum an octave down, a soft strike.
  X.bell = (dest, t, f, { peak = 0.1, d = 1.2, bright = 1, strike = 0.5 } = {}) => {
    K.modes(dest, t, [[f, 1, d], [f * 2, 0.5 * bright, d * 0.55], [f * 3, 0.24 * bright, d * 0.35], [f * 4.18, 0.12 * bright, d * 0.2], [f / 2, 0.22, d * 1.3]], { peak });
    if (strike) K.hiss(dest, t, { type: 'bandpass', f0: Math.min(9000, f * 5), q: 3, a: 0.0005, d: 0.008, peak: peak * strike });
  };
  // An FM bell (bright on the strike, mellowing): ratio 3.5 a bell, 2 an electric piano, 1.4 struck metal.
  X.fmBell = (dest, t, f, { peak = 0.1, d = 0.9, ratio = 3.5, i0 = 2.5, i1 = 0.15 } = {}) => K.fm(dest, t, { fc: f, ratio, i0, i1, dur: d, peak });
  // The Trailer's swell: a reversed shimmer ending on the contact, a brass crescendo under it.
  X.swell = (dest, fx, t0, t1, { rate = 0.7, gain = 0.3, brass = null } = {}) => {
    if (t1 - t0 > 0.06) K.S(fx, 0, 'shimmer', { reverse: true, end: t1, dur: t1 - t0, gain, rate });
    if (brass) X.brass(dest, t0, { ...brass, a: Math.max(0.05, t1 - t0), hold: 0, d: 0.06 });
  };
  // A metal slam: the bright crack of a blow dealt, a plate struck low, steel ringing.
  X.slam = (dest, t, { rate = 0.45, gain = 0.55, lp = 1800, ring = 0.5, crack = 0.3 } = {}) => {
    if (crack) K.crack(dest, t, { peak: crack, f: 5200 });
    K.S(dest, t, 'plate-l', { gain, rate, lp, jitter: 0 });
    if (ring) K.S(dest, t + 0.004, 'metal-l', { gain: gain * ring, rate: rate * 1.15, lp: 3200 });
  };
  // Glints: glass and steel struck high, a little apart in the field.
  X.glint = (dest, t, { rate = 1.8, gain = 0.22, pan = 0.35, hp = 1500 } = {}) => {
    K.S(K.pan(dest, pan), t, 'glass-h', { gain, rate, hp });
    K.S(K.pan(dest, -pan), t + 0.014, 'metal-h', { gain: gain * 0.55, rate: rate * 1.12, hp: hp * 1.2 });
  };
  // Grains (abilitysound.mjs core()): slices of samples thrown about, slowing as they go. B13's glitch, in samples.
  X.grains = (dest, t, n, span, { names = ['glitch', 'glass-h'], lo = 0.8, hi = 2, gain = 0.3, pan = 0.5, lp } = {}) => {
    for (let i = 0; i < n; i++) {
      const u = i / n;
      K.S(K.pan(dest, (Math.random() * 2 - 1) * pan), t + span * u * u, names[i % names.length], { gain: gain * (1 - 0.6 * u), rate: lo + Math.random() * (hi - lo), off: Math.random() * 0.5, dur: 0.012 + Math.random() * 0.03, fade: 0.002, lp });
    }
  };
  // A stuck buffer: one slice again and again. rise > 1 climbs (a lock giving), < 1 sags.
  X.stuck = (dest, t, n, gap, name, { rate = 1, rise = 1, gain = 0.4, lp = 5000, hp, off = 0.02, grow = false } = {}) => {
    for (let i = 0; i <= n; i++) K.S(dest, t + i * gap, name, { gain: gain * (grow ? 0.4 + 0.6 * (i / n) : 1 - i / (n + 2)), rate: rate * Math.pow(rise, i), jitter: 0, off, dur: gap * 0.8, fade: 0.002, lp, hp });
  };
  // A coin: tin struck, a steel glint on top, a small tuned ring (f).
  X.coin = (dest, t, f, { gain = 0.2, pan = 0, ring = 1 } = {}) => {
    const p = K.pan(dest, pan);
    K.S(p, t, 'tin', { gain, rate: 1.5 + f / 4000, hp: 600 });
    K.S(p, t + 0.003, 'metal-h', { gain: gain * 0.4, rate: 2.1, hp: 2000 });
    if (ring) K.modes(p, t, [[f, 1, 0.35], [f * 2.76, 0.35, 0.18], [f * 5.4, 0.15, 0.08]], { peak: gain * 0.35 * ring });
  };
  // Air crossing the field left to right (a light sweeping across a plate): the shimmer, high, its pan moving.
  X.sweep = (dest, t0, t1, { gain = 0.15, rate = 1.6, p0 = -0.7, p1 = 0.7, hp = 2500 } = {}) => {
    let out = dest;
    if (ctx.createStereoPanner) { const s = ctx.createStereoPanner(); s.pan.setValueAtTime(p0, t0); s.pan.linearRampToValueAtTime(p1, t1); s.connect(dest); out = s; }
    K.S(out, t0, 'shimmer', { gain, rate, hp, dur: t1 - t0, fade: (t1 - t0) * 0.4 });
  };
  // Something tonal travelling (no hiss): a soft sine sliding up as it goes, panned along its path.
  X.trail = (dest, t0, t1, { f0 = 1200, f1 = 2400, peak = 0.03, p0 = 0, p1 = 0.7 } = {}) => {
    const o = ctx.createOscillator(), g = K.g(0), dur = Math.max(0.04, t1 - t0);
    let out = dest;
    if (ctx.createStereoPanner) { const s = ctx.createStereoPanner(); s.pan.setValueAtTime(p0, t0); s.pan.linearRampToValueAtTime(p1, t0 + dur); s.connect(dest); out = s; }
    g.connect(out); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(peak * 0.6, t0 + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); o.start(t0); o.stop(t0 + dur + 0.02);
  };
  // A soft voice-like pad: saws through two formant bands, a slow swell and release (the set's choir).
  X.choir = (dest, t, { notes = [293.66], a = 0.25, hold = 0.3, d = 1.2, peak = 0.05, vowel = [700, 1150] } = {}) => {
    const mix = K.g(1, dest), f1 = K.f('bandpass', vowel[0], 4, mix), f2 = K.f('bandpass', vowel[1], 5, mix), lp = K.f('lowpass', 3200, 0.7);
    lp.connect(f1); lp.connect(f2); lp.connect(K.g(0.25, mix));
    const end = t + a + hold + d;
    for (const f of notes) for (const det of [-11, 0, 10]) {
      const o = ctx.createOscillator(), g = K.g(0, lp), vib = ctx.createOscillator(), vg = K.g(f * 0.004);
      o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
      vib.frequency.value = 5 + Math.random(); vib.connect(vg).connect(o.frequency);
      K.env(g.gain, t, { a, peak: peak / notes.length, hold, d });
      o.connect(g); for (const x of [o, vib]) { x.start(t); x.stop(end + 0.05); }
    }
  };
  // A plucked string (Karplus-like, from oscillators): a bright triangle and saw, a fast filter close.
  X.pluck = (dest, t, f, { peak = 0.08, d = 0.6, pan = 0 } = {}) => {
    const p = K.pan(dest, pan), lp = K.f('lowpass', f * 8, 0.9, p), g = K.g(0, lp);
    lp.frequency.setValueAtTime(f * 10, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + d * 0.6);
    for (const [type, k] of [['triangle', 1], ['sawtooth', 0.35]]) { const o = ctx.createOscillator(), og = K.g(k, g); o.type = type; o.frequency.value = f; o.connect(og); o.start(t); o.stop(t + d + 0.05); }
    K.env(g.gain, t, { a: 0.002, peak, d });
    K.S(p, t, 'pluck', { gain: peak * 1.2, rate: Math.max(0.5, Math.min(2.4, f / 520)), jitter: 0.005, lp: 6000 });
  };
  return X;
}


// A space of its own (a floor's, the lift's shaft): seconds long, its tail falling with `decay` (s), darkened by `dark`
// (0 bright, 1 dull), a predelay, and early reflections [ms, gain] (a slapback, a far wall).
export function irOf(ctx, { seconds = 1.2, decay = 0.4, dark = 0.5, pre = 0.01, early = [] } = {}) {
  const sr = ctx.sampleRate, n = Math.floor(sr * seconds), b = ctx.createBuffer(2, n, sr), k = 1 - 0.9 * dark;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < n; i++) { lp += k * ((Math.random() * 2 - 1) - lp); d[i] = (i < sr * pre ? 0 : lp) * Math.pow(1 - i / n, 2) * Math.exp(-i / (sr * decay)); }
    for (const [ms, g] of early) { const at = Math.floor((sr * (ms + c * 2.5)) / 1000); for (let j = 0; j < 40 && at + j < n; j++) d[at + j] += g * (c ? -1 : 1) * Math.exp(-j / 8) * (j % 2 ? -0.6 : 1); }
  }
  return b;
}

// Long noise for a bed or a voice that holds (the kit's is 2 s and doesn't loop): 4 s of stereo noise a colour, L and R
// apart, built once a context, looping seamlessly.
const loops = new WeakMap();
export function loopBuf(ctx, color = 'white') {
  let m = loops.get(ctx);
  if (!m) loops.set(ctx, (m = {}));
  if (m[color]) return m[color];
  const n = Math.floor(ctx.sampleRate * 4), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let b0 = 0, b1 = 0, b2 = 0, br = 0, v = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (color === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
      else if (color === 'brown') { br = (br + 0.02 * w) / 1.02; d[i] = br * 3.5; }
      else if (color === 'crackle') { if (v <= 0 && Math.random() < 0.0012) { v = 20 + Math.random() * 160; b0 = 0.3 + Math.random() * 0.7; } d[i] = v > 0 ? w * b0 * (v-- / 180) : 0; }
      else d[i] = w;
    }
    const x = Math.floor(ctx.sampleRate * 0.02); // the last 20 ms crossfade into the first
    for (let i = 0; i < x; i++) { const k = i / x; d[n - x + i] = d[n - x + i] * (1 - k) + d[i] * k; }
  }
  return (m[color] = b);
}
// Filters in a row into dest: [[type, f, q], ...]. Returns the chain's input and its filters.
export function chainOf(ctx, dest, filters = []) {
  const fl = filters.map(([type, f, q = 0.7]) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; });
  if (fl.length > 1) fl.reduce((a, b) => (a.connect(b), b));
  if (fl.length) fl[fl.length - 1].connect(dest);
  return { input: fl[0] || dest, fl };
}
// Noise from t0 to t1 through filters, into a gain (g). a/r: a linear fade in and out (s). gain null: no envelope (the
// caller shapes g.gain: gusts, a pass).
export function noise(ctx, dest, t0, t1, { color = 'white', filters = [], gain = 0.1, a = 0.05, r = 0.1 } = {}) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), c = chainOf(ctx, g, filters);
  s.buffer = loopBuf(ctx, color); s.loop = true;
  g.connect(dest);
  if (gain == null) g.gain.value = 0;
  else { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + a); g.gain.setValueAtTime(gain, Math.max(t0 + a, t1 - r)); g.gain.linearRampToValueAtTime(0, t1); }
  s.connect(c.input); s.start(t0, Math.random() * 3.5); s.stop(t1 + 0.05);
  return { s, g, fl: c.fl };
}
