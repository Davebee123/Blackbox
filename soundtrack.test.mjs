// The soundtrack's tracks (dist/soundtrack.mjs): a mood that comes back resumes its track where it left off, a fight
// with no theme keeps the track that was playing, and home.ogg loops over its seam on two elements.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSoundtrack, SEAM } from './dist/soundtrack.mjs';
import { FIGHT_THEMES } from './dist/fightmusic.mjs';

const param = () => ({ value: 0, cancelScheduledValues() {}, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime(v) { this.value = v; }, setTargetAtTime() {}, exponentialRampToValueAtTime() {} });
const node = () => ({ gain: param(), connect(n) { return n; }, disconnect() {} });
const ctx = { currentTime: 0, state: 'running', sampleRate: 48000, createGain: node, createMediaElementSource: node, destination: node() };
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
