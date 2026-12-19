// Unstick (stuck.mjs): the stuck command and Settings → Unstick clear the stuck states a save carries, then reload.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, addLocation } from './dist/combat.mjs';
import { play } from './dist/run.mjs';
import * as FP from './dist/floorplan.mjs';
import { roomsFor } from './dist/netrooms.mjs';
import { unstick, stuckLine } from './dist/stuck.mjs';

const onRun = () => {
  const s = fresh(); s.tutorialCompleted = true;
  const l = addLocation(s, 'worm') || s.locations[0]; l.rogue = false;
  const R = roomsFor(s, l); for (const r of Object.values(R.graph.rooms)) if (FP.FIGHTS.includes(r.kind)) R.down[r.id] = Date.now();
  play(s, 'connect ' + l.id);
  return { s, l };
};

test('a server stuck as the playtest goes back to your run; a jack out then goes home', () => {
  const { s, l } = onRun();
  s.roomsPlay = l.floorplan; // the leak (events.mjs withRooms before its fix)
  const fixed = unstick(s);
  assert.equal(fixed.length, 1);
  assert.ok(!Object.hasOwn(s, 'roomsPlay') && s.rooms === l.floorplan, 'on the run again');
  s.rooms.screen = null; FP.act(s, 'jackout');
  assert.ok(!s.run && s.rooms === null);
  assert.match(stuckLine(fixed), /^Unstuck: cleared a server stuck as the playtest\.$/);
});

test('a room screen left open at home is cleared; nothing stuck changes nothing', () => {
  const t = fresh(); command(t, 'developer location ransomware');
  assert.deepEqual(unstick(t), [], 'a clean save');
  assert.match(stuckLine([]), /nothing stuck/);
  const { s: u } = onRun();
  u.rooms.at = null; u.rooms.screen = { kind: 'rival', room: 'r1' };
  assert.equal(unstick(u).length, 1);
  assert.equal(u.rooms.screen, null);
  assert.ok(u.run, 'the run stays');
});
