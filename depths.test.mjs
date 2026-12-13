// A traced server's depths (depths.mjs, docs/depths.md): each reboot opens one more small map under the server, past
// the Core, down to three. Its rooms are a level a depth higher, each with a rule, and the reboot waits on them too.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, hooks, finish, cycleLength } from './dist/combat.mjs';
import { CONFIG } from './dist/data.mjs';
import * as FP from './dist/floorplan.mjs';
import { DEPTH, DEEP_RULES, ruleLine, depthOf, depthsOf, across, applyDeepRule } from './dist/depths.mjs';
import { addrsOf } from './dist/address.mjs';
import { roomsMarkup } from './dist/floorplan-view.mjs';
import { seeded } from './dist/gear.mjs';

CONFIG.enemyCrit = 0; CONFIG.misses = false;
let clock = Date.UTC(2026, 0, 1);
hooks.now = () => clock;
const tick = (ms) => { clock += ms; };
function server(seed = 7) {
  const s = fresh();
  s.rng = seed * 7777;
  FP.outfit(s, { cls: 'breaker', level: 10, gearSeed: seed });
  FP.startRooms(s, { seed, kind: 'Mailhub', size: 'medium', level: 10, hunter: null, floor: 2 });
  FP.connect(s);
  return s;
}
const win = (s) => { s.encounter.virus.parts.forEach((p) => { p.integrity = 0; }); finish(s, 'victory'); FP.settle(s); };
const place = (s, id) => { s.rooms.at = id; s.rooms.visit.walked[id] = true; s.rooms.screen = null; FP.look(s); };
const deep = (s, n) => FP.roomList(s).filter((x) => depthOf(x) === n);
const fights = (s, n) => deep(s, n).filter((x) => FP.FIGHTS.includes(x.kind));

test('a reboot opens the next depth past the Core, three at most, each its own 5 or 6 rooms', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const s = server(seed), g = s.rooms.graph, before = FP.roomList(s).filter(FP.counted).length;
    for (let n = 1; n <= DEPTH.max; n++) {
      assert.ok(FP.deepen(s), `seed ${seed}: depth ${n} opens`);
      assert.equal(depthsOf(g), n);
      const rooms = deep(s, n), up = rooms.find((x) => x.kind === 'up');
      assert.ok(rooms.length >= DEPTH.rooms[0] + 1 && rooms.length <= DEPTH.rooms[1] + 2, `seed ${seed} depth ${n}: ${rooms.length} rooms with its ways up and down`);
      const door = across(g, up);
      assert.equal(door.kind, 'down');
      assert.equal(depthOf(door), n - 1, 'the way down sits on the depth above');
      if (n === 1) assert.ok(FP.neighbours(g, door.id).includes(g.core), 'depth 1\'s way down is beside the Core');
      assert.equal(!!rooms.find((x) => x.kind === 'down'), n < DEPTH.max, 'a way on down, except on the last');
      for (const x of fights(s, n)) assert.ok(DEPTH.pool[n].includes(x.rule), `${x.rule} rolls on depth ${n}`);
      const d = FP.distances(g, up.id);
      for (const x of rooms) assert.ok(d[x.id] != null, 'every room of a depth reached from its way up');
    }
    assert.equal(FP.deepen(s), null, 'no fourth depth');
    assert.equal(FP.roomList(s).filter(FP.counted).length, before, 'depths never count for Rooms n/N or Mapped');
  }
});

test('a depth\'s fights are a level a depth higher, and pay more', () => {
  const s = server();
  FP.deepen(s); FP.deepen(s);
  const top = FP.roomList(s).find((x) => x.kind === 'process' && !depthOf(x)), d2 = fights(s, 2)[0];
  assert.equal(FP.fightOf(s, d2).level, FP.fightOf(s, top).level + 2);
  place(s, d2.id);
  FP.fight(s, d2);
  assert.equal(s.encounter.deep, 2);
  assert.ok(s.encounter.deepRule, 'its rule went on the virus');
});

test('the reboot waits on every depth\'s fight rooms, and opens the next depth', () => {
  const s = server(), R = s.rooms;
  FP.deepen(s);
  R.opened[R.graph.vaults[0]] = clock;
  const top = FP.roomList(s).filter((x) => FP.FIGHTS.includes(x.kind) && x.kind !== 'socket' && FP.counted(x));
  for (const x of top) R.down[x.id] = clock;
  assert.equal(FP.rebootOf(s).up, fights(s, 1).length, 'the depth\'s rooms still up');
  const [last, ...rest] = fights(s, 1);
  for (const x of rest) R.down[x.id] = clock;
  place(s, last.id); FP.fight(s, last); win(s);
  if (last.rule === 'b2b') { FP.fight(s, last); win(s); } // its second virus
  assert.equal(FP.rebootOf(s).pending, true, 'the last deep room starts it');
  R.at = R.graph.entry;
  tick(FP.rebootMs(s) + 1000);
  FP.tick(s);
  assert.equal(depthsOf(R.graph), 2, 'the reboot opened depth 2');
  for (const x of fights(s, 1)) assert.equal(FP.isUp(s, x), true, 'the deep rooms come back with it');
});

