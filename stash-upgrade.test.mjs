// The upgrade mark (view.mjs isUpgrade): a stash protocol that beats what its slot runs wears an amber ▲, and so does
// the Loadout tab (upgradeCount).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, hackerOf, addItem, command } from './dist/combat.mjs';
import { rollItem, seeded } from './dist/gear.mjs';
import { isUpgrade, upgradeCount } from './dist/view.mjs';

test('an unloaded protocol into an empty slot is an upgrade; loaded, it is not; a weaker one is not', () => {
  const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = 10;
  const good = addItem(s, rollItem(seeded(3), { level: 10, rarity: 'tuned', cls: 'breaker' }));
  assert.ok(isUpgrade(s, good), 'fills an empty slot');
  assert.equal(upgradeCount(s), 1);
  command(s, `load ${good.id}`);
  assert.ok(!isUpgrade(s, good), 'loaded');
  const weak = addItem(s, { ...good, id: undefined, rule: null, stats: Object.fromEntries(Object.entries(good.stats).map(([k, v]) => [k, v / 2])) });
  if (weak) assert.ok(!isUpgrade(s, weak), 'half its stats: no mark');
  const high = addItem(s, rollItem(seeded(5), { level: 30, rarity: 'tuned', cls: 'breaker' }));
  assert.ok(!isUpgrade(s, high), 'above your level: no mark');
});

// A rule or a unique's effect counts as about one rarity step (view.mjs upScore): a white a few levels up no longer
// out-scores a unique, and a swap that drops an effect for none needs more than a quarter more to wear the ▲.
test('a white 6 levels up is no upgrade over a unique; the unique is one over the white', async () => {
  const { uniqueItem } = await import('./dist/gear.mjs');
  const { UNIQUES } = await import('./dist/combat.mjs');
  const { upScore } = await import('./dist/view.mjs');
  const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = 10;
  const evict = addItem(s, uniqueItem(UNIQUES['eviction-notice'], 4, seeded(1)));
  const white = addItem(s, { ...rollItem(seeded(2), { level: 10, slot: 'exploit', rarity: 'stock' }), stats: { damage: 14.2 } }); // 7.1 against Eviction's 5.5
  command(s, `load ${evict.id}`);
  assert.ok(!isUpgrade(s, white), `white over Eviction Notice: ${upScore(s, white).toFixed(2)}`);
  command(s, `load ${white.id}`);
  assert.ok(isUpgrade(s, evict), `Eviction Notice over the white: ${upScore(s, evict).toFixed(2)}`);
  const big = addItem(s, { ...white, id: undefined, stats: { damage: 30 } }); // more than a quarter over Eviction: it shows
  command(s, `load ${evict.id}`);
  assert.ok(isUpgrade(s, big), 'a big enough gain still wears the ▲');
});

