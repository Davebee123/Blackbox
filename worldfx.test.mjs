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
