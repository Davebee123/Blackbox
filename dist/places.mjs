// BLACKBOX place sounds: where you are, as a quiet loop under the music, and the virus you're fighting.
//   FLOORS    each floor of the network has its own bed (The Sprawl's back street, Backhaul's cable duct, …). It
//             plays while the map shows that floor, and on a run or a fight on one of its servers. Home (every
//             other screen) keeps the room tone and the home music, with no bed of its own.
//   HUBS      each faction's hub has its own bed while its session is open. It takes over from the floor's.
//   FAMILIES  in a fight with a Ransomware, a Worm or a Ghostroot (or a Trojan, a Cryptominer, a Wiper, an Exfil, a
//             Crawler, or any other guard or hunter, which share the ICE's set), the family's idle loop sits very quietly under
//             the fight; its attack one-shot lands with a real attack on you (with the hurt, not instead of it),
//             and its break one-shot with a part breaking (with the break). Chip damage (a fragment gnawing, an
//             echo, a hit that bounces back, any hit under CHIP of your bar) only has the hurt.
// The files are in dist/sfx/floors, hubs, families and bodies (Ogg Vorbis, synthesized; see sfx/CREDITS.md). They load
// the first time they're wanted, never at start-up, and each is decoded once. A loop never plays round and round: it
// plays as long overlapping grains from anywhere in it (Shuffle: GRAIN), the same sounds never in the same order, each
// cut on the bed's own beat where it has one (pulseOf). A change of place crossfades over FADE seconds. Nothing plays before audio is
// unlocked by a click or a key (the power-on screen does that), with Sound off, or with the Places slider at 0.
import { CONFIG, GUARDS } from './data.mjs';
import { active, findLocation } from './combat.mjs';
import { floorOfSlot } from './floors.mjs';
import { outputOf } from './mixout.mjs';

export const FLOOR_BEDS = {
  1: 'floors/floor-1-sprawl-r2-a.ogg', // The Sprawl
  2: 'floors/floor-2-backhaul-r2.ogg', // Backhaul
  3: 'floors/floor-3-stacks-r2-b.ogg', // The Stacks
  4: 'floors/floor-4-coldline-b.ogg', // Coldline
  5: 'floors/floor-5-deep-core.ogg', // Deep Core
  6: 'floors/floor-6-kernel-space-b.ogg', // Kernel Space
  7: 'floors/floor-7-the-sink.ogg', // The Sink
  8: 'floors/floor-8-bedrock-b.ogg', // Bedrock
};
export const HUB_BEDS = {
  halcyon: 'hubs/hub-halcyon.ogg',
  glassjaw: 'hubs/hub-glassjaw.ogg',
  kestrel: 'hubs/hub-kestrel.ogg',
  lantern: 'hubs/hub-lantern.ogg',
  nullchoir: 'hubs/hub-null-choir-a.ogg',
};
const fam = (id) => ({ idle: `families/${id}-idle.ogg`, attack: `families/${id}-attack.ogg`, break: `families/${id}-break.ogg` });
export const FAMILY_SOUNDS = { ransomware: fam('ransomware-b-press'), worm: fam('worm-a-insect'), ghostroot: fam('ghostroot-a-whisper') };
// The bodies a server's rooms bring (families.mjs ROOM_FAMILIES), the Crawler and the ICE: a set each in sfx/bodies,
// picked by the designer from round 3 (tools/sound-preview/clips3.js, the B candidates).
const body = (id) => ({ idle: `bodies/${id}-b-idle.ogg`, attack: `bodies/${id}-b-attack.ogg`, break: `bodies/${id}-b-break.ogg` });
Object.assign(FAMILY_SOUNDS, { trojan: body('trojan'), cryptominer: body('cryptominer'), wiper: body('wiper'), exfil: body('exfil'), crawler: body('crawler'), ice: body('ice') });
// The set a fight's virus carries: its own, the Crawler's, or the ICE's for every other guard and hunter. null: none.
// Stand-ins until the designer hears their own: the Botnet carries the Worm's set, the Logic Bomb the Ransomware's.
const SOUND_AS = { botnet: 'worm', logicbomb: 'ransomware', adware: 'trojan', scareware: 'ghostroot' };
export const soundOf = (family) => (FAMILY_SOUNDS[family] ? family : SOUND_AS[family] || (GUARDS[family] ? 'ice' : null));

