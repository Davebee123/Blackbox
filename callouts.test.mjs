// Callouts (the picked *Home*, feel.mjs floatHome) and research on the row (the picked *On the row*, callouts.mjs): what
// each research event says, and that the fight's words are sent to the thing they name.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { researchTag, RT, SWEEP } from './dist/callouts.mjs';
import { CUES } from './dist/cues.mjs';
import { TIER } from './dist/research.mjs';

test('a research tier becomes its tag and voice: News, News, Earned', () => {
  assert.deepEqual(researchTag({ type: 'codex', target: 'a', tier: TIER.decoded }), { kind: 'decoded', word: 'Decoded', voice: 'news' });
  assert.deepEqual(researchTag({ type: 'research', target: 'a', tier: TIER.rule }), { kind: 'rule', word: 'Rule', voice: 'news' });
  assert.deepEqual(researchTag({ type: 'mastered', target: 'a', tier: TIER.mastered }), { kind: 'mastered', word: 'Mastered', voice: 'earned' });
  assert.equal(researchTag({ type: 'codex' }), null, 'no part, no tag');
  assert.equal(researchTag({ type: 'damage', target: 'a' }), null);
  assert.ok(RT.holdGone > RT.holdFade && RT.holdFade > RT.decodedFade, 'the name outlasts its tag');
});

test('the words of a fight rise off what they name', () => {
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  for (const home of ['pips', 'tag', 'chip', 'key', 'sync', 'bar', 'status']) assert.match(app, new RegExp(`home: '${home}'`), home);
  assert.doesNotMatch(app, /'\.hud-bar\.enemy', 'DECODED'/, 'DECODED no longer shares the virus\'s bar with BROKEN');
  assert.match(app, /feel\.add\('break', '\.hud-bar\.enemy', 'BROKEN', at\)/, 'BROKEN keeps the virus\'s bar');
  assert.match(app, /F\.isPhone\(\) \? \{ floatAt: \[`\$\{row\(e\.target\)\} \.bname`, row\(e\.target\)\], home: 'chip' \}/, "on a phone it rises off the part's row, clear of the one-line HUD");
  const feel = readFileSync(new URL('./dist/feel.mjs', import.meta.url), 'utf8');
  assert.match(feel, /function floatHome/);
  const view = readFileSync(new URL('./dist/view.mjs', import.meta.url), 'utf8');
  assert.match(view, /_heldUntil/, 'a breaking row holds its place while its name does');
});

test('the opening read waits for the boot, then sweeps', () => {
  assert.ok(SWEEP.dur > 400 && SWEEP.dur < 900, 'one quick pass');
  assert.equal(typeof CUES['sweep-lock'], 'function');
  assert.equal(typeof CUES['sweep-tick'], 'function');
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  assert.match(app, /case 'telegraph': if \(openRead && e\.source\) \{ openRead\.tells\.push\(e\); break; \}/, 'an opening tell waits');
  assert.match(app, /openingRead\(boot, !!held\)/, 'go() runs it once the boot is under way');
});

test('a broken part keeps its husk; the winning break takes the whole virus', async () => {
  const { HUSK, FINAL } = await import('./dist/virus-art.mjs');
  assert.ok(HUSK.to < HUSK.from && HUSK.to > 0, 'its bits settle dim, and stay');
  assert.ok(FINAL.spread < 1 && FINAL.push > 0, 'the whole virus goes a little faster, pushed out from the hit');
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  assert.match(app, /artHit\(e\.target, e === last \? 'win' : 'break'\)/);
  assert.match(app, /art\.timeScale\(r\)/, 'on the slow motion\'s clock');
});

test('wick\'s first fight tip docks in the board\'s floor', async () => {
  const { TIPS } = await import('./dist/tips.mjs');
  assert.equal(TIPS.find((t) => t.id === 'fight-timeline')?.dock, true);
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  assert.match(app, /classList\.toggle\('dock', dockOn\)/);
});
