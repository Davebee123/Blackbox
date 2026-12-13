// The dexterity boards (puzzles.mjs DEX: trace, juggle, ricochet), played in real time on the puzzle panel. Drawn as the
// rooms map is (Schematic HD: cut-corner chips, traces on a dark bed, the dot-grid well): amber is the board, gold what
// you're after, red what bites, steel what blocks, teal only ever you (your reach, your launcher, your ping).
//
// One game a panel: built once into its own root, which puzzle-view.mjs moves into the panel's host after every render
// (the app re-renders the markup, the game keeps running). The loop runs only while a game is being played and its root
// is on the page; a closed panel or a hidden tab pauses it ("Tap to resume"). Each frame writes transforms and opacity
// only (scaleX/Y on a bar, translate on a chip); colours change by class, on events. The rules' numbers come from the
// board (b.p, the tier's DEX row); the page tells the board "start", then "end won N" or "end lost" (play).
const NS = 'http://www.w3.org/2000/svg';
export const DEX_W = 560, DEX_H = 320;
const n1 = (v) => Math.round(v * 10) / 10;
const chip = (x, y, hw, hh, c) => [[x - hw + c, y - hh], [x + hw - c, y - hh], [x + hw, y - hh + c], [x + hw, y + hh - c], [x + hw - c, y + hh], [x - hw + c, y + hh], [x - hw, y + hh - c], [x - hw, y - hh + c]].map(([a, b]) => `${n1(a)},${n1(b)}`).join(' ');
// The board's seed, as numbers in [0, 1) (mulberry32): the same trace, the same processes, every time the board is the same.
function rng(seed) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const T = (x, y, s) => `translate(${n1(x)}px,${n1(y)}px)${s != null ? ` scale(${s})` : ''}`;

