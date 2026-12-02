// Earned pieces (docs/loot-plan.md *Earned pieces*, GAME_RULES.md *Earned pieces*): one unique a floor, its floor's
// feat, that comes from finishing an activity, never a roll. Its count (content/earned.mjs, the one table) starts when
// you reach its floor's band; when it fills the piece arrives once, at your level, through addItem (the reward card's
// *New in collection*). Outside the one-an-hour rate.
//   earn: { n, on: [src] }            events matching `on` (bait, a Router vault, a takeover), counted in setDrop or
//                                     by their own hook (sets.mjs fromHere matches them)
//   earn: { n, distinct: 'special' }  different ones, by that field of the event (Mixed Bag's specials)
//   earn: { state, floor, n? }        what a floor shows now: mapped, held, root (Root 3), elites, located; no n: all
// The engine reaches this module through hooks (combat.mjs setDrop, floorplan.mjs takeCache, profile.mjs tickProfile),
// so it adds no import cycle; netrooms.mjs and view.mjs load it.
//   earnedOf(s, id)    a piece's count: { n, of, from (its band), open, got, text, short, todo }
//   earnEvent(s, ctx)  an event (a source's ctx, as setDrop takes it): counts it, and pays a piece whose count fills
//   earnTick(s)        every second: the floor goals, paid once full
//   pinsOf, pinCommand up to three pins (s.pins), shown on the map under Contracts
import { hooks, emit, warn, addItem, hackerLevel, rand, UNIQUES } from './combat.mjs';
import { noteFinish, tracked } from './finish.mjs';
import { FLOORS } from './data.mjs';
import { uniqueItem } from './gear.mjs';
import { setOf, fromHere } from './sets.mjs';
import { floorGraph, floorSeed, locAt, serverSlot, floorName, islandsOf } from './floors.mjs';
import { PUZZLES } from './puzzles.mjs';
import { owned, rootOf } from './root.mjs';
import { sizeOf } from './sockets.mjs';
import { specialsOf } from './specials.mjs';
import { pieceInBuild } from './achievements.mjs';

export const EARNED = Object.values(UNIQUES).filter((u) => u.earn);
export const isEarned = (id) => !!UNIQUES[id]?.earn;
export const PIN_MAX = 3;
// A count past this many draws one cell for two or more, never more than CELL_MAX cells (the Ledger's and the map's).
export const CELLS = 8, CELL_MAX = 12;

const plural = (k, one, many = one + 's') => `${k} ${k === 1 ? one : many}`;
// Its band: its floor's first level.
export const bandOf = (u) => FLOORS[(u.earn.floor || 1) - 1]?.band[0] || u.level;
const onOf = (u) => u.earn.on || [];

