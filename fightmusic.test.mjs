// Fight music (dist/fightmusic.mjs, soundtrack.mjs): every family has a theme, played a little under the home track.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGHT_THEMES } from './dist/fightmusic.mjs';
import { OPENS } from './dist/families.mjs';
import { THEME_LEVEL, THEME_FADE, MUSIC_VOLUME } from './dist/soundtrack.mjs';

test('every virus family has a fight theme', () => {
  for (const family of Object.keys(OPENS)) {
    const th = FIGHT_THEMES[family];
    assert.ok(th, family);
    assert.equal(typeof th.step, 'function', family);
    assert.ok(th.bpm >= 60 && th.bpm <= 140 && th.gain > 0, family);
  }
});

test('a theme fades in and out over a few seconds, under the home track', () => {
  assert.ok(THEME_FADE >= 2 && THEME_FADE <= 5);
  // The themes are mixed to an RMS of about 0.035 at full level; the home track plays at about 0.0545 × its volume.
  assert.ok(0.035 * THEME_LEVEL < 0.0545 * MUSIC_VOLUME.home);
});

import { createForm, CARRY, THIN, BOSS_THEMES, B_OF } from './dist/fightmusic.mjs';
import { BOOT } from './dist/bootfx.mjs';
import { ACT_BREAK, actBreakMs } from './dist/actbreak.mjs';

test('the borrowers have their own themes now, and floors 1 to 4\'s bosses theirs', () => {
  const stems = { botnet: 'MIRAINET', logicbomb: 'TIMEBOMB', adware: 'POPUPZ', scareware: 'FAKEAV' };
  for (const [id, stem] of Object.entries(stems)) {
    assert.equal(FIGHT_THEMES[id].stem, stem, id);
    assert.ok(B_OF[id], `${id} has its own B section`);
  }
  assert.deepEqual(Object.keys(BOSS_THEMES).sort(), ['byzantine', 'recursion', 'relayking', 'shakedown']);
  for (const id of Object.keys(BOSS_THEMES)) assert.equal(FIGHT_THEMES[id], BOSS_THEMES[id], `${id} plays its own`);
  assert.equal(FIGHT_THEMES.scareware.trim, 3.2, 'FAKEAV trimmed up to the others\' level');
});

test('Form: 32 bars (A, A2, B, a break, a turn), a crash on each section, no fills in the break; each act from bar 1, a semitone up', () => {
  const f = createForm('ransomware', 7), bars = Array.from({ length: 32 }, () => f.next(0.8));
  assert.deepEqual(bars.map((b) => b.sec).join(' '), ['A', 'A2', 'B', 'BK', 'TN'].flatMap((x, i) => Array([8, 8, 8, 4, 4][i]).fill(x)).join(' '));
  for (const b of bars) {
    if (b.secBar === 0 && b.n > 0) assert.ok(b.extras[0].length, `a crash on ${b.sec}`);
    if (b.sec === 'BK') assert.equal(b.fill, null, 'the break has no fill');
    if (b.sec === 'BK') assert.equal(b.heat(0.9), 0, 'the break drops to heat 0');
  }
  assert.ok(bars.some((b) => b.fill), 'fills, from the theme\'s own drums');
  assert.equal(bars[8].tr.pad, 12, 'A2 revoices: the pad an octave up');
  assert.equal(bars[16].steps[0][0][0], B_OF.ransomware.bars[0] * 16, 'B plays the theme\'s bars reordered');
  assert.ok(bars[16].steps[0][0][1].has('drums'), 'half time when hot: the drums give way to a half-time kick and snare');
  f.newAct();
  const a2 = f.next(0.5);
  assert.equal(a2.sec, 'A'); assert.equal(a2.n, 0); assert.equal(a2.tr.bass, 1, 'act 2: a semitone up');
  f.newAct();
  assert.equal(f.next(0.5).tr.keys, 2, 'act 3: two');
});

test('Carry lands bar 1 with the boot\'s board; Thin under a quarter; the strip\'s length is the act break\'s', () => {
  assert.equal(CARRY.virus * 1000, BOOT.virus);
  assert.equal(CARRY.board * 1000, BOOT.board);
  assert.equal(THIN.under, 0.25);
  assert.ok(actBreakMs({ refill: true }) / 1000 - (ACT_BREAK.gap + ACT_BREAK.hold) / 1000 > 1, 'a refill leaves the riser its tail');
});

test('the opening strip: the theme lands on bar 1 after it, in act 1\'s own key', () => {
  const f = createForm('relayking', 3);
  f.next(0.2); f.next(0.2);
  f.restart();
  const b = f.next(0.2);
  assert.equal(b.n, 0); assert.equal(b.sec, 'A'); assert.equal(b.tr.bass, 0, 'no step up for the opening');
});


import { heatOf } from './dist/sprawlfight.mjs';
import { themeFor } from './dist/soundtrack.mjs';

test("the Sprawl's own fight themes: Far away woken, on a clean bus, in a form without fills, chosen on floor 1", () => {
  for (const [id, stem] of [['ransomware@1', 'LOCKDOWN'], ['worm@1', 'SPREAD'], ['ghostroot@1', 'WHISPER']]) {
    const th = FIGHT_THEMES[id];
    assert.equal(th.stem, stem); assert.equal(th.bpm, 120, 'twice Far away'); assert.ok(th.clean && th.plain, id);
    const f = createForm(id, 1);
    for (let n = 0; n < 32; n++) { const bar = f.next(0.9); assert.equal(bar.fill, null, `${id}: no fills`); assert.ok(bar.extras.every((e) => e.length === 0), `${id}: no crash or riser`); }
  }
  assert.equal(heatOf(0.15), 0, 'a fresh virus: Far away'); assert.equal(heatOf(1), 1);
  assert.equal(themeFor({ family: 'worm', floor: 1 }), 'worm@1');
  assert.equal(themeFor({ family: 'worm', floor: null, room: 1 }), 'worm@1', "the run's floor where the look is off");
  assert.equal(themeFor({ family: 'worm', floor: 2 }), 'worm');
  assert.equal(themeFor({ family: 'trojan', floor: 1 }), FIGHT_THEMES.trojan ? 'trojan' : null, 'no Sprawl theme: its own');
  assert.equal(themeFor({ family: 'worm', boss: 'relayking', floor: 1 }), 'relayking', "a boss keeps its own");
});
