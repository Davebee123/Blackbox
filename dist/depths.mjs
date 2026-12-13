// Depths (docs/depths.md): a traced server grows down. Each reboot opens one more depth under it, a small map of its
// own, harder and better paid the deeper it goes. A depth's rooms live in the server's own graph, each tagged with its
// depth (room.deep), so the save, the fog and the reboot need nothing new: the map draws one depth at a time
// (floorplan-view.mjs), addresses count per depth (address.mjs), and no deep room counts for Rooms n/N or Mapped
// (they're optional). The way down (kind 'down') sits beside the Core on the server and at the far end of each depth;
// the way back (kind 'up') is where a depth starts. Walking into either takes you through (floorplan.mjs arrive).
import { seeded } from './gear.mjs';

export const DEPTH = {
  max: 3, // depths under a server
  rooms: [5, 6], // a depth's rooms, the way up and down aside
  elites: [0, 1, 1, 2], // elites on each depth
  windfall: 0.25, // a depth holds a Windfall this often
  // Each fight room rolls one rule from its depth's pool.
  pool: { 1: ['hot', 'paired', 'b2b'], 2: ['hot', 'paired', 'b2b', 'overvolt', 'forked'], 3: ['hot', 'paired', 'b2b', 'overvolt', 'forked', 'fast'] },
  overvolt: [1, 1.5, 1.5, 2], // Overvolted: its hardest hitter's hits, by depth
  fastMs: 3000, // Fast clock: seconds per cycle
  xp: 1.5, rolls: 1, // a deep kill: XP, and loot rolls on top
  odds: 0.25, // blue and yellow odds, a depth (on gear.mjs LOOT.depthBonus's scale)
  wind: { credits: 5, items: ['custom', 'tuned', 'tuned'] }, // a Windfall: caches' credits, and its items' rarities
};

// The rules, as the map's plate, the card's tag and its line (tooltip grammar, docs/style-guide.md §2).
export const DEEP_RULES = {
  hot: { name: 'Hot', plate: 'HOT', line: 'Brings one part more, a copy of one of its own.' },
  paired: { name: 'Paired', plate: 'PAIRED', line: 'Two of its parts are twins. Break one and the other reboots it 3 cycles later, unless both are down.' },
  b2b: { name: 'Back to back', plate: '2×', line: 'Two viruses hold it, one after the other. Each pays its kill.' },
  overvolt: { name: 'Overvolted', plate: 'OVERVOLT', line: 'Its hardest hitter deals {n}% more damage.' },
  forked: { name: 'Forked', plate: 'FORKED', line: 'Three copies of one of its parts stand in place of its parts.' },
  fast: { name: 'Fast clock', plate: 'FAST', line: 'Each cycle lasts {n} seconds.' },
};
export const ruleLine = (rule, deep) => (DEEP_RULES[rule]?.line || '').replace('{n}', rule === 'fast' ? DEPTH.fastMs / 1000 : Math.round((DEPTH.overvolt[deep] - 1) * 100));

export const depthOf = (room) => room?.deep || 0;
export const depthsOf = (g) => Math.max(0, ...Object.values(g.rooms).map(depthOf));
// The way between two depths: the room on the other side of a way down or a way up, or null.
export function across(g, room) {
  if (room?.kind !== 'down' && room?.kind !== 'up') return null;
  const d = depthOf(room), want = room.kind === 'down' ? d + 1 : d - 1;
  for (const [a, b] of g.links) { const x = a === room.id ? b : b === room.id ? a : null; if (x && depthOf(g.rooms[x]) === want) return g.rooms[x]; }
  return null;
}

const nextId = (g) => `r${Math.max(...Object.keys(g.rooms).map((k) => Number(k.slice(1)) || 0)) + 1}`;
const free = (g, d, x, y) => !Object.values(g.rooms).some((r) => depthOf(r) === d && r.x === x && r.y === y);

// The way down beside the Core (the first depth's door), on a free cell right of it, above or below.
function doorBeside(g, by, d, label) {
  const c = g.rooms[by];
  const at = [[c.x + 1, c.y], [c.x, c.y + 1], [c.x, c.y - 1], [c.x + 1, c.y + 1], [c.x + 1, c.y - 1]].find(([x, y]) => free(g, d, x, y));
  if (!at) return null;
  const id = nextId(g);
  g.rooms[id] = { id, kind: 'down', x: at[0], y: at[1], deep: d, optional: true, seed: 0, label };
  g.links.push([by, id]);
  return g.rooms[id];
}

