// A phone holds one vibration (feel.mjs buzzer): the signs that buzz together pick one, by rank, and nothing lower
// replaces it while it plays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buzzer } from './dist/feel.mjs';

function rig() {
  let t = 0; const got = [], q = [];
  const b = buzzer((p) => got.push(p), () => t, (f) => q.push(f));
  return { b, got, run: () => { while (q.length) q.shift()(); }, at: (ms) => { t = ms; } };
}

test('one pattern per flush, the highest rank: act over a boss win over a win over a break over a hit', () => {
  const r = rig();
  r.b('hit', 10); r.b('break', [20, 40, 60]); r.b('win', [30, 60, 90]); r.b('cycle', 4); r.run();
  assert.deepEqual(r.got, [[30, 60, 90]]);
  r.at(1000); r.b('bosswin', [30, 60, 90, 60, 140]); r.b('act', [40, 60, 40, 60, 160]); r.run();
  assert.deepEqual(r.got.at(-1), [40, 60, 40, 60, 160]);
});

test("the cycle tick never replaces a win's pattern a moment later, and buzzes on its own once it's done", () => {
  const r = rig();
  r.b('win', [30, 60, 90]); r.run();
  r.at(1); r.b('cycle', 4); r.run();
  assert.deepEqual(r.got, [[30, 60, 90]]);
  r.at(200); r.b('cycle', 4); r.run();
  assert.deepEqual(r.got, [[30, 60, 90], 4]);
});

test('an equal or higher rank replaces what plays', () => {
  const r = rig();
  r.b('hurt', 80); r.run();
  r.at(20); r.b('hurt', 80); r.run();
  r.at(40); r.b('break', [20, 40, 60]); r.run();
  assert.deepEqual(r.got, [80, 80, [20, 40, 60]]);
});
