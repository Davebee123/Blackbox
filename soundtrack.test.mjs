// The soundtrack's tracks (dist/soundtrack.mjs): a mood that comes back resumes its track where it left off, a fight
// with no theme keeps the track that was playing, and home.ogg loops over its seam on two elements.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSoundtrack, SEAM } from './dist/soundtrack.mjs';
import { FIGHT_THEMES } from './dist/fightmusic.mjs';

const param = () => ({ value: 0, cancelScheduledValues() {}, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime(v) { this.value = v; }, setTargetAtTime() {}, exponentialRampToValueAtTime() {} });
const node = () => ({ gain: param(), frequency: param(), Q: param(), connect(n) { return n; }, disconnect() {} });
const ctx = { currentTime: 0, state: 'running', sampleRate: 48000, createGain: node, createBiquadFilter: node, createMediaElementSource: node, destination: node() };
const made = [];
class Audio {
  constructor() { this.paused = true; this.currentTime = 0; this.duration = 226.29; this.on = {}; made.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  addEventListener(k, f) { (this.on[k] ||= []).push(f); }
  fire(k) { if (k === 'ended') this.paused = true; for (const f of this.on[k] || []) f(); } // at its end an element pauses
}
globalThis.Audio = Audio;
globalThis.fetch = () => Promise.resolve({ ok: true });
const settle = () => new Promise((r) => setImmediate(r));
const srcOf = (el) => el.src;
const playingFile = () => made.filter((el) => !el.paused).map(srcOf);

test('a mood that comes back resumes its track; a fight without a theme keeps the run track', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const st = createSoundtrack(() => ctx);
  st.set({ on: true, music: true, radio: false, mood: 'run' });
  t.mock.timers.tick(1); await settle(); await settle();
  st.set({ mood: 'run' }); // after the probe
  const run = made.find((el) => el.src === 'music/run.ogg');
  assert.ok(run && !run.paused, 'the run track plays');
  run.currentTime = 42;
  const themeless = ['exfil', 'crawler', 'ice'].find((f) => !FIGHT_THEMES[f]);
  assert.ok(themeless, 'a family with no theme');
  st.set({ mood: 'fight', family: themeless });
  t.mock.timers.tick(5000);
  assert.ok(!run.paused, 'the run track plays on through the fight');
  assert.ok(!made.some((el) => el.src === 'music/home.ogg'), 'the home track never starts');
  st.set({ mood: 'home', family: null });
  t.mock.timers.tick(5000);
  assert.ok(run.paused && run.currentTime === 42, 'the run track waits where it was');
  const home = made.filter((el) => el.src === 'music/home.ogg');
  assert.equal(home.length, 2, 'home.ogg on two elements, for its seam');
  home[0].currentTime = 100;
  st.set({ mood: 'run' });
  t.mock.timers.tick(5000);
  assert.equal(made.filter((el) => el.src === 'music/run.ogg').length, 1, 'the same element, not a new one');
  assert.ok(!run.paused && run.currentTime === 42, 'resumed where it left off');
  st.set({ mood: 'home' });
  t.mock.timers.tick(5000);
  assert.ok(!home[0].paused && home[0].currentTime === 100, 'home resumes too');
  // The seam: near the end the other element starts past the silent head.
  home[0].currentTime = home[0].duration - SEAM['music/home.ogg'].xf + 0.1;
  home[0].fire('timeupdate');
  assert.ok(!home[1].paused && home[1].currentTime === SEAM['music/home.ogg'].lead, 'the second element takes over past the silence');
  home[0].fire('ended');
  assert.equal(home[0].currentTime, SEAM['music/home.ogg'].lead, 'the first waits at the head for the next seam');
  assert.deepEqual(playingFile().filter((f) => f === 'music/home.ogg').length, 1);
});