// Open depth n (1 to DEPTH.max) under a server's graph: its rooms, the way down to it, and its own way down, dim until
// the next reboot. The same graph and seed always open the same depth. `nameRooms` names them (floorplan.mjs).
export function openDepth(g, n, seed, nameRooms) {
  if (n < 1 || n > DEPTH.max || depthsOf(g) >= n) return null;
  const r = seeded(((seed >>> 0) ^ Math.imul(n, 0x9e3779b1)) >>> 0 || 1), pick = (xs) => xs[Math.floor(r() * xs.length)];
  const fights = Object.values(g.rooms).filter((x) => ['process', 'elite'].includes(x.kind) && x.family && !x.deep);
  // The way down: beside the Core on the server, else the door the depth above already has.
  const door = n === 1 ? doorBeside(g, g.core, 0, 'Depth 1') : Object.values(g.rooms).find((x) => x.kind === 'down' && depthOf(x) === n - 1);
  if (!door) return null;
  const add = (x, y, room) => { const id = nextId(g); g.rooms[id] = { id, x, y, deep: n, optional: true, seed: Math.floor(r() * 2 ** 31), ...room }; return g.rooms[id]; };
  const up = add(0, 0, { kind: 'up', label: n === 1 ? 'Up' : `Up to depth ${n - 1}` });
  g.links.push([door.id, up.id]);
  // A spine of three, the rest off it above and below.
  const N = DEPTH.rooms[0] + Math.floor(r() * (DEPTH.rooms[1] - DEPTH.rooms[0] + 1)), cells = [];
  let prev = up;
  for (let x = 1; x <= 3; x++) { const c = add(x, 0, {}); g.links.push([prev.id, c.id]); cells.push(c); prev = c; }
  const spots = [];
  for (let x = 1; x <= 3; x++) for (const y of [-1, 1]) spots.push([x, y]);
  while (cells.length < N && spots.length) {
    const [x, y] = spots.splice(Math.floor(r() * spots.length), 1)[0];
    const c = add(x, y, {});
    g.links.push([cells[x - 1].id, c.id]);
    cells.push(c);
  }
  // What each is: a Windfall now and then (off the spine), its elites, the rest processes; each fight its rule.
  const wind = r() < DEPTH.windfall ? cells[cells.length - 1] : null;
  const order = cells.filter((c) => c !== wind).sort(() => r() - 0.5);
  order.forEach((c, i) => {
    const like = fights.length ? pick(fights) : null;
    Object.assign(c, { kind: i < DEPTH.elites[n] ? 'elite' : 'process', rule: pick(DEPTH.pool[n]), ...(like ? { family: like.family, author: like.author, third: like.third || null } : {}) });
  });
  if (wind) Object.assign(wind, { kind: 'cache', windfall: true, label: 'Windfall', baitSeed: 0 });
  // Its own way down, to the next depth, dim until the next reboot opens it.
  if (n < DEPTH.max) { const d = add(4, 0, { kind: 'down', label: `Depth ${n + 1}`, seed: 0 }); g.links.push([cells[2].id, d.id]); }
  if (nameRooms) nameRooms(g);
  return up;
}

// ---------- in a fight (floorplan.mjs fight) ----------
const attackers = (v) => v.parts.filter((p) => p.attack && p.kind !== 'fragment' && !p.boss && !p.dormant);
const copy = (p, id, name) => ({ ...JSON.parse(JSON.stringify(p)), id, name });
// A deep room's rule on its virus, after it's sized: the virus changed in place; Fast clock on the encounter.
export function applyDeepRule(e, room, rand) {
  const v = e.virus, rule = room.rule, xs = attackers(v);
  e.deep = depthOf(room);
  e.deepRule = rule;
  if (rule === 'fast') e.cycleMs = DEPTH.fastMs;
  if (!xs.length) return;
  if (rule === 'hot') {
    const p = xs[Math.floor(rand() * xs.length)], c = copy(p, `${p.id}-hot`, `${p.name} II`);
    c.hot = true;
    if (c.attack) c.attack.due += 1;
    v.parts.push(c);
  }
  const two = v.parts.filter((p) => p.kind !== 'fragment' && !p.boss && !p.dormant && p.attack); // any two of its parts, the hardest hitters first
  if (rule === 'paired' && two.length < 2 && v.parts.length >= 2) two.push(...v.parts.filter((p) => !two.includes(p) && !p.boss).slice(0, 2 - two.length));
  if (rule === 'paired' && two.length >= 2) {
    const [a, b] = [...two].sort((p, q) => (q.attack?.amount || 0) - (p.attack?.amount || 0));
    a.twin = b.id;
    a.rebootMax = b.rebootMax = 1;
  }
  if (rule === 'overvolt') {
    const p = [...xs].sort((a, b) => (b.attack.amount || 0) - (a.attack.amount || 0))[0], m = DEPTH.overvolt[e.deep] || 1.5;
    if (p.attack.amount) p.attack.amount = Math.round(p.attack.amount * m);
    if (p.attack.hit) p.attack.hit = Math.round(p.attack.hit * m);
    p.overvolt = Math.round((m - 1) * 100);
  }
  if (rule === 'forked') {
    const p = xs[Math.floor(rand() * xs.length)], total = v.parts.reduce((n, x) => n + x.max, 0), each = Math.max(1, Math.round(total / 3));
    const three = [copy(p, p.id, p.name), copy(p, `${p.id}-2`, `${p.name} II`), copy(p, `${p.id}-3`, `${p.name} III`)];
    three.forEach((c, i) => { c.max = c.integrity = each; if (c.attack) c.attack.due += i; c.forked = true; });
    v.parts = three;
    if (v.weakPoint && !three.some((c) => c.id === v.weakPoint)) v.weakPoint = null;
  }
}