// Stash friction (view.mjs scrapAll, combat.mjs addItem): the two bulk scraps, and a full stash that pushes out its
// oldest white rather than the new drop.
test('Scrap all whites and Scrap all not ▲: counts, the confirm, one command; loaded, uniques and higher levels spared', async () => {
  const { scrapAll, protocolStashCard } = await import('./dist/view.mjs');
  const { uniqueItem } = await import('./dist/gear.mjs');
  const { UNIQUES, stashItem } = await import('./dist/combat.mjs');
  const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = 10;
  const best = addItem(s, rollItem(seeded(1), { level: 10, slot: 'exploit', rarity: 'custom' }));
  command(s, `load ${best.id}`);
  const w1 = addItem(s, rollItem(seeded(2), { level: 6, slot: 'exploit', rarity: 'stock' }));
  const w2 = addItem(s, rollItem(seeded(3), { level: 5, slot: 'exploit', rarity: 'stock' }));
  const blue = addItem(s, rollItem(seeded(4), { level: 5, slot: 'exploit', rarity: 'tuned' }));
  const uniq = addItem(s, uniqueItem(UNIQUES['eviction-notice'], 4, seeded(5)));
  const high = addItem(s, rollItem(seeded(6), { level: 30, slot: 'exploit', rarity: 'stock' }));
  const { whites, notUp } = scrapAll(s);
  assert.deepEqual(whites.map((x) => x.id).sort(), [w1.id, w2.id, high.id].sort(), 'every white no class runs');
  assert.deepEqual(notUp.map((x) => x.id).sort(), [w1.id, w2.id, blue.id].sort(), 'not the loaded yellow, the unique or the level-30');
  const html = protocolStashCard(s);
  assert.match(html, /data-confirm="Scrap 3\?"/);
  assert.doesNotMatch(html, /confirm\(/);
  // Its tooltip gives the yield as icons: components as the range the deconstruct rolls in, then code and Exploits.
  const { scrapYield } = await import('./dist/combat.mjs');
  const y = scrapYield(notUp);
  assert.match(html, new RegExp(`title="Scrap all not ▲\\n[^"]*\\n▸ 3 protocols\\."[^>]*><template class="tt-more"><span class="rw" title="Components">[^]*?<b>\\+${y.lo}–${y.hi}</b>`));
  const ev = command(s, `deconstruct ${notUp.map((x) => x.id).join(' ')}`);
  const paid = Number(/(\d+) Components/i.exec(ev.map((e) => e.message).join(' '))?.[1]);
  assert.ok(paid >= y.lo && paid <= y.hi, `${paid} components, in ${y.lo}–${y.hi}`);
  assert.match(ev.map((e) => e.message).join(' '), /3 protocols deconstructed/);
  assert.ok(!stashItem(s, w1.id) && !stashItem(s, blue.id), 'gone');
  assert.ok(stashItem(s, best.id) && stashItem(s, uniq.id) && stashItem(s, high.id), 'spared');
});

test('a full stash pushes out its oldest white that no class runs, not the new drop', async () => {
  const { STASH_CAP } = await import('./dist/gear.mjs');
  const { stashItem } = await import('./dist/combat.mjs');
  const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = 10;
  const loadedWhite = addItem(s, rollItem(seeded(1), { level: 10, slot: 'exploit', rarity: 'stock' }));
  command(s, `load ${loadedWhite.id}`);
  const firstBlue = addItem(s, rollItem(seeded(2), { level: 10, rarity: 'tuned' }));
  const oldWhite = addItem(s, rollItem(seeded(3), { level: 10, rarity: 'stock' }));
  for (let i = 0; s.stash.length < STASH_CAP; i++) addItem(s, rollItem(seeded(10 + i), { level: 10, rarity: i % 2 ? 'stock' : 'tuned' }));
  const yellow = addItem(s, rollItem(seeded(99), { level: 10, rarity: 'custom' }));
  assert.ok(yellow && stashItem(s, yellow.id), 'the new yellow is kept');
  assert.equal(s.stash.length, STASH_CAP);
  assert.ok(!stashItem(s, oldWhite.id), 'the oldest free white went');
  assert.ok(stashItem(s, loadedWhite.id) && stashItem(s, firstBlue.id), 'the loaded white and the blue stay');
  s.stash = s.stash.filter((x) => x.rarity !== 'stock' || x.id === loadedWhite.id);
  while (s.stash.length < STASH_CAP) addItem(s, rollItem(seeded(200 + s.stash.length), { level: 10, rarity: 'tuned' }));
  assert.equal(addItem(s, rollItem(seeded(300), { level: 10, rarity: 'tuned' })), null, 'no free white: the new drop is deconstructed, as before');
});

// Beneficiary (PAGE NINE's): its heal below half fires at most once every 3 cycles (combat.mjs fxEvery).
test('Beneficiary heals below half once every 3 cycles', async () => {
  const { UNIQUES, selectEncounter, defender } = await import('./dist/combat.mjs');
  const { uniqueItem } = await import('./dist/gear.mjs');
  const { advance, cycleLength } = await import('./dist/combat.mjs');
  assert.equal(UNIQUES.beneficiary.effect.every, 3);
  const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = 8;
  const b = addItem(s, uniqueItem(UNIQUES.beneficiary, 6, seeded(1)));
  command(s, `load ${b.id}`);
  selectEncounter(s, 'random', 3, { level: 8 }); command(s, 'engage');
  const heals = [];
  for (let i = 0; i < 30 && s.encounter; i++) {
    defender(s).integrity = Math.min(defender(s).integrity, Math.floor(defender(s).max * 0.4));
    const mark = s.serial; advance(s, cycleLength(s));
    if (s.logs.some((l) => l.id > mark && /Beneficiary/.test(l.message || ''))) heals.push(s.encounter?.cycle);
  }
  assert.ok(heals.length >= 2, `it fires: ${heals}`);
  for (let i = 1; i < heals.length; i++) assert.ok(heals[i] - heals[i - 1] >= 3, `cycles ${heals}`);
});
