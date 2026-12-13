// BLACKBOX reading text into space (the feel pass's picks): what any tool would print about a server, printed beside it
// on the map, then folded into the map itself. Each moment is a one-shot of short-lived DOM layers over the map,
// animating transform and opacity, removed when done; text decodes from noise in a frame loop that runs only while a
// line decodes. A click or a key ends a moment at once. Their sounds are cues.mjs's (ts-*), timed to the same beats.

import { depthOf } from './cues.mjs';
import { FLOORS } from './data.mjs';
import { KINDS, linksOf, addrsOf, treeLines, roomList, seenOf, known } from './floorplan.mjs';

const NOISE = '#%&@$*+=?/<>0123456789ABCDEFGHJKLMNPRSTUVWXYZ';
const live = new Set(); // the moments playing: each { end }
// What a moment keeps hidden on the map while it plays (its own lifted copies stand in): re-applied when a redraw
// replaces the map under it (app.js render calls reholdMap).
const holds = new Set();
export function reholdMap() { if (!holds.size) return; const M = mapOf(); if (M) for (const h of holds) h(M); }
export const reading = () => live.size > 0;
export function stopReads() { for (const m of [...live]) m.end(); }

// A moment: its layer (fixed, over everything, pointer-events none), its animations, decodes and timers; ends itself
// after total ms, or on a click or a key. onEnd runs once.
// shift: ms every beat waits (the moment's layers stand still until then).
// clip: a screen rect the moment draws inside (the map's own box: nothing reaches your chrome); its coordinates are
// then the rect's (m.o, its top left on screen).
export function moment(total, onEnd = () => {}, shift = 0, clip = null, parent = document.body) {
  const outer = document.createElement('div');
  outer.className = clip ? 'tsx tsx-in' : 'tsx'; outer.setAttribute('aria-hidden', 'true');
  if (clip) Object.assign(outer.style, { left: `${clip.left}px`, top: `${clip.top}px`, width: `${clip.width}px`, height: `${clip.height}px` });
  parent.append(outer);
  let layer = outer;
  if (clip) { layer = document.createElement('div'); layer.className = 'tsx-cam'; outer.append(layer); } // what the camera moves
  const anims = [], timers = [], decs = [];
  let raf = 0, t0 = performance.now();
  const m = {
    layer, o: clip ? { x: clip.left, y: clip.top } : { x: 0, y: 0 },
    play(el, frames, delay, dur, easing = 'linear', fill = 'both') { if (!el) return null; const a = el.animate(frames, { delay: Math.max(0, delay + shift), duration: Math.max(1, dur), easing, fill }); anims.push(a); return a; },
    then(el, frames, delay, dur, easing = 'linear') { return m.play(el, frames, delay, dur, easing, 'forwards'); },
    at(ms, fn) { timers.push(setTimeout(fn, Math.max(0, ms + shift))); },
    // A span of text on the layer at (x, y) screen px, its top left, hidden until shown.
    text(html, x, y, cls = '') { const e = document.createElement('div'); e.className = `tsx-t ${cls}`; e.innerHTML = html; e.style.transform = `translate(${x}px, ${y}px)`; e.style.opacity = '0'; e._x = x; e._y = y; layer.append(e); return e; },
    // Show a span: in from a little left.
    show(e, delay, dur = 90, dx = -6, dy = 0) { m.play(e, [{ opacity: 0, transform: `translate(${e._x + dx}px, ${e._y + dy}px)` }, { opacity: 1, transform: `translate(${e._x}px, ${e._y}px)` }], delay, dur, 'ease-out'); },
    // Text decoding from noise to its letters, left to right, between t0 and t1 (ms).
    decode(el, text, a, b) { el.textContent = ''; decs.push({ el, text, a: a + shift, b: b + shift }); if (!raf) raf = requestAnimationFrame(frame); },
    end() {
      if (!live.has(m)) return;
      live.delete(m); cancelAnimationFrame(raf); timers.forEach(clearTimeout); anims.forEach((a) => a.cancel()); outer.remove();
      removeEventListener('keydown', m.end, true); removeEventListener('pointerdown', m.end, true);
      onEnd();
    },
  };
  function frame() {
    const t = performance.now() - t0;
    let busy = false;
    for (const d of decs) {
      if (t < d.a) { busy = true; continue; }
      if (d.done) continue;
      const p = Math.min(1, (t - d.a) / (d.b - d.a)), n = Math.floor(p * d.text.length);
      d.el.textContent = p >= 1 ? d.text : d.text.slice(0, n) + [...d.text.slice(n)].map((c, i) => (c === ' ' ? ' ' : NOISE[(Math.floor(t / 45) * 7 + i * 13 + n) % NOISE.length])).join('').slice(0, Math.max(0, Math.min(d.text.length - n, 3 + Math.floor(p * 20))));
      if (p >= 1) d.done = true; else busy = true;
    }
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  live.add(m);
  timers.push(setTimeout(m.end, total + shift));
  addEventListener('keydown', m.end, true); addEventListener('pointerdown', m.end, true);
  return m;
}
const mid = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const shownEl = (q, root = document) => [...root.querySelectorAll(q)].find((e) => e.getBoundingClientRect().width);

// ---------- a relay's ping (*Ping: Readout*) ----------
// The ping runs down the link from the relay's server to each ? it reaches, the ? answers, and its reply prints beside
// it: the time, then the family decoding. The family folds under the ? as its label (view.mjs .mfam), which stays.
export const PING = { back: 300, line: 450, fam: 530, famTo: 800, fold: 1250, foldFor: 300, label: 1450, done: 1700 };
// relay: the relay's server id; pinged: [{ id, family }]. Returns the moment, or null when the map isn't up.
export function playPing(app, relay, pinged) {
  const from = shownEl(`.map-svg [data-select="${CSS.escape(relay)}"] .mhit`, app)?.getBoundingClientRect();
  const qs = pinged.map((p) => ({ ...p, node: shownEl(`.map-svg [data-select="${CSS.escape(p.id)}"]`, app) })).filter((p) => p.node);
  if (!from || !qs.length) return null;
  const T = PING, m = moment(T.done), o = mid(from);
  for (const q of qs) {
    const r = q.node.querySelector('.mhit')?.getBoundingClientRect() || q.node.getBoundingClientRect(), c = mid(r), lab = q.node.querySelector('.mfam');
    const dot = document.createElement('div'); dot.className = 'tsx-dot'; m.layer.append(dot);
    m.play(dot, [{ opacity: 0, transform: `translate(${o.x}px, ${o.y}px)` }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: `translate(${c.x}px, ${c.y}px)`, offset: 0.9 }, { opacity: 0, transform: `translate(${c.x}px, ${c.y}px)` }], 0, T.back, 'cubic-bezier(.3,0,.4,1)');
    const ring = document.createElement('div'); ring.className = 'tsx-ring'; m.layer.append(ring);
    m.play(ring, [{ opacity: 0.85, transform: `translate(${c.x - 16}px, ${c.y - 16}px) scale(.5)` }, { opacity: 0, transform: `translate(${c.x - 16}px, ${c.y - 16}px) scale(1.3)` }], T.back, 700, 'ease-out');
    const ms = Math.max(4, Math.round(Math.hypot(c.x - o.x, c.y - o.y) / 8)); // the reply's time: the link's length
    const x = c.x + 24, y = c.y - 22;
    const a = m.text(`<span class="a">ping  ?  </span><span class="ms">${ms} ms</span>`, x, y), b = m.text('<span class="a">family  </span><span class="p"></span>', x, y + 18);
    m.show(a, T.line); m.show(b, T.fam); m.decode(b.querySelector('.p'), q.family.toUpperCase(), T.fam, T.famTo);
    const lr = lab?.getBoundingClientRect(), to = lr?.width ? { x: lr.left, y: lr.top } : { x: c.x - 14, y: c.y + 12 };
    [a, b].forEach((e, i) => m.then(e, [{ opacity: 1, transform: `translate(${e._x}px, ${e._y}px)` }, { opacity: 0, transform: `translate(${to.x}px, ${to.y}px) scale(.8)` }], T.fold + i * 40, T.foldFor, 'cubic-bezier(.4,0,.3,1)'));
    if (lab) m.play(lab, [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], T.label, 200, 'ease-out', 'backwards');
  }
  return m;
}

