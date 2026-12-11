// The key answers every press (round 10's *Recoil*, docs/ui.md): a press sinks the key the frame your finger or number
// key goes down, the order leaving kicks it past its size and settles (a second bounce for a heavy one) with a teal
// outline of the key rising off it, a press that can't act says nope and shakes it. A cooling key's shade drains with
// the playhead, and a key that comes back pops after the turn's numbers (the *Charge*). Transform and opacity only; a
// key's animation is carried onto the node a tray redraw puts in its place. Nothing runs between presses.

// The orders that hit hardest: their kick bounces twice and their buzz is a pattern.
export const HEAVY = new Set(['overload', 'shaped-charge', 'shatter', 'flood', 'sigint', 'fork']);
export const PRESS = {
  down: { transform: 'translateY(2px) scale(0.94)', opacity: 0.75 }, downMs: 25, upMs: 110, buzzDown: 8,
  cool: { transform: 'translateY(1px)', opacity: 0.9 }, // a cooling key gives a little
  kick: (h) => [{ transform: 'scale(1)' }, { transform: `translateY(${h ? 3 : 2}px) scale(${h ? 0.86 : 0.9})`, offset: 0.18 }, { transform: 'translateY(-1px) scale(1.04)', offset: 0.5 }, ...(h ? [{ transform: 'scale(0.99)', offset: 0.75 }] : []), { transform: 'scale(1)' }],
  kickMs: (h) => (h ? 420 : 340),
  fireBuzz: (h) => (h ? [12, 30, 18] : 12),
  nopeBuzz: [10, 30, 10], shake: 4,
};
// The program's press (round 25's *Line tag*): its key goes down by itself, softer than yours (no kick past full size,
// no outline rising), a dashed teal edge for a beat, and the line that pressed it (⟳ for my moves) on its corner.
export const GHOST = {
  press: [{ transform: 'none', opacity: 1 }, { transform: 'translateY(2px) scale(0.95)', opacity: 0.82, offset: 0.3 }, { transform: 'none', opacity: 1 }], pressMs: 360,
  edge: [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], edgeMs: 900,
  tag: [{ transform: 'translateY(-6px) scale(0.6)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.12 }, { transform: 'none', opacity: 1, offset: 0.75 }, { opacity: 0 }], tagMs: 1300,
};
// The Charge's pop as a key comes back, after the turn's last number (+ gap ms).
export const READY = { gap: 90, pop: [{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: 0.35 }, { transform: 'scale(1)' }], popMs: 320 };
// A cooling key's shade: the share of its cooldown left, drained with the playhead (frac: the cycle's 0-1).
export const drainOf = (wait, frac) => (wait > 0 ? Math.max(0, Math.min(1, (wait - frac) / wait)) : 0);

// The pace of presses (app.js turnLocked, input grace). One entry a turn: the next waits until the turn has played out
// on screen, its numbers landed and a beat after (beat) and its effects done (calm.mjs until), at least gap ms after the
// turn and at most cap. A card that waits for Enter takes none for its first grace ms, nor a held Enter's repeats.
export const PACE = { gap: 450, cap: 2000, beat: 250, grace: 600 };
export const turnReadyAt = (turnedAt, landedBy, fxUntil) => Math.max(turnedAt + PACE.gap, landedBy, Math.min(fxUntil, turnedAt + PACE.cap));
export const tooSoon = (now, shownAt, repeat = false) => !!repeat || now - (shownAt || 0) < PACE.grace;

// The playhead's place in a Now cell as a background position, f (0-1) of the cycle: the cycle bar's inner span runs
// from 7 px in to 7 px from the right of a Now cell's padding box (its 6 px padding and the bar's 1 px border), and a
// background's percent is of the box less the 2 px line. ns: in a row whose Now cell spans the board, the Now column's
// share of it (style.css --ns).
export const bandAt = (f, ns = 1) => `calc(${(f * ns * 100).toFixed(2)}% + ${(6 - 14 * f + 2 * f * ns).toFixed(1)}px)`;

export function createKeysFx({ canMove, effects, buzz, say, fighting }) {
  const key = (id) => document.querySelector(`#tray > .ability[data-ability="${CSS.escape(id)}"]`);
  const carried = new Map(); // id -> { frames, opts, t0 }: a key's animation, carried onto a redrawn key
  function play(el, rec) {
    try { const a = el.animate(rec.frames, rec.opts); a.currentTime = performance.now() - rec.t0; el._kfx = rec; } catch { /* none */ }
  }
  function carry(id, frames, opts) {
    const el = key(id);
    if (!el) return;
    const rec = { frames, opts, t0: performance.now() };
    carried.set(id, rec); play(el, rec);
    setTimeout(() => { if (carried.get(id) === rec) carried.delete(id); }, (opts.duration || 300) + (opts.delay || 0) + 50);
  }
  // A tray redraw replaced a key mid-animation: its animation goes on, on the new key, where it had reached.
  function reapply() {
    for (const [id, rec] of carried) { const el = key(id); if (el && el._kfx !== rec) play(el, rec); }
    for (const [id, list] of marks) { const el = key(id); if (el) for (const m of list) if (m.el.parentNode !== el) { el.appendChild(m.el); play(m.el, m); } }
  }
  // Marks inside a key (the program's edge and line tag): kept here while they play, so a redrawn key gets them back.
  const marks = new Map(); // id -> [{ el, frames, opts, t0 }]
  function mark(id, cls, text, frames, ms) {
    const k = key(id);
    if (!k) return;
    for (const old of k.querySelectorAll(':scope > .' + cls.split(' ')[0])) old.remove();
    const el = document.createElement('i');
    el.className = cls; el.setAttribute('aria-hidden', 'true');
    if (text) el.textContent = text;
    k.appendChild(el);
    const rec = { el, frames, opts: { duration: ms, easing: 'ease-out', fill: 'both' }, t0: performance.now() };
    const list = (marks.get(id) || []).filter((m) => m.el.className.split(' ')[0] !== cls.split(' ')[0]);
    list.push(rec); marks.set(id, list);
    play(el, rec);
    setTimeout(() => { el.remove(); const l = (marks.get(id) || []).filter((m) => m !== rec); if (l.length) marks.set(id, l); else marks.delete(id); }, ms + 30);
  }
  // Pressed: the key sinks on pointerdown or its number's keydown, and comes back up as you let go.
  let held = null;
  function press(el) {
    if (!el?.dataset.ability || !fighting()) return;
    const cooling = el.classList.contains('cooling'), down = cooling ? PRESS.cool : PRESS.down;
    if (canMove()) try { el.animate([{ transform: 'none', opacity: 1 }, down], { duration: PRESS.downMs, fill: 'forwards', easing: 'ease-out' }); } catch { /* none */ }
    held = { id: el.dataset.ability, down };
    if (!cooling) buzz('press', PRESS.buzzDown);
  }
  function release() {
    if (!held) return;
    const h = held; held = null;
    for (const a of key(h.id)?.getAnimations() || []) if (a.effect?.getTiming().fill === 'forwards') a.cancel();
    if (canMove() && !carried.has(h.id)) carry(h.id, [h.down, { transform: 'none', opacity: 1 }], { duration: PRESS.upMs, easing: 'ease-out' });
  }
  document.addEventListener('pointerdown', (e) => { const k = e.target.closest?.('#tray > .ability[data-ability]'); if (k) press(k); }, true);
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[0-9-]$/.test(e.key)) return;
    const k = [...document.querySelectorAll('#tray > .ability[data-ability]')].find((b) => b.querySelector('.kc')?.textContent === e.key);
    if (k) press(k);
  }, true);
  document.addEventListener('keyup', (e) => { if (/^[0-9-]$/.test(e.key)) release(); }, true);
  // An outline of the key, in your teal, rising off it as the order leaves (Screen effects on).
  function ghost(id, h) {
    const k = key(id);
    if (!k) return;
    const r = k.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.body).zoom) || 1, g = document.createElement('div');
    g.className = 'key-ghost';
    Object.assign(g.style, { left: r.left / z + 'px', top: r.top / z + 'px', width: r.width / z + 'px', height: r.height / z + 'px' });
    document.body.appendChild(g);
    try { const a = g.animate([{ transform: 'translateY(0) scale(1)', opacity: 0.9 }, { transform: `translateY(-${h ? 22 : 16}px) scale(${h ? 1.08 : 1.04})`, opacity: 0 }], { duration: h ? 380 : 300, easing: 'cubic-bezier(.2,.7,.3,1)' }); a.onfinish = () => g.remove(); } catch { g.remove(); }
  }
  return {
    reapply,
    // The order left: the key kicks from the first frame painted after the turn's work (a kick started inside it would
    // be half over unseen), with its buzz.
    fire(id) {
      if (!id) return;
      const h = HEAVY.has(id);
      buzz('fire', PRESS.fireBuzz(h));
      if (!canMove()) return;
      requestAnimationFrame(() => {
        for (const a of key(id)?.getAnimations() || []) if (a.effect?.getTiming().fill === 'forwards') a.cancel();
        carry(id, PRESS.kick(h), { duration: PRESS.kickMs(h), easing: 'ease-out' });
        if (effects()) ghost(id, h);
      });
    },
    // The program pressed it (a resolved event with auto 'program'): the softer press, the edge, the line's tag. Its
    // own small move: no buzz. tempo: the board's (calm.mjs, quicker at Fast).
    program(id, line = 0, tempo = 1) {
      if (!id || !canMove() || !key(id)) return;
      const t = (ms) => Math.round(ms / tempo);
      for (const a of key(id).getAnimations()) if (a.effect?.getTiming().fill === 'forwards') a.cancel();
      carry(id, GHOST.press, { duration: t(GHOST.pressMs), easing: 'ease-out' });
      mark(id, 'key-edge', '', GHOST.edge, t(GHOST.edgeMs));
      mark(id, `key-ln pg-hn${line ? '' : ' rot'}`, line ? String(line) : '⟳', GHOST.tag, t(GHOST.tagMs));
    },
    // A press that can't act (a cooling key, an order refused): the nope, a firm buzz, the key shaken.
    nope(id) {
      say('nope-firm'); buzz('nope', PRESS.nopeBuzz);
      const k = id && key(id);
      if (k && canMove()) try { k.animate([{ transform: 'translateX(0)' }, { transform: `translateX(-${PRESS.shake}px)` }, { transform: `translateX(${PRESS.shake}px)` }, { transform: 'translateX(-1px)' }, { transform: 'translateX(0)' }], { duration: 240, easing: 'ease-out' }); } catch { /* none */ }
    },
    // A key back from its cooldown pops, in ms (its flash and the Glint go with it, app.js).
    pop(id, inMs) { if (canMove()) setTimeout(() => carry(id, READY.pop, { duration: READY.popMs, easing: 'cubic-bezier(.34,1.56,.64,1)' }), Math.max(0, inMs)); },
    // Each frame of a fight (the tick): every cooling key's shade drains with the playhead, written only when it moves.
    drain(frac, e) {
      if (!e?.readyAt) return;
      for (const f of document.querySelectorAll('#tray > .ability.cooling .cd-fill')) {
        const v = drainOf(Math.max(0, (e.readyAt[f.parentElement.dataset.ability] || 0) - e.cycle), frac).toFixed(3);
        if (f._dv !== v) { f._dv = v; f.style.transform = `scaleX(${v})`; }
      }
    },
  };
}
