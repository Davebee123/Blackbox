// Runners (docs/runners.md, R1): the people on your net. A stable cast per network, from its seed, each working a loop
// (hub, travel, work, travel back) worked out from the seed and logged-on time only: s.runners.ms counts the time the
// game is open (tickRunners, from invasion.mjs tickNetwork), so nothing moves while you're away. A job's outcome is
// rolled from the runner's level against the server's, never fought. A crash pulls the runner out; they're back at
// their hub next cycle. Runners never touch your servers, and nothing they do moves a faction.
//
// Saved: s.runners = { ms (logged-on time), known: { handle: { by, at, standing, met, helped, sig, sigAt, paid } } } (made
// on first use, keyed on the field; R2's fields are optional). Everything else (who they are, where they are, how far
// toward their trade) comes from the seed and ms.
//
// R2: meeting, standing and hiring. A runner working a server you're on is fighting in one of its rooms (meetingOf):
// walk in and Help, win, and their standing rises a tier. Standing 0–100 in four tiers. Anyone can be hired (hire): a fee
// the first time (smaller the better you know them), a cut of each run's credits, their bar from their presets. Hired, they're crew
// (crew.mjs, s.crewSim with runner: true); their Integrity carries over (sig, a share of their max, refilling on logged-on
// time), at 0 they disconnect and are hireable again once full.
//
// Jobs are picked at the hub (chooseJob): what each server near their level pays them on the market now, against the
// risk their temperament takes. A pick is kept on the save (s.runners.jobs), since prices move.
import { hackerLevel, hooks } from './combat.mjs';
import { ARCHETYPES, CONFIG, dealFloor, lastFloor } from './data.mjs';
import { codeOf } from './gear.mjs';
import { zoneRooms } from './zone.mjs';
import { marketRead } from './market.mjs'; // called at play, never at load (market.mjs reaches back here through events.mjs)
import { FACTIONS, FACTION_IDS, hubsOf } from './factions.mjs';
import { graphOf, locAt, floorsOf, exitOpen } from './floors.mjs';
import { isOpen, openUp } from './progression.mjs';
import { DEMO } from './demo.mjs';

export const RUNNERS = {
  cast: 8, // runners on a network at once (few enough that a floor's map stays quiet)
  stay: [2 * 3600000, 4 * 3600000], // how long a runner stays before moving on, in logged-on time (castOf)
  band: [-2, 2], // their levels, around yours: close, so a level bracket's runners fight about the same (their gear and talents are their level's too)
  cycleMs: [6 * 60000, 14 * 60000], // one loop: hub, out, work, back
  stages: [['hub', 0.15], ['out', 0.2], ['work', 0.45], ['back', 0.2]],
  odds: { base: 0.82, perLevel: 0.07, min: 0.25, max: 0.97 }, // a job's chance, by level against the server's
  temper: { Careful: 0.08, Steady: 0, Bold: -0.08 }, // and by temperament
  trade: [300, 900], // cycles to climb to the floor their trade is frozen on (50 to 150 hours logged on)
  star: 0.12, // a trait's chance of a ★
  pool: 6, // a job: one of the servers nearest their level (chooseJob)
  risk: { Careful: 3, Steady: 1, Bold: 0.3 }, // how hard the odds weigh on a pick, by temperament
  richer: 0.08, // a server a level above them pays 8% more code
  noise: 0.2, // and ±10% on each pick, so the cast spreads out
};
export const TEMPERS = ['Careful', 'Steady', 'Bold'];
export const TRAITS = {
  spotter: 'Spotter', swarm: 'Swarm', bulwark: 'Bulwark', decoy: 'Decoy', patch: 'Patch', repair: 'Repair', routefinder: 'Routefinder',
  mapper: 'Mapper', reader: 'Reader', archivist: 'Archivist', mentor: 'Mentor', coordinator: 'Coordinator', counterintel: 'Counter-intel',
  fixer: 'Fixer', haggler: 'Haggler', knownface: 'Known face', moonlighter: 'Moonlighter', gift: 'Gift', wildcard: 'Wildcard',
};
// The handles a cast is drawn from (the first twenty are presence.mjs's old pool). moth is the story's (lore.md):
// tallow holds its place, so no save's slots shift (combat.mjs's restore renames a held moth).
export const HANDLES = ['nyx', 'kilo', 'vanta', 'sable', 'wisp', 'quill', 'rook', 'byte', 'ash', 'lumen', 'cipher_', 'zer0', 'echo9', 'grim', 'static', 'wren', 'halt', 'fen', 'oxide', 'marrow',
  'tamsin', 'ojo', 'kettle', 'mire', 'brask', 'pell', 'juno_k', 'saltpan', 'dov', 'harrow', 'ninefold', 'cobalt', 'lark', 'ferro', 'sixgun', 'tilde', 'tallow', 'orin', 'vex', 'bodhi',
  'carrow', 'lint', 'nadir', 'pique', 'roan', 'sorrel', 'teff', 'umber', 'vell', 'yarrow', 'zinc', 'aster', 'brine', 'coil', 'dross', 'ember_', 'flint', 'gauze', 'hob', 'isk'];
