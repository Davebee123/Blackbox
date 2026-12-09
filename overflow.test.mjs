// The overflow (combat.mjs addItem, GAME_RULES.md "Stash"): no drop is ever scrapped on the way in. What doesn't fit the
// stash waits in the overflow (10, then held in your pack), oldest first; Connect is off while it holds anything; a freed
// slot pulls the oldest in; Make room scraps the oldest unloaded whites. Every source of items goes through it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, active, part, hooks, addItem, restore, hackerOf, selectEncounter, setDrop, overflowHeld, overflowRestore, makeRoomPick, UNIQUES, addLocation } from './dist/combat.mjs';
import { STASH_CAP, OVERFLOW_CAP, rollItem, uniqueItem, seeded } from './dist/gear.mjs';
import { play, connect, currentLocation } from './dist/run.mjs';
import * as FP from './dist/floorplan.mjs';
import { CONFIG } from './dist/data.mjs';
import { darknetBuy } from './dist/network.mjs';
import { tickMarket, sendGood } from './dist/market.mjs';
import { deal } from './dist/events.mjs';
import { earnEvent, earnedOf } from './dist/earned.mjs';
import { offer, STORY_LENGTH } from './dist/mail.mjs';
import { spoilsOf } from './dist/view.mjs';

hooks.now = () => 1_000_000;
const white = (i) => ({ ...rollItem(seeded(i + 1), { level: 5, rarity: 'stock' }), id: 'w' + i });
const fill = (s) => { s.stash ||= []; for (let i = 0; s.stash.length < STASH_CAP; i++) s.stash.push(white(1000 + i + s.stash.length)); };
const full = (L = 10) => { const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = L; fill(s); return s; };
// It waited: the stash still 40, the overflow one more, nothing deconstructed (components and code unchanged).
const waited = (s, run, why) => {
  const n = overflowHeld(s), c = s.components || 0, code = JSON.stringify(s.materials);
  run();
  assert.equal(s.stash.length, STASH_CAP, `${why}: the stash stays full`);
  assert.ok(overflowHeld(s) > n, `${why}: it waits in the overflow`);
  assert.equal(s.components || 0, c, `${why}: nothing deconstructed`);
  if (!/kill|boss|archive|Resident|vault|bank/i.test(why)) assert.equal(JSON.stringify(s.materials), code, `${why}: no code from a scrap`);
};
const kill = (s) => {
  if (s.encounter?.phase === 'alert') command(s, 'engage');
  for (let i = 0; i < 30 && active(s); i++) {
    for (const p of s.encounter.virus.parts) if (p.integrity > 0) Object.assign(p, { armor: 0, integrity: 1, attack: null });
    const p = s.encounter.virus.parts.find((x) => x.integrity > 0); command(s, 'spike ' + p.id); resolveCycle(s);
  }
};

test('a full stash: the drop waits in the overflow, uniques and set pieces too; past 10 it stays in your pack', () => {
  const s = full(), c = s.components || 0;
  const u = addItem(s, uniqueItem(UNIQUES['gate-bypass'], 10, seeded(1)));
  assert.ok(u && u.id, 'it comes back with its id');
  assert.equal(s.stash.length, STASH_CAP);
  assert.deepEqual(s.overflow.map((x) => x.id), [u.id]);
  const drop = s.logs.findLast((e) => e.type === 'drop');
  assert.ok(drop.over, 'its spoils row wears OVERFLOW');
  assert.match(drop.message, /waits in your overflow \(1\/10\)/);
  assert.ok(spoilsOf([drop])[0].over, 'the row carries the tag');
  for (let i = 0; i < OVERFLOW_CAP + 2; i++) addItem(s, rollItem(seeded(50 + i), { level: 10, rarity: 'tuned' }));
  assert.equal(overflowHeld(s), OVERFLOW_CAP + 3);
  assert.match(s.logs.findLast((e) => e.type === 'drop').message, /stays in your pack/);
  assert.equal(s.components || 0, c, 'nothing scrapped, not even the oldest white');
  assert.ok(s.stash.every((x) => x.id.startsWith('w')), 'no white pushed out');
});

test('a freed slot pulls the oldest waiting drop in; the last one opens Connect', () => {
  const s = full();
  const a = addItem(s, rollItem(seeded(2), { level: 10, rarity: 'tuned' })), b = addItem(s, rollItem(seeded(3), { level: 10, rarity: 'custom' }));
  command(s, 'deconstruct ' + s.stash[0].id);
  assert.ok(s.stash.some((x) => x.id === a.id) && s.overflow[0].id === b.id, 'the oldest first');
  command(s, 'deconstruct ' + s.stash[0].id);
  assert.equal(overflowHeld(s), 0);
  assert.ok(s.logs.some((e) => e.type === 'overflow-clear'), 'the block lifts');
  // a new drop never jumps the queue
  fill(s); s.stash.pop(); s.overflow.push({ ...white(7), id: 'q1' });
  const c = addItem(s, rollItem(seeded(4), { level: 10, rarity: 'tuned' }));
  assert.ok(s.stash.some((x) => x.id === 'q1') && s.overflow[0].id === c.id, 'the waiting one went in first');
});

