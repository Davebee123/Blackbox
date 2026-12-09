// The power-up (the Horizon): the monitor comes on (a line of light opens into the screen), a horizon of
// light spreads across it, the black box stands on it, the name settles low on the screen, and the screen waits for a
// key. While the game warms up (warm.mjs) the box's outline draws itself round, clockwise from its top left (the
// *Trace*); once it closes, the box's light leaks out round the edges and the prompt follows. The first key (or tap)
// while it's still coming on lands the picture at once; the prompt still waits for the outline. The next key starts.
// A warm-up that runs long never holds the prompt past WAIT_MAX: the outline closes and the rest goes on behind.
// Then the login (first launch) or the boot lines follow.
//
// powerOn({ sound, reducedMotion, warm, heard }) → Promise that resolves when the player starts. warm(progress) →
// Promise: the warm-ups, reporting 0-1 as they go (none: the outline closes at once). heard(part, opts, delayMs): the
// Horizon's own sound (cues.mjs horizon, the Trailer) on a first launch: tube, spread, land, each side's edge, the
// leak and the key; without it the key plays the jack-in. chime(): Halcyon's line (the Carrier) as the prompt shows,
// true if it played; audio the browser holds till a key plays it on the key instead.

// Up from power-on to the key that starts: the game holds its sound till then (sound.mjs holdWhile; app.js).
let up = false;
export const poweringOn = () => up;

export const WAIT_MAX = 6000; // ms from power-on that the prompt can wait for the warm-ups
const SETTLE = 2600; // ms the Horizon takes to come on
const BOX_AT = 1100, GLOW_AT = 1500; // ms: the box shows (the outline draws from then), its light leaks out (no earlier)
const LEAK = 1000; // ms from the light leaking out to the prompt
const EDGE_MS = 160; // ms for the outline to draw one whole side

// version: the build's number, small in the corner (the demo's, demo.mjs), or none.
export function powerOn({ sound = () => {}, reducedMotion = () => false, warm = null, version = '', heard = null, chime = null } = {}) {
  up = true;
  const still = reducedMotion();
  const tap = matchMedia('(pointer: coarse)').matches;
  const el = document.createElement('div');
  el.className = `poweron loading${still ? ' still' : ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'BLACKBOX');
  el.innerHTML = `<div class="po-flash" aria-hidden="true"></div>
    <div class="po-stage">
      <div class="po-haze" aria-hidden="true"></div>
      <div class="po-horizon" aria-hidden="true"></div>
      <div class="po-box" aria-hidden="true"><b></b><i class="po-edge t"></i><i class="po-edge r"></i><i class="po-edge b"></i><i class="po-edge l"></i></div>
      <h1 class="po-word">BLACKBOX</h1>
      <p class="po-sub">Model 7 · OS 0.9.4</p>
      <p class="po-press">${tap ? 'Tap to start' : 'Press any key'}</p>
    </div>${version ? `<p class="po-ver">${version}</p>` : ''}`;
  document.body.appendChild(el);
  const t0 = performance.now();
  if (heard) { heard('tube', {}, 0); heard('spread', {}, 500); heard('land', {}, BOX_AT); }
  // The outline: each side's share of the progress, drawn in order (a side waits for the one before it).
  const edges = [...el.querySelectorAll('.po-edge')], fill = [0, 0, 0, 0];
  let drawn = 0; // when the outline's last scheduled stroke ends (performance.now())
  const trace = (p) => {
    const now = performance.now();
    let at = Math.max(now, drawn, still ? now : t0 + BOX_AT); // a side starts once the one before it ends, and not before the box shows
    edges.forEach((e, i) => {
      const f = Math.min(1, Math.max(0, p * 4 - i));
      if (f <= fill[i]) return;
      const ms = still ? 0 : Math.round((f - fill[i]) * EDGE_MS);
      e.style.transition = still ? 'none' : `transform ${ms}ms linear ${Math.round(at - now)}ms`;
      e.style.transform = i % 2 ? `scaleY(${f})` : `scaleX(${f})`;
      if (f === 1 && heard) heard('edge', { i }, at + ms - now); // the side latches as it closes
      fill[i] = f; at += ms; drawn = at;
    });
    return Math.max(0, drawn - now);
  };
  return new Promise((resolve) => {
    let settled = still, lit = false, ready = false, closing = false, leak = 0, chimed = false;
    const tryReady = () => { if (!ready && settled && lit) { ready = true; el.classList.add('ready'); chimed = !!chime?.(); } };
    const settle = setTimeout(() => { settled = true; tryReady(); }, still ? 0 : SETTLE);
    const lightUp = () => { clearTimeout(leak); lit = true; tryReady(); };
    // The outline closes (the warm-ups are done, or WAIT_MAX passed); then the light leaks out and the prompt follows.
    const close = () => {
      if (closing) return;
      closing = true; clearTimeout(cap);
      const drawing = trace(1);
      setTimeout(() => {
        const glow = still || el.classList.contains('skip') ? 0 : Math.max(0, GLOW_AT - (performance.now() - t0));
        el.style.setProperty('--glow-at', `${glow}ms`);
        el.classList.replace('loading', 'loaded');
        if (heard) heard('leak', {}, glow);
        if (still || el.classList.contains('skip')) lightUp(); else leak = setTimeout(lightUp, glow + LEAK);
      }, drawing);
    };
    const cap = setTimeout(close, WAIT_MAX);
    if (warm) Promise.resolve().then(() => warm((p) => { if (!closing) trace(p); })).catch(() => {}).then(close);
    else close();
    const go = (e) => {
      if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      if (!ready) { el.classList.add('skip'); clearTimeout(settle); settled = true; if (el.classList.contains('loaded')) lightUp(); return; } // the picture lands; the prompt waits for the outline
      removeEventListener('keydown', go, true);
      removeEventListener('pointerdown', go, true);
      up = false; dispatchEvent(new Event('poweredon')); // the key starts the game: its sound with it (app.js draws again)
      if (heard) heard('key', {}, 0); else sound('jackin'); // the first key is also what lets the page play sound
      if (chime && !chimed) chime();
      el.classList.add('out');
      setTimeout(() => { el.remove(); resolve(); }, still ? 0 : 520);
    };
    addEventListener('keydown', go, true);
    addEventListener('pointerdown', go, true);
  });
}