// A whole fake AudioContext: every node takes any call, every param records its ramps.
const fparam = () => ({ value: 0, ramps: [], cancelScheduledValues() {}, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime(v, t) { this.ramps.push([v, t]); this.value = v; }, exponentialRampToValueAtTime(v, t) { this.ramps.push([v, t]); this.value = v; }, setTargetAtTime() {}, setValueCurveAtTime() {} });
const PARAMS = ['gain', 'frequency', 'Q', 'detune', 'delayTime', 'pan', 'playbackRate'];
const fnode = () => new Proxy({}, { get(o, k) { if (k in o) return o[k]; if (PARAMS.includes(k)) return (o[k] = fparam()); if (k === 'connect') return (n) => n; return () => {}; } });
const fullCtx = () => { const filters = []; return { filters, currentTime: 0, state: 'running', sampleRate: 8000, destination: fnode(), createBuffer: (c, n) => ({ sampleRate: 8000, getChannelData: () => new Float32Array(n) }), createBiquadFilter() { const f = fnode(); filters.push(f); return f; }, ...Object.fromEntries(['createGain', 'createOscillator', 'createBufferSource', 'createWaveShaper', 'createConvolver', 'createDelay', 'createStereoPanner', 'createMediaElementSource', 'createDynamicsCompressor'].map((k) => [k, fnode])) }; };

import { CARRY_TRACK, LOSS_HOLD, ROOMS, RADIO_AT } from './dist/soundtrack.mjs';

test('Carry: the boot takes the track down under the theme; on the win it comes back 4 s on, from where it was', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const c = fullCtx(), st = createSoundtrack(() => c);
  st.set({ on: true, music: true, radio: false, mood: 'run' }); t.mock.timers.tick(1); await settle(); await settle(); st.set({ mood: 'run' });
  const run = made.filter((el) => el.src === 'music/run.ogg').at(-1);
  run.currentTime = 30;
  st.set({ mood: 'fight', family: 'ransomware', heat: 0.2 });
  const lp = c.filters.find((f) => f.frequency.ramps.some(([v]) => v === CARRY_TRACK.cut));
  assert.ok(lp, 'its top closes');
  t.mock.timers.tick(3000);
  assert.ok(run.paused, 'gone under the theme, waiting');
  run.currentTime = 31;
  st.fightEnd('win');
  st.set({ mood: 'fight' });
  t.mock.timers.tick(CARRY_TRACK.back * 1000 - 100);
  assert.ok(run.paused, 'the chord hangs alone');
  t.mock.timers.tick(200);
  assert.ok(!run.paused && run.currentTime === 30, 'back from where it was when the fight began');
  assert.ok(lp.frequency.ramps.some(([v]) => v === 20000), 'its top opens again');
  // A loss cuts the music, and the track waits through the static.
  st.set({ mood: 'run', family: null }); st.set({ mood: 'fight', family: 'worm' });
  t.mock.timers.tick(3000);
  st.fightEnd('loss'); st.set({ mood: 'run', family: null });
  t.mock.timers.tick(LOSS_HOLD * 1000 - 100);
  assert.ok(run.paused, 'silence through the static');
  t.mock.timers.tick(300);
  assert.ok(!run.paused, 'then the track');
});

test('Room: each floor\'s room on the run track, its loudness evened; The world: the band by place', () => {
  assert.deepEqual(Object.keys(ROOMS).map(Number), [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const R of Object.values(ROOMS)) assert.ok(R.gain > 0.3 && R.gain < 1.7 && typeof R.build === 'function', R.name);
  assert.equal(RADIO_AT.boss, null, 'nothing through the boss fight');
  assert.equal(RADIO_AT.door.every, null, 'the door jams once');
  assert.deepEqual(Object.keys(RADIO_AT.rival.kinds), ['crew']);
  assert.ok(RADIO_AT.home.kinds.numbers && RADIO_AT.run.kinds.modem, 'LANTERN at home, handshakes on a run');
  assert.equal(RADIO_AT.after.then, 'run', 'LANTERN after the boss, then the run');
});

test('The world on the band: nothing through a boss fight, one jam at its door, a crew\'s chatter while it races you', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  const c = fullCtx(); let oscs = 0; c.createOscillator = () => { oscs++; return fnode(); };
  globalThis.document = { hidden: false, addEventListener() {} };
  const st = createSoundtrack(() => c);
  st.set({ on: true, music: false, radio: true, mood: 'fight', radioAt: 'boss' });
  t.mock.timers.tick(300000);
  assert.equal(oscs, 0, 'the boss fight: silence');
  st.set({ mood: 'run', radioAt: 'door' });
  t.mock.timers.tick(2100);
  const jam = oscs;
  assert.ok(jam > 0, 'the door: a jamming burst');
  t.mock.timers.tick(300000);
  assert.equal(oscs, jam, 'once');
  st.set({ radioAt: 'rival', near: 1 });
  t.mock.timers.tick(3100);
  assert.ok(oscs > jam, 'a racing crew on the band within seconds');
  delete globalThis.document;
});

