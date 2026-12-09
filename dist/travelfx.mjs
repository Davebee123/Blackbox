// A step between rooms (app.js, on the rooms page): you travel the trace as code. A train of teal 1s and 0s rides it
// from the edge of the room you left to the edge of the one you walked into, its head bright, its tail fading,
// flickering as it goes; then a scan line runs down that room's chip as you load into it. Short, and it never holds up
// a click. The hunter's step, when you see it (in sight before or after it), travels its trace in red: a glitching red
// head drags a lit trace behind it, with no scan line. Yours and the hunter's play at once.
// Into a room a live virus holds, the *Split* as the scan line starts: two red copies of the room jump out either side
// and snap back in 200 ms (transform and opacity only), as the Hum swells under the step (cues.mjs step).
// The effect is drawn into the map's svg (both of them: the wide and the tall map) and put back if a redraw replaces
// the svg midway. Screen effects off, Motion off or reduced motion: none (app.js doesn't call it).
const NS = 'http://www.w3.org/2000/svg';
const DUR = { you: 560, hunter: 620 }; // the travel, in ms; your scan line takes SCAN after it
const SCAN = 260;
const runs = {};

export const el = (tag, attrs = {}, text) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
};
export const ease = (u) => 1 - (1 - u) ** 2;
export const clamp = (u) => Math.max(0, Math.min(1, u));
const bit = () => (Math.random() < 0.5 ? '0' : '1');
const inside = (p, c, hw, hh) => Math.abs(p.x - c.x) <= hw && Math.abs(p.y - c.y) <= hh;

