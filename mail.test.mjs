import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, active, hooks, restore, tickServices, addLocation, hackerLevel, SAVE_VERSION } from './dist/combat.mjs';
import { graphOf, locAt, neighbours, hiddenNear } from './dist/floors.mjs';
import { play, layoutOf } from './dist/run.mjs';
import { rewardChips } from './dist/view.mjs';
import * as FP from './dist/floorplan.mjs';
import { CONFIG, xpToNext } from './dist/data.mjs';
import { tickNetwork } from './dist/invasion.mjs';
import { boardOpen, MAIL, STORY_LENGTH, standing, tierOf, openContracts, offers, heldCount, ready, tickMail, retainer, offer } from './dist/mail.mjs';
import { HIDDEN, hiddenNodes, flagged, items } from './dist/hidden.mjs';
import { shopOf, chaseRate } from './dist/store.mjs';
CONFIG.baseCrit = 0;
CONFIG.enemyCrit = 0;
CONFIG.misses = false;

const T0 = 1_000_000;
hooks.now = () => T0;
const job = (s) => openContracts(s).find((j) => j.story !== undefined) || openContracts(s)[0];
// Win whatever fight is running: every part on 1 Integrity, no armor, no attacks.
const win = (s) => {
  if (s.encounter?.phase === 'alert') command(s, 'engage');
  for (let i = 0; i < 30 && active(s); i++) { // a boss's acts (act bars) refill its board: weaken it each cycle
    for (const p of s.encounter.virus.parts) if (p.integrity > 0) Object.assign(p, { armor: 0, integrity: 1, attack: null });
    const p = s.encounter.virus.parts.find((x) => x.integrity > 0); command(s, "spike " + p.id); resolveCycle(s);
  }
};
// SPRAWL-00's folders are rooms (netrooms.mjs): cd walks there, beating what holds the way.
const killInSprawl = (s, room) => {
  if (!s.run) { if (s.zone) s.zone.lockUntil = 0; play(s, 'connect sprawl'); } // skip the reconnect wait (rogue.mjs relockMs)
  const at = () => FP.hereOf(s)?.path0; // the folder of the room you're in (rooms are named for what they are)
  for (let i = 0; i < 4 && at() !== room; i++) { play(s, 'cd ' + room); if (at() !== room && s.rooms.screen) { play(s, 'attack'); win(s); } }
  play(s, 'attack');
  win(s);
  play(s, 'cd /');
};
const deliver = (s, j = job(s)) => command(s, `mail deliver ${j.id}`);
// Take a server over on its rooms (netrooms.mjs): its vault's key in hand (its elite beaten), the vault opened (its
// files into your pack), the Resident beaten in the Core. You're left in the Core, on the run.
const takeOver = (s, loc) => {
  if (s.run) play(s, 'jack out');
  loc.lockUntil = 0;
  play(s, 'connect ' + loc.id);
  const R = s.rooms, g = R.graph, vault = g.vaults[0];
  R.visit.keys.push(vault); R.at = vault; R.screen = null;
  play(s, 'open');
  R.at = FP.neighbours(g, g.core)[0];
  play(s, 'cd ' + g.rooms[g.core].dir);
  if (s.rooms.screen) play(s, 'attack');
  win(s);
  return vault;
};
// Straight to the end of the storyline, with the board open.
const contractor = () => {
  const s = fresh();
  s.mail.story = STORY_LENGTH;
  s.mail.jobs = [];
  s.standing.halcyon = 30;
  s.mail.nextOfferAt = T0;
  return s;
};

test('a new game opens with LOWLIGHT’s welcome and the first job; the board and store stay shut', () => {
  const s = fresh();
  assert.equal(s.mail.list.length, 1);
  assert.equal(s.mail.list[0].read, false);
  const j = job(s);
  assert.equal(j.type, 'kill');
  assert.equal(j.where, 'sprawl');
  assert.equal(standing(s), MAIL.startStanding);
  assert.equal(tierOf(s).name, 'Probation');
  tickServices(s, T0 + 60 * 60 * 1000);
  assert.equal(offers(s).length, 0);
  assert.match(command(s, 'buy relay').at(-1).message, /opens to contractors/);
});

