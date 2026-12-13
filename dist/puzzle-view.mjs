// The puzzle rooms' panel (puzzles.mjs, floorplan.mjs boardOf): walking into a puzzle room opens its board over the
// room map, drawn as the map is (Schematic HD: chips with cut corners, traces with a dark bed, the dot-grid well).
// Colour as everywhere: amber is structure and what you can use, red what bites (the worm, the Tracker, a charge about
// to blow, a dig that missed), steel what protects (a firewall), gold what you're after (a cache, a reading), teal only
// ever you (your reach, your launcher, your ping on a dexterity board). One rule line under the title; the rest is on
// the board. The dexterity boards (trace, juggle, ricochet) run in real time: dexgame.mjs, mounted here (dexOf).
//
// The markup is always the board as it stands. What just happened plays on top of it (createPuzzleFx, after the
// render): the board drawing in with a boot line, the worm running down a trace into its next node, a firewall going up,
// a ping's ring opening out, a dig, a tile turning. Motion off or reduced
// motion: none of it, the board just changes.
import { esc, spIcon } from './view.mjs';
import { PUZZLES, NI_TAGS, TIERS, TIER_IDS, isDex, puzzleStarted, Q, P, RT, ALPHA, isPuzzle, qTargets, qValue, sweepLeft, cellName, dimsOf, rtMask, routeLit, cgPlain, cgKnown, cgOpen, cipherOf } from './puzzles.mjs';
import { createDex } from './dexgame.mjs';
import { hereOf, boardOf, puzzleState, refillAt, addrOf, known } from './floorplan.mjs';
import { active } from './combat.mjs';
import { flowSvg } from './flowfx.mjs';

// The panel's view state (never saved): the stand you closed it on, the sweep's mode, the cryptogram's cipher letter.
export const pzUi = { closed: null, mode: 'ping', sel: null };
const n1 = (v) => +v.toFixed(1);
// A dashed outline that flows (flowfx.mjs: clipped pieces slid by a transform), still where motion is off (floorplan.css).
const ptsOf = (str) => str.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return { x, y }; });
const loop = (pts) => [...pts, pts[0]];
const chip = (x, y, hw, hh, c) => [[x - hw + c, y - hh], [x + hw - c, y - hh], [x + hw, y - hh + c], [x + hw, y + hh - c], [x + hw - c, y + hh], [x - hw + c, y + hh], [x - hw, y + hh - c], [x - hw, y - hh + c]].map(([a, b]) => `${n1(a)},${n1(b)}`).join(' ');
const VARIANT = { twin: { quarantine: 'Two outbreaks', sweep: 'Two caches', terminal: 'Twelve sessions' }, noisy: { sweep: 'Noisy cells' } };
const BOOT = { quarantine: (b) => `isolate /dev/seg0 · ${b.starts.length > 1 ? 'two outbreaks' : 'worm loose'} · ${b.per} wall${b.per > 1 ? 's' : ''} a turn`, sweep: (b) => `listen /dark0 · ${b.caches.length > 1 ? 'two caches' : 'one cache'}${Object.keys(b.noise).length ? ' · noise' : ''}`,
  routing: () => 'route /net0 · src → sink', trace: () => 'tail -f /dev/sig0 · hold the lock', juggle: (b) => `top · ${b.p.max} processes · ${b.p.time}s`, ricochet: (b) => `ping -c ${b.p.shots} node0 · ${b.p.shields} shield${b.p.shields > 1 ? 's' : ''}`, cryptogram: (b) => `cat ~/mail/wick.enc · ${b.text.replace(/[^a-z]/g, '').length} letters`, terminal: (b) => `who -a · ${b.cards.length} sessions · one not ours` };
const GRID = ['quarantine', 'sweep', 'routing'];

// ---------- which board, when ----------
// The stand you're on: a step in resets it, so walking out and back opens a closed panel again.
const keyOf = (s, room) => `${s.rooms.visits}:${room.id}:${s.rooms.inSince}`;
// The puzzle room you stand in, when its panel is up: a fresh or live board, or one you finished on this stand (it stays
// up, with how it went, until you close it or walk on).
export function panelRoom(s, ui = pzUi) {
  const R = s.rooms;
  if (!R?.at || active(s) || R.screen) return null;
  const room = hereOf(s);
  if (!room || !isPuzzle(room.kind) || !known(s, room.id)) return null;
  const st = puzzleState(s, room), had = R.puzzles?.[room.id];
  if (st !== 'ready' && st !== 'live' && !(had?.at >= (R.inSince ?? 0))) return null;
  return ui.closed === keyOf(s, room) ? null : room;
}
export const closePanel = (s, ui = pzUi) => { const room = hereOf(s); if (room) ui.closed = keyOf(s, room); };
export const openPanel = (ui = pzUi) => { ui.closed = null; };
// Whether the panel is up (the map's pop-up stands aside for it).
export const panelOn = (s, ui = pzUi) => !!panelRoom(s, ui);