// Levels. The files sit at −23 LUFS (loops) and −16 LUFS (one-shots); the music plays at about −35 in the mix.
// A bed sits several dB under the music, a family's idle further down still (texture, not a cue).
export const LEVEL = { floor: 0.11, hub: 0.12, family: 0.05, shot: 0.5 };
export const FADE = 2; // seconds: a change of place crossfades
export const LOOP_PAD = 0.05; // seconds of wrap-around each loop file carries before and after the loop (render.mjs)
// How long each kind of loop is. A loop plays from LOOP_PAD to LOOP_PAD + its length, never to the file's end: a
// browser's Vorbis decoder can hand back a few ms more than the file holds at the end (Chromium does).
export const LOOP_SECONDS = { floors: 20, hubs: 15, families: 6, bodies: 6 };
export const loopOf = (url) => LOOP_SECONDS[String(url).split('/')[0]] || null;
export const CHIP = 0.05; // a hit under this share of your bar is chip damage: no attack one-shot
// While a game sound plays, the beds dip so they never mask it: the bed to DUCK.bed, a family idle to DUCK.family.
export const DUCK = { bed: 0.6, family: 0.35, back: 0.9 };
// The beds with a beat (a step, a club through the wall, a press): its period and onsets (s into the loop), found with
// pulseIn once, offline, so a phone never runs it.
export const PULSES = {
  'floors/floor-1-sprawl-r2-a.ogg': { P: 0.4802, onsets: [0.401, 0.882, 1.358, 1.84, 2.322, 3.75, 4.238, 4.719, 5.201, 5.677, 6.159, 6.641, 7.111, 7.599, 8.081, 9.038, 9.52, 10.002, 10.484, 10.96, 11.442, 12.405, 12.881, 13.357, 13.839, 14.321, 14.669, 15.145, 15.761, 16.242, 16.718, 17.2, 17.682, 18.164, 18.64, 19.122, 19.598] },
  'hubs/hub-glassjaw.ogg': { P: 0.9994, onsets: [0.998, 1.997, 2.995, 4, 4.998, 5.997, 6.995, 8.998, 9.996, 11, 11.999, 12.997, 13.996] },
  'families/ransomware-b-press-idle.ogg': { P: 0.294, onsets: [0.035, 0.337, 0.633, 0.923, 1.207, 1.509, 1.811, 2.101, 2.386, 2.67, 2.966, 3.262, 3.547, 3.831, 4.127, 4.423, 4.725, 5.027, 5.323, 5.613] },
  'families/worm-a-insect-idle.ogg': { P: 0.291, onsets: [0.29, 0.569, 0.848, 1.167, 1.544, 1.834, 2.119, 2.438, 2.734, 3.17, 3.454, 3.733, 4.029, 4.661, 4.946, 5.254] },
  'bodies/ice-b-idle.ogg': { P: 1.1455, onsets: [1.115, 2.264, 3.402] },
};
// Shuffle (the designer's pick): grains of min to max seconds, each from anywhere in the loop (never the loop carrying on,
// nor a spot heard in the last two), crossfaded over fade seconds on equal-power curves; scheduled ahead seconds ahead.
export const GRAIN = { min: 5, max: 9, fade: 1.5, ahead: 2, every: 250 };
// dB a bed moves to keep its measured level once shuffled (the rest measured within 0.3 LU of the loop); the Sprawl's
// 3 dB under, beneath Far away (the designer, December 2026).
export const BED_TRIM = { 'bodies/trojan-b-idle.ogg': 0.42, 'floors/floor-1-sprawl-r2-a.ogg': -3 };
// A bed played off its pitch to sit in its floor's music: the Sprawl's hum (D#, F#, A#) a semitone down to D, F, A,
// in Far away's A minor (floormusic.mjs). Its grains and beat stretch with it.
export const BED_RATE = { 'floors/floor-1-sprawl-r2-a.ogg': 2 ** (-1 / 12) };