import { HUB_PIECES } from './dist/hubmusic.mjs';

test('a hub plays its own piece in place of the track, stops when you leave it, and while the page is hidden', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  assert.deepEqual(Object.keys(HUB_PIECES).sort(), ['glassjaw', 'halcyon', 'kestrel', 'lantern', 'nullchoir']);
  assert.deepEqual(Object.values(HUB_PIECES).map((h) => h.name), ['Actuary', 'Sealed bid', 'Rent roll', 'Every name', 'Next floor']);
  const c = fullCtx(); let oscs = 0; c.createOscillator = () => { oscs++; return fnode(); };
  const doc = { hidden: false, on: {}, addEventListener(k, f) { (this.on[k] ||= []).push(f); } };
  globalThis.document = doc;
  const st = createSoundtrack(() => c);
  st.set({ on: true, music: true, radio: false, mood: 'home', hub: 'halcyon' });
  t.mock.timers.tick(5000);
  const playing = oscs;
  assert.ok(playing > 0, 'Actuary plays');
  doc.hidden = true; for (const f of doc.on.visibilitychange) f();
  t.mock.timers.tick(10000);
  const hidden = oscs;
  t.mock.timers.tick(10000);
  assert.equal(oscs, hidden, 'hidden: nothing new');
  doc.hidden = false; for (const f of doc.on.visibilitychange) f();
  t.mock.timers.tick(3000);
  assert.ok(oscs > hidden, 'back: it plays again');
  st.set({ hub: null });
  t.mock.timers.tick(5000);
  const left = oscs;
  t.mock.timers.tick(10000);
  assert.equal(oscs, left, 'left the hub: the piece is gone');
  delete globalThis.document;
});

import { FLOOR_PIECES } from './dist/floormusic.mjs';

test("the Sprawl's own piece plays in place of the home and run tracks, on its floor only", async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  assert.deepEqual(Object.keys(FLOOR_PIECES), ['1']);
  assert.equal(FLOOR_PIECES[1].name, 'Far away');
  const c = fullCtx(); let oscs = 0; c.createOscillator = () => { oscs++; return fnode(); };
  globalThis.document = { hidden: false, addEventListener() {} };
  const st = createSoundtrack(() => c);
  made.length = 0;
  st.set({ on: true, music: true, radio: false, mood: 'run', room: 1 });
  t.mock.timers.tick(5000);
  assert.ok(oscs > 0, 'Far away plays on floor 1');
  assert.ok(!made.some((el) => el.src === 'music/run.ogg' && !el.paused), 'the run track waits');
  st.set({ mood: 'fight', family: 'ransomware' });
  t.mock.timers.tick(5000);
  const fight = oscs;
  t.mock.timers.tick(10000);
  st.set({ room: 2, mood: 'run', family: null });
  t.mock.timers.tick(5000);
  const deeper = oscs;
  t.mock.timers.tick(10000);
  assert.equal(oscs, deeper, 'floor 2: no floor piece');
  st.set({ mood: 'home', room: null, floorAt: 1 });
  t.mock.timers.tick(5000);
  assert.ok(oscs > deeper, 'home on floor 1: Far away plays');
  st.set({ floorAt: 3 });
  t.mock.timers.tick(5000);
  const home3 = oscs;
  t.mock.timers.tick(10000);
  assert.equal(oscs, home3, 'home on floor 3: the home track');
  assert.ok(fight > 0);
  delete globalThis.document;
});
