// Servers as rooms on the real game (GAME_RULES.md "Runs: servers as rooms", netrooms.mjs): a fresh level-1 character connects to
// SPRAWL-00's rooms, a traced server plays as the R0 generator's graph from its seed (the key, the vault and its files
// into the pack, the Resident in the Core, the takeover), wild servers are all fights on their folders' own timers,
// jacking out banks the pack, contracts point at rooms, and an old save moves to rooms in place. The R0 mechanics
// themselves (moving, fog, the hunter, respawn rings): rooms.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, active, hooks, restore, SAVE_VERSION, finish } from './dist/combat.mjs';
import { CONFIG, BOSSES } from './dist/data.mjs';
import { play, currentLocation, LEGACY, KING_ROOM, takeable } from './dist/run.mjs';
import * as FP from './dist/floorplan.mjs';
import { roomsFor, summaryOf, sprawlGraph } from './dist/netrooms.mjs';
import { ROGUE, rogueRooms, rogueSpawns } from './dist/rogue.mjs';
import { ROOT, ROOT_PERKS } from './dist/root.mjs';
import { openContracts, ready } from './dist/mail.mjs';
import { roomsMarkup } from './dist/floorplan-view.mjs';
import { mapMarkup, layoutName } from './dist/view.mjs';
import { RIVAL } from './dist/rivals.mjs';
RIVAL.chance = 0; // a rival rolls at connect (rivals.mjs): these walks are scripted (rivals.test.mjs plays them)

CONFIG.enemyCrit = 0; CONFIG.misses = false;
CONFIG.exfil.chance = 0; // no Exfil in these rooms (exfil.test.mjs has it)
let clock = 1_700_000_000_000;
hooks.now = () => clock;
const win = (s) => { for (let i = 0; i < 30 && active(s); i++) { for (const p of s.encounter.virus.parts) Object.assign(p, { armor: 0, attack: null }); const p = s.encounter.virus.parts.find((x) => x.integrity > 0); p.integrity = 1; command(s, 'spike ' + p.id); resolveCycle(s); } FP.settle(s); };
const traced = (family = 'ransomware') => { const s = fresh(); s.tutorialCompleted = true; command(s, `developer location ${family}`); const loc = s.locations[0]; loc.lockUntil = 0; return { s, loc }; };
const near = (s, id) => FP.neighbours(s.rooms.graph, id)[0];
const enterRoom = (s, id) => { const R = s.rooms; R.at = near(s, id); R.screen = null; FP.go(s, id); };