test('Make room: exactly as many of the oldest unloaded whites as the overflow holds, then the drops move in', () => {
  const s = full();
  const loaded = s.stash[0];
  s.gear.rigs.breaker = [loaded.id];
  s.stash[1] = { ...rollItem(seeded(9), { level: 5, rarity: 'tuned' }), id: 'blue' };
  for (let i = 0; i < 3; i++) addItem(s, rollItem(seeded(20 + i), { level: 10, rarity: 'tuned' }));
  const pick = makeRoomPick(s).map((x) => x.id);
  assert.deepEqual(pick, s.stash.filter((x) => x.rarity === 'stock' && x.id !== loaded.id).slice(0, 3).map((x) => x.id), 'the three oldest whites no class runs');
  const c = s.components || 0;
  command(s, 'makeroom');
  assert.equal(overflowHeld(s), 0);
  assert.equal(s.stash.length, STASH_CAP);
  assert.ok(pick.every((id) => !s.stash.some((x) => x.id === id)), 'those three went');
  assert.ok(s.stash.some((x) => x.id === loaded.id) && s.stash.some((x) => x.id === 'blue'), 'the loaded white and the blue stay');
  assert.ok((s.components || 0) > c, 'their salvage');
  assert.match(command(s, 'makeroom').at(-1).message, /overflow is empty/);
});

test('the block: Connect is off for every server, SPRAWL-00 too, until the overflow is empty', () => {
  const s = full();
  command(s, 'developer location worm');
  addItem(s, rollItem(seeded(5), { level: 10, rarity: 'tuned' }));
  const loc = s.locations[0];
  assert.match(connect(s, loc.id).at(-1).message, /overflow holds 1/);
  assert.ok(!s.run, 'not connected');
  assert.match(play(s, 'connect sprawl').at(-1).message, /overflow holds 1/);
  assert.ok(!s.run);
  command(s, 'makeroom');
  connect(s, loc.id);
  assert.ok(s.run, 'connected once it is empty');
});

test('the run you are on stays open: a drop on it waits, and jacking out banks into the overflow', () => {
  const s = full();
  command(s, 'developer location worm');
  connect(s, s.locations[0].id);
  assert.ok(s.run);
  waited(s, () => addItem(s, rollItem(seeded(6), { level: 10, rarity: 'tuned' })), 'a drop mid-run');
  s.run.pack.push({ path: '/x/#t', name: 'protocol.bin', kind: 'gear', size: '32k', item: rollItem(seeded(7), { level: 10, rarity: 'custom' }) });
  waited(s, () => play(s, 'jack out'), 'the Pack banked at a jack out');
  assert.ok(!s.run, 'jacking out works');
  assert.equal(overflowHeld(s), 2);
});

test('vault files: the vault opens into the pack, and banking them waits', () => {
  const s = full();
  command(s, 'developer location ransomware');
  connect(s, s.locations[0].id);
  const R = s.rooms, v = R.graph.vaults[0];
  R.visit.keys.push(v); R.at = v; R.visit.walked[v] = true; R.screen = null; FP.look(s); FP.act(s, 'open');
  const gear = s.run.pack.filter((f) => f.kind === 'gear').length;
  assert.ok(gear, 'the vault holds a protocol');
  const n = overflowHeld(s);
  play(s, 'jack out');
  assert.equal(overflowHeld(s), n + gear, 'every vault protocol waits');
  assert.equal(s.stash.length, STASH_CAP);
});

test('a home kill: its drop waits', () => {
  const s = full();
  let got = 0;
  for (let k = 0; k < 60 && !got; k++) {
    s.rng = (k * 2654435761 + 7) >>> 0;
    const n = overflowHeld(s);
    selectEncounter(s, 'random', k + 1, { level: 10, mutation: null, quiet: true });
    kill(s);
    got = overflowHeld(s) - n;
  }
  assert.ok(got > 0, 'a kill dropped into the overflow');
  assert.equal(s.stash.length, STASH_CAP);
});

test('a boss: its sure item waits', () => {
  const s = full(20);
  const n = overflowHeld(s);
  selectEncounter(s, 'random', 7, { level: 20, mutation: null, family: 'worm', name: 'RELAY-KING', boss: 'relayking', quiet: true });
  s.encounter.soft = 1;
  kill(s);
  assert.ok(overflowHeld(s) > n, 'the boss item waits');
  assert.equal(s.stash.length, STASH_CAP);
});

test('a set piece waits', () => {
  const s = full(50);
  let it = null;
  for (let i = 0; i < 40 && !it; i++) it = setDrop(s, { kind: 'crew', id: 'foreman' }, 50, 'THE FOREMAN');
  assert.ok(it && s.overflow.some((x) => x.id === it.id), 'the piece is in the overflow');
});

