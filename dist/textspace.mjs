// BLACKBOX reading text into space (the feel pass's picks): what any tool would print about a server, printed beside it
// on the map, then folded into the map itself. Each moment is a one-shot of short-lived DOM layers over the map,
// animating transform and opacity, removed when done; text decodes from noise in a frame loop that runs only while a
// line decodes. A click or a key ends a moment at once. Their sounds are cues.mjs's (ts-*), timed to the same beats.

import { depthOf } from './cues.mjs';
import { FLOORS } from './data.mjs';

const NOISE = '#%&@$*+=?/<>0123456789ABCDEFGHJKLMNPRSTUVWXYZ';
const live = new Set(); // the moments playing: each { end }
export const reading = () => live.size > 0;
export function stopReads() { for (const m of [...live]) m.end(); }

// A moment: its layer (fixed, over everything, pointer-events none), its animations, decodes and timers; ends itself
// after total ms, or on a click or a key. onEnd runs once.
// shift: ms every beat waits (the moment's layers stand still until then).
export function moment(total, onEnd = () => {}, shift = 0) {
  const layer = document.createElement('div');
  layer.className = 'tsx'; layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const anims = [], timers = [], decs = [];
  let raf = 0, t0 = performance.now();
  const m = {
    layer,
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
      live.delete(m); cancelAnimationFrame(raf); timers.forEach(clearTimeout); anims.forEach((a) => a.cancel()); layer.remove();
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
// LV under it, then fades (cues.mjs hub-label: a soft boom and a low fifth over the hub's own bed). First visit only.
export const HUB_LABEL = { in: 150, inFor: 900, sub: 650, subFor: 500, out: 2700, outFor: 700, subOut: 2600, done: 3400, low: 0.75 };
export function playHubLabel(page, name, sub, colour) {
  const r = page?.getBoundingClientRect();
  if (!r?.width) return null;
  const T = HUB_LABEL, m = moment(T.done), y = r.top + r.height * T.low;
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
  s.setAttribute('class', `${(svg.getAttribute('class') || '').replace(/\btsx-\S+/g, '')} tsx-lift`);
  s.setAttribute('viewBox', `${u.x} ${u.y} ${u.w} ${u.h}`); s.setAttribute('preserveAspectRatio', 'none');
  const box = { left: r.left - pad * k, top: r.top - pad * k, width: u.w * k, height: u.h * k };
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
  const r = SV.getBoundingClientRect(), pane = SV.parentElement.getBoundingClientRect();
  const box = { left: Math.max(r.left, pane.left), right: Math.min(r.right, pane.right), top: Math.max(r.top, pane.top), bottom: Math.min(r.bottom, pane.bottom) };
  const phone = innerWidth <= 700, half = phone ? 175 : 270, cx = (box.left + box.right) / 2, H = box.bottom - box.top;
  const nodes = [...SV.querySelectorAll('.mnode')].map((g) => (g.querySelector('.mhit') || g).getBoundingClientRect()).filter((q) => q.width).map((q) => ({ x: q.left + q.width / 2, y: q.top + q.height / 2 }));
  const under = (yy) => nodes.filter((n) => Math.abs(n.x - cx) < half && n.y > yy - 34 && n.y < yy + 64).length;
  const ys = [0.8, 0.64, 0.2, 0.1, 0.9, 0.72, 0.5, 0.36].map((k) => box.top + H * k), y = ys.find((yy) => !under(yy)) ?? ys.reduce((a, b) => (under(b) < under(a) ? b : a)); // the fewest under it on a crowded floor
  const echo = Math.round(depthOf(to, Math.max(1, Math.abs(to - from))).at * 1000), T = ARRIVAL;
  const m = moment(echo + T.out + T.outFor);
  const lbl = document.createElement('div'); lbl.className = 'tsx-floor';
  Object.assign(lbl.style, { width: `${box.right - box.left}px`, transform: `translate(${box.left}px, ${y}px)` });
  const band = F.band, sub = `Floor ${floor}${band ? ` · lv ${band[0]}–${band[1]}` : ''}`;
  lbl.innerHTML = `<div class="nm">${[...F.name].map((c) => `<span>${c === ' ' ? '&nbsp;' : c.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`).join('')}</div><div class="sb"></div>`;
  lbl.querySelector('.sb').textContent = sub;
  m.layer.append(lbl);
  [...lbl.querySelectorAll('.nm span')].forEach((sp, i) => m.play(sp, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], echo + 60 + i * T.letter, T.rise, 'ease-out'));
  m.play(lbl.querySelector('.sb'), [{ opacity: 0 }, { opacity: 1 }], echo + T.sub, T.subFor, 'ease-out');
  m.then(lbl, [{ opacity: 1 }, { opacity: 0 }], echo + T.out, T.outFor, 'ease-in');
  return { m, settled: echo + 60 + F.name.length * T.letter + T.rise };
}