test('the storyline: kills, code, a named process, a takeover, then a ledger on a server you have to trace', () => {
  const s = fresh();
  for (const room of ['/tmp', '/srv', '/net']) killInSprawl(s, room);
  assert.ok(ready(s, job(s)));
  assert.equal(job(s).reward.xp, xpToNext(1));
  const credits = s.server.credits;
  deliver(s);
  assert.equal(s.server.credits, credits + 60);
  assert.ok(hackerLevel(s) >= 2, 'wick\'s first job pays a whole level: 1 to 2');
  assert.ok(!('indemnity' in s), 'no Indemnity: it is retired');
  assert.equal(standing(s), MAIL.startStanding + 3);
  assert.ok(!(s.stash || []).some((it) => it.unique === 'wicks-old-toolkit'), "wick's toolkit waits for claimjack");
  // code
  let j = job(s);
  assert.equal(j.type, 'materials');
  s.materials.worm = 0;
  assert.match(command(s, `mail deliver ${j.id}`).at(-1).message, /Not done yet/);
  s.materials.worm = 5;
  deliver(s);
  assert.equal(s.materials.worm, 3);
  // the named process
  j = job(s);
  assert.equal(j.type, 'bounty');
  assert.equal(s.zone.spawns['/var/log'].name, j.name);
  assert.equal(s.zone.spawns['/var/log'].grade, 2, 'claimjack is an elite');
  assert.ok(!boardOpen(s), 'no board yet');
  killInSprawl(s, '/var/log');
  const opens = s.opens; s.opens = {}; // a new character's transmissions (progression.mjs onEvent)
  deliver(s);
  assert.ok((s.stash || []).some((it) => it.unique === 'wicks-old-toolkit'), "claimjack pays wick's toolkit");
  assert.ok([s.scenes?.now?.id, ...(s.scenes?.queue || []).map((q) => q.id)].includes('old-toolkit'), 'and wick says so himself');
  s.opens = opens;
  // take over any server you've traced (Halcyon doesn't point one out)
  j = job(s);
  assert.ok(boardOpen(s) && offers(s).length >= 3, 'the board opens with the turf letter');
  assert.equal(j.type, 'takeover');
  assert.equal(j.loc, undefined, 'no server was handed to you');
  play(s, 'jack out');
  // You trace one yourself: a floor-1 server with unknown servers linked to it.
  const g = graphOf(s, 1), at = g.order.find((x) => !locAt(s, x) && neighbours(s, x).some((y) => g.nodes[y].kind === 'server' && !locAt(s, y)));
  const home = addLocation(s, 'ransomware', 1, null, at);
  takeOver(s, home);
  play(s, 'jack out');
  assert.ok(ready(s, j));
  deliver(s);
  assert.equal(items(s).relay, 1, 'Halcyon sends a relay');
  // the ledger: its server is one hop past the one you took, and nobody says which
  j = job(s);
  assert.equal(j.type, 'item');
  const n = hiddenNodes(s).find((x) => x.id === j.hidden);
  assert.equal(n.via, home.id);
  assert.ok(!flagged(s, n));
  command(s, `relay ${home.id}`);
  assert.ok(flagged(s, n), 'the relay flags the signal');
  // hunt it: the relay's route file, then kills of its family
  home.lockUntil = 0; // skip the reconnect wait (rogue.mjs relocks)
  play(s, 'connect ' + home.id);
  const route = home.extraFiles.find((f) => f.kind === 'route' && f.hidden === n.id);
  play(s, 'pull ' + route.name);
  play(s, 'jack out');
  assert.ok(!hiddenNodes(s).includes(n) || n.lead >= HIDDEN.routeLead, 'the route file traces most of the way (its server\'s first clears did some)');
  while (hiddenNodes(s).includes(n)) {
    s.zone.spawns['/tmp'] = { alive: true, family: n.family, level: 1, seed: 7 + n.lead, name: 'x-0001' };
    killInSprawl(s, '/tmp');
    play(s, 'jack out');
  }
  const loc = s.locations.find((l) => l.id === j.loc);
  assert.ok(loc, 'traced: the contract follows it');
  assert.equal(loc.parent, home.id);
  takeOver(s, loc);
  assert.ok(s.run.pack.some((f) => f.name === 'claims.db'), 'the vault gave it up');
  assert.ok(!ready(s, j), 'not until it is banked');
  play(s, 'jack out');
  assert.ok(ready(s, j));
  const had = s.stash.length;
  deliver(s, j);
  assert.equal(Object.keys(s.daemonLv).length, 0, 'no daemon: only invasions drop them');
  assert.equal(s.stash.length, had + 1, 'a protocol, Tuned or better, instead');
  assert.ok(['tuned', 'custom'].includes(s.stash.at(-1).rarity));
  assert.equal(s.mail.story, STORY_LENGTH - 1, 'every initiate beat; the LOWLIGHT Badge waits for level 22 (sets.test.mjs)');
  assert.match(s.mail.list[0].subject, /Contractor/);
  assert.equal(tierOf(s).name, 'Contractor');
  assert.equal(offers(s).length, 3, 'the board opens');
});

