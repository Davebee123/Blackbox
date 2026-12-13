// The compounding level curve (docs/scaling.md 1): power compounds, flat numbers keep their weight through the lift,
// an older save's items are lifted once, and events, lairs and SPRAWL-00's rooms take their place's level.
// Gear carries your power (step 2): your own numbers grow on a slow line, and gear's filled stats carry the rest.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, restore, addItem, command, gearFx, effectLine, UNIQUES, addLocation, maxSignal, powerOf, gearStat } from './dist/combat.mjs';
import { CONFIG, power, line, lift, lifted, filled, gearFill, own, mobPower, runLate, floorFor, createVirus, SERVER } from './dist/data.mjs';
import { rollItem, uniqueItem, seeded, liftFx, curveRestore, STATS } from './dist/gear.mjs';
import { deal } from './dist/events.mjs';
import { zoneSpawns, ZONE_BAND, KING_ROOM } from './dist/run.mjs';
import { SPRAWL_ARMS } from './dist/netrooms.mjs';
import { zoneOf } from './dist/zone.mjs';
import { benchCurve, build } from './dist/bench.mjs';
import { at } from './balance.mjs';

test('power compounds: 6% a level, so a mob ten levels down is about half of you; the lift carries the 4% line up to it', () => {
  assert.equal(CONFIG.powerPerLevel, 0.06);
  assert.ok(Math.abs(power(31) / power(30) - 1.06) < 1e-12, 'a level: +6%');
  assert.ok(Math.abs(mobPower(20, 5) / mobPower(30, 5) - 1 / 1.06 ** 10) < 1e-12, 'ten below on one floor: 0.56 of it');
  assert.equal(line(26), 2, 'the line: 4% a level, linear');
  assert.equal(lift(1), 1);
  assert.ok(Math.abs(lift(30) * line(30) - power(30)) < 1e-12);
  assert.equal(lifted(6, 1), 6, 'a flat number at level 1 is itself');
});

test('gear keeps its share of you at every level and every rate: flat stats grow with power, chances do not', () => {
  const was = CONFIG.powerPerLevel;
  const share = (rate, L) => { CONFIG.powerPerLevel = rate; const it = rollItem(seeded(7), { level: L, rarity: 'tuned', slot: 'proxy' }); return { signal: it.stats.signal / power(L), it }; };
  for (const L of [10, 30, 50]) {
    const a = share(0.06, L), b = share(0.08, L);
    assert.ok(Math.abs(a.signal / b.signal - 1) < 0.02, `level ${L}: the same share of you at 6% and 8%`);
  }
  CONFIG.powerPerLevel = was;
  const it = rollItem(seeded(3), { level: 40, rarity: 'custom', slot: 'exploit', stat: 'crit' });
  assert.ok(it.stats.crit > 0 && it.stats.crit < 40, 'a chance stays a percentage');
  assert.ok(Object.keys(STATS).filter((k) => STATS[k].flat).every((k) => k !== 'ram' || !it.stats.ram || it.stats.ram <= 3), 'RAM is not lifted');
});

test('a unique\'s flat effect is lifted at its item level, its text with it; a share is not', () => {
  const shrapnel = UNIQUES.shrapnel;
  assert.deepEqual([shrapnel.level, shrapnel.effect.do, shrapnel.effect.value], [8, 'heal', 6]);
  const s = fresh(); s.hackers = { breaker: { level: 30, xp: 0 } };
  const it = addItem(s, uniqueItem(shrapnel, 30, seeded(1))); command(s, 'load ' + it.id);
  const fx = gearFx(s).find((x) => x.it?.unique === 'shrapnel').fx;
  assert.equal(fx.value, filled(6, 30), 'Shrapnel: a heal of 6, lifted and filled at its item level');
  assert.match(effectLine(it), new RegExp(`Heals you for ${filled(6, 30)}`), 'the tooltip says the number it heals');
  assert.deepEqual(liftFx({ when: 'hit', do: 'damage%', value: 20 }, 50), { when: 'hit', do: 'damage%', value: 20 }, 'a share stays');
  assert.equal(liftFx({ do: 'stat', stat: 'reduction', value: 2, text: '+2 Block' }, 50).text, `+${lifted(2, 50)} Block`);
  assert.equal(liftFx({ do: 'stat', stat: 'crit', value: 5, text: '+5% crit' }, 50).value, 5, 'Crit is a chance');
});

