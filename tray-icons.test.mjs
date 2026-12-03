// A sized-down tray keeps its keys' icons at 1280 (round 25): a practice fight's Stop key (or a run's Jack out) makes
// twelve keys, about 77px inside each. The sized-down key's icon sits under its keycap in a 16px column, so it drops the
// icon only below 71px, where the full-size key (20px icon, 10px gap) drops it below 79: both leave the name about 50px.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync('dist/style.css', 'utf8');
const hides = [...css.matchAll(/@container \(max-width: (\d+)px\) \{ ([^{]*)> \.ability > \.ico \{ display: none; \}/g)].map((m) => ({ px: +m[1], sel: m[2] }));

test('a twelve-key tray at 1280 keeps its icons; each layout drops them where its name would break', () => {
  const down = hides.find((h) => /^\.tray:has\(> :nth-child\(11 of \.ability\)\)/.test(h.sel)), full = hides.find((h) => /:not\(:has\(> :nth-child\(11 of \.ability\)\)\)/.test(h.sel));
  assert.ok(down && full, JSON.stringify(hides));
  // 1280: a 1190px tray less the Toolkit's 32px, twelve keys and eleven 6px gaps, each key's 6px sides and 1px border.
  const inner = (1190 - 32 - 11 * 6) / 12 - 2 * 6 - 2;
  assert.ok(inner > down.px, `${inner.toFixed(1)}px inside a key keeps its icon (drops under ${down.px})`);
  assert.equal(full.px - 20 - 10, down.px - 16 - 6, 'both leave the name about the same width');
  assert.match(css, /\.tray:has\(> :nth-child\(11 of \.ability\)\) \.ability \{ grid-template-columns: 16px minmax\(0, 1fr\); column-gap: 6px; padding: 0 6px 3px; \}/, 'the sized-down key: a 16px icon column, 6px sides');
});