test('the board: offers arrive at uneven times up to ten and expire; take six, count only what you took', () => {
  assert.equal(MAIL.offers, 10);
  assert.equal(MAIL.take, 6);
  const s = contractor();
  const times = [];
  for (let t = T0; t < T0 + 3 * 60 * 60 * 1000 && times.length < 12; t += 30 * 1000) {
    const n = offers(s).length;
    tickMail(s, t);
    if (offers(s).length > n) times.push(t);
    if (offers(s).length === MAIL.offers) offers(s).splice(0, 2); // somebody else takes them
  }
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  assert.ok(new Set(gaps).size > 3, 'not on a fixed clock');
  // expiry
  const s2 = contractor();
  tickMail(s2, T0);
  assert.ok(offers(s2).length > 0);
  const first = offers(s2).find((o) => o.type !== 'side'); // side offers wait to be picked
  tickMail(s2, first.expiresAt + 1);
  assert.ok(!offers(s2).includes(first), 'an untaken offer runs out');
  // taking
  const s3 = contractor(); s3.hackers = { breaker: { level: 10, xp: 0 } };
  for (let i = 0; i < 60 && offers(s3).length < MAIL.take + 2; i++) offer(s3, T0);
  const kill = offers(s3).find((o) => o.type === 'kill') || offer(s3, T0);
  s3.zone = null;
  for (const o of [...offers(s3)].filter((x) => x.type !== 'side').slice(0, MAIL.take)) command(s3, `mail accept ${o.id}`);
  assert.equal(heldCount(s3), MAIL.take);
  const seventh = offers(s3).find((x) => x.type !== 'side');
  assert.match(command(s3, `mail accept ${seventh.id}`).at(-1).message, /already hold 6/);
  const held = openContracts(s3).find((x) => x.story === undefined && !x.chain); // not a floor's chain job (arcs.mjs): those can't be dropped
  command(s3, `mail drop ${held.id}`);
  assert.equal(heldCount(s3), MAIL.take - 1);
  assert.equal(standing(s3), 30, 'dropping is free');
  if (!openContracts(s3).includes(kill)) assert.equal(kill.got, 0, 'an offer you did not take counts nothing');
});

test('the retainer pays every 30 minutes by your tier with your commission, up to 8 hours of it', () => {
  const s = fresh();
  const pay = retainer(s);
  const c0 = s.server.credits;
  tickMail(s, T0 + MAIL.periodMs - 1);
  assert.equal(s.server.credits, c0);
  tickMail(s, T0 + MAIL.periodMs);
  assert.equal(s.server.credits, c0 + pay);
  tickMail(s, T0 + MAIL.periodMs * 100);
  assert.equal(s.server.credits, c0 + pay + pay * MAIL.maxPeriods, 'capped');
  s.standing.halcyon = 0; // an old save's Suspended: the floor is 1 now, and it pays
  assert.ok(retainer(s) > 0, 'every tier pays');
  s.commission = 'kestrel'; s.standing.kestrel = 80;
  assert.ok(retainer(s) > pay, 'read from your commission');
});

test('a crash on your own server costs no rep', () => {
  const s = fresh();
  s.standing.halcyon = 30;
  command(s, 'encounter cryptjack'); command(s, 'engage');
  s.server.integrity = 1;
  for (const p of s.encounter.virus.parts) if (p.attack) p.attack.due = s.encounter.cycle;
  for (let i = 0; i < 3 && active(s); i++) { command(s, 'hold'); resolveCycle(s); }
  assert.equal(standing(s), 30);
});

