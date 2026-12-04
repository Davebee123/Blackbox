// Legibility (round 8, docs/feel-pass or the brief): what you gain and lose, shown at its moment. One test a pick.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, active, gainXp, hackerOf } from './dist/combat.mjs';
import { play } from './dist/run.mjs';
import * as FP from './dist/floorplan.mjs';
import { roomsMarkup } from './dist/floorplan-view.mjs';
import { spoilsOf, spoilsMarkup, warmPaidLead, warmCarryChip, hudMarkup, xpLedger } from './dist/view.mjs';
import { keptMarkup } from './dist/recap.mjs';
import { warmOf, heldOf } from './dist/visit.mjs';

const win = (s) => { const ev = []; for (let i = 0; i < 30 && active(s); i++) { for (const p of s.encounter.virus.parts) Object.assign(p, { armor: 0, attack: null }); const p = s.encounter.virus.parts.find((x) => x.integrity > 0); p.integrity = 1; command(s, 'spike ' + p.id); ev.push(...resolveCycle(s)); } FP.settle(s); return ev; };
const traced = (family = 'ransomware') => { const s = fresh(); s.tutorialCompleted = true; command(s, `developer location ${family}`); const loc = s.locations[0]; loc.lockUntil = 0; return { s, loc }; };
const near = (s, id) => FP.neighbours(s.rooms.graph, id)[0];
const enterRoom = (s, id) => { const R = s.rooms; R.at = near(s, id); R.screen = null; FP.go(s, id); };
const since = (s, n) => s.logs.filter((e) => e.id > n);

test('the Warm cache, seen: a won room is a stack (the Spark), its held XP rides on the xp events, the card ends on it', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id); s.rooms.visit.rival = null;
  const room = FP.roomList(s).find((r) => FP.isUp(s, r) && r.kind === 'process');
  enterRoom(s, room.id); play(s, 'engage');
  const e = s.encounter; win(s);
  assert.equal(e.warmed, true, 'the room won grew the cache: the Spark flies');
  assert.match(roomsMarkup(s), /class="w-pn">10<\/span>%/, 'the strip\'s numbers in spans the Spark counts up');
  const n0 = s.serial; gainXp(s, 200, 'test', 'fight');
  const x = since(s, n0).find((v) => v.type === 'xp');
  assert.ok(x.warmHeld > 0 && x.warm === 1, 'the xp event carries what the cache held');
  const rows = spoilsOf(since(s, n0));
  const held = rows.at(-1);
  assert.equal(held.kind, 'held'); assert.equal(held.held, x.warmHeld); assert.equal(held.n, 1);
  assert.match(spoilsMarkup({ name: 'X', level: 1, family: 'Worm', cycles: 2, damage: 0, clean: true }, rows, { level: 1, from: 0, to: 0.5 }), /class="held-q">[\s\S]*\+\d+<\/span><\/li>/, 'the dashed box');
  assert.match(roomsMarkup(s), new RegExp(`class="w-hn">${heldOf(s)}</span><small class="w-unit">XP</small>`), 'the strip reads the held number as XP');
});

test('the Mapped lump and its credits lead the spoils card as their own rows, out of the kill\'s XP', () => {
  const rows = spoilsOf([{ id: 1, type: 'xp', amount: 84, kill: true, message: '+84 XP.' }, { id: 2, type: 'xp', amount: 4345, message: '+4345 XP · MOTHWELL-SPUR-43 Mapped.', warmHeld: 3910, warm: 9 }, { id: 3, type: 'info', message: 'Mapped: +65 credits.', credits: 65 }]);
  assert.deepEqual(rows.slice(0, 3).map((r) => [r.label, r.qty]), [['MOTHWELL-SPUR-43 Mapped', '+4345 XP'], ['Credits', '+65'], ['XP', '+84']]);
  assert.equal(rows.at(-1).held, 3910); assert.equal(rows.at(-1).n, 9);
  const to = { ...rows.at(-1), to: 10 }; // the room grew the cache: before → after (app.js showSpoils)
  assert.match(spoilsMarkup({ name: 'X', level: 1, family: 'Worm', cycles: 1, damage: 0, clean: true }, [to], null), /Warm cache <em>×<i>9→<\/i>10<\/em>/);
});

