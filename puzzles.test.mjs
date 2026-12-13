// Puzzle rooms (GAME_RULES.md "Puzzle rooms", puzzles.mjs and its rooms in floorplan.mjs/netrooms.mjs): each board the same
// from its seed, every chase winnable in 5 to 12 with walking straight at the door losing, every cascade clearable in
// its fewest taps, quarantine's spread and its scoring, the sweep's distances and budget, deeper boards from floor 4,
// what each pays (once), the one lock rule (done until it refills), where they go on a server (and where they never
// do), the fog, the chase's two ends with the real Tracker, and an older save gaining them without losing a thing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, hooks, active, restore, SAVE_VERSION } from './dist/combat.mjs';
import { CONFIG } from './dist/data.mjs';
import { play } from './dist/run.mjs';
import * as FP from './dist/floorplan.mjs';
import * as PZ from './dist/puzzles.mjs';
import { roomsFor, placePuzzles, puzzleRoomsRestore } from './dist/netrooms.mjs';
import { addrsOf } from './dist/address.mjs';
import { roomsMarkup } from './dist/floorplan-view.mjs';
import { botStep } from './roomsim.mjs';

CONFIG.exfil.chance = 0; CONFIG.enemyCrit = 0; CONFIG.misses = false;
let clock = 1_700_000_000_000;
hooks.now = () => clock;
const SEEDS = Array.from({ length: 40 }, (_, i) => (i + 1) * 7919 + 13);

// ---------- the boards ----------
test('every board is the same from its seed, and another seed draws another', () => {
  for (const kind of PZ.PUZZLE_KINDS) for (const floor of [1, 5]) {
    const a = PZ.newPuzzle(kind, 4242, { floor }), b = PZ.newPuzzle(kind, 4242, { floor }), c = PZ.newPuzzle(kind, 4243, { floor });
    assert.deepEqual(a, b, `${kind} floor ${floor}`);
    if (kind !== 'cryptogram' && !PZ.isDex(kind)) assert.notDeepEqual({ ...a, seed: 0 }, { ...c, seed: 0 }, `${kind}: a new seed, a new board`); // (a cryptogram draws one of a few notes)
    assert.deepEqual(JSON.parse(JSON.stringify(a)), a, `${kind}: a board is plain data (a save holds it)`);
  }
});

test('quarantine (the Wildfire): two firewalls, then the worm copies into every open node beside it; it ends when it can\'t spread, and what it never reached pays', () => {
  const { OPEN, INF, WALL, DEAD } = PZ.Q, cells = Array(63).fill(OPEN);
  cells[10] = INF; // B2
  assert.deepEqual(PZ.qFront(cells), [1, 9, 11, 19], 'every open node beside it, in reading order');
  cells[11] = WALL; cells[19] = DEAD; cells[1] = WALL; cells[9] = WALL;
  assert.equal(PZ.qTarget(cells), -1, 'walled in: it can\'t spread');
  const b = PZ.newQuarantine(17);
  assert.equal(b.total, b.cells.reduce((n, v, i) => n + (v === OPEN ? (b.data.includes(i) ? 3 : 1) : 0), 0));
  assert.equal(PZ.puzzleMove(b, `wall ${b.starts[0]}`), null, 'no firewall on the worm');
  const front = PZ.qTargets(b).map((t) => t.to), w1 = front[0];
  let did = PZ.puzzleMove(b, `wall ${w1}`);
  assert.equal(did.spread.length, 0, 'the first firewall: no spread yet');
  assert.equal(b.turn, 0); assert.equal(PZ.qLeft(b), 1);
  const w2 = PZ.qTargets(b)[0].to, before = PZ.qTargets(b).map((t) => t.to).filter((i) => i !== w2);
  did = PZ.puzzleMove(b, `wall ${w2}`);
  assert.deepEqual(did.spread.map((x) => x.to).sort((x, y) => x - y), before.sort((x, y) => x - y), 'the second: it copies into every marked node');
  for (const x of did.spread) assert.equal(b.cells[x.to], INF);
  assert.equal(b.turn, 1); assert.equal(PZ.qLeft(b), 2);
  while (!b.done) PZ.puzzleMove(b, `wall ${PZ.qBest(b)}`);
  assert.equal(PZ.qTarget(b.cells), -1);
  const sc = PZ.puzzleScore(b);
  assert.equal(sc.saved, PZ.qValue(b));
  assert.equal(b.done, sc.saved >= b.total / 2 ? 'won' : 'lost');
  // Every board's bot play contains it to at least half (so every board can be won).
  for (const seed of SEEDS.slice(0, 12)) for (const floor of [1, 5]) {
    const q = PZ.newQuarantine(seed, { floor });
    while (!q.done) PZ.puzzleMove(q, PZ.botMove(q));
    assert.equal(q.done, 'won', `seed ${seed} floor ${floor}`);
  }
});

