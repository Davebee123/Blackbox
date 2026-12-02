// The demo build (docs/demo-plan.md Phase 1; demo.mjs): the cap at level 14, floor 2's exit to the full game, nothing
// dealt below floor 2, its own save; the save's export and import (backup.mjs); opt-in telemetry (telemetry.mjs) and
// the Worker's numbers (tools/telemetry/stats.js); the build with --demo. With DEMO null the game is the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fresh, command, hackerOf, gainXp, addLocation, SAVE_VERSION, disconnect } from './dist/combat.mjs';
import { markOnce } from './dist/timeline.mjs';
import { LOADOUT, FLOORS, floorFor, dealFloor, lastFloor } from './dist/data.mjs';
import { DEMO_BUILD, LINKS, setDemo, version, endReady } from './dist/demo.mjs';
import { graphOf, canDescend, floorsOf } from './dist/floors.mjs';
import { mapMarkup, systemMarkup } from './dist/view.mjs';
import { levelGains } from './dist/progression.mjs';
import { gainItem } from './dist/levelup-view.mjs';
import { tradeOf } from './dist/runners.mjs';
import { pageSave, SAVE_KEY, DEMO_KEY } from './dist/bench-key.mjs';
import * as BU from './dist/backup.mjs';
import * as TM from './dist/telemetry.mjs';
import { endStats, endMarkup } from './dist/demo-view.mjs';
import { levelUpGains, selectEncounter, resolveCycle } from './dist/combat.mjs';
import { skillsTabMarkup } from './dist/skills-view.mjs';
import { stats } from './tools/telemetry/stats.js';

const mk = (level = 1) => { const s = fresh(); s.tutorialCompleted = true; s.netSeed = 977; s.profile = { handle: 'Tester.1', pwLen: 6, since: 1 }; hackerOf(s).level = level; return s; };
const adj = (g, id) => g.links.filter((l) => l.includes(id)).map((l) => (l[0] === id ? l[1] : l[0]));
const demo = (fn) => { setDemo(DEMO_BUILD); try { return fn(); } finally { setDemo(null); } };
const down = (s) => { const g = graphOf(s, 1), host = adj(g, g.exits[0])[0]; addLocation(s, g.nodes[host].family, 1, null, host); command(s, 'descend'); };

test('without the demo the game is the game: level 50, eight floors, the real save', () => {
  assert.equal(LOADOUT.maxLevel, 50);
  assert.equal(lastFloor(), FLOORS.length);
  assert.equal(dealFloor(20), floorFor(20));
  assert.equal(version(), 'dev');
  assert.deepEqual(pageSave('?bench=x'), { key: 'blackbox-bench-x', bench: 'x' });
  assert.equal(pageSave('').key, SAVE_KEY);
  assert.doesNotMatch(systemMarkup(mk()), /Share play data/, 'no telemetry outside the demo');
});

test('the cap: XP stops at 14, the bar full; level 13 names the full game in place of floor 3', () => demo(() => {
  const s = mk(13);
  assert.equal(LOADOUT.maxLevel, 14);
  command(s, 'developer level 20');
  assert.equal(hackerOf(s).level, 14, 'no level past the demo');
  gainXp(s, 10_000);
  assert.equal(hackerOf(s).level, 14);
  assert.equal(hackerOf(s).xp, 0, 'no XP banks at the cap');
  const g = levelGains('breaker', 13);
  assert.ok(g.includes('The full game (floor 3)'), g.join(', '));
  assert.equal(gainItem('The full game (floor 3)', { arch: 'breaker', level: 13 }).label, 'The full game');
}));

test("floor 2's exit: its card says The full game, and descend stays shut", () => demo(() => {
  const s = mk(13);
  down(s);
  assert.equal(floorsOf(s).reached, 2);
  const g = graphOf(s, 2), host = adj(g, g.exits[0]).find((id) => g.nodes[id].kind === 'server' || g.nodes[id].kind === 'lair');
  addLocation(s, g.nodes[host].family, 2, null, host);
  assert.equal(canDescend(s), false);
  assert.match(command(s, 'descend').map((e) => e.message).join(' '), /Floor 3 and below are in the full game/);
  assert.equal(floorsOf(s).reached, 2);
  const card = mapMarkup(s, g.exits[0], 'mine', { floor: 2 });
  assert.match(card, />The full game<\/button>/);
  assert.doesNotMatch(card, /data-command="descend"/);
}));

