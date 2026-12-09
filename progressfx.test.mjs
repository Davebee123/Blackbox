// An ability's next tier on the fight card and the Toolkit's Tier bar (the picked *On the card*), and daemons in
// violet (the picked *Faces*): what the card says, the short triggers, and that the board's faces never blink.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spoilsOf } from './dist/view.mjs';
import { shortWhen } from './dist/daemons-view.mjs';
import { daemonOf, faceOf } from './dist/daemonfx.mjs';
import { fresh, selectEncounter, command, resolveCycle } from './dist/combat.mjs';
import { thresholdsOf, MASTERY } from './dist/mastery.mjs';

test('an ability\'s next tier is the fight card\'s last row; a daemon caught leads it', () => {
  const rows = spoilsOf([
    { id: 1, type: 'loot' },
    { id: 2, type: 'mastery', ability: 'crack', cls: 'breaker', tier: 2, message: 'Crack: Mastery 2.' },
    { id: 3, type: 'drop', daemon: 'mender', level: 24, had: 20, message: '' },
  ]);
  assert.equal(rows[0].kind, 'daemon', 'the catch first');
  assert.deepEqual(rows[0].up, [15, 19], '▲ its number at your level → at the new one');
  assert.equal(rows.at(-1).kind, 'mastery', 'the tier last');
  assert.equal(rows.at(-1).qty, 'II');
  assert.equal(rows.at(-1).label, 'Crack');
});

test('a tier reached in a fight is a quiet event', () => {
  const s = fresh(); MASTERY.on = true; // switched off for now; the event when it's on
  selectEncounter(s, 'random', 3, { level: 3 });
  command(s, 'engage');
  s.mastery = { uses: { [s.loadout.archetype]: { spike: thresholdsOf('spike')[2] - 1 } }, pick: {} };
  const t = s.encounter.virus.parts.find((p) => p.integrity > 0);
  command(s, `spike ${t.id}`);
  resolveCycle(s);
  const ev = s.logs.filter((e) => e.type === 'mastery');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].tier, 2);
});

test('a triggered daemon\'s row says its trigger in a few words', () => {
  assert.equal(shortWhen('canary'), 'below half · once');
  assert.equal(shortWhen('breakpoint'), 'on an interrupt');
  assert.equal(shortWhen('sweeper'), 'every 4 cycles');
});

test('a daemon wears its Roster face on the board, and it never blinks there', () => {
  assert.equal(daemonOf({ type: 'damage', src: 'daemon', via: 'Sweeper' }), 'sweeper');
  assert.equal(daemonOf({ type: 'status', daemon: 'canary' }), 'canary');
  assert.equal(daemonOf({ type: 'damage', via: 'Sweeper' }), null, 'only a daemon\'s own hit');
  assert.match(faceOf('sweeper'), /class="spr still"/);
  const css = readFileSync(new URL('./dist/style.css', import.meta.url), 'utf8');
  assert.match(css, /\.spr\.still \.spr-a, \.spr\.still \.spr-b \{ animation: none; \}/, 'the 7-second blink stays on the Roster');
  const view = readFileSync(new URL('./dist/view.mjs', import.meta.url), 'utf8');
  assert.match(view, /intent daemon faced.*spriteHtml\(id, \{ size: 4, cls: 'still' \}\)/);
});