// ---------- what plays where ----------
// The floor a server stands on: SPRAWL-00 is floor 1's entry; a located server's slot names its floor; a server
// with no slot (a member's, an occupation) goes by its depth.
export function floorOfLoc(loc) {
  if (!loc) return null;
  if (loc.zone || loc.id === CONFIG.zone.id) return 1;
  const n = floorOfSlot(loc.slot) || loc.depth || null;
  return n && FLOOR_BEDS[n] ? n : null;
}
// The floor a run (and a fight on it) is on, or null when it's none of the network's floors (a breach, a playtest).
export function runFloor(s) {
  if (!s?.run) return null;
  const loc = s.run.loc === CONFIG.zone.id ? { zone: true } : findLocation({ locations: [], ...s }, s.run.loc);
  return floorOfLoc(loc);
}
// The set a fight carries: one of FAMILY_SOUNDS (soundOf; a boss without a family of its own: null).
export const fightFamily = (s) => (active(s) ? soundOf(s.encounter.virus?.family) : null);

// What should be playing. view: { hub: the faction whose session is open and showing (or null), map: the floor the
// map shows (or null when the map isn't the screen, or shows the consortium) }.
// Returns { bed, family }: the bed's file (or null), and the fighting family (or null).
export function placeOf(s, view = {}) {
  const family = fightFamily(s);
  if (view.hub && HUB_BEDS[view.hub]) return { bed: HUB_BEDS[view.hub], family };
  const fight = active(s) ? s.encounter : null;
  let floor = null;
  if (fight && fight.mode !== 'home') floor = runFloor(s) || (fight.zone ? 1 : null);
  else if (!fight && s.run) floor = runFloor(s);
  else if (!fight && view.map) floor = view.map;
  return { bed: FLOOR_BEDS[floor] || null, family };
}

// Which events in one batch carry a family one-shot, in a fight with one of FAMILY_SOUNDS: a real attack from one of
// its parts (the attack), and a part breaking (the break). One of each a batch at most, so a burst of hits doesn't
// pile them up. A hit on a crewmate has no attack one-shot (a part a crewmate breaks still has its break).
// Returns a Map of event → { family, kind }.
export function familyCues(s, events, max = null) {
  const out = new Map(), e0 = s.encounter, family = e0 && e0.phase !== 'alert' ? soundOf(e0.virus?.family) : null;
  if (!family) return out; // (the batch that wins a fight ends it: its last break still counts)
  const parts = s.encounter.virus.parts || [];
  const bar = max || (s.encounter.mode === 'run' ? s.run?.max : s.server?.max) || 100;
  let attack = false, broke = false;
  for (const e of events || []) {
    if (!broke && e.type === 'broken' && parts.some((p) => p.id === e.target)) { broke = true; out.set(e, { family, kind: 'break' }); continue; }
    if (!attack && !e.who && realAttack(e, parts, bar)) { attack = true; out.set(e, { family, kind: 'attack' }); }
  }
  return out;
}
// A part's attack that lands on you for real: a hit (a crit, a tell, or at least CHIP of your bar), or an Encrypt
// or a Scramble landing. Not a fragment's gnaw, an echo, a bounce, the per-cycle encryption tick or a raid's burn.
export function realAttack(e, parts, bar = 100) {
  if (!e?.source || !['server-hit', 'encrypt', 'blind'].includes(e.type)) return false;
  const p = parts.find((x) => x.id === e.source);
  if (!p || p.kind === 'fragment') return false;
  if (e.type !== 'server-hit') return true;
  if (e.bounce || e.raid || / echo$/.test(e.atk || '')) return false;
  return !!(e.crit || e.tell || (e.amount || 0) >= CHIP * bar);
}