// What it asks, as the Ledger, the datasheet and the map say it: text (Cascade boards), short (Cascade), and todo(k),
// the tooltip's answer (Win 2 more Cascade boards).
function goalOf(u) {
  const E = u.earn, src = onOf(u)[0] || {}, F = E.floor && floorName(E.floor);
  if (E.state === 'mapped' && E.kind) return { text: `${E.kind}s mapped`, short: 'Mapped', todo: (k) => `Map ${plural(k, `more ${E.kind}`)} on ${F}` };
  if (E.state === 'mapped') return { text: `Servers mapped on ${F}`, short: 'Mapped', todo: (k) => `Map ${plural(k, 'more server')} on ${F}` };
  if (E.state === 'islands') return { text: `Islands mapped on ${F}`, short: 'Islands', todo: (k) => `Map a server on ${plural(k, 'more island')} of ${F}` };
  if (E.state === 'root' && E.all) return { text: `Servers at Root ${E.root}`, short: `Root ${E.root}`, todo: (k) => `Reach Root ${E.root} on ${plural(k, 'more server')} you hold` };
  if (E.state === 'held') return { text: `Servers held on ${F}`, short: 'Held', todo: (k) => `Hold ${plural(k, 'more server')} on ${F}` };
  if (E.state === 'root') return { text: `Root 3 servers on ${F}`, short: 'Root 3', todo: (k) => `Reach Root 3 on ${plural(k, 'more server')} on ${F}` };
  if (E.state === 'elites') return { text: `Elite rooms on ${F}`, short: 'Elites', todo: (k) => `Clear ${plural(k, 'more elite room')} on ${F}, on every server there` };
  if (E.state === 'located') return { text: `Servers located on ${F}`, short: 'Located', todo: (k) => `Locate ${plural(k, 'more server')} on ${F}` };
  const on = src.floor ? ` on ${Array.isArray(src.floor) ? `floors ${src.floor[0]}–${src.floor[1]}` : floorName(src.floor)}` : '';
  if (E.distinct === 'id') return { text: 'Board kinds won', short: 'Board kinds', todo: (k) => `Win a board of ${plural(k, 'more kind')}` };
  if (E.distinct === 'strain') return { text: 'Strains beaten', short: 'Strains', todo: (k) => `Beat ${plural(k, 'more strain')} you haven't beaten before` };
  switch (src.kind) {
    case 'sprawl': return { text: 'Kills in SPRAWL-00', short: 'SPRAWL kills', todo: (k) => `Win ${plural(k, 'more fight')} in SPRAWL-00` };
    case 'puzzle': { const P = PUZZLES[src.id]?.name || 'puzzle'; return { text: `${P} boards${on}`, short: P, todo: (k) => `Win ${plural(k, `more ${P} board`)}${on}` }; }
    case 'cold-quick': return { text: `Cold storage fights won before cycle 6`, short: 'Cold fights', todo: (k) => `Win ${plural(k, 'more fight')} on Cold storage servers before their viruses wake at cycle 6` };
    case 'armored-core': return { text: `Armored Cores beaten${on}`, short: 'Armored Cores', todo: (k) => `Beat ${plural(k, 'more Core')}${on} on a Rich or Hardened server` };
    case 'root-clear': return { text: `Rooms cleared on held servers${on}`, short: 'Held rooms', todo: (k) => `Clear ${plural(k, 'more respawned room')} on servers you hold${on}` };
    case 'rare': return { text: `★ rare spawns${on}`, short: '★ rares', todo: (k) => `Kill ${plural(k, 'more ★ rare spawn')}${on}` };
    case 'contract': return { text: 'Contracts delivered', short: 'Contracts', todo: (k) => `Deliver ${plural(k, 'more contract')}` };
    case 'map-norest': return { text: 'Servers mapped without resting', short: 'No rest', todo: (k) => `Map ${plural(k, 'more server')} in a visit you don't rest` };
    case 'locate': return { text: `Servers located by tracing${on}`, short: 'Traced', todo: (k) => `Locate ${plural(k, 'more server')}${on} by tracing` };
    case 'takeover': return { text: `Specials taken on ${floorName(src.floor)}`, short: 'Specials', todo: (k) => `Take over servers on ${floorName(src.floor)} with ${plural(k, 'more special')}` };
    case 'router-vault': return { text: 'Router vaults banked unseen', short: 'Routers', todo: (k) => `Bank ${plural(k, 'more Router vault')}, the Tracker never reaching you` };
    case 'bait': return { text: 'Bait caches on Honeypots', short: 'Bait', todo: (k) => `Take ${plural(k, 'more bait cache')} on Honeypots` };
    default: return { text: '', short: '', todo: () => '' };
  }
}

// ---------- the floor goals ----------
// A floor's graph, read without floors.mjs graphOf's set-up (it would reset a save's floors that has no seed yet).
const slotsOn = (s, f) => Object.entries(floorGraph(s.floors?.seed || floorSeed(s), f).nodes).filter(([, x]) => serverSlot(x)).map(([id]) => id);
// A server's elite rooms: its floorplan's once built, else its size's (floorplan.mjs builds small 0, medium 1, large 2).
const ELITES = { small: 0, medium: 1, large: 2 };
function elitesOf(loc) {
  const R = loc.floorplan;
  if (!R?.graph) return { n: 0, of: ELITES[sizeOf(loc).id] ?? 1 };
  const rooms = Object.values(R.graph.rooms).filter((x) => x.kind === 'elite');
  return { n: rooms.filter((x) => R.cleared?.[x.id]).length, of: rooms.length };
}
// Elite rooms cleared on a floor (each once, for good), of those on its servers: a server you haven't located counts as
// one (about a server's average) until you do. all: every slot located.
export function floorElites(s, f) {
  const locs = slotsOn(s, f).map((id) => locAt(s, id)), e = locs.filter((l) => l && !l.lair).map(elitesOf), unseen = locs.filter((l) => !l).length;
  return { n: e.reduce((a, x) => a + x.n, 0), of: e.reduce((a, x) => a + x.of, 0) + unseen, all: !unseen };
}
// The servers you hold on a floor (root.mjs owned), and those at Root 3 or more.
export const floorHeld = (s, f, root = 1) => slotsOn(s, f).filter((id) => rootOf(locAt(s, id)) >= root && owned(locAt(s, id))).length;
function stateOf(s, u) {
  const E = u.earn, ids = slotsOn(s, E.floor), at = (id) => locAt(s, id);
  if (E.state === 'mapped' && E.kind) return { n: ids.filter((id) => at(id)?.floorplan?.mapped && at(id).floorplan.kind === E.kind).length, of: E.n };
  if (E.state === 'mapped') return { n: ids.filter((id) => at(id)?.floorplan?.mapped).length, of: E.n || ids.length };
  if (E.state === 'islands') { const isl = islandsOf(E.floor), got = isl.filter((xs) => xs.some((id) => at(id)?.floorplan?.mapped)).length; return { n: got, of: E.n || isl.length }; }
  if (E.state === 'root' && E.all) return { n: (s.locations || []).filter((l) => owned(l) && rootOf(l) >= E.root).length, of: E.n };
  if (E.state === 'held') return { n: floorHeld(s, E.floor), of: E.n || ids.length };
  if (E.state === 'root') return { n: floorHeld(s, E.floor, E.root || 3), of: E.n || ids.length };
  if (E.state === 'located') return { n: ids.filter((id) => at(id)).length, of: E.n || ids.length };
  if (E.state === 'elites') { const x = floorElites(s, E.floor); return { n: x.n, of: Math.max(1, x.of), full: x.all && x.n >= x.of && x.of > 0 }; }
  return { n: 0, of: 1 };
}

