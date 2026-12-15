// Class meters (data.mjs METERS; GAME_RULES.md Class meters): each class's fills and its spender.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, selectEncounter, resolveCycle, part, meterNow, hasMeter, readyIn, previewDamage } from './dist/combat.mjs';
import { CONFIG, METER, metersOn } from './dist/data.mjs';

metersOn(); // off in the game until the designer keeps it (?buffer)
CONFIG.baseCrit = 0; // no crits unless a test asks: exact numbers
const KITS = { breaker: ['overload', 'flood', 'exploit', 'crack'], bastion: ['rate-limit', 'firewall', 'purge', 'retaliate'], infiltrator: ['inject', 'backdoor', 'keepalive', 'tag'], operator: ['deploy', 'hook', 'spawn', 'botnet'] };
const start = (cls = 'breaker') => {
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
const act = (s, text) => { const ev = command(s, text); const warn = ev.find((e) => e.type === 'warning' || e.type === 'error'); if (!warn) resolveCycle(s); return warn?.message || null; };
const lost = (s, id) => part(s, id).max - part(s, id).integrity;
const setMeter = (s, n) => { s.encounter.meter = n; };
// An attack on the Pulse Node that lands this cycle.
const due = (s, damage = 20) => { part(s, 'pulse').attack = { name: 'Surge', effect: 'damage', amount: damage, interval: 9, due: s.encounter.cycle }; };

test('Buffer: Bash and Exploit fill it a point each, up to 5; every class has its own', () => {
  const s = start();
  assert.ok(hasMeter(s));
  act(s, 'spike pulse');
  assert.equal(meterNow(s), 1);
  act(s, 'exploit pulse');
  assert.equal(meterNow(s), 2);
  for (let i = 0; i < 6; i++) act(s, 'spike pulse');
  assert.equal(meterNow(s), METER.max, 'capped');
  const b = start('bastion');
  act(b, 'spike pulse');
  assert.equal(meterNow(b), 0, "the Bastion's Ban fills nothing");
});

test('Buffer: breaking a part\'s last ◆ fills a point; so does a critical strike', () => {
  const s = start();
  Object.assign(part(s, 'pulse'), { armor: 1, maxArmor: 1 });
  act(s, 'crack pulse');
  assert.equal(meterNow(s), 1, 'the last ◆');
  CONFIG.baseCrit = 100;
  try { act(s, 'crack encryptor'); } catch {}
  act(s, 'overload encryptor');
  CONFIG.baseCrit = 0;
  assert.equal(meterNow(s), 1, 'Overload spent the point, its crit gave one back');
});

test('Buffer: Overload needs a point and spends them all for 15 + 22 each, with no cooldown; Flood costs 3', () => {
  const s = start();
  assert.match(act(s, 'overload pulse') || '', /needs 1 Buffer/);
  for (let i = 0; i < 3; i++) act(s, 'spike encryptor');
  const was = lost(s, 'pulse');
  act(s, 'spike pulse');
  const bash = lost(s, 'pulse') - was, before = lost(s, 'pulse');
  act(s, 'overload pulse');
  const want = (bash * (15 + 4 * 22)) / 25; // Bash is 25 before the same multipliers
  assert.ok(Math.abs(lost(s, 'pulse') - before - want) <= 5, `four points: ${lost(s, 'pulse') - before} vs ${want}`);
  assert.equal(meterNow(s), 0);
  assert.equal(readyIn(s, 'overload'), 0, 'no cooldown');
  assert.match(act(s, 'flood pulse') || '', /needs 3 Buffer/);
  for (let i = 0; i < 4; i++) act(s, 'spike encryptor');
  act(s, 'flood pulse');
  assert.equal(meterNow(s), 1, 'Flood took 3 of 4');
  assert.equal(readyIn(s, 'flood'), 0);
});

test('Backpressure: Rate Limit on an attack due this cycle fills a point, a plain one none; every hit on you or your shield fills one', () => {
  const s = start('bastion');
  act(s, 'rate-limit pulse');
  assert.equal(meterNow(s), 0, 'nothing due');
  s.encounter.readyAt = {};
  due(s);
  act(s, 'rate-limit pulse');
  assert.equal(meterNow(s), 2, 'met its attack, then it hit');
  const b = start('bastion');
  act(b, 'firewall');
  due(b, 10);
  act(b, 'spike pulse');
  assert.equal(meterNow(b), 1, 'the shield soaked it');
});

test('Backpressure: Retaliate needs no hit, spends it all for 20 + 20 each plus the last hit, with no cooldown', () => {
  const s = start('bastion');
  assert.match(act(s, 'retaliate pulse') || '', /needs 1 Backpressure/);
  setMeter(s, 3);
  s.encounter.struck = 0;
  const plain = previewDamage(s, 'retaliate', part(s, 'pulse'));
  s.encounter.struck = 30;
  assert.ok(previewDamage(s, 'retaliate', part(s, 'pulse')) > plain + 20, 'the last hit on top');
  const was = lost(s, 'pulse'), want = previewDamage(s, 'retaliate', part(s, 'pulse'));
  assert.equal(act(s, 'retaliate pulse'), null, 'usable with no hit this cycle');
  assert.ok(Math.abs(lost(s, 'pulse') - was - want) <= 3, `${lost(s, 'pulse') - was} vs ${want}`);
  assert.equal(meterNow(s), 0);
  assert.equal(readyIn(s, 'retaliate'), 0);
});

test('Payload: 1 a cycle while a burn deals damage, 2 while two do; Backdoor spends it all through armor', () => {
  const s = start('infiltrator');
  act(s, 'inject pulse');
  assert.equal(meterNow(s), 1, 'one burn');
  s.encounter.burns.push({ id: 'purge', target: 'encryptor', damage: 5, grow: 0, left: 5, name: 'Purge', drain: 0 });
  act(s, 'spike pulse');
  assert.equal(meterNow(s), 3, 'two burns: 2');
  s.encounter.burns = [];
  Object.assign(part(s, 'encryptor'), { armor: 3, maxArmor: 3 });
  const p = part(s, 'encryptor'), want = previewDamage(s, 'backdoor', p), was = lost(s, 'encryptor');
  act(s, 'backdoor encryptor');
  assert.ok(lost(s, 'encryptor') - was > 0 && Math.abs(lost(s, 'encryptor') - was - want) <= 3, `through armor: ${lost(s, 'encryptor') - was} vs ${want}`);
  assert.equal(meterNow(s), 0);
  assert.equal(readyIn(s, 'backdoor'), 0);
});

test('Swarm: 1 a cycle while helpers land, 2 with three out; Converge (Botnet\'s key) sends every helper in, +5 a point', () => {
  const s = start('operator');
  act(s, 'deploy pulse');
  assert.equal(meterNow(s), 1, 'one helper');
  s.encounter.helpers.push({ target: 'pulse', damage: 7, left: 5, sent: 0 }, { target: 'pulse', damage: 7, left: 5, sent: 0 });
  act(s, 'spike pulse');
  assert.equal(meterNow(s), 3, 'three out: 2');
  const n = s.encounter.helpers.length, was = lost(s, 'encryptor');
  assert.equal(act(s, 'converge encryptor'), null, 'typed as converge');
  assert.ok(s.encounter.helpers.every((h) => h.target === 'encryptor'), 'every helper moved');
  assert.equal(s.encounter.helpers.length, n, 'no new helpers');
  assert.ok(lost(s, 'encryptor') - was >= n * (7 + 15) * 0.8, `${lost(s, 'encryptor') - was}`);
  assert.equal(readyIn(s, 'botnet'), 0);
  const e = start('operator');
  setMeter(e, 2);
  assert.match(act(e, 'botnet pulse') || '', /No helpers/);
});
