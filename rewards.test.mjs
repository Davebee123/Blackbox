// The rewards build (feel pass 5): drops by rarity, pay, the new mark, receipts, vaults, the first win, handling gear.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pillarOrder, spoilsMarkup, PILLAR } from './dist/view.mjs';

const item = (rarity, label = rarity) => ({ kind: 'item', label, rarity, qty: '', text: label });

test('the Pillar: the best drop (yellow and up) lands last of the drops after its beat, the rows after it wait too', () => {
  const rows = [{ kind: 'loot', label: 'Components', qty: '1', text: '1' }, item('zeroday', 'Z'), item('stock', 'W'), { kind: 'held', label: 'Warm cache', qty: '', text: 'w' }];
  const out = pillarOrder(rows);
  assert.deepEqual(out.map((r) => r.label), ['Components', 'W', 'Z', 'Warm cache'], 'the best last of the drops; the Warm cache stays last');
  assert.ok(out[2].best && out[2].hold === PILLAR.zeroday.hold && out[3].hold === PILLAR.zeroday.hold && !out[1].hold);
  assert.equal(pillarOrder([item('tuned'), item('stock')]).some((r) => r.best), false, 'no beat under yellow');
  assert.equal(pillarOrder([item('custom'), item('set')]).find((r) => r.best).rank, 'set', 'a set piece outranks a yellow');
  const html = spoilsMarkup({ name: 'X', level: 1, family: 'Worm', cycles: 2, damage: 0, clean: true }, [item('custom', 'Y'), item('stock')], null);
  assert.match(html, /class="sp-row k-item r-custom best" style="--i:\d+;--hold:380ms;--ph:90px"><i class="pillar"><\/i><i class="wash"><\/i>/);
  assert.match(html, /class="sp-go"[^>]*--hold:380ms/, 'Continue waits for the beat');
});

test('the Plate: a pay between fights is a plate (its number, kind and who, chips) and a short Log line with the chips', async () => {
  const { payOf, payLine, countSteps, plateMarkup } = await import('./dist/paid.mjs');
  const s = { locations: [{ id: 'l1', name: 'VANTA-SINK-36' }] };
  const sup = { id: 1, type: 'supply', faction: 'kestrel', credits: 756, n: 20, name: 'Kernel code' };
  const rep = { id: 2, type: 'rep-up', faction: 'kestrel', from: 10, rep: 14, tier: 1, wasTier: 1 };
  const p = payOf(s, sup, [sup, rep]);
  assert.equal(p.plate.kick, 'Supply order · Kestrel'); assert.equal(p.plate.credits, 756);
  assert.deepEqual(p.plate.chips.map((c) => c[1]), ['+4'], 'the rep as a chip');
  assert.match(payLine(p).html, /^Supply order filled for <b>Kestrel<\/b>\.$/);
  assert.match(payLine(p).chips, /\+756[\s\S]*\+4/);
  assert.match(plateMarkup(p.plate), /<b class="pl-n">0<\/b>/, 'a credits pay counts up from 0');
  const sale = payOf(s, { id: 3, type: 'transfer-in', faction: 'glassjaw', row: { kind: 'credits', qty: '+11', sub: '1 Cipher sold' } });
  assert.equal(sale.plate.credits, 11); assert.equal(sale.line, 'Transfer from <b>GLASSJAW</b>: 1 Cipher.');
  assert.equal(payOf(s, { id: 4, type: 'transfer-in', faction: 'glassjaw', row: { kind: 'code', qty: '+3' } }), null, 'goods keep their line');
  const cage = payOf(s, { id: 5, type: 'site', phase: 'won', kind: 'rack', faction: 'kestrel', location: 'l1', components: 14, receipts: ['a', 'b'] });
  assert.equal(cage.plate.mat, 14); assert.equal(cage.line, 'Cage on <b>VANTA-SINK-36</b> emptied.');
  const steps = countSteps(756);
  assert.equal(steps.length, 6); assert.equal(steps.at(-1).n, 756); assert.equal(steps.at(-1).t, 600);
  assert.ok(steps.every((x, i) => !i || x.t > steps[i - 1].t), 'easing out over 0.6 s');
});

test('the Plate: an achievement carries its points, its title and the house floor its points opened', async () => {
  const { payOf } = await import('./dist/paid.mjs');
  const { achievements } = await import('./dist/achievements.mjs');
  const a = achievements().find((x) => x.reward?.title);
  const ach = { id: 1, type: 'achievement', achievements: [a.id], titles: [a.reward.title], gets: [] };
  const p = payOf({}, ach, [ach, { id: 2, type: 'house', floors: ['loft'] }]);
  assert.equal(p.plate.num, a.pts); assert.equal(p.plate.kick, 'Achievement');
  assert.ok(p.plate.chips.some((c) => c[2]?.cls === 'title'), 'its title, dashed');
  assert.ok(p.plate.chips.some((c) => c[0] === 'architecture' && c[1] === 'Loft'), 'the floor as a chip');
  assert.equal(payOf({}, { id: 3, type: 'house', floors: ['loft', 'cellar', 'shack'] }).line, 'Three floors open.', 'never an and-chain');
});

test('the Dot: what is new on a tab, one by one, until you point at it', async () => {
  const { freshOn, seeOne, newOn } = await import('./dist/view.mjs');
  const s = { daemonLv: { fuzzer: 1 }, stash: [] };
  newOn(s, 'daemons'); // a save without marks starts seen
  assert.deepEqual(freshOn(s, 'daemons'), []);
  s.daemonLv.canary = 1; s.daemonLv.fuzzer = 2;
  assert.deepEqual(freshOn(s, 'daemons').sort(), ['canary:1', 'fuzzer:2']);
  seeOne(s, 'daemons', 'canary:1');
  assert.deepEqual(freshOn(s, 'daemons'), ['fuzzer:2'], 'pointing at one clears it alone');
  const css = (await import('node:fs')).readFileSync('dist/paid.css', 'utf8');
  assert.match(css, /\.mk-dot \{[^}]*background: var\(--amber\)/, 'amber, never teal');
});

