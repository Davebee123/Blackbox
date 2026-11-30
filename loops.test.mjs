// What loops runs on the graphics card (docs/performance-plan.md "The rules"): an animation that runs forever animates
// transform and opacity only, never a shadow, a filter, a colour, a background or an SVG attribute, which repaint every
// frame on the main thread. The act break, a one-shot of 6 s, keeps to the same.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('./dist/', import.meta.url);
const css = fs.readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(new URL(f, dir), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const CHEAP = new Set(['transform', 'translate', 'scale', 'rotate', 'opacity', 'offset', 'animation-timing-function']);
// Left as they are, each with its reason.
const LEFT = {
};

function keyframes() {
  const out = new Map();
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    let i = m.index + m[0].length, depth = 1;
    while (depth) { if (css[i] === '{') depth++; else if (css[i] === '}') depth--; i++; }
    const body = css.slice(m.index + m[0].length, i - 1);
    out.set(m[1], [...new Set([...body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]))].filter((p) => !CHEAP.has(p)));
  }
  return out;
}

test('an animation that runs forever animates only transform and opacity', () => {
  const kf = keyframes(), loops = new Set();
  for (const m of css.matchAll(/animation(?:-name)?\s*:\s*([^;}]+)/g)) {
    for (const one of m[1].split(',')) if (/\binfinite\b/.test(one)) {
      const name = one.trim().split(/\s+/).find((w) => kf.has(w));
      if (name) loops.add(name);
    }
  }
  assert.ok(loops.size > 40, `the loops are found (${loops.size})`);
  for (const name of loops) if (!LEFT[name]) assert.deepEqual(kf.get(name), [], `@keyframes ${name} loops forever on ${kf.get(name).join(', ')}`);
  for (const name of Object.keys(LEFT)) assert.ok(loops.has(name), `${name} is still a loop (else take it off the list)`);
});

test('the act break moves only transforms and opacities: its blur a blurred copy, its glow a layer', () => {
  const src = fs.readFileSync(new URL('actbreak.mjs', dir), 'utf8');
  assert.doesNotMatch(src, /style\.(filter|boxShadow|borderTopColor|letterSpacing)\s*=|blur\(\$\{/, 'no blur, glow, colour or spacing set frame by frame');
  assert.doesNotMatch(src, /requestAnimationFrame\(fly\)/, 'the bits fly by a transform, not a loop');
  assert.match(src, /\.animate\(/, 'each look sampled into keyframes');
});
