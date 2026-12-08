import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, selectEncounter } from './dist/combat.mjs';
import { boardMarkup } from './dist/view.mjs';
import { partStatuses, statusChips, PART_STATUS } from './dist/part-status.mjs';
import { GLYPHS } from './dist/glyphs.mjs';

const start = () => { const s = fresh(); s.hackers = { breaker: { level: 30, xp: 0 } }; selectEncounter(s, 'cryptjack', 7, { level: 6 }); command(s, 'engage'); return s; };
const row = (s, id) => boardMarkup(s).split('data-target="').find((r) => r.startsWith(id + '"'));

test('a part\'s statuses are chips with the cycles left, in place of the worded tags', () => {
  const s = start(), e = s.encounter, [p, q] = e.virus.parts;
  p.exposedUntil = e.cycle + 1; p.bkRot = { until: e.cycle + 2 }; p.jammedUntil = e.cycle + 3;
  e.burns.push({ target: q.id, damage: 12, left: 3, name: 'Inject' });
  e.helpers.push({ target: q.id, damage: 6, left: 2 }, { target: q.id, damage: 5, left: 2 });
  assert.deepEqual(partStatuses(s, p).map((x) => [x.k, x.n]), [['exposed', 2], ['jammed', 0], ['rotting', 3]], 'table order; Jammed shows no number');
  const r = row(s, p.id);
  assert.match(r, /class="pmark m-exposed"[^>]*data-tt-kind="Status"[^>]*title="Exposed: Hits on it/);
  assert.match(r, /m-exposed[^]*?<i>2<\/i>/, 'its cycles left on the corner');
  assert.doesNotMatch(r, /exposed 2|rotting 3/i, 'no worded tag');
  assert.match(boardMarkup(s), new RegExp(`class="brow bpart[^"]*m-exposed[^"]*" data-target="${p.id}"`), 'the row still carries the key (Exposed hatches the bar)');
  const c = statusChips(s, q);
  assert.match(c, /m-burn t-burn[^>]*title="Inject: Deals 12 damage to it every cycle\."[^>]*><svg[^]*?<i>3<\/i>/);
  assert.match(c, /m-helper t-daemon[^>]*title="Helpers: 2 of your helpers deal 11 damage to it every cycle\."/);
});

test('the head reads name, then ◆ and Integrity on one line', () => {
  const s = start(), r = row(s, 'encryptor');
  assert.match(r, /<span class="part-name">[^]*?<i class="pt-br"><\/i><span class="chits"[^]*?<span class="part-hp">/);
});

test('every status has its glyph and a tooltip that leads with a verb and stays short', () => {
  const s = start(), p = s.encounter.virus.parts[0];
  for (const [k, d] of Object.entries(PART_STATUS)) {
    assert.ok(GLYPHS[d.g], `${k}: glyph ${d.g}`);
    const tip = d.tip(s, p, s.encounter);
    assert.ok(tip.split(/(?<=\.) /).every((x) => x.split(' ').length <= 25), `${k}: sentences of 25 words or fewer`);
    assert.ok(tip.split(' ').length <= 40, `${k}: 40 words in all`);
  }
  for (const k of ['st-stress', 'st-buckled', 'st-infested', 'st-swarmed']) assert.ok(GLYPHS[k], `${k}: drawn ahead of its rule`);
});
