// The Sweep (sweep.mjs, r13-away-walk C): your program walks the rooms you can see while you look away; it stops at
// the door of danger (the held stop, r13-away-stop B), and its tally makes the card While you were away (r13-away-recap B).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, resolveCycle, active, command } from './dist/combat.mjs';
import * as FP from './dist/floorplan.mjs';
import * as R from './dist/routines.mjs';
import * as SW from './dist/sweep.mjs';
import { play } from './dist/run.mjs';
import { roomsMarkup } from './dist/floorplan-view.mjs';

R.installPrograms();
const DANGER = ['elite', 'guard', 'core', 'boss'];
function server(level = 20) {
  const s = fresh();
  FP.outfit(s, { cls: 'breaker', level });
  play(s, 'connect sprawl');
  s.rooms.visit.rival = null;
  s.run.max = s.run.integrity = 900;
  const d = FP.distances(s.rooms.graph, s.rooms.at);
  for (const r of FP.roomList(s)) if (d[r.id] <= 2) s.rooms.seen[r.id] = 'kind';
  R.railCheck(s);
  return s;
}
// The looked-away run, as a sim plays it: a leg, then the fight it starts, to the end.
function sweep(s) {
  const walked = [];
  for (let legs = 0; SW.sweepOn(s) && legs < 40; legs++) {
    const n = s.serial, p = SW.sweepLeg(s);
    if (!p) break;
    walked.push(...p.path.slice(1));
    for (let i = 0; i < 300 && active(s); i++) resolveCycle(s);
    SW.noteAway(s, s.logs.filter((e) => e.id > n));
    if (!s.run) break;
  }
  return walked;
}

test('a sweep needs your program and the auto jack-out on; it starts the tally over', () => {
  const s = server();
  command(s, 'program jackout off');
  assert.equal(SW.canSweep(s).ok, false);
  assert.match(SW.canSweep(s).why, /auto jack-out/);
  command(s, 'program jackout 30');
  assert.equal(SW.startSweep(s), true);
  assert.equal(SW.sweepOn(s), true);
  assert.deepEqual(SW.awayOf(s).fights, []);
  assert.equal(SW.awayOf(s).start, 900);
});

test('it walks to the nearest fight, safe cache or ?, never into danger, and stops at the door: the held stop', () => {
  const s = server();
  SW.startSweep(s);
  const walked = sweep(s);
  assert.ok(walked.length > 3, 'it walked');
  assert.ok(!walked.some((id) => DANGER.includes(s.rooms.graph.rooms[id].kind) && FP.isUp(s, s.rooms.graph.rooms[id])), 'never into danger');
  const A = SW.awayOf(s);
  assert.ok(A.fights.length >= 2 && A.fights.every((f) => f.won), 'the program won what it fought');
  assert.equal(SW.sweepOn(s), false);
  const st = SW.stopOf(s);
  assert.ok(st && DANGER.includes(s.rooms.graph.rooms[st.room].kind), 'it stopped before danger');
  assert.ok(FP.neighbours(s.rooms.graph, s.rooms.at).includes(st.room) || SW.sweepPath(s, st.room).length > 1, 'at its door, or on the way to it');
  // The Door: the room ringed red, a bar across its door, a card with Walk in and Jack out.
  const html = roomsMarkup(s);
  assert.match(html, /fp-sw-ring hot/);
  assert.match(html, /class="fp-sw-bar"/);
  assert.match(html, new RegExp(`class="fp-door"[^]*data-rooms="go" data-arg="${st.room}">Walk in</button><button[^>]*data-rooms="jackout">Jack out`));
  // The card: fights, Integrity, XP, then the red row.
  const rows = SW.recapRows(A, s.run.integrity);
  assert.equal(rows[0].label, 'Fights won');
  assert.equal(rows[0].qty, `${A.fights.length}/${A.fights.length}`);
  assert.equal(rows[1].kind, 'lost');
  assert.ok(rows[1].from > rows[1].pct, 'a bar from where it was to where it is');
  assert.equal(rows.at(-1).kind, 'stop');
  assert.match(rows.at(-1).label, /^Stopped · /);
  SW.clearStop(s);
  assert.doesNotMatch(roomsMarkup(s), /fp-door/, 'gone once you act');
});

test('rest once under half; the run bar\'s ⟳ Sweep and the jack-out tick', () => {
  const s = server();
  s.run.integrity = 300;
  SW.startSweep(s);
  const p = SW.sweepPick(s);
  const rest = FP.roomList(s).some((r) => r.kind === 'rest' && FP.known(s, r.id));
  if (rest) assert.equal(p.why, 'rest', 'a known rest first');
  assert.match(roomsMarkup(s), /class="btn small fp-sweep on" data-rooms="sweep" aria-pressed="true"[^>]*>⟳<span class="w"> Sweep<\/span>/);
  assert.match(roomsMarkup(s), /<i class="fp-jt" style="left:30%"/, 'the jack-out line on the Integrity bar');
  SW.endSweep(s, 'you');
  assert.match(roomsMarkup(s), /class="btn small fp-sweep" data-rooms="sweep" aria-pressed="false"/);
  assert.doesNotMatch(roomsMarkup(s), /fp-jt/);
});
