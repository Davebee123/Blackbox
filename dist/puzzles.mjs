// Puzzle rooms (GAME_RULES.md "Puzzle rooms"): eight rooms that aren't fights. Pure: a seed in, a board out, a move in, what
// happened out. The rooms engine (floorplan.mjs) keeps each room's board on the server (R.puzzles) and pays the end;
// the page (puzzle-view.mjs) draws it. Every board here is JSON (a save holds it as it is).
//   quarantine  "Wall it in" (the *Wildfire*): a 7×9 node grid with a Worm outbreak. Place two firewalls; the worm then
//               copies into EVERY open node beside it (all marked in advance). It ends when the worm can't spread.
//               Every node it never reached pays (a ★ data node three). Deeper (floor 4+): two outbreaks, or one
//               firewall a turn.
//   sweep       "Find the cache": a 7×7 dark room, a cache hidden in one cell. A ping reads the steps (across plus down)
//               to the cache; a dig digs. Pings and digs share a budget of 5. Deeper: two caches (a budget of 8), or
//               noisy cells (marked) whose ping reads one off.
//   routing     "Get it through": 7×5 tiles (straight, elbow, tee, empty). A turn turns one a quarter, either way. Join
//               the source to the sink within the fewest turns (found by search) + 2.
//   cryptogram  "Read wick's note": a note in the player's own substitution key. Name a cipher letter's plain one: right
//               fills it everywhere and stays in the key; wrong is a strike, three lose.
//   terminal    "Name it" (floor 2+, the *Narrow it*): eight sessions, each with four tags (user, from, service, shift),
//               one the intruder's. Grep its trace for a tag (3 greps): match or no match, and every session that
//               disagrees drops out. Then name one: right wins. Deeper (floor 3+): twelve sessions, 4 greps.
//   trace, juggle, ricochet  the dexterity boards (the page plays them in real time, puzzle-view.mjs dexGame): the
//               board holds the tier's numbers (DEX) and how it ended. "start", then "end won 3" or "end lost".
//   Every board has a tier (TIERS), picked before its first move: Easy pays half, Normal the whole, Hard twice with
//               an even chance at an item. A logic board's tier sets its slack (firewalls a turn, budget, turns, strikes, greps).
import { seeded } from './gear.mjs';