test('the receipt stamp, the vault unique and the first win are wired (app.js)', async () => {
  const fs = await import('node:fs'), app = fs.readFileSync('dist/app.js', 'utf8'), fx = fs.readFileSync('dist/roomfx.mjs', 'utf8');
  assert.match(app, /function stampFx\(btn\)[\s\S]*feel\.say\('ack', null, 240\)[\s\S]*feel\.say\('pack'\), 1800\)/, 'the ink with Ack; a full tally\'s part to Loadout with Pack');
  assert.match(fx, /if \(uq\) fly\(mouth\(c\), '\.fp-packstat', CHIP, 'var\(--r-zeroday\)'/, 'a vault\'s unique flies last, alone, in gold');
  assert.match(app, /showGain\('Pulled', '', \[uq, \.\.\.e\.gains\.filter\(\(r\) => r !== uq\)\], false\)/, 'and the card waits for Enter, the unique on top');
  assert.match(app, /campaign\.pace\?\.kills === 1[\s\S]*kind: 'contract'/, 'the first win carries its contract');
  assert.match(app, /performance\.now\(\) < spoilsHold\) return;/, 'and holds Enter till its beats are done');
});

test('a delivered contract opens its card with the Flight (no line comment swallows the case)', async () => {
  const app = (await import('node:fs')).readFileSync('dist/app.js', 'utf8');
  const line = app.split('\n').find((l) => l.includes("case 'contract-done':"));
  const code = line.slice(0, line.indexOf(' // '));
  assert.match(code, /paid\.hold\(e\.credits\)[\s\S]*showGain\('Contract delivered'[\s\S]*break;/);
  for (const k of ['supply', 'transfer-in', 'achievement', 'site', 'rooms-good', 'transfer-out']) {
    const l = app.split('\n').find((x) => x.includes(`      case '${k}':`)), c = l.slice(0, l.indexOf(' // ') < 0 ? l.length : l.indexOf(' // '));
    assert.match(c, /break;/, `${k} breaks before its comment`);
  }
});

test('handling gear: the set Read (▲ n/4 and the bonus it turns on), the Seat chips, the voices and the wiring', async () => {
  const { fresh, command } = await import('./dist/combat.mjs');
  const { uniqueItem, seeded } = await import('./dist/gear.mjs');
  const { setRead, seatChips, loadedItems } = await import('./dist/view.mjs');
  const { SETS, piecesOf, bonusesOf } = await import('./dist/sets.mjs');
  const { UNIQUES } = await import('./dist/combat.mjs');
  const set = Object.values(SETS).find((x) => bonusesOf(x.id).some((b) => b.at === 2) && piecesOf(x.id).length >= 2 && piecesOf(x.id).every((p) => UNIQUES?.[p]));
  assert.ok(set, 'a set with a 2-piece bonus');
  const [a, b] = piecesOf(set.id).map((p, i) => ({ ...uniqueItem(UNIQUES[p], 50, seeded(1)), id: 'set-t' + i }));
  const s = fresh(); s.tutorialCompleted = true; s.hackers = { [s.loadout.archetype]: { level: 50, xp: 0 } };
  s.stash.push(a, b);
  command(s, 'load ' + a.id);
  assert.ok(loadedItems(s).some((x) => x.id === a.id), 'the first piece on');
  const r = setRead(s, b);
  assert.equal(r?.n, 2); assert.equal(r?.at, 2, 'loading the second turns on the (2) bonus');
  assert.ok(Array.isArray(seatChips(s, b, null)));
  const { CUES } = await import('./dist/cues.mjs');
  for (const k of ['seat', 'seat-unique', 'set-click', 'melt']) assert.equal(typeof CUES[k], 'function', k);
  const app = (await import('node:fs')).readFileSync('dist/app.js', 'utf8');
  assert.doesNotMatch(app, /showGain\('Deconstructed'/, 'a scrap opens no card (the Melt)');
  assert.match(app, /feel\.say\(first \? 'seat-unique' : 'seat'/, 'the Rack, and Trailer\'s weight on a unique\'s first time on');
});

test('the Dot costs nothing in a fight and is memoized on the log and the page', async () => {
  const app = (await import('node:fs')).readFileSync('dist/app.js', 'utf8');
  assert.match(app, /function markFresh\(\) \{\n  if \(module === 'combat'\) return;[\s\S]*if \(key === freshKey/);
});

test('the Dot on the Rig: a reward keeps its tile and section until you point at the tile; Integrity counts on a load', async () => {
  const { getsOf, sawRig, sawRigOne, rigFresh, rigNew, achievements } = await import('./dist/achievements.mjs');
  const a = achievements().find((x) => x.reward?.district);
  const g = getsOf(a).find((x) => x.sec === 'window');
  assert.equal(g.sel, `[data-run="district ${a.reward.district}"]`);
  const s = { achievements: { unseen: [{ tab: 'casing', label: g.label, sec: g.sec, sel: g.sel }, { tab: 'casing', label: 'Banner' }] } };
  sawRig(s, 'casing');
  assert.equal(rigNew(s), 1, 'opening the tab clears only what has no tile');
  sawRigOne(s, g.sel);
  assert.equal(rigFresh(s).length, 0);
  const app = (await import('node:fs')).readFileSync('dist/app.js', 'utf8');
  assert.match(app, /if \(hp1 > hp0\) \{[\s\S]*hp-plus/, 'a load\'s Integrity counts up with +N');
});