// ---------- the Core unsealing (*Core: Readout*) ----------
// After the vault's Dial: `mount /core` prints beside the Core and decodes to `open · resident`, the lines fold into the
// chip and SEALED drops, over a dark release (cues.mjs ts-unseal, on the same beats).
export const UNSEAL = { line: 200, gap: 120, decode: [320, 700], fold: 900, foldFor: 280, drop: 850, dropFor: 360, done: 1300 };
// Before the render that drops SEALED: the Core's tag, held where it stands (a copy of it in its own small SVG).
export function holdSeal() {
  const tag = shownEl('#page-view .fp-room.k-core.sealed .fp-tag');
  if (!tag) return null;
  const svg = tag.ownerSVGElement, r = tag.getBoundingClientRect(), k = svg.getScreenCTM().a, pad = 4;
  const bb = tag.getBBox(), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', `${svg.getAttribute('class') || ''} tsx-lift`);
  s.setAttribute('viewBox', `${bb.x - pad} ${bb.y - pad} ${bb.width + pad * 2} ${bb.height + pad * 2}`);
  Object.assign(s.style, { width: `${r.width + pad * 2 * k}px`, height: `${r.height + pad * 2 * k}px` });
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'fp-room k-core sealed'); g.append(tag.cloneNode(true)); s.append(g);
  const hold = document.createElement('div'); hold.className = 'tsx'; hold.setAttribute('aria-hidden', 'true'); document.body.append(hold);
  const at = { x: r.left - pad * k, y: r.top - pad * k };
  s.style.transform = `translate(${at.x}px, ${at.y}px)`; hold.append(s);
  const timer = setTimeout(() => hold.remove(), 4000); // never played (you left the map): let it go
  return { svg: s, at, done() { clearTimeout(timer); hold.remove(); } };
}
// core: the Core's room id; held: holdSeal()'s result, or null (SEALED already gone).
export function playUnseal(core, held) {
  const chip = shownEl(`#page-view .fp-room[data-room="${CSS.escape(core)}"] .fp-body`)?.getBoundingClientRect();
  const T = UNSEAL, m = moment(T.done), x = chip.right + 14, y = chip.top + 6;
  if (!chip) { held?.done(); return null; }
  if (held) {
    m.layer.append(held.svg); held.done(); held.svg.style.transform = `translate(${held.at.x}px, ${held.at.y}px)`;
    m.then(held.svg, [{ opacity: 1, transform: `translate(${held.at.x}px, ${held.at.y}px)` }, { opacity: 0, transform: `translate(${held.at.x}px, ${held.at.y + 10}px)` }], T.drop, T.dropFor, 'ease-in');
  }
  const a = m.text('<span class="a">mount /core</span>', x, y), b = m.text('<span class="n">/core  </span><span class="h"></span>', x, y + 16);
  m.show(a, T.line); m.show(b, T.line + T.gap); m.decode(b.querySelector('.h'), 'open · resident', ...T.decode);
  [a, b].forEach((e, i) => m.then(e, [{ opacity: 1, transform: `translate(${e._x}px, ${e._y}px)` }, { opacity: 0, transform: `translate(${chip.left + 10}px, ${chip.top - 14 - i * 16}px) scale(.8)` }], T.fold + i * 40, T.foldFor, 'cubic-bezier(.4,0,.3,1)'));
  return m;
}

// ---------- a hub's first visit (*Hub: Label*) ----------
// The hub's name settles low on the page in its colour, like a floor's Label (the Horizon's word), with HUB · FLOOR ·
// LV under it, then fades (cues.mjs hub-label: a soft boom and a low fifth over the hub's own bed). First visit only;
// the hub's menu opens once it ends (onEnd; a click or a key ends it at once).
export const HUB_LABEL = { in: 150, inFor: 900, sub: 650, subFor: 500, out: 2700, outFor: 700, subOut: 2600, done: 3400, low: 0.75 };
export function playHubLabel(page, name, sub, colour, onEnd = () => {}) {
  const r = page?.getBoundingClientRect();
  if (!r?.width) return null;
  const T = HUB_LABEL, m = moment(T.done, onEnd), y = r.top + r.height * T.low;
  const a = m.text('', r.left, y, 'tsx-hub'), b = m.text('', r.left, y + 38, 'tsx-hubsub');
  a.textContent = name; b.textContent = sub;
  for (const e of [a, b]) e.style.width = `${r.width}px`;
  a.style.color = colour;
  m.play(a, [{ opacity: 0, transform: `translate(${r.left}px, ${y + 10}px)` }, { opacity: 1, transform: `translate(${r.left}px, ${y}px)` }], T.in, T.inFor, 'cubic-bezier(.2,.7,.2,1)');
  m.show(b, T.sub, T.subFor, 0, 6);
  m.then(a, [{ opacity: 1 }, { opacity: 0 }], T.out, T.outFor, 'ease-in'); m.then(b, [{ opacity: 1 }, { opacity: 0 }], T.subOut, T.outFor, 'ease-in');
  return m;
}

// ---------- lifting a piece of an SVG map ----------
// The node as its own small SVG on a moment's layer, at exactly its place and scale (its own compositor layer, so moving
// it costs nothing else). The map's own stays hidden (.tsx-gone) until the moment ends.
const NS = 'http://www.w3.org/2000/svg';
export function lift(node, m, { pad = 10, clip = false } = {}) {
  const svg = node.ownerSVGElement, r = node.getBoundingClientRect(), M = svg.getScreenCTM(), k = M.a;
  const u = { x: (r.left - M.e) / k - pad, y: (r.top - M.f) / k - pad, w: r.width / k + pad * 2, h: r.height / k + pad * 2 };
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', `${(svg.getAttribute('class') || '').replace(/\btsx-\S+/g, '').replace(/\b(fp-svg|wide|tall|zoomed)\b/g, '')} tsx-lift`); // not an .fp-svg: the page's own code looks for that
  s.setAttribute('viewBox', `${u.x} ${u.y} ${u.w} ${u.h}`); s.setAttribute('preserveAspectRatio', 'none');
  const box = { left: r.left - pad * k - m.o.x, top: r.top - pad * k - m.o.y, width: u.w * k, height: u.h * k };
  Object.assign(s.style, { width: `${box.width}px`, height: `${box.height}px` });
  const cl = node.cloneNode(true); cl.classList?.remove('tsx-gone'); cl.removeAttribute?.('data-select'); s.append(cl);
  let host = s;
  if (clip) { host = document.createElement('div'); host.className = 'tsx-clip'; Object.assign(host.style, { width: `${box.width}px`, height: `${box.height}px` }); const inner = document.createElement('div'); host.append(inner); inner.append(s); host.inner = inner; }
  host.style.transform = `translate(${box.left}px, ${box.top}px)`; host.style.opacity = '0';
  host.box = box; m.layer.append(host);
  return host;
}
// A clipped lift revealed from one side (dir: unit x or y), transforms only: the clip slides in while its content
// slides the other way, so the content stays put.
export function wipe(m, host, dir, delay, dur, easing = 'cubic-bezier(.3,0,.2,1)') {
  const { left, top, width, height } = host.box, W = dir.x * width, H = dir.y * height;
  m.play(host, [{ transform: `translate(${left - W}px, ${top - H}px)`, opacity: 1 }, { transform: `translate(${left}px, ${top}px)`, opacity: 1 }], delay, dur, easing);
  m.play(host.inner, [{ transform: `translate(${W}px, ${H}px)` }, { transform: 'translate(0px, 0px)' }], delay, dur, easing);
}
const axis = (d) => (Math.abs(d.x) > Math.abs(d.y) ? { x: Math.sign(d.x), y: 0 } : { x: 0, y: Math.sign(d.y) });