// ---------- the player ----------
// getCtx: the shared AudioContext (sound.mjs context()), or null. clip(buffer, gain): plays a one-shot through the
// game's effects chain, so it follows the Effects slider. fetchFn and base are for tests.
export function createPlaces(getCtx, { clip = null, base = new URL('./sfx/', import.meta.url), fetchFn = (u) => fetch(u) } = {}) {
  let ctx = null, out = null, want = { on: false, bed: null, family: null };
  const vol = { places: 0.8 };
  const layers = { bed: null, family: null }; // each { url, src, gain, duck }
  const cache = new Map(); // url → Promise<AudioBuffer | null>
  const level = (which, url) => (which === 'family' ? LEVEL.family : url.startsWith('hubs/') ? LEVEL.hub : LEVEL.floor);
  const audible = () => want.on && vol.places > 0;

  function setup() {
    const c = getCtx?.() || null;
    if (c && c !== ctx) { ctx = c; out = null; ctx.addEventListener?.('statechange', () => { if (ctx.state === 'running') apply(); }); }
    if (!ctx || ctx.state !== 'running') return false; // not unlocked yet: the first click or key brings it here again
    if (!out) { out = ctx.createGain(); out.gain.value = vol.places / 0.8; out.connect(outputOf(ctx)); }
    return true;
  }
  function load(url) {
    if (!cache.has(url)) {
      cache.set(url, Promise.resolve().then(() => fetchFn(new URL(url, base).href))
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => (b ? ctx.decodeAudioData(b) : null))
        .then((buf) => { if (/-(attack|break)\.ogg$/.test(url)) return buf; return seal(buf, loopOf(url)); })
        .catch(() => null));
    }
    return cache.get(url);
  }
  function ramp(param, to, secs) {
    const t = ctx.currentTime;
    param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(to, t + secs);
  }
  function fadeOut(l) {
    if (!l) return;
    l.gone = true;
    if (!l.gain) return; // still loading: it never starts
    ramp(l.gain.gain, 0, FADE);
    const { gain, duck, live } = l;
    setTimeout(() => { clearInterval(l.timer); for (const v of live) { try { v.stop(); } catch { /* already */ } } gain.disconnect(); duck.disconnect(); }, FADE * 1000 + 100);
  }
  function start(which, url) {
    const l = { url, gain: null, duck: null, live: new Set(), timer: null, gone: false };
    load(url).then((buf) => {
      if (l.gone || !buf || layers[which] !== l || !setup()) return;
      const gain = ctx.createGain(), duck = ctx.createGain(), L = loopOf(url) || buf.duration - 2 * LOOP_PAD;
      gain.gain.value = 0; gain.connect(duck).connect(out);
      Object.assign(l, { gain, duck });
      ramp(gain.gain, level(which, url) * 10 ** ((BED_TRIM[url] || 0) / 20), FADE);
      const r = BED_RATE[url] || 1, raw = grains(L, PULSES[url] || null, Math.random), t0 = ctx.currentTime + 0.05;
      const next = r === 1 ? raw : () => { const v = raw(); return { ...v, at: v.at / r, dur: v.dur / r, fade: v.fade / r }; }; // buffer time to heard time
      let g = next(), base = t0;
      const voice = (v, at) => {
        const src = ctx.createBufferSource(), vg = ctx.createGain(), end = at + v.dur;
        src.buffer = buf; src.playbackRate.value = r; src.loop = true; src.loopStart = LOOP_PAD; src.loopEnd = Math.min(buf.duration, LOOP_PAD + L);
        vg.gain.value = 0; vg.gain.setValueCurveAtTime(CURVE_IN, at, v.fade); vg.gain.setValueCurveAtTime(CURVE_OUT, end - v.fade, v.fade);
        src.connect(vg).connect(gain);
        src.start(at, LOOP_PAD + (v.off % L)); src.stop(end + 0.02);
        l.live.add(src); src.onended = () => { l.live.delete(src); vg.disconnect(); };
      };
      const run = () => {
        if (l.gone || (typeof document !== 'undefined' && document.hidden)) return; // nothing new while hidden
        const now = ctx.currentTime;
        if (base + g.at < now) base = now + 0.05 - g.at; // back from hidden: the next grain fades in now
        while (base + g.at < now + GRAIN.ahead) { voice(g, base + g.at); g = next(); }
      };
      run();
      l.timer = setInterval(run, GRAIN.every);
    });
    return l;
  }
  function apply() {
    for (const which of ['bed', 'family']) {
      const url = audible() ? (which === 'bed' ? want.bed : FAMILY_SOUNDS[want.family]?.idle) || null : null;
      if ((layers[which]?.url || null) === url) continue;
      if (url && !setup()) continue; // wait for audio: nothing is fetched or started before it's unlocked
      fadeOut(layers[which]);
      layers[which] = url ? start(which, url) : null;
    }
  }

  return {
    // { on, bed, family }, from placeOf() and the Sound setting: call whenever they might have changed; it's cheap.
    set(next) { want = { ...want, ...next }; apply(); },
    // A family's one-shot ('attack' or 'break'), through the effects chain (with Sound on).
    shot(family, kind) {
      const url = FAMILY_SOUNDS[family]?.[kind];
      if (!url || !want.on || !clip || !setup()) return;
      load(url).then((buf) => { if (buf && want.on) clip(buf, LEVEL.shot); });
    },
    // A game sound is playing: the beds dip under it and come back.
    duck() {
      if (!ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime;
      for (const which of ['bed', 'family']) {
        const d = layers[which]?.duck?.gain;
        if (!d) continue;
        d.cancelScheduledValues(t); d.setValueAtTime(d.value, t);
        d.linearRampToValueAtTime(which === 'family' ? DUCK.family : DUCK.bed, t + 0.03);
        d.linearRampToValueAtTime(1, t + 0.03 + DUCK.back);
      }
    },
    volumes(v = {}) {
      if (v.places == null) return;
      vol.places = v.places;
      if (out) out.gain.value = vol.places / 0.8;
      apply();
    },
    // For tests and the debug hook: what's playing (or loading), by file.
    playing() { return { bed: layers.bed?.url || null, family: layers.family?.url || null }; },
    loaded() { return [...cache.keys()]; },
  };
}