test('GLASSJAW pays for the risk (2.5x credits, 1.5x XP, a protocol) and its own rep; Halcyon only feels the ripple', () => {
  const s = contractor();
  s.standing.halcyon = 40;
  let o, h;
  for (let i = 0; i < 400 && !(o && h); i++) { s.mail.offers = []; const x = offer(s, T0); if (x.type === 'materials') { if (x.offBooks) o ||= x; else if (!x.faction || x.faction === 'halcyon') h ||= x; } }
  assert.ok(o && h);
  assert.ok(o.reward.credits >= h.reward.credits * 2.4, `${o.reward.credits} vs ${h.reward.credits}`);
  assert.ok(o.reward.xp > h.reward.xp);
  assert.ok(o.reward.drop, 'a protocol on delivery');
  const chips = rewardChips(s, o).match(/title="GLASSJAW rep">[^]*?<b>[^<]+<\/b>/g) || [];
  assert.equal(chips.length, 1, 'one GLASSJAW rep chip on the offer');
  assert.ok(chips[0].endsWith(`<b>+${o.reward.rep}</b>`), 'the rep delivery pays');
  s.mail.offers = [o];
  command(s, `mail accept ${o.id}`);
  s.materials[o.material] = 99;
  const items = (s.stash || []).length, g0 = standing(s, 'glassjaw');
  command(s, `mail deliver ${o.id}`);
  assert.equal(standing(s, 'glassjaw'), g0 + o.reward.rep, 'GLASSJAW rep');
  assert.equal(standing(s), 40 - Math.round(o.reward.rep / 2), 'its rival Halcyon cools by half');
  assert.equal((s.stash || []).length, items + 1, 'the protocol');
  assert.ok(['tuned', 'custom'].includes(s.stash.at(-1).rarity));
});

test('the hidden network: invaders from servers you haven’t found, traced back when you beat them', () => {
  const s = fresh();
  const g = graphOf(s, 1), at = g.order.find((x) => neighbours(s, x).some((y) => g.nodes[y].kind === 'server'));
  const found = addLocation(s, 'worm', 1, null, at); // a server with unknown servers linked to it
  found.runs = 1; // connected: only through those do they come
  const near = hiddenNear(s, found, { junction: false });
  assert.ok(near.length >= 1, 'the servers linked to it on its floor show as ?');
  assert.ok(near.every((n) => n.depth === 1 && n.lead === 0 && !n.pinged));
  const share = HIDDEN.invaderShare;
  HIDDEN.invaderShare = 1;
  s.firewall = { pin: 0, plus: 0, frag: 0, defragUntil: 0 }; // nothing blocks it at the wall
  play(s, 'developer invade');
  HIDDEN.invaderShare = share;
  const inv = s.invasion;
  assert.ok(inv.hidden);
  assert.equal(inv.level, found.level, 'it comes at the level of the server it routes through');
  assert.equal(inv.grade || 1, 1, 'and that server\'s floor');
  assert.match(inv.fromName, /unknown server past/);
  const n = hiddenNodes(s).find((x) => x.id === inv.hidden);
  play(s, 'jack in');
  if (s.encounter?.phase === 'alert') command(s, 'engage');
  win(s);
  assert.ok(n.lead >= HIDDEN.winLead, 'beating it traces most of the way back');
  assert.equal(s.invasion, null);
});

test('a vault’s trace record puts part of a trace on one of the ? servers linked to its server', () => {
  const s = fresh();
  command(s, 'developer location ransomware');
  const loc = s.locations[0];
  const before = hiddenNear(s, loc).map((n) => n.id);
  const fc = HIDDEN.firstClear;
  HIDDEN.firstClear = 0; // the record alone (first clears trace them too: floors.test.mjs)
  try {
    takeOver(s, loc); // the vault's files, the trace record among them, go in your pack
    play(s, 'jack out');
  } finally { HIDDEN.firstClear = fc; }
  assert.equal(s.locations.length, 1, 'no server located outright');
  assert.deepEqual(hiddenNodes(s).filter((n) => before.includes(n.id)).map((n) => n.lead).sort((a, b) => b - a)[0], HIDDEN.recordLead);
});

test('Deductible: the first attack that lands each fight does nothing', () => {
  const s = contractor();
  s.server.credits = 1e6;
  command(s, 'buy deductible');
  const it = s.stash.at(-1);
  command(s, 'load ' + it.id);
  command(s, 'encounter cryptjack'); command(s, 'engage');
  const hp = s.server.integrity;
  const p = s.encounter.virus.parts.find((x) => x.attack?.effect === 'damage');
  p.attack.due = s.encounter.cycle;
  command(s, 'hold'); const ev = resolveCycle(s);
  assert.ok(ev.some((e) => /Deductible/.test(e.message)));
  assert.equal(s.server.integrity, hp);
});