// ---------- a new trace (*Readout*) ----------
// The trace prints its route beside the ?: the hop before it, then its own name decoding, then its kind, level and
// the ?s it saw past it. The lines fold into the map: the name and level into the label, the kind into the glyph,
// and each ? flies out down its new link (cues.mjs ts-trace on the same beats).
export const TRACE = { t0: 250, line: 80, hold: 380, node: 230, q: 420, qGap: 110, qFor: 420 };
const KIND_WORD = { mailhub: 'mailhub', relay: 'name server', mirror: 'mirror', archive: 'archive', lab: 'lab', router: 'router', honeypot: 'honeypot', cold: 'cold storage' };
const tr = (g) => { const x = (g.getAttribute('transform') || '').match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/); return x ? { x: +x[1], y: +x[2] } : { x: 0, y: 0 }; };
const same = (p, q) => Math.abs(p.x - q.x) < 1.5 && Math.abs(p.y - q.y) < 1.5;
// loc: { id, name, level, template }; hids: the ids of the ?s past it. Returns { m, beats } or null (the map isn't up).
export function playTrace(app, loc, hids, { times = true, delay = 0 } = {}) {
  const SV = shownEl('.map-canvas .map-svg', app);
  const sel = (id) => SV?.querySelector(`[data-select="${CSS.escape(id)}"]`);
  const NODE = sel(loc.id);
  if (!SV || !NODE || !NODE.getBoundingClientRect().width) return null;
  const NP = tr(NODE), NEWQ = hids.map(sel).filter(Boolean), QP = NEWQ.map(tr);
  const LINKS = [...SV.querySelectorAll('line.mlink')].map((l) => ({ l, a: { x: +l.getAttribute('x1'), y: +l.getAttribute('y1') }, b: { x: +l.getAttribute('x2'), y: +l.getAttribute('y2') } }));
  const touching = LINKS.filter((k) => same(k.a, NP) || same(k.b, NP)).map((k) => ({ ...k, far: same(k.a, NP) ? k.b : k.a }));
  const OUT = touching.filter((k) => QP.some((q) => same(q, k.far))), VIA = touching.find((k) => !OUT.includes(k)) || null;
  const VIA_NODE = VIA && [...SV.querySelectorAll('[data-select]')].find((g) => same(tr(g), VIA.far));
  const PROTO = [...SV.querySelectorAll('.mnode.hidden')].find((g) => !NEWQ.includes(g));
  // Read everything first.
  const T = TRACE, M = SV.getScreenCTM(), at = (p) => { const q = new DOMPoint(p.x, p.y).matrixTransform(M); return { x: q.x, y: q.y }; };
  const nc = at(NP), label = NODE.querySelector('text.mlabel'), lv = `lv ${loc.level}`, full = label?.textContent || '';
  const lm = label?.getScreenCTM(), sc = (p) => { const q = new DOMPoint(p.x, p.y).matrixTransform(lm); return { x: q.x, y: q.y }; };
  const chars = label ? [...Array(label.getNumberOfChars()).keys()].map((i) => ({ ...sc(label.getStartPositionOfChar(i)) })) : [];
  const nameAt = chars[0], lvAt = full.indexOf(lv) >= 0 ? chars[full.indexOf(lv)] : null, fsPx = label ? parseFloat(getComputedStyle(label).fontSize) * M.a : 13;
  const glyph = NODE.querySelector('.sv-kind')?.getBoundingClientRect();
  const busy = [...SV.querySelectorAll('[data-select]')].filter((g) => g !== NODE && !NEWQ.includes(g)).map((g) => g.getBoundingClientRect()).filter((r) => r.width);
  const pane = SV.parentElement.getBoundingClientRect();
  const m = moment(T.t0 + 3 * T.line + T.hold + T.q + NEWQ.length * T.qGap + 700, () => gone.forEach((e) => e.classList.remove('tsx-gone')), delay);
  // The pieces lifted, the map's own hidden; the ? it was stands in for the node until it turns.
  const node = lift(NODE, m, { pad: 12 }), nb = node.box; node.style.transformOrigin = `${nc.x - nb.left}px ${nc.y - nb.top}px`;
  const outs = OUT.map((k) => {
    const q = NEWQ[QP.findIndex((p) => same(p, k.far))], host = lift(q, m, { pad: 6 }), lk = lift(k.l, m, { pad: 4, clip: true }), c = at(k.far);
    host.style.transformOrigin = `${c.x - host.box.left}px ${c.y - host.box.top}px`;
    return { host, lk, c, ad: axis({ x: c.x - nc.x, y: c.y - nc.y }), pan: Math.max(-1, Math.min(1, (c.x - nc.x) / 200)) * 0.5 };
  });
  const via = VIA && { lk: lift(VIA.l, m, { pad: 4, clip: true }), ad: axis({ x: nc.x - at(VIA.far).x, y: nc.y - at(VIA.far).y }), name: (VIA_NODE?.getAttribute('aria-label') || '').split(',')[0] };
  let fake = null;
  if (PROTO) {
    fake = PROTO.cloneNode(true); fake.setAttribute('transform', `translate(${NP.x} ${NP.y})`); fake.querySelectorAll('text.mlabel, text.msub, .mfam').forEach((t) => t.remove());
    fake.querySelector('.marc')?.setAttribute('stroke-dasharray', '50.3 50.3');
    SV.insertBefore(fake, NODE); const f = lift(fake, m, { pad: 6 }); fake.remove(); fake = f; fake.style.opacity = '1';
    fake.style.transformOrigin = `${nc.x - fake.box.left}px ${nc.y - fake.box.top}px`;
  }
  const gone = [NODE, ...NEWQ, ...OUT.map((k) => k.l), ...(VIA ? [VIA.l] : [])];
  gone.forEach((e) => e.classList.add('tsx-gone'));
  // The readout, beside the ? where it fits clear of the other servers (else the nearest clear place in the map).
  const probe = m.text('0000000000', 0, 0); const pr = probe.getBoundingClientRect(), ch = pr.width / 10, lh = parseFloat(getComputedStyle(probe).lineHeight) || 18; probe.remove();
  const kind = KIND_WORD[loc.template] || loc.template || 'server', len = (k) => Math.hypot(k.far.x - NP.x, k.far.y - NP.y);
  const ms1 = Math.max(4, Math.round((VIA ? len(VIA) : 120) / 10)), ms2 = ms1 + Math.max(6, Math.round(ms1 * 1.6));
  const L1 = `1  ${via?.name || 'HOME'}`, L2 = `2  ${loc.name}`, w = Math.max(L1.length, L2.length) + (times ? 2 : 0), W = (w + (times ? 6 : 0)) * ch, Hb = 3 * lh;
  const clampX = (x) => Math.max(pane.left + 8, Math.min(pane.right - W - 8, x));
  const free = (x, y) => x >= pane.left + 4 && y >= pane.top + 4 && x + W <= pane.right - 4 && y + Hb <= pane.bottom - 4 && !busy.some((r) => x < r.right + 6 && x + W > r.left - 6 && y < r.bottom + 4 && y + Hb > r.top - 4) && !(x < nc.x + 22 && x + W > nc.x - 22 && y < nc.y + 22 && y + Hb > nc.y - 22);
  const cands = [[nc.x + 34, nc.y - lh * 1.5], [nc.x - 34 - W, nc.y - lh * 1.5], [clampX(nc.x - W / 2), nc.y + 28], [clampX(nc.x - W / 2), nc.y - 30 - Hb]];
  for (let d = 0; d < 40; d++) for (const sg of [1, -1]) for (const x of [clampX(nc.x - W / 2), clampX(nc.x + 30), clampX(nc.x - 30 - W)]) cands.push([x, nc.y - Hb / 2 + sg * d * lh * 0.5]);
  const [x0, y0] = cands.find(([x, y]) => free(x, y)) || cands[2];
  const pad = (s, n) => s + ' '.repeat(Math.max(0, n - s.length));
  const rows = [[['a', pad(L1, w)], ['ms', times ? `${ms1} ms` : '']], [['a', '2  '], ['n', pad(loc.name, w - 3)], ['ms', times ? `${ms2} ms` : '']], [['a', '   '], ['p', kind], ['a', ' · '], ['lv', lv], ['a', ' · '], ...outs.map(() => ['q', '? '])]];
  const reads = [], spans = [];
  rows.forEach((row, i) => {
    let x = x0; const y = y0 + i * lh, t = T.t0 + i * T.line;
    for (const [cls, text] of row) { if (text) { const s = m.text('', x, y, ''); s.innerHTML = `<span class="${cls}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`; s._cls = cls; s._text = text; s._row = i; spans.push(s); m.show(s, t); } x += text.length * ch; }
    reads.push(t);
  });
  const TF = T.t0 + 3 * T.line + T.hold, OPEN = 'cubic-bezier(.55,0,.15,1)';
  const fly = (s, to, k, d = 440, fade = 0.85) => m.then(s, [{ transform: `translate(${s._x}px, ${s._y}px) scale(1)`, opacity: 1 }, { transform: `translate(${to.x}px, ${to.y}px) scale(${k})`, opacity: 1, offset: fade }, { transform: `translate(${to.x}px, ${to.y}px) scale(${k})`, opacity: 0 }], TF, d, OPEN);
  const kk = fsPx / 12; // the readout's type is 12px (.tsx-t)
  for (const s of spans) {
    if (s._row === 1 && s._cls === 'n' && nameAt) fly(s, { x: nameAt.x, y: nameAt.y - fsPx * 0.82 }, kk);
    else if (s._cls === 'lv' && lvAt) fly(s, { x: lvAt.x, y: lvAt.y - fsPx * 0.82 }, kk);
    else if (s._cls === 'p' && glyph) fly(s, { x: glyph.left + glyph.width / 2 - (s._text.length * ch * 0.4) / 2, y: glyph.top + glyph.height / 2 - lh * 0.2 }, 0.4, 380, 0.6);
    else if (s._cls !== 'q') m.then(s, [{ opacity: 1 }, { opacity: 0 }], TF, 180, 'ease-in');
  }
  if (fake) m.then(fake, [{ opacity: 1, transform: `translate(${fake.box.left}px, ${fake.box.top}px) scale(1)` }, { opacity: 0, transform: `translate(${fake.box.left}px, ${fake.box.top}px) scale(.6)` }], TF + 160, 200, 'ease-in');
  m.play(node, [{ opacity: 0, transform: `translate(${nb.left}px, ${nb.top}px) scale(.55)` }, { opacity: 1, transform: `translate(${nb.left}px, ${nb.top}px) scale(1)` }], TF + 220, 300, 'cubic-bezier(.2,.8,.3,1.15)');
  if (via) wipe(m, via.lk, via.ad, TF, 300, 'linear');
  const qs = spans.filter((s) => s._cls === 'q'), outBeats = [];
  outs.forEach((o, i) => {
    const s = qs[i], t = TF + T.q + i * T.qGap, d = T.qFor;
    if (s) m.then(s, [{ transform: `translate(${s._x}px, ${s._y}px)`, opacity: 1 }, { transform: `translate(${nc.x - ch / 2}px, ${nc.y - lh / 2}px)`, opacity: 1, offset: 0.3 }, { transform: `translate(${o.c.x - ch / 2}px, ${o.c.y - lh / 2}px)`, opacity: 1, offset: 0.92 }, { transform: `translate(${o.c.x - ch / 2}px, ${o.c.y - lh / 2}px)`, opacity: 0 }], t, d, 'cubic-bezier(.4,0,.3,1)');
    wipe(m, o.lk, o.ad, t + d * 0.3, d * 0.62, 'linear');
    const b = o.host.box; m.play(o.host, [{ opacity: 0, transform: `translate(${b.left}px, ${b.top}px) scale(.5)` }, { opacity: 1, transform: `translate(${b.left}px, ${b.top}px) scale(1)` }], t + d * 0.82, 240, 'cubic-bezier(.2,.8,.3,1.2)');
    outBeats.push({ t: (t + d * 0.85) / 1000, pan: o.pan });
  });
  const beats = { reads: reads.map((x) => x / 1000), node: (TF + T.node) / 1000, outs: outBeats, pan: Math.max(-0.4, Math.min(0.4, (nc.x / innerWidth - 0.5) * 0.8)) };
  return { m, beats };
}

