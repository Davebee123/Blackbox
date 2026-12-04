// While you look away (away.mjs, round 13): the Door where a walk stopped before danger (r13-away-stop B), and the
// tally of what the program played, which leads the auto jack-out's card (r13-away-recap B).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, resolveCycle, active, command } from './dist/combat.mjs';
import * as FP from './dist/floorplan.mjs';
import * as R from './dist/routines.mjs';
import * as AW from './dist/away.mjs';
import { play } from './dist/run.mjs';
import { roomsMarkup } from './dist/floorplan-view.mjs';

R.installPrograms();
const since = (s, n) => s.logs.filter((e) => e.id > n);

test('a walk that stops before danger holds the stop: the Door, until you act', () => {
  const s = fresh();
  s.rng = 7 * 7777;
  FP.outfit(s, { cls: 'breaker', level: 10 });
  FP.startRooms(s, { seed: 7, size: 'large', level: 10 });
  FP.connect(s);
  const g = s.rooms.graph, d = FP.distances(g, g.entry);
  const elite = FP.roomList(s).filter((r) => r.kind === 'elite').sort((a, b) => d[b.id] - d[a.id])[0];
  for (const r of FP.roomList(s)) { s.rooms.seen[r.id] = 'kind'; if (r.id !== elite.id && FP.FIGHTS.includes(r.kind)) s.rooms.down[r.id] = Date.now(); }
  const n = s.serial;
  FP.walkToRoom(s, elite.path);
  assert.deepEqual(AW.stopOf(s), { room: elite.id, why: 'danger' });
  assert.ok(since(s, n).some((e) => e.type === 'rail' && e.door), 'the rail says so, as the Door (no notice)');
  const html = roomsMarkup(s);
  assert.match(html, /fp-sw-ring hot/, 'the room ringed red');
  assert.match(html, /class="fp-sw-bar"/, 'a bar across its door');
  assert.match(html, new RegExp(`class="fp-door"[^]*data-rooms="go" data-arg="${elite.id}">Walk in</button><button[^>]*data-rooms="jackout">Jack out`), 'Walk in and Jack out');
  AW.clearStop(s);
  assert.doesNotMatch(roomsMarkup(s), /fp-door/, 'gone once you act');
});

test('the tally: fights the program played since your last order, with what they paid; the card\'s rows', () => {
  const s = fresh();
  FP.outfit(s, { cls: 'breaker', level: 20 });
  play(s, 'connect sprawl');
  s.rooms.visit.rival = null;
  s.run.max = s.run.integrity = 900;
  const start = s.run.integrity;
  const fightRoom = FP.roomList(s).filter((r) => FP.FIGHTS.includes(r.kind) && FP.neighbours(s.rooms.graph, s.rooms.at).includes(r.id))[0];
  let n = s.serial;
  FP.go(s, fightRoom.id); FP.act(s, 'engage', null, { pause: false });
  AW.noteAway(s, since(s, n));
  for (let i = 0; i < 300 && active(s); i++) { n = s.serial; resolveCycle(s); const ev = since(s, n); R.cuesOf(s, ev); AW.noteAway(s, ev); }
  const A = AW.awayOf(s);
  assert.equal(A.fights.length, 1);
  assert.ok(A.fights[0].won);
  const rows = AW.recapRows(A, s.run.integrity, 30);
  assert.deepEqual(rows.map((r) => r.kind).filter((k) => k !== 'code' && k !== 'item'), ['score', 'lost', 'xp', 'stop']);
  assert.equal(rows[0].qty, '1/1');
  assert.ok(A.start <= start && rows[1].from === Math.round((A.start / 900) * 100) && rows[1].pct < rows[1].from, 'a bar from where it was to where it is');
  assert.equal(rows.at(-1).label, 'Jacked out · under 30%');
  assert.equal(AW.recapRows(A, s.run.integrity).at(-1).kind !== 'stop', true, 'no line: no red row');
  // The jack out takes the run before the card draws: the tally keeps your Integrity as it last was.
  assert.equal(A.now, s.run.integrity);
  assert.equal(AW.recapRows(structuredClone(A), A.now)[1].qty, rows[1].qty, 'the card loses what the visit lost, not your whole bar');
  // An order you type starts it over.
  AW.noteAway(s, [{ type: 'resolved', message: 'Bash.' }]);
  assert.equal(AW.awayOf(s).fights.length, 0);
  assert.equal(AW.recapRows(AW.awayOf(s), s.run.integrity), null, 'nothing played: no card');
  void command;
});

test('the auto jack-out\'s card counts the fight it left, its row marked left (as the visit counts it)', () => {
  const s = fresh();
  FP.outfit(s, { cls: 'breaker', level: 20 });
  play(s, 'connect sprawl');
  s.rooms.visit.rival = null;
  s.run.max = s.run.integrity = 900;
  const fights = () => FP.roomList(s).filter((r) => FP.FIGHTS.includes(r.kind) && !s.rooms.down?.[r.id] && FP.neighbours(s.rooms.graph, s.rooms.at).includes(r.id));
  const fight = (cycles) => {
    let n = s.serial;
    FP.go(s, fights()[0].id); FP.act(s, 'engage', null, { pause: false });
    AW.noteAway(s, since(s, n));
    for (let i = 0; i < cycles && active(s); i++) { n = s.serial; resolveCycle(s); const ev = since(s, n); R.cuesOf(s, ev); AW.noteAway(s, ev); }
  };
  fight(300);
  assert.equal(AW.awayOf(s).fights.length, 1, 'the first fight won');
  assert.ok(fights().length, 'another fight next door');
  fight(1);
  assert.ok(active(s), 'the second fight still on as the jack-out takes you');
  const A = AW.awayOf(s), name = s.encounter.virus.name;
  const rows = AW.recapRows(A, s.run.integrity, 30);
  assert.equal(rows[0].qty, '1/2', 'Fights won counts the fight left, as the visit does');
  assert.match(rows[0].title, new RegExp(`${name}: left at the jack-out`));
  const left = rows.find((r) => r.kind === 'left');
  assert.equal(left.label, name);
  assert.equal(left.qty, 'left');
  assert.equal(rows.at(-1).kind, 'stop', 'the red row still last');
  assert.equal(AW.recapRows(A, s.run.integrity)[0].qty, '1/1', 'no jack-out line: only the fights played out');
});