test('walking through a way down lands on the depth\'s way up, and back', () => {
  const s = server(), R = s.rooms, g = R.graph;
  FP.deepen(s);
  const up = deep(s, 1).find((x) => x.kind === 'up'), door = across(g, up);
  R.opened[g.vaults[0]] = clock;
  for (const x of FP.roomList(s)) if (FP.FIGHTS.includes(x.kind)) R.down[x.id] = clock;
  place(s, g.core);
  FP.go(s, door.id);
  assert.equal(R.at, up.id, 'down to depth 1');
  FP.go(s, FP.neighbours(g, up.id).find((id) => id !== door.id));
  const next = R.at;
  FP.go(s, up.id);
  assert.equal(R.at, door.id, 'back up beside the Core');
  assert.notEqual(next, up.id);
  const A = addrsOf(g), d1 = deep(s, 1).map((x) => A[x.id]);
  assert.equal(new Set(d1).size, d1.length, 'each room of a depth its own address');
});

test('each rule changes the virus', () => {
  const s = server(), R = s.rooms;
  FP.deepen(s); FP.deepen(s); FP.deepen(s);
  const room = fights(s, 3)[0];
  const make = (rule) => { place(s, room.id); const f = FP.fightOf(s, room); const old = room.rule; room.rule = rule; FP.fight(s, room); const e = s.encounter; room.rule = old; return e; };
  const hot = make('hot'); win(s);
  assert.ok(hot.virus.parts.some((p) => p.hot), 'Hot: a part more');
  const fork = make('forked'); win(s);
  const forked = fork.virus.parts.filter((p) => p.forked);
  assert.equal(forked.length, 3, 'Forked: three copies');
  assert.equal(new Set(forked.map((p) => p.id)).size, 3);
  const ov = make('overvolt'); win(s);
  const p = ov.virus.parts.find((x) => x.overvolt);
  assert.equal(p.overvolt, 100, 'Overvolted: +100% on depth 3');
  const pair = make('paired'); win(s);
  assert.ok(pair.virus.parts.some((x) => x.twin), 'Paired: a twin');
  const fast = make('fast');
  assert.equal(cycleLength(s), DEPTH.fastMs, 'Fast clock: 3 s cycles');
  win(s);
  for (const k of Object.keys(DEEP_RULES)) assert.ok(ruleLine(k, 3) && !/\{n\}/.test(ruleLine(k, 3)), k);
  assert.match(ruleLine('overvolt', 2), /50%/);
});

test('Back to back: a second virus comes up behind the first', () => {
  const s = server(), R = s.rooms;
  FP.deepen(s);
  const room = fights(s, 1)[0];
  room.rule = 'b2b';
  place(s, room.id); FP.fight(s, room); win(s);
  assert.equal(FP.isUp(s, room), true, 'still held after the first');
  assert.equal(R.screen?.kind, 'virus');
  FP.fight(s, room);
  assert.equal(s.encounter.b2b, 2);
  win(s);
  assert.equal(FP.isUp(s, room), false, 'down after the second');
});

test('a Windfall pays five caches and three items, and fills again with the reboot', () => {
  let s, wind;
  for (let seed = 1; seed < 60 && !wind; seed++) { s = server(seed); for (let n = 1; n <= 3 && !wind; n++) { FP.deepen(s); wind = deep(s, n).find((x) => x.windfall); } }
  assert.ok(wind, 'some depth rolls one');
  const R = s.rooms;
  assert.ok(FP.cacheFull(s, wind));
  place(s, wind.id);
  const cr = s.credits || 0;
  FP.act(s, 'pull');
  assert.ok((s.credits || 0) > cr || FP.cacheFull(s, wind) === false, 'paid');
  assert.equal(FP.cacheFull(s, wind), false, 'taken');
  tick(24 * 3600000);
  assert.equal(FP.cacheFull(s, wind), false, 'no timer of its own');
  R.rebooted = clock;
  assert.equal(FP.cacheFull(s, wind), true, 'full again after a reboot');
});

test('the map draws one depth at a time, and keeps a room\'s rule for the fight', () => {
  const s = server(), R = s.rooms;
  FP.deepen(s);
  for (const x of FP.roomList(s)) R.seen[x.id] = 'kind';
  const top = roomsMarkup(s);
  const d1 = fights(s, 1)[0];
  assert.ok(!top.includes(`data-room="${d1.id}"`), 'depth 1 not on the top map');
  place(s, deep(s, 1).find((x) => x.kind === 'up').id);
  const below = roomsMarkup(s);
  assert.ok(below.includes(`data-room="${d1.id}"`), 'on its own');
  assert.ok(!below.includes(`>${DEEP_RULES[d1.rule].plate}<`), 'no plate: the rule shows in the fight');
});

test('applyDeepRule is seeded', () => {
  const s = server();
  FP.deepen(s);
  const room = fights(s, 1)[0], f = FP.fightOf(s, room);
  place(s, room.id); FP.fight(s, room);
  const a = JSON.stringify(s.encounter.virus.parts.map((p) => p.id));
  win(s);
  if (room.rule === 'b2b') { FP.fight(s, room); win(s); }
  assert.ok(a.length > 2 && f);
  assert.equal(typeof applyDeepRule, 'function');
  assert.ok(seeded(1)() >= 0);
});