test('the stake in a fight: held XP and the Pack beside Your Integrity on a visit, nothing off one', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id); s.rooms.visit.rival = null;
  s.rooms.visit.held = 140; s.run.pack.push({ path: 'a', kind: 'credits', amount: 200 }, { path: 'c', kind: 'code', material: 'worm', amount: 3 });
  const room = FP.roomList(s).find((r) => FP.isUp(s, r) && r.kind === 'process');
  enterRoom(s, room.id); play(s, 'engage');
  const hud = hudMarkup(s);
  assert.match(hud, /Your Integrity<i class="stake-in"><i class="held-q"[^>]*>[\s\S]*?140<\/i><i class="packchip"[^>]*>[\s\S]*?2<\/i><\/i>/);
  assert.match(hud, /200 credits and 3 Worm code/, 'the Pack\'s tooltip lists it');
  const t = fresh(); command(t, 'encounter cryptjack'); command(t, 'engage');
  assert.doesNotMatch(hudMarkup(t), /stake-in/, 'a fight off a visit stakes nothing');
});

test('where the visit ends: Banked leads with the Warm cache\'s pay, No carrier keeps the pack as chips', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id); s.rooms.visit.rival = null;
  s.rooms.visit.warm = 9; s.rooms.visit.held = 310;
  const n0 = s.serial; FP.jackOut(s);
  const x = since(s, n0).find((v) => v.type === 'xp' && v.warmPaid != null);
  assert.equal(x.warmPaid, 9); assert.equal(x.amount, 310);
  const lead = warmPaidLead({ level: 12, from: 0.41, to: 0.51 }, 9, 310);
  assert.match(lead, /\+310 XP<\/b><\/div><div class="sp-heldline warmtag"/); assert.match(lead, /Warm cache ×9/);
  assert.equal((lead.match(/<i class="on"/g) || []).length, 9);
  const kept = keptMarkup([{ kind: 'credits', label: 'Credits', qty: '+200', text: '+200 Credits' }, { kind: 'code', label: 'Worm code', qty: '+3', text: '+3 Worm code' }]);
  assert.match(kept, /class="rs kept"/); assert.match(kept, /<\/svg>200<\/span>/); assert.match(kept, /<\/svg>\+3<\/span>/);
  assert.equal(keptMarkup([]), '', 'an empty pack: no line');
});

test('know what it pays: Mapped\'s XP beside Rooms, a kept Warm cache on Connect and the node', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id); s.rooms.visit.rival = null;
  const html = roomsMarkup(s);
  assert.match(html, new RegExp(`<span class="rw">[\\s\\S]*?${FP.mappedXp(s).toLocaleString('en-US')}</span></div>`));
  assert.match(html, /At \d+, the server is Mapped and pays [\d,]+ XP, a level \d+ item/);
  loc.floorplan.warmCarry = 6;
  assert.match(warmCarryChip(loc, 'small'), /<small class="warm-carry"[\s\S]*×6<\/small>/);
  assert.match(warmCarryChip(loc), /Deadman&#39;s Switch kept 6 stacks/);
  loc.floorplan.warmCarry = 0; assert.equal(warmCarryChip(loc), '');
});

// ---------- XP, accounted for ----------
import { rewardChips, xpMixCard, repRows, streakRow, streakLine } from './dist/view.mjs';
import { researchRows } from './dist/research.mjs';
import { changeRep, rep } from './dist/factions.mjs';

