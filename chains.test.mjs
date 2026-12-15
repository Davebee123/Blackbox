// Chains (data.mjs CHAINS; GAME_RULES.md Chains): three skills on back-to-back cycles, the last one getting an extra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, selectEncounter, resolveCycle, part, meterNow, chainDone, chainsUnderway } from './dist/combat.mjs';
import { CONFIG, metersOn } from './dist/data.mjs';

metersOn(); // chains come with the meters (?buffer)
CONFIG.baseCrit = 0;
const KITS = { breaker: ['overload', 'flood', 'exploit', 'crack'], bastion: ['rate-limit', 'firewall', 'purge', 'retaliate'], infiltrator: ['inject', 'backdoor', 'keepalive', 'tag'], operator: ['deploy', 'hook', 'spawn', 'botnet'] };
const start = (cls) => {
  const s = fresh();
  s.loadout.archetype = cls;
  s.hackers = { [cls]: { level: 9, xp: 0 } };
  s.loadout.equipped = { [cls]: KITS[cls] };
  selectEncounter(s, 'cryptjack', 7, { level: 1 });
  command(s, 'engage');
  for (const p of s.encounter.virus.parts) Object.assign(p, { attack: null, armor: 0, maxArmor: 0, patchAt: null, integrity: 900, max: 900 });
  s.encounter.helpers = []; s.encounter.burns = [];
  return s;
};
const act = (s, text) => { const ev = command(s, text); const warn = ev.find((e) => e.type === 'warning' || e.type === 'error'); return warn ? warn.message : resolveCycle(s); };
const chained = (ev, name) => Array.isArray(ev) && ev.some((e) => e.type === 'chain' && e.message.startsWith(name));

test('Fault Line: Bash, Crack, Overload on back-to-back cycles; Overload breaks every ◆ first', () => {
  const s = start('breaker');
  Object.assign(part(s, 'encryptor'), { armor: 6, maxArmor: 6 });
  act(s, 'spike pulse');
  assert.equal(chainsUnderway(s)[0].m, 1, 'one step in');
  act(s, 'crack encryptor');
  assert.equal(chainDone(s, 'overload')?.id, 'faultline', 'Overload finishes it');
  const was = part(s, 'encryptor').integrity;
  assert.ok(chained(act(s, 'overload encryptor'), 'Fault Line'));
  assert.equal(part(s, 'encryptor').armor, 0);
  assert.ok(part(s, 'encryptor').integrity < was, 'it hit through');
});

test('a chain breaks when anything else fires between its steps', () => {
  const s = start('breaker');
  act(s, 'spike pulse');
  act(s, 'exploit pulse');
  act(s, 'crack pulse');
  assert.notEqual(chainDone(s, 'overload')?.id, 'faultline');
  assert.ok(!chained(act(s, 'overload pulse'), 'Fault Line'));
});

test('Aftershock: the second Overload costs nothing and spends what the first did', () => {
  const s = start('breaker');
  s.encounter.meter = 4;
  act(s, 'overload pulse');
  assert.equal(meterNow(s), 0);
  act(s, 'spike encryptor');
  const was = part(s, 'pulse').integrity, buf = meterNow(s);
  assert.ok(chained(act(s, 'overload pulse'), 'Aftershock'));
  assert.equal(meterNow(s), buf, 'no Buffer spent');
  assert.ok(was - part(s, 'pulse').integrity > 80, 'a four-point Overload');
});

test('Backpressure fills from a hit; Stonewall shields you for half of Retaliate', () => {
  const s = start('bastion');
  part(s, 'pulse').attack = { name: 'Surge', effect: 'damage', amount: 10, interval: 9, due: s.encounter.cycle };
  act(s, 'spike pulse');
  assert.equal(meterNow(s), 1, 'hit: +1');
  s.encounter.meter = 3;
  act(s, 'spike pulse');
  const shield = s.encounter.shield || 0;
  assert.ok(chained(act(s, 'retaliate pulse'), 'Stonewall'));
  assert.ok((s.encounter.shield || 0) > shield);
});

test('Needle: Poke, Poke, Backdoor leaves an Inject burn', () => {
  const s = start('infiltrator');
  s.encounter.meter = 2;
  act(s, 'spike pulse');
  act(s, 'spike pulse');
  assert.ok(chained(act(s, 'backdoor pulse'), 'Needle'));
  assert.ok(s.encounter.burns.some((b) => b.id === 'inject' && b.target === 'pulse'));
});

test('Brood: the third Spawn in a row sends two helpers, and the rest last longer', () => {
  const s = start('operator');
  act(s, 'spawn pulse');
  act(s, 'spawn pulse');
  const n = s.encounter.helpers.length, left = Math.min(...s.encounter.helpers.map((h) => h.left));
  assert.ok(chained(act(s, 'spawn pulse'), 'Brood'));
  assert.equal(s.encounter.helpers.length, n + 2);
  assert.ok(Math.min(...s.encounter.helpers.map((h) => h.left)) >= left, 'the old ones lasted longer');
});
