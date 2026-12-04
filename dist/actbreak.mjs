// Presentation only: the act break (docs/solo-bosses.md "The shape"), played when a boss starts its next act (combat.mjs
// bossPhases' phase event, its act): its last part broken (act bars, acts.mjs), or its ♛ across an act tick, when that
// tick bursts into red bits as the hit crosses it. Then, after a
// breath the board's strip flares red and names the act, its letters pulling in from a blur, and fades out the same
// way, over a drone (sound.mjs actdrone); the boss's emote types out under its bar; with act bars the parts come back in
// (refill). The fight's clock holds for all of it (app.js). Each frame re-applies
// it, so the board's own redraws never wipe it.
// Everything that moves is a transform or an opacity, run by the graphics card (docs/performance-plan.md): each look is
// sampled once into keyframes, every one on the same clock (`clock`: the time since play, so a node a redraw replaces
// picks up where it was). The blur is a blurred copy cross-faded by opacity, the glow and the red a layer's opacity.
export const ACT_BREAK = { gap: 1700, hold: 4200, fade: 700, emote: 1800, type: 30, bits: 34, row: 140, fill: 650 }; // row, fill: act bars' refill (each part's start after the last, its fill)
// Act goes dark (round 10): the act's last break quakes the picture 28 px for 600 ms in slow motion, the act's segment
// thumps and flashes as it goes dark, and the parts come back with the Strip (from its 120 ms), the boss's bar filling
// with them over four rows' time; its figure reads 0 through the breath, then the fill.
export const ACT_END = { quake: 28, quakeMs: 600, from: 120, len: ACT_BREAK.row * 4 + ACT_BREAK.fill, flare: 320 };
export const actBreakMs = (act) => ACT_BREAK.gap + ACT_BREAK.hold + (act?.refill ? ACT_BREAK.row * 4 + ACT_BREAK.fill : ACT_BREAK.fade); // the clock holds for it (a refill: about four rows)
// The boss's figure as its bar fills: 0 through the breath, then the fill (t: the strip's time, ms; max: the act's whole).
export const figureAt = (t, max) => Math.round(max * ease((t - ACT_END.from) / ACT_END.len));

const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const bump = (t, len) => (t < 0 || t > len ? 0 : Math.sin((t / len) * Math.PI));
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// The strip's moments, sampled: its flare and pull-in (the first 900 ms), then its fade.
const STRIP = (() => {
  const { hold, fade } = ACT_BREAK, ts = [];
  for (let t = 0; t <= 900; t += 15) ts.push(t);
  for (let t = hold; t < hold + fade; t += 15) ts.push(t);
  ts.push(hold + fade);
  return ts;
})();
const GLOW = [10, 20, 34]; // the strip's glow layers' blur, px: its shadow at any size is the nearest two, cross-faded
const ROW_BLUR = [0, 1.25, 3]; // the refill's rows: sharp, then copies blurred this much (px; style.css .ab-copy.b1, .b2)
const BLUR = [0, 1.5, 3.5, 6]; // the letters' copies, sharp to blurred (a filter's px; a copy's text-shadow is twice it)

