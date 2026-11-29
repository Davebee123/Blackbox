// Keyed aiming (app.js armedSkill, aimStep, armedKey): a skill's number arms it, ↑ ↓ and Tab walk its aim through the
// parts in the board's order, the aimed row lit; Enter or its number again fires it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fresh, command, selectEncounter, suggestions, parse, livingParts } from './dist/combat.mjs';
import { boardMarkup } from './dist/view.mjs';

const start = (cls = 'breaker') => { const s = fresh(); s.loadout.archetype = cls; s.hackers = { [cls]: { level: 50, xp: 0 } }; selectEncounter(s, 'cryptjack', 7, { level: 6 }); command(s, 'engage'); return s; };
const lit = (html) => html.split('<button').filter((b) => /^[^>]*class="brow bpart[^"]*\bselected\b/.test(b)).map((b) => b.match(/data-target="([^"]+)"/)[1]);

test('the aimed part\'s row is lit, over a part picked before', () => {
  const s = start(), [a, b] = livingParts(s).map((p) => p.id);
  assert.deepEqual(lit(boardMarkup(s, a)), [a], 'a picked part');
  assert.deepEqual(lit(boardMarkup(s, a, { target: b, ability: 'overload', ok: true, why: '', text: `overload ${b}` })), [b], 'the aim wins while a skill is armed');
});

test('the aim walks the parts in the board\'s order; a skill for attacks walks only the attackers', () => {
  const s = start();
  assert.deepEqual(suggestions(s, 'overload ').map((x) => x.split(' ')[1]), livingParts(s).map((p) => p.id), 'every living part, top to bottom');
  assert.ok(parse(s, 'overload')?.target, 'armed with no part named, it aims at the part it would hit');
  const b = start('bastion');
  const att = suggestions(b, 'throttle ').map((x) => x.split(' ')[1]);
  assert.ok(att.length && att.every((id) => livingParts(b).find((p) => p.id === id).attack), 'Throttle: parts with an attack');
});

test('↑ ↓ and Tab go to the aim first; a number on an armed skill fires or swaps it', () => {
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  const keys = app.slice(app.indexOf("$('command-input').addEventListener('keydown'"));
  assert.ok(keys.indexOf('aimStep(') > 0 && keys.indexOf('aimStep(') < keys.indexOf("if (e.key === 'Tab') {"), 'Tab aims before it completes');
  assert.ok(keys.indexOf('aimStep(') < keys.indexOf('historyIndex = Math.max'), '↑ ↓ aim before they browse history');
  assert.match(keys, /historyIndex < 0\)\) && aimStep/, 'browsing history, ↑ ↓ go on through it');
  assert.match(keys, /armedKey\(input, keyMap/, 'a number on an armed skill');
  assert.match(app, /if \(id === was\) \{ \$\('command-form'\)\.requestSubmit\(\)/, 'its own number fires it');
});

// The bar's every key (view.mjs trayMarkup slots): 11 on a desktop from level 1; a phone shows the keys you have.
import { trayMarkup } from './dist/view.mjs';
const caps = (html) => [...html.matchAll(/<kbd class="kc"[^>]*>([^<]+)<\/kbd>/g)].map((m) => m[1]);
test('a desktop\'s fight bar shows all 11 keys from level 1', () => {
  const s = start(); s.hackers.breaker.level = 2;
  const html = trayMarkup(s, null, { slots: true });
  assert.deepEqual(caps(html), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'], 'every key, in order');
  assert.equal((html.match(/class="ability empty"/g) || []).length, 5, 'keys 4 to 8 empty');
  assert.match(html, /class="ability closed"[^>]*Key 9: Opens at level 22[^]*?Lv 22/, 'key 9 opens at 22');
  assert.match(html, /class="ability ghost" title="Flood: Unlocks at level 3\."><kbd class="kc"[^>]*>3</, 'the next skill faint on the key it will take');
  assert.match(html, /class="ability ghost" title="SIGINT: Unlocks at level 10\."><kbd class="kc"[^>]*>-</, 'SIGINT faint on −');
  assert.equal(caps(trayMarkup(s)).length, 2, 'a phone: the keys you have');
  s.hackers.breaker.level = 30;
  const full = trayMarkup(s, null, { slots: true });
  assert.equal(caps(full).length, 11, 'still eleven keys');
  assert.doesNotMatch(full, /ability closed/, 'level 30: every key open');
});
