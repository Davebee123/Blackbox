import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, hackerOf } from './dist/combat.mjs';
import { tickBroadcasts } from './dist/broadcasts.mjs';
import { logComms } from './dist/comms.mjs';
import { channelOf, tickChannel } from './dist/channel.mjs';

const at = (level, step) => { const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = level; s.arcs = { offers: [], 2: { step, titles: [] } }; return s; };

test('LANTERN reads one broadcast a beat over Carrier, once each, on the Log and #net', () => {
  const s = at(9, 0);
  assert.equal(tickBroadcasts(s), null, 'Tune in not done yet');
  tickChannel(s, 1); // #net has read the log so far
  s.arcs[2].step = 1;
  const e = tickBroadcasts(s);
  assert.match(e.message, /^Four\. Nine\. Nine\. Harrow Street Credit Union/);
  assert.equal(tickBroadcasts(s), null, 'once');
  assert.equal(logComms(s, [e])[0].from, 'LANTERN');
  tickChannel(s, 1);
  assert.ok(channelOf(s).lines.some((l) => l.from === 'ops@lantern' && l.text === e.message));
  hackerOf(s).level = 11; s.arcs[2].step = 2;
  assert.match(tickBroadcasts(s).message, /ending in Marr/);
});

test('the count is read from INIT’s table, once it is open', () => {
  const s = at(13, 3);
  s.broadcasts = { 'lantern-harrow': true, 'lantern-marr': true };
  s.opens = {};
  assert.equal(tickBroadcasts(s), null);
  s.opens.table = 1; s.table = 82.4;
  assert.equal(tickBroadcasts(s).message, 'Four. Nine. Nine. The count tonight: Eight. Two. Four. Nine. Nine.');
});

test('GLASSJAW withdraws its lot when CENTRIFUGE falls; nothing mid-fight', () => {
  const s = at(14, 4);
  s.broadcasts = { 'lantern-harrow': true, 'lantern-marr': true, 'lantern-count': true };
  s.dex = { won: { centrifuge: 1 } };
  s.encounter = {};
  assert.equal(tickBroadcasts(s), null);
  s.encounter = null;
  assert.equal(tickBroadcasts(s).message, 'Lot withdrawn: CENTRIFUGE. The bids are refunded. What it heard is still for sale.');
});
