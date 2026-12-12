// Losing a fight, felt: the board holds a moment on the hit that took you out and tears (the *Tear*: the screen's bands
// slip sideways in steps, further each step, with red and cyan seams), then the monitor drops to static with
// NO CARRIER over it (the line a modem printed when the call dropped). Under the static the screen swaps to the map,
// and the static clears onto the map, where your server reboots (bootfx.mjs playReboot) before the No carrier card
// (app.js lossCard). A click or a key skips to the card.
// No canvas: a CSS layer over the screen (nocarrier.css), gone before the card shows. With motion off the static
// is one still frame, held shorter.

// When each beat comes, in ms from the hit that took you out.
export const NC = {
  tear: 120, // the board, still, on the last hit; then it tears
  hold: 1000, // the static comes up over the tear
  swap: 2200, // the page under the static becomes the map
  clear: 2700, // the static starts to clear
  done: 3050, // the static is gone: the card shows
  still: { hold: 500, swap: 900, clear: 1200, done: 1300 }, // motion off: no tear
};

// The Tear: the screen's own bands (the top bar, the HUD, the picture, each row of the board, the log, the prompt, the
// keys) slip sideways in steps, transform only, no copy of the page; a few seams flicker over it (opacity only) and the
// text picks up a red and a cyan fringe, set once. Returns its undo.
const TEAR_BANDS = '.topbar, #hud, #combat-view > .stage, #board .brow, #combat-view > .log, .prompt-row, #tray, .statusline';
const SEAMS = [11, 27, 38, 52, 64, 79, 91]; // where the seams cross the screen, % from the top
export function tearScreen(host, ms) {
  let bands = [...host.querySelectorAll(TEAR_BANDS)];
  if (bands.length < 3) bands = [...host.children];
  const anims = [], r = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1; // a fixed shuffle
  bands.forEach((el, i) => {
    const sign = i % 2 ? 1 : -1, frames = [{ transform: 'none' }];
    for (let k = 1; k <= 6; k++) { // six steps, each bigger: the last 60 to 180 px
      const still = r(i, k) < 0.3 && k < 5, dx = still ? 0 : Math.round(sign * (k % 2 ? 1 : -0.6) * (10 + k * k * 4) * (0.5 + r(i, k + 9)));
      frames.push({ transform: dx ? `translateX(${dx}px)` : 'none', offset: Math.min(1, (k + r(i, k) * 0.5) / 6.5) });
    }
    frames.push({ transform: `translateX(${Math.round(sign * (60 + 120 * r(i, 20)))}px)` });
    try { anims.push(el.animate(frames.map((f) => ({ ...f, easing: 'steps(1, end)' })), { duration: ms, fill: 'both' })); } catch {}
  });
  const over = document.createElement('div');
  over.className = 'nc-tear';
  over.setAttribute('aria-hidden', 'true');
  over.innerHTML = SEAMS.map((y, i) => `<i style="top:${y}%;--w:${1 + (i % 3)}px" class="${i % 2 ? 'c' : 'r'}"></i>`).join('');
  over.style.setProperty('--ms', `${ms}ms`);
  host.append(over); host.classList.add('nc-tearing');
  return () => { anims.forEach((a) => a.cancel()); over.remove(); host.classList.remove('nc-tearing'); };
}

export function noCarrier(host, { where = '', motion = true, onSwap = () => {}, onDone = () => {} } = {}) {
  const t = motion ? NC : NC.still, timers = [];
  let el = null, swapped = false, finished = false, untear = null;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const swap = () => { if (!swapped) { swapped = true; untear?.(); untear = null; onSwap(); } };
  const finish = () => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
    swap(); el?.remove(); onDone();
  };
  const clear = () => { swap(); el?.classList.add('nc-out'); at(t.done - t.clear, finish); };
  // Skipping: once the static is up, a click or a key goes straight to the card (it doesn't reach the page).
  function skip(e) { if (!el) return; e.preventDefault(); e.stopPropagation(); timers.forEach(clearTimeout); timers.length = 0; clear(); }
  if (motion && t.tear != null && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) at(t.tear, () => { untear = tearScreen(host, t.hold - t.tear); });
  at(t.hold, () => {
    el = document.createElement('div');
    el.className = `nocarrier${motion ? '' : ' still'}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<i class="nc-noise" aria-hidden="true"></i><i class="nc-roll" aria-hidden="true"></i><div class="nc-msg"><b>NO CARRIER</b>${where ? `<small>${where.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</small>` : ''}</div>`;
    host.append(el);
    addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true);
  });
  at(t.swap, swap);
  at(t.clear, clear);
  return { skip: finish };
}
