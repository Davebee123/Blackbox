// Build 6 of the feel pass (the command line, pages and first times): the rules behind the picked looks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh } from './dist/combat.mjs';
import { complete, helpCard, lev, lsCallouts } from './dist/prompt.mjs';
import { startRooms, connect } from './dist/floorplan.mjs';

const home = () => Object.assign(fresh(), { locations: [
  { id: 'vanta-sink-36', name: 'VANTA-SINK-36', level: 8, template: 'relay' },
  { id: 'kessler-mirror-50', name: 'KESSLER-MIRROR-50', level: 11, template: 'mirror' },
  { id: 'kessler-farm-00', name: 'KESSLER-FARM-00', level: 12, template: 'archive' },
] });

test('the Ghost: a verb completes, connect names the servers on your map with what each is, a typo offers its fix', () => {
  const s = home();
  assert.deepEqual(complete(s, 'con').list, [{ text: 'connect ', what: 'a server' }]);
  const k = complete(s, 'connect k').list;
  assert.deepEqual(k.map((x) => x.text), ['connect kessler-mirror-50', 'connect kessler-farm-00']);
  assert.equal(k[0].what, 'lv 11 · Public mirror');
  assert.deepEqual(complete(s, 'connect mirror').list.map((x) => x.text), ['connect kessler-mirror-50'], 'any part of the name');
  assert.equal(complete(s, 'mial').fix, 'mail');
  assert.equal(complete(s, 'conect vanta').fix, 'connect vanta', 'the rest of the line is kept');
  assert.equal(lev('mial', 'mail'), 1, 'a swap counts once');
  assert.deepEqual(complete(s, '').list, []);
});

test('the Ghost on a server: its verbs, and go names the rooms beside yours you know', () => {
  const s = fresh();
  startRooms(s, { seed: 3 });
  connect(s);
  assert.ok(complete(s, 'pu').list.some((x) => x.text === 'pull'));
  assert.ok(complete(s, 'ja').list.some((x) => x.text === 'jack out'));
  for (const x of complete(s, 'go ').list) assert.match(x.text, /^go [a-z0-9-]+$/);
});

test('the Key card: what you can type here as keys, each with its line, and the fight\'s four keys', () => {
  const s = fresh();
  const h = helpCard(s);
  assert.equal(h.head, 'Home');
  assert.ok(h.keys.some((k) => k.key === 'connect' && k.tip));
  assert.deepEqual(h.fight.map((f) => f[0]), ['1', '2–0', '-', 'jack out']);
  startRooms(s, { seed: 3 }); connect(s);
  const r = helpCard(s);
  assert.equal(r.head, 'Here');
  assert.ok(r.keys.every((k) => k.tip), 'every key has its line');
  assert.ok(!r.keys.some((k) => /firewall/i.test(k.tip)), 'no word of the gone firewall');
});

test('the Callouts: ls carries a tag a room, you first, then each room beside you with its step\'s cost', () => {
  const s = fresh();
  startRooms(s, { seed: 3 }); connect(s);
  const ls = lsCallouts(s);
  assert.ok(ls.length >= 2);
  assert.equal(ls[0].you, true);
  assert.equal(ls[0].id, s.rooms.at);
  for (const x of ls.slice(1)) assert.equal(typeof x.cost, 'number');
});

test('the Drop: NET stutters out on a loss and stays dark while the server holds you off, then blinks amber', async () => {
  const { lampsOf, SFX } = await import('./dist/screenfx.mjs');
  const s = fresh(), now = 10000;
  assert.equal(lampsOf(s, { now, until: { drop: now - 100, lost: now + 9000 } }).net.blink, 'stutter');
  assert.equal(lampsOf(s, { now, until: { drop: now - SFX.stutterMs - 1, lost: now + 9000 } }).net.cls, '');
  const open = lampsOf(s, { now, until: { lost: now - 1, open: now + 1000 } }).net;
  assert.deepEqual([open.cls, open.blink], ['on', 'once']);
});

test('the Transmission: wick\'s letter is dated, his bust beside his lines, signed with his key', async () => {
  const { mailMarkup } = await import('./dist/view.mjs');
  const s = fresh();
  s.mail = { list: [{ id: 1, at: Date.UTC(2026, 10, 30, 12), read: false, from: 'wick · LOWLIGHT', subject: "you're in. mostly.", body: ['the job, in writing.'] }], jobs: [], next: 2 };
  const html = mailMarkup(s, 'l1');
  assert.match(html, /mread-wick[\s\S]*<time>30 nov · \d\d:\d\d<\/time>[\s\S]*q-face[\s\S]*ml-sig/);
  assert.match(html, /<small>Signed<\/small> <b>wick<\/b> <span>[0-9A-F]{4}·[0-9A-F]{4}<\/span>/);
});

test('First light and Lights down: the commit in each class\'s rhythm, the flight and the seat are cues; the veil is in the page', async () => {
  const { CUES } = await import('./dist/cues.mjs');
  const { readFileSync } = await import('node:fs');
  assert.equal(typeof CUES.firstlight, 'function');
  const app = readFileSync('dist/app.js', 'utf8');
  assert.match(app, /feel\.say\('firstlight', \{ part: 'commit', cls: pick \}\)/);
  assert.match(app, /className: 'co-veil'/);
  assert.doesNotMatch(app, /flash\(e\.mode === 'run' \|\| e\.mode === 'rooms' \? 'DISCONNECTED'/, 'the hold has no word');
});
