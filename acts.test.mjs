// P4 boss acts (dist/acts.mjs, docs/puzzle-fights.md 7; the solo bosses' own rules: bosses.test.mjs): a beat that repeats, and three acts on act bars.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, selectEncounter, part, livingParts, intents, defender, virusIntegrity, active } from './dist/combat.mjs';
import { player } from './genesim.mjs';
import { tellsOf } from './dist/tells.mjs';
import { actsOf, actOf, beatOf, nextBeat, actBar, rentAmount, RENT } from './dist/acts.mjs';
import { BOSSES, CONFIG } from './dist/data.mjs';

CONFIG.misses = false; // the rules, not the dice

// A boss fight at a level, engaged: the Resident in a Core (by family), or an event boss at home.
function boss(id, family = BOSSES[id].family, level = 12, seed = 3) {
  const s = player('breaker', 'demolitionist', level);
  s.rng = 7;
  if (id === 'resident') selectEncounter(s, 'random', seed, { mode: 'run', room: '/core', level, zone: true, wild: 'lair', family, boss: id, mutation: null, name: 'Resident' });
  else { s.run = null; selectEncounter(s, 'random', seed, { level, family, name: BOSSES[id].name, boss: id, mutation: null, quiet: true }); }
  s.encounter.soft = 1;
  command(s, 'engage');
  return s;
}
const core = (s) => livingParts(s).find((p) => p.core);
const to = (s, c) => { while (s.encounter.cycle < c) { command(s, 'hold'); resolveCycle(s); } };

test('every family\'s Resident and the three solo bosses are P4 bosses', () => {
  for (const fam of ['worm', 'ransomware', 'ghostroot', 'botnet', 'cryptominer', 'logicbomb', 'wiper']) assert.ok(actsOf(boss('resident', fam, 14).encounter.virus), fam);
  for (const id of ['relayking', 'repoman', 'choir']) assert.ok(actsOf(boss(id).encounter.virus), id);
});

test('the Resident names its act 1 as the fight opens (the act break\'s strip); a boss with no act 1 name does not', () => {
  for (const fam of ['worm', 'ransomware']) {
    const ev = boss('resident', fam).logs.filter((l) => l.type === 'act-open');
    assert.equal(ev.length, 1, fam);
    assert.deepEqual([ev[0].act.n, ev[0].act.of, ev[0].act.name], [1, 3, 'Rent'], fam);
  }
  assert.equal(boss('repoman').logs.filter((l) => l.type === 'act-open').length, 0);
});

// The Resident's Rent (the Landlord): from its ♛ every 4 cycles, bigger for each part at full Integrity.
test('Rent: every 4 cycles from the ♛, its share of your max and more for each untouched part', async () => {
  const { boardMarkup } = await import('./dist/view.mjs');
  const s = boss('resident', 'ransomware'), v = s.encounter.virus, d = defender(s);
  d.integrity = d.max = 1000;
  const n = livingParts(s).length;
  assert.equal(beatOf(s).kind, 'rent');
  assert.equal(beatOf(s).part, core(s), 'it comes from the ♛');
  assert.equal(nextBeat(s), 4);
  assert.equal(rentAmount(s), Math.round(1000 * (RENT.base + RENT.per * n)), 'every part untouched');
  const m = boardMarkup(s);
  assert.match(m, /intent rent/, 'its chip is on the board');
  assert.equal((m.match(/tag hot untouched/g) || []).length, n, 'a ⌂ on each untouched part');
  assert.match(m, /Rent\nBoss rule/, 'its ♛ wears the rule');
  const hit1 = livingParts(s)[0];
  command(s, `spike ${hit1.id}`); resolveCycle(s);
  assert.ok(hit1.touched, 'a hit touches it, ◆ or not');
  assert.equal(rentAmount(s), Math.max(1, Math.round(1000 * (RENT.base + RENT.per * (n - 1)))));
  assert.equal((boardMarkup(s).match(/tag hot untouched/g) || []).length, n - 1);
  for (const p of livingParts(s)) p.touched = true;
  assert.equal(rentAmount(s), Math.max(1, Math.round(1000 * RENT.base)));
  for (const p of livingParts(s).filter((x) => x.attack)) p.attack.due = 999;
  const evs = []; for (let c = 2; c <= 4; c++) { command(s, 'hold'); evs.push(resolveCycle(s)); }
  assert.ok(!evs.slice(0, 2).some((ev) => ev.some((x) => x.tell === 'rent')), 'nothing before cycle 4');
  assert.ok(evs[2].some((x) => x.tell === 'rent'), 'Rent on cycle 4');
  assert.ok(evs[2].some((x) => x.type === 'server-hit'), 'and it lands');
  // Break the ♛ and it charges nothing.
  core(s).integrity = 0;
  assert.equal(beatOf(s), null);
});

