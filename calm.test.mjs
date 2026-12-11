// Calm at speed (calm.mjs, r14-calm C · Fit the cycle): the budget, the program's quieter moves, the fit at Fast.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCalm, CALM } from './dist/calm.mjs';

const setup = ({ cycle = 8000, parts = {} } = {}) => {
  const st = { cycle };
  const calm = createCalm({ getState: () => ({ encounter: {} }), cycleMs: () => st.cycle, normalMs: 8000, part: (id) => parts[id] || null });
  return { calm, st };
};
const row = (id) => ({ dataset: { target: id } });
const plan = (ms) => ({ impact: 0, els: [{ delay: 0, dur: ms }] });

test('the budget: a burn and a small hit show only their number; two ability effects in flight at most', () => {
  const { calm } = setup({ parts: { a: { integrity: 50 } } });
  assert.equal(calm.afx(row('a'), { origin: 'here' }), null, 'a burn\'s flicker');
  assert.equal(calm.afx(row('a'), { power: 0.05, result: 'hit' }), null, 'under 10% of the part');
  assert.ok(calm.afx(row('a'), { power: 0.05, result: 'miss' }), 'a miss still plays');
  for (let i = 0; i < CALM.afx; i++) { const o = calm.afx(row('a'), { power: 0.2 }); assert.ok(o); calm.played(plan(5000), o); }
  assert.equal(calm.afx(row('a'), { power: 0.2 }), null, 'a third shows as its number');
  assert.ok(calm.afx(row('a'), { power: 0.2, kind: 'you' }), 'a command you typed always plays its effect');
  assert.ok(calm.afx(row('a'), { power: 0.2, crit: true }), 'a crit always plays');
  assert.ok(calm.afx(row('a'), { power: 0.4 }), 'a big hit always plays');
});

test('the program quieter: its small moves play calm at tier 1, no Recoil, punch or sparks, 3 shards; crits and breaks keep full weight', () => {
  const { calm } = setup({ parts: { a: { integrity: 50 }, b: { integrity: 0 } } });
  assert.equal(calm.auto, false);
  assert.equal(calm.shards('a'), CALM.shards.budget, 'yours: 5');
  assert.equal(calm.recoil('a', 'hit', { share: 0.2 }), true, 'your hit: the Recoil');
  calm.batch([{ type: 'resolved', auto: 'program' }]);
  assert.equal(calm.auto, true);
  assert.deepEqual(calm.afx(row('a'), { power: 0.2, kind: 'you' }), { power: 0.2, kind: 'you', lvl: 'calm', tier: 1 });
  assert.equal(calm.afx(row('a'), { power: 0.2, kind: 'you', crit: true }).lvl, undefined, 'a crit keeps its weight');
  assert.equal(calm.afx(row('b'), { power: 0.2, kind: 'you' }).lvl, undefined, 'the break keeps its weight');
  assert.equal(calm.recoil('a', 'hit', { share: 0.2 }), false, 'no Recoil');
  assert.equal(calm.recoil('a', 'crit', { share: 0.2 }), true);
  assert.equal(calm.punch(0.6), false); assert.equal(calm.sparks('a', ''), false); assert.equal(calm.sparks('a', 'crit'), true);
  assert.equal(calm.shards('a'), CALM.shards.quiet); assert.equal(calm.shards('b'), CALM.shards.budget, 'a part broken: 5');
  assert.deepEqual(calm.float('dmg', 1.2, { pop: true, share: 0.3 }), { share: CALM.pop }, 'a small pop');
  assert.equal(calm.float('dmg crit', 1.2, { pop: true, share: 0.3 }), null);
  assert.equal(calm.phoneHit(0.2), 0.1);
  calm.batch([{ type: 'resolved' }]);
  assert.equal(calm.auto, false, 'you typed: full weight again');
});