test('an older save: every item\'s flat stats lifted and filled once at its level, keyed on s.curve; a fresh save is already on the curve', () => {
  assert.equal(fresh().curve, 4);
  const s = fresh(); delete s.curve;
  s.stash.push({ id: 'g1', kind: 'protocol', side: 'hacker', group: 'proxy', rarity: 'tuned', level: 30, stats: { signal: 100, reduction: 3, evasion: 4, ram: 1 }, affixes: [], name: 'Old Proxy', rule: 'stack-canary', ruleValue: 4 });
  const r = restore(structuredClone(s)), it = r.stash.find((x) => x.id === 'g1');
  assert.deepEqual(it.stats, { signal: filled(100, 30), reduction: lifted(3, 30), evasion: 4, ram: 1 }, 'Integrity lifted and filled, Block lifted; chances and RAM as they were');
  assert.equal(it.ruleValue, filled(4, 30), 'Stack Canary\'s shield is a flat number too');
  assert.equal(r.curve, 4);
  const twice = structuredClone(r); curveRestore(twice);
  assert.deepEqual(twice.stash.find((x) => x.id === 'g1').stats, it.stats, 'safe to run twice');
});

test('a v54 save (already lifted): its items\' filling stats × the fill once, the rest as they were', () => {
  const s = fresh(); s.curve = 1;
  s.stash.push({ id: 'g1', kind: 'protocol', side: 'hacker', group: 'proxy', rarity: 'tuned', level: 30, stats: { signal: 400, damage: 50, reduction: 9, evasion: 4 }, affixes: [], name: 'Proxy', rule: 'stack-canary', ruleValue: 20 });
  const r = restore(structuredClone(s)), it = r.stash.find((x) => x.id === 'g1'), f = gearFill(30);
  assert.deepEqual(it.stats, { signal: Math.round(400 * f), damage: Math.round(50 * f), reduction: 9, evasion: 4 });
  assert.equal(it.ruleValue, Math.round(20 * f));
  const twice = structuredClone(r); curveRestore(twice);
  assert.deepEqual(twice.stash.find((x) => x.id === 'g1').stats, it.stats, 'safe to run twice');
});

test('a v55 save (filled before the floor tiers): its items\' filling stats × the smooth fill over the old once, the rest as they were', () => {
  const s = fresh(); s.curve = 2;
  s.stash.push({ id: 'g1', kind: 'protocol', side: 'hacker', group: 'proxy', rarity: 'tuned', level: 36, stats: { signal: 400, damage: 50, reduction: 9, evasion: 4 }, affixes: [], name: 'Proxy' });
  const r = restore(structuredClone(s)), it = r.stash.find((x) => x.id === 'g1');
  const f = gearFill(36) / runLate(36, [[6, 1], [10, 1.46], [15, 1.67], [25, 1.77], [30, 1.66], [40, 1.6], [50, 1.52]]);
  assert.ok(f > 1.5, 'deep gear: more fill now');
  assert.deepEqual(it.stats, { signal: Math.round(400 * f), damage: Math.round(50 * f), reduction: 9, evasion: 4 });
  assert.equal(r.curve, 4);
  const twice = structuredClone(r); curveRestore(twice);
  assert.deepEqual(twice.stash.find((x) => x.id === 'g1').stats, it.stats, 'safe to run twice');
});

test('a v56 save (filled on the floor tiers): its items\' filling stats × the smooth fill over the tiers\' once', () => {
  const s = fresh(); s.curve = 3;
  s.stash.push({ id: 'g1', kind: 'protocol', side: 'hacker', group: 'proxy', rarity: 'tuned', level: 12, stats: { signal: 100, damage: 50, reduction: 9, evasion: 4 }, affixes: [], name: 'Proxy' });
  const r = restore(structuredClone(s)), it = r.stash.find((x) => x.id === 'g1');
  const tiers = runLate(12, [[6, 1], [7, 2.2], [12, 1.45], [15, 1.75]]) * 1.25 * 0.94 ** 5, f = gearFill(12) / tiers;
  assert.ok(f > 1.1, "floor 2's top: its gear no longer aged");
  assert.deepEqual(it.stats, { signal: Math.round(100 * f), damage: Math.round(50 * f), reduction: 9, evasion: 4 });
  assert.equal(r.curve, 4);
  const twice = structuredClone(r); curveRestore(twice);
  assert.deepEqual(twice.stash.find((x) => x.id === 'g1').stats, it.stats, 'safe to run twice');
});

