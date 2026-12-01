// Rested made visible (docs/demo-plan.md, motivation 2): back from time away, one line says what Rested banked, the
// retainer's pay folded in. The numbers are RESTED's (data.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, hackerOf, tickServices } from './dist/combat.mjs';
import { tickNetwork, BACK_MS } from './dist/invasion.mjs';
import { restedGain } from './dist/data.mjs';
import { retainer } from './dist/mail.mjs';

const T = Date.UTC(2026, 10, 29, 8);
const mk = () => { const s = fresh(); s.tutorialCompleted = true; hackerOf(s).level = 5; s.net = { wall: T, next: null }; s.retainer = { at: T }; return s; };
const away = (s, ms) => [...tickNetwork(s, T + ms), ...tickServices(s, T + ms)];

test('back after a night: one line, Rested banked and the retainer paid', () => {
  const s = mk(), ev = away(s, 14 * 3600000);
  const back = ev.filter((e) => e.type === 'back');
  assert.equal(back.length, 1);
  const got = Math.floor(restedGain(5, 14 * 3600000 - 5000));
  assert.ok(got > 0);
  assert.equal(back[0].rested, got);
  assert.match(back[0].message, new RegExp(`^Back after 14 h: ${got} Rested XP waits to double what your kills earn`), 'waiting, never paid');
  assert.doesNotMatch(back[0].message, /Rested \+/);
  if (retainer(s) > 0) {
    assert.equal(ev.filter((e) => e.type === 'retainer').length, 0, 'the retainer joins the line');
    assert.match(back[0].message, /retainer \+\d+ credits\.$/);
  }
  assert.equal(s.backId, undefined, 'the join is for this tick only');
});

test('a short gap says nothing; logged-on time never banks Rested', () => {
  const s = mk();
  assert.equal(away(s, BACK_MS - 60000).filter((e) => e.type === 'back').length, 0);
  const r = s.rested;
  tickNetwork(s, s.net.wall + 1000);
  assert.equal(s.rested, r);
});
