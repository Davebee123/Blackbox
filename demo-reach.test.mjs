// Goals the demo can't finish (docs/demo-plan.md, motivation 4): a count past what a demo run reaches by the end card is
// Full game, like a deeper floor: out of Goals, Nearly there and pins, its Ledger line and row marked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, hackerOf, addLocation, UNIQUES, command } from './dist/combat.mjs';
import { DEMO_BUILD, setDemo } from './dist/demo.mjs';
import { achievements, achById, inBuild, pieceInBuild, demoReach, BOARDS, REACH_OF, progressOf } from './dist/achievements.mjs';
import { goalsOf, refreshGoals, pinKeys } from './dist/goals.mjs';
import { EARNED } from './dist/earned.mjs';
import { graphOf, serverSlot } from './dist/floors.mjs';
import { roomsFor } from './dist/netrooms.mjs';
import { MASTERY } from './dist/mastery.mjs';
MASTERY.on = true; // the whole catalog, the Mastery group with it (it is switched off for now)

const demo = (fn) => { setDemo(DEMO_BUILD); try { return fn(); } finally { setDemo(null); } };
const OUT_ACH = ['x-hours', 'f-contracts', 'k-curator', 'x-cascade', 'x-quarantine', 'x-traced', 'd-slots', 'k-pieces', 'f-nullchoir', 'cl-ten', 'cl-mastery-kit', 'o-dropin'];
const OUT_PIECES = ['one-way', 'turnout', 'dray', 'tailgate'];

test("the demo's goal list: what a run can't reach by the end card is Full game", () => demo(() => {
  const r = demoReach();
  assert.ok(r.hours > 6 && r.hours < 10, `about 8 hours to 14 (${r.hours})`);
  assert.equal(r.traced, 22, 'floors 1 and 2: 10 and 12 server slots');
  for (const id of OUT_ACH) assert.equal(inBuild(achById(id)), false, id);
  for (const id of ['k-collector', 'c-win-100', 'x-mapper', 'o-grid', 'f-lantern', 'f-halcyon']) assert.equal(inBuild(achById(id)), true, id);
  assert.ok(r.tens < 4, `four classes to 10 is past the demo (${r.tens})`);
  for (const id of OUT_PIECES) assert.equal(pieceInBuild(UNIQUES[id]), false, id);
  for (const id of ['street-atlas', 'dead-end', 'waybill', 'regular', 'quiet-hours']) assert.equal(pieceInBuild(UNIQUES[id]), true, id);
  for (const u of EARNED.filter((x) => x.earn.floor > DEMO_BUILD.floor)) assert.equal(pieceInBuild(u), false, `${u.id}: past floor 2`);
  const s = fresh();
  for (const [id, [, n]] of Object.entries(REACH_OF)) assert.equal(progressOf(achById(id), s)[1], n, `${id}'s target`);
}));

test('the full game pays all of it', () => {
  for (const a of achievements()) if (REACH_OF[a.id]) assert.equal(inBuild(a), true, a.id);
  for (const id of ['d-slots', 'k-pieces', 'f-nullchoir', 'cl-mastery-kit', 'o-dropin']) assert.equal(inBuild(achById(id)), true, id);
  for (const u of EARNED) assert.equal(pieceInBuild(u), true, u.id);
  assert.equal(demoReach(), null);
});

test('a locked goal stays out of the tracker, auto or pinned, and its pin is refused', () => demo(() => {
  const s = fresh(); hackerOf(s).level = 12; s.pace = { kills: 0, ms: 0 };
  s.achievements = { n: { contracts: 20, cascade: 20 } };
  s.earned = { turnout: 12, dray: 20, 'dead-end': 3 };
  s.pins = ['turnout'];
  refreshGoals(s);
  const keys = goalsOf(s).map((g) => g.key);
  for (const k of ['a:f-contracts', 'a:x-cascade', 'p:turnout', 'p:dray']) assert.ok(!keys.includes(k), k);
  assert.ok(!pinKeys(s).includes('p:turnout'), 'a pin it had before stays out');
  s.pins = [];
  assert.match(command(s, 'pin one-way').map((e) => e.message).join(' '), /in the full game/);
  assert.deepEqual(s.pins, []);
}));

test("BOARDS is the median run's boards on the demo's floors", () => {
  const got = { ricochet: [], juggle: [], quarantine: [] };
  for (let seed = 1; seed <= 40; seed++) {
    const s = fresh(); s.netSeed = seed * 7919;
    const c = { ricochet: 0, juggle: 0, quarantine: 0 };
    for (const f of [1, 2]) for (const [id, node] of Object.entries(graphOf(s, f).nodes)) {
      if (!serverSlot(node)) continue;
      const loc = addLocation(s, node.family, f, null, id), ks = Object.values(roomsFor(s, loc)?.graph?.rooms || {}).map((x) => x.kind);
      for (const k in c) if (ks.includes(k) && (!BOARDS[k].floor || BOARDS[k].floor === f)) c[k]++;
    }
    for (const k in c) got[k].push(c[k]);
  }
  for (const k in got) { const mean = got[k].reduce((a, b) => a + b, 0) / got[k].length; assert.ok(Math.abs(mean - BOARDS[k].n) <= 1, `${k}: ${mean.toFixed(2)} a run`); }
});