export function createActBreak({ motion, say = () => {} }) {
  let run = 0, t0 = 0;
  const clock = () => performance.now() - t0 + ACT_BREAK.gap; // every animation's time: 0 at play
  // An animation on the act break's clock: keys over [from, from + len] of the strip's time, held either side.
  const drive = (el, keys, from, len) => {
    const a = el.animate(keys, { duration: len, delay: from + ACT_BREAK.gap, fill: 'both' });
    a.id = 'actbreak';
    a.currentTime = clock();
    return a;
  };
  // Keyframes sampled at the strip's times ts (within [from, from + len]) from fn(t).
  const sampled = (ts, from, len, fn) => ts.map((t) => ({ offset: Math.min(1, Math.max(0, (t - from) / len)), easing: 'linear', ...fn(t) }));
  const steps = (len, n = 24) => Array.from({ length: n + 1 }, (_, i) => (i / n) * len);
  // The ♛'s tick, as it stands on the board now.
  const tickEl = (act) => [...document.querySelectorAll(`#board [data-target="${CSS.escape(act.part)}"] .ptick.phase`)].find((el) => Math.abs(parseFloat(el.style.left) - act.at * 100) < 0.5) || null;
  function burst(act) {
    const tick = tickEl(act);
    if (!tick) return;
    const r = tick.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    tick.classList.add('act-flare');
    setTimeout(() => tick.classList.remove('act-flare'), 500);
    for (let i = 0; i < ACT_BREAK.bits; i++) {
      const el = document.createElement('span'), a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 190;
      const vx = Math.cos(a) * v, vy = Math.sin(a) * v - 120, life = 700 + Math.random() * 600;
      el.className = 'act-bit';
      el.textContent = Math.random() < 0.5 ? '1' : '0';
      el.style.fontSize = `${10 + Math.random() * 8}px`;
      el.style.left = `${x0}px`;
      el.style.top = `${y0}px`;
      document.body.appendChild(el);
      const keys = steps(life, 26).map((ms, j) => { const t = ms / 1000, k = j / 26; return { offset: k, transform: `translate(${(vx * t).toFixed(1)}px, ${(vy * t + 260 * t * t).toFixed(1)}px)`, opacity: 1 - k * k }; });
      el.animate(keys, { duration: life, fill: 'forwards' }).finished.then(() => el.remove(), () => el.remove());
    }
  }
  // The strip's card: the panel, a red layer, its top line and its glow, each an opacity; each word four copies of its
  // letters, sharp to blurred, cross-faded, its letters spread apart and pulled in by a transform.
  function card(strip, act, t, moving) {
    strip.classList.add('act-on');
    const words = [['ac-n', 'b', `ACT ${act.n}`], ['ac-of', 'span', `/ ${act.of}`], ...(act.name ? [['ac-name', 'b', act.name.toUpperCase()]] : [])];
    const copies = (text) => BLUR.map((b, c) => `<i class="ac-c c${c}"${c ? ` aria-hidden="true" style="text-shadow: 0 0 ${2 * b}px currentColor"` : ''}>${[...text].map((ch) => `<i class="ac-l">${esc(ch)}</i>`).join('')}</i>`).join('');
    strip.insertAdjacentHTML('beforeend', `<div class="act-card${moving ? ' moving' : ''}">${GLOW.map((g) => `<i class="ac-glow g${g}"></i>`).join('')}<i class="ac-bg"></i><i class="ac-top"></i><div class="ac-text">${words.map(([cls, tag, text]) => `<${tag} class="${cls}">${copies(text)}</${tag}>`).join('')}</div></div>`);
    const el = strip.querySelector('.act-card');
    const { hold, fade } = ACT_BREAK, D = hold + fade;
    const live = (t) => (moving ? ease(t / 650) * (1 - ease((t - hold) / fade)) : t < hold ? 1 : 0), flare = (t) => (moving ? bump(t, 500) : 0);
    if (!moving) { // no motion: as it stands, then gone at the hold's end
      const off = t >= hold;
      el.classList.toggle('ac-off', off);
      return el;
    }
    // The glow: 0 0 (24 flare + 10 live)px, red at 60 (flare + 0.3 live)%.
    const glow = (t) => { const f = flare(t), l = live(t), b = 24 * f + 10 * l, a = 0.6 * f + 0.18 * l, i = b <= GLOW[1] ? 0 : 1, w = Math.min(1, Math.max(0, (b - GLOW[i]) / (GLOW[i + 1] - GLOW[i]))); return GLOW.map((_, j) => (b <= GLOW[0] ? (j ? 0 : a) : j === i ? a * (1 - w) : j === i + 1 ? a * w : 0)); };
    el.querySelectorAll('.ac-glow').forEach((g, j) => drive(g, sampled(STRIP, 0, D, (t) => ({ opacity: glow(t)[j] })), 0, D));
    drive(el.querySelector('.ac-bg'), sampled(STRIP, 0, D, (t) => ({ opacity: 0.22 * live(t) + 0.38 * flare(t) })), 0, D);
    drive(el.querySelector('.ac-top'), sampled(STRIP, 0, D, (t) => ({ opacity: live(t) })), 0, D);
    // The words: word i pulls in 90 ms after the last; its letters spread by 0.5em, and 0.4em as it fades.
    const ws = [...el.querySelector('.ac-text').children].map((w, i) => ({ w, i, n: [...w.querySelector('.c0').children].length, fs: parseFloat(getComputedStyle(w).fontSize) || 15 }));
    const k = (i, t) => ease((t - 90 * i) / 650), out = (t) => 1 - ease((t - hold) / fade);
    const spread = (i, t) => 0.5 * (1 - k(i, t)) + 0.4 * (1 - out(t)); // em between letters, over the 0.22em at rest
    for (const { w, i, fs } of ws) {
      const before = ws.filter((v) => v.i < i), shift = (t) => before.reduce((s, v) => s + v.n * spread(v.i, t) * v.fs, 0);
      const o = (t) => k(i, t) * out(t);
      // The copies add up (plus-lighter), mixed by variance: blur(b) is the nearest two, as wide as it.
      const weight = (c, t) => { const b = (1 - o(t)) * 6, j = Math.max(0, BLUR.findIndex((v, n) => b <= BLUR[n + 1])), x = (b ** 2 - BLUR[j] ** 2) / (BLUR[j + 1] ** 2 - BLUR[j] ** 2); return o(t) * (c === j ? 1 - x : c === j + 1 ? x : 0); };
      w.querySelectorAll('.ac-c').forEach((copy, c) => {
        drive(copy, sampled(STRIP, 0, D, (t) => ({ opacity: weight(c, t) })), 0, D);
        [...copy.children].forEach((l, j) => drive(l, sampled(STRIP, 0, D, (t) => ({ transform: `translateX(${(shift(t) + j * spread(i, t) * fs).toFixed(2)}px)` })), 0, D));
      });
    }
    return el;
  }
  // The strip: its card over the board's own strip (hidden under it), and the emote under the boss's bar.
  function frame(act, t, moving) {
    const { hold, fade } = ACT_BREAK;
    const strip = document.querySelector('#board .phase-strip');
    const had = strip?.querySelector('.act-card');
    if (strip && t < hold + fade) {
      const el = had || card(strip, act, t, moving);
      if (!moving) el.classList.toggle('ac-off', t >= hold);
    } else if (strip) { strip.classList.remove('act-on'); had?.remove(); }
    // The emote: the boss's own line, typed out, gone a moment after the strip.
    const hud = document.querySelector('.hud-bar.enemy');
    let em = hud?.querySelector('.act-emote');
    if (hud && act.emote && t < hold + ACT_BREAK.emote) {
      if (!em) {
        // It types over the HUD and takes no height: in the gene line's place (held open, hidden), or on a phone (no gene
        // line) across the HUD's one line (phone.css). Read before any write.
        const gl = hud.querySelector('.gene-line'), hb = hud.getBoundingClientRect(), gr = gl?.getBoundingClientRect(), k = hb.width / (hud.offsetWidth || 1) || 1;
        const at = gr?.height ? { top: `${(gr.top - hb.top) / k}px`, left: `${(gr.left - hb.left) / k}px` } : null;
        hud.classList.add('act-emoting');
        hud.insertAdjacentHTML('beforeend', `<p class="act-emote"><b>${esc(act.boss || '')}</b><span></span></p>`);
        em = hud.querySelector('.act-emote');
        if (at) Object.assign(em.style, at);
        drive(em, sampled(steps(500), 0, 500, (ms) => ({ opacity: 1 - ease(ms / 500) })), hold + ACT_BREAK.emote - 500, 500);
      }
      const typed = moving ? act.emote.slice(0, Math.max(0, Math.floor((t - 250) / ACT_BREAK.type))) : act.emote;
      const span = em.querySelector('span');
      if (span.textContent !== typed) span.textContent = typed;
    } else if (hud) { hud.classList.remove('act-emoting'); em?.remove(); }
    // The desktop's haptic: the boss's bar thumps once as the strip comes in, taller and brighter (a dodge layer over it:
    // what brightness(1 + 0.7 bump) does to its colours).
    const bar = hud?.querySelector('.bigbar');
    if (bar && moving && t < 260 && !thumped.has(bar)) {
      thumped.add(bar);
      const host = bar.offsetParent, lit = document.createElement('i');
      const thump = sampled(steps(260, 20), 0, 260, (ms) => ({ transform: `scaleY(${1 + 0.35 * bump(ms, 260)})` }));
      drive(bar, thump, 0, 260);
      if (host) {
        lit.className = 'act-thump';
        Object.assign(lit.style, { left: `${bar.offsetLeft}px`, top: `${bar.offsetTop}px`, width: `${bar.offsetWidth}px`, height: `${bar.offsetHeight}px` });
        host.appendChild(lit);
        drive(lit, thump, 0, 260);
        drive(lit, sampled(steps(260, 20), 0, 260, (ms) => ({ opacity: bump(ms, 260) })), 0, 260).finished.then(() => lit.remove(), () => lit.remove());
      }
    }
    return refill(act, t, moving) || t < hold + Math.max(fade, ACT_BREAK.emote);
  }
  let thumped = new WeakSet(), filled = new Map(), holding = null; // holding: 'primed' (its batch is in) or 'live' (playing), until the bar is full
  // The boss's figure, held: write it (only when it changes), and its segment at 0 until the fill takes it.
  function holdHud(t) {
    const num = document.querySelector('#hud .hud-bar.enemy .bar-top > span:last-child');
    if (!num) return;
    const max = +(num.querySelector('small')?.textContent || '').replace(/\D/g, '') || 0, html = `${figureAt(t, max)}<small>/${max}</small>`;
    if (num.innerHTML !== html) num.innerHTML = html;
    const seg = [...document.querySelectorAll('#hud .act-segs > .bigbar')].find((el) => !el.classList.contains('act-done') && !el.classList.contains('act-wait'))?.querySelector('span');
    if (seg && !filled.has(seg)) { seg.style.transformOrigin = 'left'; seg.style.transform = `scaleX(${ease((t - ACT_END.from) / ACT_END.len).toFixed(3)})`; } // (Motion off: the fill in steps; on, its animation takes it)
  }
  // Act bars (acts.mjs): the board's parts come back. Until the strip fades their rows wait dark and blurred; then, top to
  // bottom, each fades in from the blur and its bar fills, the boss's bar with them. The blur is a copy of the row's
  // cells (.ab-ghost, blurred once), fading out as the row's own cells fade in. True while it runs.
  function refill(act, t, moving) {
    if (!act.refill) return false;
    const rows = [...document.querySelectorAll('#board .brow.bpart')], hud = document.querySelector('.hud-bar.enemy .act-segs');
    const from = ACT_END.from, end = from + Math.max(ACT_END.len, ACT_BREAK.row * rows.length + ACT_BREAK.fill), len = ACT_BREAK.fill;
    if (t !== Infinity && t < end) holdHud(t); else if (holding) { holding = null; clear(); }
    if (!moving || t === Infinity || t >= end) { clear(); return false; }
    const curve = (fn) => steps(len).map((ms) => ({ offset: ms / len, ...fn(ease(ms / len)) }));
    rows.forEach((row, i) => {
      if (filled.has(row)) return;
      const at = from + ACT_BREAK.row * i, cells = [...row.children], parts = [];
      // Its top line, sharp, fading in with its cells (the row's own waits hidden, .ab-in, while its copies blur theirs).
      const line = document.createElement('i');
      line.className = 'ab-line';
      line.style.background = getComputedStyle(row).borderTopColor;
      // A copy of its cells for each blur but none: blurred once, never redrawn.
      const ghosts = ROW_BLUR.slice(1).map((b, n) => {
        const ghost = document.createElement('div'), copy = document.createElement('div');
        ghost.className = 'ab-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.inert = true;
        copy.className = [...row.classList].filter((c) => !['bpart', 'byou'].includes(c)).join(' ') + ` ab-copy b${n + 1}`; // blurred b px (style.css)
        for (const c of cells) copy.appendChild(c.cloneNode(true));
        for (const n of [copy, ...copy.querySelectorAll('*')]) for (const a of [...n.attributes]) if (a.name === 'id' || a.name.startsWith('data-')) n.removeAttribute(a.name);
        ghost.appendChild(copy);
        return ghost;
      });
      row.classList.add('ab-in');
      row.append(line, ...ghosts);
      // blur(3 (1 - x)): the nearest two of sharp and the copies, by variance.
      const weight = (c, x) => { const b = 3 * (1 - x), j = Math.max(0, ROW_BLUR.findIndex((v, n) => b <= ROW_BLUR[n + 1])), w = (b ** 2 - ROW_BLUR[j] ** 2) / (ROW_BLUR[j + 1] ** 2 - ROW_BLUR[j] ** 2); return c === j ? 1 - w : c === j + 1 ? w : 0; };
      const anims = [drive(row, curve((x) => ({ opacity: 0.25 + 0.75 * x })), at, len)];
      // Its cells fade in sharp; its bar stays sharp, filling (a blurred bar's fill can't grow without a redraw).
      const sharp = cells.flatMap((c) => (c.querySelector(':scope > .part-bar') ? [...c.children].filter((n) => !n.classList.contains('part-bar')) : [c]));
      for (const c of [...sharp, line]) anims.push(drive(c, curve((x) => ({ opacity: weight(0, x) })), at, len));
      ghosts.forEach((g, n) => anims.push(drive(g, curve((x) => ({ opacity: weight(n + 1, x) })), at, len)));
      const fill = row.querySelector('.part-bar > span');
      if (fill) { fill.style.transformOrigin = 'left'; anims.push(drive(fill, curve((x) => ({ transform: `scaleX(${x.toFixed(3)})` })), at, len)); }
      filled.set(row, { parts: [line, ...ghosts], anims, fill });
    });
    const seg = hud && [...hud.children].find((el) => !el.classList.contains('act-done') && !el.classList.contains('act-wait'))?.querySelector('span');
    if (seg && !filled.has(seg)) {
      seg.style.transformOrigin = 'left'; seg.style.transform = '';
      filled.set(seg, { anims: [drive(seg, steps(ACT_END.len).map((ms) => ({ offset: ms / ACT_END.len, transform: `scaleX(${ease(ms / ACT_END.len).toFixed(3)})` })), from, ACT_END.len)] });
    }
    return true;
  }
  function clear() {
    for (const [el, { parts, anims, fill }] of filled) { anims.forEach((a) => a.cancel()); parts?.forEach((n) => n.remove()); el.classList.remove('ab-in'); if (fill) fill.style.transformOrigin = ''; }
    filled = new Map();
    if (!holding) for (const seg of document.querySelectorAll('#hud .act-segs > .bigbar > span')) if (seg.style.transform) seg.style.transform = '';
  }
  // act: the phase event's act ({ n, of, name, emote, part, at }), boss: its name.
  function play(act, boss) {
    const id = ++run, moving = motion(), a = { ...act, boss };
    document.querySelectorAll('.act-card, .act-emote').forEach((el) => el.remove()); // an act break still playing gives way
    document.querySelectorAll('.act-on, .act-emoting').forEach((el) => el.classList.remove('act-on', 'act-emoting'));
    clear();
    thumped = new WeakSet();
    t0 = performance.now() + ACT_BREAK.gap;
    holding = act.refill ? 'live' : null;
    if (moving && act.part && act.at != null) burst(act);
    let droning = false;
    const step = () => {
      if (id !== run) return;
      const t = performance.now() - t0;
      if (t >= 0 && !droning) { droning = true; say('actdrone', { len: ACT_BREAK.hold / 1000, fade: (ACT_BREAK.fade + 200) / 1000 }); } // the drone (sound.mjs) under the strip
      if (t < 0) { refill(a, t, moving); requestAnimationFrame(step); } // the refilled board waits dark through the breath
      else if (frame(a, t, moving)) requestAnimationFrame(step);
      else frame(a, Infinity, moving);
    };
    requestAnimationFrame(step);
  }
  // A batch that ends an act: its figure and its segment hold at 0 from now, before the act break's beat comes.
  function prime() { holding = 'primed'; holdHud(-1); }
  // A render wrote the HUD afresh mid-hold: the held figure goes back before it paints.
  function rehold() { if (holding) holdHud(holding === 'primed' ? -1 : performance.now() - t0); }
  // The act's segment, just gone dark: it thumps and flashes (opacity and scaleY).
  function flare() {
    const done = [...document.querySelectorAll('#hud .act-segs > .bigbar.act-done')].at(-1);
    if (!done || !motion()) return;
    const keys = steps(ACT_END.flare, 20).map((ms) => ({ offset: ms / ACT_END.flare, transform: `scaleY(${(1 + 0.6 * bump(ms, ACT_END.flare)).toFixed(3)})` }));
    try { done.animate(keys, { duration: ACT_END.flare }); } catch { /* none */ }
    const host = done.offsetParent;
    if (!host) return;
    const lit = document.createElement('i');
    lit.className = 'act-thump';
    Object.assign(lit.style, { left: `${done.offsetLeft}px`, top: `${done.offsetTop}px`, width: `${done.offsetWidth}px`, height: `${done.offsetHeight}px` });
    host.appendChild(lit);
    try {
      lit.animate(keys, { duration: ACT_END.flare });
      lit.animate(steps(ACT_END.flare, 20).map((ms) => ({ offset: ms / ACT_END.flare, opacity: bump(ms, ACT_END.flare) })), { duration: ACT_END.flare }).finished.then(() => lit.remove(), () => lit.remove());
    } catch { lit.remove(); }
  }
  return { play, prime, rehold, flare };
}