test('the kill\'s XP, itemised: a ledger under the XP row, the kill first, each bonus by name, a loot roll in amber, a crew\'s split', () => {
  const ev = [{ id: 1, type: 'read-xp', amount: 66, reads: 3, clean: true }, { id: 2, type: 'objective-xp', amount: 110, name: 'Priority', rolls: 1 }, { id: 3, type: 'rested', amount: 220 }, { id: 4, type: 'xp', amount: 616, kill: true, message: '+616 XP.', split: { pct: 55, with: ['kilo'] } }];
  const xp = spoilsOf(ev).find((r) => r.kind === 'xp');
  assert.deepEqual(xp.ledger.map((l) => [l.k, l.label, l.n]), [['base', 'Kill', 220], ['read', 'Read 3', 66], ['obj', 'Priority', 110], ['rested', 'Rested', 220], ['split', 'Split with kilo', '55%']]);
  assert.ok(xp.ledger[1].roll && xp.ledger[2].roll, 'a clean read and a met objective each roll the loot once more');
  const html = spoilsMarkup({ name: 'X', level: 1, family: 'Worm', cycles: 2, damage: 0, clean: true }, spoilsOf(ev), { level: 1, from: 0, to: 0.5 });
  assert.match(html, /<\/b><\/div><ul class="x-led">/, 'right under the XP row');
  assert.match(html, /class="x-roll"/); assert.doesNotMatch(html, /class="sp-row k-fast/, 'no bonus rows that read as extra');
  assert.equal(spoilsOf([{ id: 1, type: 'xp', amount: 50, kill: true, message: '+50 XP.' }]).find((r) => r.kind === 'xp').ledger, null, 'a plain kill: just the total');
  const deed = spoilsOf([{ id: 1, type: 'fresh', amount: 397, kind: 'trade' }, { id: 2, type: 'xp', amount: 1191, message: '+1191 XP · first trade with LANTERN.' }]).find((r) => r.kind === 'xp').ledger;
  assert.deepEqual(deed.map((l) => [l.label, l.n]), [['First trade with LANTERN', 794], ['Fresh', 397]], 'a deed card reads the same way');
  const band = spoilsOf([{ id: 1, type: 'xp', amount: 4120, band: 824, message: '+4120 XP · takeover.' }]).find((r) => r.kind === 'xp').ledger;
  assert.deepEqual(band.map((l) => [l.label, l.n]), [['Takeover', 3296], ['Clear table', 824]], 'INIT\'s Clear band named on a takeover');
});

test('a kill pays the split with a crew; the hire card shows the share as a Pay chip', () => {
  const s = fresh(); command(s, 'encounter cryptjack'); command(s, 'engage');
  s.encounter.party = 2; s.encounter.splitWith = ['kilo'];
  const x = win(s).find((e) => e.type === 'xp' && e.kill);
  assert.deepEqual(x.split.with, ['kilo']); assert.ok(x.split.pct >= 54 && x.split.pct <= 57, 'about 55% of a solo kill');
});

test('research, as it comes: a row a part researched on the won card, its bar from before to now', () => {
  const rows = researchRows({ a: { name: 'Fan-in', from: 9, to: 12 }, b: { name: 'Shell', from: 4, to: 4 } });
  assert.equal(rows.length, 1);
  assert.deepEqual([rows[0].label, rows[0].qty, rows[0].from, rows[0].pct], ['Fan-in', '12/15', 60, 80]);
  const s = fresh(); command(s, 'encounter cryptjack'); command(s, 'engage'); const e = s.encounter; win(s);
  assert.ok(Object.values(e.research || {}).some((r) => r.to > r.from), 'a fight records what it researched');
});

test('where XP came from: the Level chip\'s card, this level\'s XP by kind and which Fresh is ready', () => {
  const s = fresh();
  gainXp(s, 30, 'kill', 'fight'); gainXp(s, 10, 'trade', 'trade', 'trade');
  assert.deepEqual(s.xpLevelMix.mix, { fight: 30, trade: 10 + (s.xpLevelMix.mix.trade - 10) });
  const card = xpMixCard(s);
  assert.match(card, /<b>Level \d+<\/b>/); assert.match(card, /Fights<\/span><span class="x-b" style="--f:\d+%"><\/span><em>\d+%<\/em>/);
  assert.match(card, /Intel<\/span>[\s\S]*?<span class="x-fr">\+50%<\/span>/, 'a kind never earned: Fresh ready');
});

test('a contract\'s Long Haul in its ledger; rep paid as a row a faction, the giver first, a crossed tier named', () => {
  const rows = repRows([{ type: 'rep-up', faction: 'nullchoir', from: 21, rep: 27, tier: 1, wasTier: 0 }, { type: 'rep-down', faction: 'halcyon', from: 52, rep: 49, tier: 1, wasTier: 2, ripple: true }, { type: 'rep-up', faction: 'lantern', from: 10, rep: 12, tier: 0, wasTier: 0, ripple: true }]);
  assert.deepEqual(rows.map((r) => [r.label, r.qty, r.repMove.giver, r.repMove.cross]), [['NULL CHOIR', '+6', true, true], ['Halcyon', '−3', false, true], ['LANTERN', '+2', false, false]]);
  const html = spoilsMarkup({ name: 'X', level: 1, family: 'Worm', cycles: 1, damage: 0, clean: true }, rows, null);
  assert.match(html, /class="sp-row k-rep rr cross up"[\s\S]*▲ New[\s\S]*→ <b>Fellow<\/b>/); assert.match(html, /rr rip cross down/);
  const s = fresh(); const n = s.serial; changeRep(s, 'nullchoir', 30, 'test');
  const evs = s.logs.filter((e) => e.id > n);
  assert.ok(evs.some((e) => e.ripple), 'the ripples are marked'); assert.equal(s.tierNew?.nullchoir, rep(s, 'nullchoir') >= 25 ? 1 : undefined, 'a tier up waits at the hub, New');
});

test('before you take: ripple chips after the giver\'s, a strain streak row, an invasion streak row', () => {
  const s = fresh();
  const chips = rewardChips(s, { reward: { credits: 100, rep: 6 }, faction: 'nullchoir', rep: 6 });
  if (/f-nullchoir/.test(chips)) assert.match(chips, /<i class="rw-sep"><\/i><span class="rw rip/);
  s.slayer = { streak: 3 };
  assert.equal((streakRow(s).match(/<i class="on/g) || []).length, 3); assert.match(streakRow(s), /×2<\/b>/);
  s.net = { ...(s.net || {}), streak: 3 };
  assert.match(streakLine(s), /\+30%/); s.net.streak = 0; assert.equal(streakLine(s), '');
});

// ---------- Coming back, and what changed ----------
import { backRows, hotRail, coolRing } from './dist/view.mjs';
import { stayOf } from './dist/runners.mjs';
import { getsOf, rigNew, sawRig, achById } from './dist/achievements.mjs';
import { TIPS } from './dist/tips.mjs';
import { STRAINS } from './dist/data.mjs';

test('back from away: a card with Rested, the retainer\'s hours as cells (8 lit, max), each transfer', () => {
  const rows = backRows({ rested: 4535, credits: 304, pays: 16, periods: 28, payer: 'halcyon' }, [{ type: 'transfer-in', row: { kind: 'credits', label: 'Kestrel', qty: '+412', sub: '30 Worm code sold', text: '412 credits' } }]);
  assert.deepEqual(rows.map((r) => [r.label, r.qty]), [['Rested', '+4,535'], ['Halcyon retainer', '+304'], ['Kestrel', '+412']]);
  assert.equal((rows[1].subHtml.match(/<i class="">/g) || []).length, 8); assert.equal((rows[1].subHtml.match(/class="off"/g) || []).length, 6); assert.match(rows[1].subHtml, /max$/);
});

test('Rested is taught at the first kill it pays; the first Settlement run gets wick', () => {
  assert.equal(TIPS.find((t) => t.id === 'rested').at, '#spoils .x-li.k-rested');
  assert.match(TIPS.find((t) => t.id === 'settle').at, /evc-site/);
});

test('hot strain on the rail: a timer row of its own while one runs hot', () => {
  const s = fresh(); const now = Date.now();
  assert.equal(hotRail(s, now), '');
  s.hot = { strain: Object.keys(STRAINS)[0], until: now + 3 * 3600000 };
  const html = hotRail(s, now);
  assert.match(html, /class="tr-row hs"/); assert.match(html, /\+50%/); assert.match(html, /3h|3 h|2h 59/);
});

test('clocks you can\'t see: Deadman\'s Switch\'s cooldown as a ring, a runner\'s stay as a Leaves row', () => {
  const s = fresh();
  const it = { id: 'x', unique: 'deadmans-switch', level: 40, stats: {} };
  assert.match(coolRing(s, it), /armed<\/span>$/);
  s.fxCooldown = { 'deadmans-switch': Date.now() + 38 * 60000 };
  assert.match(coolRing(s, it), /38m<\/span>$/);
  assert.equal(coolRing(s, { id: 'y', level: 1, stats: {} }), '');
  assert.equal(stayOf(s, 'nobody'), null);
});

test('what landed: an achievement names what it brought, and Rig counts it New until you open its tab', () => {
  const a = achById('x-floor-2'), gets = getsOf(a);
  assert.ok(gets.some((g) => g.tab === 'casing'));
  const s = fresh(); s.achievements = { got: {}, n: {}, seen: 0, unseen: gets.map((g) => ({ tab: g.tab, label: g.label })) };
  assert.equal(rigNew(s), gets.length);
  sawRig(s, 'casing'); assert.equal(rigNew(s, 'casing'), 0);
});

// ---------- Selling protocols ----------
import { sellPrice, sellable, sellAt, SHOP } from './dist/store.mjs';
import { sellMarkup } from './dist/view.mjs';
import { storyAt } from './dist/mail.mjs';
import { rollItem, seeded, STASH_CAP } from './dist/gear.mjs';

test('selling: any found hub buys any protocol no class runs, uniques too, for a quarter of its shelf price, more a rep tier', () => {
  const s = fresh(); s.tutorialCompleted = true; storyAt(s, 'badge');
  const it = rollItem(seeded(5), { level: 12, rarity: 'tuned', cls: 'breaker' }); it.id = 'sx'; s.stash.push(it);
  const p0 = sellPrice(s, 'halcyon', it);
  assert.ok(p0 > 0 && p0 < 3 * 600);
  s.standing.halcyon = 80; assert.ok(sellPrice(s, 'halcyon', it) > p0, 'a higher rep tier pays more');
  assert.ok(sellable(s).includes(it));
  assert.match(sellMarkup(s, 'halcyon'), /data-command="sell halcyon sx">Sell<\/button>/);
  const c = s.server.credits, price = sellPrice(s, 'halcyon', it);
  sellAt(s, 'halcyon', 'sx');
  assert.equal(s.server.credits, c + price); assert.ok(!s.stash.some((x) => x.id === 'sx'));
  assert.equal(s.logs.at(-1).type, 'sold');
});

test('selling: a loaded protocol and a kept one stay off the counter; a sale pulls the overflow in', () => {
  const s = fresh(); s.tutorialCompleted = true; storyAt(s, 'badge');
  const loaded = s.stash.find((x) => Object.values(s.gear?.rigs || {}).some((r) => r.includes(x.id)));
  if (loaded) { const n = s.logs.length; sellAt(s, 'halcyon', loaded.id); assert.equal(s.logs.at(-1).type, 'warn'); assert.ok(!sellable(s).includes(loaded)); }
  while (s.stash.length < STASH_CAP) { const it = rollItem(seeded(s.stash.length + 9), { level: 5, rarity: 'stock', cls: 'breaker' }); it.id = 'f' + s.stash.length; s.stash.push(it); }
  const wait = rollItem(seeded(99), { level: 5, rarity: 'stock', cls: 'breaker' }); wait.id = 'w1'; s.overflow = [wait];
  sellAt(s, 'halcyon', 'f' + (STASH_CAP - 1));
  assert.ok(s.stash.some((x) => x.id === 'w1')); assert.equal(s.overflow.length, 0);
});

test('back with an invader at HOME: a red last row with what it chipped (none on its own)', () => {
  const rows = backRows({ rested: 700, invader: { name: 'GHOSTROOT v2', chipped: 0 } });
  assert.deepEqual(rows.map((r) => [r.kind, r.label, r.qty]), [['xp', 'Rested', '+700'], ['home', 'GHOSTROOT v2 at HOME', '']]);
  assert.deepEqual(backRows({ invader: { name: 'X', chipped: 4 } }), [], 'no card for the invader alone');
});