test('an old save keeps its open contracts and gets a hidden network', () => {
  const s = fresh();
  command(s, 'developer location worm');
  s.hidden = [];
  const l = s.mail.list[0];
  l.contract = { type: 'kill', where: 'sprawl', count: 3, got: 1, reward: { credits: 60, standing: 3 }, story: 0, id: l.id };
  delete l.job;
  s.mail = { list: [l], next: 2, story: 1, offerAt: null };
  s.version = 20;
  const r = restore(JSON.parse(JSON.stringify(s)));
  assert.equal(r.mail.jobs.length, 1);
  assert.equal(r.mail.jobs[0].got, 1);
  assert.ok(hiddenNear(r, r.locations[0]).length >= 1, 'its server on a floor, the ones linked to it as ?');
  assert.ok(hiddenNodes(r).every((n) => n.slot));
});

test('Total Loss, the Preferred weapon: breaking a part hits every other part for a quarter of its max', () => {
  const s = contractor();
  s.server.credits = 1e6;
  assert.match(command(s, 'buy total-loss').at(-1).message, /Preferred/);
  s.standing.halcyon = 80;
  command(s, 'buy total-loss');
  const it = s.stash.at(-1);
  assert.equal(it.zeroDay, 'total-loss');
  assert.equal(it.group, 'exploit');
  command(s, 'load ' + it.id);
  command(s, 'encounter cryptjack'); command(s, 'engage');
  const [a, b] = s.encounter.virus.parts;
  for (const p of [a, b]) Object.assign(p, { armor: 0, attack: null });
  a.integrity = 1;
  b.integrity = b.max;
  command(s, 'spike ' + a.id); resolveCycle(s);
  assert.equal(b.integrity, b.max - Math.round(a.max * 0.25));
});

test('Mail lists delivered contracts and LOWLIGHT jobs under Completed, newest first', async () => {
  const { mailMarkup } = await import('./dist/view.mjs');
  const { doneContracts } = await import('./dist/mail.mjs');
  const s = fresh();
  const base = { from: 'Halcyon Mutual', subject: 'x', type: 'kill', family: 'worm', count: 1, reward: { credits: 1 } };
  s.mail = { ...(s.mail || {}), list: [], offers: [], jobs: [{ ...base, id: 1, done: true, doneAt: 10 }, { ...base, id: 2, done: true, doneAt: 20, story: 0 }, { ...base, id: 3 }] };
  assert.deepEqual(doneContracts(s).map((j) => j.id), [2, 1]);
  const html = mailMarkup(s);
  assert.match(html, /Completed · 2/);
  assert.match(html, /class="mlist mdone"/);
});

test('a letter that came with a contract shows once: as the contract, not again under Letters', async () => {
  const { mailMarkup } = await import('./dist/view.mjs');
  const s = fresh();
  const base = { from: 'Halcyon Mutual · Claims', type: 'materials', material: 'worm', amount: 2, reward: { credits: 1 } };
  s.mail = { ...(s.mail || {}), offers: [], list: [
    { id: 1, from: 'Halcyon Mutual · Claims', subject: 'Sample request', body: ['Send us two.'], job: 5, read: true },
    { id: 2, from: 'wick · LOWLIGHT', subject: 'a name on the list', body: ['hi'], job: 6, read: false },
    { id: 3, from: 'wick · LOWLIGHT', subject: 'just a letter', body: ['no job'], read: true },
  ], jobs: [{ ...base, id: 5, subject: 'Sample request', done: true, doneAt: 5 }, { ...base, id: 6, subject: 'a name on the list' }] };
  const html = mailMarkup(s);
  const letters = html.slice(html.indexOf('Letters'), html.indexOf('Completed'));
  assert.ok(!letters.includes('Sample request') && !letters.includes('a name on the list'), 'not listed twice');
  assert.ok(letters.includes('just a letter'));
  assert.match(html, /data-mail="j6"/);
  assert.match(html, /class="mrow has-f unread[^"]*" data-mail="j6"/, 'its unread dot moves to the contract');
  assert.match(html, /Send us two\.|hi/, 'a contract reads as its letter');
});

