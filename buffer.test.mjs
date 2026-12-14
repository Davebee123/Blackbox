// Buffer (the Breaker's meter, data.mjs BUFFER; GAME_RULES.md Buffer): small hits fill it, Overload and Flood spend it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, selectEncounter, resolveCycle, part, bufferOf, hasBuffer, readyIn } from './dist/combat.mjs';
import { CONFIG, BUFFER, bufferOn } from './dist/data.mjs';

bufferOn(); // off in the game until the designer keeps it (?buffer)
CONFIG.baseCrit = 0; // no crits unless a test asks: exact numbers
const start = (cls = 'breaker') => {
  const s = fresh();
  s.loadout.archetype = cls;
  s.hackers = { [cls]: { level: 9, xp: 0 } };
  if (cls === 'breaker') s.loadout.equipped = { breaker: ['overload', 'flood', 'exploit', 'crack'] };
  selectEncounter(s, 'cryptjack', 7, { level: 1 });
  command(s, 'engage');
  for (const p of s.encounter.virus.parts) Object.assign(p, { attack: null, armor: 0, maxArmor: 0, patchAt: null, integrity: 900, max: 900 });
  s.encounter.helpers = []; s.encounter.burns = [];
  return s;
};
const act = (s, text) => { const ev = command(s, text); const warn = ev.find((e) => e.type === 'warning' || e.type === 'error'); if (!warn) resolveCycle(s); return warn?.message || null; };
const lost = (s, id) => part(s, id).max - part(s, id).integrity;

test('Buffer: Bash and Exploit fill it a point each, up to 5; only the Breaker has one', () => {
  const s = start();
  assert.ok(hasBuffer(s));
  act(s, 'spike pulse');
  assert.equal(bufferOf(s), 1);
  act(s, 'exploit pulse');
  assert.equal(bufferOf(s), 2);
  for (let i = 0; i < 6; i++) act(s, 'spike pulse');
  assert.equal(bufferOf(s), BUFFER.max, 'capped');
  assert.ok(!hasBuffer(start('bastion')), 'the other classes have none');
});

test('Buffer: breaking a part\'s last ◆ fills a point; so does a critical strike', () => {
  const s = start();
  Object.assign(part(s, 'pulse'), { armor: 1, maxArmor: 1 });
  act(s, 'crack pulse');
  assert.equal(bufferOf(s), 1, 'the last ◆');
  CONFIG.baseCrit = 100;
  try { act(s, 'crack encryptor'); } catch {}
  act(s, 'overload encryptor');
  CONFIG.baseCrit = 0;
  assert.equal(bufferOf(s), 1, 'Overload spent the point, its crit gave one back');
});

test('Buffer: Overload needs a point and spends them all for 15 + 22 each, with no cooldown; Flood costs 3', () => {
  const s = start();
  assert.match(act(s, 'overload pulse') || '', /needs 1 Buffer/);
  for (let i = 0; i < 3; i++) act(s, 'spike encryptor');
  const was = lost(s, 'pulse');
  act(s, 'spike pulse');
  const bash = lost(s, 'pulse') - was, before = lost(s, 'pulse');
  act(s, 'overload pulse');
  const want = (bash * (BUFFER.overload.base + 4 * BUFFER.overload.per)) / 25; // Bash is 25 before the same multipliers
  assert.ok(Math.abs(lost(s, 'pulse') - before - want) <= 5, `four points: ${lost(s, 'pulse') - before} vs ${want}`);
  assert.equal(bufferOf(s), 0);
  assert.equal(readyIn(s, 'overload'), 0, 'no cooldown');
  assert.match(act(s, 'flood pulse') || '', /needs 3 Buffer/);
  for (let i = 0; i < 4; i++) act(s, 'spike encryptor');
  act(s, 'flood pulse');
  assert.equal(bufferOf(s), 1, 'Flood took 3 of 4');
  assert.equal(readyIn(s, 'flood'), 0);
});
