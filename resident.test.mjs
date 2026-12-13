import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, part, active, hooks } from './dist/combat.mjs';
import { play, connect, currentLocation, residentLevel } from './dist/run.mjs';
import * as FP from './dist/floorplan.mjs';
import { CONFIG, BOSSES } from './dist/data.mjs';
import { ACT_BARS } from './dist/acts.mjs';
import { tickNetwork } from './dist/invasion.mjs';

const say = (s, t) => play(s, t);
const onRun = (family = 'ransomware') => { const s = fresh(); command(s, `developer location ${family}`); connect(s, s.locations[0].id); return s; };
const finishOff = (s, id) => { // every act of a boss's (act bars, acts.mjs): each ends when its last part breaks
  for (let n = 0; n < 4 && s.encounter?.phase === 'active'; n++) {
    for (const p of s.encounter.virus.parts) Object.assign(p, { integrity: 0, armor: 0 });
    part(s, id).integrity = 1;
    command(s, 'spike ' + id);
    resolveCycle(s);
  }
};
const winFight = (s) => { if (!active(s)) command(s, 'engage'); finishOff(s, s.encounter.virus.parts[0].id); FP.settle(s); };
// Since R1 a server is rooms (netrooms.mjs): the vault's key is an elite's, the Resident waits in the Core.
const at = (s, id) => { const R = s.rooms; R.at = id; R.visit.walked[id] = true; R.screen = null; FP.look(s); };
// To the open vault: the key in hand (its elite beaten), the vault opened.
const openVault = (s) => { const loc = currentLocation(s), R = s.rooms, v = R.graph.vaults[0]; R.visit.keys.push(v); at(s, v); FP.act(s, 'open'); return loc; };
const coreRoom = (s) => s.rooms.graph.rooms[s.rooms.graph.core];
// Into the Core: the Resident's fight starts.
const toCore = (s) => { const R = s.rooms; at(s, FP.neighbours(R.graph, R.graph.core)[0]); FP.go(s, R.graph.core); if (R.screen?.kind === 'virus') FP.act(s, 'engage'); };

test('opening the vault no longer takes the server: it unseals the Core, where the Resident lives', () => {
  const s = onRun();
  const loc = currentLocation(s);
  assert.ok(s.run.rooms && !FP.coreOpen(s), 'the Core is sealed before the vault opens');
  openVault(s);
  assert.equal(loc.takenOver, undefined, 'not yours yet');
  assert.ok(FP.coreOpen(s) && FP.isUp(s, coreRoom(s)), 'the Core is open, and the Resident holds it');
  toCore(s);
  assert.ok(active(s) || s.encounter?.phase === 'alert', 'the Resident fight starts');
  assert.equal(s.encounter.virus.boss, 'landlord'); // on test in the Resident's place (landlord.mjs)
  assert.equal(s.encounter.virus.level, residentLevel(loc));
});

test('beating the Resident takes the server; the core goes quiet', () => {
  const s = onRun();
  const loc = openVault(s);
  toCore(s);
  winFight(s);
  assert.ok(loc.takenOver);
  assert.equal(FP.isUp(s, coreRoom(s)), false, 'nothing holds the Core of a server you hold');
});

test('losing to a Resident leaves it as it was: no level up, so retrying is never harder', () => {
  const s = onRun();
  const loc = openVault(s);
  const base = residentLevel(loc);
  toCore(s);
  s.run.integrity = 1;
  for (const p of s.encounter.virus.parts) if (p.attack) p.attack.due = s.encounter.cycle;
  for (let i = 0; i < 6 && active(s); i++) { command(s, 'hold'); resolveCycle(s); }
  assert.ok(!active(s) && loc.takenOver === undefined, 'it beat you');
  assert.equal(residentLevel(loc), base);
});

// Every Resident's acts are act bars; the beat and each act's rule are in acts.test.mjs.
test('a boss has phases (GAME_RULES.md "Solo bosses", act bars): breaking every part of the Resident starts its next act, every part back at full', () => {
  const s = onRun('ghostroot');
  s.landlord = 'old'; // the Resident in acts (developer landlord old)
  openVault(s);
  toCore(s);
  const e = s.encounter, v = e.virus;
  assert.ok(v.phases.length && v.enrageAt === v.actAt + ACT_BARS.enrage, 'it enrages a set number of cycles into each act (acts.mjs ACT_BARS)');
  assert.equal(e.bossRule, 'a');
  assert.ok(e.actBars, 'its phases are act bars');
  const core = v.parts.find((p) => p.core);
  assert.ok(core && core.special && core.ticks.every((t) => t.phase == null), 'its ♛ part carries plain ticks');
  // A part left standing holds the act.
  for (const p of v.parts) { p.armor = 0; if (p !== core) p.integrity = 0; }
  command(s, 'hold'); resolveCycle(s);
  assert.ok(!v.phases[0].done, 'the ♛ still stands: no act');
  for (const p of v.parts) p.integrity = 0;
  command(s, 'hold'); resolveCycle(s);
  assert.ok(v.phases[0].done, 'every part broken: the next act');
  assert.ok(v.parts.every((p) => p.integrity === p.max && p.armor === p.maxArmor), 'back at full');
  assert.ok(s.logs.some((e2) => e2.type === 'phase'));
});