test('the Side contract is gone: an old save drops its side offers and jobs on the next tick', () => {
  const s = contractor();
  s.mail.boardOpen = true;
  s.mail.offers.push({ id: 900, type: 'side', faction: 'kestrel', against: 'nullchoir', reward: { credits: 0, rep: 20 }, expiresAt: T0 + 1e9 });
  s.mail.jobs.push({ id: 901, type: 'side', faction: 'nullchoir', against: 'kestrel', reward: { credits: 0, rep: 20 } });
  tickMail(s, T0);
  assert.ok(!offers(s).some((o) => o.type === 'side') && !s.mail.jobs.some((j) => j.type === 'side'));
});

test('Indemnity is retired: no contract on the board pays it, or extra credits in its place', () => {
  const s = contractor();
  s.standing.halcyon = 60;
  for (let i = 0; i < 300; i++) {
    const o = offer(s, T0);
    assert.ok(!o || !('indemnity' in o.reward), `${o?.type} pays no Indemnity`);
  }
  assert.ok(!('indemnity' in s));
  // A chase protocol is credits, by tier, and climbs with your level (store.mjs shopOf).
  const at = (L) => { command(s, `developer level ${L}`); return shopOf(s, 'halcyon').chase; };
  const [lo, hi] = [at(10), at(30)];
  assert.ok(hi.at(-1).price > lo.at(-1).price && lo.at(-1).price > lo[0].price);
});

test('an older save’s Indemnity becomes credits once, with a letter from Halcyon', () => {
  const s = contractor();
  s.indemnity = 25;
  s.server.credits = 100;
  s.mail.jobs.push({ id: 900, type: 'kill', family: 'worm', count: 3, got: 0, reward: { credits: 50, indemnity: 2, standing: 5, xp: 1 } });
  s.version = SAVE_VERSION - 1;
  const r = restore(JSON.parse(JSON.stringify(s)));
  assert.equal(r.version, SAVE_VERSION);
  const paid = Math.round(25 * chaseRate(hackerLevel(r)));
  assert.equal(r.server.credits, 100 + paid);
  assert.ok(!('indemnity' in r), 'the field is gone');
  assert.ok(!('indemnity' in r.mail.jobs.find((j) => j.id === 900).reward), 'a held contract stops promising it');
  const l = r.mail.list[0];
  assert.ok(l.system && /Indemnity/.test(l.subject) && l.body.join(' ').includes(String(paid)));
  const again = restore(JSON.parse(JSON.stringify(r)));
  assert.equal(again.server.credits, r.server.credits, 'only once');
  assert.equal(again.mail.list.filter((x) => /Indemnity/.test(x.subject)).length, 1);
  // None held: no letter.
  const t = contractor(); t.indemnity = 0; t.version = SAVE_VERSION - 1;
  const u = restore(JSON.parse(JSON.stringify(t)));
  assert.ok(!('indemnity' in u) && !u.mail.list.some((x) => /Indemnity/.test(x.subject)));
});

test('contract XP: its kind\'s baseline, times its size, times the level curve, fixed when posted', async () => {
  const { contractXp, sizeOf, BASE, SIZE } = await import('./dist/mail.mjs');
  const { killXp, along } = await import('./dist/data.mjs');
  const s = contractor();
  s.hackers = { breaker: { level: 20, xp: 0 } };
  addLocation(s, 'worm', 20); // a traced server: invasions come from it
  const by = {};
  for (let i = 0; i < 400; i++) { s.mail.offers = []; const o = offer(s, T0); if (!o.offBooks && o.faction === 'halcyon') by[o.type] ||= o; }
  for (const o of Object.values(by)) {
    assert.ok(o.xpFixed, o.type);
    assert.equal(o.reward.xp, Math.round(killXp(20) * BASE[o.type] * SIZE.mult[sizeOf(o)] * along(MAIL.xp, 20) * (o.type === 'sweep' && o.size === 'medium' ? 1.3 : 1)), `${o.type}: baseline × size × level`);
  }
  // A job that counts more pays more: 15 kills against 5.
  const kill = (count) => ({ type: 'kill', count });
  assert.deepEqual([4, 5, 6, 11, 12, 15].map((n) => sizeOf(kill(n))), [0, 0, 1, 1, 2, 2]);
  assert.equal(contractXp(20, kill(15)), 3 * contractXp(20, kill(5)), 'a large job ×3');
  assert.equal(contractXp(20, kill(8)), 2 * contractXp(20, kill(5)), 'a medium one ×2');
  assert.ok(contractXp(20, { type: 'takeover' }) > contractXp(20, kill(5)), 'a takeover pays more than a few kills');
  assert.equal(contractXp(30, by.kill) > contractXp(20, by.kill), true, 'the same job pays more posted higher');
  // Delivered later, at a higher level: what it was posted for.
  const k = by.kill;
  s.mail.offers = [k];
  command(s, `mail accept ${k.id}`);
  k.got = k.count;
  s.hackers.breaker.level = 25;
  const mark = s.serial;
  command(s, `mail deliver ${k.id}`);
  assert.equal(s.logs.filter((x) => x.id > mark && x.type === 'xp').reduce((n, x) => n + x.amount, 0), k.reward.xp);
});