// Act bars (acts.mjs): every part broken ends the act; at the cycle's end the board comes back at full.
const breakAll = (s) => { for (const p of s.encounter.virus.parts) p.integrity = 0; command(s, 'hold'); return resolveCycle(s); };

test('act bars: the fight is three bars, and breaking every part starts the next with every part back at full', () => {
  const s = boss('relayking'), v = s.encounter.virus, bar = actBar(s), all = virusIntegrity(s);
  assert.equal(all.max, bar.max * 3, 'three acts, the same bar each');
  const before = Object.fromEntries(v.parts.map((p) => [p.id, { max: p.max, armor: p.maxArmor }]));
  const ev = breakAll(s);
  assert.equal(actOf(v), 2);
  assert.ok(ev.some((x) => x.act?.refill && x.act.n === 2), 'the act break, with the refill');
  for (const p of v.parts.filter((x) => x.kind !== 'fragment')) {
    assert.equal(p.integrity, p.max, `${p.id} at full`);
    if (before[p.id]) assert.equal(p.armor, before[p.id].armor, `${p.id} ◆ full`);
  }
  assert.equal(virusIntegrity(s).current, actBar(s).current + 1 * s.encounter.actMax, 'one more act to come');
  assert.ok(active(s), 'no victory before the last act');
  breakAll(s);
  assert.equal(actOf(v), 3);
  breakAll(s);
  assert.equal(s.reports.at(-1)?.result, 'victory', 'the last act broken: the fight is won');
});

test("act bars: the ♛ carries plain ticks, and crossing them starts no act", () => {
  const s = boss('resident', 'ransomware'), c = core(s), v = s.encounter.virus;
  assert.deepEqual(c.ticks.map((t) => t.at), [0.5, 0.25]);
  Object.assign(c, { armor: 0, integrity: Math.floor(0.5 * c.max) + 1 });
  command(s, 'overload ' + c.id);
  resolveCycle(s);
  assert.equal(actOf(v), 1);
});

test('act bars: a part broken again in a later act pays no more research or components', async () => {
  const { hit } = await import('./dist/combat.mjs');
  const s = boss('relayking'), v = s.encounter.virus, id = v.parts.find((x) => x.loot)?.id || v.parts[0].id, again = () => part(s, id);
  again().loot ||= 'x';
  hit(s, again(), again().integrity, { mine: true, pierce: true });
  assert.ok(s.encounter.metrics.breakOrder.includes(id));
  breakAll(s);
  s.encounter.metrics.loot = [];
  again().loot ||= 'x';
  for (let i = 0; i < 20; i++) { again().integrity = 5; hit(s, again(), 5, { mine: true, pierce: true }); }
  assert.ok(!s.encounter.metrics.loot.includes(again().loot), 'no component from it, twenty breaks on'); // (a break can set off hits on other parts, whose first break this act is)
});