// ---------- the count ----------
const counted = (s, u) => { const v = s.earned?.[u.id]; return Array.isArray(v) ? v.length : Number(v) || 0; };
export function earnedOf(s, id) {
  const u = UNIQUES[id];
  if (!u?.earn) return null;
  const from = bandOf(u), open = hackerLevel(s) >= from, got = !!s.collection?.[id], g = goalOf(u);
  const st = u.earn.state ? stateOf(s, u) : { n: counted(s, u), of: u.earn.n };
  const n = Math.min(st.of, st.n), full = st.full ?? n >= st.of;
  return { id, n: got ? st.of : n, of: st.of, from, open, got, full, text: g.text, short: g.short, todo: g.todo(Math.max(1, st.of - n)), set: setOf(id)?.id || null };
}
// The cells a count draws: one a count, past CELLS one for two. [lit, all].
export const cellsOf = (n, of) => { const k = of > CELLS ? Math.max(2, Math.ceil(of / CELL_MAX)) : 1; return [Math.floor(n / k), Math.ceil(of / k)]; };

function pay(s, u, why) {
  if (s.collection?.[u.id]) return null;
  if (tracked(s, `p:${u.id}`)) noteFinish(s, 'goal', u.name); // a goal on your tracker: the finish card (finish.mjs)
  const it = addItem(s, uniqueItem(u, Math.max(u.level, hackerLevel(s)), () => rand(s)), `Earned (${why}): `);
  if (s.pins) s.pins = s.pins.filter((x) => x !== u.id);
  return it;
}
// An event: each earned piece it counts for (in its band, not found yet) counts it, and pays once full.
// ctx: a source's ctx (sets.mjs fromHere: { kind, id, floor, layer, lineage }), with strain and special for distinct.
export function earnEvent(s, ctx) {
  const L = hackerLevel(s), out = [];
  for (const u of EARNED) {
    if (u.earn.state || s.collection?.[u.id] || L < bandOf(u) || !onOf(u).some((src) => fromHere(src, ctx))) continue;
    const E = (s.earned ||= {});
    if (u.earn.distinct) {
      const list = (E[u.id] = Array.isArray(E[u.id]) ? E[u.id] : []);
      for (const k of [].concat(ctx[u.earn.distinct] || [])) if (k && !list.includes(k)) list.push(k);
    } else E[u.id] = (Number(E[u.id]) || 0) + 1;
    if (counted(s, u) >= u.earn.n) { const it = pay(s, u, goalOf(u).text); if (it) out.push(it); }
  }
  return out;
}
// Every second (profile.mjs tickProfile): the floor goals in band, paid once full.
export function earnTick(s) {
  if (s.who) return [];
  const L = hackerLevel(s), out = [];
  for (const u of EARNED) {
    if (!u.earn.state || s.collection?.[u.id] || L < bandOf(u)) continue;
    const st = stateOf(s, u);
    if (st.full ?? st.n >= st.of) { const it = pay(s, u, goalOf(u).text); if (it) out.push(it); }
  }
  return out;
}

// ---------- pins ----------
// Up to PIN_MAX earned pieces you lack, pinned from their Ledger line, shown on the map under Contracts.
export const pinsOf = (s) => (s.pins || []).filter((id) => isEarned(id) && !s.collection?.[id]);
export function pinCommand(s, text) {
  const want = text.replace(/^(un)?pin\s*/, '').trim().toLowerCase(), u = UNIQUES[want] || EARNED.find((x) => x.name.toLowerCase() === want);
  if (!u?.earn) return warn(s, want ? `No earned piece called ${want}.` : 'pin <piece>: an earned piece, from its Ledger line.');
  if (s.collection?.[u.id]) return warn(s, `${u.name} is already yours.`);
  const pins = (s.pins = pinsOf(s));
  if (pins.includes(u.id)) { s.pins = pins.filter((x) => x !== u.id); return emit(s, 'info', `Unpinned ${u.name}.`, { pin: u.id }); }
  if (/^unpin/.test(text)) return warn(s, `${u.name} isn't pinned.`);
  if (!pieceInBuild(u)) return warn(s, `${u.name} is in the full game.`);
  if (pins.length >= PIN_MAX) return warn(s, `Pins are full (${PIN_MAX}). Unpin one first.`);
  pins.push(u.id);
  return emit(s, 'info', `Pinned ${u.name} to the map.`, { pin: u.id });
}

hooks.earnEvent = earnEvent;
hooks.earnTick = earnTick;
hooks.pinCommand = pinCommand;
hooks.isEarned = isEarned;