// What each one is after: a payment frozen in the table.
const TRADES = ['a pension', "a florist's last week of takings", "a dead shop's payroll", "a mother's house sale", 'an insurance payout for a fire', 'back pay from a closed plant',
  'a deposit on a flat', 'a hospital refund', "a credit union's savings", 'a royalty payment', 'a ferry company\'s wages', 'a school fund'];
const KINDS = { relay: 'Relay', mailhub: 'Mailhub', mirror: 'Mirror', archive: 'Archive', lab: 'Lab', router: 'Router', honeypot: 'Honeypot', cold: 'Cold storage' };

// A number in [0, 1) from a string and a counter.
export function hash(text, n) {
  let h = 2166136261 ^ n;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const between = (x, [lo, hi]) => lo + Math.floor(x * (hi - lo + 1));

// ---------- the cast ----------
// RUNNERS.cast runners on a network at once, rotating on logged-on time: the network's seed deals the 60 handles into
// RUNNERS.cast queues, one a slot, and each slot's runner stays RUNNERS.stay (its own length, its own start) before the
// next in its queue takes over. A runner who moves on comes back once their queue comes round again, their standing
// kept (it's saved by handle). A hire stays on the net while they're with you. Who someone is (class, faction,
// traits, their loop) comes from the seed and their handle alone, so a runner is the same person each time they're on.
export const runnerSeed = (s) => (s.netSeed >>> 0) || 0;
const PEOPLE = new Map(), QUEUES = new Map();
// The traits in play (docs/runners.md Traits); the demo rolls only these.
export const LIVE_TRAITS = ['haggler', 'knownface'];
// A runner on this network, by handle: the same seed and handle, the same person.
function personOf(seed, h) {
  const key = `${seed}:${h}:${DEMO ? 1 : 0}`;
  if (PEOPLE.has(key)) return PEOPLE.get(key);
  const classes = Object.keys(ARCHETYPES), traitIds = DEMO ? LIVE_TRAITS : Object.keys(TRAITS);
  const r = (n) => hash(h, seed ^ (n * 2654435761));
  const cls = classes[Math.floor(r(1) * classes.length)], subs = Object.keys(ARCHETYPES[cls].subs);
  const n = 1 + Math.floor(r(6) ** 2 * 4); // one to four traits, most have one or two
  const traits = traitIds.map((t, i) => [r(20 + i), t]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, t], i) => ({ id: t, star: r(50 + i) < RUNNERS.star }));
  const p = {
    handle: h, cls, sub: subs[Math.floor(r(2) * subs.length)], off: between(r(3), RUNNERS.band), faction: FACTION_IDS[Math.floor(r(4) * FACTION_IDS.length)],
    temper: TEMPERS[Math.floor(r(5) * TEMPERS.length)], traits, cycle: between(r(7), RUNNERS.cycleMs), phase: Math.floor(r(8) * RUNNERS.cycleMs[1]),
    need: between(r(9), RUNNERS.trade), tradeAt: Math.floor(r(10) * RUNNERS.trade[1]),
  };
  PEOPLE.set(key, p);
  return p;
}
// The network's slots: each a queue of handles, how long each stays and where in its turn the slot starts.
function queuesOf(seed) {
  if (QUEUES.has(seed)) return QUEUES.get(seed);
  const order = HANDLES.map((h) => [hash(h, seed), h]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const q = Array.from({ length: RUNNERS.cast }, (_, i) => {
    const stay = between(hash(`slot${i}`, seed), RUNNERS.stay);
    return { handles: order.filter((_, j) => j % RUNNERS.cast === i), stay, at: Math.floor(hash(`slot${i}`, seed ^ 77) * stay) };
  });
  QUEUES.set(seed, q);
  return q;
}
// Who holds slot q at logged-on time t, and when their stay ends.
const turnAt = (q, t) => { const k = Math.floor((t + q.at) / q.stay); return { h: q.handles[k % q.handles.length], until: (k + 1) * q.stay - q.at }; };
// A network's runners at logged-on time t (now by default): one a slot, and your hires wherever their slot has got to.
// A save with no network seed has none.
export function castOf(s, t = clockOf(s)) {
  const seed = runnerSeed(s);
  if (!seed) return [];
  const on = queuesOf(seed).map((q) => turnAt(q, t).h);
  for (const x of s.crewSim || []) if (x.runner && HANDLES.includes(x.name) && !on.includes(x.name)) on.push(x.name);
  return on.map((h) => personOf(seed, h));
}
// When a runner on the net now moves on (logged-on time), or null for a hire (with you until you let them go).
export function leavesAt(s, h, t = clockOf(s)) {
  const seed = runnerSeed(s);
  if (!seed || hired(s, h)) return null;
  for (const q of queuesOf(seed)) { const x = turnAt(q, t); if (x.h === h) return x.until; }
  return null;
}
// A runner on the net now: { left, stay, back } in logged-on ms: when they move on, how long their slot's stay is, and
// when their turn comes round again (the runner card's Leaves row). null for a hire or one not on the net.
export function stayOf(s, h, t = clockOf(s)) {
  const seed = runnerSeed(s);
  if (!seed || hired(s, h)) return null;
  for (const q of queuesOf(seed)) {
    const j = q.handles.indexOf(h); if (j < 0) continue;
    const k = Math.floor((t + q.at) / q.stay), n = q.handles.length;
    if (k % n !== j) return null;
    return { left: (k + 1) * q.stay - q.at - t, stay: q.stay, back: (k + n) * q.stay - q.at - t };
  }
  return null;
}
export const runnerOf = (s, h) => castOf(s).find((x) => x.handle === h) || null;
// Anyone from the pool, on the net now or not (a rival, a feud's runner): the same person on this network's seed.
export const personFor = (s, h) => personOf(runnerSeed(s) || 1, h);
export const levelOf = (s, r) => Math.max(1, Math.min(50, hackerLevel(s) + r.off));

// ---------- rivals (R3, rivals.mjs) ----------
// Hunting you (red on the map and the Rail): racing you on this visit, or you lost to them, or they got away with a
// vault, and you haven't beaten them since.
export function huntsYou(s, h) {
  const v = s.rooms?.visit?.rival;
  if (v && (v.state === 'loose' || v.state === 'on') && v.id === h) return true;
  const m = s.rivals?.by?.[h];
  return m?.last === 'lost' || m?.last === 'away';
}

// ---------- the clock and what you know ----------
export function runnersOf(s) {
  const R = (s.runners ||= { ms: 0, known: {} });
  R.ms ||= 0; R.known ||= {};
  return R;
}
export const clockOf = (s) => s.runners?.ms || 0;
// Heard of: a runner whose line you've seen on #net (channel.mjs), or met. by: 'net' | 'met'; a meeting outranks hearsay.
export function know(s, h, by = 'net') { const k = runnersOf(s).known; if (runnerOf(s, h)) k[h] = { ...k[h], by: by === 'met' ? 'met' : k[h]?.by || by, at: clockOf(s) }; } // at: last heard
export const knownOf = (s) => Object.keys(s.runners?.known || {}).map((h) => runnerOf(s, h)).filter(Boolean);

// ---------- the loop ----------
const pathOf = (g, a, b) => {
  const prev = { [a]: null }, q = [a];
  while (q.length) { const x = q.shift(); if (x === b) break; for (const [p, r] of g.links) { const y = p === x ? r : r === x ? p : null; if (y && !(y in prev)) { prev[y] = x; q.push(y); } } }
  if (!(b in prev)) return [a];
  const out = []; for (let x = b; x != null; x = prev[x]) out.unshift(x);
  return out;
};
const chance = (r, L, server) => Math.max(RUNNERS.odds.min, Math.min(RUNNERS.odds.max, RUNNERS.odds.base + RUNNERS.odds.perLevel * (L - server) + RUNNERS.temper[r.temper]));
// Their loop at logged-on time t, before the job: level, cycle (k) and how far into it (u), floor, its graph, their base.
function loopAt(s, r, t) {
  const L = levelOf(s, r), x = t + r.phase, k = Math.floor(x / r.cycle), u = (x % r.cycle) / r.cycle;
  const fl = dealFloor(L), g = graphOf(s, fl);
  return { L, k, u, fl, g, base: g.hubs[r.faction] || g.entry };
}
const serversNear = (g, L) => Object.values(g.nodes).filter((n) => n.kind === 'server').sort((a, b) => Math.abs(a.level - L) - Math.abs(b.level - L) || (a.id < b.id ? -1 : 1));
// ---------- the job ----------
// What the market tells a runner about a ware at their own hub (market.mjs marketRead: the hub's condition, the ticker's
// cards, a flicker; never your own selling, never a tip you logged): { mult, hub, event, shock, eventName }.
const readOf = (s, r, w) => (w ? marketRead(s, r.faction, w) : { mult: 1, hub: 1, event: 1, shock: 1 });
// Their job on cycle k: the one they picked at the hub (chooseJob), else the old roll among the four servers nearest
// their level (a cycle that began before you logged on). { k, fl, target, ware, why, ev }.
function jobOf(s, r, k, fl, g, L) {
  const kept = s.runners?.jobs?.[r.handle]?.find((j) => j.k === k && j.fl === fl && g.nodes[j.target]);
  if (kept) return kept;
  const servers = serversNear(g, L), n = servers[Math.floor(hash(r.handle, k * 7 + 1) * Math.min(4, servers.length))] || g.nodes[g.entry];
  return { k, fl, target: n.id, ware: codeOf(n.family) || null, why: null };
}
// At the hub, a runner picks the cycle's job: of the servers nearest their level (RUNNERS.pool), the one whose code
// their hub pays most for now, a level above them a little more, weighed by their odds on it to their temperament's
// power (Careful dreads a crash, Bold barely minds), with a little noise. why: what decided it (event: a ticker card,
// ev its name; shock, hub, safe, rich, or null). Kept on the save, the newest two a runner. Returns the job, or null off the hub stage.
export function chooseJob(s, r, t = clockOf(s)) {
  const { L, k, u, fl, g } = loopAt(s, r, t);
  const jobs = (runnersOf(s).jobs ||= {}), mine = jobs[r.handle] || [];
  const kept = mine.find((j) => j.k === k && j.fl === fl);
  if (kept || u >= RUNNERS.stages[0][1]) return kept || null; // picked at the hub; a cycle seen first on the road keeps the roll
  const risk = RUNNERS.risk[r.temper] ?? 1;
  let best = null;
  serversNear(g, L).slice(0, RUNNERS.pool).forEach((n, i) => {
    const ware = codeOf(n.family) || null, m = readOf(s, r, ware);
    const score = m.mult * Math.max(0.2, 1 + RUNNERS.richer * (n.level - L)) * chance(r, L, n.level) ** risk * (1 + RUNNERS.noise * (hash(r.handle, k * 7 + 1 + i * 131) - 0.5));
    if (!best || score > best.score) best = { score, n, ware, m };
  });
  if (!best) return null;
  const m = best.m, why = !best.ware ? null : m.event > 1 ? 'event' : m.shock > 1 ? 'shock' : m.hub > 1 ? 'hub' : r.temper === 'Careful' && best.n.level < L ? 'safe' : r.temper === 'Bold' && best.n.level > L ? 'rich' : null;
  const job = { k, fl, target: best.n.id, ware: best.ware, why, ...(why === 'event' ? { ev: m.eventName } : {}) };
  jobs[r.handle] = [job, ...mine.filter((j) => j.k !== k)].slice(0, 2);
  return job;
}
// Why they took it, in a sentence (the runner card's ware tooltip). Numbers from the market as it is now.
export function whyText(s, r, job) {
  if (!job?.ware) return '';
  const hub = FACTIONS[r.faction]?.short || 'Their hub', m = readOf(s, r, job.ware), x = (n) => `${Math.round(n * 100) / 100}×`;
  if (job.why === 'event') return `${job.ev || 'A market card'}: ${hub} pays ${x(m.event)} for it.`;
  if (job.why === 'shock') return `A market shock has it at ${x(m.shock)} at ${hub}.`;
  if (job.why === 'hub') return `${hub}, who pay them, pay ${x(m.hub)} for it.`;
  if (job.why === 'safe') return 'Careful: a server below their level.';
  if (job.why === 'rich') return 'Bold: a server above their level, for more code.';
  return 'Work near their level.';
}
// Where a runner is at logged-on time t: { stage (hub | out | work | back | down), floor, base, target, path, at (the node
// they're on or just passed), f (0–1 along the path), k (the cycle), ok (the job's outcome), level, trade, job }.
export function stateOf(s, r, t = clockOf(s)) {
  const { L, k, u, fl, g, base } = loopAt(s, r, t);
  const job = jobOf(s, r, k, fl, g, L), target = g.nodes[job.target];
  const path = pathOf(g, base, target.id), ok = hash(r.handle, k * 7 + 3) < chance(r, L, target.level);
  let stage = 'hub', from = 0;
  for (const [name, w] of RUNNERS.stages) { if (u < from + w) { stage = name; break; } from += w; }
  const w = Object.fromEntries(RUNNERS.stages)[stage], f = Math.min(1, (u - from) / w);
  if (stage === 'back' && !ok) stage = 'down'; // crashed: pulled out, back at the hub next cycle
  const trade = tradeOf(r, k, fl);
  const st = { handle: r.handle, stage, floor: fl, base, target: target.id, path, f, k, ok, level: L, trade, job, g, left: Math.round((from + w - u) * r.cycle) }; // left: ms to the stage's end
  st.pos = posOf(st);
  return st;
}
// How far along their trade (frozen one to three floors below where they work): a new one each time they reach the last.
export function tradeOf(r, k, fl) {
  const n = k + r.tradeAt, i = Math.floor(n / r.need);
  return { what: TRADES[Math.floor(hash(r.handle, 900 + i) * TRADES.length)], floor: Math.min(lastFloor(), fl + 1 + Math.floor(hash(r.handle, 950 + i) * 3)), part: (n % r.need) / r.need, n: i };
}
// Where on the floor: a node and, travelling, how far toward the next. { at, next, f, passed }.
function posOf(st) {
  const p = st.path, last = p.length - 1;
  if (st.stage === 'hub' || st.stage === 'down') return { at: st.base, next: null, f: 0, passed: [st.base] };
  if (st.stage === 'work') return { at: st.target, next: null, f: 0, passed: p };
  const route = st.stage === 'out' ? p : [...p].reverse(), d = st.f * last, i = Math.min(last, Math.floor(d));
  return { at: route[i], next: i < last ? route[i + 1] : null, f: d - i, passed: route.slice(0, i + 1) };
}
// Where they're heading (the dashed ring): the job going out and working it, the hub coming back. Null at the hub.
export const headingOf = (st) => (st.stage === 'out' || st.stage === 'work' ? st.target : st.stage === 'back' ? st.base : null);

// ---------- what you've revealed ----------
// A place your map shows revealed (view.mjs mapLayout draws the same): a located server, the floor's entry (SPRAWL-00,
// an up-link), a hub you've found, an exit on your map. A ? isn't, nor anything on a floor you haven't reached.
export function revealed(s, g, id) {
  const n = g.nodes[id];
  if (!n || g.n > floorsOf(s).reached) return false;
  if (n.kind === 'entry') return true;
  if (n.kind === 'hub') return hubsOf(s).some((h) => h.faction === n.hub);
  if (n.kind === 'exit') return exitOpen(s, id) || n.to <= floorsOf(s).reached;
  return !!locAt(s, id);
}
// A runner shows on the map only where you've revealed: at a revealed place, or on a road with both ends revealed.
export const inSight = (s, st) => revealed(s, st.g, st.pos.at) && (!st.pos.next || revealed(s, st.g, st.pos.next));

// ---------- names ----------
// A node's name in a runner's own words (#net): a server you've located by its name, else its kind and floor.
export function nodeName(s, g, id) {
  const n = g.nodes[id];
  if (!n) return 'the net';
  if (n.kind === 'hub') return FACTIONS[n.hub]?.short || 'a hub';
  if (n.kind === 'entry') return g.n === 1 ? 'SPRAWL-00' : `the up-link to floor ${g.n - 1}`;
  const k = KINDS[n.template] || 'server';
  return locAt(s, id)?.name || `${/^[aeiou]/i.test(k) ? 'an' : 'a'} ${k} on floor ${g.n}`;
}
export const kindName = (g, id) => KINDS[g.nodes[id]?.template] || 'server';
// The Rail's short place: a located server's name, a hub by its faction; a server you haven't located is only its floor.
export function shortPlace(s, g, id) {
  const n = g.nodes[id];
  if (n?.kind === 'hub') return FACTIONS[n.hub]?.short || 'Hub';
  if (n?.kind === 'entry') return g.n === 1 ? 'SPRAWL-00' : `▲ F${g.n - 1}`;
  return locAt(s, id)?.name || `F${g.n}`;
}
// A node as you know it (the tooltip and the card): a server you haven't located is only a server on its floor.
const knownName = (s, g, id) => { const n = g.nodes[id]; return n && n.kind !== 'hub' && n.kind !== 'entry' && !locAt(s, id) ? `a server on floor ${g.n}` : nodeName(s, g, id); };
export const clsLabel = (r, L) => (L >= 10 ? ARCHETYPES[r.cls].subs[r.sub]?.name : null) || ARCHETYPES[r.cls].name;
// What they're doing, in a few words.
export function doing(s, st) {
  const g = st.g;
  if (st.stage === 'hub') return `between jobs at ${knownName(s, g, st.base)}`;
  if (st.stage === 'down') return `crashed out, recovering at ${knownName(s, g, st.base)}`;
  if (st.stage === 'work') return `working ${knownName(s, g, st.target)}`;
  if (st.stage === 'out') return `heading for ${knownName(s, g, st.target)}`;
  return `heading back to ${knownName(s, g, st.base)}`;
}

// ---------- events, on logged-on time ----------
// The loop's turns between two moments: { h, kind (arrive | clear | crash | paid | trade), st }. A tick crosses at most
// one turn a runner (a stage lasts minutes); a long jump reports only where each one ended up.
function turnOf(a, b) {
  if (a.k === b.k && a.stage === b.stage) return null;
  if (b.k !== a.k && b.trade.n !== a.trade.n) return 'trade';
  if (b.stage === 'work') return 'arrive';
  if (b.stage === 'back') return 'clear';
  if (b.stage === 'down') return 'crash';
  if (b.stage === 'hub' && a.stage === 'back') return 'paid';
  return null;
}
// Logged-on time passes (invasion.mjs tickNetwork, through channel.mjs): the clock moves, and the turns come back.
export function tickRunners(s, dt) {
  const R = runnersOf(s), t0 = R.ms;
  R.ms += Math.max(0, dt || 0);
  if (!castOf(s).length || !dt) return [];
  const out = [];
  if (R.down) for (const [id, d] of Object.entries(R.down)) if (!runnerOf(s, d.h)) delete R.down[id]; // moved on: their mark goes
  if (R.jobs) for (const h of Object.keys(R.jobs)) if (!runnerOf(s, h)) delete R.jobs[h]; // and their picks
  for (const r of castOf(s)) {
    const a = stateOf(s, r, t0);
    chooseJob(s, r, R.ms); // at the hub: the next job
    const b = stateOf(s, r, R.ms), kind = turnOf(a, b);
    if (kind) out.push({ h: r.handle, kind, st: b, prev: a });
    if (kind === 'crash' && locAt(s, b.target)) R.down = { ...R.down, [b.target]: { h: r.handle, k: b.k } }; // a dead runner room (R3)
  }
  return out;
}

// ---------- presence (presence.mjs reads this) ----------
// A runner's place in presence's words: SPRAWL-00 for floor 1's entry (a folder there), else a server, a hub or the road.
export function placeOf(s, r, t = clockOf(s)) {
  const st = stateOf(s, r, t), g = st.g, at = st.pos.at, n = g.nodes[at];
  if (n?.kind === 'entry' && g.n === 1) return { kind: 'sprawl', stage: st.stage, at, floor: g.n, ...sprawlSpot(s, r, st) };
  if (st.stage === 'out' || st.stage === 'back') return { kind: 'travel', stage: st.stage, to: headingOf(st), toName: shortPlace(s, g, headingOf(st)), words: nodeName(s, g, headingOf(st)), floor: g.n };
  return { kind: n?.kind === 'hub' ? 'hub' : 'server', stage: st.stage, at, name: shortPlace(s, g, at), words: nodeName(s, g, at), floor: g.n, fighting: st.stage === 'work' };
}

// ---------- SPRAWL-00 ----------
// A runner between jobs at SPRAWL-00 (floor 1's entry their base) spends the cycle in one of its stray rooms (never
// RELAY-KING's Core), picked by the cycle. While its stray is live they're fighting it, never to the end: it holds
// until you walk in and Help. With the stray down, once you've helped them this cycle, or crashed or on the road, they
// stand at the entry. { folder, fighting }.
const SPRAWL_CORE = '/net/relay'; // run.mjs KING_ROOM
const strayUp = (s, folder) => { const sp = s.zone?.spawns?.[folder]; return !sp || sp.alive || !(sp.respawnAt > (hooks.now?.() ?? Date.now())); };
// The rooms beside the entry (netrooms.mjs SPRAWL_ARMS, ring 1): no runner fights there until the rooms tour is done, so
// the tour's first room has an Engage and its first win teaches jack out (docs/demo-plan.md Phase 2).
export const SPRAWL_RING1 = ['/net', '/var', '/home', '/dev'];
export const toured = (s) => !!s.tour?.['tour-jackout'] || s.settings?.tips === false;
export function sprawlSpot(s, r, st = stateOf(s, r)) {
  const rooms = zoneRooms().filter((p) => p !== SPRAWL_CORE && (toured(s) || !SPRAWL_RING1.includes(p))), folder = rooms[Math.floor(hash(r.handle, st.k * 7 + 9) * rooms.length)];
  const fighting = st.stage === 'hub' && st.base === st.g.entry && !hired(s, r.handle) && entryOf(s, r.handle)?.helped !== st.k && strayUp(s, folder);
  return fighting ? { folder, fighting } : { folder: '/', fighting: false };
}

// ---------- standing (R2) ----------
export const STANDING = {
  tiers: [['Stranger', 0], ['Known', 25], ['Friend', 50], ['Close', 75]], // Known: leads (R3); Close: consortium (R4); each tier a smaller fee
  help: 25, // a room you win together: a tier
  knownFace: 1.5, // Known face: standing rises half again as fast
};
export const HIRE = {
  fee: 20, // credits a level, once, the first time you hire them
  byTier: [2, 1.5, 1, 0.75], // and by standing: a stranger twice that, Known half again, Close three quarters
  perTrait: 0.25, perStar: 0.25, // and a quarter more for each trait, a quarter more for each ★
  knownFace: 0.75, // Known face: a smaller fee
  cut: 0.1, // of the credits each run banks, while they're with you
  haggler: 0.5, // Haggler: half the cut
  recoverMs: 10 * 60000, // logged-on time from 0 Integrity back to full
  from: 5, // your level, on an older save (a new character: the first runner you help; progression.mjs OPENS)
  sig: [0.35, 0.85], // a runner's Integrity in a room you find them fighting in
};
const entryOf = (s, h) => s.runners?.known?.[h] || null;
export const standingOf = (s, h) => Math.max(0, Math.min(100, entryOf(s, h)?.standing || 0));
// A standing's tier: { i, name, at, next (its name, or null at Close), nextAt, f (0–1 toward it) }.
export function tierOf(n) {
  const T = STANDING.tiers;
  let i = 0;
  while (i + 1 < T.length && n >= T[i + 1][1]) i++;
  const next = T[i + 1];
  return { i, name: T[i][0], at: T[i][1], next: next ? next[0] : null, nextAt: next ? next[1] : 100, f: next ? (n - T[i][1]) / (next[1] - T[i][1]) : 1 };
}
const has = (r, id) => r.traits.find((x) => x.id === id) || null;
// What a raise of n comes to for them: Known face half again (★: half again on that).
export const gainOf = (r, n = STANDING.help) => { const kf = has(r, 'knownface'); return Math.round(n * (kf ? STANDING.knownFace * (kf.star ? 1.5 : 1) : 1)); };
// Standing up: n (a trait's ★ is half again), kept to 0–100. Returns the new tier when it crossed into one.
export function raiseStanding(s, h, n, met = '') {
  const r = runnerOf(s, h);
  if (!r) return null;
  know(s, h, 'met');
  const k = runnersOf(s).known[h], before = tierOf(standingOf(s, h)).i;
  k.standing = Math.min(100, standingOf(s, h) + gainOf(r, n));
  if (met && !k.met) k.met = met;
  const after = tierOf(k.standing);
  if (after.i >= 1) openUp(s, 'trade'); // Known: their trade can turn up (sites.mjs; progression.mjs)
  return after.i > before ? after : null;
}

// ---------- pay ----------
// The fee, once: credits by level, a quarter more a trait and a ★, by standing (HIRE.byTier). Known face takes a quarter off.
export function feeOf(s, r) {
  const kf = has(r, 'knownface'), stars = r.traits.filter((x) => x.star).length;
  return Math.round(HIRE.fee * levelOf(s, r) * (1 + HIRE.perTrait * r.traits.length + HIRE.perStar * stars) * HIRE.byTier[tierOf(standingOf(s, r.handle)).i] * (kf ? HIRE.knownFace : 1));
}
// Their cut of each run's banked credits (0–1). Haggler halves it (★: a quarter of it).
export function cutOf(r) { const hg = has(r, 'haggler'); return HIRE.cut * (hg ? (hg.star ? HIRE.haggler / 2 : HIRE.haggler) : 1); }
export const feePaid = (s, h) => !!entryOf(s, h)?.paid;

// ---------- Integrity, busy ----------
// A runner's Integrity as a share of their max (0–1): what they carried out of their last fight with you, refilling to
// full over HIRE.recoverMs of logged-on time.
export function sigOf(s, h) {
  const k = entryOf(s, h);
  if (k?.sig == null) return 1;
  return Math.min(1, k.sig + (clockOf(s) - (k.sigAt || 0)) / HIRE.recoverMs);
}
export function setSig(s, h, f) { const k = runnersOf(s).known; k[h] = { ...k[h], by: k[h]?.by || 'met', at: k[h]?.at ?? clockOf(s), sig: Math.max(0, Math.min(1, f)), sigAt: clockOf(s) }; }
export const hired = (s, h) => (s.crewSim || []).some((x) => x.runner && x.name === h);
// Busy: recovering from a disconnect (until full), or crashed out of a job (until their next cycle). { until (logged-on
// ms), why } or null.
export function busyOf(s, r, t = clockOf(s)) {
  if (hired(s, r.handle)) return null;
  const sig = sigOf(s, r.handle);
  if (sig < 1) return { until: t + Math.ceil((1 - sig) * HIRE.recoverMs), why: 'recovering' };
  const st = stateOf(s, r, t);
  if (st.stage === 'down') return { until: (st.k + 1) * r.cycle - r.phase, why: 'crashed' };
  return null;
}

// ---------- meeting ----------
// A runner's Integrity in the room you find them fighting in, from their handle and the cycle.
const sigFor = (r, st) => { const [lo, hi] = HIRE.sig; return Math.round((lo + hash(r.handle, st.k * 7 + 6) * (hi - lo)) * 100) / 100; };
// The runners fighting in rooms of the place you're on: [{ r, st, room, sig }]. On a server, the one whose job it is, at
// work, whom you haven't helped on this job and haven't hired: their room a live process or elite room, picked from
// their handle and job and kept on the visit (R.visit.runner) so it doesn't move while you walk. In SPRAWL-00, each one
// fighting a stray (sprawlSpot), one a room.
export function meetingsOf(s, isUp = null) {
  const R = s.rooms;
  if (!R?.world || !R.visit || !castOf(s).length) return [];
  if (R.loc === CONFIG.zone.id) {
    const out = [];
    for (const r of castOf(s)) {
      const st = stateOf(s, r);
      if (st.g.n !== 1 || st.pos.at !== st.g.entry) continue;
      const spot = sprawlSpot(s, r, st), room = spot.fighting && Object.values(R.graph.rooms).find((x) => x.path0 === spot.folder);
      if (room && !room.concealed && (!isUp || isUp(s, room)) && !out.some((m) => m.room.id === room.id)) out.push({ r, st, room, sig: sigFor(r, st) });
    }
    return out;
  }
  const loc = (s.locations || []).find((l) => l.id === R.loc);
  if (!loc?.slot) return [];
  const kept = R.visit.runner;
  for (const r of castOf(s)) {
    const st = stateOf(s, r);
    if (st.stage !== 'work' || st.target !== loc.slot || hired(s, r.handle) || entryOf(s, r.handle)?.helped === st.k) continue;
    let room = kept?.h === r.handle && kept.k === st.k ? R.graph.rooms[kept.room] : null;
    if (!room || (isUp && !isUp(s, room))) {
      const rooms = Object.values(R.graph.rooms).filter((x) => (x.kind === 'process' || x.kind === 'elite') && !x.concealed && (!isUp || isUp(s, x))).sort((a, b) => (a.id < b.id ? -1 : 1));
      if (!rooms.length) continue;
      room = rooms[Math.floor(hash(r.handle, st.k * 7 + 5) * rooms.length)];
      R.visit.runner = { h: r.handle, k: st.k, room: room.id };
    }
    return [{ r, st, room, sig: sigFor(r, st) }];
  }
  return [];
}
// The runner fighting in a room (roomId), or the first anywhere on this place. { r, st, room, sig } or null.
export const meetingOf = (s, isUp = null, roomId = null) => meetingsOf(s, isUp).find((m) => !roomId || m.room.id === roomId) || null;
// ---------- dead runner rooms (R3) ----------
// A runner who crashes on a server on your map leaves a mark there (s.runners.down[slot]: { h, k }, the newest a
// server), kept until you pull them out or they've moved on. On your next visit it's one of the server's live process
// or elite rooms (never the room a runner is fighting in), kept on the visit (R.visit.dead): win it and you pull them
// out, their standing up as for Help. Nothing else changes: the room fights and pays as it would. { r, room } or null.
export function deadOf(s, isUp = null) {
  const R = s.rooms;
  if (!R?.world || !R.visit) return null;
  const loc = (s.locations || []).find((l) => l.id === R.loc), d = loc?.slot && s.runners?.down?.[loc.slot];
  const r = d && runnerOf(s, d.h);
  if (!r || hired(s, r.handle)) return null;
  const kept = R.visit.dead, live = meetingOf(s, isUp)?.room.id;
  let room = kept?.h === r.handle ? R.graph.rooms[kept.room] : null;
  if (!room || room.id === live || (isUp && !isUp(s, room))) {
    const rooms = Object.values(R.graph.rooms).filter((x) => (x.kind === 'process' || x.kind === 'elite') && !x.concealed && x.id !== live && (!isUp || isUp(s, x))).sort((a, b) => (a.id < b.id ? -1 : 1));
    if (!rooms.length) return null;
    room = rooms[Math.floor(hash(r.handle, d.k * 7 + 11) * rooms.length)];
    R.visit.dead = { h: r.handle, room: room.id };
  }
  return { r, room };
}
// A room won (floorplan.mjs roomEnd): the crashed runner in it is pulled out. Their standing up; the mark is gone.
export function pulledOut(s, roomId) {
  const v = s.rooms?.visit?.dead, loc = (s.locations || []).find((l) => l.id === s.rooms?.loc);
  if (!v || v.room !== roomId || !runnerOf(s, v.h)) return null;
  const tier = raiseStanding(s, v.h, STANDING.help, `You pulled them out of a crash on ${loc?.name || 'a server'}.`);
  if (loc?.slot && s.runners?.down) delete s.runners.down[loc.slot];
  s.rooms.visit.dead = null;
  openUp(s, 'hire', voiceOf(runnerOf(s, v.h))); // the first runner you help offers to join (progression.mjs)
  return { h: v.h, standing: standingOf(s, v.h), tier };
}
// A room you helped them win: standing up, and they leave the room (helped on this job).
export function helped(s, h) {
  const m = s.rooms?.visit?.runner, r = runnerOf(s, h);
  if (!r) return null;
  const st = stateOf(s, r), loc = s.rooms?.loc === CONFIG.zone.id ? { name: CONFIG.zone.name } : (s.locations || []).find((l) => l.id === s.rooms?.loc);
  const tier = raiseStanding(s, h, STANDING.help, `You helped them clear a room on ${loc?.name || 'a server'}.`);
  runnersOf(s).known[h].helped = st.k;
  if (m?.h === h) s.rooms.visit.runner = null;
  openUp(s, 'hire', voiceOf(r)); // the first runner you help offers to join (progression.mjs)
  return { standing: standingOf(s, h), tier };
}

// A runner's words in a transmission (scenes.mjs): their handle, faction and temperament.
export const voiceOf = (r) => ({ handle: r.handle, faction: FACTIONS[r.faction]?.name || r.faction, v: String(r.temper).toLowerCase() });

// ---------- hiring ----------
// What stands between you and hiring them: a reason, or null.
export function cantHire(s, r) {
  if (hired(s, r.handle)) return 'already in your crew';
  if (!isOpen(s, 'hire', hackerLevel(s) >= HIRE.from)) return s.opens ? 'help a runner first' : `from level ${HIRE.from}`; // what opens when (progression.mjs)
  const b = busyOf(s, r);
  if (b) return b.why === 'recovering' ? 'recovering' : 'crashed out';
  if ((s.crewSim || []).length >= 3) return 'crew full';
  if (!feePaid(s, r.handle) && (s.server?.credits || 0) < feeOf(s, r)) return 'not enough credits';
  return null;
}
// Their presets: their subclass's shipped bars (rotation first), or just rotation before a subclass.
export const PRESET_PLAY = { rotation: 'One target', area: 'Many parts', swarm: 'Many parts', rules: 'Part rules', evasion: 'Dodge hits', healers: 'Heal crew' };
export const PRESET_TIP = { rotation: 'They take one part down at a time.', area: 'They spread their hits over many parts.', swarm: 'They spread their hits over many parts.', rules: 'They go after the parts with rules first.', evasion: 'They dodge hits and pick their moments.', healers: "They keep the crew's Integrity up." };