test('activity contracts: each from its level, and each counts what it wraps', async () => {
  const { contractDid, contractKill, ACTIVITY } = await import('./dist/mail.mjs');
  const kinds = (level) => { const s = contractor(); s.hackers = { breaker: { level, xp: 0 } }; const seen = new Set(); for (let i = 0; i < 600; i++) { s.mail.offers = []; seen.add(offer(s, T0).type); }; return seen; };
  const at9 = kinds(9), at12 = kinds(12);
  assert.ok(!at9.has('interrupt') && at12.has('interrupt'), 'Interrupt from level 10, with SIGINT');
  for (const k of ['grind', 'decode', 'solve']) assert.ok(at12.has(k), `${k} at 12`);
  assert.equal(ACTIVITY.interrupt.from, 10);
  const s = contractor();
  const job = (type, more) => { const j = { id: s.mail.next++, type, got: 0, reward: { credits: 1 }, ...more }; s.mail.jobs.push(j); return j; };
  const solve = job('solve', { count: 2 }), named = job('solve', { count: 1, kind: 'cascade' }), decode = job('decode', { count: 1 }), sweeps = job('sweeps', { count: 1 }), intr = job('interrupt', { count: 2 }), hold = job('hold', { count: 1 });
  contractDid(s, 'solve', 'quarantine');
  assert.equal(named.got, 0, 'a named board only counts its kind');
  contractDid(s, 'solve', 'cascade');
  assert.ok(ready(s, solve) && ready(s, named));
  for (const what of ['decode', 'sweeps', 'interrupt', 'interrupt', 'hold']) contractDid(s, what);
  assert.ok(ready(s, decode) && ready(s, sweeps) && ready(s, intr) && ready(s, hold));
  const grind = job('grind', { virus: 'cryptominer', count: 2, level: 10 });
  contractKill(s, { family: 'ransomware', virus: 'wiper', level: 10 });
  contractKill(s, { family: 'ransomware', virus: 'cryptominer', level: 3 });
  assert.equal(grind.got, 0, 'another family, or 4+ levels under it, counts nothing');
  contractKill(s, { family: 'ransomware', virus: 'cryptominer', level: 10 });
  contractKill(s, { family: 'ransomware', virus: 'cryptominer', level: 11 });
  assert.ok(ready(s, grind), 'its own virus, by its family (not its lineage)');
  const loc = addLocation(s, 'worm', 10);
  loc.takenOver = true; loc.root = { level: 2, cleared: 5 };
  const root = job('root', { loc: loc.id, root: 3, fights: 10 });
  assert.ok(!ready(s, root));
  loc.root.level = 3;
  assert.ok(ready(s, root), 'Root 3 reached on a server you hold');
});

