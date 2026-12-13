// The Landlord (landlord.mjs): one bar, three parts, each with its own rule and its own cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { command, resolveCycle, selectEncounter, livingParts, intents, defender, roundOf } from './dist/combat.mjs';
import { player } from './genesim.mjs';
import { BOSSES, CONFIG, lootId, residentId } from './dist/data.mjs';
import { cancelAttack } from './dist/interrupt.mjs';
import { LANDLORD, dealtShare } from './dist/landlord.mjs';

CONFIG.misses = false;

function landlord(level = 12) {
  const s = player('breaker', 'demolitionist', level);
  s.rng = 7;
  selectEncounter(s, 'random', 3, { mode: 'run', room: '/core', level, zone: true, wild: 'lair', family: 'ransomware', boss: 'landlord', mutation: null, name: 'Resident' });
  s.encounter.soft = 1;
  command(s, 'engage');
  return s;
}
const role = (s, r) => livingParts(s).find((p) => p.role === r);

test('the Landlord holds a Core unless the old Resident is asked for, and pays as the Resident', () => {
  assert.equal(residentId({}), 'landlord');
  assert.equal(residentId({ landlord: 'old' }), 'resident');
  assert.equal(lootId('landlord'), 'resident');
});

test('one bar: no acts, rounds or tells, three ticks on every part', () => {
  const s = landlord(), v = s.encounter.virus;
  assert.ok(!s.encounter.actBars);
  assert.equal(roundOf(v, 20), null);
  assert.equal(v.tells?.list.length || 0, 0);
  assert.deepEqual(v.parts.map((p) => p.role), ['collector', 'repairs', 'leak']);
  for (const p of v.parts) assert.deepEqual(p.ticks.map((t) => t.at), BOSSES.landlord.ticks, p.id);
});

test('the Collection grows with the damage dealt', () => {
  const s = landlord(), v = s.encounter.virus, c = role(s, 'collector');
  const before = intents(s, 6).find((i) => i.source === 'collector').amount;
  v.dealt = { '': v.boardMax / 2 };
  const after = intents(s, 6).find((i) => i.source === 'collector').amount;
  assert.equal(dealtShare(s), 0.5);
  assert.equal(c.attack.lift, Math.round(defender(s).max * LANDLORD.collect * 0.5));
  assert.ok(after > before);
});

test('a Repair heals the most hurt other part, never itself', () => {
  const s = landlord(), r = role(s, 'repairs'), leak = role(s, 'leak');
  r.integrity = Math.round(r.max / 4);
  leak.integrity = Math.round(leak.max / 2);
  while (s.encounter.cycle < r.attack.due) { command(s, 'hold'); resolveCycle(s); }
  const was = leak.integrity, mine = r.integrity;
  command(s, 'hold'); resolveCycle(s);
  assert.equal(leak.integrity, Math.min(leak.max, was + Math.round(leak.max * LANDLORD.heal)));
  assert.equal(r.integrity, mine);
});

test('a cut Drip is patched; a cut Repair hits the Collector', () => {
  const s = landlord(), leak = role(s, 'leak'), r = role(s, 'repairs'), c = role(s, 'collector');
  leak.attack.step = 3;
  cancelAttack(s, leak);
  assert.equal(leak.attack.step, 0);
  intents(s, 6); // sizes the Repair
  const was = c.integrity, n = r.attack.amount;
  c.armor = 0;
  cancelAttack(s, r);
  assert.equal(c.integrity, was - n);
});