test('a fresh level-1 character: connect sprawl plays SPRAWL-00 as rooms, its folders as the room tree (named for what they are), RELAY-KING\'s Core sealed until level 3', () => {
  const s = fresh();
  assert.equal(s.version, SAVE_VERSION);
  play(s, 'connect sprawl');
  assert.ok(s.run?.rooms && s.rooms?.world, 'a run on rooms');
  const g = s.rooms.graph;
  assert.deepEqual(Object.values(g.rooms).filter((r) => r.path0 !== '/').map((r) => r.path0).sort(), ['/dev', '/home', '/home/guest', '/net', '/net/gate', '/net/hub', '/net/relay', '/srv', '/tmp', '/var', '/var/cache', '/var/log', '/var/spool']);
  assert.equal(g.rooms[g.core].path0, KING_ROOM);
  // A plus: every room on an arm, each a step further out than the room it hangs off, the Core at the top arm's tip.
  for (const r of Object.values(g.rooms)) assert.ok(r.x === 0 || r.y === 0, `${r.path0} on an arm`);
  for (const [a, b] of g.links) assert.equal(Math.abs(g.rooms[b].x) + Math.abs(g.rooms[b].y), Math.abs(g.rooms[a].x) + Math.abs(g.rooms[a].y) + 1, `${g.rooms[a].path0} → ${g.rooms[b].path0}: a ring out`);
  assert.deepEqual([g.rooms[g.core].x, g.rooms[g.core].y], [0, -4]);
  assert.deepEqual(sprawlGraph(), g, 'the same graph every time');
  const ls = play(s, 'ls').find((e) => e.type === 'rooms-out').message;
  const net = Object.values(g.rooms).find((r) => r.path0 === '/net');
  assert.match(net.path, /^Process \d$/, 'named for what it is, never a folder');
  assert.equal(g.rooms[g.core].path, 'Core');
  assert.doesNotMatch(ls, /\/(net|var|tmp|srv)/, 'no folder names on screen');
  // A fresh visit: the entry and the rooms next to it discovered, the rest unknown; a first walk in still costs 5%.
  const next = new Set(FP.neighbours(g, g.entry));
  assert.ok(Object.values(g.rooms).every((r) => (r.id === g.entry || next.has(r.id)) === FP.known(s, r.id)), 'the entry and its neighbours');
  assert.match(ls, /\n1  [A-Z]+\d+  Process \d  \[fight · \w+ lv \d+\]/); // what it is, its level
  for (const id of Object.keys(g.rooms)) s.rooms.seen[id] ||= 'kind'; // the top arm mapped, as a walk up it would
  assert.match(play(s, 'cd net/relay').map((e) => e.message).join(' '), new RegExp(`\\w+-\\d+ holds ${net.path}`), 'what holds it stops the walk; cd still takes the folder');
  assert.equal(s.rooms.screen?.kind, 'virus', 'a virus still asks: Engage or Step back');
  play(s, 'back');
  assert.match(play(s, 'ls').find((e) => e.type === 'rooms-out').message, new RegExp(`${net.path}  \\[fight · \\w+ lv ${s.zone.spawns['/net'].level}\\]`), 'been in: discovered, at its room\'s level');
  for (const f of ['/net', '/net/hub', '/net/gate']) Object.assign(s.zone.spawns[f], { alive: false, respawnAt: clock + 3600000 });
  assert.match(play(s, 'cd /net/relay').map((e) => e.message).join(' '), /The Core is sealed\. RELAY-KING holds it from level 3/);
  // A stray: a fight, its first clear, back on its timer once you've left.
  play(s, 'cd /'); play(s, 'cd dev');
  assert.equal(s.run.cwd, Object.values(g.rooms).find((r) => r.path0 === '/dev').path);
  play(s, 'attack');
  assert.ok(active(s) && s.encounter.rooms && s.encounter.ticked, 'a room fight, ticks and all');
  assert.equal(s.encounter.virus.author, null, 'SPRAWL-00\'s strays sign nothing');
  win(s);
  const room = FP.hereOf(s);
  assert.ok(s.rooms.cleared[room.id], 'cleared for good');
  assert.equal(FP.isUp(s, room), false);
  assert.equal(FP.WORLD.view.downNote(s, room), 'Back in 1:30.');
  clock += CONFIG.zone.respawnMs + 1000;
  assert.equal(FP.isUp(s, room), false, 'never back while you stand in it');
  play(s, 'cd ..');
  assert.equal(FP.isUp(s, room), true, 'back once you have left');
  // Level 3: RELAY-KING in the Core, a boss under boss rule a.
  s.hackers[s.loadout.archetype].level = 3; s.zone.spawns = {};
  play(s, 'cd /');
  for (const f of ['/net', '/net/hub', '/net/gate']) { play(s, `cd ${f}`); if (s.rooms.screen) { play(s, 'attack'); win(s); } }
  play(s, 'cd /net/relay');
  assert.equal(s.rooms.screen?.kind, 'virus');
  play(s, 'attack');
  assert.equal(s.encounter.virus.boss, 'relayking');
  assert.equal(s.encounter.bossRule, 'a');
});

test('the terminal on rooms: ls, cd, cd .., map, go, wait, back, engage, pack, help and jack out all work; a typo says so', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  const R = s.rooms;
  const said = (t) => play(s, t).map((e) => e.message).join('\n');
  assert.match(said('ls'), /^[A-Z]+\d+  Entry  \[entry\]/); // your room's address first
  assert.match(said('map'), new RegExp(`/ ${loc.name} · rooms 1/${Object.values(R.graph.rooms).filter(FP.counted).length}`)); // caches and puzzle rooms never count
  assert.match(said('help'), /go <room>[\s\S]*jack out/);
  assert.match(said('pack'), /pack is empty/);
  const next = FP.neighbours(R.graph, R.at).map((id) => R.graph.rooms[id]).find((r) => FP.isUp(s, r));
  said('go ' + next.dir);
  assert.equal(R.at, next.id);
  assert.equal(R.screen?.kind, 'virus');
  said('back');
  assert.equal(R.at, R.graph.entry, 'stepped back');
  said('wait');
  said('cd ' + next.dir); said('engage');
  assert.ok(active(s));
  win(s);
  assert.match(said('unlock vault x'), /not on rooms/, 'the old verbs say so');
  said('jack out');
  assert.equal(s.run, null);
});