import { itemRestore } from './dist/mail.mjs';
test('a recovery is offered only on a server you have found, and points at it; an older one aimed at an unknown server moves to one', () => {
  // None found: no recovery on the board.
  const none = contractor();
  for (let i = 0; i < 200; i++) offer(none, T0);
  assert.ok(!offers(none).some((o) => o.type === 'item'), 'nothing found, nothing to recover');
  // Found servers, with unknown ones beside them: every recovery names a found one.
  const s = contractor();
  command(s, 'developer location worm'); command(s, 'developer location ransomware');
  assert.ok(hiddenNodes(s).length, 'unknown servers to aim at');
  const got = [];
  for (let i = 0; i < 300 && got.length < 8; i++) { const o = offer(s, T0); if (o.type === 'item') got.push(o); s.mail.offers = []; }
  assert.ok(got.length >= 4);
  for (const o of got) {
    const at = s.locations.find((l) => l.id === o.loc);
    assert.ok(at && !o.hidden, 'a found server');
    assert.ok(o.body.join(' ').includes(at.name) && !/haven.t found|relay/i.test(o.body.join(' ')), 'its letter names it; no trace to run');
    assert.doesNotMatch(o.body.join(' '), new RegExp(o.file.replace('.', '\\.')), 'the file is in its name, not again in the letter');
  }
  // An older save: a board recovery and an offer on an unknown server, and the storyline's own.
  const old = contractor();
  command(old, 'developer location worm');
  const h = hiddenNodes(old)[0].id;
  old.mail.jobs.push({ id: 501, type: 'item', hidden: h, loc: null, file: 'breach.rpt', label: 'a breach report', faction: 'halcyon', subject: 'Recover breach.rpt', body: ['A relay nearby will flag the server.'], got: 0, reward: { credits: 1 } });
  old.mail.offers.push({ id: 502, type: 'item', hidden: h, loc: null, file: 'claims.db', label: 'a claims database', faction: 'kestrel', subject: 'x', body: ['x'], expiresAt: T0 + 1e12, reward: { credits: 1 } });
  old.mail.jobs.push({ id: 503, type: 'item', hidden: h, loc: null, file: 'claims.db', story: 4, got: 0, reward: { credits: 1 } });
  const r = restore(JSON.parse(JSON.stringify(old)));
  const [a, b, c] = [501, 502, 503].map((id) => [...r.mail.jobs, ...r.mail.offers].find((j) => j.id === id));
  for (const j of [a, b]) {
    const at = r.locations.find((l) => l.id === j.loc);
    assert.ok(at && !j.hidden, `${j.id}: on a found server`);
    assert.match(j.body.join(' '), new RegExp(at.name), 'its letter rewritten to name it');
  }
  assert.ok(r.locations.find((l) => l.id === a.loc).extraFiles.some((f) => f.name === 'breach.rpt'), 'a held one: its file planted in that vault');
  assert.equal(c.hidden, h, 'the storyline keeps its trace');
  const again = JSON.stringify(r.mail); itemRestore(r);
  assert.equal(JSON.stringify(r.mail), again, 'safe to run twice');
});

test('Halcyon\'s board offers are signed by the voice they are written in: the Claims desk, never wick', () => {
  const s = contractor();
  let n = 0;
  for (let i = 0; i < 300; i++) {
    s.mail.offers = []; const o = offer(s, T0);
    if (o.offBooks || o.faction !== 'halcyon') continue;
    n++;
    assert.equal(o.from, 'Halcyon Mutual · Claims', `${o.type}: ${o.subject}`);
  }
  assert.ok(n > 20, `${n} Halcyon offers`);
});

test('a kill contract names only a family open at your level', () => {
  const s = contractor();
  s.hackers = { breaker: { level: 3, xp: 0 } };
  const fams = new Set();
  for (let i = 0; i < 400; i++) { s.mail.offers = []; const o = offer(s, T0); if (o.type === 'kill' && o.family) fams.add(o.family); }
  assert.ok(fams.size, 'kill contracts posted');
  for (const f of fams) assert.ok(['ransomware', 'worm', 'ghostroot'].includes(f), `${f} is not open at level 3`);
});

import { jobKey } from './dist/mail.mjs';
test('the board never repeats a contract you hold or one already on it', () => {
  const s = contractor();
  s.mail.jobs.push({ id: 900, type: 'decode', count: 2, got: 0, level: 5, reward: { credits: 10 } });
  for (let i = 0; i < 200; i++) offer(s, T0);
  const keys = [...openContracts(s), ...offers(s)].filter((c) => !c.waits).map(jobKey);
  assert.equal(new Set(keys).size, keys.length, 'no two alike');
  assert.ok(!offers(s).some((o) => o.type === 'decode'), 'no second Decode while one is held');
  // An old save's repeats go at the next tick.
  s.mail.offers.push({ ...s.mail.jobs.at(-1), id: 901, expiresAt: T0 + 1e9 });
  tickMail(s, T0);
  assert.ok(!offers(s).some((o) => o.type === 'decode'));
});
