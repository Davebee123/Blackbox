// The map between fights, moving (dist/worldfx.mjs): the feel pass's world picks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rideMs, LIFT } from './dist/worldfx.mjs';
import { rideOf } from './dist/cues.mjs';

test('the floor lift: the car rides as long as the Plumb says, the map out and in within half a second', () => {
  for (let n = 1; n <= 7; n++) assert.ok(Math.abs(rideMs(n) / 1000 - rideOf(n)) < 1e-9, `${n} floors`);
  assert.ok(LIFT.inDelay + LIFT.inFor <= 500 && LIFT.out < LIFT.inDelay + LIFT.inFor);
});

test('the world moves on transform and opacity only', () => {
  const src = readFileSync(new URL('./dist/worldfx.mjs', import.meta.url), 'utf8');
  for (const m of src.matchAll(/\{ ?(\w+):/g)) if (/^(filter|boxShadow|color|background|width|height|left|top)$/.test(m[1]) && src.slice(m.index - 40, m.index).includes('play(')) assert.fail(`animates ${m[1]}`);
});

test('the floor ground, Carried: the light pools round your room, and fades up where you arrive', async () => {
  const { poolSvg, POOL, POOL_FADE } = await import('./dist/ground.mjs');
  const o = { id: 'w', rooms: [{ x: 0, y: 0 }, { x: 200, y: 0 }], links: [[{ x: 0, y: 0 }, { x: 200, y: 0 }]], box: { w: 150, h: 120, link: 24 }, size: { w: 124, h: 94 }, here: { x: 200, y: 0 }, view: [-100, -100, 400, 300] };
  for (let f = 1; f <= 8; f++) assert.ok(POOL[f] && poolSvg(f, o).includes('fp-pool'), `floor ${f} has its pool`);
  assert.equal(poolSvg(1, { ...o, here: null }), '');
  const still = poolSvg(1, o), step = poolSvg(1, { ...o, prev: { x: 0, y: 0 }, since: 0 }), late = poolSvg(1, { ...o, prev: { x: 0, y: 0 }, since: POOL_FADE.inDelay + POOL_FADE.in + 1 });
  assert.ok(!still.includes('fp-pool-in') && !late.includes('fp-pool-in') && !late.includes('fp-pool-out'));
  assert.ok(step.includes('fp-pool-in') && step.includes('fp-pool-out'));
  assert.ok(poolSvg(1, { ...o, prev: { x: 0, y: 0 }, since: 200 }).includes('animation-delay:-200ms'), 'a redraw mid-fade carries the fade on');
});

test('text into space: every moment has its voice, timed inside its own moment', async () => {
  const { CUES, WORLD_BEATS } = await import('./dist/cues.mjs');
  for (const k of ['ts-entry', 'ts-trace', 'ts-drawn', 'ts-mapped', 'ts-hidden', 'ts-ping', 'ts-ring', 'ts-unseal', 'hub-label', 'arrive']) assert.equal(typeof CUES[k], 'function', k);
  const { PING, UNSEAL } = await import('./dist/textspace.mjs');
  assert.ok(WORLD_BEATS.ping.back * 1000 === PING.back && WORLD_BEATS.ping.reads[1] * 1000 === PING.fam, 'the ping is heard where it is seen');
  assert.ok(WORLD_BEATS.unseal.open * 1000 >= UNSEAL.drop && WORLD_BEATS.unseal.open * 1000 <= UNSEAL.drop + UNSEAL.dropFor, 'the release under SEALED dropping');
  assert.ok(PING.label > PING.fold && PING.done > PING.label);
});

test('the map labels a pinged ? with its family', () => {
  const view = readFileSync(new URL('./dist/view.mjs', import.meta.url), 'utf8');
  assert.match(view, /h\.pinged && h\.family \? `<text class="mfam"/);
});
