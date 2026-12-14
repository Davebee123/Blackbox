// The Residents (landlord.mjs): one bar, the Collector ♛ and two parts from the pool, each with its own rule and its own cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { command, resolveCycle, selectEncounter, livingParts, intents, defender, roundOf, usable, validate, damageMultiplier } from './dist/combat.mjs';
import { player } from './genesim.mjs';
import { BOSSES, CONFIG, lootId, residentId } from './dist/data.mjs';
import { cancelAttack } from './dist/interrupt.mjs';
import { LANDLORD, RESIDENT_POOL, residentPair, dealtShare, residentMove, shuffleOn, infectedKey, nitroOn, guardUp } from './dist/landlord.mjs';

CONFIG.misses = false;

function resident(pair = ['defragger', 'reimager'], level = 12) {
  const s = player('breaker', 'demolitionist', level);
  s.rng = 7;
  selectEncounter(s, 'random', 3, { mode: 'run', room: '/core', level, zone: true, wild: 'lair', family: 'ransomware', boss: 'landlord', pair, mutation: null, name: 'Resident' });
  s.encounter.soft = 1;
  command(s, 'engage');
  return s;
}
const role = (s, r) => livingParts(s).find((p) => p.role === r);
const hold = (s) => { command(s, 'hold'); resolveCycle(s); };
const until = (s, p) => { while (s.encounter.cycle < p.attack.due) hold(s); };

test('a Resident holds a Core unless the old one is asked for, and pays as the Resident', () => {
  assert.equal(residentId({}), 'landlord');
  assert.equal(residentId({ landlord: 'old' }), 'resident');
  assert.equal(lootId('landlord'), 'resident');
});

test('the Collector and two parts from the pool, the same two for a seed, every pair possible', () => {
  const seen = new Set();
  for (let seed = 1; seed < 400; seed++) {
    const [a, b] = residentPair(seed);
    assert.ok(a !== b && RESIDENT_POOL.includes(a) && RESIDENT_POOL.includes(b));
    assert.deepEqual(residentPair(seed), [a, b]);
    seen.add(a + b);
  }
  assert.equal(seen.size, 15);
  const s = player('breaker', 'demolitionist', 12);
  selectEncounter(s, 'random', 3, { mode: 'run', room: '/core', level: 12, zone: true, wild: 'lair', family: 'worm', boss: 'landlord', residentSeed: 41, mutation: null });
  assert.deepEqual(s.encounter.virus.parts.map((p) => p.id), ['collector', ...residentPair(41)]);
});

test('one bar: no acts, rounds or tells, three ticks on every part', () => {
  const s = resident(), v = s.encounter.virus;
  assert.ok(!s.encounter.actBars);
  assert.equal(roundOf(v, 20), null);
  assert.equal(v.tells?.list.length || 0, 0);
  for (const p of v.parts) assert.deepEqual(p.ticks.map((t) => t.at), BOSSES.landlord.ticks, p.id);
});

test('the Collection grows with the damage dealt', () => {
  const s = resident(), v = s.encounter.virus, c = role(s, 'collector');
  const before = intents(s, 6).find((i) => i.source === 'collector').amount;
  v.dealt = { '': v.boardMax / 2 };
  const after = intents(s, 6).find((i) => i.source === 'collector').amount;
  assert.equal(dealtShare(s), 0.5);
  assert.equal(c.attack.lift, Math.round(defender(s).max * LANDLORD.collect * 0.5));
  assert.ok(after > before);
});

test('Defragger: Defrag, then Lockout takes every skill but key 1 offline; a cut stops it', () => {
  const s = resident(['defragger', 'hotrod']), d = role(s, 'defragger');
  assert.equal(residentMove(s, d).name, 'Defrag');
  assert.deepEqual(intents(s, 8).filter((i) => i.source === 'defragger').map((i) => i.name).slice(0, 2), ['Defrag', 'Lockout']);
  until(s, d); hold(s); // the Defrag lands
  assert.equal(residentMove(s, d).name, 'Lockout');
  until(s, d); hold(s); // the Lockout lands
  const key = usable(s).find((id) => id !== 'spike');
  assert.ok(validate(s, { ability: key, target: 'collector' }), 'a skill is offline');
  assert.equal(validate(s, { ability: 'spike', target: 'collector' }), null, 'key 1 still fires');
  const t = resident(['defragger', 'hotrod']), e = role(t, 'defragger');
  until(t, e); hold(t);
  until(t, e);
  cancelAttack(t, e);
  assert.equal(residentMove(t, e).name, 'Defrag', 'the turn moves on');
  hold(t);
  assert.ok(!(t.encounter.silenced >= t.encounter.cycle));
});