// ---------- Trace: a signal runs a circuit trace, faster and faster; keep your reach on it to fill the lock ----------
function traceGame(b, R) {
  const W = DEX_W, H = DEX_H, P = b.p;
  // A serpentine of right-angle legs across four bands, vias at each corner; SRC at its start, the lock at its end.
  const pts = [[30, 44]]; let x = 30, y = 44;
  for (let pass = 0; pass < 4; pass++) {
    const dir = pass % 2 ? -1 : 1, lo = 30 + pass * (H - 60) / 4, hi = lo + (H - 60) / 4 - 14;
    while (dir > 0 ? x < W - 80 : x > 80) {
      x = Math.max(30, Math.min(W - 30, x + dir * (34 + R() * 64))); pts.push([x, y]);
      y = lo + 8 + R() * (hi - lo - 8); pts.push([x, y]);
    }
    y = Math.min(H - 26, hi + 18); pts.push([x, y]);
  }
  const L = [], start = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); start.push(tot); L.push(d); tot += d; }
  const at = (s) => { let k = 0; while (k < L.length - 1 && s > start[k] + L[k]) k++; const f = Math.min(1, Math.max(0, (s - start[k]) / L[k])), a = pts[k], c = pts[k + 1]; return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, k]; };
  const segs = L.map((_, i) => { const [a, c] = [pts[i], pts[i + 1]]; return `<line class="pz-bed" x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(c[0])}" y2="${n1(c[1])}"/>`; }).join('')
    + L.map((_, i) => { const [a, c] = [pts[i], pts[i + 1]]; return `<line class="dx-seg" data-k="${i}" x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(c[0])}" y2="${n1(c[1])}"/>`; }).join('');
  const vias = pts.slice(1, -1).map(([vx, vy]) => `<circle class="dx-via" cx="${n1(vx)}" cy="${n1(vy)}" r="2.6"/>`).join('');
  const [ex, ey] = pts[pts.length - 1];
  const svg = `<g class="dx-traces">${segs}</g><g>${vias}</g>
    <g class="dx-pad src"><polygon class="pz-chip" points="${chip(pts[0][0], pts[0][1], 14, 10, 3)}"/><text x="${pts[0][0]}" y="${pts[0][1] + 3.5}" text-anchor="middle">SRC</text></g>
    <g class="dx-pad lock" id="dx-lockpad"><polygon class="pz-chip" points="${chip(ex, ey, 16, 11, 3)}"/><path class="dx-lockg" d="M${ex - 4} ${ey - 1}v-2.5a4 4 0 0 1 8 0V${ey - 1}M${ex - 6} ${ey - 1}h12v7h-12z"/></g>
    <g class="dx-tail">${[0.55, 0.35, 0.2].map((o) => `<circle class="dx-tl" r="3" style="opacity:${o}"/>`).join('')}</g>
    <g class="dx-sig" id="dx-sig"><polygon points="${chip(0, 0, 6, 6, 2)}"/></g>
    <g class="dx-reach" id="dx-reach"><circle r="${P.r}"/></g>`;
  let s = 0, v = P.v, lock = 0, px = -999, py = -999, on = false, passed = -1, lastTail = [];
  return {
    svg, aim: true,
    stats: () => [['Lock', lock, `${Math.round(lock * 100)}%`, 'Lock: Fills while your reach is on the signal, drains while it isn’t.'], ['Trace', s / tot, `${Math.round((s / tot) * 100)}%`, 'Trace: How far the signal has run. Fill the lock before it reaches the end.']],
    point(x2, y2) { px = x2; py = y2; },
    step(dt, el, fx) {
      v = Math.min(P.max, v + P.acc * dt); s += v * dt;
      const [sx, sy, k] = at(s), was = on;
      on = Math.hypot(px - sx, py - sy) <= P.r;
      lock = Math.max(0, Math.min(1, lock + (on ? P.up : -P.down) * dt));
      el.sig.style.transform = T(sx, sy);
      lastTail.unshift([sx, sy]); lastTail = lastTail.slice(0, 13);
      el.tail.forEach((c, i) => { const q = lastTail[(i + 1) * 4] || lastTail[lastTail.length - 1]; c.style.transform = T(q[0], q[1]); });
      el.reach.style.transform = T(on ? sx : px, on ? sy : py);
      if (on !== was) { el.reach.classList.toggle('on', on); el.sig.classList.toggle('held', on); if (on) fx.sound('pzok'); }
      while (passed < k - 1) { passed++; el.root.querySelector(`.dx-seg[data-k="${passed}"]`)?.classList.add('run'); }
      if (lock >= 1) return { won: true, score: Math.round(100 - (s / tot) * 100), burst: [sx, sy, 'gold'] };
      if (s >= tot - 1) return { won: false, burst: [ex, ey, 'hot'] };
      return null;
    },
    bind(el) { el.sig = el.root.querySelector('#dx-sig'); el.reach = el.root.querySelector('#dx-reach'); el.tail = [...el.root.querySelectorAll('.dx-tl')]; el.sig.style.transform = T(pts[0][0], pts[0][1]); el.tail.forEach((c) => { c.style.transform = T(pts[0][0], pts[0][1]); }); el.reach.style.transform = T(-99, -99); },
  };
}

