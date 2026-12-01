// A boss's arrival and fall (the picked *Act 1* with the Toll, *Blackout* with Resolve) and what it held back (*Pity
// fill*): the voices and their beats, the card's odds row, and the wiring.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CUES, TOLL, RESOLVE } from './dist/cues.mjs';
import { spoilsOf, wonBatch } from './dist/view.mjs';
import { BOSSES } from './dist/data.mjs';
import { actsOf } from './dist/acts.mjs';

test('the Toll and Resolve are cues, Resolve with four breakers', () => {
  assert.equal(typeof CUES['boss-toll'], 'function');
  assert.equal(typeof CUES['boss-fall'], 'function');
  assert.equal(RESOLVE.breakers.length, 4, 'one breaker for each of the boss\'s things');
  assert.ok(RESOLVE.breakers.every((x, i, a) => !i || x > a[i - 1]));
  assert.ok(TOLL.land > TOLL.decode[1], 'the toll lands after the picture has decoded');
});

test('what a boss held back is a row on its card, with the next kill\'s odds', () => {
  const held = { name: 'Changed Default · Mass Reboot', set: false, was: 6, now: 7 };
  const ev = [{ id: 1, type: 'info', message: 'No unique from CAMSWARM this time. The next kill has a 7% chance.', held }, { id: 2, type: 'victory' }];
  assert.ok(wonBatch(ev, ev[1]).some((e) => e.held), 'it rides on the won batch');
  const row = spoilsOf(ev).find((r) => r.kind === 'odds');
  assert.ok(row);
  assert.equal(row.label, held.name);
  assert.deepEqual(row.odds, held);
  assert.equal(row.sub, 'next kill');
});

test('the entrance, the blackout and the card in the dark are wired', () => {
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  assert.match(app, /feel\.say\('boss-toll'/, 'the Toll in the channel\'s place');
  assert.match(app, /actBreak\.play\(\{ n: 1, of: info\.of/, 'act 1\'s Strip');
  assert.match(app, /voice: 'boss-fall'/, 'Resolve on the winning break');
  assert.match(app, /bd-\$\{i \+ 1\}/, 'four breakers, one class each');
  assert.match(app, /!e\.held\); \/\/ what a kill held back/, 'no toast for it');
  const css = readFileSync(new URL('./dist/style.css', import.meta.url), 'utf8');
  for (const k of ['bd-1', 'bd-2', 'bd-3', 'bd-4', 'bd-card']) assert.match(css, new RegExp(`body\\.${k}`), k);
});

test('every boss in acts has an act 1 name for its entrance strip', () => {
  for (const [id, b] of Object.entries(BOSSES)) {
    if (b.raid || !(b.phases || []).length) continue;
    const fams = b.family ? [b.family] : ['worm', 'ransomware', 'ghostroot'];
    const name = fams.map((f) => actsOf({ boss: id, family: f })?.name).find(Boolean) || b.act1 || b.signature?.name;
    assert.ok(name, id);
  }
});