test('nothing is dealt below floor 2: your floor for content, a runner\'s trade', () => demo(() => {
  assert.equal(lastFloor(), 2);
  assert.equal(dealFloor(14), 2);
  assert.equal(dealFloor(5), 1);
  const r = { handle: 'nyx', need: 300, tradeAt: 7 };
  for (let k = 0; k < 2000; k += 37) assert.ok(tradeOf(r, k, 2).floor <= 2);
}));

test('its own save: blackbox-demo, whatever the address asks for', () => {
  assert.deepEqual(pageSave('?bench=x&playtest=fx', DEMO_BUILD), { key: DEMO_KEY, bench: null });
  assert.notEqual(DEMO_KEY, SAVE_KEY);
});

test('export → import round-trips a save; a newer save, or no save, is refused', () => {
  const s = mk(9);
  s.server.credits = 1234;
  assert.equal(BU.exportName(s, Date.UTC(2026, 10, 22)), 'blackbox-tester1-2026-11-22.json');
  const r = BU.readSave(BU.exportText(s));
  assert.ok(r.ok, r.why);
  assert.equal(r.save.server.credits, 1234);
  assert.equal(hackerOf(r.save).level, 9);
  assert.deepEqual(r.who, { handle: 'Tester.1', level: 9, cls: 'Breaker' });
  const newer = BU.readSave(JSON.stringify({ ...s, version: SAVE_VERSION + 1 }));
  assert.equal(newer.ok, false);
  assert.match(newer.why, /newer build/);
  assert.equal(BU.readSave('not json').ok, false);
  assert.equal(BU.readSave('{"a":1}').ok, false);
});

test('the feedback report: build, device, level, floor, the last 100 log lines and the save', () => {
  const s = mk(4);
  for (let i = 0; i < 150; i++) s.logs.push({ type: 'info', message: `line ${i}` });
  const r = BU.reportOf(s, { browser: 'UA', screen: '390×844' });
  assert.equal(r.version, 'dev');
  assert.equal(r.level, 4);
  assert.equal(r.floor, 1);
  assert.equal(r.log.length, 100);
  assert.equal(r.log.at(-1), 'info: line 149');
  assert.equal(r.state, s);
  assert.equal(demo(() => BU.reportOf(s).version), 'demo 0.1');
});

test('the report\'s timeline: minutes of play to each level, boss, floor, step, the end and every disconnect', () => {
  const s = mk(1), at = (min) => { (s.pace ||= { kills: 0, ms: 0 }).ms = min * 60000; };
  at(3);
  const L = hackerOf(s).level; gainXp(s, 100000, 'test');
  const up = hackerOf(s).level;
  at(20); markOnce(s, 'boss', 'relayking'); markOnce(s, 'step', '1.0');
  at(25); markOnce(s, 'boss', 'relayking'); // a second kill moves nothing
  at(31); down(s);
  at(40.5); s.run = { loc: s.zone?.id || 'zone', integrity: 0 }; disconnect(s, 'test');
  at(50); markOnce(s, 'end');
  const t = BU.reportOf(s, { now: Date.now() }).timeline;
  assert.equal(t.played, 50);
  assert.equal(t.cls, 'Breaker');
  assert.equal(typeof t.sub, 'string');
  assert.deepEqual(t.levels, Array.from({ length: up - L }, (_, i) => [L + i + 1, 3]));
  assert.deepEqual(t.bosses, [['relayking', 20]]);
  assert.deepEqual(t.steps, [['1.0', 20]]);
  assert.deepEqual(t.floors, [[2, 31]]);
  assert.equal(t.end, 50);
  assert.equal(t.disconnects.count, 1);
  assert.equal(t.disconnects.list[0].min, 40.5);
  assert.equal(t.last.type, 'disconnected');
  assert.equal(t.last.min, 40.5);
  assert.equal(BU.reportOf(fresh()).timeline.levels.length, 0, 'a new save starts empty');
});