// ---------- Juggle: processes drain at their own rates; tap one while its level is in its window to restart it ----------
const PN = ['cron', 'sshd', 'dbus', 'httpd', 'rsync', 'syslog'];
function juggleGame(b, R) {
  const W = DEX_W, H = DEX_H, P = b.p, n = PN.length, CW = 62, GAP = (W - n * CW) / (n + 1), TOP = 36, BOT = H - 46, CH = BOT - TOP;
  const cx = (i) => GAP + CW / 2 + i * (CW + GAP);
  const ps = PN.map((name, i) => { const w = P.win[0] + R() * P.win[1], lo = 0.08 + R() * 0.12; return { name, pid: 100 + Math.floor(R() * 900), on: false, lv: 1, rate: P.rate[0] + R() * P.rate[1] + i * 0.01, lo, hi: lo + w, inWin: false }; });
  const col = (p, i) => {
    const x = cx(i), y0 = TOP + CH * (1 - p.hi), y1 = TOP + CH * (1 - p.lo);
    return `<g class="dx-proc off" data-i="${i}" data-dex-tap="${i}"><rect class="pz-hit" x="${n1(x - CW / 2 - GAP / 2)}" y="0" width="${n1(CW + GAP)}" height="${H}"/>
      <polygon class="pz-chip" points="${chip(x, TOP + CH / 2, CW / 2, CH / 2 + 8, 7)}"/>
      <rect class="dx-win" x="${n1(x - CW / 2 + 7)}" y="${n1(y0)}" width="${CW - 14}" height="${n1(y1 - y0)}"/>
      <rect class="dx-lv" x="${n1(x - CW / 2 + 13)}" y="${TOP}" width="${CW - 26}" height="${CH}"/>
      <text class="dx-nm" x="${n1(x)}" y="${BOT + 26}" text-anchor="middle">${p.name}</text><text class="dx-pid" x="${n1(x)}" y="${BOT + 38}" text-anchor="middle">${p.pid}</text>
      <text class="dx-zz" x="${n1(x)}" y="${TOP + CH / 2 + 4}" text-anchor="middle">idle</text></g>`;
  };
  const svg = `<g class="dx-clock"><rect class="dx-clk-bed" x="20" y="12" width="${W - 40}" height="4"/><rect class="dx-clk" id="dx-clk" x="20" y="12" width="${W - 40}" height="4"/></g>${ps.map(col).join('')}`;
  let t = 0, up = 0, next = 0, tapped = null;
  const add = (el) => {
    const i = ps.findIndex((p) => !p.on); if (i < 0 || up >= P.max) return;
    const p = ps[i]; p.on = true; p.lv = 1; p.rate += up * 0.01; up++;
    const g = el.procs[i]; g.classList.remove('off'); el.fx.anim(g, [{ opacity: 0.3, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
    el.fx.sound('pzturn');
  };
  return {
    svg, taps: true,
    stats: () => [['Time', Math.max(0, 1 - t / P.time), `${Math.max(0, Math.ceil(P.time - t))}s`, 'Time: Keep every process running until the clock runs out.'], ['Running', null, `${ps.filter((p) => p.on).length}/${P.max}`, 'Running: How many processes you’re keeping alive. More join as the clock runs.']],
    tap(i) { tapped = i; },
    step(dt, el, fx) {
      t += dt;
      if (t >= next) { add(el); next = t + (up < 3 ? P.gap[0] : P.gap[1]); }
      el.clk.style.transform = `scaleX(${Math.max(0, 1 - t / P.time).toFixed(4)})`;
      if (tapped != null) {
        const i = tapped, p = ps[i], g = el.procs[i]; tapped = null;
        if (p.on) {
          if (p.lv >= p.lo && p.lv <= p.hi) { p.lv = 1; p.rate *= P.speedup; fx.sound('pzok'); fx.anim(g, [{ transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 220 }); fx.burst(cx(i), TOP + CH * (1 - p.hi), 'amber', 18); }
          else { g.classList.add('dead'); return { won: false, burst: [cx(i), TOP + CH * (1 - p.lv), 'hot'], why: `${p.name} stalled` }; }
        }
      }
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i]; if (!p.on) continue;
        p.lv -= p.rate * dt;
        el.lvs[i].style.transform = `scaleY(${Math.max(0, p.lv).toFixed(4)})`;
        const inWin = p.lv <= p.hi && p.lv >= p.lo;
        if (inWin !== p.inWin) { p.inWin = inWin; el.procs[i].classList.toggle('ready', inWin); el.procs[i].classList.toggle('low', !inWin && p.lv < p.lo); }
        if (p.lv <= 0) { el.procs[i].classList.add('dead'); return { won: false, burst: [cx(i), BOT, 'hot'], why: `${p.name} crashed` }; }
      }
      if (t >= P.time) return { won: true, score: up };
      return null;
    },
    bind(el) { el.procs = [...el.root.querySelectorAll('.dx-proc')]; el.lvs = el.procs.map((g) => g.querySelector('.dx-lv')); el.clk = el.root.querySelector('#dx-clk'); el.fx = this.fx; },
  };
}

// ---------- Ricochet: aim from the launcher; the ping banks off the walls and steel shields; hit the gold node ----------
function ricochetGame(b, R) {
  const W = DEX_W, H = DEX_H, P = b.p, OX = W / 2, OY = H - 22, AIM = 96, NW = 44, NH = 22, SH = 9;
  const shields = [{ y: 150, w: 0.34, ph: R() * 6, sp: 0.9 }, { y: 205, w: 0.28, ph: R() * 6, sp: -1.3 }, { y: 100, w: 0.22, ph: R() * 6, sp: 1.1 }].slice(0, P.shields).map((x) => ({ ...x, sp: x.sp * P.sp, px: x.w * W }));
  const node = { y: 40, ph: R() * 6, sp: P.node };
  const svg = `<rect class="dx-arena" x="6" y="6" width="${W - 12}" height="${H - 12}"/>
    ${shields.map((sh, i) => `<g class="dx-shield" data-s="${i}"><polygon points="${chip(sh.px / 2, SH / 2, sh.px / 2, SH / 2, 3)}"/><path d="M${n1(sh.px * 0.2)} ${SH / 2}H${n1(sh.px * 0.8)}"/></g>`).join('')}
    <g class="dx-node" id="dx-node"><polygon class="pz-chip" points="${chip(NW / 2, NH / 2, NW / 2, NH / 2, 5)}"/><circle cx="${NW / 2}" cy="${NH / 2}" r="4.5"/></g>
    <g class="dx-aim" id="dx-aim"><line x1="0" y1="0" x2="${AIM}" y2="0"/><path d="M${AIM - 7} -4L${AIM} 0L${AIM - 7} 4"/></g>
    <g class="dx-tail">${[0.5, 0.3, 0.16].map((o) => `<circle class="dx-tl you" r="3.5" style="opacity:${o}"/>`).join('')}</g>
    <g class="dx-ping" id="dx-ping"><circle r="5"/></g>
    <g class="dx-base"><polygon class="pz-chip" points="${chip(OX, OY + 6, 26, 9, 3)}"/><circle cx="${OX}" cy="${OY}" r="4"/></g>`;
  let t = 0, used = 0, hits = 0, ball = null, aim = null, trail = [];
  const shieldAt = (sh) => (W - sh.px) / 2 + Math.sin(t * sh.sp + sh.ph) * (W - sh.px - 24) / 2;
  const nodeAt = () => (W - NW) / 2 + Math.sin(t * node.sp + node.ph) * (W / 2 - NW);
  return {
    svg, aim: true, drag: true,
    stats: () => [['Hits', hits / P.need, `${hits}/${P.need}`, `Hits: Hit the node ${P.need} times.`], ['Pings', (P.shots - used) / P.shots, `${P.shots - used}`, 'Pings: Each shot costs a ping. Run out before the hits and the board is lost.']],
    point(x, y) { if (aim) aim = [x, y]; },
    down(x, y) { if (!ball) aim = [x, y]; },
    up(fx) {
      if (!aim || ball) { aim = null; return; }
      let dx = aim[0] - OX, dy = aim[1] - OY; const d = Math.hypot(dx, dy); aim = null;
      if (d < 12 || dy > -6) return;
      dx /= d; dy /= d; ball = { x: OX, y: OY, vx: dx * 520, vy: dy * 520, life: 3.2 }; used++; trail = []; fx.sound('pzping');
    },
    step(dt, el, fx) {
      t += dt;
      const sx = shields.map(shieldAt), nx = nodeAt();
      el.sh.forEach((g, i) => { g.style.transform = T(sx[i], shields[i].y); });
      el.node.style.transform = T(nx, node.y);
      el.aim.classList.toggle('on', !!aim && !ball);
      if (aim && !ball) { const a = Math.atan2(aim[1] - OY, aim[0] - OX); el.aim.style.transform = `translate(${OX}px,${OY}px) rotate(${Math.min(-0.12, Math.max(-Math.PI + 0.12, a)).toFixed(4)}rad)`; }
      if (!ball) return null;
      for (let k = 0; k < 4; k++) {
        const h = dt / 4; ball.x += ball.vx * h; ball.y += ball.vy * h; ball.life -= h;
        if (ball.x < 11) { ball.x = 11; ball.vx = -ball.vx; fx.burst(11, ball.y, 'amber', 8, 0); }
        if (ball.x > W - 11) { ball.x = W - 11; ball.vx = -ball.vx; fx.burst(W - 11, ball.y, 'amber', 8, 0); }
        if (ball.y < 11) { ball.y = 11; ball.vy = -ball.vy; fx.burst(ball.x, 11, 'amber', 8, 0); }
        for (let i = 0; i < shields.length; i++) {
          const x0 = sx[i], y0 = shields[i].y;
          if (ball.x > x0 - 5 && ball.x < x0 + shields[i].px + 5 && ball.y > y0 - 5 && ball.y < y0 + SH + 5) { ball.vy = -ball.vy; ball.y += ball.vy * h * 2; fx.burst(ball.x, ball.vy > 0 ? y0 + SH : y0, 'steel', 14, 3); fx.sound('pzturn'); }
        }
        if (ball.x > nx - 5 && ball.x < nx + NW + 5 && ball.y > node.y - 5 && ball.y < node.y + NH + 5) {
          hits++; ball = null; fx.burst(nx + NW / 2, node.y + NH / 2, 'gold', 30, 8); fx.sound('pzdig'); fx.anim(el.node.firstElementChild, [{ opacity: 0.25 }, { opacity: 1 }], { duration: 320 }); break;
        }
        if (ball.y > H + 10 || ball.life <= 0) { ball = null; fx.sound('pzno'); break; }
      }
      el.ping.classList.toggle('on', !!ball);
      if (ball) {
        el.ping.style.transform = T(ball.x, ball.y); trail.unshift([ball.x, ball.y]); trail = trail.slice(0, 10);
        el.tail.forEach((c, i) => { const q = trail[(i + 1) * 3] || trail[trail.length - 1]; c.style.transform = T(q[0], q[1]); c.style.visibility = ''; });
        return null;
      }
      el.tail.forEach((c) => { c.style.visibility = 'hidden'; });
      fx.stats();
      if (hits >= P.need) return { won: true, score: P.shots - used };
      if (used >= P.shots) return { won: false };
      return null;
    },
    bind(el) { el.sh = [...el.root.querySelectorAll('.dx-shield')]; el.node = el.root.querySelector('#dx-node'); el.aim = el.root.querySelector('#dx-aim'); el.ping = el.root.querySelector('#dx-ping'); el.tail = [...el.root.querySelectorAll('.dx-tl')]; el.tail.forEach((c) => { c.style.visibility = 'hidden'; }); this.step(0, el, { burst() {}, sound() {}, anim() {}, stats() {} }); },
  };
}

const GAMES = { trace: traceGame, juggle: juggleGame, ricochet: ricochetGame };

// The running game for a panel: { key, root, attach(host), stop() }. play(arg): a move on the board; sound(sign).
export function createDex(b, key, { play = () => {}, sound = () => {}, motion = () => true } = {}) {
  const game = GAMES[b.kind](b, rng(b.seed * 7919 + b.kind.length));
  const root = document.createElement('div');
  root.className = `dx-root k-${b.kind}`;
  root.innerHTML = `<svg class="dx-svg" viewBox="0 0 ${DEX_W} ${DEX_H}" role="group" aria-label="${b.kind} board">${game.svg}<g class="pz-fx"></g></svg>
    <div class="dx-stats"></div><button type="button" class="dx-go">Tap to start</button>`;
  const svg = root.querySelector('svg'), fxg = svg.querySelector('.pz-fx'), go = root.querySelector('.dx-go'), statsEl = root.querySelector('.dx-stats');
  const anim = (node, frames, opts) => { if (!motion()) return null; try { return node.animate(frames, { fill: 'none', easing: 'ease-out', ...opts }); } catch { return null; } };
  let sparks = 0;
  const burst = (x, y, cls, r = 22, n = 6) => {
    if (!motion() || sparks > 24) return;
    const ring = document.createElementNS(NS, 'circle'); ring.setAttribute('class', `pz-burst ${cls}`); ring.setAttribute('cx', x); ring.setAttribute('cy', y); ring.setAttribute('r', r); fxg.append(ring); sparks++;
    anim(ring, [{ opacity: 0.95, transform: 'scale(0.5)' }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 420 });
    const out = [ring];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + 0.4, d = r + 8 + (k % 2) * 6, sp = document.createElementNS(NS, 'line');
      sp.setAttribute('class', `pz-spark ${cls}`); sp.setAttribute('x1', x); sp.setAttribute('y1', y); sp.setAttribute('x2', n1(x + Math.cos(a) * 6)); sp.setAttribute('y2', n1(y + Math.sin(a) * 6)); fxg.append(sp); out.push(sp);
      anim(sp, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${n1(Math.cos(a) * d)}px,${n1(Math.sin(a) * d)}px)` }], { duration: 380 });
    }
    setTimeout(() => { out.forEach((x2) => x2.remove()); sparks--; }, 460);
  };
  const statsHtml = () => game.stats().map(([lbl, f, txt, tip]) => `<span class="pz-stat" title="${tip}"><span class="lbl">${lbl}</span>${f != null ? `<span class="dx-bar"><span style="transform:scaleX(${Math.max(0, Math.min(1, f)).toFixed(3)})"></span></span>` : ''}<b>${txt}</b></span>`).join('');
  let lastStats = '';
  const stats = () => { const h = statsHtml(); if (h !== lastStats) { statsEl.innerHTML = h; lastStats = h; } };
  const fx = { burst, sound, anim, stats };
  game.fx = fx;
  const el = { root };
  game.bind(el);
  stats();
  // Pointer: the viewBox point under it. The svg's box is read once a gesture (and on resize), never in the loop.
  let box = null;
  const measure = () => { const r = svg.getBoundingClientRect(), s = Math.min(r.width / DEX_W, r.height / DEX_H) || 1; box = { l: r.left + (r.width - DEX_W * s) / 2, t: r.top + (r.height - DEX_H * s) / 2, s }; };
  const pt = (e) => { if (!box) measure(); return [(e.clientX - box.l) / box.s, (e.clientY - box.t) / box.s]; };
  let raf = 0, last = null, live = false, over = !!b.done, tick = 0;
  const frame = (ts) => {
    raf = 0;
    if (!live || over) return;
    if (!root.isConnected || document.hidden) { pause(); return; }
    const dt = last == null ? 0 : Math.min(0.05, (ts - last) / 1000); last = ts;
    const res = game.step(dt, el, fx);
    if (++tick % 6 === 0) stats();
    if (res) return finish(res);
    raf = requestAnimationFrame(frame);
  };
  function pause() { live = false; last = null; if (!over) { go.textContent = 'Tap to resume'; go.hidden = false; } }
  function finish(res) {
    over = true; live = false; stats();
    if (res.burst) burst(res.burst[0], res.burst[1], res.burst[2], 34, 8);
    root.classList.add(res.won ? 'won' : 'lost');
    play(res.won ? `end won ${Math.max(0, Math.round(res.score || 0))}` : 'end lost');
  }
  function begin() {
    if (over) return;
    go.hidden = true; measure();
    if (!b.started) play('start');
    live = true; last = null; if (!raf) raf = requestAnimationFrame(frame);
  }
  go.addEventListener('click', (e) => { e.stopPropagation(); begin(); });
  if (over) { go.hidden = true; root.classList.add(b.done); }
  else if (b.started) go.textContent = 'Tap to resume';
  svg.addEventListener('pointerenter', measure);
  svg.addEventListener('pointermove', (e) => { if (live) { const [x, y] = pt(e); game.point?.(x, y); } });
  svg.addEventListener('pointerdown', (e) => {
    if (!live) return;
    measure(); const [x, y] = pt(e);
    if (game.drag) { game.down(x, y); svg.setPointerCapture?.(e.pointerId); }
    else game.point?.(x, y);
    const t = e.target.closest?.('[data-dex-tap]'); if (t && game.taps) game.tap(Number(t.dataset.dexTap));
  });
  svg.addEventListener('pointerup', () => { if (live && game.drag) game.up(fx); });
  return {
    key, root, kind: b.kind,
    attach(host) { if (root.parentNode !== host) host.replaceChildren(root); if (b.done && !over) { over = true; go.hidden = true; } },
    stop() { live = false; over = true; if (raf) cancelAnimationFrame(raf); raf = 0; },
  };
}