// Measure a path: where it leaves the first chip and enters the second (s0, s1, along its length), and a point at any
// length, walked in the step's direction.
export function measure(path) {
  const m = el('path', { d: path.d }), probe = el('svg', { width: 0, height: 0, style: 'position:absolute' });
  probe.append(m); document.body.append(probe);
  const L = m.getTotalLength(), pt = (len) => { const q = m.getPointAtLength(path.rev ? L - len : len); return { x: q.x, y: q.y }; };
  const pts = Array.from({ length: 121 }, (_, i) => pt((L * i) / 120));
  probe.remove();
  let i0 = pts.findIndex((p) => !inside(p, path.a, path.hw, path.hh)), i1 = pts.findLastIndex((p) => !inside(p, path.b, path.hw, path.hh));
  if (i0 < 0 || i1 < i0) { i0 = 40; i1 = 80; }
  const at = (len) => { const f = clamp(len / L) * 120, i = Math.min(119, Math.floor(f)), t = f - i; return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t }; };
  return { L, s0: (L * i0) / 120, s1: (L * i1) / 120, at, pts: pts.slice(i0, i1 + 1) };
}
// Build one map's effect: its elements, and a draw(t) that places them at t ms.
function build(who, path) {
  const M = measure(path), span = M.s1 - M.s0, dur = DUR[who], g = el('g', { class: `fp-travel ${who}`, 'aria-hidden': 'true' });
  if (who === 'hunter') {
    const lit = el('polyline', { class: 'fp-travel-lit', points: M.pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') }), head = el('rect', { class: 'fp-travel-head', width: 5, height: 5 });
    lit.style.strokeDasharray = `${span} ${span + 1}`;
    g.append(lit, head);
    const draw = (t) => {
      const s = span * ease(clamp(t / dur)), p = M.at(M.s0 + s), j = () => (Math.random() < 0.3 ? (Math.random() - 0.5) * 3 : 0); // it glitches as it goes
      lit.style.strokeDashoffset = `${span - s}`;
      lit.style.opacity = t < dur ? 1 : Math.max(0, 1 - (t - dur) / 300);
      head.setAttribute('x', (p.x - 2.5 + j()).toFixed(1)); head.setAttribute('y', (p.y - 2.5 + j()).toFixed(1));
      head.style.opacity = t < dur ? 1 : 0;
    };
    return { g, top: null, draw, end: dur + 300 };
  }
  const N = 9, gap = 6.5, chars = Array.from({ length: N }, () => el('text', { 'text-anchor': 'middle' }, bit()));
  const scan = el('line', { class: 'fp-travel-scan' }), top = el('g', { class: 'fp-travel', 'aria-hidden': 'true' });
  g.append(...chars); top.append(scan);
  const scanAt = dur * 0.82;
  const draw = (t) => {
    const head = (span + N * gap) * ease(clamp(t / dur));
    chars.forEach((c, i) => {
      const s = head - i * gap, p = M.at(M.s0 + s);
      c.setAttribute('x', p.x.toFixed(1)); c.setAttribute('y', (p.y + 3).toFixed(1));
      c.style.opacity = s < 0 || s > span ? 0 : (1 - i / N).toFixed(2);
      if (Math.random() < 0.2) c.textContent = bit();
    });
    // The scan line: down the chip you walked into, once the code reaches it.
    const u = (t - scanAt) / SCAN, y = path.b.y - path.hh + 2 * path.hh * ease(clamp(u));
    scan.setAttribute('x1', (path.b.x - path.hw + 3).toFixed(1)); scan.setAttribute('x2', (path.b.x + path.hw - 3).toFixed(1));
    scan.setAttribute('y1', y.toFixed(1)); scan.setAttribute('y2', y.toFixed(1));
    scan.style.opacity = u < 0 || u > 1 ? 0 : (0.9 * (1 - u * u)).toFixed(2);
  };
  return { g, top, draw, end: Math.max(dur + 300, scanAt + SCAN) };
}

// Walk the trace from one room into the next: paths is { wide, tall }, each stepPath's result for that map (or null).
// who: you or the hunter; a new step of theirs replaces the one still playing. virus: the room's id when a live virus
// holds it (the Split).
export function playTravel(paths, who = 'you', { virus = null } = {}) {
  const key = who;
  stopTravel(key);
  const fx = {};
  for (const k of ['wide', 'tall']) if (paths[k]) fx[k] = build(who, paths[k]);
  const end = Math.max(0, ...Object.values(fx).map((f) => f.end)), t0 = performance.now();
  const me = (runs[key] = { raf: 0, fx, split: new Set() }), splitAt = DUR[who] * 0.82;
  const tick = () => {
    if (runs[key] !== me) return;
    const t = performance.now() - t0;
    if (t > end) return stopTravel(key);
    for (const k of Object.keys(fx)) {
      const svg = document.querySelector(`#page-view .fp-svg.${k}`), f = fx[k];
      if (!svg) continue;
      // Under the chips (the code goes into them) and over the traces; the scan line over everything.
      if (f.g.parentNode !== svg) svg.insertBefore(f.g, svg.querySelector('.fp-room'));
      if (f.top && f.top.parentNode !== svg) svg.append(f.top);
      f.draw(t);
      if (virus && t >= splitAt && !me.split.has(svg)) { me.split.add(svg); splitRoom(svg, virus, me); }
    }
    me.raf = requestAnimationFrame(tick);
  };
  me.raf = requestAnimationFrame(tick);
}
export function stopTravel(key = 'you') {
  const run = runs[key];
  if (!run) return;
  cancelAnimationFrame(run.raf);
  for (const f of Object.values(run.fx)) { f.g.remove(); f.top?.remove(); }
  for (const a of run.anims || []) a.cancel();
  for (const n of run.ghosts || []) n.remove();
  delete runs[key];
}

// The Split: the room's chip copied twice in the threat's red, each jumping out to one side and back, the chip itself
// shaking 2 px. Held steps, no flash.
const SPLIT = 200;
function splitRoom(svg, id, me) {
  const room = svg.querySelector(`.fp-room[data-room="${CSS.escape(id)}"]`);
  if (!room) return;
  const steps = (pts) => pts.map(([offset, v]) => ({ ...v, offset, easing: 'steps(1, end)' }));
  const anims = (me.anims ||= []), ghosts = (me.ghosts ||= []);
  for (const [dx, dy] of [[-9, 2], [10, -2]]) {
    const c = room.cloneNode(true);
    c.removeAttribute('data-room'); c.classList.add('fp-split'); c.setAttribute('aria-hidden', 'true');
    room.after(c); ghosts.push(c);
    const a = c.animate(steps([[0, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.85 }], [0.25, { transform: `translate(${-dx * 0.6}px, 0)`, opacity: 0.6 }], [0.5, { transform: `translate(${dx * 0.4}px, ${-dy}px)`, opacity: 0.5 }], [0.75, { transform: 'none', opacity: 0 }], [1, { transform: 'none', opacity: 0 }]]), { duration: SPLIT, fill: 'both' });
    a.onfinish = () => c.remove();
    anims.push(a);
  }
  anims.push(room.animate(steps([[0, { transform: 'translateX(2px)' }], [0.3, { transform: 'translateX(-2px)' }], [0.6, { transform: 'none' }], [1, { transform: 'none' }]]), { duration: SPLIT }));
}
