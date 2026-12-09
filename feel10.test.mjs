// The feel build (round 10): how a fight feels. The picks the designer made by playing each take: the picture's
// Recoil, the Heavy blow on you, the Slam, the key's Recoil, the Flinch, the Charge, the Gate, the Draw back, the Pulse,
// the Back, the act going dark, the cut to spoils and a phone's Weighted hit. Pure parts are tested here; the rest is
// held to its place in the source (it runs on the page).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sizeOf, shakeOf, hurtPower } from './dist/lash.mjs';
import { recoilPx } from './dist/virus-art.mjs';

const src = (f) => readFileSync(new URL(`./dist/${f}`, import.meta.url), 'utf8');

test('the Recoil: the picture is knocked by the hit\'s share, 5 to 25 px at desktop size, a crit 1.35 times', () => {
  const w = 460;
  assert.ok(Math.abs(recoilPx(w, 0, false) - 5.5) < 0.1, 'a graze: about 5 px');
  assert.ok(Math.abs(recoilPx(w, 1, false) - 26.2) < 0.2, 'all of the part: about 25 px');
  assert.ok(recoilPx(w, 0.5, false) > recoilPx(w, 0.2, false), 'bigger for a bigger share');
  assert.ok(Math.abs(recoilPx(w, 0.5, true) / recoilPx(w, 0.5, false) - 1.35) < 1e-9, 'a crit 1.35 times');
  assert.ok(recoilPx(45, 0, false) >= 2 && recoilPx(45, 1, false) >= 6, 'a phone\'s thumbnail moves 2 to 6 px at least');
  assert.equal(recoilPx(1200, 1, false), recoilPx(460, 1, false), 'a wide picture throws no further than 460 px\'s');
  const art = src('virus-art.mjs');
  assert.match(art, /canvas\.animate\(\[/, 'one transform animation on the canvas a hit');
  assert.match(art, /freezeUntil/, 'the picture holds its contact frame for the hit-stop');
  assert.match(src('app.js'), /art\.hit\(tgt, result, \{ share: c\.power, stop: played\?\.stop \|\| 0, contact: true \}\)/, 'played on the effect\'s contact');
});

test('the Heavy: a blow reads by its share on to half your bar, and 35% or more prints 2.3 and shakes 1.5 times', () => {
  assert.equal(hurtPower(0), 0);
  assert.equal(hurtPower(0.5), 1);
  assert.equal(hurtPower(0.9), 1);
  assert.ok(hurtPower(0.55) === 1 && hurtPower(0.2) < hurtPower(0.4), 'a −20 and a −40 no longer read alike');
  assert.ok(1 + hurtPower(0.5) * 1.3 === 2.3, 'prints up to 2.3');
  const app = src('app.js');
  assert.match(app, /top = frac >= 0\.35/, 'a blow of 35% or more is the heavy one');
  assert.match(app, /shake\(P, heavy, aim, top \? 1\.5 : 1\)/, 'aimed along the strike, 1.5 times as far');
  assert.match(app, /onShow: blow, hold: top/, 'the tear, the shake and its contact sound go up with the number');
  const one = shakeOf({ power: 1 }), shook = (more) => ({ px: one.px * more, ms: Math.round(one.ms * (more > 1 ? 1 + (more - 1) * 0.8 : 1)) });
  assert.ok(shook(1.5).px === one.px * 1.5 && shook(1.5).ms > one.ms, 'farther and longer');
  const soak = sizeOf({ mode: 'soak' });
  assert.ok(soak.strands === 1 && soak.bits === 0 && soak.travel === 150, 'a soak: one strand that stops short');
  assert.match(src('style.css'), /\.fx-soak \{[^}]*var\(--you\)/, 'its ring is the player\'s teal');
});

test('the Slam: a big number drops on the part, the breaking hit prints at least 2.1, no BROKEN word', () => {
  const app = src('app.js'), feel = src('feel.mjs'), css = src('style.css');
  assert.match(app, /if \(breaking\) size = Math\.max\(size, 2\.1\)/);
  assert.match(feel, /k >= 0\.45 \? 'pop-big' : 'pop-small'/, 'big at 45% of the part or more');
  assert.match(css, /@keyframes fx-slam \{ 0% \{ opacity: 1;/, 'visible from its first frame');
  assert.doesNotMatch(app, /'BROKEN'/, 'the dissolve says it: no BROKEN word');
  assert.match(app, /jelly\(e\.target, 'break'\)/);
  assert.match(app, /jelly\(e\.target, 'patch'\)/);
  assert.match(app, /const k = 1\.6;/, 'the ◆ jelly 1.6 times as hard');
  assert.match(src('sound.mjs'), /share != null \? clamp01\(share\)/, 'the plain hit voice by the part\'s share');
});

test('the Recoil on the key: a deep press, a kick past 1.04 that settles, a teal outline, the buzzes and a firm nope', async () => {
  const { PRESS, HEAVY, drainOf, READY } = await import('./dist/keysfx.mjs');
  assert.ok(PRESS.down.transform.includes('scale(0.94)') && PRESS.buzzDown === 8, 'a deep press, an 8 ms buzz');
  const k = PRESS.kick(false), kh = PRESS.kick(true);
  assert.ok(k.some((f) => /scale\(1\.04\)/.test(f.transform)), 'overshoots to 1.04');
  assert.ok(kh.length === k.length + 1, 'a heavy one bounces twice');
  assert.deepEqual([PRESS.fireBuzz(false), PRESS.fireBuzz(true)], [12, [12, 30, 18]]);
  assert.ok(PRESS.shake === 4 && HEAVY.has('overload'));
  assert.match(src('style.css'), /\.key-ghost \{[^}]*var\(--you\)/, 'the outline is the player\'s teal');
  assert.match(src('cues.mjs'), /'nope-firm'\(P, t\) \{ P\.voice\('nope', t, \{\}, -5\); \}/);
  // the Charge
  assert.equal(drainOf(3, 0), 1); assert.equal(drainOf(1, 0.5), 0.5); assert.ok(Math.abs(drainOf(2, 0.5) - 0.75) < 1e-9);
  assert.equal(drainOf(0, 0.3), 0);
  assert.ok(READY.gap === 90 && READY.pop.some((f) => /1\.06/.test(f.transform)), 'pops 1.06 after the numbers');
  assert.match(src('cues.mjs'), /'opening-mid': palette\('opening', -3\)/, 'the Glint 3 dB down');
  assert.match(src('style.css'), /\.ability \.cd-fill \{ transform-origin: right center; transition: none; \}/);
});

test('the Flinch: the aimed part pulls back, the camera steps 2 px as the order leaves; a phone\'s picked key teal', async () => {
  const { FLINCH } = await import('./dist/virus-art.mjs');
  assert.deepEqual([FLINCH.ms, FLINCH.kick, FLINCH.kickMs], [260, 2, 170]);
  assert.match(src('app.js'), /art\.aim\(aimPreview\?\.target \|\| null\)/);
  assert.match(src('phone.css'), /\.ability\.ph-picked \{ border-color: var\(--you\)/);
});

test('the Gate: the Sync Window\'s edges down the board, under the window, the playhead gold and 3 px inside', async () => {
  const css = src('style.css');
  assert.match(css, /\.board\.sync-gate [^{]*::before \{[^}]*left: calc\(7px \+ var\(--sw-at\) \* \(100% - 14px\)\)/, 'under the window in the Now header\'s bar');
  assert.match(css, /\.board\.sync-gate\.sync-live \{ --band-line: var\(--next\); \}/);
  assert.match(css, /\.board\.sync-gate\.sync-live [^{]*\{ background-size: 3px 100%; \}/);
  // the playhead runs where the bar runs: 7 px in from each side of a Now cell's padding box (+1 for the 2 px line's middle)
  const at = (f, P, ns = 1) => { const m = /calc\(([\d.]+)% \+ (-?[\d.]+)px\)/.exec(bandAtOf(f, ns)); return (+m[1] / 100) * (P - 2) + +m[2] + 1; };
  const { bandAt: bandAtOf } = await import('./dist/keysfx.mjs');
  for (const f of [0, 0.4, 1]) assert.ok(Math.abs(at(f, 155) - (7 + f * (155 - 14))) < 0.2, `f ${f}`);
  for (const f of [0, 0.5, 1]) assert.ok(Math.abs(at(f, 620, 0.25) - (7 + f * (155 - 14))) < 0.6, `a spanning row, f ${f}`);
});

test('the Draw back: a told charge sits back in the picture a step a turn, further the bigger its price; its race at NOW', async () => {
  const { windAt, drawBack } = await import('./dist/virus-art.mjs');
  const w = { from: 0, to: 1, t0: 0 };
  assert.equal(windAt(w, 0), 0); assert.equal(windAt(w, 420), 1); assert.ok(windAt(w, 210) > 0.5, 'eased out over 420 ms');
  assert.ok(drawBack(1, 1) < drawBack(0, 1) && drawBack(0, 1) < 0, 'further back nearer NOW, and back (negative reach)');
  assert.ok(drawBack(1, 1) < drawBack(1, 0.35), 'further the bigger its price');
  const app = src('app.js');
  assert.match(app, /const RACE = \{ at: 1000, dur: 1500 \};/, 'a 1.5 s race a second after the NOW turn');
  assert.match(app, /if \(turn && tellRace\) \{ tellRace\.cut\(\); tellRace = null; \} \/\/ your order cuts the race/);
  assert.doesNotMatch(app, /dur: Math\.max\(0\.4, left \/ 1000\)/, 'no longer only in the clock\'s last 1.5 s');
});

test('the Pulse: your bar breathes under a quarter; near the kill the playhead steps brighter and wider', () => {
  const css = src('style.css');
  assert.match(css, /body\.arc-low \.hud-bar\.mine \.bigbar > span:first-child \{ animation: arc-breathe 1\.6s ease-in-out infinite; \}/);
  assert.match(css, /@keyframes arc-breathe \{ 0%, 100% \{ opacity: 1; \} 50% \{ opacity: 0\.42; \} \}/, 'opacity only');
  assert.match(css, /body\.arc-end \.board \{ --band:/);
  assert.match(src('app.js'), /const end = on && \(left <= 0\.3 \|\| parts\.filter\(\(p\) => p\.integrity > 0\)\.length === 1\)/);
});

test('the Back: bars slide past and settle by transform, their figure exact; numbers pop past their size; chips and spoils rows overshoot', () => {
  const app = src('app.js'), css = src('style.css');
  assert.match(app, /const BACK = \{ ms: 420, easing: 'cubic-bezier\(\.34,1\.56,\.64,1\)'/);
  assert.match(app, /el\.style\.width = w;/, 'the bar\'s value is written whole; only its motion overshoots');
  assert.match(app, /num\.innerHTML = `\$\{hp\}<small>/, 'the figure is the value');
  assert.match(css, /\.bigbar span \{ transition: none; \}/, 'no width transition (layout) in a fight');
  assert.match(css, /@keyframes fx-rise-back \{ 0% \{ opacity: 1;/, 'a number visible from its first frame');
  assert.match(app, /\{ duration: BACK\.chipMs, easing: BACK\.chip \}/);
  assert.match(css, /\.sp-xp, \.sp-level, \.sp-row \{ animation-name: sp-line-back;/);
});

test('Act goes dark: a 28 px quake in slow motion, the segment flares dark, the parts and the bar come back with the Strip', async () => {
  const { ACT_END, ACT_BREAK, figureAt } = await import('./dist/actbreak.mjs');
  assert.deepEqual([ACT_END.quake, ACT_END.quakeMs, ACT_END.from, ACT_END.flare], [28, 600, 120, 320]);
  assert.equal(ACT_END.len, ACT_BREAK.row * 4 + ACT_BREAK.fill, 'the bar fills over four rows\' time');
  assert.equal(figureAt(-1700, 738), 0, 'the figure reads 0 through the breath');
  assert.equal(figureAt(ACT_END.from, 738), 0);
  assert.equal(figureAt(ACT_END.from + ACT_END.len, 738), 738, 'full as the parts are back');
  assert.ok(ACT_END.from + ACT_END.len < ACT_BREAK.hold, 'back while the Strip still shows');
  const app = src('app.js');
  assert.match(app, /else if \(e === actEnd\) \{ slowmo\(\); actBreak\.flare\(\); \}/);
  assert.match(app, /if \(an\.id !== 'actbreak'\) an\.playbackRate = r;/, 'the act break keeps its own clock under the slow motion');
  assert.match(app, /actBreak\.rehold\(\);/, 'a render mid-hold puts the held figure back');
});

test('Cut to spoils: the winning break shows its numbers only, the card once the slow motion and the dissolve end', () => {
  const app = src('app.js'), feel = src('feel.mjs');
  assert.match(app, /if \(last\) feel\.wordless\(true\);/);
  assert.match(feel, /if \(wordless && label && typeof kind === 'string' && kind !== 'break' && !\/\\d\/\.test\(label\)\) return;/);
  assert.match(app, /: Math\.max\(Math\.max\(delay\(won\), split\.total\) \+ SLOW\.dur, drained\)\); \}/, 'no 900 ms pad; and never before the last bar has drained');
  assert.match(app, /cutTo\(\(\) => \{[^]*?\}, bossFall\)/, 'the card waits for the last part\'s bits to finish (a boss keeps its Blackout)');
});

test('a phone\'s Weighted hit: the flash by the share, the whole row from a third, a big number held at its peak', () => {
  const app = src('app.js'), css = src('style.css');
  assert.match(app, /const el = k >= 0\.35 \? rowEl : rowEl\.querySelector\('\.part-top'\) \|\| rowEl/);
  assert.match(app, /const peak = 0\.14 \+ 0\.42 \* k;/);
  assert.match(app, /duration: 260 \+ 420 \* k/);
  assert.match(css, /\.ph-flash \{[^}]*mix-blend-mode: screen;/);
  assert.match(css, /@keyframes ph-rise-h2 \{ 0%, 14% \{/, 'held about 160 ms on the biggest');
  assert.match(src('feel.mjs'), /f\.style\.setProperty\('--pop', \(1\.3 \+ 0\.8 \* k\)\.toFixed\(2\)\)/);
});

test('the Trail: a part\'s lost chunk holds white and drains into the bar\'s new end, by the hit\'s size', () => {
  const app = src('app.js');
  const trailOf = (lost, crit = false, broke = false) => Math.min(1, Math.pow(Math.min(1, lost / 0.6), 0.7) * (crit ? 1.3 : 1) + (broke ? 0.15 : 0));
  assert.match(app, /export const trailOf = \(lost, crit = false, broke = false\) => Math\.min\(1, Math\.pow\(Math\.min\(1, lost \/ 0\.6\), 0\.7\) \* \(crit \? 1\.3 : 1\) \+ \(broke \? 0\.15 : 0\)\);/);
  assert.ok(trailOf(0.03) < 0.15 && trailOf(0.6) === 1, 'a 3 and a 300 read differently');
  assert.ok(trailOf(0.2, true) > trailOf(0.2) && trailOf(0.2, false, true) > trailOf(0.2));
  assert.match(app, /const hold = 90 \+ 260 \* f, drain = 320 \+ 360 \* f;/);
  assert.match(app, /\{ transform: 'scaleX\(0\)', opacity: 0\.5 \}/, 'drained by transform, never width');
  assert.match(app, /partTrail\(e, held\.has\(e\.target\)/, 'on the hit\'s beat, from the bar\'s own step');
  assert.match(src('style.css'), /\.part-trail \{[^}]*transform-origin: left center;/);
});

test('the Snap: a mid-fight jack out tears the fight up and off as the map lurches in, then the Jacked out card', async () => {
  const app = src('app.js');
  assert.match(app, /export const SNAP = \{ out: 160, land: 160, settle: 340, card: 460, ring: 460 \};/);
  assert.match(app, /transform: 'translateY\(-18%\) scale\(1\.14\)', opacity: 0/, 'up 18%, to 1.14, gone in 160 ms');
  assert.match(app, /transform: 'translateY\(-4px\) scale\(1\.004\)'/, 'the map overshoots 4 px and settles');
  assert.match(app, /case 'jacked-out': \{ if \(events\.some\(\(x\) => x\.type === 'fled'\)\) \{ snapOut\(e, events\); break; \}/);
  assert.match(app, /if \(!dialFx\(\) \|\| !fightEl \|\| fightEl\.hidden \|\| module !== 'combat'\) \{ go\('map', true\); sound\(\); return card\(0\); \}/, 'Motion or Screen effects off: the sound and the card at once');
  assert.match(app, /snapHold\(\) \|\| playtest/, 'wick waits for the card');
  assert.match(app, /showGain\(away \? 'While you were away' : 'Jacked out', name, \[\.\.\.\(away \|\| \[\]\), \.\.\.rows\], false, lead \+ keptMarkup\(e\.gains, 'jack out'\)\)/);
  assert.match(src('sound.mjs'), /'yank-snap': \{ room: 0\.1, play\(ctx, out, t, o, S\) \{\n    S\('relay', 0,[^\n]*\n    S\('whoosh', 0,[^\n]*\n    S\('plate-l', 0\.15,/, 'the relay over a whoosh, the plate at 150 ms');
  assert.match(app, /feel\.say\('latch', null, SNAP\.land\)/, 'the Latch at 160 ms');
  const { keptMarkup } = await import('./dist/recap.mjs');
  assert.match(keptMarkup([{ kind: 'credits', qty: '+140', text: '140 credits' }], 'jack out'), /Banked with the jack out/);
});