test('ping sweep: a ping reads the steps across plus down, pings and digs share a budget of 5, a pinged cell can still be dug', () => {
  assert.equal(PZ.pDist(0, 48), 12);
  assert.equal(PZ.pDist(8, 10), 2);
  for (const seed of SEEDS.slice(0, 10)) {
    const b = PZ.newSweep(seed, { floor: 1 }), c = b.caches[0];
    assert.equal(b.variant, 'one'); assert.equal(b.budget, 5); assert.equal(b.caches.length, 1);
    for (let i = 0; i < 49; i++) assert.equal(PZ.sweepRead(b, i), PZ.pDist(i, c));
    // Ping the cache's own cell: 0. Then dig it: found, and the budget left pays.
    PZ.puzzleMove(b, `ping ${c}`);
    assert.equal(b.pings[0].read, 0);
    assert.equal(PZ.puzzleMove(b, `ping ${c}`), null, 'a cell pings once');
    PZ.puzzleMove(b, `dig ${c}`);
    assert.equal(b.done, 'won');
    assert.equal(PZ.sweepLeft(b), 3);
  }
  // Five misses and it's over.
  const b = PZ.newSweep(3);
  const miss = Array.from({ length: 49 }, (_, i) => i).filter((i) => i !== b.caches[0]).slice(0, 5);
  for (const i of miss) PZ.puzzleMove(b, `dig ${i}`);
  assert.equal(b.done, 'lost'); assert.equal(PZ.sweepLeft(b), 0);
  assert.equal(PZ.puzzleMove(b, `dig ${b.caches[0]}`), null, 'nothing after the end');
  // The bot finds it within budget on every plain board.
  for (const seed of SEEDS) { const x = PZ.newSweep(seed); while (!x.done) PZ.puzzleMove(x, PZ.botMove(x)); assert.equal(x.done, 'won', `seed ${seed}`); }
});

test('deeper floors (4 and down): two outbreaks or one; two caches (a budget of 8) or noisy cells that read one off. Floors 1 to 3: the plain boards', () => {
  const seen = { quarantine: new Set(), sweep: new Set() };
  for (const seed of SEEDS) {
    for (const floor of [1, 2, 3]) { assert.equal(PZ.newQuarantine(seed, { floor }).variant, 'one'); assert.equal(PZ.newSweep(seed, { floor }).variant, 'one'); }
    const q = PZ.newQuarantine(seed, { floor: 4 }), p = PZ.newSweep(seed, { floor: 6 });
    seen.quarantine.add(q.variant); seen.sweep.add(p.variant);
    if (q.variant === 'twin') { assert.equal(q.starts.length, 2); assert.equal(q.cells.filter((v) => v === PZ.Q.INF).length, 2); }
    if (p.variant === 'twin') { assert.equal(p.caches.length, 2); assert.equal(p.budget, 8); assert.ok(PZ.pDist(p.caches[0], p.caches[1]) >= 3); }
    if (p.variant === 'noisy') {
      assert.equal(Object.keys(p.noise).length, PZ.P.noisy);
      for (const i of Object.keys(p.noise).map(Number)) assert.equal(Math.abs(PZ.sweepRead(p, i) - PZ.pDist(i, p.caches[0])), 1, 'a noisy cell reads one off');
    }
  }
  assert.deepEqual([...seen.quarantine].sort(), ['one', 'twin']);
  assert.deepEqual([...seen.sweep].sort(), ['noisy', 'twin']);
  // Two caches: a ping reads the nearest one still buried, and both are needed.
  const two = SEEDS.map((x) => PZ.newSweep(x, { floor: 5 })).find((x) => x.variant === 'twin');
  const [a, c] = two.caches;
  assert.equal(PZ.sweepRead(two, a), 0);
  PZ.puzzleMove(two, `dig ${a}`);
  assert.equal(two.done, null, 'one of two');
  assert.equal(PZ.sweepRead(two, a), PZ.pDist(a, c), 'it reads the other now');
  PZ.puzzleMove(two, `dig ${c}`);
  assert.equal(two.done, 'won');
});

test('the terminal\'s words: cells by address (c4), the board as text, every move in a line', () => {
  const b = PZ.newQuarantine(8);
  assert.equal(PZ.cellOf(b, 'c4'), 3 * 9 + 2);
  assert.equal(PZ.cellOf(b, 'a1'), 0);
  assert.equal(PZ.cellOf(b, 'z9'), null);
  assert.equal(PZ.cellName(b, 3 * 9 + 2), 'C4');
  const lines = PZ.boardLines(b);
  assert.equal(lines.length, 1 + 7 + 1);
  assert.match(lines.join('\n'), /X/); assert.match(lines.join('\n'), /!/);
  const t = PZ.qTargets(b)[0].to;
  assert.match(PZ.moveLine(b, PZ.puzzleMove(b, `wall ${t}`)), /^Firewall on [A-I]\d\.$/);
  assert.match(PZ.moveLine(b, PZ.puzzleMove(b, `wall ${PZ.qTargets(b)[0].to}`)), /^Firewall on [A-I]\d\. The worm copies into [A-I]\d(, [A-I]\d)*\./);
});