test('Reimager: a Patch heals another part; a Reimage brings a broken part back; a cut stops it', () => {
  const s = resident(['reimager', 'shuffler']), r = role(s, 'reimager'), sh = role(s, 'shuffler');
  assert.ok(r.armor >= 3);
  sh.integrity = Math.round(sh.max / 2);
  until(s, r);
  const was = sh.integrity; hold(s);
  assert.ok(sh.integrity > was, 'patched');
  sh.integrity = 0;
  assert.equal(residentMove(s, r).name, 'Reimage');
  until(s, r); hold(s);
  assert.equal(sh.integrity, Math.round(sh.max * LANDLORD.restore));
  const t = resident(['reimager', 'shuffler']), r2 = role(t, 'reimager'), sh2 = role(t, 'shuffler');
  until(t, r2); hold(t);
  sh2.integrity = 0;
  until(t, r2);
  cancelAttack(t, r2);
  hold(t);
  assert.equal(sh2.integrity, 0);
});

test('Bouncer: 25% less to every part, a share of your hits on others back; a cut drops it', () => {
  const s = resident(['bouncer', 'ddoser']), b = role(s, 'bouncer'), c = role(s, 'collector');
  assert.ok(guardUp(s));
  assert.equal(damageMultiplier(s, c, {}) / damageMultiplier(s, b, {}), 1);
  const was = damageMultiplier(s, c, {});
  b.attack.due = s.encounter.cycle; cancelAttack(s, b);
  assert.ok(!guardUp(s));
  assert.ok(Math.abs(damageMultiplier(s, c, {}) * LANDLORD.taken - was) < 1e-9);
});

test('Shuffler: your hits on the most hurt part land on the healthiest; a cut stops it', () => {
  const s = resident(['shuffler', 'hotrod']), sh = role(s, 'shuffler'), c = role(s, 'collector'), h = role(s, 'hotrod');
  c.integrity = Math.round(c.max / 3);
  until(s, sh); hold(s);
  const x = shuffleOn(s);
  assert.equal(x.from, 'collector');
  const was = c.integrity;
  command(s, 'spike collector'); resolveCycle(s);
  assert.equal(c.integrity, was, 'the hit went elsewhere');
  const t = resident(['shuffler', 'hotrod']);
  until(t, role(t, 'shuffler')); cancelAttack(t, role(t, 'shuffler')); hold(t);
  assert.equal(shuffleOn(t), null);
  assert.ok(h);
});

test('DDoser: an infected key hurts more each use; a cut cleans it', () => {
  const s = resident(['ddoser', 'bouncer']), d = role(s, 'ddoser');
  until(s, d); hold(s);
  const k = infectedKey(s);
  assert.ok(k?.id);
  const me = defender(s);
  me.integrity = me.max;
  s.encounter.readyAt[k.id] = 0;
  const one = me.integrity; command(s, `${k.id} collector`); resolveCycle(s);
  assert.ok(k.n === 1 && me.integrity < one);
  d.attack.due = s.encounter.cycle; cancelAttack(s, d);
  assert.equal(infectedKey(s), null);
});

test('Hotrod: Nitro speeds and hardens the others; a cut ends it', () => {
  const s = resident(['hotrod', 'defragger']), h = role(s, 'hotrod'), d = role(s, 'defragger');
  const plain = intents(s, 8).find((i) => i.source === 'defragger').amount;
  until(s, h);
  const due = d.attack.due; hold(s);
  assert.ok(nitroOn(s));
  assert.ok(d.attack.due <= due - 1 || d.attack.due === s.encounter.cycle);
  assert.ok(intents(s, 8).find((i) => i.source === 'defragger' && i.name === 'Defrag')?.amount > plain);
  until(s, h); cancelAttack(s, h);
  assert.ok(!nitroOn(s));
});

test('a move that is not a hit leaves the hit its size', () => {
  const s = resident(['defragger', 'ddoser']), d = role(s, 'defragger');
  const first = intents(s, 8).find((i) => i.source === 'defragger' && i.name === 'Defrag').amount;
  until(s, d); hold(s); until(s, d); hold(s); // Defrag, then Lockout
  assert.equal(intents(s, 8).find((i) => i.source === 'defragger' && i.name === 'Defrag').amount, first);
});

test('on the board a Resident wears no ♛, and its tags are glyphs and numbers', async () => {
  const { boardMarkup } = await import('./dist/view.mjs');
  for (const pair of [['defragger', 'reimager'], ['bouncer', 'shuffler'], ['ddoser', 'hotrod']]) {
    const s = resident(pair), html = boardMarkup(s, 'collector');
    assert.ok(!/class="tag hot crown"/.test(html), pair.join('+'));
    const tags = [...html.matchAll(/<span class="tag hot ll[^"]*" title="[^"]*">(.*?)<\/span>/g)].map((m) => m[1]);
    assert.equal(tags.length, 3, pair.join('+'));
    for (const t of tags) assert.ok(/^<svg|^<span class="g/.test(t) && !/[a-z]{3,}/i.test(t.replace(/<[^>]*>/g, '')), t);
  }
});