test('each act deals its own tell: act 1 its first, the rest wait', () => {
  const s = boss('resident', 'ransomware', 18), T = tellsOf(s);
  assert.deepEqual(T.list.filter((t) => t.kind !== 'mimic').map((t) => t.act), [1, 2, 3]);
  defender(s).integrity = defender(s).max = 1e6;
  for (let c = 0; c < 10; c++) { command(s, 'hold'); resolveCycle(s); assert.ok(T.list.every((t) => !(t.act > 1 && t.told)), 'only act 1\'s tell is said in act 1'); }
  assert.ok(T.list.some((t) => t.act === 1 && (t.told || t.count)), 'act 1\'s is');
});

test("the Resident's acts: act 2's Repairs put a ◆ on the part you've hurt least; act 3's Eviction charges every 3 cycles", () => {
  const s = boss('resident', 'worm'), v = s.encounter.virus;
  defender(s).integrity = defender(s).max = 1e6;
  assert.ok(!v.repairs, 'no Repairs in act 1');
  breakAll(s);
  assert.equal(actOf(v), 2);
  assert.ok(v.repairs);
  assert.equal(v.rent.every, 4);
  const ps = livingParts(s).filter((p) => p.kind !== 'fragment');
  for (const p of ps) p.attack && (p.attack.due = 999);
  ps.forEach((p, i) => { p.integrity = Math.round(p.max * (i === 1 ? 1 : 0.5)); });
  const least = ps[1], was = least.armor || 0;
  let ev = [];
  while (!ev.some((x) => x.tell === 'rent')) { command(s, 'hold'); ev = resolveCycle(s); }
  assert.equal(least.armor, was + 1, 'the least-hurt part gained a ◆');
  assert.ok(ev.some((x) => x.repairs), 'it says so');
  breakAll(s);
  assert.equal(actOf(v), 3);
  assert.ok(!v.repairs, 'Repairs leave with act 2');
  assert.equal(v.rent.every, 3, 'Eviction: every 3 cycles');
});

test("the solo bosses' beats are their own parts' (docs/solo-bosses.md): the Relay's Broadcast, the Ledger's Collection, the Mimic", () => {
  for (const [id, kind, at] of [['relayking', 'broadcast', 'relay'], ['repoman', 'collect', 'ledger'], ['choir', 'copy', 'mimic']]) {
    const b = beatOf(boss(id));
    assert.equal(b?.kind, kind, id);
    assert.equal(b.part.id, at, id);
  }
});

test("a part's own attack as the beat: it falls where the attack lands", () => {
  const s = boss('relayking'), r = part(s, 'relay');
  assert.equal(nextBeat(s), r.attack.due, 'the beat falls where the Broadcast lands');
});

test('a fresh save is untouched: no boss state outside a fight', () => {
  assert.equal(fresh().encounter, null);
});

// Every solo boss with phases plays them as act bars: each act ends when every part is broken, and the fight only on
// the last.
test('every solo boss, natives too, plays its acts as bars', async () => {
  const FP = await import('./dist/floorplan.mjs');
  const solo = Object.keys(BOSSES).filter((k) => !BOSSES[k].raid && BOSSES[k].phases?.length).flatMap((k) => (k === 'resident' ? ['worm', 'ransomware', 'ghostroot'].map((f) => [k, f]) : [[k, BOSSES[k].family]]));
  for (const [id, family] of solo) {
    const s = fresh(), L = Math.max(BOSSES[id].floor || 14, 14), name = `${id} ${family}`;
    FP.outfit(s, { cls: 'breaker', level: L });
    selectEncounter(s, 'random', 7, { level: L, mutation: null, family, boss: id });
    command(s, 'engage');
    s.server.max = s.server.integrity = 1e6;
    const v = s.encounter.virus, n = v.phases.length + 1;
    assert.ok(s.encounter.actBars, name);
    for (let a = 1; a < n; a++) { breakAll(s); assert.equal(actOf(v), a + 1, `${name}: act ${a + 1}`); assert.ok(livingParts(s).length, `${name}: its board is back`); }
    breakAll(s);
    assert.equal(s.reports.at(-1)?.result, 'victory', `${name}: won on its last act`);
  }
});