test('telemetry: off until yes, a random id never the handle, only in the demo', () => {
  const s = mk(3);
  assert.equal(TM.askable(s), false, 'never asked outside the demo');
  demo(() => assert.equal(TM.askable(s), false, 'never asked with no Worker to send to'));
  const was = LINKS.telemetry;
  LINKS.telemetry = 'https://telemetry.test';
  demo(() => {
    assert.equal(TM.askable(s), true);
    assert.equal(TM.track(s, 'start'), null, 'nothing before yes');
    TM.observe(s, [{ type: 'level-up', level: 4 }]);
    assert.equal(TM.drain(s), null);
    TM.setTelemetry(s, true);
    assert.equal(TM.askable(s), false);
    assert.match(s.telemetry.id, /^[0-9a-f]{16}$/);
    TM.observe(s, [{ type: 'level-up', level: 4 }, { type: 'disconnected', where: 'SPRAWL-00', by: 'Cryptjack' }]);
    TM.bossOver(s, { virus: { boss: 'relayking' }, cycle: 18 }, 'victory', 41.6);
    TM.bossOver(s, { virus: {}, cycle: 3 }, 'victory', 10);
    const b = TM.drain(s);
    assert.equal(b.v, 'demo 0.1');
    assert.deepEqual(b.events.map((e) => e.k), ['level', 'disconnect', 'boss']);
    assert.deepEqual({ ...b.events[2], t: 0 }, { k: 'boss', t: 0, p: 0, L: 3, boss: 'relayking', won: true, cycles: 18, hp: 42 });
    assert.ok(!JSON.stringify(b).includes('Tester'), 'no handle');
    TM.setTelemetry(s, false);
    TM.track(s, 'start');
    assert.equal(TM.drain(s), null);
  });
  LINKS.telemetry = was;
});

test("the Worker's numbers: median play, hours to 5/10/14, where players stop, bosses", () => {
  const h = 3600000, ev = (id, k, p, L, x = {}) => ({ id, k, t: p, p, L, ...x });
  const s = stats([
    ev('a', 'level', 1 * h, 5), ev('a', 'level', 3 * h, 10), ev('a', 'boss', 3.1 * h, 10, { boss: 'pagenine', won: false, cycles: 20 }), ev('a', 'close', 4 * h, 10, { screen: 'map' }),
    ev('b', 'level', 2 * h, 5), ev('b', 'boss', 2.5 * h, 6, { boss: 'pagenine', won: true, cycles: 16, hp: 30 }), ev('b', 'done', 9 * h, 14), ev('b', 'close', 9 * h, 14, { screen: 'combat' }),
  ]);
  assert.equal(s.installs, 2);
  assert.equal(s.medianPlay, 6.5 * h);
  assert.equal(s.finished, 1);
  assert.equal(s.hoursTo[5], 1.5 * h);
  assert.equal(s.hoursTo[10], 6 * h);
  assert.deepEqual(s.stopAt, { 10: 1, 14: 1 });
  assert.deepEqual(s.bosses.pagenine, { won: 1, lost: 1, cycles: 18, hp: 30 });
  assert.deepEqual(s.lastScreen, { map: 1, combat: 1 });
});