// ---------- on a server ----------
const traced = (family = 'worm', { seed = 1, depth = 1, template = null } = {}) => {
  const s = fresh(); s.tutorialCompleted = true;
  command(s, `developer location ${family}`);
  const loc = s.locations.at(-1);
  loc.lockUntil = 0; loc.seed = seed; loc.depth = depth; if (template) loc.template = template;
  loc.floorplan = null;
  return { s, loc, R: roomsFor(s, loc) };
};
const puzzlesOf = (g) => Object.values(g.rooms).filter((x) => FP.isPuzzle(x.kind));
const walkIn = (s, id) => { const R = s.rooms; R.at = FP.neighbours(R.graph, id).find((x) => !FP.isPuzzle(R.graph.rooms[x].kind)); R.screen = null; R.visit.walked[R.at] = true; FP.go(s, id); };
function serverWith(kind, family = 'worm', ok = () => true) {
  for (let k = 0; k < 300; k++) {
    const t = traced(family, { seed: 500 + k * 61, depth: 1 + (k % 3) });
    const room = puzzlesOf(t.R.graph).find((x) => x.kind === kind);
    if (room && ok(t, room)) return { ...t, room };
  }
  throw new Error('no server with ' + kind);
}

test('placement: one or two a server from its seed, never two of a kind, new rooms off a branch (never the entry, the Core, a vault, a guard post, the den or a socket), Quarantine leaning Worm', () => {
  const tally = { worm: { quarantine: 0, n: 0 }, other: { quarantine: 0, n: 0 } }, counts = new Set();
  for (let k = 0; k < 90; k++) {
    const family = ['worm', 'ransomware', 'ghostroot'][k % 3], tmpl = ['relay', 'mailhub', 'mirror', 'archive', 'lab'][k % 5];
    const { s, loc, R } = traced(family, { seed: 31 + k * 977, depth: 1 + (k % 3), template: tmpl }), g = R.graph, pz = puzzlesOf(g);
    counts.add(pz.length);
    assert.ok(pz.length >= 1 && pz.length <= 2, `${loc.name}: ${pz.length}`);
    assert.equal(new Set(pz.map((x) => x.kind)).size, pz.length, 'never two of a kind');
    assert.equal(g.puzzles, pz.length);
    for (const x of pz) {
      const links = FP.neighbours(g, x.id);
      assert.equal(links.length, 1, 'a leaf');
      const a = g.rooms[links[0]];
      assert.ok(![g.entry, g.core, ...g.vaults].includes(a.id) && !['guard', 'socket', 'den', 'entry', 'core', 'vault'].includes(a.kind), `${x.kind} hangs off ${a.kind}`);
      assert.ok(![g.entry, g.core, ...g.vaults, g.den].includes(x.id));
      if (g.core) assert.ok(Math.abs(g.rooms[g.core].x - x.x) + Math.abs(g.rooms[g.core].y - x.y) > 1, 'never beside the Core (Root 2 and 4 build there)');
    }
    assert.equal(Object.keys(FP.distances(g, g.entry)).length, Object.values(g.rooms).filter(FP.onMap).length, 'still all connected (a hidden room only once it opens)');
    // Nothing moved: every room the generator made keeps its address.
    const bare = FP.generate(loc.seed, { size: R.size, kind: R.kind, level: R.level, floor: R.floor, author: R.author }), was = addrsOf(bare), now = addrsOf(g);
    for (const id of Object.keys(bare.rooms)) assert.equal(now[id], was[id], `${loc.name} ${id}`);
    const t = family === 'worm' ? tally.worm : tally.other;
    t.n++; if (pz.some((x) => x.kind === 'quarantine')) t.quarantine++;
    assert.ok(s);
  }
  assert.deepEqual([...counts].sort(), [1, 2]);
  assert.ok(tally.worm.quarantine / tally.worm.n > tally.other.quarantine / tally.other.n + 0.15, `Quarantine leans Worm: ${tally.worm.quarantine}/${tally.worm.n} against ${tally.other.quarantine}/${tally.other.n}`);
  // Wild servers have none: SPRAWL-00, a rogue server, the farm.
  const s = fresh();
  play(s, 'connect sprawl');
  assert.equal(puzzlesOf(s.rooms.graph).length, 0, 'SPRAWL-00');
  FP.jackOut(s);
});

test('fog: a puzzle room is a ? like any other until you\'ve been in it; then its own icon and its state (ready, in play, solved or failed with its refill)', () => {
  const { s, loc, room } = serverWith('juggle');
  play(s, `connect ${loc.name}`);
  const R = s.rooms;
  R.seen[room.id] = 'shape';
  const chipOf = (html) => html.match(new RegExp(`<g class="fp-room [^"]*" data-room="${room.id}"[\\s\\S]*?</g></g>|<g class="fp-room [^"]*" data-room="${room.id}"[^>]*>[\\s\\S]*?(?=<g class="fp-room|<path class="fp-route|<g class="fp-bits|</svg>)`)) ?.[0] || '';
  let chip = chipOf(roomsMarkup(s));
  assert.match(chip, /k-fog/); assert.doesNotMatch(chip, /fp-i-juggle|Juggle|JUGGLE/i);
  assert.match(FP.treeLines(s).join('\n'), new RegExp(`\\? ${FP.addrOf(s, room.id)}  \\?`));
  walkIn(s, room.id);
  assert.ok(FP.known(s, room.id));
  assert.equal(FP.puzzleState(s, room), 'ready');
  chip = chipOf(roomsMarkup(s));
  assert.match(chip, /k-juggle/); assert.match(chip, /fp-i-juggle/);
  const b = FP.boardOf(s, room);
  FP.act(s, 'play', PZ.botMove(b));
  assert.equal(FP.puzzleState(s, room), b.done ? 'won' : 'live');
  while (!b.done) FP.act(s, 'play', PZ.botMove(b));
  assert.equal(FP.puzzleState(s, room), 'won');
  FP.go(s, FP.neighbours(R.graph, room.id)[0]);
  const html = roomsMarkup(s);
  assert.match(chipOf(html), /SOLVED/);
  assert.match(chipOf(html), /fp-respawn amber/, 'its refill ring');
  assert.match(FP.roomsCommand(s, 'ls').map((e) => e.message).join('\n'), /puzzle · Juggle · solved · ↻ 1:59:\d\d|puzzle · Juggle · solved · ↻ 2:00:00/);
});