export const PUZZLE_KINDS = ['quarantine', 'sweep', 'routing', 'cryptogram', 'terminal', 'trace', 'juggle', 'ricochet'];
export const DEX_KINDS = ['trace', 'juggle', 'ricochet'];
// Each one's name, its title (what you do), its rule (one line) and how deep its harder boards start.
export const PUZZLES = {
  quarantine: { name: 'Quarantine', title: 'Wall it in', rule: 'Place two firewalls, then the worm copies into every open node beside it. Every node it never reaches pays.', deep: 4 },
  sweep: { name: 'Ping sweep', title: 'Find the cache', rule: 'A ping reads the steps to the cache. Pings and digs share the budget.', deep: 4 },
  routing: { name: 'Packet routing', title: 'Get it through', rule: 'Click turns a tile clockwise, right-click turns it back. Join the source to the sink.', deep: 99 },
  cryptogram: { name: 'Cryptogram', title: "Read wick's note", rule: 'Each letter stands for another, the same in every note. A wrong letter costs a strike.', deep: 99 },
  terminal: { name: 'Log sweep', kick: 'Terminal · log sweep', title: 'Name it', rule: 'Grep the intruder\'s trace for a tag. Every session that doesn\'t fit drops out. Then name the intruder\'s session.', from: 2, deep: 3 },
  trace: { name: 'Trace', title: 'Ride the signal', rule: 'Keep your pointer on the signal as it races down the trace. Off it, the lock drains. Fill the lock before the trace ends.', deep: 99 },
  juggle: { name: 'Juggle', title: 'Keep them running', rule: 'Tap a process while its level is inside the dashed window to restart it. Too early stalls it, and empty crashes it.', deep: 99 },
  ricochet: { name: 'Ricochet', title: 'Bank the ping', rule: 'Drag from the bottom to aim, and release to fire. The ping bounces off the walls. Hit the node three times.', deep: 99 },
};
// A board's tier, picked before its first move: what it pays (times the room's pay) and whether a win may drop an item.
export const TIERS = { easy: { name: 'Easy', pay: 0.5 }, normal: { name: 'Normal', pay: 1 }, hard: { name: 'Hard', pay: 2, item: 0.5 } };
export const TIER_IDS = Object.keys(TIERS);
const tierOf = (t) => (TIERS[t] ? t : 'normal');
export const isPuzzle = (kind) => PUZZLE_KINDS.includes(kind);
const mix = (seed, salt) => ((((seed >>> 0) ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0) || 1);

// ---------- quarantine ----------
export const Q = { rows: 7, cols: 9, dead: 7, data: 6, per: 2, tierPer: { easy: 3, normal: 2, hard: 2 }, tierWin: { easy: 0.5, normal: 0.5, hard: 0.6 }, OPEN: 0, INF: 1, WALL: 2, DEAD: 3, win: 0.5 };
export const qNeighbours = (i, R = Q.rows, C = Q.cols) => { const r = Math.floor(i / C), c = i % C, out = []; if (r > 0) out.push(i - C); if (c < C - 1) out.push(i + 1); if (r < R - 1) out.push(i + C); if (c > 0) out.push(i - 1); return out; };
// The worm's frontier: every open node beside it, in reading order (where it copies into next turn).
export function qFront(cells) {
  const out = [];
  for (let i = 0; i < cells.length; i++) if (cells[i] === Q.OPEN && qNeighbours(i).some((j) => cells[j] === Q.INF)) out.push(i);
  return out;
}
// The first of them, or -1: it can't spread.
export const qTarget = (cells) => qFront(cells)[0] ?? -1;
// Where it goes this turn: a list of { to, from }.
export const qTargets = (st, cells = st.cells) => qFront(cells).map((to) => ({ to, from: qNeighbours(to).find((j) => cells[j] === Q.INF) }));
// Firewalls this turn: the tier's (Easy 3, Normal 2, Hard 1), less what's placed.
export const qPer = (st) => st.per ?? Q.per;
export const qLeft = (st) => qPer(st) - (st.placed || 0);
export const qValue = (st, cells = st.cells) => cells.reduce((n, v, i) => n + (v === Q.OPEN ? (st.data.includes(i) ? 3 : 1) : 0), 0);
function qBoard(seed, variant) {
  const r = seeded(mix(seed, 1)), cells = Array(Q.rows * Q.cols).fill(Q.OPEN), data = [];
  for (let k = 0; k < Q.dead; k++) cells[Math.floor(r() * cells.length)] = Q.DEAD;
  while (data.length < Q.data) { const i = Math.floor(r() * cells.length); if (cells[i] === Q.OPEN && !data.includes(i)) data.push(i); }
  const inner = () => (1 + Math.floor(r() * (Q.rows - 2))) * Q.cols + 2 + Math.floor(r() * (Q.cols - 4));
  const starts = [];
  for (let n = variant === 'twin' ? 2 : 1, g = 0; starts.length < n && g < 400; g++) {
    const i = inner();
    if (cells[i] !== Q.OPEN || data.includes(i)) continue;
    if (starts.some((j) => Math.abs(Math.floor(i / Q.cols) - Math.floor(j / Q.cols)) + Math.abs((i % Q.cols) - (j % Q.cols)) < 4)) continue;
    starts.push(i);
  }
  for (const i of starts) cells[i] = Q.INF;
  const st = { kind: 'quarantine', seed, variant, per: Q.per, placed: 0, cells, data, starts, turn: 0, walls: 0, done: null, last: null };
  st.total = qValue(st);
  return st;
}
// The bot's play (and the generator's check): of the open nodes within three steps of the worm, the one whose play-out
// (then always walling the frontier node with the most open neighbours) saves the most. Returns a node, or -1.
export function qBest(st) {
  if (st.done) return -1;
  const near = new Set();
  let ring = st.cells.map((v, i) => (v === Q.INF ? i : -1)).filter((i) => i >= 0);
  for (let d = 0; d < 3; d++) { const nx = []; for (const i of ring) for (const j of qNeighbours(i)) if (st.cells[j] === Q.OPEN && !near.has(j)) { near.add(j); nx.push(j); } ring = nx; }
  let best = -1, score = -1;
  for (const i of [...near].sort((a, b) => a - b)) { const v = qRollout(st, i); if (v > score) { score = v; best = i; } }
  return best;
}
const qGreedy = (cells) => { let b = -1, bs = -1; for (const i of qFront(cells)) { const n = qNeighbours(i).filter((j) => cells[j] === Q.OPEN).length; if (n > bs) { b = i; bs = n; } } return b; };
// The value left after walling i and then always walling the greedy frontier node.
function qRollout(st, i) {
  const t = { ...st, cells: st.cells.slice(), done: null };
  qWall(t, i);
  for (let g = 0; !t.done && g < 80; g++) { const n = qGreedy(t.cells); if (n < 0) break; qWall(t, n); }
  return qValue(t);
}
// A firewall. Once the turn's are placed, the worm copies into every open node beside it.
function qWall(st, i) {
  if (st.done || st.cells[i] !== Q.OPEN) return null;
  st.cells[i] = Q.WALL; st.walls++; st.placed = (st.placed || 0) + 1;
  let spread = [];
  if (st.placed >= qPer(st)) {
    spread = qTargets(st);
    for (const x of spread) st.cells[x.to] = Q.INF;
    st.placed = 0; st.turn++;
  }
  if (qTarget(st.cells) < 0) st.done = qValue(st) >= st.total * (st.win ?? Q.win) ? 'won' : 'lost';
  st.last = { wall: i, spread };
  return st.last;
}
// A board the bot's play holds to at least half (so every board can be won), from the seed.
export function newQuarantine(seed, { floor = 1, tier = 'normal' } = {}) {
  const variant = floor >= PUZZLES.quarantine.deep && seeded(mix(seed, 9))() < 0.5 ? 'twin' : 'one';
  let first = null;
  for (let a = 0; a < 40; a++) {
    const st = { ...qBoard(mix(seed, 100 + a), variant), tier: tierOf(tier), per: Q.tierPer[tierOf(tier)], win: Q.tierWin[tierOf(tier)] };
    first ||= st;
    if (st.starts.length < (variant === 'twin' ? 2 : 1)) continue;
    const t = { ...st, cells: st.cells.slice() };
    for (let g = 0; !t.done && g < 80; g++) { const i = qBest(t); if (i < 0) break; qWall(t, i); }
    if (t.done === 'won') return { ...st, seed };
  }
  return { ...first, seed };
}

// ---------- the ping sweep ----------
export const P = { rows: 7, cols: 7, budget: 5, twinBudget: 8, noisy: 4, tierBudget: { easy: 2, normal: 0, hard: 0 } };
export const pDist = (a, b) => Math.abs(Math.floor(a / P.cols) - Math.floor(b / P.cols)) + Math.abs((a % P.cols) - (b % P.cols));
export function newSweep(seed, { floor = 1, tier = 'normal' } = {}) {
  const r = seeded(mix(seed, 613)), n = P.rows * P.cols;
  const variant = floor >= PUZZLES.sweep.deep ? (r() < 0.5 ? 'twin' : 'noisy') : tierOf(tier) === 'hard' ? 'noisy' : 'one'; // Hard: noisy cells
  const caches = [Math.floor(r() * n)];
  while (variant === 'twin' && caches.length < 2) { const i = Math.floor(r() * n); if (pDist(i, caches[0]) >= 3) caches.push(i); }
  const noise = {};
  while (variant === 'noisy' && Object.keys(noise).length < P.noisy) { const i = Math.floor(r() * n); if (!(i in noise)) noise[i] = r() < 0.5 ? 1 : -1; }
  return { kind: 'sweep', seed, tier: tierOf(tier), variant, caches, noise, budget: (variant === 'twin' ? P.twinBudget : P.budget) + P.tierBudget[tierOf(tier)], pings: [], digs: [], found: [], done: null, last: null };
}
// What a ping on cell i reads: the steps to the nearest cache still buried (a noisy cell one off, never under 0).
export function sweepRead(st, i) {
  const left = st.caches.filter((c) => !st.found.includes(c)), d = Math.min(...(left.length ? left : st.caches).map((c) => pDist(i, c)));
  if (!(i in st.noise)) return d;
  const off = d === 0 ? 1 : st.noise[i];
  return Math.max(0, d + off);
}
export const sweepLeft = (st) => st.budget - st.pings.length - st.digs.length;
function sweepAct(st, mode, i) {
  if (st.done || i < 0 || i >= P.rows * P.cols || st.digs.includes(i) || (mode === 'ping' && st.pings.some((p) => p.at === i))) return null; // a pinged cell can still be dug
  let hit = false;
  if (mode === 'ping') st.pings.push({ at: i, read: sweepRead(st, i) });
  else { st.digs.push(i); if (st.caches.includes(i) && !st.found.includes(i)) { st.found.push(i); hit = true; } }
  if (st.found.length === st.caches.length) st.done = 'won';
  else if (sweepLeft(st) <= 0) st.done = 'lost';
  st.last = { mode, at: i, hit, read: mode === 'ping' ? st.pings[st.pings.length - 1].read : null };
  return st.last;
}
// The cells a cache could still be in, by what the pings read (a noisy one reads one off).
export function sweepCandidates(st) {
  const n = P.rows * P.cols, all = Array.from({ length: n }, (_, i) => i).filter((i) => !st.digs.includes(i));
  const fits = (set) => st.pings.every(({ at, read }) => { const d = Math.min(...set.map((c) => pDist(at, c))); return at in st.noise ? Math.abs(d - read) === 1 || (d === 0 && read === 1) : d === read; });
  if (st.caches.length === 1) return all.filter((c) => fits([c]));
  const found = st.found, out = new Set();
  for (const a of [...found, ...all]) for (const b of all) if (a !== b && fits([a, b]) && (found.length ? found.includes(a) || found.includes(b) : true)) { if (!found.includes(a)) out.add(a); if (!found.includes(b)) out.add(b); }
  return [...out].sort((a, b) => a - b);
}
// The bot's play: dig when it knows (or is out of pings), else ping the cell that splits what's left best.
export function sweepBest(st) {
  const cand = sweepCandidates(st), left = sweepLeft(st), need = st.caches.length - st.found.length;
  if (cand.length <= need || left <= need) return { mode: 'dig', at: cand[0] ?? 0 };
  let best = null;
  for (let i = 0; i < P.rows * P.cols; i++) {
    if (st.pings.some((p) => p.at === i) || st.digs.includes(i) || i in st.noise) continue;
    const buckets = {};
    for (const c of cand) { const d = pDist(i, c); buckets[d] = (buckets[d] || 0) + 1; }
    const worst = Object.values(buckets).reduce((a, n) => a + n * n, 0); // the expected count left, times the candidates
    if (!best || worst < best.worst) best = { worst, at: i };
  }
  return { mode: 'ping', at: best?.at ?? cand[0] };
}

// ---------- packet routing ----------
// Tiles: { t: 'I' | 'L' | 'T' | '' (empty), r: quarter turns clockwise }. Sides N E S W are bits 1 2 4 8. The source
// feeds the left edge of row src, the sink takes the right edge of row snk.
export const RT = { rows: 5, cols: 7, slack: 2, tierSlack: { easy: 5, normal: 2, hard: 1 }, path: [13, 21], best: [9, 14] };
const RT_BASE = { I: 0b0101, L: 0b0011, T: 0b0111, '': 0 };
const RDR = [-1, 0, 1, 0], RDC = [0, 1, 0, -1], opp = (d) => (d + 2) % 4, bit = (d) => 1 << d;
const rot = (m, r) => ((m << r) | (m >> (4 - r))) & 15;
export const rtMask = (t) => rot(RT_BASE[t.t], t.r);
// The fewest quarter turns (either way round) that open every side in need.
export function rtCost(t, need) {
  let best = Infinity;
  for (let k = 0; k < 4; k++) if ((rot(RT_BASE[t.t], (t.r + k) % 4) & need) === need) best = Math.min(best, k, 4 - k);
  return best;
}
const rtStep = (i, d) => { const r = Math.floor(i / RT.cols) + RDR[d], c = (i % RT.cols) + RDC[d]; return r < 0 || r >= RT.rows || c < 0 || c >= RT.cols ? -1 : r * RT.cols + c; };
// Every lit tile (joined to the source), and whether the sink is lit.
export function routeLit(st) {
  const on = new Set(), q = [], s0 = st.src * RT.cols, end = st.snk * RT.cols + RT.cols - 1;
  if (rtMask(st.tiles[s0]) & bit(3)) { on.add(s0); q.push(s0); }
  while (q.length) {
    const i = q.shift(), m = rtMask(st.tiles[i]);
    for (let d = 0; d < 4; d++) {
      const j = m & bit(d) ? rtStep(i, d) : -1;
      if (j >= 0 && !on.has(j) && rtMask(st.tiles[j]) & bit(opp(d))) { on.add(j); q.push(j); }
    }
  }
  return { on, won: on.has(end) && !!(rtMask(st.tiles[end]) & bit(1)) };
}
// The fewest turns that join the source to the sink, and one route that does it ([tile, sides it needs] a step): a DFS
// over simple routes, pruned by a lower bound from (tile, entry side) that ignores a route crossing itself.
export function routeSolve(st) {
  const n = RT.rows * RT.cols, end = st.snk * RT.cols + RT.cols - 1, LB = Array.from({ length: n }, () => [Infinity, Infinity, Infinity, Infinity]);
  for (let moved = true, pass = 0; moved && pass < 200; pass++) {
    moved = false;
    for (let i = 0; i < n; i++) for (let e = 0; e < 4; e++) {
      let best = i === end ? rtCost(st.tiles[i], bit(e) | bit(1)) : Infinity;
      for (let x = 0; x < 4; x++) {
        const j = x === e ? -1 : rtStep(i, x), k = j < 0 ? Infinity : rtCost(st.tiles[i], bit(e) | bit(x));
        if (k < Infinity) best = Math.min(best, k + LB[j][opp(x)]);
      }
      if (best < LB[i][e]) { LB[i][e] = best; moved = true; }
    }
  }
  let bestCost = Infinity, bestRoute = [];
  const seen = new Set(), route = [];
  const dfs = (i, e, cost) => {
    if (cost + LB[i][e] >= bestCost) return;
    seen.add(i);
    if (i === end) { const k = rtCost(st.tiles[i], bit(e) | bit(1)); if (cost + k < bestCost) { bestCost = cost + k; bestRoute = [...route, [i, bit(e) | bit(1)]]; } }
    for (let x = 0; x < 4; x++) {
      const j = x === e ? -1 : rtStep(i, x);
      if (j < 0 || seen.has(j)) continue;
      const k = rtCost(st.tiles[i], bit(e) | bit(x));
      if (k === Infinity) continue;
      route.push([i, bit(e) | bit(x)]); dfs(j, opp(x), cost + k); route.pop();
    }
    seen.delete(i);
  };
  dfs(st.src * RT.cols, 3, 0);
  return { best: bestCost, route: bestRoute };
}
// A winding route (a self-avoiding walk of 13–21 tiles, a fifth of it tees) under random tiles, every tile turned at
// random; kept when the fewest turns is 9 to 14. Turns: the fewest + 2.
export function newRouting(seed, { tier = 'normal' } = {}) {
  const { rows, cols } = RT;
  for (let a = 0; ; a++) {
    const r = seeded(mix(seed, 1301 + a)), src = Math.floor(r() * rows), snk = Math.floor(r() * rows), end = snk * cols + cols - 1;
    const path = [src * cols], used = new Set(path);
    let ok = false;
    for (let step = 0; step < 60; step++) {
      const i = path[path.length - 1];
      if (i === end && path.length >= RT.path[0]) { ok = true; break; }
      const dirs = [0, 1, 2, 3];
      for (let k = 3; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [dirs[k], dirs[j]] = [dirs[j], dirs[k]]; }
      const opts = dirs.map((d) => [d, rtStep(i, d)]).filter(([, j]) => j >= 0 && !used.has(j));
      if (!opts.length) break;
      const [, j] = opts.find(([d]) => d !== 1 || r() < 0.45) || opts[0];
      path.push(j); used.add(j);
    }
    if (!ok || path.length > RT.path[1]) continue;
    const tiles = Array.from({ length: rows * cols }, () => ({ t: ['L', 'L', 'L', 'I', 'I', 'T', 'T', ''][Math.floor(r() * 8)], r: 0 }));
    const side = (x, y) => RDR.findIndex((dr, d) => Math.floor(y / cols) - Math.floor(x / cols) === dr && (y % cols) - (x % cols) === RDC[d]);
    path.forEach((i, k) => {
      const e = k === 0 ? 3 : opp(side(path[k - 1], i)), x = k === path.length - 1 ? 1 : side(i, path[k + 1]);
      tiles[i] = { t: opp(e) === x ? 'I' : 'L', r: 0 };
      if (r() < 0.2) tiles[i].t = 'T';
    });
    for (const t of tiles) t.r = Math.floor(r() * 4);
    const st = { kind: 'routing', seed, src, snk, tiles, turns: 0, done: null, last: null };
    if (routeLit(st).won) continue;
    const { best, route } = routeSolve(st);
    if (best < RT.best[0] || best > RT.best[1]) continue;
    return { ...st, tier: tierOf(tier), best, budget: best + RT.tierSlack[tierOf(tier)], solution: route };
  }
}
function routeTurn(st, i, dir) {
  if (st.done || !st.tiles[i]?.t) return null;
  st.tiles[i].r = (st.tiles[i].r + (dir > 0 ? 1 : 3)) % 4;
  st.turns++;
  if (routeLit(st).won) st.done = 'won';
  else if (st.turns >= st.budget) st.done = 'lost';
  st.last = { at: i, dir };
  return st.last;
}

// ---------- cryptogram ----------
// wick's notes in one substitution key, the player's (s.cipher: its seed and the plain letters solved, made on first
// use), so a solved letter stays solved on every later note, won or lost. Once no note has three letters left to
// solve, wick changes the key.
export const CG = { strikes: 3, fresh: 3, tierStrikes: { easy: 5, normal: 3, hard: 2 } };
export const NOTES = [
  'dont trust the quiet ones. the loud ones tell you what they want.',
  'there is a box off the map. old builds still run on it. tune the scanner to 81.3 after dark and wait for the numbers.',
  'the runner you met on four keeps a log. read it before you go back down. they never wipe it.',
  'quiet week. the market on two pays double for coolant. dont ask me why. sell before friday.',
  'halcyon reads your mail. so do i. only one of us minds.',
  'every vault has a guard who wants to go home. find the guard first.',
  'if the tracker wakes, walk. never run. it counts your steps, not your speed.',
  'burn this. or dont. nobody but you has the key.',
];
export const ALPHA = 'abcdefghijklmnopqrstuvwxyz';
const lettersOf = (text) => [...new Set(text.replace(/[^a-z]/g, ''))];
// The player's key, made on first use (the save keys on the field).
export function cipherOf(s) {
  if (!s.cipher || !Array.isArray(s.cipher.solved)) s.cipher = { seed: Math.floor(Math.random() * 2 ** 31) || 1, solved: [] };
  return s.cipher;
}
// A key from its seed: plain letter → cipher letter (capital), none to itself.
export function wickKey(seed) {
  const r = seeded(mix(seed, 3307));
  for (;;) {
    const sh = [...ALPHA];
    for (let k = sh.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [sh[k], sh[j]] = [sh[j], sh[k]]; }
    if (sh.every((c, i) => c !== ALPHA[i])) return Object.fromEntries([...ALPHA].map((c, i) => [c, sh[i].toUpperCase()]));
  }
}
// A note with three or more letters still to solve, from the seed (none left: a new key, and it changes cipher).
export function newCryptogram(seed, cipher = { seed: 1, solved: [] }, tier = 'normal') {
  const open = (t) => lettersOf(t).filter((c) => !cipher.solved.includes(c)).length >= CG.fresh;
  if (!NOTES.some(open)) { cipher.seed = (mix(cipher.seed, 17) % 2 ** 31) || 1; cipher.solved = []; }
  const notes = NOTES.map((t, i) => i).filter((i) => open(NOTES[i])), note = notes[Math.floor(seeded(mix(seed, 3301))() * notes.length)];
  return { kind: 'cryptogram', seed, note, text: NOTES[note], kseed: cipher.seed, key: wickKey(cipher.seed), carried: lettersOf(NOTES[note]).filter((c) => cipher.solved.includes(c)).sort(), solved: [], tier: tierOf(tier), strikes: CG.tierStrikes[tierOf(tier)], misses: 0, wrong: [], done: null, last: null };
}
export const cgPlain = (st, C) => Object.keys(st.key).find((p) => st.key[p] === C);
export const cgKnown = (st, p) => st.carried.includes(p) || st.solved.includes(p);
export const cgOpen = (st) => lettersOf(st.text).filter((p) => !cgKnown(st, p));
// A guess: cipher letter C stands for plain p. Right fills it everywhere; wrong costs a strike.
function cgGuess(st, C, p) {
  const truth = cgPlain(st, C);
  if (st.done || !truth || !ALPHA.includes(p) || !st.text.includes(truth) || cgKnown(st, truth) || st.wrong.includes(`${C}${p}`)) return null;
  if (truth === p) {
    st.solved.push(p);
    st.last = { C, p, ok: true };
    if (!cgOpen(st).length) st.done = 'won';
    return st.last;
  }
  st.misses++;
  st.wrong.push(`${C}${p}`);
  st.last = { C, p, ok: false };
  if (st.misses >= st.strikes) st.done = 'lost';
  return st.last;
}

// ---------- the terminal: Narrow it ----------
// Sessions as tags; the intruder's hidden. Every board can be named for sure: some greps pin one session whatever the
// answers (nGreps), within the board's greps. The culprit stays on the board; the page never shows it.
export const NI = { attrs: { user: ['root', 'admin', 'guest'], from: ['LAN', 'VPN', 'WAN'], svc: ['ssh', 'ftp', 'web'], shift: ['night', 'day'] }, n: 8, greps: 3, deepN: 12, deepGreps: 4 };
export const NI_TAGS = Object.entries(NI.attrs).flatMap(([k, vs]) => vs.map((v) => ({ k, v })));
const niHas = (c, t) => c[t.k] === t.v;
const niTag = (v) => NI_TAGS.findIndex((t) => t.v.toLowerCase() === String(v).toLowerCase());
// The fewest greps that pin one session of `live` whatever the answers (Infinity past cap).
export function nGreps(cards, live, used = [], cap = 4) {
  if (live.length <= 1) return 0;
  if (cap <= 0) return Infinity;
  let best = Infinity;
  for (let t = 0; t < NI_TAGS.length && best > 1; t++) {
    if (used.includes(t)) continue;
    const y = live.filter((i) => niHas(cards[i], NI_TAGS[t])), n = live.filter((i) => !niHas(cards[i], NI_TAGS[t]));
    if (!y.length || !n.length || Math.max(y.length, n.length) > 2 ** (cap - 1)) continue;
    best = Math.min(best, 1 + Math.max(nGreps(cards, y, [...used, t], cap - 1), nGreps(cards, n, [...used, t], cap - 1)));
  }
  return best;
}
export function newTerminal(seed, { floor = 2, tier = 'normal' } = {}) {
  const deep = floor >= PUZZLES.terminal.deep || tier === 'hard', n = deep ? NI.deepN : NI.n, greps = (deep ? NI.deepGreps : NI.greps) + (tier === 'normal' ? 0 : 1);
  for (let a = 0; ; a++) {
    const r = seeded(mix(seed, 2203 + a)), cards = [], seen = new Set();
    while (cards.length < n) {
      const c = Object.fromEntries(Object.entries(NI.attrs).map(([k, vs]) => [k, vs[Math.floor(r() * vs.length)]])), key = Object.values(c).join('|');
      if (!seen.has(key)) { seen.add(key); cards.push({ ...c, tty: `pts/${cards.length}` }); }
    }
    const all = cards.map((_, i) => i);
    if (a < 199 && nGreps(cards, all, [], greps) > greps) continue;
    return { kind: 'terminal', seed, tier: tierOf(tier), variant: deep ? 'twin' : 'one', cards, culprit: Math.floor(r() * n), greps, used: [], log: [], live: all, named: null, done: null, last: null };
  }
}
function terminalGrep(st, v) {
  const t = niTag(v);
  if (t < 0 || st.used.includes(t) || st.used.length >= st.greps) return null;
  const hit = niHas(st.cards[st.culprit], NI_TAGS[t]);
  const out = st.live.filter((i) => niHas(st.cards[i], NI_TAGS[t]) !== hit);
  st.used.push(t); st.live = st.live.filter((i) => !out.includes(i));
  const tag = NI_TAGS[t].v;
  st.log.push({ tag, hit, left: st.live.length });
  st.last = { grep: tag, hit, left: st.live.length, out };
  return st.last;
}
function terminalName(st, tty) {
  const i = st.cards.findIndex((c) => c.tty === tty);
  if (i < 0) return null;
  st.named = i; st.done = i === st.culprit ? 'won' : 'lost';
  st.last = { name: tty, ok: st.done === 'won' };
  return st.last;
}
// The bot: the grep whose worst answer leaves the fewest greps needed, then the last session standing.
function terminalBest(st) {
  if (st.live.length > 1 && st.used.length < st.greps) {
    let best = Infinity, pick = -1;
    const left = st.greps - st.used.length - 1;
    for (let t = 0; t < NI_TAGS.length; t++) {
      if (st.used.includes(t)) continue;
      const y = st.live.filter((i) => niHas(st.cards[i], NI_TAGS[t])), n = st.live.filter((i) => !niHas(st.cards[i], NI_TAGS[t]));
      if (!y.length || !n.length) continue;
      const w = Math.max(nGreps(st.cards, y, [...st.used, t], left), nGreps(st.cards, n, [...st.used, t], left)) * 100 + Math.max(y.length, n.length);
      if (w < best) { best = w; pick = t; }
    }
    if (pick >= 0) return `grep ${NI_TAGS[pick].v}`;
  }
  return `name ${st.cards[st.live[0]].tty}`;
}

// ---------- the dexterity boards ----------
// Played in real time on the page (puzzle-view.mjs dexGame); the board holds the tier's numbers and how it ended.
//   trace     v: start speed, max, acc (px/s and px/s²), up/down: the lock gained on it and lost off it a second, r: the reach
//   juggle    time: seconds to last, max: processes, rate: drain a second [base, spread], win: the window [size, spread],
//             speedup: each restart's drain, gap: seconds between new processes [first three, after]
//   ricochet  shots, shields (how many slide across), sp: their speed, node: the target's, need: hits
export const DEX = {
  trace: { easy: { v: 50, max: 150, acc: 5, up: 0.12, down: 0.07, r: 24 }, normal: { v: 62, max: 195, acc: 7, up: 0.095, down: 0.1, r: 19 }, hard: { v: 76, max: 240, acc: 9, up: 0.085, down: 0.12, r: 15 } },
  juggle: { easy: { time: 28, max: 4, rate: [0.045, 0.045], win: [0.32, 0.08], speedup: 1.025, gap: [3.8, 8.5] }, normal: { time: 32, max: 5, rate: [0.055, 0.055], win: [0.27, 0.08], speedup: 1.03, gap: [3.4, 7.5] }, hard: { time: 35, max: 5, rate: [0.07, 0.07], win: [0.23, 0.08], speedup: 1.04, gap: [3, 6.5] } },
  ricochet: { easy: { shots: 9, shields: 1, sp: 0.6, node: 0.3, need: 3 }, normal: { shots: 7, shields: 2, sp: 0.85, node: 0.45, need: 3 }, hard: { shots: 6, shields: 2, sp: 1.1, node: 0.7, need: 3 } },
};
export const isDex = (kind) => DEX_KINDS.includes(kind);
export const newDex = (kind, seed, { tier = 'normal' } = {}) => ({ kind, seed, tier: tierOf(tier), p: DEX[kind][tierOf(tier)], started: false, score: 0, done: null, last: null });
function dexMove(st, verb, arg) {
  if (verb === 'start') { if (st.started) return null; st.started = true; st.last = { start: true }; return st.last; }
  if (verb === 'end' && st.started && (arg === 'won' || arg === 'lost')) { st.done = arg; st.last = { end: arg, score: st.score }; return st.last; }
  return null;
}

// ---------- one entry point ----------
// A new board for a room: its kind, its seed (the server's, the room's and how many times it has refilled), its floor.
// A cryptogram takes the player's key (cipherOf) and may change it (a new key once every note reads).
export function newPuzzle(kind, seed, { floor = 1, cipher, tier = 'normal' } = {}) {
  if (kind === 'quarantine') return newQuarantine(seed, { floor, tier });
  if (kind === 'sweep') return newSweep(seed, { floor, tier });
  if (kind === 'routing') return newRouting(seed, { tier });
  if (kind === 'cryptogram') return newCryptogram(seed, cipher, tier);
  if (kind === 'terminal') return newTerminal(seed, { floor, tier });
  if (isDex(kind)) return newDex(kind, seed, { tier });
  return null;
}
// A move on a board, in words (the card's verbs and the terminal's): quarantine "wall 23"; sweep "ping 12", "dig 30";
// routing "turn 12", "back 12" (anticlockwise); a dexterity board "start", "end won 3"; cryptogram "guess q e" (Q stands for e); terminal "grep root", "name pts/3". Returns what happened, or
// null when the move doesn't go (the board stays as it was).
export function puzzleMove(st, text) {
  const [verb, arg] = String(text || '').trim().toLowerCase().split(/\s+/), i = Number(arg);
  if (!st || st.done) return null;
  if (st.kind === 'quarantine') return verb === 'wall' && Number.isInteger(i) ? qWall(st, i) : null;
  if (st.kind === 'sweep') return (verb === 'ping' || verb === 'dig') && Number.isInteger(i) ? sweepAct(st, verb, i) : null;
  if (st.kind === 'routing') return (verb === 'turn' || verb === 'back') && Number.isInteger(i) ? routeTurn(st, i, verb === 'turn' ? 1 : -1) : null;
  const third = String(text || '').trim().toLowerCase().split(/\s+/)[2];
  if (st.kind === 'cryptogram') return verb === 'guess' && arg?.length === 1 && third?.length === 1 ? cgGuess(st, arg.toUpperCase(), third) : null;
  if (st.kind === 'terminal') return verb === 'grep' && arg ? terminalGrep(st, arg) : verb === 'name' && arg ? terminalName(st, arg) : null;
  if (isDex(st.kind)) { if (verb === 'end' && Number.isFinite(Number(third))) st.score = Number(third); return dexMove(st, verb, arg); }
  return null;
}
// The move the bot makes next (its solver's or its heuristic's), as puzzleMove takes it.
export function botMove(st) {
  if (!st || st.done) return null;
  if (st.kind === 'quarantine') { const i = qBest(st); return i >= 0 ? `wall ${i}` : null; }
  if (st.kind === 'sweep') { const m = sweepBest(st); return `${m.mode} ${m.at}`; }
  if (isDex(st.kind)) return st.started ? 'end won' : 'start'; // the bot plays them clean
  if (st.kind === 'terminal') return terminalBest(st);
  if (st.kind === 'routing') {
    const step = routeSolve(st).route.find(([i, need]) => (rtMask(st.tiles[i]) & need) !== need);
    if (!step) return null;
    const [i, need] = step, t = st.tiles[i];
    return `${rtCost({ ...t, r: (t.r + 1) % 4 }, need) < rtCost(t, need) ? 'turn' : 'back'} ${i}`;
  }
  if (st.kind === 'cryptogram') { const p = cgOpen(st)[0]; return p ? `guess ${st.key[p].toLowerCase()} ${p}` : null; }
  return null;
}
// How the board went: its score as the room pays it. quarantine: the value saved of the total; sweep: the caches found
// and the budget left; a dexterity board: what the page reported (hits, the lock).
export function puzzleScore(st) {
  if (st.kind === 'quarantine') return { saved: qValue(st), total: st.total, walls: st.walls };
  if (st.kind === 'sweep') return { found: st.found.length, caches: st.caches.length, left: sweepLeft(st) };
  if (st.kind === 'routing') return { turns: st.turns, best: st.best, left: st.budget - st.turns };
  if (st.kind === 'cryptogram') return { solved: st.solved.length, misses: st.misses, note: st.note };
  if (st.kind === 'terminal') return { greps: st.used.length, of: st.greps, named: st.named, culprit: st.culprit };
  if (isDex(st.kind)) return { score: st.score };
  return {};
}

// ---------- words (the terminal) ----------
// A board's size, and a cell by its address as the board labels it (columns A…, rows 1…: c4), or by its number.
export const dimsOf = (st) => (st.kind === 'quarantine' ? [Q.rows, Q.cols] : st.kind === 'sweep' ? [P.rows, P.cols] : st.kind === 'routing' ? [RT.rows, RT.cols] : [0, 0]);
const colName = (c) => String.fromCharCode(65 + c);
export const cellName = (st, i) => { const [, cols] = dimsOf(st); return `${colName(i % cols)}${Math.floor(i / cols) + 1}`; };
export function cellOf(st, text) {
  const [rows, cols] = dimsOf(st), t = String(text || '').trim().toLowerCase(), m = t.match(/^([a-z])(\d+)$/);
  if (m) { const c = m[1].charCodeAt(0) - 97, r = Number(m[2]) - 1; return c >= 0 && c < cols && r >= 0 && r < rows ? r * cols + c : null; }
  return /^\d+$/.test(t) && Number(t) < rows * cols ? Number(t) : null;
}
// Whether you've made a move on it yet.
const STARTED = { quarantine: (st) => st.walls > 0, sweep: (st) => st.pings.length + st.digs.length > 0, routing: (st) => st.turns > 0, trace: (st) => st.started, juggle: (st) => st.started, ricochet: (st) => st.started, cryptogram: (st) => st.solved.length + st.misses > 0, terminal: (st) => st.used.length > 0 };
export const puzzleStarted = (st) => !!st && !!STARTED[st.kind]?.(st);
// The board as text: a header of columns and a row a line.
const PIPE = { 0: ' ', 1: '╵', 2: '╶', 4: '╷', 8: '╴', 5: '│', 10: '─', 3: '└', 6: '┌', 12: '┐', 9: '┘', 7: '├', 14: '┬', 13: '┤', 11: '┴', 15: '┼' };
export function boardLines(st) {
  if (isDex(st.kind)) return [`${PUZZLES[st.kind].title}: ${TIERS[st.tier].name}. It plays on the board, in real time.`];
  if (st.kind === 'cryptogram') return [st.text.replace(/[a-z]/g, (c) => st.key[c]), st.text.replace(/[a-z]/g, (c) => (cgKnown(st, c) ? c : '_')), `Strikes ${st.misses}/${st.strikes} · guess q e: Q stands for e`];
  if (st.kind === 'terminal') return [...st.cards.map((c, i) => `${c.tty.padEnd(7)}${[c.user, c.from, c.svc, c.shift].join(' ')}${st.live.includes(i) ? '' : ' (out)'}`), `Greps left ${st.greps - st.used.length} · grep root · name pts/3`];
  const [rows, cols] = dimsOf(st), out = ['    ' + Array.from({ length: cols }, (_, c) => colName(c)).join(' ')];
  const next = st.kind === 'quarantine' && !st.done ? new Set(qTargets(st).map((t) => t.to)) : new Set();
  for (let r = 0; r < rows; r++) {
    const cells = [];
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (st.kind === 'quarantine') cells.push(next.has(i) ? '!' : st.cells[i] === Q.INF ? 'X' : st.cells[i] === Q.WALL ? '#' : st.cells[i] === Q.DEAD ? ' ' : st.data.includes(i) ? '*' : '.');
      else if (st.kind === 'routing') cells.push(PIPE[rtMask(st.tiles[i])] ?? '?');
      else if (st.kind === 'sweep') { const p = st.pings.find((x) => x.at === i); cells.push(st.found.includes(i) ? '$' : st.digs.includes(i) ? 'x' : p ? String(Math.min(9, p.read)) : i in st.noise ? '~' : '.'); }
    }
    out.push(`${st.kind === 'routing' && r === st.src ? '>' : ' '}${String(r + 1).padStart(2)} ${cells.join(st.kind === 'routing' ? '' : ' ')}${st.kind === 'routing' && r === st.snk ? ' >' : ''}`);
  }
  if (st.kind === 'quarantine') out.push(`Safe ${qValue(st)}/${st.total} · firewalls ${st.walls} · X the worm, ! where it goes after the turn's firewalls, * a data node (3)`);
  if (st.kind === 'routing') { out[0] = '    ' + Array.from({ length: cols }, (_, c) => colName(c)).join(''); out.push(`Turns left ${st.budget - st.turns} · fewest ${st.best} · turn c3, back c3`); }
  if (st.kind === 'sweep') out.push(`Budget ${sweepLeft(st)}/${st.budget}${Object.keys(st.noise).length ? ' · ~ a noisy cell reads one off' : ''}${st.caches.length > 1 ? ' · two caches' : ''}`);
  return out;
}
// One move in words.
export function moveLine(st, did) {
  const at = (i) => cellName(st, i);
  if (st.kind === 'quarantine') return `Firewall on ${at(did.wall)}.${did.spread.length ? ` The worm copies into ${did.spread.map((x) => at(x.to)).join(', ')}.` : ''}${st.done ? ' It can\'t spread.' : ''}`;
  if (st.kind === 'routing') return `${at(did.at)} turns ${did.dir > 0 ? 'clockwise' : 'back'}.${st.done === 'won' ? ' The sink lights.' : ''}`;
  if (st.kind === 'cryptogram') return did.ok ? `${did.C} is ${did.p}.` : `${did.C} isn't ${did.p}.`;
  if (st.kind === 'terminal') return did.grep ? `grep ${did.grep}: ${did.hit ? 'match' : 'no match'}. ${did.left} left.` : did.ok ? `${did.name}: it was them.` : `${did.name}: wrong session. It was ${st.cards[st.culprit].tty}.`;
  if (st.kind === 'sweep') return did.mode === 'ping' ? `Ping ${at(did.at)}: ${did.read} ${did.read === 1 ? 'step' : 'steps'}.` : `Dig ${at(did.at)}: ${did.hit ? 'a cache.' : 'nothing.'}`;
  if (isDex(st.kind)) return did.start ? `${PUZZLES[st.kind].title}: go.` : did.end === 'won' ? `${PUZZLES[st.kind].title}: done.` : `${PUZZLES[st.kind].title}: lost.`;
  return '';
}