test('a boss enrages: from its cycle every attack lands every cycle', () => {
  const s = onRun();
  openVault(s);
  toCore(s);
  const v = s.encounter.virus;
  s.run.integrity = s.run.max = 1e6;
  for (const p of v.parts) { p.max = p.integrity = 1e6; p.armor = 0; p.touched = true; } // hit, so its Rent stays small (acts.mjs)
  for (let i = 0; i < v.enrageAt + 1 && active(s); i++) { command(s, 'hold'); resolveCycle(s); }
  assert.ok(v.enraged);
  assert.ok(v.parts.filter((p) => p.attack).every((p) => p.attack.interval === 1));
});

test('a server you hold stays yours: no lockdowns, and the Resident never regrows (R2: outposts and their retakes are gone)', () => {
  const s = onRun();
  const loc = openVault(s);
  toCore(s);
  winFight(s);
  assert.ok(loc.takenOver);
  const t0 = Date.now();
  for (let h = 1; h <= 48; h++) tickNetwork(s, t0 + h * 3600000);
  assert.ok(loc.takenOver && !loc.outpost, 'two days on, still yours');
  assert.ok(!FP.isUp(s, coreRoom(s)), 'and its Core stays empty');
});

test('early bosses: RELAY-KING holds /net/relay from level 3; the bounty is REPO MAN from 8; the Hollow Choir comes from 10', async () => {
  const { zoneSpawns, KING_ROOM } = await import('./dist/run.mjs');
  const { deal } = await import('./dist/events.mjs');
  const s = fresh();
  s.hackers = { breaker: { level: 2, xp: 0 } };
  zoneSpawns(s);
  assert.ok(!zoneSpawns(s)[KING_ROOM], 'not before level 3: the Core sealed and empty');
  s.hackers.breaker.level = 3;
  assert.equal(zoneSpawns(s)[KING_ROOM].boss, 'relayking', 'level 3 opens the Core');
  s.hackers.breaker.level = 8;
  command(s, 'developer location worm');
  assert.equal(deal(s, 'bounty').boss, 'repoman');
  s.events = [];
  s.hackers.breaker.level = 9;
  assert.equal(deal(s, 'choir'), null, 'no Hollow Choir before level 10');
  s.hackers.breaker.level = 10;
  const ev = deal(s, 'choir');
  assert.equal(ev.boss, 'choir');
  command(s, `event fight ${ev.id}`);
  assert.equal(s.encounter.virus.boss, 'choir');
  assert.equal(s.encounter.virus.family, 'ghostroot');
});

test('boss uniques: each boss has two; a kill without one raises the next kill\'s chance by 10%, shown in the log', async () => {
  const { BOSS_LOOT } = await import('./dist/data.mjs');
  const { bossUniques, bossChance } = await import('./dist/combat.mjs');
  const { collectionMarkup } = await import('./dist/view.mjs');
  for (const b of Object.keys(BOSSES).filter((k) => !BOSSES[k].native)) assert.equal(bossUniques(b).length, 2, b); // a native boss drops its network's natives (network.test.mjs)
  const was = BOSS_LOOT.chance;
  try {
    BOSS_LOOT.chance = -1; // a miss for sure
    const s = onRun();
    openVault(s);
    toCore(s);
    winFight(s);
    assert.equal(s.pity.resident, 1);
    assert.ok(s.logs.some((e) => /No unique from Resident this time\. The next kill has a -?\d+% chance/.test(e.message)));
    BOSS_LOOT.chance = was;
    assert.equal(Math.round(bossChance(s, 'resident') * 100), Math.round((was + BOSS_LOOT.pity) * 100));
    s.collection = { 'wicks-old-toolkit': 1 };
    assert.match(collectionMarkup(s), new RegExp(`A Resident · <span class="coll-odds"[^>]*>${Math.round((was + BOSS_LOOT.pity) * 100)}% a kill`));
    // A hit resets it, and gives one you haven't found.
    BOSS_LOOT.chance = 2;
    const t = onRun();
    openVault(t);
    toCore(t);
    winFight(t);
    assert.equal(t.pity.resident, 0);
    assert.ok(t.stash.some((it) => bossUniques('resident').some((u) => u.id === it.unique)));
  } finally { BOSS_LOOT.chance = was; }
});

test('winning a fight on a run with no folder layout (the boss playtest) lists nothing and throws nothing', () => {
  const s = fresh();
  s.run = { loc: 'sim', cwd: '/core', integrity: 100, max: 100, pack: [], visited: ['/'] };
  s.encounter = { zone: true, wild: 'lair' };
  assert.doesNotThrow(() => hooks.runWon(s));
});