test('play: walking in opens its board; moves by the card\'s verbs or the terminal; it ends once, pays once, counts as cleared, and stays done until it refills (two hours) with a new board', () => {
  const { s, loc, room } = serverWith('quarantine', 'worm', (t, x) => !FP.FIGHTS.includes(t.R.graph.rooms[FP.neighbours(t.R.graph, x.id)[0]].kind)); // walks out and back: a quiet room beside it
  play(s, `connect ${loc.name}`);
  const R = s.rooms;
  walkIn(s, room.id);
  assert.match(roomsMarkup(s), /id="pz-panel"/, 'its board over the map');
  assert.doesNotMatch(roomsMarkup(s), /id="fp-pop"/, 'the pop-up stands aside');
  const said = FP.roomsCommand(s, 'play').map((e) => e.message).join('\n');
  assert.match(said, /Quarantine: Wall it in\./);
  const b = FP.boardOf(s, room), seed0 = b.seed;
  assert.deepEqual(FP.boardOf(s, room), b, 'the same board until it refills');
  const t = PZ.qTargets(b)[0].to;
  FP.roomsCommand(s, `play wall ${PZ.cellName(b, t).toLowerCase()}`);
  assert.equal(b.cells[t], PZ.Q.WALL, 'the terminal\'s play wall c4');
  // Walk out mid-play and back: as you left it.
  const out = FP.neighbours(R.graph, room.id)[0];
  FP.go(s, out); FP.go(s, room.id);
  assert.equal(FP.boardOf(s, room).walls, 1);
  assert.equal(FP.puzzleState(s, room), 'live');
  const xp0 = s.hackers[Object.keys(s.hackers)[0]].xp, pack0 = s.run.pack.length;
  let end = null;
  while (!b.done) { const ev = FP.act(s, 'play', PZ.botMove(b), { pause: true }); end = ev.find((e) => e.type === 'puzzle-end') || end; }
  assert.ok(end && end.won, 'contained');
  assert.equal(end.pay.code, Math.round((FP.ROOMS.puzzles.code(R.level) * PZ.qValue(b)) / b.total), 'the server\'s code for what it never reached');
  assert.equal(s.run.pack.length, pack0 + 1, 'into the pack');
  assert.equal(s.run.pack.at(-1).material, R.code);
  assert.ok(R.cleared[room.id], 'counts toward Rooms n/N');
  const xpEv = s.logs.find((e) => e.type === 'xp' && /Quarantine solved/.test(e.message));
  assert.ok(xpEv && xpEv.kind === 'intel', 'a little XP, as intel');
  assert.ok(s.hackers[Object.keys(s.hackers)[0]].xp !== xp0 || xpEv.amount > 0);
  // Done: nothing more, nothing paid twice.
  const after = FP.act(s, 'play', 'wall 0');
  assert.ok(after.some((e) => e.type === 'warning' && /done\. A fresh board in/.test(e.message)));
  assert.equal(s.run.pack.length, pack0 + 1);
  assert.equal(FP.puzzleState(s, room), 'won');
  // Two hours on: a fresh board, a new one.
  clock += 2 * 3600000 + 1000;
  assert.equal(FP.puzzleState(s, room), 'ready');
  const fresh2 = FP.boardOf(s, room);
  assert.notEqual(fresh2.seed, seed0);
  assert.equal(fresh2.turn, 0);
  assert.equal(R.puzzles[room.id].n, 1);
});