test('a contract\'s protocol and a strain streak\'s trophy wait', () => {
  const s = full(12);
  s.mail.story = STORY_LENGTH; s.mail.jobs = []; s.standing.halcyon = 40; s.mail.nextOfferAt = 1_000_000;
  let o;
  for (let i = 0; i < 400 && !o; i++) { s.mail.offers = []; const x = offer(s, 1_000_000); if (x.type === 'materials' && x.offBooks) o = x; }
  s.mail.offers = [o];
  command(s, `mail accept ${o.id}`);
  s.materials[o.material] = 99;
  const n = overflowHeld(s), c = s.components || 0;
  command(s, `mail deliver ${o.id}`);
  assert.ok(overflowHeld(s) > n, 'the contract bonus waits');
  assert.equal(s.components || 0, c);
  let got = false;
  for (let i = 0; i < 60 && !got; i++) {
    const id = 9000 + i, m = overflowHeld(s);
    s.slayer = { streak: 4 }; s.rng = (i * 40503 + 11) >>> 0;
    s.mail.jobs.push({ id, type: 'strain', strain: 'x', family: 'worm', count: 1, got: 1, level: 12, reward: { credits: 10, xp: 1 } });
    command(s, `mail deliver ${id}`);
    got = s.logs.some((e) => e.type === 'drop' && /^Streak reward: /.test(e.message)) && overflowHeld(s) > m;
  }
  assert.ok(got, 'the streak trophy waits');
});

test('an event\'s protocol waits (a courier)', () => {
  const s = full(6);
  addLocation(s, 'worm'); addLocation(s, 'ransomware'); s.locations.forEach((l) => { l.rogue = false; });
  const ev = deal(s, 'courier');
  command(s, `event fight ${ev.id}`);
  const n = overflowHeld(s);
  kill(s);
  assert.ok(overflowHeld(s) > n, 'the courier\'s drop waits');
  assert.equal(s.stash.length, STASH_CAP);
});

test('an earned piece waits', () => {
  const s = full(16);
  for (let i = 0; i < 40 && !s.collection?.sweetener; i++) earnEvent(s, { kind: 'bait', floor: 3 });
  assert.ok(earnedOf(s, 'sweetener').got, 'earned');
  assert.ok(s.overflow.some((x) => x.unique === 'sweetener'), 'it waits in the overflow');
});

test('a market transfer\'s protocol waits when it lands', () => {
  const s = full();
  command(s, 'mail'); s.mail.boardOpen = true; s.hubFound = { glassjaw: true, kestrel: true, lantern: true, nullchoir: true }; // the hubs open
  sendGood(s, 'halcyon', 'shelf', 'a protocol', 0, 10, 1_000_000, rollItem(seeded(8), { level: 10, rarity: 'custom' }));
  waited(s, () => tickMarket(s, 1_000_000 + 24 * 3600000), 'a market transfer');
});

test('the darknet\'s unique waits', () => {
  const s = full();
  s.server.credits = 1e6; s.materials.exploit = 999;
  const ex = s.materials.exploit;
  const n = overflowHeld(s);
  darknetBuy(s, { level: 10, unique: 'gate-bypass' });
  assert.ok(overflowHeld(s) > n);
  assert.ok(s.materials.exploit < ex, 'it was paid for');
  assert.equal(s.stash.length, STASH_CAP);
});

test('a Resident\'s first fall and the archive wait', () => {
  const s = full();
  command(s, 'developer location ransomware');
  connect(s, s.locations[0].id);
  const R = s.rooms, v = R.graph.vaults[0];
  R.visit.keys.push(v); R.at = v; R.visit.walked[v] = true; R.screen = null; FP.look(s); FP.act(s, 'open');
  const core = R.graph.core, near = FP.neighbours(R.graph, core)[0];
  R.at = near; R.visit.walked[near] = true; R.screen = null; FP.look(s); FP.go(s, core); if (R.screen?.kind === 'virus') FP.act(s, 'engage');
  const n = overflowHeld(s);
  kill(s); FP.settle(s);
  assert.ok(currentLocation(s).takenOver, 'taken over');
  assert.ok(s.logs.some((e) => e.type === 'drop' && / Resident carried /.test(e.message) && e.over), 'the Resident\'s protocol waits');
  assert.ok(overflowHeld(s) > n);
  const m = overflowHeld(s);
  FP.WORLD.exfilWon(s, { path: '/archive' }, { virus: { level: 10 } });
  assert.ok(overflowHeld(s) > m, 'the archive\'s item waits');
});

test('the save: an older one gains an empty overflow; restoring twice keeps what waits', () => {
  const s = full();
  delete s.overflow;
  overflowRestore(s); overflowRestore(s);
  assert.deepEqual(s.overflow, []);
  addItem(s, rollItem(seeded(11), { level: 10, rarity: 'tuned' }));
  const raw = JSON.parse(JSON.stringify(s));
  const back = restore(raw);
  assert.equal(back.overflow.length, 1, 'what waits survives a save');
  delete raw.overflow;
  assert.deepEqual(restore(raw).overflow, [], 'an older save: none');
});