test('the end card: time played, level, bosses down, uniques and journals found, wick\'s note, Feedback', () => {
  const s = mk(14);
  s.pace = { kills: 0, ms: 5 * 3600000 + 7 * 60000 };
  s.dex = { won: { relayking: 2, centrifuge: 1, nonsense: 1 } };
  assert.deepEqual(endStats(s), { ms: s.pace.ms, level: 14, bosses: 2, uniques: 0, journals: 0, of: 14 });
  const html = endMarkup(s);
  assert.match(html, /5:07/);
  assert.match(html, /<b>0\/14<\/b><small>journals<\/small>/);
  assert.match(html, /data-backup="feedback"/);
  assert.deepEqual([...html.matchAll(/<li title="[^"]+">.*?<span>([^<]+)<\/span><\/li>/g)].map((m) => m[1]), ['Floors 3–8', 'Levels to 50', 'Implants from level 15', 'Subclass skills to 38'], 'what the full game holds, spelled out');
  assert.match(html, /Your save carries over\./);
  assert.match(html, /<a class="btn primary" href="[^"]*itch[^"]*"[^>]*>Follow on itch\.io<\/a>/, 'Follow on itch.io leads');
  assert.ok(html.indexOf('de-stats') < html.indexOf('de-ahead') && html.indexOf('de-ahead') < html.indexOf('class="row"'), 'title, stats, the full game, the buttons');
  assert.doesNotMatch(html, /de-loot/, 'no CENTRIFUGE drop: no loot row');
  assert.doesNotMatch(html, /de-thread/, "moth's entry not found: no thread");
  s.journals = { 'moth-2088-03-12': 1, 'margit-2049-06-22': 1 };
  assert.equal(endStats(s).journals, 1, 'only floors 1 and 2 count');
  assert.match(endMarkup(s), /class="de-thread" title="moth, [^"]+: Journal entry, C\+27\.">◌ A white sticky note on wick&#39;s monitor\. A Bedrock trade id\.</);
});

test("the end card shows CENTRIFUGE's drop as found items, headed for the full game", async () => {
  const { selectEncounter, finish, stashItem } = await import('./dist/combat.mjs');
  const s = mk(14);
  selectEncounter(s, 'random', 7, { level: 14, boss: 'centrifuge' }); command(s, 'engage'); finish(s, 'victory');
  assert.equal(s.lastBossDrop.boss, 'centrifuge');
  assert.ok(s.lastBossDrop.ids.length >= 1, 'its sure item at least');
  const html = endMarkup(s);
  for (const id of s.lastBossDrop.ids) assert.match(html, new RegExp(`data-ptip="${id}"[^]*?${stashItem(s, id).name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  assert.match(html, /full game/);
  s.lastBossDrop.boss = 'pagenine';
  assert.doesNotMatch(endMarkup(s), /de-loot/, 'another boss: not on the card');
});

const esbuild = existsSync('node_modules/esbuild');
test('the demo build: DEMO in the bundle, the developer pages left out', { skip: !esbuild && 'esbuild not installed (npm ci)' }, async () => {
  const { buildGame } = await import('./scripts/build.mjs');
  const out = mkdtempSync(join(tmpdir(), 'bb-demo-'));
  try {
    const r = await buildGame(out, { demo: true });
    for (const m of ['dist/bench.mjs', 'dist/arena.mjs', 'dist/abilityfx-playtest.mjs', 'dist/editor.mjs']) assert.ok(!r.inputs.includes(m), `${m} left out`);
    assert.ok(r.inputs.includes('dist/demo.mjs'));
    const js = readFileSync(join(out, r.script), 'utf8');
    assert.match(js, /blackbox-demo/);
  } finally { rmSync(out, { recursive: true, force: true }); }
  const { build } = await import('esbuild'), { eager } = await import('./scripts/build.mjs');
  const one = async (demoOn) => { const b = await build({ entryPoints: ['dist/demo.mjs'], bundle: true, write: false, format: 'esm', plugins: [eager(demoOn)], logLevel: 'silent' }); return import(`data:text/javascript,${encodeURIComponent(b.outputFiles[0].text)}`); };
  assert.deepEqual((await one(true)).DEMO, DEMO_BUILD, 'the switch: DEMO set');
  assert.equal((await one(false)).DEMO, null, 'and null in the game');
});

test('the demo sets aside the goals it cannot pay: Goals and Nearly there leave them out, their rows say Full game', async () => {
  const { achById, inBuild } = await import('./dist/achievements.mjs');
  const { goalsOf, refreshGoals } = await import('./dist/goals.mjs');
  const { achievementsMarkup } = await import('./dist/achievements-view.mjs');
  const hubs = achById('x-hubs'), f3 = achById('x-floor-3'), f2 = achById('x-floor-2'), cap = achById('cl-breaker'), d10 = achById('d-ten');
  assert.ok([hubs, f3, f2, cap, d10].every((a) => inBuild(a)), 'the full game pays them all');
  demo(() => {
    assert.ok(!inBuild(hubs) && !inBuild(f3) && !inBuild(cap), 'NULL CHOIR\'s hub on floor 3, floor 3, level 50');
    assert.ok(inBuild(f2) && inBuild(d10));
    const s = mk(10); s.mail.boardOpen = true; // the hubs are open: Five Points stands at 1/5 (Halcyon's)
    refreshGoals(s);
    assert.ok(!goalsOf(s).some((g) => g.id === 'x-hubs'), 'Five Points stays off Goals');
    const html = achievementsMarkup(s, { cat: 'explore' });
    assert.match(html, /data-ach="x-hubs"[^>]*>(?:(?!<\/li>).)*Full game/s);
    assert.doesNotMatch(html, /data-ach="x-floor-2"[^>]*>(?:(?!<\/li>).)*Full game/s);
  });
});

test("the end card waits for the last delivery's gain card, its pick, the finish card and any transmission", () => demo(() => {
  const s = mk(14);
  assert.equal(endReady(s), false, 'not before the demo is done');
  s.demoDone = 1;
  s.arcs = { offers: [{ floor: 2, step: 'boss' }] };
  assert.equal(endReady(s), false, "Carrier's pick still waits");
  s.arcs.offers = [];
  assert.equal(endReady(s, { gain: true }), false, 'the delivery card is up');
  s.finish = { id: 'x' };
  assert.equal(endReady(s), false, 'the finish card is up');
  s.finish = null; s.scenes = { now: { id: 'centrifuge-2' }, queue: [], seen: [] };
  assert.equal(endReady(s), false, 'a transmission is up');
  s.scenes.now = null;
  assert.equal(endReady(s), true);
  setDemo(null);
  assert.equal(endReady(s), false, 'never in the game');
}));

test("at the cap nothing past it reads as reachable: no Next on 14's Firmware update, a Full game mark on later skills", () => {
  const s = mk(14); s.archetype = 'breaker';
  const outside = skillsTabMarkup(s, 'breaker');
  assert.ok(!outside.includes('cls-later'), 'the game marks nothing');
  assert.ok(levelUpGains('breaker', null, 14, 13).next, 'the game has a next level');
  demo(() => {
    assert.equal(levelUpGains('breaker', null, 14, 13).next, null);
    assert.match(skillsTabMarkup(s, 'breaker'), /cls-later[^>]*>Full game</);
  });
});

test("a save that won't load is copied aside before anything saves over it", () => {
  const m = new Map(), store = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
  const now = Date.UTC(2026, 11, 2);
  assert.equal(BU.keepBroken(store, DEMO_KEY, null, now), null, 'no save, nothing to keep');
  assert.equal(BU.keepBroken(store, DEMO_KEY, '{bad', now), 'blackbox-demo-broken-2026-12-02');
  assert.equal(m.get('blackbox-demo-broken-2026-12-02'), '{bad');
  assert.equal(BU.keepBroken(store, DEMO_KEY, '{bad', now), 'blackbox-demo-broken-2026-12-02', 'the same text twice: one copy');
  assert.equal(BU.keepBroken(store, DEMO_KEY, '{worse', now), 'blackbox-demo-broken-2026-12-02-2', 'another beside it, never over it');
  assert.equal(m.get('blackbox-demo-broken-2026-12-02'), '{bad');
  assert.equal(BU.keepBroken({ getItem: () => null, setItem: () => { throw new Error('blocked'); } }, DEMO_KEY, '{bad', now), null, 'a browser that refuses');
  assert.match(BU.saveWarnMarkup('blocked'), /This browser isn't keeping your save\. Export it, or allow site storage\./);
  assert.match(BU.saveWarnMarkup('broken'), /data-backup="broken"/);
});

test('at the cap a kill burns no Rested', () => demo(() => {
  const kill = (s) => { selectEncounter(s, 'cryptjack', 7, { level: 14, mutation: null }); command(s, 'engage'); s.encounter.hardened = 0; for (const p of s.encounter.virus.parts) Object.assign(p, { armor: 0, integrity: 1 }); const ev = []; for (const p of s.encounter.virus.parts) if (s.encounter.phase === 'active') { command(s, 'spike ' + p.id); ev.push(...resolveCycle(s)); } return ev; };
  const low = mk(13); low.rested = 500;
  assert.ok(kill(low).some((e) => e.type === 'rested') && low.rested < 500, 'under the cap it doubles the kill');
  const top = mk(14); top.rested = 500;
  assert.ok(!kill(top).some((e) => e.type === 'rested'));
  assert.equal(top.rested, 500, 'kept for the full game');
}));

test("the map's floor list marks what lies past floor 2 as the full game", () => {
  const s = mk(14), lift = (h) => /<nav class="floor-lift"[\s\S]*?<\/nav>/.exec(h)[0];
  assert.doesNotMatch(lift(mapMarkup(s)), / later|Full game/, 'the game marks nothing');
  demo(() => {
    const l = lift(mapMarkup(s));
    assert.match(l, /fl-btn dark later[^>]*aria-label="Floor 3"><b class="fl-n">3<\/b><span class="fl-name">Full game</);
    assert.equal((l.match(/ later/g) || []).length, 6, 'floors 3 to 8');
    assert.equal((l.match(/Full game/g) || []).length, 1, 'marked once');
  });
});

test('Settings opens on the Save strip: Export, Import and Feedback first on the page, Reset at its end', () => {
  const html = systemMarkup(mk()), grid = html.slice(html.indexOf('settings-page'));
  assert.match(grid, /^settings-page">\s*<section class="card save-card save-strip"><div class="save-bar"><h2>Save/, 'the first thing on the page');
  const bar = /<div class="save-bar">[\s\S]*?<\/div>/.exec(grid)[0];
  for (const k of ['export', 'import', 'feedback']) assert.match(bar, new RegExp(`data-backup="${k}"`), k);
  assert.match(bar, /save-reset" data-run="reset game"/);
  assert.equal((html.match(/save-card/g) || []).length, 1, 'once');
});