test('what each pays: Juggle components, Ping sweep a cache (more for the budget left), a lost board nothing but what Quarantine saved', () => {
  {
    const { s, loc, room } = serverWith('juggle');
    play(s, `connect ${loc.name}`); walkIn(s, room.id);
    const b = FP.boardOf(s, room), parts = s.components;
    let end;
    while (!b.done) end = FP.act(s, 'play', PZ.botMove(b)).find((e) => e.type === 'puzzle-end') || end;
    assert.equal(s.components - parts, FP.ROOMS.puzzles.parts, 'components');
    assert.equal(end.pay.parts, s.components - parts);
  }
  {
    const { s, loc, room } = serverWith('sweep');
    play(s, `connect ${loc.name}`); walkIn(s, room.id);
    const b = FP.boardOf(s, room);
    FP.act(s, 'play', `dig ${b.caches[0]}`);
    const end = s.logs.findLast((e) => e.type === 'puzzle-end');
    assert.ok(end.won && end.pay.credits > 0 && !end.pay.code, 'a cache, its code as credits (docs/pays.md)');
    assert.ok(s.run.pack.some((f) => f.kind === 'credits' && f.amount === end.pay.credits));
  }
  {
    const { s, loc, room } = serverWith('sweep', 'ransomware');
    play(s, `connect ${loc.name}`); walkIn(s, room.id);
    const b = FP.boardOf(s, room), pack = s.run.pack.length;
    for (const i of Array.from({ length: 49 }, (_, k) => k).filter((k) => !b.caches.includes(k)).slice(0, b.budget)) FP.act(s, 'play', `dig ${i}`);
    const end = s.logs.findLast((e) => e.type === 'puzzle-end');
    assert.equal(end.won, false);
    assert.equal(s.run.pack.length, pack, 'a lost sweep pays nothing');
    assert.equal(FP.puzzleState(s, room), 'lost', 'and locks until it refills, as a win does');
    assert.ok(s.rooms.cleared[room.id], 'played to its end: cleared');
  }
});

test('the bot plays them: every board it walks into ends, and it never stalls on one', () => {
  for (const kind of PZ.PUZZLE_KINDS) {
    const { s, loc, room } = serverWith(kind);
    play(s, `connect ${loc.name}`);
    walkIn(s, room.id);
    botStep(s);
    assert.notEqual(FP.puzzleState(s, room), 'ready', kind);
    assert.notEqual(FP.puzzleState(s, room), 'live', kind);
  }
});

test('an older save: its traced servers gain their puzzle rooms from their seed, nothing it had moves (ids, names, addresses, cleared, seen, held, programs, the run), and twice is once', () => {
  const { s, loc } = serverWith('quarantine');
  play(s, `connect ${loc.name}`);
  const R = loc.floorplan, g = R.graph;
  // Back to before puzzle rooms: none on the graph.
  for (const x of puzzlesOf(g)) { delete g.rooms[x.id]; g.links = g.links.filter((l) => !l.includes(x.id)); delete R.seen[x.id]; }
  delete g.puzzles;
  const ids = Object.keys(g.rooms);
  for (const id of ids.slice(0, 4)) { R.cleared[id] = clock; R.seen[id] = 'kind'; }
  loc.takenOver = true; R.held = clock;
  const sock = Object.values(g.rooms).find((x) => x.kind === 'socket');
  R.programs = { [sock.id]: 'harvester' };
  const before = { addrs: { ...addrsOf(g) }, paths: Object.fromEntries(ids.map((id) => [id, g.rooms[id].path])), seen: { ...R.seen }, cleared: { ...R.cleared }, at: R.at, cwd: s.run.cwd };
  const t = restore(JSON.parse(JSON.stringify(s)));
  assert.equal(t.version, SAVE_VERSION);
  const l2 = t.locations.find((x) => x.id === loc.id), R2 = l2.floorplan, g2 = R2.graph, added = puzzlesOf(g2);
  assert.ok(added.length >= 1 && added.length <= 2, 'its puzzle rooms');
  assert.ok(added.some((x) => x.kind === 'quarantine'), 'the same kinds from its seed');
  for (const id of ids) {
    assert.equal(addrsOf(g2)[id], before.addrs[id], `${id} keeps its address`);
    assert.equal(g2.rooms[id].path, before.paths[id], `${id} keeps its name`);
  }
  assert.deepEqual(Object.fromEntries(Object.entries(R2.seen).filter(([id]) => ids.includes(id))), before.seen, 'what you\'d seen');
  assert.deepEqual(R2.cleared, before.cleared, 'what you\'d cleared');
  for (const x of added) assert.ok(!FP.known(t, x.id) && !R2.cleared[x.id], 'new rooms: unknown, uncleared');
  assert.ok(l2.takenOver, 'still yours');
  assert.deepEqual(R2.programs, { [sock.id]: 'harvester' }, 'its programs');
  assert.equal(t.run.cwd, before.cwd, 'the run where it was');
  assert.equal(R2.at, before.at);
  // Twice is once.
  const again = restore(JSON.parse(JSON.stringify(t)));
  assert.deepEqual(again.locations.find((x) => x.id === loc.id).floorplan.graph, g2);
  puzzleRoomsRestore(again);
  assert.equal(puzzlesOf(again.locations.find((x) => x.id === loc.id).floorplan.graph).length, added.length);
  assert.deepEqual(placePuzzles(l2, g2), [], 'a graph with them is done');
});