// ---------- a floor reached for the first time (*Label*) ----------
// The lift's line goes down and the floor answers (cues.mjs arrive); on the answer the floor's name settles low on its
// ground, like the Horizon's word, a letter at a time, its band under it, and fades. It sits higher where a server or
// a ? would be under it.
export const ARRIVAL = { letter: 55, rise: 420, sub: 600, subFor: 500, out: 4400, outFor: 900 };
export function playArrival(app, floor, { from = 1, to = floor } = {}) {
  const SV = shownEl('.map-canvas .map-svg', app), F = FLOORS[floor - 1];
  if (!SV || !F) return null;
  const band = F.band, echo = Math.round(depthOf(to, Math.max(1, Math.abs(to - from))).at * 1000);
  return groundLabel(SV, '.mnode', F.name, `Floor ${floor}${band ? ` · lv ${band[0]}–${band[1]}` : ''}`, false, echo);
}
// A server's depth (depths.mjs), walked into through its way down or up: its name low on its ground, as a floor's.
export function playDepthLabel(app, name, sub, { from = 1, to = 2 } = {}) {
  const SV = shownEl('.fp-svg', app);
  if (!SV) return null;
  return groundLabel(SV, '.fp-room', name, sub, true, Math.round(depthOf(to, Math.max(1, Math.abs(to - from))).at * 1000));
}
function groundLabel(SV, nodeSel, name, sub, boxes, echo) {
  const r = SV.getBoundingClientRect(), pane = SV.parentElement.getBoundingClientRect();
  const box = { left: Math.max(r.left, pane.left), right: Math.min(r.right, pane.right), top: Math.max(r.top, pane.top), bottom: Math.min(r.bottom, pane.bottom) };
  const phone = innerWidth <= 700, half = Math.min(phone ? 175 : 270, boxes ? 40 + name.length * 22 : 999), cx = (box.left + box.right) / 2, H = box.bottom - box.top;
  const rects = [...SV.querySelectorAll(nodeSel)].map((g) => (g.querySelector('.mhit') || g).getBoundingClientRect()).filter((q) => q.width);
  const nodes = rects.map((q) => ({ x: q.left + q.width / 2, y: q.top + q.height / 2 }));
  const under = boxes // a room is big: the label clear of its whole box (a depth's rooms map)
    ? (yy) => rects.filter((q) => q.right > cx - half && q.left < cx + half && q.bottom > yy - 10 && q.top < yy + 60).length
    : (yy) => nodes.filter((n) => Math.abs(n.x - cx) < half && n.y > yy - 34 && n.y < yy + 64).length;
  const ys = [0.8, 0.64, 0.2, 0.1, 0.9, 0.72, 0.5, 0.36].map((k) => box.top + H * k), y = ys.find((yy) => !under(yy)) ?? ys.reduce((a, b) => (under(b) < under(a) ? b : a)); // the fewest under it on a crowded floor
  const T = ARRIVAL, m = moment(echo + T.out + T.outFor);
  const lbl = document.createElement('div'); lbl.className = 'tsx-floor';
  Object.assign(lbl.style, { width: `${box.right - box.left}px`, transform: `translate(${box.left}px, ${y}px)` });
  lbl.innerHTML = `<div class="nm">${[...name].map((c) => `<span>${c === ' ' ? '&nbsp;' : c.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('')}</div><div class="sb"></div>`;
  lbl.querySelector('.sb').textContent = sub;
  m.layer.append(lbl);
  [...lbl.querySelectorAll('.nm span')].forEach((sp, i) => m.play(sp, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], echo + 60 + i * T.letter, T.rise, 'ease-out'));
  m.play(lbl.querySelector('.sb'), [{ opacity: 0 }, { opacity: 1 }], echo + T.sub, T.subFor, 'ease-out');
  m.then(lbl, [{ opacity: 1 }, { opacity: 0 }], echo + T.out, T.outFor, 'ease-in');
  return { m, settled: echo + 60 + name.length * T.letter + T.rise };
}

// ---------- the rooms map: a server as its folders ----------
// Each room's folder: the server kind's own directory names (floorplan.mjs KINDS dirs), handed out down the tree from
// the entry; the hidden room isn't on the tree until it opens, and takes the last name. { id: { dir, path, parent, depth } }
const SKIP = new Set(['slave', 'cache', 'mirror', 'vault', 'cgi-bin', 'core', 'keys', 'honey', 'trap', 'bait', 'decoy', 'lure', 'snare']);
export function foldersOf(g, kind) {
  const secret = Object.values(g.rooms).find((r) => r.kind === 'secret'), adj = {};
  for (const [a, b] of g.links) { if (secret && (a === secret.id || b === secret.id)) continue; (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); }
  const all = (KINDS[kind]?.dirs || ['srv', 'var', 'opt', 'home', 'etc', 'data']).filter((d) => !SKIP.has(d)), last = all[all.length - 1], dirs = all.slice(0, -1);
  const order = [g.entry], depth = { [g.entry]: 0 }, parent = {}, num = (x) => Number(String(x).replace(/\D/g, '')) || 0;
  for (let i = 0; i < order.length; i++) for (const n of (adj[order[i]] || []).slice().sort((x, y) => num(x) - num(y))) if (!(n in depth)) { depth[n] = depth[order[i]] + 1; parent[n] = order[i]; order.push(n); }
  const dir = { [g.entry]: '/' };
  let k = 0;
  for (const id of order.slice(1)) dir[id] = dirs[k++ % dirs.length];
  if (secret) { dir[secret.id] = last; parent[secret.id] = secret.off || null; depth[secret.id] = (depth[secret.off] ?? 3) + 1; }
  const path = (id) => (id === g.entry ? '/' : (parent[id] && parent[id] !== g.entry ? path(parent[id]) : '') + '/' + dir[id]);
  return Object.fromEntries(Object.keys(g.rooms).map((id) => [id, { dir: dir[id] || '', path: dir[id] ? path(id) : '', parent: parent[id] || null, depth: depth[id] ?? null }]));
}
// The rooms map on screen: its svg, its rooms by id, its links (each one's pieces in one group, its two rooms found by
// its ends). Grouping the links rewrites the drawn map's children in place; the next redraw replaces them.
// The map's pane less what floats over its foot (a phone's Wait / Jack out bar, the notice): a readout or a stamp never
// lands under them (the Mapped listing covered the bar).
function paneOf(SVG) {
  const r = (SVG.closest('.fp-map, .fp-scroll') || SVG.parentElement).getBoundingClientRect();
  let bottom = r.bottom;
  for (const el of document.querySelectorAll('#page-view .fp-acts, #notice')) {
    const b = el.getBoundingClientRect();
    if (b.height && getComputedStyle(el).position === 'fixed' && b.top > r.top + r.height / 2 && b.top < bottom && b.right > r.left && b.left < r.right) bottom = b.top - 8;
  }
  return { left: r.left, right: r.right, top: r.top, bottom, width: r.width, height: bottom - r.top };
}
function mapOf(root = document) {
  const SVG = shownEl('#page-view .fp-svg', root);
  if (!SVG) return null;
  if (!SVG._tsx) {
    let cur = null;
    for (const c of [...SVG.children]) {
      const cls = c.getAttribute('class') || '';
      if (c.tagName === 'g' && /\breveal\b/.test(cls) && c.querySelector('.fp-bed')) { c.classList.add('tsx-link'); cur = null; continue; }
      if (/\bfp-bed\b/.test(cls)) { cur = document.createElementNS(NS, 'g'); cur.setAttribute('class', 'tsx-link'); SVG.insertBefore(cur, c); cur.append(c); continue; }
      if (cur && /\b(fp-link|fp-under|flow)\b/.test(cls)) { cur.append(c); continue; }
      cur = null;
    }
    SVG._tsx = true;
  }
  const G = Object.fromEntries([...SVG.querySelectorAll('.fp-room[data-room]')].map((g) => [g.dataset.room, g]));
  const cen = (g) => { const b = g.querySelector('.fp-body').getBBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const C = Object.fromEntries(Object.entries(G).map(([id, g]) => [id, cen(g)]));
  const near = (p) => Object.entries(C).sort((a, b) => Math.hypot(a[1].x - p.x, a[1].y - p.y) - Math.hypot(b[1].x - p.x, b[1].y - p.y))[0]?.[0];
  const links = [...SVG.querySelectorAll('.tsx-link')].map((g) => {
    const bed = g.querySelector('.fp-bed'); if (!bed) return null;
    let p, q;
    if (bed.tagName === 'line') { p = { x: +bed.getAttribute('x1'), y: +bed.getAttribute('y1') }; q = { x: +bed.getAttribute('x2'), y: +bed.getAttribute('y2') }; }
    else { const n = (bed.getAttribute('d').match(/-?[\d.]+/g) || []).map(Number); p = { x: n[0], y: n[1] }; q = { x: n[n.length - 2], y: n[n.length - 1] }; }
    return { g, a: near(p), b: near(q) };
  }).filter(Boolean);
  return { SVG, G, links, linksOf: (id) => links.filter((k) => k.a === id || k.b === id), pane: paneOf(SVG) };
}
const unhide = () => { mapOf()?.SVG.querySelectorAll('.tsx-gone').forEach((e) => e.classList.remove('tsx-gone')); reholdMap(); }; // what the others still hold stays held
// A room's pieces on screen, relative to the layer's origin o.
function roomBox(g, o) {
  const rel = (r) => r && r.width && ({ x: r.left - o.x, y: r.top - o.y, w: r.width, h: r.height, cx: r.left + r.width / 2 - o.x, cy: r.top + r.height / 2 - o.y });
  const q = (sel) => g.querySelector(sel)?.getBoundingClientRect();
  return { body: rel(q('.fp-body')), addr: rel(q('.fp-addr text')), name: rel(q('.fp-name') || q('.fp-q')) };
}
function liftRoom(m, g, b) {
  const h = lift(g, m, { pad: 14 }); h.style.zIndex = '2';
  h.style.transformOrigin = `${b.body.cx - h.box.left}px ${b.body.cy - h.box.top}px`;
  return h;
}
function chipIn(m, h, ms, dur = 240) {
  const b = h.box, T0 = `translate(${b.left}px, ${b.top}px)`;
  m.play(h, [{ opacity: 0, transform: `${T0} scale(.9)` }, { opacity: 1, transform: `${T0} scale(1)` }], ms, dur, 'cubic-bezier(.2,.7,.3,1)');
}
// A link lifted and clipped for a wipe from room `from` toward its other end.
function liftLink(m, k, from, CEN) {
  const h = lift(k.g, m, { pad: 8, clip: true }); h.style.zIndex = '1';
  const to = k.a === from ? k.b : k.a, p = CEN[from], q = CEN[to], dx = q.cx - p.cx, dy = q.cy - p.cy, n = Math.hypot(dx, dy) || 1;
  h.way = { x: Math.round(dx / n), y: Math.round(dy / n) };
  return h;
}
function probe(m, cls = '') { const pr = m.text('0000000000', 0, 0, cls); pr.style.opacity = '0'; const r = pr.getBoundingClientRect(), cs = getComputedStyle(pr); pr.remove(); return { w: r.width / 10, lh: parseFloat(cs.lineHeight) || 18, fs: parseFloat(cs.fontSize) || 12 }; }
function cubic(x1, y1, x2, y2) {
  const bx = (t) => 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3, by = (t) => 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  return (x) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const mm = (lo + hi) / 2; if (bx(mm) < x) lo = mm; else hi = mm; } return by((lo + hi) / 2); };
}
const padR = (t, n) => t + ' '.repeat(Math.max(0, n - t.length));
const escT = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const OPEN_E = 'cubic-bezier(.55,0,.15,1)';
// The point where the line from a room's centre toward p leaves its chip (p itself when p is inside it).
function edge(b, p) {
  const dx = p.x - b.cx, dy = p.y - b.cy, k = Math.min(dx ? b.w / 2 / Math.abs(dx) : Infinity, dy ? b.h / 2 / Math.abs(dy) : Infinity);
  return k >= 1 ? { x: p.x, y: p.y } : { x: b.cx + dx * k, y: b.cy + dy * k };
}
// A thread from a to b (layer coords) following two moving points: frames of a 1px line scaled to its length.
function thread(m, A, B, t0, t1, fadeIn, n = 18) {
  const th = document.createElement('div'); th.className = 'tsx-thread'; th.style.opacity = '0'; m.layer.append(th);
  const fr = [];
  for (let i = 0; i <= n; i++) { const t = t0 + ((t1 - t0) * i) / n, a = A(t), b = B(t), len = Math.max(0.001, Math.hypot(b.x - a.x, b.y - a.y)), ang = Math.atan2(b.y - a.y, b.x - a.x); fr.push({ transform: `translate(${a.x}px, ${a.y}px) rotate(${ang}rad) scaleX(${len})`, offset: i / n }); }
  m.play(th, fr, t0, t1 - t0, 'linear');
  const span = t1 - t0 + 220;
  m.play(th, [{ opacity: 0 }, { opacity: 0, offset: Math.max(0, (fadeIn - t0) / span) }, { opacity: 1, offset: Math.min(0.8, (fadeIn + 160 - t0) / span) }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], t0, span);
}

// ---------- first entry into a server (*Unfold*) ----------
// The Carrier opens its circle onto the server as text: its tree printed at your room, the rooms you haven't seen as
// ?, the way ls does. Each branch swings out to its room carrying its folders, then they swing out from it; the
// threads between them become the links, and the rooms come up where the text lands. 2.75 s; the Carrier's ring
// waits for it (bootfx.mjs playConnect's ringAt). Returns { m, ring, beats } (cues.mjs ts-entry), or null.
export const ENTRY = { print: 600, line: 38, hold: 230, p1: 470, gap: 400, p2: 470 };
export function playEntry(s) {
  const M = s.rooms && mapOf();
  if (!M) return null;
  const R = s.rooms, g = R.graph, F = foldersOf(g, R.kind), addr = addrsOf(g), clip = M.pane;
  const hold = (MM) => MM.SVG.classList.add('tsx-hold');
  const m = moment(4000, () => { holds.delete(hold); mapOf()?.SVG.classList.remove('tsx-hold'); }, 0, clip), o = m.o;
  const inView = (r) => { const w = Math.min(r.right, clip.right) - Math.max(r.left, clip.left), h = Math.min(r.bottom, clip.bottom) - Math.max(r.top, clip.top); return w > 0 && h > 0 && (w * h) / (r.width * r.height) > 0.2; };
  const ids = Object.keys(M.G).filter((id) => inView(M.G[id].querySelector('.fp-body').getBoundingClientRect()));
  if (!ids.length || !ids.includes(g.entry)) { m.end(); return null; }
  const rooms = ids.map((id) => {
    const el = M.G[id], kn = known(s, id), lv = kn ? (el.querySelector('.fp-lvl text')?.textContent || '').trim() : '';
    return { id, depth: F[id]?.depth ?? 9, parent: F[id]?.parent, dir: F[id]?.dir || '', addr: addr[id] || '', name: (kn ? g.rooms[id].path : '?') + (lv ? ` ${lv}` : ''), tone: (el.getAttribute('class').match(/\bt-(\w+)/) || [])[1] || 'fog', b: roomBox(el, o), x01: (el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2) / innerWidth };
  });
  const byId = Object.fromEntries(rooms.map((r) => [r.id, r])), entry = byId[g.entry];
  for (const r of rooms) { r.host = liftRoom(m, M.G[r.id], r.b); }
  const CEN = Object.fromEntries(rooms.map((r) => [r.id, r.b.body]));
  const links = M.links.filter((k) => byId[k.a] && byId[k.b]).map((k) => {
    const [from, to] = (byId[k.a].depth <= byId[k.b].depth) ? [byId[k.a], byId[k.b]] : [byId[k.b], byId[k.a]];
    return { from, to, host: liftLink(m, k, from.id, CEN) };
  });
  hold(M); holds.add(hold);
  // The tree.
  const T = ENTRY, ch = probe(m), lh = ch.lh, cw = ch.w;
  const kids = (id) => rooms.filter((r) => r.parent === id).sort((a, b) => a.addr.localeCompare(b.addr));
  const ordered = [], pre = {};
  const walk = (r, prefix, last, depth) => { pre[r.id] = depth === 0 ? '' : prefix + (last ? '└─ ' : '├─ '); ordered.push(r); const ks = kids(r.id); ks.forEach((k, i) => walk(k, depth === 0 ? '' : prefix + (last ? '   ' : '│  '), i === ks.length - 1, depth + 1)); };
  walk(entry, '', true, 0);
  for (const r of rooms) if (!ordered.includes(r)) { pre[r.id] = '└─ '; ordered.push(r); }
  const left = (r) => pre[r.id] + (r.depth === 0 ? '/' : r.dir), wL = Math.max(...ordered.map((r) => left(r).length)) + 2;
  const rowsText = ordered.map((r) => ({ r, g: pre[r.id], p: padR(r.depth === 0 ? '/' : r.dir, wL - pre[r.id].length), a: `${r.addr} `, n: r.name }));
  const w0 = (rowsText[0].g + rowsText[0].p + rowsText[0].a + rowsText[0].n).length * cw;
  const x0 = Math.round(entry.b.body.cx - w0 / 2), y0 = Math.round(entry.b.body.cy - lh / 2);
  const TU = T.print + rowsText.length * T.line + T.hold, P2s = TU + T.gap, reads = [], lands = [], landAt = {}, home = {}, size = {}, rowEl = {};
  rowsText.forEach((row, i) => {
    const e = m.text(`<span class="g">${escT(row.g)}</span><span class="p">${escT(row.p)}</span><span class="a">${escT(row.a)}</span><span class="n${row.r.tone === 'hot' ? ' h' : row.r.tone === 'you' ? ' you' : row.r.tone === 'fog' ? ' q' : ''}">${escT(row.n)}</span>`, x0, y0 + i * lh);
    const w = (row.g + row.p + row.a + row.n).length * cw;
    rowEl[row.r.id] = e; size[row.r.id] = { w, gw: row.g.length * cw }; home[row.r.id] = { x: x0, y: y0 + i * lh };
    m.show(e, T.print + i * T.line); reads.push(T.print + i * T.line);
    m.play(e.firstChild, [{ opacity: 1 }, { opacity: 0 }], TU, 160); // the tree's drawing goes as it unfolds
  });
  const bez = cubic(0.55, 0, 0.15, 1), ease = (t0, dur, t) => bez(Math.min(1, Math.max(0, (t - t0) / dur)));
  const cen0 = (r) => ({ x: home[r.id].x + size[r.id].gw + (size[r.id].w - size[r.id].gw) / 2, y: home[r.id].y + lh / 2 });
  const posAt = (r, t) => {
    const a = cen0(r), goal = { x: r.b.body.cx, y: r.b.body.cy };
    if (r.depth === 0) { const k = ease(TU - 120, 300, t); return { x: a.x + (goal.x - a.x) * k, y: a.y + (goal.y - a.y) * k }; }
    if (r.depth === 1 || !byId[r.parent]) { const k = ease(TU, T.p1, t); return { x: a.x + (goal.x - a.x) * k, y: a.y + (goal.y - a.y) * k }; }
    const par = byId[r.parent], pa = cen0(par), pg = { x: par.b.body.cx, y: par.b.body.cy }, k1 = ease(TU, T.p1, t);
    const carried = { x: a.x + (pg.x - pa.x) * k1, y: a.y + (pg.y - pa.y) * k1 }, end1 = { x: a.x + (pg.x - pa.x), y: a.y + (pg.y - pa.y) }, k2 = ease(P2s, T.p2, t);
    return t <= P2s ? carried : { x: end1.x + (goal.x - end1.x) * k2, y: end1.y + (goal.y - end1.y) * k2 };
  };
  const arrive = (r) => (r.depth === 0 ? TU + 180 : r.depth === 1 || !byId[r.parent] ? TU + T.p1 : P2s + T.p2);
  const N = 16, t0 = TU - 120, t1 = P2s + T.p2;
  for (const r of ordered) {
    const e = rowEl[r.id], fr = [];
    for (let i = 0; i <= N; i++) { const t = t0 + ((t1 - t0) * i) / N, c = posAt(r, t), sz = size[r.id]; fr.push({ transform: `translate(${c.x - sz.gw - (sz.w - sz.gw) / 2}px, ${c.y - lh / 2}px)`, offset: i / N }); }
    m.then(e, fr, t0, t1 - t0, 'linear');
    const ta = arrive(r);
    m.then(e, [{ opacity: 1 }, { opacity: 0 }], ta - 70, 170, 'ease-in');
    chipIn(m, r.host, ta - 110, 250); landAt[r.id] = ta;
    lands.push({ t: (ta - 30) / 1000, depth: Math.min(4, r.depth), x: r.x01 });
  }
  for (const k of links) {
    const tEnd = Math.max(arrive(k.from), arrive(k.to));
    thread(m, (t) => posAt(k.from, t), (t) => posAt(k.to, t), t0, tEnd, TU, N);
    const t = Math.max(landAt[k.from.id] ?? 0, landAt[k.to.id] ?? 0); wipe(m, k.host, k.host.way, t - 90, 240);
  }
  const ring = Math.max(...Object.values(landAt)) + 140;
  m.at(ring + 560, m.end);
  return { m, ring, beats: { wire: [0, 0.42], reads: reads.map((x) => x / 1000), lands, arrive: (ring - 40) / 1000 } };
}

// ---------- half cleared: the whole map drawn (*Unfold*) ----------
// The view eases out to take the whole map in (the Fit widens to every room drawn, floorplan-view.mjs); the new rooms
// hang as a tree off the room they're found from and swing out to their places, the threads between them becoming the
// links. fromVb: the viewBox the map stood at before. Returns { m, beats } (cues.mjs ts-drawn), or null.
export const DRAWN = { t0: 330, line: 70, hold: 260, p1: 480, gap: 380, cam: [60, 820] };
export function playDrawn(s, newIds, fromVb) {
  const M = s.rooms && mapOf();
  if (!M) return null;
  const R = s.rooms, g = R.graph, F = foldersOf(g, R.kind), addr = addrsOf(g), NEW = newIds.filter((id) => M.G[id]);
  if (!NEW.length) return null;
  const SVG = M.SVG, VBF = SVG.getAttribute('viewBox'), m = moment(5000, () => { holds.delete(hold); unhide(); }, 0, M.pane), o = m.o;
  // The camera: where the map stood (the old fit) as a similarity of where it stands now, two rooms measured both ways.
  const old = Object.keys(M.G).filter((id) => !NEW.includes(id));
  const cen = () => Object.fromEntries(old.map((id) => { const r = M.G[id].querySelector('.fp-body').getBoundingClientRect(); return [id, { x: r.left + r.width / 2 - o.x, y: r.top + r.height / 2 - o.y }]; }));
  let from = null;
  if (fromVb && fromVb !== VBF && old.length >= 2) {
    SVG.setAttribute('viewBox', fromVb); const p = cen(); SVG.setAttribute('viewBox', VBF); const q = cen();
    let a = old[0], b = old[1], best = 0;
    for (const i of old) for (const j of old) { const d = Math.hypot(q[i].x - q[j].x, q[i].y - q[j].y); if (d > best) { best = d; a = i; b = j; } }
    if (best > 1) { const k = Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y) / best; from = { k, x: p[a].x - k * q[a].x, y: p[a].y - k * q[a].y }; }
  }
  const box = {}, host = {};
  for (const id of NEW) { box[id] = roomBox(M.G[id], o); host[id] = liftRoom(m, M.G[id], box[id]); }
  const CEN = Object.fromEntries(Object.entries(M.G).map(([id, gg]) => [id, roomBox(gg, o).body]));
  const newLinks = M.links.filter((k) => NEW.includes(k.a) || NEW.includes(k.b));
  const lk = newLinks.map((k) => { const fr = NEW.includes(k.a) && NEW.includes(k.b) ? (F[k.b]?.parent === k.a ? k.a : k.b) : NEW.includes(k.a) ? k.b : k.a; return { k, from: fr, to: k.a === fr ? k.b : k.a, h: liftLink(m, k, fr, CEN) }; });
  const pairs = newLinks.map((k) => [k.a, k.b]);
  const hold = (MM) => { for (const id of NEW) MM.G[id]?.classList.add('tsx-gone'); for (const k of MM.links) if (pairs.some(([a, b]) => (k.a === a && k.b === b) || (k.a === b && k.b === a))) k.g.classList.add('tsx-gone'); };
  hold(M); holds.add(hold);
  const ch = probe(m), lh = ch.lh, cw = ch.w, T = DRAWN;
  // The camera eases out: the svg and the layer together, transforms only.
  if (from) {
    const sb = SVG.getBoundingClientRect(), sx = sb.left - o.x, sy = sb.top - o.y, ease = 'cubic-bezier(.55,0,.15,1)';
    SVG.style.transformOrigin = '0 0';
    m.play(SVG, [{ transform: `translate(${from.x + from.k * sx - sx}px, ${from.y + from.k * sy - sy}px) scale(${from.k})` }, { transform: 'translate(0px, 0px) scale(1)' }], T.cam[0], T.cam[1], ease, 'backwards');
    m.layer.style.transformOrigin = '0 0';
    m.play(m.layer, [{ transform: `translate(${from.x}px, ${from.y}px) scale(${from.k})` }, { transform: 'translate(0px, 0px) scale(1)' }], T.cam[0], T.cam[1], ease, 'backwards');
  }
  // The tree: each new room under its parent, its root the nearest room already drawn.
  const anchorOf = (id) => { let a = F[id]?.parent; while (a && NEW.includes(a)) a = F[a]?.parent; return a; };
  const roots = [...new Set(NEW.map(anchorOf).filter((a) => a && CEN[a]))], reads = [], lands = [], landAt = {}, plans = [];
  let row = 0;
  for (const root of roots) {
    const kids = (id) => NEW.filter((x) => F[x]?.parent === id).sort((a, b) => (addr[a] || '').localeCompare(addr[b] || ''));
    const rows = [{ id: root, g: '', depth: 0 }];
    const walk = (id, prefix, depth) => { kids(id).forEach((k, i, ks) => { const last = i === ks.length - 1; rows.push({ id: k, g: prefix + (last ? '└─ ' : '├─ '), depth }); walk(k, prefix + (last ? '   ' : '│  '), depth + 1); }); };
    walk(root, '', 1);
    const wL = Math.max(...rows.map((r) => (r.g + (F[r.id]?.dir || '')).length)) + 2;
    const text = rows.map((r) => ({ ...r, p: padR(F[r.id]?.dir || '', wL - r.g.length), a: `${addr[r.id] || ''} `, n: known(s, r.id) ? g.rooms[r.id].path : '?' }));
    const w0 = (text[0].g + text[0].p + text[0].a + text[0].n).length * cw, A = CEN[root];
    plans.push({ text, x0: Math.round(A.cx - w0 / 2), y0: Math.round(A.cy - lh / 2), row0: row });
    row += text.length;
  }
  if (!plans.length) { m.end(); return null; }
  const TU = T.t0 + row * T.line + T.hold, bez = cubic(0.55, 0, 0.15, 1), ease = (t0, dur, t) => bez(Math.min(1, Math.max(0, (t - t0) / dur)));
  const pos = {}, arrive = {};
  for (const P of plans) P.text.forEach((r, i) => {
    const x = P.x0, y = P.y0 + i * lh, w = (r.g + r.p + r.a + r.n).length * cw, gw = r.g.length * cw, t = T.t0 + (P.row0 + i) * T.line;
    const e = m.text(`<span class="g">${escT(r.g)}</span><span class="p">${escT(r.p)}</span><span class="a">${escT(r.a)}</span><span class="q">${escT(r.n)}</span>`, x, y);
    m.show(e, t); reads.push(t);
    m.play(e.firstChild, [{ opacity: 1 }, { opacity: 0 }], TU, 160);
    pos[r.id] = { e, c0: { x: x + gw + (w - gw) / 2, y: y + lh / 2 }, w, gw, depth: r.depth };
    if (r.depth === 0) m.then(e, [{ opacity: 1 }, { opacity: 0 }], TU, 200, 'ease-in'); // the root is on the map already
  });
  const goal = (id) => ({ x: box[id].body.cx, y: box[id].body.cy }), start2 = (d) => TU + (d - 1) * T.gap;
  const at = (id, t) => {
    const p = pos[id];
    if (p.depth === 0) return p.c0;
    const par = F[id].parent, pp = pos[par], parAt = pp.depth === 0 ? pp.c0 : at(par, t), carried = { x: p.c0.x + (parAt.x - pp.c0.x), y: p.c0.y + (parAt.y - pp.c0.y) };
    const s0 = start2(p.depth), k = ease(s0, T.p1, t), fromP = pp.depth === 0 ? carried : { x: p.c0.x + (goal(par).x - pp.c0.x), y: p.c0.y + (goal(par).y - pp.c0.y) };
    return t <= s0 ? carried : { x: fromP.x + (goal(id).x - fromP.x) * k, y: fromP.y + (goal(id).y - fromP.y) * k };
  };
  const ids = NEW.filter((id) => pos[id]), t0 = TU - 40, t1 = TU + Math.max(...ids.map((id) => pos[id].depth)) * T.gap + T.p1, NS = 18;
  for (const id of ids) {
    const p = pos[id], fr = [];
    for (let i = 0; i <= NS; i++) { const t = t0 + ((t1 - t0) * i) / NS, c = at(id, t); fr.push({ transform: `translate(${c.x - p.gw - (p.w - p.gw) / 2}px, ${c.y - lh / 2}px)`, offset: i / NS }); }
    m.then(p.e, fr, t0, t1 - t0, 'linear');
    const ta = start2(p.depth) + T.p1; arrive[id] = ta;
    m.then(p.e, [{ opacity: 1 }, { opacity: 0 }], ta - 80, 180, 'ease-in');
    chipIn(m, host[id], ta - 120, 260); landAt[id] = ta;
    lands.push({ t: (ta - 30) / 1000, pan: Math.max(-0.45, Math.min(0.45, ((CEN[id].cx + o.x) / innerWidth - 0.5) * 0.9)) });
  }
  for (const { from: f, to, h } of lk) {
    // A room already drawn holds its end of the thread at its edge, so the thread never crosses its chip.
    const still = (id) => !(pos[id] && pos[id].depth !== 0), A0 = (t) => (still(f) ? { x: CEN[f].cx, y: CEN[f].cy } : at(f, t)), B0 = (t) => (still(to) ? { x: CEN[to].cx, y: CEN[to].cy } : at(to, t));
    const A = (t) => (still(f) ? edge(CEN[f], B0(t)) : A0(t)), B = (t) => (still(to) ? edge(CEN[to], A0(t)) : B0(t));
    const tEnd = arrive[to] ?? t1;
    thread(m, A, B, t0, tEnd, t0 + 40, NS);
    wipe(m, h, h.way, tEnd - 100, 240);
  }
  const last = Math.max(...Object.values(landAt));
  m.at(last + 700, m.end);
  return { m, beats: { pull: [0.06, 0.88], reads: reads.map((x) => x / 1000), lands, settle: (last + 90) / 1000 } };
}

// ---------- a hidden room opening (*Dotfile*) ----------
// Only its name, a dot-folder, is typed where the room will stand; the dot falls away, the name lights and folds into
// the address plate as the chip comes up, its link running out from your room (cues.mjs ts-hidden: Rewind).
export function playHidden(s, id) {
  const M = s.rooms && mapOf();
  if (!M || !M.G[id]) return null;
  const R = s.rooms, F = foldersOf(R.graph, R.kind), HERE = R.at, m = moment(3000, () => { holds.delete(hold); unhide(); }, 0, M.pane), o = m.o;
  const box = roomBox(M.G[id], o), host = liftRoom(m, M.G[id], box), CEN = Object.fromEntries(Object.entries(M.G).map(([k, g]) => [k, roomBox(g, o).body]));
  const SECL = M.linksOf(id), lk = SECL.map((k) => liftLink(m, k, k.a === id ? k.b : k.a, CEN));
  const hold = (MM) => { MM.G[id]?.classList.add('tsx-gone'); for (const k of MM.linksOf(id)) k.g.classList.add('tsx-gone'); };
  hold(M); holds.add(hold);
  const ch = probe(m, 'tsx-big'), lh = ch.lh, cw = ch.w;
  const txt = `.${F[id]?.dir || 'secret'}/`, n = txt.length, w = n * cw, x = box.body.cx - w / 2, y = box.body.cy - lh / 2;
  const T0 = 220, tType = Math.min(320, 40 * n);
  const clipT = document.createElement('div'); clipT.className = 'tsx-clip'; Object.assign(clipT.style, { width: `${w + 2}px`, height: `${lh}px`, opacity: '0' }); m.layer.append(clipT);
  const inner = document.createElement('div'); clipT.append(inner);
  const t = document.createElement('span'); t.className = 'tsx-t tsx-big'; t.style.color = 'var(--dim)'; t.innerHTML = `<span class="dt" style="display:inline-block">.</span>${escT(txt.slice(1))}`; inner.append(t);
  m.play(clipT, [{ transform: `translate(${x - w}px, ${y}px)`, opacity: 1 }, { transform: `translate(${x}px, ${y}px)`, opacity: 1 }], T0, tType, `steps(${n}, end)`);
  m.play(inner, [{ transform: `translate(${w}px, 0px)` }, { transform: 'translate(0px, 0px)' }], T0, tType, `steps(${n}, end)`);
  const reads = Array.from({ length: Math.ceil(n / 2) }, (_, i) => T0 + i * 2 * (tType / n));
  const tDrop = T0 + tType + 320;
  m.play(t.querySelector('.dt'), [{ transform: 'translate(0px, 0px)', opacity: 1 }, { transform: 'translate(-2px, 18px)', opacity: 0 }], tDrop, 340, 'cubic-bezier(.5,0,.9,.6)');
  const lit = document.createElement('span'); lit.className = 'tsx-t tsx-big tsx-glow'; Object.assign(lit.style, { position: 'absolute', left: '0', top: '0', opacity: '0' });
  lit.innerHTML = `<span style="visibility:hidden">.</span>${escT(txt.slice(1))}`; inner.append(lit);
  m.play(lit, [{ opacity: 0 }, { opacity: 1 }], tDrop + 120, 180, 'ease-out');
  const tz = tDrop + 520, A = box.addr, k = A ? (A.h / lh) * 1.05 : 0.4, tx = A ? A.x - cw * k : box.body.cx, ty = A ? A.cy - (lh * k) / 2 : box.body.cy;
  m.then(clipT, [{ transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1 }, { transform: `translate(${tx}px, ${ty}px) scale(${k})`, opacity: 0.9, offset: 0.8 }, { transform: `translate(${tx}px, ${ty}px) scale(${k})`, opacity: 0 }], tz, 340, OPEN_E);
  for (const h of lk) wipe(m, h, h.way, tz - 260, 300);
  chipIn(m, host, tz + 90, 260);
  m.at(tz + 900, m.end);
  return { m, beats: { reads: reads.map((v) => v / 1000), lock: [(T0 + tType) / 1000, tDrop / 1000], drop: (tDrop + 20) / 1000, land: (tz + 150) / 1000, pan: Math.max(-0.45, Math.min(0.45, ((box.body.cx + o.x) / innerWidth - 0.5) * 0.9)) } };
}

// ---------- Mapped (*Listing*) ----------
// The map's own listing (floorplan.mjs treeLines, what `map` prints) prints beside the map, over it on a phone, the
// screen going dark round it (*Dark*: black at 80%); a read runs down it, each line's ✓ lighting as its room stamps
// through the dark; then the listing folds into the MAPPED tag and the dark lifts as it lands (cues.mjs ts-mapped).
export const MAPPED = { t0: 200, line: 28, step: 56, dark: 0.8 };
export function playMapped(s) {
  const M = s.rooms && mapOf();
  if (!M) return null;
  const T = MAPPED, TREE = treeLines(s), at = addrsOf(s.rooms.graph), byAddr = Object.fromEntries(Object.entries(at).map(([id, a]) => [a, id]));
  const ORDER = TREE.slice(1).map((l) => byAddr[(l.match(/^\s*\S+\s+([A-Z]+\d+)\s/) || [])[1]]);
  const prog = shownEl('.fp-prog'), tag = prog?.querySelector('.fp-mapped');
  const m = moment(9000);
  const dark = document.createElement('div'); dark.className = 'tsx-dark'; dark.style.opacity = '0'; m.layer.append(dark);
  const ch = probe(m), cw = ch.w, lh = ch.lh;
  const W = Math.max(...TREE.map((l) => l.length)) * cw, H = TREE.length * lh;
  const pane = M.pane, inPane = (r) => r.left >= pane.left - 2 && r.right <= pane.right + 2 && r.top >= pane.top - 2 && r.bottom <= pane.bottom + 2; // a stamp never reaches the chrome
  const all = Object.fromEntries(ORDER.filter((id) => id && M.G[id]).map((id) => [id, M.G[id].querySelector('.fp-body')]));
  const rects = Object.fromEntries(Object.entries(all).map(([id, b]) => [id, b.getBoundingClientRect()]).filter(([, r]) => inPane(r)));
  const bodies = Object.fromEntries(Object.keys(rects).map((id) => [id, all[id]]));
  const right = Math.max(...Object.values(rects).map((r) => r.right), pane.left);
  const over = innerWidth <= 700 || pane.right - right < W + 40; // a phone, or no room beside the map: over it
  const x0 = over ? Math.round(pane.left + (pane.width - W) / 2) : Math.round(right + 48), y0 = Math.round(pane.top + Math.max(16, (pane.height - H) / 2));
  const rows = [], prints = [], ticks = [];
  TREE.forEach((line, i) => {
    const okAt = line.lastIndexOf(' ✓'), mk = line.match(/^(\s*)(\S+)(.*)$/) || ['', '', line, ''];
    const html = i === 0 ? `<span class="p">${escT(line)}</span>` : `<span class="a">${escT(mk[1] + mk[2])}</span><span class="p">${escT(okAt > 0 ? line.slice(mk[1].length + mk[2].length, okAt) : mk[3]).replace(/(→.*)$/, '<span class="a">$1</span>')}</span>${okAt > 0 ? `<span class="p ok" style="opacity:.35"> ✓</span><span class="a">${escT(line.slice(okAt + 2)).replace(/(→.*)$/, '$1')}</span>` : ''}`;
    const e = m.text(html, x0, y0 + i * lh); e.style.transformOrigin = '0 50%';
    m.show(e, T.t0 + i * T.line, 80); prints.push(T.t0 + i * T.line);
    rows.push({ e, y: y0 + i * lh, id: i ? ORDER[i - 1] : null });
  });
  const T1 = T.t0 + TREE.length * T.line + 140;
  rows.slice(1).forEach((r, i) => {
    const t = T1 + i * T.step, ok = r.e.querySelector('.ok');
    if (ok) m.play(ok, [{ opacity: 0.35 }, { opacity: 1 }], t, 60);
    if (r.id && bodies[r.id]) { // a stamp over the chip: its own outline in amber, a little large, settling, going
      const h = lift(bodies[r.id], m, { pad: 6 }), path = h.firstChild; path.removeAttribute('class');
      Object.assign(path.style, { fill: 'none', stroke: 'var(--amber)', strokeWidth: '2.2', opacity: '1' });
      const rr = rects[r.id]; h.style.transformOrigin = `${rr.left + rr.width / 2 - h.box.left}px ${rr.top + rr.height / 2 - h.box.top}px`;
      const T0 = `translate(${h.box.left}px, ${h.box.top}px)`;
      m.play(h, [{ transform: `${T0} scale(1.07)`, opacity: 0 }, { transform: `${T0} scale(1)`, opacity: 0.9, offset: 0.3 }, { transform: `${T0} scale(1)`, opacity: 0 }], t, 460, 'ease-out');
      ticks.push({ t, i: ticks.length, pan: Math.max(-0.4, Math.min(0.4, ((rr.left + rr.width / 2) / innerWidth - 0.5) * 0.8)) });
    }
  });
  // Folding into the tag: every line flies to it, shrinking, a few at a time.
  const tF = T1 + (rows.length - 1) * T.step + 260, tg = (tag || prog?.querySelector('b'))?.getBoundingClientRect();
  rows.forEach((r, i) => {
    const tx = tg ? tg.left + tg.width / 2 - 6 : x0, ty = tg ? tg.top + tg.height / 2 - lh / 2 : 0;
    m.then(r.e, [{ transform: `translate(${x0}px, ${r.y}px) scale(1)`, opacity: 1 }, { transform: `translate(${tx}px, ${ty}px) scale(0.12)`, opacity: 0.2 }], tF + i * 14, 420, 'cubic-bezier(.5,0,.75,.2)');
  });
  const tEnd = tF + rows.length * 14 + 400, up = T.t0 - 80, down = tEnd - 120, d = down + 360 - up;
  m.play(dark, [{ opacity: 0, easing: 'ease-out' }, { opacity: T.dark, offset: 300 / d }, { opacity: T.dark, offset: (down - up) / d, easing: 'ease-in-out' }, { opacity: 0 }], up, d);
  if (tag && tg?.width) { // MAPPED lands on the strip
    const c = tag.cloneNode(true); m.layer.append(c);
    Object.assign(c.style, { margin: '0', whiteSpace: 'nowrap', transformOrigin: '50% 50%' });
    const T0 = `translate(${tg.left}px, ${tg.top}px)`;
    m.play(c, [{ transform: `${T0} scale(1.7)`, opacity: 0 }, { transform: `${T0} scale(1)`, opacity: 1, offset: 0.6 }, { transform: `${T0} scale(1)`, opacity: 1 }], tEnd - 40, 380, 'cubic-bezier(.2,.7,.3,1)');
    m.play(tag, [{ opacity: 0 }, { opacity: 0 }], 0, tEnd + 340, 'linear', 'none');
  }
  m.at(tEnd + 1100, m.end);
  return { m, beats: { reads: prints.map((x) => x / 1000), ticks: ticks.map((k) => ({ ...k, t: k.t / 1000 })), stamp: (tEnd - 40) / 1000, n: ticks.length } };
}