// ---------- the boards ----------
const act = (arg, label, live = true) => (live ? ` data-rooms="play" data-arg="${esc(arg)}" tabindex="0" role="button" aria-label="${esc(label)}"` : '');
// Quarantine: the nodes on a trace grid, the worm red, firewalls steel, ★ data nodes amber, where it goes next marked.
// tall: the grid on its side (a phone's: bigger nodes).
export function quarantineSvg(b, tall = false) {
  const S = 56, PAD = 32, cols = tall ? Q.rows : Q.cols, rows = tall ? Q.cols : Q.rows, W = PAD * 2 + S * (cols - 1), Ht = PAD * 2 + S * (rows - 1);
  const xy = (i) => { const r = Math.floor(i / Q.cols), c = i % Q.cols; return tall ? [PAD + r * S, PAD + c * S] : [PAD + c * S, PAD + r * S]; };
  const next = b.done ? [] : qTargets(b), live = !b.done, cells = b.cells;
  let traces = '', nodes = '', marks = '';
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === Q.DEAD) continue;
    for (const j of [i + 1, i + Q.cols]) {
      if (j >= cells.length || (j === i + 1 && i % Q.cols === Q.cols - 1) || cells[j] === Q.DEAD) continue;
      const [x1, y1] = xy(i), [x2, y2] = xy(j), hot = cells[i] === Q.INF && cells[j] === Q.INF, cut = cells[i] === Q.WALL || cells[j] === Q.WALL;
      const seg = (cls) => `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
      traces += seg(`pz-bed${hot ? ' hot' : ''}`) + seg(`pz-trace${hot ? ' hot' : cut ? ' cut' : ''}`);
    }
  }
  cells.forEach((v, i) => {
    const [x, y] = xy(i), data = b.data.includes(i), name = cellName(b, i);
    if (v === Q.DEAD) { nodes += `<g class="pz-n s-dead" data-pz-i="${i}"><polygon class="pz-chip" points="${chip(x, y, 13, 13, 4)}"/></g>`; return; }
    const st = v === Q.INF ? 'inf' : v === Q.WALL ? 'wall' : 'open';
    const can = live && v === Q.OPEN;
    nodes += `<g class="pz-n s-${st}${data ? ' data' : ''}" data-pz-i="${i}"${act(`wall ${i}`, `${name}${data ? ', a data node' : ''}: firewall it`, can)}>`
      + `<rect class="pz-hit" x="${x - S / 2}" y="${y - S / 2}" width="${S}" height="${S}"/><polygon class="pz-chip" points="${chip(x, y, 19, 19, 6)}"/><polygon class="pz-hair" points="${chip(x, y, 15, 15, 4.5)}"/>`;
    if (v === Q.WALL) nodes += `<path class="pz-brick" d="M${x - 10} ${y - 6.5}H${x + 10}M${x - 10} ${y}H${x + 10}M${x - 10} ${y + 6.5}H${x + 10}M${x - 3.5} ${y - 6.5}V${y}M${x + 4} ${y}V${y + 6.5}M${x - 8} ${y - 12}V${y - 6.5}M${x + 6} ${y - 12}V${y - 6.5}"/>`;
    if (data && v !== Q.WALL) nodes += `<path class="pz-star" d="M${x} ${y - 8}l2.3 5 5.5.6-4.1 3.7 1.2 5.4-4.9-2.8-4.9 2.8 1.2-5.4-4.1-3.7 5.5-.6Z"/>`;
    if (v === Q.INF) nodes += `<circle class="pz-core${b.starts.includes(i) ? ' seed' : ''}" cx="${x}" cy="${y}" r="${b.starts.includes(i) ? 6 : 4.5}"/><circle class="pz-halo" cx="${x}" cy="${y}" r="12"/>`;
    nodes += '</g>';
  });
  // The Wildfire: every node it copies into after the turn's firewalls, marked still (a dashed ring, no flow).
  next.forEach((t) => { const [x, y] = xy(t.to); marks += `<g class="pz-next" data-pz-next="${t.to}"><rect class="pz-nl pz-front" x="${x - 25}" y="${y - 25}" width="50" height="50" rx="8"/></g>`; });
  return `<svg class="pz-svg pz-q ${tall ? 'tall' : 'wide'}" viewBox="0 0 ${W} ${Ht}" data-pz-board data-tall="${tall ? 1 : 0}" role="group" aria-label="Quarantine board"><g class="pz-traces">${traces}</g><g class="pz-nodes">${nodes}</g><g class="pz-marks">${marks}</g><g class="pz-fx"></g></svg>`;
}
const qXY = (i, tall) => { const S = 56, PAD = 32, r = Math.floor(i / Q.cols), c = i % Q.cols; return tall ? [PAD + r * S, PAD + c * S] : [PAD + c * S, PAD + r * S]; };

// The sweep: a dark 7×7 room. A ping's reading in gold on its cell, the ring of cells at that distance faint; a dig
// that missed, a red cross; a cache, gold. A noisy cell wears static.
export const sweepGeo = { S: 62, PAD: 10 };
export function sweepSvg(b, mode = 'ping') {
  const { S, PAD } = sweepGeo, W = PAD * 2 + S * P.cols, live = !b.done;
  const x0 = (i) => PAD + (i % P.cols) * S, y0 = (i) => PAD + Math.floor(i / P.cols) * S, dist = (a, c) => Math.abs(Math.floor(a / P.cols) - Math.floor(c / P.cols)) + Math.abs((a % P.cols) - (c % P.cols));
  const lastPing = [...b.pings].reverse()[0]?.at;
  let cells = '', rings = '', top = '';
  for (let i = 0; i < P.rows * P.cols; i++) {
    const pinged = b.pings.some((p) => p.at === i), dug = b.digs.includes(i), can = live && !dug && !(mode === 'ping' && pinged);
    cells += `<g class="pz-n pz-cell${i in b.noise ? ' noisy' : ''}" data-pz-i="${i}"${act(`${mode} ${i}`, `${cellName(b, i)}: ${mode}`, can)}><rect class="pz-chip" x="${x0(i) + 3}" y="${y0(i) + 3}" width="${S - 6}" height="${S - 6}" rx="3"/>`
      + (i in b.noise ? `<path class="pz-static" d="M${x0(i) + 14} ${y0(i) + 20}h6M${x0(i) + 30} ${y0(i) + 16}h9M${x0(i) + 20} ${y0(i) + 31}h12M${x0(i) + 12} ${y0(i) + 43}h7M${x0(i) + 34} ${y0(i) + 45}h10"/>` : '') + '</g>';
  }
  // Each ping's ring: every cell at its reading (a noisy one's: one either side), faintly; where rings cross is where to dig.
  for (const p of b.pings) {
    const ds = p.at in b.noise ? [p.read - 1, p.read + 1] : [p.read];
    for (let i = 0; i < P.rows * P.cols; i++) if (i !== p.at && ds.includes(dist(p.at, i))) rings += `<rect class="pz-ring${p.at === lastPing ? ' last' : ''}" data-ring-of="${p.at}" data-d="${dist(p.at, i)}" x="${x0(i) + 3}" y="${y0(i) + 3}" width="${S - 6}" height="${S - 6}" rx="3"/>`;
  }
  for (const p of b.pings) top += `<g class="pz-ping" data-pz-ping="${p.at}"><rect x="${x0(p.at) + 6}" y="${y0(p.at) + 6}" width="${S - 12}" height="${S - 12}" rx="3"/><text x="${x0(p.at) + S / 2}" y="${y0(p.at) + S / 2 + 8}" text-anchor="middle">${p.read}</text></g>`;
  for (const d of b.digs) {
    const cx = x0(d) + S / 2, cy = y0(d) + S / 2;
    if (b.found.includes(d)) top += `<g class="pz-cache" data-pz-dig="${d}"><rect class="glow" x="${cx - 19}" y="${cy - 14}" width="38" height="28" rx="2"/><path d="M${cx - 15} ${cy - 5}h30v14h-30Z M${cx - 16} ${cy - 11}h32v6h-32Z M${cx - 4} ${cy + 1}h8"/></g>`;
    else top += `<g class="pz-dug" data-pz-dig="${d}"><rect x="${x0(d) + 6}" y="${y0(d) + 6}" width="${S - 12}" height="${S - 12}" rx="3"/><path d="M${cx - 9} ${cy - 9}L${cx + 9} ${cy + 9}M${cx + 9} ${cy - 9}L${cx - 9} ${cy + 9}"/></g>`;
  }
  // Out of budget: where it was.
  if (b.done === 'lost') for (const c of b.caches.filter((x) => !b.found.includes(x))) { const cx = x0(c) + S / 2, cy = y0(c) + S / 2; top += `<g class="pz-cache missed"><path d="M${cx - 15} ${cy - 5}h30v14h-30Z M${cx - 16} ${cy - 11}h32v6h-32Z"/></g>`; }
  return `<svg class="pz-svg pz-p" viewBox="0 0 ${W} ${W}" data-pz-board role="group" aria-label="The dark room"><g class="pz-nodes">${cells}</g><g class="pz-rings">${rings}</g><g class="pz-top">${top}</g><g class="pz-fx"></g></svg>`;
}
export const sweepXY = (i) => { const { S, PAD } = sweepGeo; return [PAD + (i % P.cols) * S + S / 2, PAD + Math.floor(i / P.cols) * S + S / 2]; };

// Packet routing: 7×5 tiles of wire. Lit wire, joined to the source, glows amber and flows; the sink (gold, what you're
// after) lights when it's joined. Out of turns: the fewest route, dashed.
export const routeGeo = { S: 64, PX: 76, PY: 22 };
export const routeXY = (i) => { const { S, PX, PY } = routeGeo; return [PX + (i % RT.cols) * S + S / 2, PY + Math.floor(i / RT.cols) * S + S / 2]; };
const RDR = [-1, 0, 1, 0], RDC = [0, 1, 0, -1];
export function routeSvg(b) {
  const { S, PX, PY } = routeGeo, W = PX * 2 + S * RT.cols, Ht = PY * 2 + S * RT.rows, { on, won } = routeLit(b), live = !b.done;
  let tiles = '';
  b.tiles.forEach((t, i) => {
    const [x, y] = routeXY(i), m = rtMask(t), lit = on.has(i);
    if (!t.t) { tiles += `<g class="pz-n rt-empty" data-pz-i="${i}"><polygon class="pz-chip" points="${chip(x, y, 26, 26, 7)}"/></g>`; return; }
    let halo = '', wire = '';
    for (let d = 0; d < 4; d++) {
      if (!(m & (1 << d))) continue;
      const seg = (cls) => `<line class="${cls}" x1="${x}" y1="${y}" x2="${x + RDC[d] * S / 2}" y2="${y + RDR[d] * S / 2}"/>`;
      if (lit) halo += seg('rt-halo'); // (a glow of its own: a filter on a straight line has no area)
      wire += seg('pz-bed') + seg('rt-wire') + (lit ? flowSvg([{ x, y }, { x: x + RDC[d] * S / 2, y: y + RDR[d] * S / 2 }], 'rt-flow pz-flow', 14, { id: 'rt' }) : '');
    }
    tiles += `<g class="pz-n rt-tile${lit ? ' on' : ''}" data-pz-i="${i}"${act(`turn ${i}`, `${cellName(b, i)}: turn it`, live)}><rect class="pz-hit" x="${x - S / 2}" y="${y - S / 2}" width="${S}" height="${S}"/><polygon class="pz-chip" points="${chip(x, y, 26, 26, 7)}"/><polygon class="pz-hair" points="${chip(x, y, 21, 21, 5)}"/>`
      + `<g class="rt-w" style="transform-origin:${x}px ${y}px">${halo}${wire}<rect class="rt-via" x="${x - 4}" y="${y - 4}" width="8" height="8" rx="1"/></g></g>`;
  });
  const [, sy] = routeXY(b.src * RT.cols), [, ky] = routeXY(b.snk * RT.cols);
  const lead = (x1, x2, y, cls, flow) => `<line class="rt-halo${cls}" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line class="pz-bed" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line class="rt-wire lead on${cls}" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>${flow ? flowSvg([{ x: x1, y }, { x: x2, y }], `rt-flow pz-flow${cls}`, 14, { id: 'rt' }) : ''}`;
  const leads = lead(PX - 30, PX, sy, '', true) + (won ? lead(W - PX, W - PX + 30, ky, ' gold', true) : `<line class="pz-bed" x1="${W - PX}" y1="${ky}" x2="${W - PX + 30}" y2="${ky}"/><line class="rt-wire" x1="${W - PX}" y1="${ky}" x2="${W - PX + 30}" y2="${ky}"/>`);
  const end = (x, y, cls, word) => `<g class="rt-end ${cls}"><polygon class="pz-chip" points="${chip(x, y, 24, 18, 6)}"/><text x="${x}" y="${y + 4}" text-anchor="middle">${word}</text></g>`;
  const ghost = b.done === 'lost' ? `<polyline class="rt-ghost" points="${[[PX - 30, sy], ...b.solution.map(([i]) => routeXY(i)), [W - PX + 30, ky]].map((q) => q.join(',')).join(' ')}"/>` : '';
  return `<svg class="pz-svg rt-svg${won ? ' won' : ''}" viewBox="0 0 ${W} ${Ht}" data-pz-board role="group" aria-label="The net"><g class="pz-traces">${leads}</g><g class="pz-nodes">${tiles}</g>${ghost}${end(PX - 42, sy, 'src', 'SRC')}${end(W - PX + 42, ky, `snk${won ? ' won' : ''}`, 'SINK')}<g class="pz-fx"></g></svg>`;
}

// Cryptogram: wick's note, each letter's cipher under its slot. Click one (or it moves on by itself), then type or tap
// its letter. Letters from your key show dim amber, this note's bright; a wrong one is struck on the keys for that symbol.
function cgSel(b, ui) {
  const p = ui.sel && cgPlain(b, ui.sel);
  if (b.done || !p || !b.text.includes(p)) return (ui.sel = null);
  if (!cgKnown(b, p)) return ui.sel;
  const order = [...b.text].filter((c) => /[a-z]/.test(c)).map((c) => b.key[c]), at = order.indexOf(ui.sel), open = new Set(cgOpen(b).map((c) => b.key[c]));
  return (ui.sel = [...order.slice(at), ...order.slice(0, at)].find((C) => open.has(C)) || null);
}
export function cryptogramBoard(b, ui = pzUi) {
  const sel = cgSel(b, ui), live = !b.done;
  const cell = (ch) => {
    if (!/[a-z]/.test(ch)) return `<span class="cg-p">${esc(ch)}</span>`;
    const C = b.key[ch], car = b.carried.includes(ch), sol = b.solved.includes(ch);
    return `<button type="button" class="cg-c ${car ? 'car' : sol ? 'sol' : 'open'}${sel === C ? ' sel' : ''}${b.last?.C === C && !b.last.ok ? ' miss' : ''}"${!car && !sol && live ? ` data-pz-sel="${C}"` : ' tabindex="-1"'} aria-label="${C}"><b>${car || sol ? ch : ''}</b><i>${C}</i></button>`;
  };
  const words = b.text.split(' ').map((w) => `<span class="cg-w">${[...w].map(cell).join('')}</span>`).join('');
  const keys = [...ALPHA].map((p) => {
    const car = b.carried.includes(p), sol = b.solved.includes(p), tried = sel && b.wrong.includes(`${sel}${p}`), off = car || sol || tried || !sel || !live;
    return `<button type="button" class="cg-k${car ? ' car' : sol ? ' sol' : ''}${tried ? ' tried' : ''}"${off ? ' disabled' : ` data-rooms="play" data-arg="guess ${sel.toLowerCase()} ${p}"`}>${p}</button>`;
  }).join('');
  return `<div class="cg-board${live ? '' : ' done'}" data-pz-board><p class="cg-note">${words}<span class="cg-sig">— w</span></p><div class="cg-keys" role="group" aria-label="Letters">${keys}</div></div>`;
}

// The terminal (the *Narrow it*): the sessions as cards of tags, the greps under them, the trace's answers under those.
// A tag a grep matched lights amber on every card; one it missed is struck. A card that dropped out dims.
const NI_KEYS = ['user', 'from', 'svc', 'shift'];
export function terminalBoard(s, room, b) {
  const live = !b.done, asked = new Map(b.log.map((l) => [l.tag, l.hit])), out = new Set(b.last?.out || []);
  const tag = (v) => `<span class="ni-t${asked.has(v) ? (asked.get(v) ? ' hit' : ' miss') : ''}">${esc(v)}</span>`;
  const cards = b.cards.map((c, i) => {
    const gone = !b.live.includes(i), cls = `${gone ? ' out' : ''}${out.has(i) ? ' now' : ''}${b.done && i === b.culprit ? ' culprit' : ''}${b.named === i ? ' named' : ''}`;
    return `<div class="ni-s${cls}" data-pz-i="${i}"${act(`name ${c.tty}`, `${c.tty}: name it`, live && !gone)}><b>${esc(c.tty)}</b><span>${NI_KEYS.map((k) => tag(c[k])).join('')}</span></div>`;
  }).join('');
  const greps = NI_TAGS.map((t) => { const done = asked.has(t.v); return `<button type="button" class="ni-g${done ? (asked.get(t.v) ? ' yes' : ' no') : ''}" data-rooms="play" data-arg="grep ${esc(t.v)}"${!live || done || b.used.length >= b.greps ? ' disabled' : ''}>${esc(t.v)}</button>`; }).join('');
  const log = b.log.map((l) => `<p>$ grep ${esc(l.tag)} trace <b class="${l.hit ? 'yes' : 'no'}">${l.hit ? 'match' : 'no match'}</b> <i>${l.left} left</i></p>`).join('');
  return `<div class="ni-board${b.done ? ' done' : ''}" data-pz-board><div class="ni-grid${b.cards.length > 8 ? ' wide' : ''}">${cards}</div><div class="ni-greps"><span class="lbl">grep</span>${greps}</div><div class="ni-log">${log}</div></div>`;
}

// ---------- the panel ----------
const pips = (n, on, cls = '') => `<span class="pz-pips${cls ? ' ' + cls : ''}" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i class="${k < on ? 'on' : ''}"></i>`).join('')}</span>`;
const stat = (label, value, cls = '', tip = '') => `<span class="pz-stat${cls ? ' ' + cls : ''}"${tip ? ` title="${esc(tip)}"` : ''}><span class="lbl">${esc(label)}</span><b>${value}</b></span>`;
const btn = (verb, label, { arg = null, disabled = false, tip = '', cls = '' } = {}) => `<button type="button" class="btn small${cls ? ' ' + cls : ''}" data-rooms="${verb}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}${disabled ? ' disabled' : ''}${tip ? ` title="${esc(tip)}"` : ''}>${esc(label)}</button>`;
// The tiers (puzzles.mjs TIERS): picked before the board's first move, then the tier's tag. Pay as icons: the cache's
// share, and Hard's item roll as the loot diamond.
const TIER_PAY = { easy: '½', normal: '1×', hard: '2×' };
const tierTip = (t) => ({ easy: 'Easy: Pays half the cache.', normal: 'Normal: Pays the whole cache.', hard: 'Hard: Pays twice the cache, with an even chance at an item.' })[t];
function tierRow(b) {
  const at = b.tier || 'normal';
  return `<span class="pz-tiers" role="group" aria-label="Tier">${TIER_IDS.map((t) => `<button type="button" class="pz-tier t-${t}${t === at ? ' on' : ''}" data-rooms="play" data-arg="tier ${t}" aria-pressed="${t === at}" title="${esc(tierTip(t))}"><b>${TIERS[t].name}</b><span>${spIcon('credits')}${TIER_PAY[t]}${TIERS[t].item ? `<i class="pz-tier-it">${spIcon('loot')}</i>` : ''}</span></button>`).join('')}</span>`;
}
function statsOf(s, b, ui) {
  if (b.kind === 'quarantine') {
    const saved = qValue(b), f = saved / Math.max(1, b.total);
    return stat('Turn', b.turn) + `<span class="pz-stat pz-safe${f < (b.win ?? Q.win) ? ' low' : ''}" title="${esc(`Safe: every node it never reaches pays, a data node three. ${(b.win ?? Q.win) > 0.5 ? 'Three in five' : 'Half'} or more and it's contained.`)}"><span class="lbl">Safe</span><span class="pz-bar"><span style="width:${(f * 100).toFixed(1)}%"></span><i style="left:${(b.win ?? Q.win) * 100}%"></i></span><b>${saved}<small>/${b.total}</small></b></span>` + `<span class="pz-stat" title="${esc(`This turn: Place ${b.per} firewall${b.per > 1 ? 's' : ''}, then the worm copies into every marked node.`)}"><span class="lbl">This turn</span>${pips(b.per, b.per - (b.placed || 0))}<b>${b.per - (b.placed || 0)}</b></span>` + stat('Firewalls', b.walls, 'steel');
  }
  if (b.kind === 'sweep') {
    const left = sweepLeft(b), live = !b.done;
    const seg = `<span class="pz-seg" role="group" aria-label="Ping or dig">${['ping', 'dig'].map((m) => `<button type="button" class="btn small${ui.mode === m ? ' on' : ''}" data-pz-mode="${m}" aria-pressed="${ui.mode === m}"${live ? '' : ' disabled'} title="${m === 'ping' ? 'Ping: reads the steps to the cache.' : 'Dig: digs the cell.'}">${m === 'ping' ? 'Ping' : 'Dig'}</button>`).join('')}</span>`;
    return seg + `<span class="pz-stat" title="Pings and digs share the budget."><span class="lbl">Budget</span>${pips(b.budget, left, left <= 1 && live ? 'hot' : '')}<b>${left}</b></span>` + (b.caches.length > 1 ? stat('Found', `${b.found.length}/${b.caches.length}`) : '');
  }
  if (b.kind === 'routing') { const left = b.budget - b.turns; return `<span class="pz-stat" title="Turns: Join the source to the sink within this many turns."><span class="lbl">Turns</span>${pips(b.budget, left, left <= 2 && !b.done ? 'hot' : '')}<b>${left}</b></span>` + stat('Fewest', b.best, 'dim', 'The fewest turns this board can be joined in.'); }
  if (b.kind === 'terminal') return `<span class="pz-stat" title="Greps: Search the intruder's trace for one tag. Sessions that don't fit drop out."><span class="lbl">Greps</span>${pips(b.greps, b.greps - b.used.length)}<b>${b.greps - b.used.length}</b></span>` + stat('Sessions', b.live.length);
  if (b.kind === 'cryptogram') {
    const key = b.kseed === cipherOf(s).seed ? cipherOf(s).solved.length : b.carried.length + b.solved.length, sol = b.solved.length, car = key - sol;
    const seg = Array.from({ length: 26 }, (_, k) => `<i class="${k < car ? 'car' : k < key ? 'sol' : ''}"></i>`).join('');
    return `<span class="pz-stat" title="Strikes: Each wrong letter costs 1 strike. After 3 strikes, the note is lost."><span class="lbl">Strikes</span>${pips(b.strikes, b.misses, 'hot')}<b>${b.misses}<small>/${b.strikes}</small></b></span>`
      + `<span class="pz-stat cg-keystat" title="Your key: every letter you've solved, in every note. The dim ones are from earlier notes."><span class="lbl">Key</span><span class="cg-keybar">${seg}</span><b>${key}<small>/26</small></b></span>`;
  }
  return '';
}
const clock = (at) => `<span class="fp-clock" data-at="${at}"></span>`;
// A score line as numbers: "52 of 67 saved" → 52/67.
const short = (t) => { const m = /^(\d+) of (\d+)/.exec(t); return m ? `${m[1]}/${m[2]}` : t; };
function resultOf(s, room, b, ui = pzUi) {
  if (!b.done) return '';
  const won = b.done === 'won', head = { quarantine: won ? 'Contained' : 'Overrun', sweep: won ? 'Cache found' : 'Out of budget', routing: won ? 'Packet through' : 'Out of turns', trace: won ? 'Signal locked' : 'Trace ran out', juggle: won ? 'All running' : 'Crashed', ricochet: won ? 'Node hit' : 'Out of pings', cryptogram: won ? 'Decoded' : 'Garbled', terminal: won ? 'Named' : 'Wrong session' }[b.kind];
  const at = refillAt(s, room);
  // The *Bar*: the spoils land in it as icon chips (app.js sets ui.spoils as the board ends), each its line on hover.
  const sp = ui.spoils?.room === room.id ? ui.spoils.rows : [];
  const chip = (r, i) => `<span class="pz-chip k-${r.kind}" style="--i:${i}" title="${esc(r.text || r.label)}">${spIcon(r.sico || (r.kind === 'score' || r.kind === 'lost' ? 'found' : r.kind))}<b>${esc(r.kind === 'score' || r.kind === 'lost' ? short(r.label) : r.qty || r.label)}</b></span>`;
  return `<div class="pz-result ${won ? 'win' : 'lose'}${sp.length ? ' paid' : ''}" role="status"><b>${esc(head)}</b>${sp.map(chip).join('')}${at ? `<span class="pz-fresh" title="Fresh board in">↻ ${clock(at)}</span>` : ''}<button type="button" class="btn small" data-pz-close>Close</button></div>`;
}
// The panel beside your room (the *Beside the room*: the map stays lit and slides so your room sits clear of the
// board, a dashed link from it to the panel; besideRoom): the room's address and kind, its title (its one rule in the
// title's tooltip), the board, its numbers and verbs. On a phone it takes the map's place.
export function puzzlePanel(s, ui = pzUi) {
  const room = panelRoom(s, ui);
  if (!room) return '';
  const b = boardOf(s, room), M = PUZZLES[room.kind], v = VARIANT[b.variant]?.[room.kind];
  const board = isDex(b.kind) ? `<div class="dx-host" data-dex-host></div>` : { quarantine: () => quarantineSvg(b, false) + quarantineSvg(b, true), sweep: () => sweepSvg(b, ui.mode), routing: () => routeSvg(b), cryptogram: () => cryptogramBoard(b, ui), terminal: () => terminalBoard(s, room, b) }[b.kind]();
  const tiers = !b.done && !puzzleStarted(b) ? tierRow(b) : `<span class="pz-tier-tag t-${b.tier || 'normal'}" title="${esc(tierTip(b.tier || 'normal'))}">${esc(TIERS[b.tier || 'normal'].name)}</span>`;
  const [rows, cols] = dimsOf(b), boot = `> ${BOOT[b.kind](b)}${GRID.includes(b.kind) ? ` · ${cols}×${rows}` : ''}`;
  return `<div class="pz-panel k-${b.kind}${b.done ? ` done ${b.done}` : ''}" id="pz-panel" data-pz-key="${esc(keyOf(s, room))}:${s.rooms.puzzles?.[room.id]?.n ?? 0}" data-pz-kind="${b.kind}" role="dialog" aria-label="${esc(`${M.name}: ${M.title}`)}">
    <section class="pz-card"><i class="sp-corner tl"></i><i class="sp-corner tr"></i><i class="sp-corner bl"></i><i class="sp-corner br"></i>
      <header class="pz-head"><p class="pz-kick"><span class="pz-at">${esc(addrOf(s, room.id))}</span> · ${esc(M.kick || M.name)}${v ? ` · <span class="pz-var">${esc(v)}</span>` : ''}</p><h1 title="${esc(`${M.name}: ${M.rule}`)}" data-tt-kind="Puzzle">${esc(M.title)}<i class="pz-q-mark" aria-hidden="true">?</i></h1>
        <button type="button" class="btn small pz-x" data-pz-close title="Close (Esc). Walk out and back, or Play on its card, to come back to it." aria-label="Close">×</button></header>
      <p class="pz-boot ok" aria-hidden="true" data-boot="${esc(boot)}">${esc(boot)}</p>
      <div class="pz-stats">${tiers}${statsOf(s, b, ui)}</div>
      <div class="pz-well">${board}</div>
      ${resultOf(s, room, b, ui)}
    </section></div>`;
}

// ---------- what just happened, played over the board ----------
// app.js: fx.move(event) after a move renders, fx.mounted() after every render (the board drawing in when a panel first
// opens, a dexterity board's game moved into its host). sound(sign, delay): the feel layer's signs.
// play(arg): a move, as the board's own clicks make it (the routing board's right-click, the cryptogram's typed letters);
// redraw(): the panel again (the cryptogram's picked letter).
export function createPuzzleFx({ canMove = () => true, sound = () => {}, play = () => {}, redraw = () => {}, board: currentBoard = () => null } = {}) {
  let lastKey = null, busy = 0;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => { const x = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) x.setAttribute(k, v); parent?.appendChild(x); return x; };
  const panel = () => document.getElementById('pz-panel');
  const boards = () => [...(panel()?.querySelectorAll('[data-pz-board]') || [])].filter((x) => x.getBoundingClientRect().width > 0);
  const anim = (node, frames, opts) => { try { return node.animate(frames, { fill: 'both', easing: 'ease-out', ...opts }); } catch { return null; } };
  const hold = (ms) => { const p = panel(); if (!p) return; p.classList.add('pz-busy'); clearTimeout(busy); busy = setTimeout(() => panel()?.classList.remove('pz-busy'), ms); };
  // A burst ring and a few sparks off a point, in a colour class.
  function burst(fx, x, y, cls, { r = 26, sparks = 6, delay = 0 } = {}) {
    const ring = el('circle', { cx: x, cy: y, r, class: `pz-burst ${cls}` }, fx);
    anim(ring, [{ opacity: 0.95, transform: 'scale(0.5)' }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 460, delay });
    for (let k = 0; k < sparks; k++) {
      const a = (k / sparks) * Math.PI * 2 + 0.4, d = r + 10 + (k % 2) * 8;
      const sp = el('line', { x1: x, y1: y, x2: n1(x + Math.cos(a) * 7), y2: n1(y + Math.sin(a) * 7), class: `pz-spark ${cls}` }, fx);
      anim(sp, [{ opacity: 1, transform: 'translate(0,0)' }, { opacity: 0, transform: `translate(${n1(Math.cos(a) * d)}px,${n1(Math.sin(a) * d)}px)` }], { duration: 420, delay });
    }
    setTimeout(() => { ring.remove(); fx.querySelectorAll('.pz-spark').forEach((x) => x.remove()); }, 520 + delay);
  }
  const node = (svg, i) => svg.querySelector(`[data-pz-i="${i}"]`);
  // The board drawing in: the boot line types, the traces and nodes come up from the middle out.
  function enter(p) {
    const boot = p.querySelector('.pz-boot');
    if (boot) { const text = boot.dataset.boot; let n = 0; boot.textContent = ''; boot.classList.remove('ok'); const step = () => { if (!boot.isConnected) return; boot.textContent = text.slice(0, n += 2); if (n < text.length) setTimeout(step, 18); else boot.classList.add('ok'); }; step(); }
    for (const svg of boards()) {
      if (!svg.viewBox) { anim(svg, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 360, delay: 120 }); continue; }
      const vb = svg.viewBox.baseVal, mx = vb.width / 2, my = vb.height / 2;
      for (const t of svg.querySelectorAll('.pz-traces, .pz-walls, .pz-frame')) anim(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 120 });
      for (const g of svg.querySelectorAll('[data-pz-i]')) {
        const box = g.getBBox(), d = Math.hypot(box.x + box.width / 2 - mx, box.y + box.height / 2 - my);
        anim(g, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 320, delay: 80 + d * 1.1 });
      }
      for (const m of svg.querySelectorAll('.pz-next, #pz-you, #pz-trk, .pz-top > *')) anim(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 520 });
    }
    hold(700);
  }
  // Beside the room: the map slides (translate, eased the first time) so your room stands level with the panel, in the
  // clear between the left rail and the panel, with a dashed link across. Measured once a frame after a render, never
  // in a loop; a render keeps the last slide at once, so nothing jumps. Off where the panel is in the page's flow.
  let slide = null; // { dx, dy, link: [left, top, width] } while a panel is up
  const besideLink = (map, l) => { let i = map.querySelector(':scope > .pz-link'); if (!i) { i = document.createElement('i'); i.className = 'pz-link'; i.setAttribute('aria-hidden', 'true'); map.append(i); } i.style.cssText = `left:${l[0]}px;top:${l[1]}px;width:${l[2]}px`; };
  function besideRoom(p) {
    const map = p?.closest('.fp-map');
    if (!map) { slide = null; return; }
    if (slide) { map.style.setProperty('--pz-dx', `${slide.dx}px`); map.style.setProperty('--pz-dy', `${slide.dy}px`); if (slide.link) besideLink(map, slide.link); }
    requestAnimationFrame(() => {
      if (!p.isConnected || getComputedStyle(p).position !== 'absolute') return;
      const ring = [...map.querySelectorAll('.fp-you-ring')].map((x) => x.getBoundingClientRect()).find((r) => r.width > 0), card = p.querySelector('.pz-card')?.getBoundingClientRect();
      if (!ring || !card) return;
      const mr = map.getBoundingClientRect(), rail = map.querySelector('.fp-ctrack')?.getBoundingClientRect(), was = slide || { dx: 0, dy: 0 };
      const left = Math.max(mr.left, rail?.width ? rail.right : mr.left), cx = (ring.left + ring.right) / 2, cy = (ring.top + ring.bottom) / 2;
      const dx = Math.round(was.dx + (left + card.left) / 2 - cx), dy = Math.round(was.dy + (card.top + card.bottom) / 2 - cy);
      const half = (ring.right - ring.left) / 2, x0 = (left + card.left) / 2 + half + 6;
      slide = { dx, dy, link: card.left - x0 > 24 ? [Math.round(x0 - mr.left), Math.round((card.top + card.bottom) / 2 - mr.top), Math.round(card.left - x0)] : null };
      map.style.setProperty('--pz-dx', `${dx}px`); map.style.setProperty('--pz-dy', `${dy}px`);
      if (slide.link) besideLink(map, slide.link); else map.querySelector(':scope > .pz-link')?.remove();
    });
  }
  // Packet routing: a right-click turns a tile back. Cryptogram: click a cipher letter, then type its plain one.
  const busy_ = () => !!document.querySelector('#pz-panel.pz-busy');
  document.addEventListener('contextmenu', (e) => { const t = e.target.closest?.('.rt-tile[data-arg]'); if (!t) return; e.preventDefault(); if (!busy_()) play(t.dataset.arg.replace('turn', 'back')); });
  document.addEventListener('click', (e) => { const t = e.target.closest?.('[data-pz-sel]'); if (!t) return; pzUi.sel = pzUi.sel === t.dataset.pzSel ? null : t.dataset.pzSel; redraw(); });
  document.addEventListener('keydown', (e) => {
    if (!/^[a-z]$/i.test(e.key) || e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || !document.querySelector('#pz-panel[data-pz-kind="cryptogram"] .cg-board:not(.done)')) return;
    e.preventDefault(); e.stopImmediatePropagation(); // (not to the prompt)
    if (pzUi.sel) play(`guess ${pzUi.sel.toLowerCase()} ${e.key.toLowerCase()}`);
  });

  // The win, on the board (the *Bar*): Quarantine's saved nodes light outward from your firewalls, the Cryptogram's note
  // glows letter by letter, Log sweep's intruder card pops. Opacity and transform only, once.
  function won(e) {
    if (!canMove()) return;
    const p = panel();
    if (!p) return;
    if (e.kind === 'quarantine') for (const svg of boards()) {
      const fx = svg.querySelector('.pz-fx'), c = (g) => { const b = g.querySelector('.pz-chip')?.getBBox(); return b ? [b.x + b.width / 2, b.y + b.height / 2] : null; };
      const walls = [...svg.querySelectorAll('.pz-n.s-wall')].map(c).filter(Boolean);
      for (const g of svg.querySelectorAll('.pz-n.s-open')) {
        const at = c(g); if (!at || !walls.length) continue;
        const d = Math.min(...walls.map(([x, y]) => Math.hypot(x - at[0], y - at[1])));
        burst(fx, at[0], at[1], 'amber', { r: 14, sparks: 0, delay: d * 2.2 });
      }
    }
    if (e.kind === 'cryptogram') p.querySelectorAll('.cg-c b').forEach((b, k) => anim(b, [{ opacity: 0.35 }, { opacity: 1 }], { duration: 300, delay: k * 28, fill: 'none' }));
    if (e.kind === 'terminal') p.querySelectorAll('.ni-s.culprit').forEach((l) => anim(l, [{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 360, fill: 'none' }));
  }
  // A dexterity board's game: one at a time, made for the panel's key and moved into its host after each render. A
  // closed panel leaves it paused (its loop stops itself off the page); a new board or another room ends it.
  let dex = null;
  function dexOf(p, key) {
    const host = p?.querySelector('[data-dex-host]');
    if (!host) { if (dex && key !== dex.key) { dex.stop(); dex = null; } return; }
    if (!dex || dex.key !== key) {
      dex?.stop();
      const b = currentBoard();
      if (!b) return;
      dex = createDex(b, key, { play, motion: canMove, sound: (sign) => sound(sign, 0) });
    }
    dex.attach(host);
  }
  return {
    won,
    // After every render: a panel that wasn't up (or a new board) draws in.
    mounted() {
      const p = panel(), key = p?.dataset.pzKey || null;
      dexOf(p, key);
      if (key && key !== lastKey && canMove()) enter(p);
      lastKey = key;
      besideRoom(p);
    },
    // A move on the board (the 'puzzle' event), after it renders.
    move(e) {
      const did = e.last, kind = e.kind;
      if (!did) return 0;
      if (kind === 'quarantine') {
        sound('pzwall', 0);
        did.spread.slice(0, 3).forEach((_, k) => sound('pzspread', 300 + k * 90)); // the wave, at most three voices
      } else if (kind === 'sweep') sound(did.mode === 'ping' ? 'pzping' : 'pzdig', 0);
      else if (kind === 'routing') sound('pzturn', 0); // your move took (Ack)
      else if (kind === 'terminal' && did.grep) sound('pzturn', 0); // a grep took (Ack)
      else if (kind === 'cryptogram' || kind === 'terminal') sound(did.ok ? 'pzok' : 'pzno', 0); // the reading resolves (a pip), or the letter comes off
      if (!canMove()) return 0;
      // A right letter drops into its slots (the *Bar*'s board).
      if (kind === 'terminal' && did.grep) panel()?.querySelectorAll('.ni-s.now').forEach((c, k) => anim(c, [{ opacity: 1, transform: 'none' }, { opacity: 0.22, transform: 'scale(0.97)' }], { duration: 300, delay: 120 + k * 40, easing: 'ease-out', fill: 'backwards' }));
      if (kind === 'cryptogram' && did.ok && did.C) panel()?.querySelectorAll(`.cg-c[aria-label="${did.C}"] b`).forEach((b, k) => anim(b, [{ transform: 'translateY(-10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: k * 40, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'none' }));
      let total = 0;
      for (const svg of boards()) {
        const fx = svg.querySelector('.pz-fx');
        if (kind === 'quarantine') {
          const tall = svg.dataset.tall === '1', w = node(svg, did.wall);
          if (w) { anim(w, [{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 380 }); const [x, y] = qXY(did.wall, tall); burst(fx, x, y, 'steel', { r: 22, sparks: 4 }); } // transform only: its sparks are the flash
          const marks = svg.querySelectorAll('.pz-next');
          if (did.spread.length) marks.forEach((m) => anim(m, [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 900 }));
          did.spread.forEach((sp, k) => { // one wave: every copy at once, a hair apart
            const delay = 220 + Math.min(k, 6) * 30, [x1, y1] = qXY(sp.from, tall), [x2, y2] = qXY(sp.to, tall), n = node(svg, sp.to);
            const dot = el('circle', { cx: x1, cy: y1, r: 5, class: 'pz-runner' }, fx);
            anim(dot, [{ opacity: 0, transform: 'translate(0,0)' }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: `translate(${x2 - x1}px,${y2 - y1}px)` }], { duration: 280, delay, easing: 'ease-in' });
            setTimeout(() => dot.remove(), delay + 320);
            for (const part of n?.querySelectorAll('.pz-core, .pz-halo') || []) anim(part, [{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], { duration: delay + 280 });
            const chip = n?.querySelector('.pz-chip'); // clean until the worm lands: one colour change then, not an animation
            if (chip) { chip.style.fill = '#140d06'; chip.style.stroke = '#6a5224'; setTimeout(() => { chip.style.fill = ''; chip.style.stroke = ''; }, delay + 280); }
            burst(fx, x2, y2, 'hot', { r: 20, sparks: 5, delay: delay + 260 });
            total = Math.max(total, delay + 600);
          });
        } else if (kind === 'sweep') {
          const [x, y] = sweepXY(did.at);
          if (did.mode === 'ping') {
            const S = sweepGeo.S, d = Math.max(0.6, did.read), ring = el('polygon', { points: `${x},${y - S} ${x + S},${y} ${x},${y + S} ${x - S},${y}`, class: 'pz-wave' }, fx);
            ring.style.transformOrigin = `${x}px ${y}px`;
            anim(ring, [{ opacity: 0.9, transform: 'scale(0.1)' }, { opacity: 0, transform: `scale(${d + 0.5})` }], { duration: 300 + d * 90, easing: 'ease-out' });
            setTimeout(() => ring.remove(), 420 + d * 90);
            for (const r of svg.querySelectorAll(`.pz-ring[data-ring-of="${did.at}"]`)) anim(r, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 80 + Number(r.dataset.d) * 80 });
            const p = svg.querySelector(`[data-pz-ping="${did.at}"]`);
            if (p) anim(p, [{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 260 });
            total = 360 + d * 90;
          } else {
            const c = node(svg, did.at), mark = svg.querySelector(`[data-pz-dig="${did.at}"]`);
            if (c) anim(c, [{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,1px)' }, { transform: 'translate(3px,-1px)' }, { transform: 'translate(-2px,0)' }, { transform: 'translate(0,0)' }], { duration: 260 });
            if (mark) anim(mark, [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.7 }, { opacity: 1, transform: 'scale(1)' }], { duration: 360, delay: 220 });
            burst(fx, x, y, did.hit ? 'gold' : 'hot', { r: did.hit ? 30 : 18, sparks: did.hit ? 8 : 3, delay: 240 });
            total = 620;
          }
        } else if (kind === 'routing') {
          const g = node(svg, did.at)?.querySelector('.rt-w');
          if (g) anim(g, [{ transform: `rotate(${did.dir > 0 ? -90 : 90}deg)` }, { transform: 'rotate(0)' }], { duration: 160 });
          const k = e.done === 'won' && svg.querySelector('.rt-end.snk .pz-chip')?.getBBox();
          if (k) burst(fx, k.x + k.width / 2, k.y + k.height / 2, 'gold', { r: 30, sparks: 8, delay: 120 });
          total = 180;
        }
      }
      if (total) hold(total);
      return total;
    },
  };
}