// No floor steps (WoW's way): mobs and gear grow smoothly by level, so the last floor's best carries you into the next.
test('depth is smooth: a mob takes the depth step by its level alone, the same on any floor, with nothing at a floor\'s edge', () => {
  const { mob } = CONFIG.floorStep;
  assert.equal(mobPower(6), power(6), 'floor 1: no step');
  assert.ok(Math.abs(mobPower(9.5) / power(9.5) - (1 + mob)) < 1e-12, "one step by floor 2's middle");
  assert.ok(Math.abs(mobPower(33.5) / power(33.5) - (1 + mob) ** 5) < 1e-12, "five by floor 6's middle");
  for (let L = 2; L <= 50; L++) {
    const r = mobPower(L) / mobPower(L - 1);
    assert.ok(r > 1.06 - 1e-9 && r < 1.06 * 1.05, `level ${L}: +${((r - 1) * 100).toFixed(1)}%, no jump`);
  }
  const v = (floor) => createVirus('random', 5, { threat: SERVER.threat(14), run: true, mutation: null, family: 'ransomware', ...(floor ? { floor } : {}) });
  const hp = (x) => x.parts.reduce((n, p) => n + p.max, 0);
  assert.ok(Math.abs(hp(v(2)) / hp(v(3)) - 1) < 0.01, 'a level-14 virus is the same on floor 2 and floor 3');
});

// The bench's character (bench.mjs build, floorplan.mjs outfit) in fresh blues at its level, against a mob of its level.
test("a bot's max Integrity rises every level, and its share of a same-level mob moves smoothly across floors' edges", () => {
  const mean = (L) => { let n = 0; for (let g = 0; g < 4; g++) { const s = fresh(); build(s, 'breaker', at(L), { gearSeed: g }); n += maxSignal(s); } return n / 4; };
  let last = mean(5), lastShare = last / mobPower(5);
  for (let L = 6; L <= 50; L++) {
    const m = mean(L), share = m / mobPower(L);
    assert.ok(m > last, `level ${L}: ${Math.round(m)} over ${Math.round(last)}`);
    const slot = [15, 30].includes(L); // a protocol slot opens: an earned step (gear.mjs PROTOCOL_SLOTS)
    assert.ok(share / lastShare < (slot ? 1.2 : 1.1) && share / lastShare > 0.93, `level ${L}: a mob's worth ${lastShare.toFixed(0)} to ${share.toFixed(0)}`);
    last = m; lastShare = share;
  }
  // Not the chase: a subclass's chased affix leaves its gear's Integrity where the class's core alone has it.
  for (const L of [10, 11, 12]) {
    const gear = (opts) => { const s = fresh(); build(s, 'breaker', at(L), opts); return gearStat(s, 'signal'); };
    assert.ok(Math.abs(gear({}) - gear({ noSub: true })) <= 0.05 * gear({}), `level ${L}: the chase barely moves gear Integrity`);
  }
});

test('gear carries your power: your own numbers stop growing at level 6; in its level\'s blues most of your Integrity is gear, and old gear falls short', () => {
  assert.equal(own(1), 1); assert.equal(own(6), power(6), 'the first levels: the curve'); assert.equal(own(30), power(6), 'then it holds');
  assert.equal(gearFill(1), 1); assert.equal(gearFill(6), 1, 'gear to level 6 is as it was');
  const sig = (L, opts) => { const s = fresh(); build(s, 'breaker', at(L), opts); return { max: maxSignal(s), k: powerOf(s) }; };
  for (const L of [20, 30]) {
    const blues = sig(L, {}), bare = sig(L, { noGear: true }), old = sig(L, { gearLevel: L - 10 });
    assert.equal(blues.k, own(L), 'skills scale on your own line');
    assert.ok(bare.max < 0.3 * blues.max, `level ${L}: the bare self is under 30% of a blue-geared one (${bare.max} of ${blues.max})`);
    assert.ok(old.max < 0.75 * blues.max && old.max > 0.5 * blues.max, `level ${L}: gear ten levels old, worn, keeps up halfway and carries about 60% (${old.max} of ${blues.max})`);
  }
});