test('one shake, strike, lash and chip strike at a time unless heavy; at Fast a shake a quarter smaller and shorter, the board 1.36× quicker', () => {
  const { calm, st } = setup();
  assert.deepEqual(calm.shake(10, 400, false, 1), { px: 10, ms: 400 });
  assert.equal(calm.shake(10, 400, false, 1), null, 'one at a time');
  assert.deepEqual(calm.shake(10, 400, true, 1), { px: 10, ms: 400 }, 'a heavy one always');
  assert.equal(calm.strike({}), true); assert.equal(calm.strike({}), true); assert.equal(calm.strike({}), false); assert.equal(calm.strike({ result: 'crit' }), true);
  assert.equal(calm.lash({ power: 0.2 }), true); assert.equal(calm.lash({ power: 0.2 }), false); assert.equal(calm.lash({ power: 0.5 }), true);
  assert.equal(calm.chipStrike(), true); assert.equal(calm.chipStrike(), false);
  assert.equal(calm.tempo(), 1, 'Normal: as it was');
  st.cycle = 5000;
  assert.equal(calm.tempo().toFixed(2), '1.36');
  const fresh = setup({ cycle: 5000 }).calm;
  assert.deepEqual(fresh.shake(12, 400, false, 1), { px: 9, ms: 300 });
  assert.equal(fresh.afx(row('x'), { power: 0.2 }).lvl, 'calm', 'every ability effect calm at Fast');
});

test('at Fast a heavy lash queues behind the one in flight, two waiting at most; at Normal it plays at once', () => {
  const slow = setup().calm;
  assert.equal(slow.lash({ power: 0.5 }), true); assert.equal(slow.lash({ heavy: true }), true, 'Normal: a heavy one always plays');
  const { calm } = setup({ cycle: 5000 });
  assert.equal(calm.lash({ power: 0.5 }), true, 'the first plays now');
  const w1 = calm.lash({ heavy: true }), w2 = calm.lash({ power: 0.6 });
  assert.ok(w1 > 600 && w1 <= 700, `the second waits for the first (${w1} ms)`);
  assert.ok(w2 > 1300 && w2 <= 1400, `the third waits for the second (${w2} ms)`);
  assert.equal(calm.lash({ heavy: true }), false, 'a fourth is dropped');
  assert.equal(calm.lash({ power: 0.2 }), false, 'a light one is dropped while any is in flight');
});

test('two numbers on one part within 0.65 s sum into one, where the first rose', () => {
  const { calm } = setup();
  const el = (text) => { const e = { isConnected: true, textContent: text, style: { left: '10px', top: '20px' }, querySelector: () => null, remove() { e.isConnected = false; } }; return e; };
  const a = el('−12'), b = el('−7');
  calm.floated(a, '−12', 'dmg', '#p1', '');
  b.style.left = '40px';
  calm.floated(b, '−7', 'dmg', '#p1', '');
  assert.equal(a.isConnected, false, 'the first goes');
  assert.equal(b.textContent, '−19');
  assert.equal(b.style.left, '10px', 'where the first rose');
  const c = el('−5');
  calm.floated(c, '−5', 'dmg', '#p2', '');
  assert.equal(c.textContent, '−5', 'another part: its own');
});

// Mashing (app.js turnLocked, keysfx.mjs PACE): the next turn waits for this one's effects, and a card that waits for
// Enter takes none in its first moment, nor a held Enter's repeats.
test('the next turn waits for the effects in flight, the numbers and a beat, within 0.45 to 2 s of the turn', async () => {
  const { PACE, turnReadyAt } = await import('./dist/keysfx.mjs');
  const { calm } = setup({ parts: { a: { integrity: 50 } } });
  assert.equal(calm.until(), 0, 'nothing in flight');
  const t = performance.now();
  calm.played(plan(900), calm.afx(row('a'), { power: 0.2, kind: 'you' }));
  calm.lash({ power: 0.1 });
  assert.ok(calm.until() >= t + Math.max(900, CALM.lashMs) - 5 && calm.until() <= performance.now() + Math.max(900, CALM.lashMs), 'until the last effect ends');
  assert.equal(turnReadyAt(1000, 0, 0), 1000 + PACE.gap, 'a quiet turn: the gap');
  assert.equal(turnReadyAt(1000, 1800, 1200), 1800, 'the numbers landed and a beat');
  assert.equal(turnReadyAt(1000, 1200, 2100), 2100, 'an ability effect still in flight');
  assert.equal(turnReadyAt(1000, 0, 9000), 1000 + PACE.cap, 'never past the cap');
});
test('input grace: Enter closes no card in its first 0.6 s, nor on a held key\'s repeat', async () => {
  const { PACE, tooSoon } = await import('./dist/keysfx.mjs');
  assert.ok(tooSoon(1000 + PACE.grace - 1, 1000), 'just up');
  assert.ok(!tooSoon(1000 + PACE.grace, 1000), 'its moment passed');
  assert.ok(tooSoon(9000, 1000, true), 'a held Enter\'s repeat');
  assert.ok(!tooSoon(9000, undefined), 'a card up since the load');
});
