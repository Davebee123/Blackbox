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
  assert.match(back[0].message, new RegExp(`^Back after 14 h: Rested \\+${got.toLocaleString('en-US')} XP[.,]`), 'waiting, never paid');
  if (retainer(s) > 0) {
    assert.equal(ev.filter((e) => e.type === 'retainer').length, 0, 'the retainer joins the line');
    assert.match(back[0].message, /, Halcyon retainer \+[\d,]+ credits\.$/);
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

test('back with an invader at HOME: the event names it and what it has chipped so far, for the card\'s red last row', async () => {
  const { backRows } = await import('./dist/view.mjs');
  const s = mk();
  s.invasion = { id: 'inv-t', name: 'GHOSTROOT v2', state: 'breach', chipped: 11.6, homeFor: 0, left: 0 };
  const back = away(s, 3 * 3600000).find((e) => e.type === 'back');
  assert.deepEqual(back.invader, { name: 'GHOSTROOT v2', chipped: 12 });
  const rows = backRows(back);
  assert.deepEqual([rows.at(-1).kind, rows.at(-1).label, rows.at(-1).qty], ['home', 'GHOSTROOT v2 at HOME', '−12'], 'red, last, with its chip');
  const s2 = mk();
  s2.invasion = { id: 'inv-u', name: 'GHOSTROOT v2', state: 'travel', left: 9e9 };
  assert.equal(away(s2, 3 * 3600000).find((e) => e.type === 'back').invader, null, 'on its way: no row');
});