// ---------- Packet routing, Cryptogram ----------
test('packet routing: every board is unlit at the start, its fewest 9 to 14 turns (budget +2), the solver joins it in exactly that; out of turns loses; back turns anticlockwise', () => {
  for (const seed of SEEDS.slice(0, 20)) {
    const b = PZ.newRouting(seed);
    assert.equal(PZ.routeLit(b).won, false, `seed ${seed}: not joined yet`);
    assert.ok(b.best >= PZ.RT.best[0] && b.best <= PZ.RT.best[1], `seed ${seed}: fewest ${b.best}`);
    assert.equal(b.budget, b.best + PZ.RT.slack);
    assert.deepEqual(b.solution.map(([i]) => i)[0], b.src * PZ.RT.cols, 'the route starts at the source');
    while (!b.done) assert.ok(PZ.puzzleMove(b, PZ.botMove(b)), 'every solver move goes');
    assert.equal(b.done, 'won'); assert.equal(b.turns, b.best, `seed ${seed}: in the fewest`);
  }
  const b = PZ.newRouting(77), i = b.tiles.findIndex((t) => t.t), r0 = b.tiles[i].r;
  PZ.puzzleMove(b, `back ${i}`);
  assert.equal(b.tiles[i].r, (r0 + 3) % 4, 'back: a quarter anticlockwise');
  const empty = b.tiles.findIndex((t) => !t.t);
  if (empty >= 0) assert.equal(PZ.puzzleMove(b, `turn ${empty}`), null, 'an empty tile doesn\'t turn');
  const off = b.tiles.map((t, k) => k).filter((k) => b.tiles[k].t && !b.solution.some(([j]) => j === k));
  for (let k = 0; !b.done; k++) PZ.puzzleMove(b, `turn ${off[0]}`);
  assert.equal(b.done, 'lost', 'turns spent away from the route: out of turns');
  assert.match(PZ.boardLines(b).join('\n'), /Turns left 0/);
});