// Make a decoded loop seamless at its seam: the loop's first few ms are blended from the file's own continuation past
// the loop's end (the pad), so the sample after loopEnd that plays (the loop's start) is the one the decoder had there.
export function seal(buf, secs) {
  if (!buf || !buf.getChannelData || !secs) return buf;
  const sr = buf.sampleRate, pad = Math.round(LOOP_PAD * sr), n = Math.round(secs * sr), k = Math.min(pad, Math.round(0.04 * sr));
  if (pad + n + k > buf.length) return buf;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < k; i++) { const w = i / k; d[pad + i] = d[pad + i] * w + d[pad + n + i] * (1 - w); }
  }
  return buf;
}

// ---------- Shuffle ----------
const CURVE_IN = Float32Array.from({ length: 64 }, (_, i) => Math.sin(((i / 63) * Math.PI) / 2));
const CURVE_OUT = Float32Array.from({ length: 64 }, (_, i) => Math.cos(((i / 63) * Math.PI) / 2));
// The grains of a loop L seconds long: next() is { at (s from the start), off (s into the loop), dur, fade }, each
// starting fade seconds before the last ends. With a pulse ({ P, onsets }), each grain lands one of the bed's own onsets
// on the output's next beat, so a beat keeps time.
export function grains(L, pulse, rnd = Math.random) {
  let gT = 0, prevEnd = null, anchor = null;
  const recent = [], near = (x, y) => Math.min(Math.abs(x - y), L - Math.abs(x - y));
  return () => {
    const dur = GRAIN.min + rnd() * (GRAIN.max - GRAIN.min), cont = prevEnd == null ? -99 : prevEnd % L;
    let off = 0;
    for (let tries = 0; tries < 30; tries++) {
      if (pulse && anchor != null) { const tg = anchor + Math.ceil((gT + 0.3 - anchor) / pulse.P) * pulse.P, s = pulse.onsets[Math.floor(rnd() * pulse.onsets.length)]; off = ((s - (tg - gT)) % L + L) % L; }
      else off = rnd() * L;
      if (near(off, cont) > 2.5 && recent.every((r) => near(off, r) > 2)) break; // not the loop carrying on, nor a recent grain again
    }
    if (pulse && anchor == null) { const s = pulse.onsets.find((x) => x >= off) ?? pulse.onsets[0] + L; anchor = gT + (s - off); }
    recent.push(off); if (recent.length > 2) recent.shift();
    const v = { at: gT, off, dur, fade: GRAIN.fade };
    prevEnd = off + dur - GRAIN.fade; gT += dur - GRAIN.fade;
    return v;
  };
}
// A bed's beat, if it has one: its transients (a rise of 7 dB over its running median), and the grid most of them sit
// on. { P (s), onsets (s into the loop) } or null. PULSES holds what it found in each bed, decoded in Chromium.
const HOP = 256;
export function pulseIn(buf, secs) {
  const sr = buf.sampleRate, from = Math.round(LOOP_PAD * sr), n = Math.round((secs || buf.duration - 2 * LOOP_PAD) * sr);
  const chans = Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c).subarray(from, from + n));
  if (!chans[0] || chans[0].length < sr) return null;
  return pulseOf(findEvents(chans, sr), sr);
}
function energy(chans, sr) { // log energy per hop of a gently high-passed mono mix: transients stand out of a low drone
  const n = chans[0].length, hops = Math.floor(n / HOP), e = new Float32Array(hops), a = Math.exp((-2 * Math.PI * 250) / sr);
  let px = 0, py = 0, acc = 0;
  for (let i = 0, h = 0; i < n; i++) {
    let x = 0; for (const c of chans) x += c[i]; x /= chans.length;
    const y = a * (py + x - px); px = x; py = y; acc += y * y;
    if ((i + 1) % HOP === 0) { e[h++] = 10 * Math.log10(acc / HOP + 1e-12); acc = 0; }
  }
  return e;
}
function runningMedian(e, half) {
  const out = new Float32Array(e.length), win = [];
  for (let i = 0; i < e.length; i += 4) {
    const lo = Math.max(0, i - half), hi = Math.min(e.length, i + half + 1);
    win.length = 0; for (let j = lo; j < hi; j += 4) win.push(e[j]);
    win.sort((x, y) => x - y); out.fill(win[win.length >> 1], i, Math.min(e.length, i + 4));
  }
  return out;
}
export function findEvents(view, sr, { rise = 7, back = 2.5, minLen = 0.08, maxLen = 2.4, gap = 0.12 } = {}) {
  const len = view[0].length, e = energy(view, sr), base = runningMedian(e, Math.round((0.9 * sr) / HOP)), events = [];
  for (let h = 1; h < e.length; h++) {
    if (e[h] - base[h] < rise || e[h] <= e[h - 1]) continue;
    if (events.length && h * HOP < events.at(-1).b + gap * sr) continue;
    let start = h; while (start > 0 && e[start - 1] - base[start - 1] > back && h - start < 8) start--;
    let end = h;
    while (end < e.length && (e[end] - base[end] > back || (end - start) * HOP < minLen * sr) && (end - start) * HOP < maxLen * sr) end++;
    events.push({ a: Math.max(0, start * HOP - Math.round(0.006 * sr)), b: Math.min(len, end * HOP + Math.round(0.08 * sr)), on: h * HOP });
    h = end;
  }
  return events;
}
// The grid most events sit on, if most do: an event is on it when another sits one beat before or after it.
export function pulseOf(events, sr) {
  const on = events.map((e) => e.on / sr), H = new Float32Array(221);
  for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const d = on[j] - on[i]; if (d > 0.15 && d < 2.2) H[Math.round(d * 100)]++; }
  let best = 0, bi = 0; for (let i = 15; i < 220; i++) { const v = H[i - 1] + H[i] + H[i + 1]; if (v > best) { best = v; bi = i; } }
  if (!bi) return null;
  const P0 = bi / 100, ds = [];
  const onGrid = on.map((t) => on.some((u) => { const d = Math.abs(u - t); if (Math.abs(d - P0) < 0.03) { ds.push(d); return true; } return false; }));
  if (onGrid.filter(Boolean).length < 0.6 * on.length) return null;
  return { P: ds.reduce((x, y) => x + y, 0) / ds.length, onsets: on.filter((_, i) => onGrid[i]) };
}
