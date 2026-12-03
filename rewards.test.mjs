// The rewards build (feel pass 5): drops by rarity, pay, the new mark, receipts, vaults, the first win, handling gear.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pillarOrder, spoilsMarkup, PILLAR } from './dist/view.mjs';

const item = (rarity, label = rarity) => ({ kind: 'item', label, rarity, qty: '', text: label });

test('the Pillar: the best drop (yellow and up) lands last of the drops after its beat, the rows after it wait too', () => {
  const rows = [{ kind: 'loot', label: 'Components', qty: '1', text: '1' }, item('zeroday', 'Z'), item('stock', 'W'), { kind: 'held', label: 'Warm cache', qty: '', text: 'w' }];
  const out = pillarOrder(rows);
  assert.deepEqual(out.map((r) => r.label), ['Components', 'W', 'Z', 'Warm cache'], 'the best last of the drops; the Warm cache stays last');
  assert.ok(out[2].best && out[2].hold === PILLAR.zeroday.hold && out[3].hold === PILLAR.zeroday.hold && !out[1].hold);
  assert.equal(pillarOrder([item('tuned'), item('stock')]).some((r) => r.best), false, 'no beat under yellow');
  assert.equal(pillarOrder([item('custom'), item('set')]).find((r) => r.best).rank, 'set', 'a set piece outranks a yellow');
  const html = spoilsMarkup({ name: 'X', level: 1, family: 'Worm', cycles: 2, damage: 0, clean: true }, [item('custom', 'Y'), item('stock')], null);
  assert.match(html, /class="sp-row k-item r-custom best" style="--i:\d+;--hold:380ms;--ph:90px"><i class="pillar"><\/i><i class="wash"><\/i>/);
  assert.match(html, /class="sp-go"[^>]*--hold:380ms/, 'Continue waits for the beat');
});