test('cryptogram: one key a player (none to itself), a right letter fills it, a wrong one strikes, three lose; the key carries between notes and survives a loss; read every note and wick changes it', () => {
  const k = PZ.wickKey(9);
  assert.equal(new Set(Object.values(k)).size, 26); assert.ok(Object.entries(k).every(([p, c]) => p !== c.toLowerCase()));
  const cipher = { seed: 9, solved: [] }, b = PZ.newCryptogram(31, cipher);
  assert.ok(PZ.cgOpen(b).length >= PZ.CG.fresh);
  const [p, q] = PZ.cgOpen(b), wrong = [...PZ.ALPHA].find((x) => x !== p);
  assert.ok(PZ.puzzleMove(b, `guess ${b.key[p]} ${p}`).ok);
  assert.ok(PZ.cgKnown(b, p));
  assert.equal(PZ.puzzleMove(b, `guess ${b.key[p]} ${p}`), null, 'a solved letter takes no more');
  assert.equal(PZ.puzzleMove(b, `guess ${b.key[q]} ${q === wrong ? 'z' : wrong}`).ok, false);
  assert.equal(b.misses, 1);
  for (const x of [...PZ.ALPHA].filter((x) => x !== q).slice(0, 2)) PZ.puzzleMove(b, `guess ${b.key[q]} ${x}`);
  assert.equal(b.done, 'lost', 'three strikes');
  // On a server: solved letters join your key either way, and the next note starts with them.
  const { s, loc, room } = serverWith('cryptogram');
  play(s, `connect ${loc.name}`); walkIn(s, room.id);
  assert.match(roomsMarkup(s), /class="cg-board/, 'its board over the map');
  const c = FP.boardOf(s, room), first = PZ.cgOpen(c)[0];
  FP.act(s, 'play', `guess ${c.key[first].toLowerCase()} ${first}`);
  assert.deepEqual(PZ.cipherOf(s).solved, [first], 'into the key at once');
  const bad = [...PZ.ALPHA].filter((x) => x !== PZ.cgPlain(c, c.key[PZ.cgOpen(c)[0]]));
  for (let n = 0; !c.done; n++) FP.act(s, 'play', `guess ${c.key[PZ.cgOpen(c)[0]].toLowerCase()} ${bad[n]}`);
  assert.equal(c.done, 'lost');
  assert.ok(PZ.cipherOf(s).solved.includes(first), 'a loss keeps it');
  const next = PZ.newCryptogram(4040, PZ.cipherOf(s));
  assert.equal(next.kseed, c.kseed, 'the same key');
  if (next.text.includes(first)) assert.ok(next.carried.includes(first), 'carried onto the next note');
  // Every note read: a new key.
  const all = { seed: 9, solved: [...PZ.ALPHA] }, fresh = PZ.newCryptogram(1, all);
  assert.notEqual(all.seed, 9); assert.deepEqual(all.solved, []); assert.deepEqual(fresh.carried, []);
  // A save without it: made on first use.
  const t = {}; assert.deepEqual(PZ.cipherOf(t).solved, []); const seed = t.cipher.seed; PZ.cipherOf(t); assert.equal(t.cipher.seed, seed, 'safe to run twice');
});

test('the light boards pay less: half a kill\'s XP; routing and Trace half a cache\'s code, Juggle components, Ricochet a cache, cryptogram the note', () => {
  for (const kind of ['routing', 'cryptogram', 'trace', 'juggle', 'ricochet']) {
    const { s, loc, room } = serverWith(kind);
    play(s, `connect ${loc.name}`); walkIn(s, room.id);
    const b = FP.boardOf(s, room), parts = s.components;
    let end;
    while (!b.done) end = FP.act(s, 'play', PZ.botMove(b)).find((e) => e.type === 'puzzle-end') || end;
    assert.ok(end.won, kind);
    const kill = s.logs.find((e) => e.type === 'xp' && e.message.includes(`${PZ.PUZZLES[kind].name} solved`));
    assert.ok(kill?.amount > 0 && kill.kind === 'intel', `${kind}: XP as intel`);
    if (kind === 'routing' || kind === 'trace') { assert.ok(end.pay.code >= 1 && end.pay.code <= 2, kind); assert.equal(end.pay.credits, 0); }
    if (kind === 'juggle') assert.equal(s.components - parts, FP.ROOMS.puzzles.parts);
    if (kind === 'ricochet') { assert.ok(end.pay.credits > 0); assert.equal(end.pay.code, 0); }
    if (kind === 'cryptogram') { assert.equal(end.pay.code + end.pay.credits + end.pay.parts, 0); assert.equal(end.line, b.text.replace(/\.$/, ''), 'the note, decoded'); }
  }
});

test('tiers: picked before the first move, then set; Easy pays half the cache, Hard twice with an even chance at an item; a logic board\'s tier sets its slack', () => {
  const pay = {};
  for (const tier of PZ.TIER_IDS) {
    const { s, loc, room } = serverWith('ricochet');
    play(s, `connect ${loc.name}`); walkIn(s, room.id);
    FP.boardOf(s, room);
    const ev = FP.act(s, 'play', `tier ${tier}`);
    assert.ok(ev.some((e) => e.type === 'puzzle'), tier);
    const b = FP.boardOf(s, room);
    assert.equal(b.tier, tier); assert.deepEqual(b.p, PZ.DEX.ricochet[tier], 'the tier\'s numbers');
    const pack = s.run.pack.length, items = (s.inventory || []).length;
    let end;
    while (!b.done) end = FP.act(s, 'play', PZ.botMove(b)).find((e) => e.type === 'puzzle-end') || end;
    assert.ok(end.won && end.tier === tier);
    assert.ok(FP.act(s, 'play', 'tier easy').some((e) => e.type === 'warning'), 'done: no tier to pick');
    pay[tier] = end.pay.credits;
    if (tier === 'hard') pay.item = end.rows.some((r) => r.kind === 'loot');
  }
  // Hard: about an even chance at an item off an elite's table.
  let items = 0;
  for (let k = 0; k < 12; k++) {
    let skip = k; const { s, loc, room } = serverWith('ricochet', 'worm', () => skip-- <= 0);
    play(s, `connect ${loc.name}`); walkIn(s, room.id); FP.boardOf(s, room); FP.act(s, 'play', 'tier hard');
    const b = FP.boardOf(s, room); let end;
    while (!b.done) end = FP.act(s, 'play', PZ.botMove(b)).find((e) => e.type === 'puzzle-end') || end;
    if (end.rows.some((r) => r.kind === 'loot')) items++;
  }
  assert.ok(items >= 2 && items <= 10, `Hard dropped ${items} items in 12`);
  assert.ok(Math.abs(pay.easy - pay.normal / 2) <= 1, `Easy half: ${pay.easy} of ${pay.normal}`);
  assert.ok(Math.abs(pay.hard - pay.normal * 2) <= 1, `Hard twice: ${pay.hard} of ${pay.normal}`);
  // Set once the board starts.
  const { s, loc, room } = serverWith('quarantine');
  play(s, `connect ${loc.name}`); walkIn(s, room.id);
  const b = FP.boardOf(s, room);
  FP.act(s, 'play', PZ.botMove(b));
  assert.ok(FP.act(s, 'play', 'tier hard').some((e) => e.type === 'warning' && /set once you start/.test(e.message)));
  assert.equal(FP.boardOf(s, room).tier, 'normal');
  // A logic board's slack by tier.
  assert.deepEqual(PZ.TIER_IDS.map((t) => PZ.newQuarantine(77, { tier: t })).map((q) => [q.per, q.win]), [[3, 0.5], [2, 0.5], [2, 0.6]]);
  const sw = PZ.TIER_IDS.map((t) => PZ.newSweep(77, { tier: t })); assert.ok(sw[0].budget > sw[1].budget); assert.equal(sw[2].budget, sw[1].budget); assert.equal(sw[2].variant, 'noisy', 'Hard: noisy cells');
  const rt = PZ.TIER_IDS.map((t) => PZ.newRouting(77, { tier: t }).budget); assert.ok(rt[0] > rt[1] && rt[1] > rt[2]);
  const cg = PZ.TIER_IDS.map((t) => PZ.newCryptogram(77, undefined, t).strikes); assert.ok(cg[0] > cg[1] && cg[1] > cg[2]);
  const tm = PZ.TIER_IDS.map((t) => PZ.newTerminal(77, { tier: t })); assert.ok(tm[0].greps > tm[1].greps); assert.ok(tm[2].cards.length > tm[1].cards.length && tm[2].greps > tm[1].greps, 'Hard: more sessions, a grep more');
});

test('the dexterity boards: the page plays them; the board takes "start", then "end won N" or "end lost", once', () => {
  for (const kind of PZ.DEX_KINDS) {
    const b = PZ.newPuzzle(kind, 9, { tier: 'easy' });
    assert.equal(PZ.puzzleStarted(b), false);
    assert.equal(PZ.puzzleMove(b, 'end won'), null, 'not before it starts');
    assert.ok(PZ.puzzleMove(b, 'start')); assert.equal(PZ.puzzleMove(b, 'start'), null);
    assert.equal(PZ.puzzleStarted(b), true);
    PZ.puzzleMove(b, 'end won 4');
    assert.equal(b.done, 'won'); assert.equal(PZ.puzzleScore(b).score, 4);
    assert.equal(PZ.puzzleMove(b, 'end lost'), null, 'once');
  }
});

test('an older save: the cut boards (the chase, Cascade, Deadlock) become dexterity boards in their rooms, their old boards dropped', () => {
  const { s, loc, room } = serverWith('juggle');
  play(s, `connect ${loc.name}`); walkIn(s, room.id);
  FP.boardOf(s, room);
  const t = JSON.parse(JSON.stringify(s)), R = t.locations.find((x) => x.id === loc.id).floorplan;
  R.graph.rooms[room.id].kind = 'cascade';
  assert.ok(R.puzzles[room.id]);
  puzzleRoomsRestore(t);
  assert.equal(R.graph.rooms[room.id].kind, 'juggle');
  assert.equal(R.puzzles[room.id], undefined, 'its old board dropped');
  R.graph.rooms[room.id].kind = 'deadlock'; puzzleRoomsRestore(t);
  assert.equal(R.graph.rooms[room.id].kind, 'trace');
  puzzleRoomsRestore(t);
  assert.equal(R.graph.rooms[room.id].kind, 'trace', 'twice is once');
});

// ---------- deeper boards (floor 3+) and the terminal (floor 2+) ----------
test('the terminal (Narrow it): a grep answers match or no match and drops the sessions that disagree; naming one ends it; deeper boards have twelve sessions and 4 greps; every board can be named for sure', () => {
  for (const seed of SEEDS.slice(0, 20)) for (const floor of [2, 3]) {
    const b = PZ.newPuzzle('terminal', seed, { floor });
    assert.equal(b.cards.length, floor >= 3 ? 12 : 8); assert.equal(b.greps, floor >= 3 ? 4 : 3);
    assert.equal(new Set(b.cards.map((c) => [c.user, c.from, c.svc, c.shift].join())).size, b.cards.length, 'no two alike');
    assert.ok(PZ.nGreps(b.cards, b.live, [], b.greps) <= b.greps, `seed ${seed}: solvable within its greps`);
    while (!b.done) PZ.puzzleMove(b, PZ.botMove(b));
    assert.equal(b.done, 'won', `seed ${seed} floor ${floor}: the bot names it`);
  }
  const b = PZ.newPuzzle('terminal', SEEDS[3], { floor: 2 }), c = b.cards[b.culprit];
  assert.equal(PZ.puzzleMove(b, 'grep nobody'), null, 'not a tag');
  const did = PZ.puzzleMove(b, `grep ${c.user}`);
  assert.equal(did.hit, true);
  assert.ok(b.live.every((i) => b.cards[i].user === c.user) && did.out.every((i) => b.cards[i].user !== c.user), 'the rest drop out');
  assert.equal(PZ.puzzleMove(b, `grep ${c.user}`), null, 'asked already');
  assert.ok(PZ.puzzleStarted(b));
  const miss = PZ.puzzleMove(b, `grep ${PZ.NI.attrs.from.find((v) => v !== c.from)}`);
  assert.equal(miss.hit, false);
  PZ.puzzleMove(b, `grep ${PZ.NI.attrs.svc.find((v) => v !== c.svc)}`);
  assert.equal(PZ.puzzleMove(b, `grep ${c.shift}`), null, 'out of greps');
  assert.match(PZ.moveLine(b, miss), /no match\. \d+ left\./);
  const wrong = b.cards.find((x, i) => i !== b.culprit);
  assert.equal(PZ.puzzleMove(b, `name ${wrong.tty}`).ok, false);
  assert.equal(b.done, 'lost');
  assert.ok(PZ.boardLines(b).some((l) => l.startsWith(c.tty)));
});

test('the terminal on a server: only from floor 2; naming it pays a cache and a kill\'s XP', () => {
  for (let k = 0; k < 40; k++) { const { R } = traced('worm', { seed: 900 + k * 61, depth: 1 }); assert.ok(!puzzlesOf(R.graph).some((x) => x.kind === 'terminal'), 'never on floor 1'); }
  const { s, loc, room } = serverWith('terminal');
  play(s, `connect ${loc.name}`);
  walkIn(s, room.id);
  const b = FP.boardOf(s, room), xp0 = s.hackers[Object.keys(s.hackers)[0]].xp;
  let end = null;
  while (!b.done) end = FP.act(s, 'play', PZ.botMove(b)).find((e) => e.type === 'puzzle-end') || end;
  assert.equal(b.done, 'won');
  assert.equal(FP.puzzleState(s, room), 'won');
  assert.ok(end.won && end.pay.credits > 0 && !end.pay.code, 'a cache, in credits');
  assert.ok(s.hackers[Object.keys(s.hackers)[0]].xp > xp0, 'XP');
});
