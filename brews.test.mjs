// Brews (brews.mjs, brews.css): an armed skill's key plays its brew until you fire it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brewMarkup, hasBrew } from './dist/brews.mjs';
import { ABILITIES, SPIKE } from './dist/data.mjs';
import { fresh, command, selectEncounter } from './dist/combat.mjs';
import { trayMarkup } from './dist/view.mjs';

const css = readFileSync(new URL('./dist/brews.css', import.meta.url), 'utf8');

test('every fight ability has a brew, Spike one for each class\'s word', () => {
  assert.deepEqual(Object.keys(ABILITIES).filter((id) => !hasBrew(id, 'bash')), []);
  for (const { word } of Object.values(SPIKE)) assert.ok(hasBrew('spike', word), word);
  assert.notEqual(brewMarkup('spike', 'ban'), brewMarkup('spike', 'ping'), 'each class its own');
});

test('a brew\'s markup is built once, the same every time, every class bw-*, and styled', () => {
  for (const id of Object.keys(ABILITIES)) {
    const html = brewMarkup(id, 'bash');
    assert.equal(html, brewMarkup(id, 'bash'), id);
    assert.match(html, /^<span class="bw-stage bw-[\w-]+" aria-hidden="true">/, id);
    assert.doesNotMatch(html, /class="(?:[^"]*\s)?(?!bw-)[\w-]+/, `${id}: a class without bw-`);
    const key = html.match(/class="bw-stage (bw-[\w-]+)"/)[1];
    assert.ok(css.includes(`.${key} `), `${id}: ${key} has its rules`);
  }
});

test('brews animate transform and opacity only, every animation named by its batch', () => {
  const ok = ['transform', 'opacity', 'translate', 'scale', 'rotate'];
  for (const m of css.matchAll(/@keyframes ([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) {
    assert.match(m[1], /^b\d-/, m[1]);
    for (const d of m[2].matchAll(/\{([^{}]*)\}/g)) for (const decl of d[1].split(';')) { const p = decl.split(':')[0].trim(); if (p) assert.ok(ok.includes(p), `${m[1]}: ${p}`); }
  }
  const defined = new Set([...css.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]));
  for (const m of css.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)) for (const w of m[1].match(/b\d-[\w-]+/g) || []) assert.ok(defined.has(w), `${w} is defined`);
  const allowed = new Set(['ability', 'armed', 'brewing', 'ico', 'name']);
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '');
  for (const m of rules.matchAll(/([^{}]+)\{/g)) for (const c of m[1].match(/\.[a-zA-Z][\w-]*/g) || []) assert.ok(c.startsWith('.bw-') || allowed.has(c.slice(1)), `${m[1].trim()}: ${c} is not bw-*`);
});

test('the armed key plays its brew; no other key does, nor a queued one', () => {
  const s = fresh(); s.hackers = { breaker: { level: 8, xp: 0 } }; selectEncounter(s, 'cryptjack', 7, { level: 6 }); command(s, 'engage');
  const key = (html, id) => html.match(new RegExp(`<button[^>]*data-ability="${id}"[^]*?</button>`))[0];
  const html = trayMarkup(s, null, { slots: true, armed: 'overload' });
  assert.match(key(html, 'overload'), /class="ability[^"]*\barmed\b/);
  assert.match(key(html, 'overload'), /<span class="bw-stage bw-ovl"/);
  assert.match(key(html, 'overload'), /you\|Armed: Enter or its key fires it/);
  assert.equal((html.match(/bw-stage/g) || []).length, 1, 'one brew on the bar');
  assert.doesNotMatch(trayMarkup(s, null, { slots: true }), /bw-stage/, 'nothing armed: no brew');
  const off = key(trayMarkup(s, null, { slots: true, armed: 'overload', brews: false }), 'overload');
  assert.match(off, /class="ability[^"]*\barmed\b/, 'Brews off: the key still lights');
  assert.doesNotMatch(off, /bw-stage|brewing/, 'and plays nothing');
  const index = readFileSync(new URL('./dist/index.html', import.meta.url), 'utf8'), app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  assert.match(index, /<link rel="stylesheet" href="brews.css">/);
  assert.match(app, /V\.trayMarkup\(s, selected, \{ slots: !F\.isPhone\(\), armed: armedShown = armedNow\(\), brews: gfx\(\)\.brews && canMove\(\) && fxLevel\(\) !== 'minimal' \}\)/, 'the app tells the tray what is armed');
});