test('events take their server\'s level, never yours; SPRAWL-00\'s rooms keep theirs; ?curve sets a bench\'s rate', () => {
  const s = fresh(); s.tutorialCompleted = true; s.hackers = { breaker: { level: 12, xp: 0 } };
  addLocation(s, 'worm'); addLocation(s, 'ransomware');
  s.locations.forEach((l, i) => { l.rogue = false; l.runs = 1; l.level = 9 + i; });
  const ev = deal(s, 'courier');
  assert.ok(ev?.loc);
  assert.equal(ev.level, s.locations.find((l) => l.id === ev.loc).level);
  for (const L of [1, 9]) {
    const t = fresh(); t.hackers = { breaker: { level: L, xp: 0 } };
    const sp = zoneSpawns(t);
    for (const [room, x] of Object.entries(sp)) {
      if (room === KING_ROOM) assert.equal(x.level, CONFIG.zone.maxLevel);
      else assert.ok(x.level >= ZONE_BAND[room][0] && x.level <= ZONE_BAND[room][1], `${room} in its band at level ${L}`);
    }
    assert.ok(zoneOf(t));
    assert.deepEqual(SPRAWL_ARMS.map(([, , p]) => p.slice(0, 3).map((r) => sp[r].level)), SPRAWL_ARMS.map(() => [1, 2, 3]), 'a level a ring');
  }
  const old = fresh(); zoneSpawns(old); old.zone.spawns['/net'].level = 2; // a stray rolled before the band dropped
  assert.equal(zoneSpawns(old)['/net'].level, 1);
  assert.deepEqual([benchCurve('?bench=a&curve=8'), benchCurve('?bench=a'), benchCurve('?curve=50')], [0.08, null, null]);
});

test('fight length (step 3): a Integrity fight\'s Integrity × CONFIG.length.hp and its hits × dmg at its level; a solo boss its own; adds, breaches and crew bosses keep their size (breaches skip the floor step too)', async () => {
  const { createVirus, runLate, SERVER, BOSSES } = await import('./dist/data.mjs');
  const o = { threat: SERVER.threat(30), run: true, family: 'worm', mutation: null };
  const was = CONFIG.length;
  let base, boss0;
  try { CONFIG.length = { hp: [[1, 1]], dmg: [[1, 1]], boss: { hp: 1, dmg: 1 } }; base = createVirus('random', 7, o); } finally { CONFIG.length = was; }
  const long = createVirus('random', 7, o), short = createVirus('random', 7, { ...o, short: true });
  const hp = (v) => v.parts.reduce((n, p) => n + p.max, 0), hit = (v) => v.parts.find((p) => p.attack?.effect === 'damage').attack.amount;
  assert.ok(Math.abs(hp(long) / hp(base) / runLate(30, CONFIG.length.hp) - 1) < 0.02, 'Integrity up');
  assert.ok(Math.abs(hit(long) / hit(base) / runLate(30, CONFIG.length.dmg) - 1) < 0.1, 'hits down');
  assert.ok(runLate(45, CONFIG.length.hp) > runLate(10, CONFIG.length.hp), 'steeper late, where your damage outgrows a mob\'s Integrity');
  assert.ok(Math.abs(hp(short) * (mobPower(30) / power(30)) / hp(base) - 1) < 0.02, 'a breach keeps its own pace: no fight length, no depth step');
  assert.ok(Math.abs(long.addPower - base.hpPower) < 1e-9, 'its adds (fragments, Packages) keep their size');
  // A solo boss: its own Integrity, hits and enrage on your Integrity; elsewhere its old enrage. A crew boss skips it.
  const b = { ...o, family: 'worm', strain: 'floodgate', boss: 'nb-floodwall' };
  assert.equal(createVirus('random', 7, b).enrageAt, BOSSES['nb-floodwall'].long.enrageAt);
  assert.equal(createVirus('random', 7, { ...b, short: true }).enrageAt, BOSSES['nb-floodwall'].enrageAt);
  try { CONFIG.length = { hp: [[1, 1]], dmg: [[1, 1]], boss: { hp: 1, dmg: 1 } }; boss0 = createVirus('random', 7, { ...o, family: 'ransomware', boss: 'foreman' }); } finally { CONFIG.length = was; }
  assert.equal(hp(createVirus('random', 7, { ...o, family: 'ransomware', boss: 'foreman' })), hp(boss0), 'a crew boss keeps its size');
});

test('sustain potency (step 3): in a fight with length, a heal shrinks with the hits (CONFIG.length.heal) and one drawn from your damage with the Integrity it draws on; elsewhere it is whole', async () => {
  const { potency, sustained, heal } = await import('./dist/combat.mjs');
  const { runLate } = await import('./dist/data.mjs');
  const s = fresh();
  s.encounter = { virus: { long: true, level: 30 } };
  assert.equal(potency(s), runLate(30, CONFIG.length.heal));
  assert.ok(Math.abs(potency(s, true) - CONFIG.length.drawn / runLate(30, CONFIG.length.hp)) < 1e-12);
  assert.ok(potency(s) < 0.5 && potency(s, true) < 0.5, 'a heal is a fraction of its size in a long fight');
  assert.equal(sustained(s, 100), Math.round(100 * potency(s)));
  s.encounter.virus.long = false;
  assert.equal(potency(s), 1, 'a breach, a crew boss or a home fight: whole');
});