test('a traced server is the R0 generator\'s graph from its seed: the key, the vault\'s files into the pack, the Resident in the Core, the takeover', () => {
  const { s, loc } = traced();
  loc.template = 'mailhub';
  play(s, 'connect ' + loc.id);
  const R = loc.floorplan, g = R.graph;
  assert.ok(R && s.rooms === R, 'its rooms live on it');
  assert.equal(R.kind, 'Mailhub');
  assert.deepEqual(FP.generate(loc.seed, { size: R.size, kind: 'Mailhub', level: R.level, floor: R.floor, author: R.author }).links, g.links.filter((l) => !l.some((id) => FP.isPuzzle(g.rooms[id].kind) || g.rooms[id].extra === 'stable')), 'from its seed (its puzzle rooms and a Stable server\'s rest room hang off it)');
  assert.equal(FP.coreOpen(s), false);
  // The guard post holds the key: beat it, take the key, open the vault.
  const post = Object.values(g.rooms).find((r) => r.kind === 'guard' && r.key === g.vaults[0]);
  enterRoom(s, post.id); play(s, 'engage');
  assert.ok(active(s));
  win(s);
  assert.ok(R.visit.keys.includes(g.vaults[0]), 'its key');
  enterRoom(s, g.vaults[0]);
  const opened = play(s, 'open');
  assert.ok(opened.some((e) => e.gains?.length), 'the vault says what went in your pack');
  assert.ok(s.run.pack.length >= 2, 'its files');
  assert.ok(FP.coreOpen(s));
  assert.equal(loc.takenOver, undefined, 'not yours yet');
  enterRoom(s, g.core); play(s, 'engage');
  assert.equal(s.encounter.virus.boss, 'landlord'); // the Landlord holds the Core (landlord.mjs)
  win(s);
  assert.ok(loc.takenOver, 'taken over');
  assert.equal(FP.isUp(s, g.rooms[g.core]), false, 'its Core quiet');
  assert.match(mapMarkup(s, loc.id, 'net'), /mnode loc[^"]* owned/, 'teal on the network map');
  // Jack out: the pack banks.
  const credits = s.server.credits, stash = s.stash.length;
  play(s, 'jack out');
  assert.equal(s.run, null);
  assert.ok(s.server.credits > credits || s.stash.length > stash, 'banked');
  assert.ok(loc.state.taken[s.logs.findLast((e) => e.type === 'jacked-out') && Object.keys(loc.state.taken)[0]], 'its files are taken');
});

test('the network map draws a server as its kind\'s glyph (the kind\'s rule on hover), a ring round one you haven\'t been into, and a bar of what you\'ve cleared', () => {
  const { s, loc } = traced();
  const kind = FP.KIND_OF[loc.template] || 'Relay';
  const node = () => { const html = mapMarkup(s, loc.id, 'net'), i = html.indexOf(`data-select="${loc.id}"`), j = html.indexOf('class="mnode', i); return html.slice(i, j < 0 ? undefined : j); };
  assert.match(node(), new RegExp(`aria-label="${loc.name}, ${layoutName(loc)}"`));
  assert.match(node(), new RegExp(`class="sv-kind" title="${layoutName(loc)}: Server kind\\.\n${FP.KINDS[kind].text}"`), 'its kind\'s rule is the glyph\'s tooltip');
  assert.match(mapMarkup(s, loc.id, 'net', { pop: true }), new RegExp(`class="tag tag-kind"[^>]*title="${layoutName(loc)}: Server kind\\.\n[^"]*"><svg`), 'the card\'s tag: the same tooltip, and the glyph');
  assert.match(node(), /class="sv-ring"/, 'new: ringed');
  assert.doesNotMatch(node(), /class="sv-lit"/, 'nothing cleared yet');
  loc.state.taken[takeable(loc)[0]] = true; loc.runs = 1;
  assert.doesNotMatch(node(), /class="sv-ring"/, 'been in: no ring');
  assert.match(node(), /class="sv-lit" x="-8" y="11" width="[1-9][\d.]*"/, 'the bar fills');
  // The ground, the Chart: a crosshair pattern in the map's own units, under everything, so it pans and zooms with it.
  assert.match(mapMarkup(s, loc.id, 'net'), /<svg class="map-svg[^>]*><defs><pattern id="mchart" width="\d+" height="\d+" patternUnits="userSpaceOnUse">.*<\/defs><rect class="mchart"[^>]*fill="url\(#mchart\)"\/>/s);
});

// The visit (visit.mjs): a disconnect and a jack out both keep what it paid; a disconnect loses the Warm cache.
const visitWins = (s) => {
  const R = s.rooms;
  const first = FP.roomList(s).find((r) => FP.isUp(s, r) && r.kind === 'process');
  enterRoom(s, first.id); play(s, 'engage'); win(s);
  R.visit.keys.push(R.graph.vaults[0]); enterRoom(s, R.graph.vaults[0]); play(s, 'open');
  return first;
};

test('a disconnect keeps the visit: XP, rooms, contract steps and the pack banked; the Warm cache is lost and Integrity comes home at 1', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  const credits = s.server.credits, job = { id: 'phase6', type: 'kill', got: 0, need: 3 };
  (s.mail.jobs ||= []).push(job);
  const first = visitWins(s);
  job.got = 2; // a contract step on the visit
  s.rooms.visit.held = 77; // XP the Warm cache held for the jack out
  const files = s.run.pack.length, warm = s.rooms.visit.warm, xp = JSON.stringify(s.hackers);
  assert.ok(files > 0 && warm > 0, 'files in the pack, the Warm cache up');
  loseFight(s);
  assert.equal(s.run, null, 'disconnected');
  assert.equal(JSON.stringify(s.hackers), xp, 'XP kept');
  assert.ok(loc.floorplan.cleared[first.id], 'the room stays cleared');
  assert.ok(loc.floorplan.opened[loc.floorplan.graph.vaults[0]], 'the vault stays open');
  assert.equal(job.got, 2, 'the contract step stays');
  assert.ok(s.server.credits > credits || s.logs.some((e) => e.type === 'info' && e.gains?.length), 'the pack banked');
  assert.equal(s.server.integrity, 1, 'home at 1 Integrity');
  const e = s.logs.findLast((x) => x.type === 'disconnected');
  assert.equal(e.warm, warm, 'the card strikes the Warm cache through');
  assert.equal(e.held, 77, 'and the XP it held, lost');
  assert.equal(loc.deaths, 1, 'the reconnect wait still grows');
  loc.lockUntil = 0; loc.floorplan.reconnectAt = 0; s.server.integrity = s.server.max;
  play(s, 'connect ' + loc.id);
  assert.equal(s.rooms.visit.warm, 0, 'the next visit starts cold');
  // A save from before carries a snap on its run: it goes on load.
  s.run.snap = { at: 1 };
  assert.ok(!('snap' in restore(JSON.parse(JSON.stringify({ ...s, version: SAVE_VERSION - 1 }))).run), 'a v66 save loads, the snap dropped');
});

test('jack out keeps the visit: XP, rooms and the pack banked', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  const cleared = Object.keys(loc.floorplan.cleared).length;
  visitWins(s);
  const xp = JSON.stringify(s.hackers), files = s.run.pack.length;
  play(s, 'jack out');
  assert.equal(s.run, null);
  assert.equal(JSON.stringify(s.hackers), xp, 'XP kept');
  assert.ok(Object.keys(loc.floorplan.cleared).length > cleared, 'rooms kept');
  assert.ok(loc.floorplan.opened[loc.floorplan.graph.vaults[0]], 'the vault stays open');
  assert.ok(files > 0 && s.logs.some((e) => e.type === 'jacked-out' && e.gains.length), 'the pack banked');
});

test('respawns run at real speed: a process room 15 minutes, a guard post 20, an elite 45 while you explore; 2, 3, 5 and the Core 10 once it is Mapped or yours; a rogue room 3 to 5', () => {
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  const kinds = Object.fromEntries(FP.roomList(s).filter((r) => FP.FIGHTS.includes(r.kind)).map((r) => [r.kind, FP.respawnMs(s, r)]));
  assert.equal(kinds.process, 15 * 60000);
  assert.equal(kinds.guard, 20 * 60000);
  if (kinds.elite) assert.equal(kinds.elite, 45 * 60000);
  // Held: the farm timers.
  loc.takenOver = true;
  const held = Object.fromEntries(FP.roomList(s).filter((r) => FP.FIGHTS.includes(r.kind)).map((r) => [r.kind, FP.respawnMs(s, r)]));
  assert.equal(held.process, 2 * 60000);
  assert.equal(held.guard, 3 * 60000);
  if (held.elite) assert.equal(held.elite, 5 * 60000);
  if (held.core) assert.equal(held.core, 10 * 60000);
  loc.takenOver = false;
  play(s, 'jack out');
  // A rogue server: a fight room for every folder (and its quiet rooms: exfil.test.mjs); a cleared one back on its own timer.
  for (let i = 0; i < 40 && !s.locations.some((l) => l.rogue && !l.farm); i++) { (s.net ||= {}).rogueDry = ROGUE.pity; command(s, 'developer location worm'); }
  const rogue = s.locations.find((l) => l.rogue && !l.farm);
  rogue.lockUntil = 0;
  play(s, 'connect ' + rogue.id);
  const fights = FP.roomList(s).filter((r) => r.wild);
  assert.deepEqual(fights.map((r) => r.path0).sort(), [...rogueRooms(rogue)].sort(), 'every folder a fight room');
  assert.ok(fights.every((r) => r.kind === 'process'));
  const g = s.rooms.graph, quiet = (x) => !g.rooms[x].wild, way = (r) => FP.pathTo(g, s.rooms.at, r.id, quiet);
  const r0 = fights.find(way);
  for (const id of way(r0).slice(1)) FP.go(s, id); // through the quiet rooms, to the first fight
  play(s, 'attack'); win(s);
  const sp = rogue.spawns[r0.path0];
  assert.equal(sp.alive, false);
  const back = FP.backAt(s, r0) - clock;
  assert.ok(back >= ROGUE.respawnMs[0] && back <= ROGUE.respawnMs[1], '3 to 5 minutes');
  play(s, 'jack out');
  clock += ROGUE.respawnMs[1] + 1000;
  rogueSpawns(s, rogue, clock);
  assert.equal(rogue.spawns[r0.path0].alive, true, 'back');
});

test('root: respawned rooms cleared on a held server climb its pips (2.8); Root 4 is one more socket room', () => {
  assert.deepEqual(ROOT.need, [0, 0, 5, 15, 30, 50]);
  assert.match(ROOT_PERKS[4], /one more socket room/);
});

test('contracts point at rooms: clear N new rooms on a server, map a server; the storyline\'s named target never sits in the sealed Core', async () => {
  const { contractRooms, contractMapped } = await import('./dist/mail.mjs');
  const { s, loc } = traced();
  s.mail = { list: [], offers: [], jobs: [{ id: 1, type: 'rooms', loc: loc.id, count: 2, got: 0, reward: { credits: 10 } }, { id: 2, type: 'map', loc: loc.id, got: 0, reward: { credits: 10 } }], next: 3, boardOpen: true };
  play(s, 'connect ' + loc.id);
  const c = openContracts(s);
  assert.equal(c.length, 2);
  for (const r of FP.roomList(s).filter((x) => FP.isUp(s, x) && x.kind === 'process').slice(0, 2)) { enterRoom(s, r.id); play(s, 'engage'); win(s); }
  assert.ok(ready(s, c.find((j) => j.type === 'rooms')), 'two new rooms cleared');
  assert.ok(!ready(s, c.find((j) => j.type === 'map')));
  contractMapped(s, loc);
  assert.ok(ready(s, c.find((j) => j.type === 'map')));
  assert.equal(typeof contractRooms, 'function');
});

test('Warm cache: each room won on a visit adds +10% XP and +5 Scavenge to what comes after, up to 10; every connect starts cold; the strip shows its ladder and the Pack', async () => {
  const { WARM, warmOf } = await import('./dist/visit.mjs'), { gainXp, hackerOf, scavengeOf } = await import('./dist/combat.mjs');
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  assert.equal(warmOf(s), 0, 'cold at connect');
  const sc0 = scavengeOf(s), xp0 = hackerOf(s).xp;
  gainXp(s, 100, 'test'); const cold = hackerOf(s).xp - xp0;
  const first = FP.roomList(s).find((r) => FP.isUp(s, r) && r.kind === 'process');
  enterRoom(s, first.id); play(s, 'engage'); win(s);
  assert.equal(warmOf(s), 1, 'a room won: one stack');
  assert.equal(scavengeOf(s), sc0 + WARM.scavenge, '+5 Scavenge');
  const xp1 = hackerOf(s).xp, held0 = s.rooms.visit.held || 0; gainXp(s, 100, 'test');
  assert.equal(hackerOf(s).xp - xp1, cold, 'the base XP now');
  assert.equal(s.rooms.visit.held - held0, Math.round(cold * 1.1) - cold, '+10% held for the jack out');
  s.rooms.visit.warm = 14;
  assert.equal(warmOf(s), WARM.max, 'up to 10');
  s.rooms.visit.warm = 6;
  s.run.pack.length = 0;
  s.run.pack.push({ path: 'a', kind: 'credits', amount: 30 }, { path: 'b', kind: 'credits', amount: 22 }, { path: 'c', kind: 'code', material: 'worm', amount: 6 });
  const html = roomsMarkup(s);
  assert.match(html, /<span class="lbl">Warm<\/span>/);
  assert.equal((html.match(/<i class="on"/g) || []).length, 6, 'six bars of ten lit');
  assert.match(html, /\+<span class="w-pn">60<\/span>%<\/b>/); assert.match(html, /\+<span class="w-sn">30<\/span><\/b>/); // in spans the Spark counts up (app.js warmSpark)
  assert.match(html, /6 rooms: \+60% XP, \+30 Scavenge\./, 'the tooltip\'s answer');
  assert.doesNotMatch(html, /class="pbar"/, 'Rooms: no bar');
  const btnB = html.match(/data-fp-pack[^>]*>(?:<svg[\s\S]*?<\/svg>)<b>(\d+)<\/b>/);
  assert.equal(Number(btnB?.[1]), 2, 'the Pack: credits summed into one row, the code into another');
  const held = s.rooms.visit.held, xpOut = hackerOf(s).xp, lvOut = hackerOf(s).level;
  assert.ok(held > 0);
  assert.match(html, /XP held\./); assert.match(html, new RegExp(`class="w-hn">${held}</span><small class="w-unit">XP</small>`), 'the held number reads as XP (the picked *Spark*)');
  const cr0 = s.server.credits, gear = scavengeOf(s) - WARM.scavenge * 6;
  play(s, 'jack out');
  assert.ok(hackerOf(s).level > lvOut || hackerOf(s).xp === xpOut + held, 'the jack out pays what it held');
  assert.equal(s.server.credits - cr0, Math.round(52 * (1 + (gear + 30) / 100)), 'the Warm cache\'s +30 Scavenge reaches the credits banked');
  loc.lockUntil = 0; loc.floorplan.reconnectAt = 0; s.server.integrity = s.server.max;
  play(s, 'connect ' + loc.id);
  assert.equal(warmOf(s), 0, 'a new visit starts cold');
});

test('the room page on the network: the strip names the server, its rule and level; no boss-rule switch; nothing undefined', () => {
  const s = fresh();
  play(s, 'connect sprawl');
  const html = roomsMarkup(s);
  assert.match(html, /SPRAWL-00/);
  assert.match(html, /Strays · lv 1–5/);
  assert.doesNotMatch(html, /Boss<\/span>/, 'the boss rule is a developer switch on the network');
  assert.doesNotMatch(html, /undefined|NaN/);
  const { s: t, loc } = traced();
  play(t, 'connect ' + loc.id);
  assert.doesNotMatch(roomsMarkup(t), /undefined|NaN/);
  // The map card reads its rooms without connecting.
  play(t, 'jack out');
  const sum = summaryOf(t, loc);
  assert.equal(sum.total, Object.values(loc.floorplan.graph.rooms).filter(FP.counted).length); // caches and puzzle rooms never count
  assert.ok(sum.total < Object.keys(loc.floorplan.graph.rooms).length);
  assert.match(mapMarkup(t, loc.id, 'net'), /Rooms<\/span><strong>\d+\/\d+/);
});

test('developer bossrule a|b|c switches the rule for every boss fight on the network', () => {
  const s = fresh();
  play(s, 'developer bossrule b');
  assert.equal(s.bossRule, 'b');
  s.hackers[s.loadout.archetype].level = 3;
  play(s, 'connect sprawl'); for (const f of ['/net', '/net/hub', '/net/gate']) s.zone.spawns[f] = { alive: false, respawnAt: clock + 1e9 };
  for (const id of Object.keys(s.rooms.graph.rooms)) s.rooms.seen[id] ||= 'kind';
  play(s, 'cd net/relay'); play(s, 'attack');
  assert.equal(s.encounter.bossRule, 'b');
});

test('an old save (v38) moves to rooms in place: every server it found becomes rooms, a held one keeps its vault, its Resident beaten, its Root; a run in flight banks', () => {
  const { s, loc } = traced();
  command(s, 'developer location worm');
  const held = s.locations[0], other = s.locations[1];
  held.takenOver = true; held.root = { level: 2, cleared: 1, n: 3, nextAt: clock + 1000, proc: null };
  // A run in flight on the old file system, with a file in its pack.
  LEGACY.files = true;
  try { other.lockUntil = 0; play(s, 'connect ' + other.id); } finally { LEGACY.files = false; }
  assert.ok(s.run && !s.run.rooms);
  s.run.pack.push({ path: '/x', name: 'cache.dat', kind: 'credits', amount: 25 });
  const raw = JSON.parse(JSON.stringify(s));
  raw.version = 38;
  for (const l of [raw.zone, ...raw.locations].filter(Boolean)) delete l.floorplan;
  const credits = raw.server.credits;
  const t = restore(raw);
  assert.equal(t.version, SAVE_VERSION);
  assert.equal(t.run, null, 'the run in flight jacked out');
  assert.ok(t.server.credits >= credits + 25, 'and its pack banked');
  for (const l of t.locations) assert.ok(l.floorplan?.graph, `${l.name} is rooms`);
  assert.ok(t.zone.floorplan, 'SPRAWL-00 too');
  const h = t.locations.find((l) => l.id === held.id), R = h.floorplan;
  assert.ok(h.takenOver, 'still yours');
  assert.ok(R.opened[R.graph.vaults[0]] && R.cleared[R.graph.core], 'its vault open, its Resident beaten');
  assert.equal(h.root.level, 2, 'its Root kept');
  assert.equal(h.root.cleared, ROOT.need[2], 'counting from where Root 2 begins');
  assert.ok(Object.values(R.graph.rooms).some((x) => x.kind === 'stash'), 'Root 2: its stash room');
  // Saved and loaded again: the rooms keep, s.rooms isn't saved twice.
  play(t, 'connect ' + h.id);
  const json = JSON.stringify(t);
  assert.ok(!('rooms' in JSON.parse(json)));
  const u = restore(JSON.parse(json));
  assert.ok(u.run?.rooms && u.rooms === u.locations.find((l) => l.id === h.id).floorplan, 'mid-run, on the same rooms');
  assert.equal(Object.keys(u.rooms.cleared).length, Object.keys(R.cleared).length);
});

test('a save whose wild rooms were named by their folders (/var/log) loads with them named for what they are', () => {
  const s = fresh();
  play(s, 'connect sprawl');
  for (const r of Object.values(s.zone.floorplan.graph.rooms)) if (r.path0 !== '/') { r.label = r.path0; }
  FP.nameRooms(s.zone.floorplan.graph);
  s.run.cwd = '/net';
  const t = restore(JSON.parse(JSON.stringify(s)));
  const names = Object.values(t.zone.floorplan.graph.rooms).map((r) => r.path);
  assert.ok(names.every((n) => !n.startsWith('/')), names.join(' '));
  assert.ok(names.includes('Core') && names.includes('Process 1'));
  assert.equal(t.run.cwd, 'Entry', 'where you stand, by its name');
});

// Coming home. You leave with the Integrity you have (a disconnect: what you had at connect); it rests back at home, or
// you top it up, and you go back in with whatever you have then: never with a fight's from an earlier visit. A disconnect adds
// CONFIG.deathWait.each to that server's wait, up to its cap, and a clean jack out (or the server's reboot) clears the
// count.
const loseFight = (s) => {
  const next = FP.roomList(s).find((r) => FP.isUp(s, r) && r.kind === 'process');
  enterRoom(s, next.id); play(s, 'engage');
  s.run.integrity = 1;
  for (const p of s.encounter.virus.parts) if (p.attack) p.attack.due = s.encounter.cycle;
  for (let i = 0; i < 5 && active(s); i++) { command(s, 'hold'); resolveCycle(s); }
};
test('a disconnect banks the pack without the Warm cache\'s Scavenge, as the No carrier card strikes it through', async () => {
  const { WARM } = await import('./dist/visit.mjs'), { scavengeOf } = await import('./dist/combat.mjs'), { warmLostMarkup } = await import('./dist/recap.mjs');
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  s.rooms.visit.warm = 6;
  const gear = scavengeOf(s) - WARM.scavenge * 6;
  s.run.pack.length = 0;
  s.run.pack.push({ path: 'a', kind: 'credits', amount: 200 });
  const cr0 = s.server.credits;
  loseFight(s);
  assert.equal(s.run, null, 'disconnected');
  assert.equal(s.server.credits - cr0, Math.round(200 * (1 + gear / 100)), 'no Warm Scavenge on the bank');
  assert.match(warmLostMarkup(s.logs.findLast((x) => x.type === 'disconnected')), /<s>[^]*\+30<\/s>/, 'the card strikes +30 Scavenge through');
});
test('jack out: your Integrity carries home and rests back (or you top it up); the server takes you back 30 s later', async () => {
  const { maxSignal, idleRegen, topUpPrice } = await import('./dist/combat.mjs'), { signalNow } = await import('./dist/run.mjs'), { relockLeft } = await import('./dist/rogue.mjs');
  const { s, loc } = traced();
  const max = maxSignal(s), half = Math.floor(max / 2);
  play(s, 'connect ' + loc.id);
  s.run.integrity = half;
  play(s, 'jack out');
  assert.equal(s.run, null);
  assert.equal(signalNow(s), half, 'it carries: what you left with');
  assert.equal(relockLeft(loc), CONFIG.relockMs / 1000, 'the plain 30-second wait');
  idleRegen(s, 60000);
  assert.equal(signalNow(s), half + Math.floor(max * CONFIG.signalRest), 'it rests back, 20% of max a minute');
  clock += CONFIG.relockMs;
  play(s, 'connect ' + loc.id);
  assert.equal(s.run.integrity, half + Math.floor(max * CONFIG.signalRest), 'and you go back in with that');
  // Or top it up to full for credits.
  s.run.integrity = 10;
  play(s, 'jack out');
  s.server.credits = 1000;
  play(s, 'top up');
  assert.equal(signalNow(s), max, 'topped up to full');
  assert.ok(s.server.credits < 1000 && 1000 - s.server.credits <= topUpPrice(s));
});
test('disconnected by a lost fight: home at 1 Integrity, that server waits 45 s, and a top-up sends you back in at full', async () => {
  const { maxSignal } = await import('./dist/combat.mjs'), { signalNow } = await import('./dist/run.mjs'), { relockLeft } = await import('./dist/rogue.mjs');
  const { s, loc } = traced();
  s.server.integrity = Math.round(s.server.max * 0.6);
  play(s, 'connect ' + loc.id);
  loseFight(s);
  assert.equal(s.run, null, 'disconnected');
  assert.equal(signalNow(s), 1, 'home at 1');
  assert.equal(relockLeft(loc), 45, '30 s and 15 s for the disconnect');
  assert.equal(loc.deaths, 1);
  assert.equal(s.logs.findLast((e) => e.type === 'disconnected').relockMs, 45000, 'the loss card counts the same wait');
  s.server.credits = 10000;
  play(s, 'restore');
  assert.equal(signalNow(s), maxSignal(s), 'topped up');
  clock += 44000;
  play(s, 'connect ' + loc.id);
  assert.equal(s.run, null, 'still waiting');
  clock += 1000;
  play(s, 'connect ' + loc.id);
  assert.equal(s.run.integrity, maxSignal(s), 'back in at full');
});
test('you go back in with the Integrity you topped up to, never the Integrity you started the fight you died in with', async () => {
  // Main kept that fight's starting Integrity on the server (its heal cap, R.fightFrom), and the next visit's first step
  // clamped you to it: die in a fight you started at 56, top up to 100, reconnect, and you were at 56.
  const { maxSignal } = await import('./dist/combat.mjs');
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  s.run.integrity = 56;
  loseFight(s);
  assert.ok(loc.floorplan.fightFrom == null, 'the fight is over, and so is its cap');
  s.server.credits = 10000;
  play(s, 'top up');
  clock += 5 * 60000;
  play(s, 'connect ' + loc.id);
  assert.equal(s.run.integrity, maxSignal(s));
  assert.equal(FP.signalNow(s), maxSignal(s), 'the strip shows it');
  play(s, 'wait');
  assert.equal(s.run.integrity, maxSignal(s), 'and the first move keeps it');
  // The same after a jack out mid-fight (the emergency escape).
  const next = FP.roomList(s).find((r) => FP.isUp(s, r) && r.kind === 'process');
  enterRoom(s, next.id); play(s, 'engage');
  s.run.integrity = 40;
  for (const p of s.encounter.virus.parts) if (p.attack) p.attack.due = 999;
  command(s, 'jack out'); for (let i = 0; i < 3 && s.run; i++) resolveCycle(s); FP.settle(s); // it takes 2 cycles
  assert.equal(s.run, null);
  play(s, 'top up');
  clock += 5 * 60000;
  play(s, 'connect ' + loc.id);
  play(s, 'wait');
  assert.equal(s.run.integrity, maxSignal(s));
});
test('each disconnect on a run adds 15 s, up to 2 minutes; a clean jack out clears the count; other servers keep 30 s', async () => {
  const { disconnect } = await import('./dist/combat.mjs'), { relockLeft } = await import('./dist/rogue.mjs');
  const { s, loc } = traced();
  const die = () => { clock += 5 * 60000; s.server.integrity = s.server.max; play(s, 'connect ' + loc.id); assert.ok(s.run, 'connected'); s.run.integrity = 0; disconnect(s, 'Integrity lost'); return relockLeft(loc); };
  assert.equal(die(), 45, 'the first: 45 s');
  assert.equal(die(), 60, 'the second: 60 s');
  assert.equal(die(), 75);
  for (let i = 0; i < 6; i++) die();
  assert.equal(die(), CONFIG.deathWait.cap / 1000, 'capped at 2 minutes');
  // Another server isn't touched.
  s.server.integrity = s.server.max; play(s, 'connect sprawl'); play(s, 'jack out');
  assert.equal(relockLeft(s.zone), 30, 'SPRAWL-00 waits the plain 30 s');
  assert.ok(relockLeft(loc) > 30, 'the other keeps its own');
  // A clean jack out clears it.
  clock += 5 * 60000; s.server.integrity = s.server.max;
  play(s, 'connect ' + loc.id); play(s, 'jack out');
  assert.equal(relockLeft(loc), 30);
  assert.equal(loc.deaths, undefined);
  assert.equal(die(), 45, 'counting from one again');
});

test('a server mapped: the finish card lists its credits, its XP and the item two levels up', async () => {
  const { finishOf } = await import('./dist/finish.mjs'), { finishMarkup } = await import('./dist/view.mjs');
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  play(s, 'jack out');
  const R = loc.floorplan;
  for (const r of Object.values(R.graph.rooms).filter(FP.counted)) R.cleared[r.id] = 1;
  loc.lockUntil = 0; R.reconnectAt = 0; s.server.integrity = s.server.max;
  play(s, 'connect ' + loc.id);
  assert.ok(R.mapped, 'mapped');
  const pays = Object.fromEntries(finishOf(s).pays.map(([g, n]) => [g, n]));
  assert.ok(pays.credits > 0 && pays.xp > 0 && pays.item === 1, JSON.stringify(finishOf(s).pays));
  const it = finishOf(s).pays.find(([g]) => g === 'item')[2];
  assert.ok(finishMarkup(s).includes(`title="${it}"`), 'the item named in its tooltip');
});

test('the fight\'s Jack out key says it keeps the Warm cache, its held XP as an icon', async () => {
  const { fleeKey } = await import('./dist/view.mjs');
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  const first = FP.roomList(s).find((r) => FP.isUp(s, r) && r.kind === 'process');
  enterRoom(s, first.id); play(s, 'engage');
  s.rooms.visit.held = 40;
  const key = fleeKey(s);
  assert.match(key, /You keep your pack and the Warm cache, with its held XP and its Scavenge on banked credits\./);
  assert.match(key, /<template class="tt-more"><span class="rw" title="Warm cache XP held">[^]*<b>40<\/b>/);
});

test('an invader at HOME drains the run: a quiet HOME mark on the run\'s strip, its rule in the tooltip', async () => {
  const { tickNetwork } = await import('./dist/invasion.mjs');
  const { s, loc } = traced();
  play(s, 'connect ' + loc.id);
  assert.doesNotMatch(roomsMarkup(s), /fp-drain/, 'no invader, no mark');
  play(s, 'developer invade raider');
  if (s.invasion.state === 'travel') { s.invasion.left = 0; tickNetwork(s, clock); }
  assert.notEqual(s.invasion.state, 'travel', 'at HOME');
  const html = roomsMarkup(s);
  assert.match(html, /class="fp-stat fp-drain" title="[^"]*: Invader at HOME\.\nWhile it sits at HOME it chips this run(?:'|&#39;|&#x27;)s Integrity, 1% of your max a minute, never below 1\.[^"]*\n▸ It leaves in [^"]+\."/);
  const i0 = s.run.integrity;
  tickNetwork(s, clock);
  for (let i = 0; i < 60; i++) { clock += 5000; tickNetwork(s, clock); } // online ticks: five minutes
  assert.ok(s.run.integrity < i0, `the run's bar drains (${i0} → ${s.run.integrity})`);
});
