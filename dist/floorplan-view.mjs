// The rooms page (floorplan.mjs, GAME_RULES.md "Runs: servers as rooms"): a strip of the server across the top (with Wait and Jack
// out, or Connect at home on the playtest; on the network you connect from the network map), and the room map filling
// the rest. A pop-up card, like the network map's, sits beside a room:
// it opens by itself on the room you're in when something there wants a decision (a live virus, a stocked cache, a
// locked vault, the rest room, the Core, the hunter on you), and on any room on the map when you click it. A room you
// can walk into walks on one click. There is no exits list (the lit traces are the exits)
// and no tty: what happens goes up as a notice, and the prompt still takes every verb.
//
// The map is "Schematic HD": the server drawn as a circuit. Each room is a chip (cut corners, a dark depth gradient,
// a drop shadow, an inner hairline) with its icon, the largest thing on it, over a fixed-width name plate. Its kind
// sets its outline and, while it's live or unused, its hue (chipD, lookOf; GAME_RULES.md "A room's look"). Colour:
// teal is only ever you (your chip, its pulsing ring, the YOU tab and the bits drifting off it); red is a live threat
// (a fight room with its virus up, the Core, a mirror with its elite behind it, the hunter); amber is loot, what you
// use and structure (a cache, the vault, the rest room, a room you haven't cleared); gray is cleared or used; a room
// you've never been in is unknown: a dashed ghost chip with a "?" (no icon, name, colour, tags, light or ring: only
// the cost badge, when you can walk in). Once you've been in it, it's discovered for good and shows everything from
// anywhere. Links are traces (a dark bed and a thin line): the ones out of your room run amber with a flowing current,
// other links to unknown rooms are dotted, and a Patroller's beat tints the bed red.
// State sits on a chip as badges:
//   top left      tags: KEY (the elite holding the vault's key), LOCKED or KEY FITS (a shut vault), SEALED (the
//                 Core), ★ (a rare spawn), WAKES (walking in wakes the Tracker).
//   top centre    YOU, and the hunter: a glitched red pixel skull on the room it's in; the Exfil: a gold archive
//                 with an upload arrow (its badge filled gold once it's cornered). Both show in your room, next to
//                 you and in a discovered room (floorplan.mjs inSight), never deeper in the fog.
//   top right     a red live light (inset), and the Integrity a first step costs (−5) on a room you can walk into.
//   bottom right  a respawn ring that fills back up as the room comes back, its m:ss under it.
//   bottom left   the room's grid address (C2), a small dim plate on the edge, on every chip, an unknown one too (it says
//                 where, never what); amber with a contract's mark when a job points at the room (an Install's room, a
//                 heist's vault).
// One red dashed arrow curves from the hunter's room into the room it steps into next (an amber one from the Exfil's
// room to where it runs next). A rogue server's quiet rooms: Empty (a hollow mark) and Stash (a small cache). Just out of sight within two
// rooms, the room at the edge of your fog pulses red. The map zooms and pans (app.js): the wheel, a drag, a
// double-click or ⤢ to fit the server again.
// Sockets (R2): a socket room is a bus slot, red while its guard is up, amber once open; a program in it takes the chip
// (its icon, its name on the plate, a small slot badge bottom left), and a held server's Core shows the program it
// runs as that badge. A Tunnel's link to the entry is a dashed amber arc. Its pop-up card is the Build card: every
// codebase you know, what it costs here and what you hold, and Build.
// Countdowns are empty <… data-at> slots (and rings with data-ring-*) that fillClocks writes every second (app.js), so
// the markup only changes when the server does and a hovered chip keeps its tooltip.
import { esc, conClass, deathMark, trackedJobs, contractTipRows, serverTracker } from './view.mjs';
import { glyph } from './glyphs.mjs';
import { WARM, warmOf, heldOf, ladderHtml } from './visit.mjs';
import { groundSvg, poolSvg } from './ground.mjs';
import { OBJECTIVES, OBJ, objectiveLine } from './objectives.mjs';
import { recapMarkup } from './recap.mjs';
import { GUARDS, BOSSES, CONFIG } from './data.mjs';
import { itemLabel, statLine, shownRarity } from './gear.mjs';
import { stashItem, active, classOf, hackerLevel, xpFor, encounterVirus, FAST } from './combat.mjs';
import { ELITE } from './data.mjs';
import { AUTHORS } from './authors.mjs';
import { BOSS_RULES } from './interrupt.mjs';
import { familyName, ROOM_RULES, FAMILY_ICON } from './families.mjs';
import { GLYPHS } from './glyphs.mjs';
import { RUNCARD, RUN_CARDS, wavePay, cardOf as runCardOf, surgeAt, surgeFill, escortOf, escortRoute, packOf, packRoute, packRooms, openVaultAt, sealedVault, vaultCardOf } from './runcards.mjs';
import { rivalP, COUNTERS, READS, rivalOf, routeOf, raceOf, lineupOf, memoryOf, wickLine, crewName, crewColour, rivalSays, rivalLine } from './rivals.mjs';
import { GENES } from './genes.mjs';
import { meetingOf, meetingsOf, deadOf, runnerOf, gainOf } from './runners.mjs';
import { roomRunner, runnerRow, tierBar } from './runners-view.mjs';
import { matesOf, mateSignal } from './crew.mjs';
import { maxSignal as maxSig } from './combat.mjs';
import { mappedXp, held, slipsLeft, slippable, ROOMS, KINDS, kindName, HUNTERS, RESIDENT, WORLD, STOCKED, farmed, respawnMs, rebootOf, roomList, hereOf, neighbours, linksOf, seenOf, isUp, backAt, downAt, cacheFull, refillAt, isBait, coreOpen, opened, signalNow, sigOf, progressOf, visitOf, fmtLeft, hunterOf, hunterNext, distances, paceOf, fightOf, exits, retreat, hunterLine, xpEarned, virusName, exfilOf, exfilNext, exfilSeen, known, nameOf, hunterSeen, isSocket, socketOpen, socketOff, programIn, roomRuns, tunnelOf, restUsed, lureFamilies, addrOf, PUZZLES, isPuzzle, puzzleState, familyOf } from './floorplan.mjs';
import { puzzlePanel } from './puzzle-view.mjs';
import { PROGRAMS, SOCKET, programCost, buildBlock, codebasesOf, costLine as programCostLine } from './sockets.mjs';
import { materialsOf } from './combat.mjs';
import { MATERIALS } from './gear.mjs';
import { roomSpark } from './event-cards.mjs';
import { TH_ICONS, roomMarksOf, nookIcon, nookLive, questSvg, fileSvg, filesHere, threadHud, threadCard, threadAsks, threadPanel, thUi } from './threads-view.mjs';
import { sweepBlock, hotRail } from './view.mjs';
import { flowSvg, quadPts } from './flowfx.mjs';
import * as AW from './away.mjs';
import { ORPHAN_TIP } from './table.mjs';
import { DEPTH, DEEP_RULES, ruleLine, depthOf, depthsOf, across } from './depths.mjs';
import { chipRate, leavesIn } from './invasion.mjs';

// The pop-up's state, a view (never saved): the room you clicked, and where you stood when you clicked it (a step
// or a wait drops it), and the decision you closed (it stays closed until a new one comes up).
export const fpUi = { sel: null, selAt: null, closed: null, trail: { visit: null, hops: [] } };
// The traceroute (app.js calls traceHop on each step you take): the last few hops of this visit at the map's foot,
// each with its latency. A few ms, more on an Archive's cold storage, and it climbs when the hunter is within two rooms
// of where you stepped (out of sight too: the map already pulses red for that).
export const TRACE = { show: 3, base: 4, spread: 9, archive: 9, near: [26, 21, 10] }; // ms by the hunter's distance: 0, 1, 2
export function traceHop(s, from, to, ui = fpUi) {
  const R = s.rooms, visit = `${R.id}:${R.visits}`, h = hunterOf(s), g = R.graph;
  if (ui.trail?.visit !== visit) ui.trail = { visit, hops: [] };
  const d = h && !h.down ? distOf(g, to, h.at) : null, n = (ui.trail.hops.at(-1)?.n || 0) + 1;
  const ms = TRACE.base + (hashOf(`${visit}:${n}:${to}`) % TRACE.spread) + (R.kind === 'Archive' ? TRACE.archive : 0) + (d != null && d <= 2 ? TRACE.near[d] : 0);
  ui.trail.hops = [...ui.trail.hops, { n, from: addrOf(s, from), to: addrOf(s, to), ms, hot: d != null && d <= 2 }].slice(-TRACE.show);
}
function traceMarkup(s, ui) {
  const R = s.rooms;
  if (!R.at || ui.trail?.visit !== `${R.id}:${R.visits}` || !ui.trail.hops.length) return '';
  const hops = ui.trail.hops, tip = 'Traceroute: your route through this server, one hop for each step you take, and how long it took.\n▸ The latency climbs when the hunter is near.';
  return `<div class="fp-trace" title="${esc(tip)}">${hops.map((x, i) => `<div class="hop${i === hops.length - 1 ? ' last' : ''}" style="--age:${hops.length - 1 - i}"><span class="n">hop ${x.n}</span><span>${esc(x.from)} → ${esc(x.to)}</span><span class="ms${x.hot ? ' hot' : ''}">${x.ms} ms</span></div>`).join('')}</div>`;
}
const icon = (name) => `style="--icon:url('ui/icons/${name}.svg')"`;
const now = () => Date.now();
const fightKind = (room) => ['process', 'elite', 'guard', 'core', 'socket', 'nest'].includes(room.kind);
// A room's name on its plate and its card: a live virus's own (the one in it now: each spawn rolls its own), anything
// else, a cleared room too, by its kind (Process 2, Cache 1). The Core keeps its name: the Resident is on its card.
export function labelOf(s, room) {
  if (!['process', 'elite', 'guard'].includes(room.kind) || room.mirror || !known(s, room.id) || !isUp(s, room)) return room.path;
  return virusName(s, room);
}
// The plate is narrow: a live fight room by its family (CRYPTOMINER; a Lure's while one runs), anything else by its
// stem and tag (XMRIG-1516); the exact virus is left to the card and the tooltip.
const plateOf = (s, room) => { const n = labelOf(s, room); if (n !== room.path && ['process', 'elite'].includes(room.kind) && room.family) return familyName(familyOf(s, room)); return n.match(/\S+-\d{4}$/)?.[0] || n; };
const pctOf = (s, x) => Math.max(1, Math.round(s.rooms.max * x));
const restGain = (s) => Math.min(s.rooms.max - sigOf(s), Math.round(s.rooms.max * ROOMS.rest));
// The threads' marks on this server (threads-view.mjs): { roomId: { mark: '!' | '?', text } }. None on the playtest.
const R_th = (s) => (s.rooms?.world && s.threads ? roomMarksOf(s) : {});
// The network's words for a server and its rooms (netrooms.mjs fills WORLD.view; the playtest has none).
const net = (s, what, ...a) => (s.rooms?.world && WORLD.view?.[what] ? WORLD.view[what](s, ...a) : undefined);
// Why the Core is sealed, in one line.
const sealedLine = (s) => net(s, 'sealed') ?? `Sealed until you open the ${s.rooms.graph.rooms[s.rooms.graph.vaults[0]]?.path || 'vault'}.`;

// ---------- countdowns ----------
// A chip's short form: m:ss under an hour, then 1h59.
const short = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return t >= 3600 ? `${Math.floor(t / 3600)}h${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}` : fmtLeft(ms); };
const clock = (at) => `<span class="fp-clock" data-at="${at}"></span>`;
// The slots' text, and each respawn ring's arc (how far the room has come back, from 0 to the full circle).
export function fillClocks(root, t = now()) {
  for (const el of root.querySelectorAll('[data-at]')) { const ms = Number(el.dataset.at) - t; el.textContent = el.dataset.fmt === 's' ? short(ms) : fmtLeft(ms); }
  for (const el of root.querySelectorAll('[data-ring-at]')) {
    const from = Number(el.dataset.ringFrom), to = Number(el.dataset.ringAt), f = to > from ? Math.max(0, Math.min(1, (t - from) / (to - from))) : 1;
    el.style.strokeDashoffset = (100 * (1 - f)).toFixed(2);
  }
}

// ---------- icons ----------
// One sprite: the rooms' line icons (24×24, drawn for the map at full size) and the small marks (20×20: a key, a
// lock, a star, an eye for the hunter). The map, the strip and the pop-up <use> them, coloured by `color`.
const ROOM_ICONS = {
  entry: '<path d="M14 3h5v18h-5"/><path d="M3 12h11M10 8l4 4-4 4"/>',
  // The ways between depths (depths.mjs): a line with an arrow dropping through it, and climbing.
  down: '<path d="M4 5h16M7 9h10"/><path d="M12 12v9M8 17l4 4 4-4"/>',
  up: '<path d="M4 19h16M7 15h10"/><path d="M12 12V3M8 7l4-4 4 4"/>',
  process: '<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  elite: '<path d="M12 1.5 22.5 12 12 22.5 1.5 12Z"/><rect x="8.5" y="8.5" width="7" height="7"/><path d="M12 5v3.5M12 15.5V19M5 12h3.5M15.5 12H19"/>',
  guard: '<path d="M12 2 20 5v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5Z"/><path d="M12 8v8M8 12h8"/>',
  vault: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="12" cy="12" r="4"/><path d="M12 8v1.5M12 14.5V16M8 12h1.5M14.5 12H16M5 20v2M19 20v2"/>',
  core: '<path d="M3 18 5 7l4.5 5L12 5l2.5 7L19 7l2 11Z"/><path d="M3 21h18"/>',
  cache: '<path d="M3 8h18v12H3Z"/><path d="M2 5h20v3H2Z"/><path d="M10 12h4"/>',
  rest: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.8 6.8 0 0 0 20 14.5Z"/>',
  den: '<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3.2"/>',
  mirror: '<path d="M9 3.5 14.5 12 9 20.5 3.5 12Z"/><path d="M15 3.5 20.5 12 15 20.5"/>',
  junction: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v6.5M12 15.5V22M2 12h6.5M15.5 12H22"/>',
  empty: '<rect x="5" y="5" width="14" height="14" rx="1.5" stroke-dasharray="3 3"/>',
  purse: '<path d="M5 10h14v9H5Z"/><path d="M4 7.5h16V10H4Z"/><path d="M10.5 13.5h3"/>',
  // The quirks' rooms: a nest (a hive cell, its brood inside), a hidden room (a cache behind a dashed wall).
  nest: '<path d="M12 2.5 20.5 7.3v9.4L12 21.5l-8.5-4.8V7.3Z"/><circle cx="9.3" cy="10.4" r="1.7"/><circle cx="14.7" cy="10.4" r="1.7"/><circle cx="12" cy="14.9" r="1.7"/>',
  secret: '<path d="M2.5 3.5h19v17h-19Z" stroke-dasharray="2.6 2.4"/><path d="M6.5 10h11v7h-11Z"/><path d="M6 8h12v2H6Z"/><path d="M10.5 13h3"/>',
  // A socket: a bus slot, its contacts.
  socket: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M7 11v2M10 11v2M14 11v2M17 11v2"/><path d="M9 7V4.5h6V7"/>',
  // The programs (sockets.mjs).
  harvester: '<path d="M12 3v10M7.5 8.5 12 13l4.5-4.5"/><path d="M4 15v5h16v-5"/>',
  cron: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.8 1.8"/><path d="M9 2.5h6"/>',
  siphon: '<path d="M4 4h16l-6 7.5V18l-4 2.5v-9Z"/>',
  mill: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M5.6 18.4l2.5-2.5M15.9 8.1l2.5-2.5"/>',
  defrag: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  tunnel: '<path d="M3 20v-8a9 9 0 0 1 18 0v8"/><path d="M8 20v-7a4 4 0 0 1 8 0v7"/><path d="M2 20h20"/>',
  snare: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 3.5v17M3.5 12h17"/>',
  // The specials' programs: a padlock on a bus; a horn; a sealed door; a syringe; a bait token; a hook.
  lockdown: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/>',
  amplifier: '<path d="M3 10v4h4l6 4.5v-13L7 10Z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  bulkhead: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 9h16M4 15h16"/><circle cx="12" cy="12" r="1.6"/>',
  patch: '<path d="M14 4l6 6M17 7l-9 9-3 1 1-3 9-9"/><path d="M4 20l3-3"/>',
  honeytoken: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9Z"/><path d="M12 8v8M8.5 10l7 4M15.5 10l-7 4"/>',
  lure: '<path d="M12 3v11a4 4 0 1 1-4-4"/><path d="M10 3h4"/>',
  post: '<path d="M12 12v9"/><circle cx="12" cy="10" r="1.8"/><path d="M8.3 6.3a5.2 5.2 0 0 0 0 7.4M15.7 6.3a5.2 5.2 0 0 1 0 7.4M5.4 3.4a9.4 9.4 0 0 0 0 13.2M18.6 3.4a9.4 9.4 0 0 1 0 13.2"/><path d="M9 21h6"/>',
  // The puzzle rooms (puzzles.mjs): a firewall's bricks walling a node in; a door and the way out; a charged node's
  // bolt; a ping's rings.
  quarantine: '<path d="M3 5h18v14H3Z"/><path d="M3 9.7h18M3 14.3h18M8 5v4.7M16 5v4.7M12 9.7v4.6M6 14.3V19M18 14.3V19"/>',
  chase: '<path d="M4 21V3h10v18"/><path d="M2.5 21h19"/><path d="M11 12.5h.01"/><path d="M14.5 9h7M18.5 6l3 3-3 3"/>',
  cascade: '<path d="M4 4h16v16H4Z"/><path d="M13.2 6.5 8.6 13.1h3.6l-1.3 4.4 4.6-6.6h-3.6Z"/>',
  sweep: '<circle cx="12" cy="12" r="1.8"/><path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5M12 2.5a9.5 9.5 0 0 1 9.5 9.5"/><path d="M6.5 12A5.5 5.5 0 0 0 12 17.5M2.5 12a9.5 9.5 0 0 0 9.5 9.5" stroke-dasharray="2 2.4"/>',
  // A wire bending through to its sink; two processes waiting on each other round a lock; a sealed note.
  routing: '<path d="M2.5 7H9v10h8.5"/><path d="M17 13.5l3.5 3.5-3.5 3.5"/><circle cx="9" cy="7" r="1.2"/><circle cx="9" cy="17" r="1.2"/>',
  deadlock: '<path d="M4.5 10A8 8 0 0 1 18 6.2M19.5 14A8 8 0 0 1 6 17.8"/><path d="M18.5 2.5v4h-4M5.5 21.5v-4h4"/><rect x="9" y="11" width="6" height="5" rx="1"/><path d="M10.5 11V9.6a1.5 1.5 0 0 1 3 0V11"/>',
  cryptogram: '<path d="M3 5.5h18v13H3Z"/><path d="M3 5.5l9 7 9-7"/><path d="M7 15.5h3M14 15.5h3"/>',
  // A terminal's screen, its log lines and the prompt.
  terminal: '<path d="M3 4h18v16H3Z"/><path d="M6.5 8h11M6.5 11h8M6.5 14h10"/><path d="M6.5 17h2.5"/>',
  // A thread's rooms (threads-view.mjs): someone waiting at a terminal, a file, a log.
  ...TH_ICONS,
};
const MARK_ICONS = {
  key: '<circle cx="6.5" cy="10" r="3.2"/><path d="M9.7 10h7.8M14.6 10v3M17.2 10v2.2"/>',
  lock: '<rect x="4.5" y="9" width="11" height="8" rx="1"/><path d="M7 9V6.8a3 3 0 0 1 6 0V9"/>',
  star: '<path class="f" d="M10 2.8l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5L2.8 8l5-.6z"/>',
  // The Exfil's stolen archive: a file, its corner folded, an upload arrow through it.
  archive: '<path d="M4.5 2.5h7l4 4v11h-11Z"/><path d="M11.5 2.5v4h4"/><path d="M10 15.5v-6M7.4 12 10 9.4l2.6 2.6"/>',
  // A rival: crosshairs, the runner that has you in its sights.
  rival: '<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2.2"/><path d="M10 1.5v3.5M10 15v3.5M1.5 10H5M15 10h3.5"/>',
  // An objective's (objectives.mjs): a Priority's target, Uptime's hourglass.
  target: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3.5"/><circle class="f" cx="10" cy="10" r="1"/>',
  backup: '<path d="M3 3h11.5L17 5.5V17H3z"/><path d="M6.5 3v5h7V3M6.5 17v-5.5h7V17"/>',
  clean: '<circle cx="10" cy="10" r="7"/><path d="M7 10.2l2.2 2.2 4-4.6"/>',
  uptime: '<path d="M5 2.5h10M5 17.5h10M6.5 2.5c0 4.5 7 4.5 7 7.5s-7 3-7 7.5M13.5 2.5c0 4.5-7 4.5-7 7.5s7 3 7 7.5"/>',
  // An elite's rank: two chevrons.
  rank: '<path d="M4 10.5 10 5.5l6 5M4 15.5l6-5 6 5"/>',
  // A contract's mark (the mail's): a page with a tick, on a room a job points at.
  contract: '<path d="M4.5 2.5h7.5l3.5 3.5v11.5h-11Z"/><path d="M12 2.5V6h3.5"/><path d="M7 11.8l2 2 4-4.3"/>',
};
const symbol = (k, body, vb, sw) => `<symbol id="fp-i-${k}" viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body.replace(/class="f"/g, 'fill="currentColor" stroke="none"')}</symbol>`;
// The sprite also holds the map's paints: the chips' gradients, the glow, the drop shadow, the hunter's arrowhead.
const sprite = () => `<svg class="fp-sprite" width="0" height="0" aria-hidden="true" focusable="false"><defs>`
  + Object.entries(ROOM_ICONS).map(([k, b]) => symbol(k, b, 24, 1.6)).join('')
  + Object.entries(MARK_ICONS).map(([k, b]) => symbol(k, b, 20, 1.7)).join('')
  + Object.entries(FAMILY_ICON).map(([f, g]) => symbol(`fam-${f}`, GLYPHS[g], 16, 1.1)).join('')
  + '<linearGradient id="fp-g-node" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1408"/><stop offset="1" stop-color="#0d0904"/></linearGradient>'
  + '<linearGradient id="fp-g-here" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173a34"/><stop offset="1" stop-color="#0c1d1a"/></linearGradient>'
  + '<linearGradient id="fp-g-hot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0f09"/><stop offset="1" stop-color="#120705"/></linearGradient>'
  + '<filter id="fp-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
  + '<filter id="fp-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".7"/></filter>'
  + '<pattern id="fp-hatch-hot" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="rgba(255,91,61,0.12)"/><rect width="2" height="6" fill="rgba(255,91,61,0.5)"/></pattern>'
  + '<marker id="fp-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10Z" class="fp-arrowhead"/></marker>'
  + '<marker id="fp-arrow-exfil" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10Z" class="fp-arrowhead exfil"/></marker>'
  + '</defs></svg>';
// A room's icon: what it is (a guard post is an elite to you; a mirrored cache shows its mirror), once you've seen it.
const kindIcon = (s, room) => (!known(s, room.id) ? null : room.nook ? nookIcon(s, room) : room.kind === 'socket' && programIn(s, room.id) ? programIn(s, room.id) : room.mirror ? 'mirror' : room.kind === 'guard' ? 'elite' : room.kind === 'boss' ? 'core' : room.kind === 'stash' ? 'cache' : room.wild && room.kind === 'process' && net(s, 'elite', room) ? 'elite' : room.kind);
// A fight room shows the family it spawns (a Lure's, while one runs); its kind still sets its outline and hue (lookOf).
const iconOf = (s, room) => { const k = kindIcon(s, room), f = ['process', 'elite'].includes(k) && !room.mirror && room.family && familyOf(s, room); return f && FAMILY_ICON[f] ? `fam-${f}` : k; };
// The Exfil where you can see it, and the room it runs to next (when that room is on the map).
const exfilShown = (s) => { const m = exfilOf(s); return m && exfilSeen(s, m) ? m : null; };
const exfilStep = (s) => { const m = exfilShown(s), next = m && exfilNext(s, m); return next && seenOf(s, next) ? next : null; };
// A live plain fight room's objective (objectives.mjs), from the same roll its fight makes: 'priority', 'uptime' or null.
const objOf = (s, room) => (room.kind === 'process' && !room.wild && !room.mirror && known(s, room.id) && isUp(s, room) ? fightOf(s, room).objective || null : null);
const OBJ_ICON = { priority: 'target', uptime: 'uptime', backup: 'backup', clean: 'clean' };
// A Windfall (depths.mjs): its tooltip, in the tooltip grammar.
const windTip = () => `Windfall: Holds ${DEPTH.wind.credits} caches' credits and ${DEPTH.wind.items.length} items, one of them yellow. Fills again with each reboot.`;
// Its bonus, as icons: the loot rolls once more, XP, components.
// A deep room's pay (depths.mjs): a loot roll more, its XP, and the depth's blue and yellow odds.
const deepPay = (room) => `<span class="rw" title="Loot: Rolls ${DEPTH.rolls} extra time.">${glyph('item')}<b>+${DEPTH.rolls}</b></span><span class="rw" title="XP: ${Math.round((DEPTH.xp - 1) * 100)}% more for the kill">${glyph('xp')}<b>+${Math.round((DEPTH.xp - 1) * 100)}%</b></span><span class="rw" title="Blue and yellow odds: ${Math.round(DEPTH.odds * 100 * depthOf(room))}% better">◆<b>+${Math.round(DEPTH.odds * 100 * depthOf(room))}%</b></span>`;
const objBonus = () => `<span class="rw" title="Loot: Rolls one extra time.">${glyph('item')}<b>+1</b></span><span class="rw" title="XP: ${Math.round(OBJ.bonus.xp * 100)}% more for the kill">${glyph('xp')}<b>+${Math.round(OBJ.bonus.xp * 100)}%</b></span><span class="rw" title="Components">${glyph('salvage')}<b>+${OBJ.bonus.components}</b></span>`;
// An icon in the strip or the pop-up card.
const ic = (name, cls = '') => `<svg class="fp-ic${cls ? ' ' + cls : ''}" viewBox="0 0 20 20" aria-hidden="true">${name ? `<use href="#fp-i-${name}"/>` : '<text x="10" y="15" text-anchor="middle">?</text>'}</svg>`;

// ---------- what a room holds ----------
// Its virus in one line: "Level 10 Wiper · TOLLGATE · Lockout set" (the set once you've fought it).
function whoOf(s, room) {
  const R = s.rooms, f = fightOf(s, room, room.mirror ? 'mirror' : null);
  if (room.wild) {
    // A wild room's spawn (netrooms.mjs): the named ones by name (a boss, a bounty), the rest by family.
    const name = f.name || (f.boss ? BOSSES[f.boss]?.name : null), fam = familyName(f.family) || f.family || '?', by = f.author ? (AUTHORS[f.author]?.name || f.author).toUpperCase() : '';
    const short = name || `${f.elite ? 'Elite ' : ''}${fam}`;
    return { short, fam, sub: `${name ? `${f.boss ? 'Boss' : 'Elite'} · ` : by ? `${by} · ` : ''}lv ${f.level}`, line: `Level ${f.level} ${name || fam}${by && !name ? ` · ${by}` : ''}` };
  }
  if (room.kind === 'guard') { const G = GUARDS[room.guard]; return { short: G.name, fam: G.name, sub: `${G.ice ? 'Kestrel ICE' : 'Guard'} · lv ${f.level}`, line: `Level ${f.level} ${G.name}${G.ice ? ' · Kestrel ICE' : ''}` }; }
  if (room.kind === 'core') { const n = f.name || BOSSES[RESIDENT].name; return { short: n, fam: n, sub: `The Resident · lv ${f.level}`, line: `Level ${f.level} ${n} · the Resident` }; }
  if (room.kind === 'nest') return { short: 'Crawler and its brood', fam: 'Crawler', sub: `lv ${f.level}`, line: `Level ${f.level} Crawler and its brood` };
  const elite = room.kind === 'elite' || room.mirror;
  const by = (AUTHORS[room.author]?.name || '?').toUpperCase(), short = `${elite ? 'Elite ' : ''}${familyName(room.family)}`;
  // Never its attack set: you read that on the board once you engage (the Codex keeps the sets you've faced).
  return { short, sub: `${by} · lv ${f.level}`, line: `Level ${f.level} ${familyName(room.family)} · ${by}`, fam: familyName(room.family) };
}
const mirrorLine = (s, room) => `A mirror. A level ${fightOf(s, room, 'mirror').level} elite ${familyName(room.family)} waits behind it.`;
const guardOf = (s, vaultId) => roomList(s).find((x) => x.key === vaultId);
const huntName = (h) => HUNTERS[h.kind].name;
// A tile's tooltip: the room's name, what it holds (when the tile can't show it), and one rule.
function tileTip(s, room, marks = net(s, 'marks') || {}) {
  const h = hunterOf(s), hunted = hunterSeen(s) && h.at === room.id, x = exfilShown(s)?.at === room.id ? exfilShown(s) : null;
  const job = marks[room.id]; // the address is on the chip itself: the tooltip says the job, once
  if (!known(s, room.id)) {
    const th = R_th(s)[room.id];
    if (rivalOf(s)?.at === room.id) return rivalTip(s, rivalOf(s));
    if (rivalOf(s) && room.id === s.rooms.graph.vaults[0]) return `Vault\n${rivalLine(s)}`;
    return ['Unknown room', job ? `Contract: ${job}.` : '', th ? `${th.mark} ${th.text}` : '', hunted ? `The ${huntName(h)} is here.` : '', x ? `${x.name}, an Exfil, is here.` : ''].filter(Boolean).join('\n');
  }
  const rv = rivalOf(s);
  if (rv?.at === room.id) return rivalTip(s, rv);
  const name = labelOf(s, room);
  if (x) return `${name}: ${x.name}, an Exfil uploading a stolen archive.\n${exfilNext(s) ? 'It runs from you. Corner it.' : 'Cornered: walk in and break its Uplink.'}`;
  const { who, rule } = aboutOf(s, room), th = R_th(s)[room.id];
  const bl = (net(s, 'blips') || {})[room.id];
  const body = [who, rule, job ? `Contract: ${job}.` : '', th ? `${th.mark} ${th.text}` : '', bl ? `${bl.name}: ${bl.text}` : ''].filter(Boolean).join('\n');
  return body ? `${name}: ${body}` : name;
}
// What a room you've discovered holds, and the one rule that matters about it (the tooltip and the pop-up say the same).
function aboutOf(s, room) {
  const R = s.rooms, g = R.graph, h = hunterOf(s);
  const hunted = hunterSeen(s) && h.at === room.id;
  let who = '';
  if (fightKind(room) || room.mirror) who = room.mirror ? mirrorLine(s, room) : whoOf(s, room).line;
  else if (room.kind === 'den') who = g.hunter === 'track' ? 'The Tracker sleeps here.' : 'The Patroller walks its loop from here.';
  else if (room.windfall) who = `${DEPTH.wind.items.length} items, one of them yellow, and ${DEPTH.wind.credits} caches' credits.`;
  else if (room.kind === 'down') who = across(g, room) ? `The way down to depth ${depthOf(room) + 1}.` : 'Opens with the next reboot.';
  else if (room.kind === 'up') who = depthOf(room) > 1 ? `The way back up to depth ${depthOf(room) - 1}.` : `The way back up to ${R.name}.`;
  else if (room.kind === 'cache') who = 'Credits.';
  else if (room.kind === 'stash') who = 'The server\'s code, back every two hours.';
  else if (room.kind === 'secret') who = 'A stash: credits, now and then a blue.';
  else if (room.kind === 'purse') who = `A few credits, taken as you walk in. Full again ${ROOMS.respawn.purse} minutes later.`;
  else if (room.nook) who = room.log ? 'A log. Read it.' : nookLive(s, room, R_th(s)) ? 'Someone, or something, waits here.' : 'Quiet now.';
  else if (room.kind === 'empty') who = 'Nothing here.';
  else if (room.kind === 'vault' && !opened(s, room) && openVaultAt(s, room.id)) who = `Open for ${openVaultAt(s, room.id).left} more moves, no key needed, twice its files.`;
  else if (room.kind === 'vault' && !opened(s, room)) who = room.farm ? 'Opens once the Foreman and the Heatsink are down.' : R.visit?.keys.includes(room.id) ? 'Your key fits.' : `Its key is in ${guardOf(s, room.id) ? labelOf(s, guardOf(s, room.id)) : 'an elite'}.`;
  else if (room.kind === 'rest') who = `Restores ${Math.round(R.max * ROOMS.rest)} Integrity, once a visit.`;
  else if (isPuzzle(room.kind)) who = `${PUZZLES[room.kind].title}. ${PUZZLES[room.kind].rule}`;
  if (isSocket(s, room) && socketOpen(s, room)) { const p = programIn(s, room.id); who = p ? `${PROGRAMS[p].name}: ${PROGRAMS[p].rule}${socketOff(s, room) ? ' (offline)' : ''}` : room.kind === 'core' ? 'The core socket: build a program here.' : 'An open socket: build a program here.'; }
  const denEdge = g.hunter === 'track' && g.den && neighbours(g, g.den).includes(room.id) && h && !h.awake && !h.down;
  const rule = hunted ? `The ${huntName(h)} is here: walk in and you fight it.`
    : denEdge ? 'Walking in wakes the Tracker.'
      : room.rule && isUp(s, room) ? `${DEEP_RULES[room.rule].name}: ${ruleLine(room.rule, depthOf(room))}`
      : room.windfall ? 'Fills again with each reboot.'
      : R.rare[room.id] && isUp(s, room) ? `Rare spawn: ${ROOMS.rareLevel} levels up. It usually drops a blue or better.`
      : objOf(s, room) ? `${OBJECTIVES[objOf(s, room)].name}: ${objectiveLine(objOf(s, room))} Met, it pays more.`
        : room.kind === 'guard' && room.key && !R.opened[room.key] ? `Carries the ${g.rooms[room.key].path} key.`
          : room.kind === 'boss' ? 'A crew boss: built for a crew.'
          : room.kind === 'nest' ? `Optional. A kill pays ${ROOMS.nest.parts} components.`
          : room.kind === 'secret' ? 'Optional. It fills again two hours after you take it.'
          : room.queue && R.kind === 'Mailhub' && fightKind(room) ? 'A Spam Flood joins its fights.'
            : room.kind === 'elite' ? `Enrages from cycle ${ROOM_RULES.enrage.elite}.`
              : room.kind === 'core' && !coreOpen(s) ? sealedLine(s)
                : room.kind === 'cache' && !room.mirror && !room.windfall ? 'One in four is bait: you see which when you walk in.'
                  : room.kind === 'vault' && room.id === g.vaults[0] && !opened(s, room) ? 'Opening it unseals the Core.'
                    : ['rest', 'entry'].includes(room.kind) ? 'The hunter never comes in.' : '';
  return { who, rule };
}
// A room's state in a word or two (the pop-up card's state line): a countdown, or a word.
function stateOf(s, room) {
  const R = s.rooms, kind = known(s, room.id);
  if (!kind) return { word: 'unknown', cls: 'dim' };
  if (room.kind === 'core' && !coreOpen(s)) return { word: 'sealed', cls: 'dim' };
  if (isSocket(s, room) && socketOpen(s, room)) { const p = programIn(s, room.id); return p ? { word: socketOff(s, room) ? 'offline' : 'running', cls: socketOff(s, room) ? 'dim' : '' } : { word: room.kind === 'core' ? 'core socket' : 'open socket', cls: '' }; }
  if (isPuzzle(room.kind)) { const st = puzzleState(s, room); return st === 'ready' ? { word: 'ready', cls: '' } : st === 'live' ? { word: 'in play', cls: 'next' } : { word: st === 'won' ? 'solved' : 'failed', cls: st === 'won' ? 'dim' : 'hot', at: refillAt(s, room) }; }
  if (fightKind(room)) return isUp(s, room) ? { word: R.rare[room.id] ? '★ rare' : 'live', cls: R.rare[room.id] ? 'next' : 'hot' } : { word: 'cleared', cls: 'dim', at: backAt(s, room) };
  if (room.kind === 'cache' || room.kind === 'secret') return cacheFull(s, room) ? (room.mirror ? { word: 'mirror', cls: 'hot' } : { word: 'stocked', cls: '' }) : { word: 'empty', cls: 'dim', at: refillAt(s, room) };
  if (room.kind === 'vault') return opened(s, room) ? { word: 'open', cls: 'dim' } : R.visit?.keys.includes(room.id) ? { word: 'key fits', cls: 'next' } : { word: 'locked', cls: '' };
  if (room.kind === 'stash') return cacheFull(s, room) ? { word: 'stocked', cls: '' } : { word: 'empty', cls: 'dim', at: refillAt(s, room) };
  if (room.kind === 'purse') return cacheFull(s, room) ? { word: 'stocked', cls: '' } : { word: 'taken', cls: 'dim' };
  if (room.nook) return nookLive(s, room, R_th(s)) ? { word: room.log ? 'unread' : 'waiting', cls: 'next' } : { word: room.log ? 'read' : 'quiet', cls: 'dim' };
  if (room.kind === 'empty') return { word: s.rooms.cleared[room.id] ? 'empty' : '', cls: 'dim' };
  if (room.kind === 'rest') return restUsed(R, room) ? { word: 'rested', cls: 'dim' } : { word: '', cls: '' };
  return { word: '', cls: '' };
}

// ---------- the map ----------
// A chip's geometry, wide (the spine runs left to right) or tall (top to bottom, for phones: smaller chips, closer):
// the grid cell (w, h), the chip and its cut corners (nw, nh, ch), the icon's scale and top (ic, icY), the name plate
// and its type (plW, plH, plY, fs, ls), the respawn ring's radius (rr) and the skull's pixel (px).
const GEO = {
  wide: { w: 168, h: 150, nw: 112, nh: 92, ch: 10, ic: 1.7, icY: 13, plW: 88, plH: 17, plY: 62, fs: 10, ls: 1.2, rr: 13, px: 2.8, afs: 13 },
  tall: { w: 112, h: 128, nw: 96, nh: 84, ch: 9, ic: 1.45, icY: 13, plW: 84, plH: 16, plY: 55, fs: 10, ls: 0.6, rr: 10, px: 2.4, afs: 16 },
};
const PAD = 24; // around the grid: room for the badges that sit on a chip's edge
// Grid to pixels.
function frame(s, tall) {
  const G = GEO[tall ? 'tall' : 'wide'], d = depthOf(hereOf(s)), rooms = roomList(s).filter((r) => depthOf(r) === d), xs = rooms.map((r) => (tall ? -r.y : r.x)), ys = rooms.map((r) => (tall ? r.x : r.y));
  const x0 = Math.min(...xs), y0 = Math.min(...ys), cols = Math.max(...xs) - x0 + 1, rows = Math.max(...ys) - y0 + 1;
  const at = (r) => ({ x: ((tall ? -r.y : r.x) - x0) * G.w + G.w / 2, y: ((tall ? r.x : r.y) - y0) * G.h + G.h / 2 });
  return { at, G, width: cols * G.w, height: rows * G.h };
}
const distOf = (g, a, b) => { const d = { [a]: 0 }, q = [a]; while (q.length) { const x = q.shift(); if (x === b) return d[x]; for (const y of neighbours(g, x)) if (!(y in d)) { d[y] = d[x] + 1; q.push(y); } } return null; };
// The hunter's next room, when you can see it go there.
function huntStep(s) {
  const R = s.rooms, h = hunterOf(s), here = R.at;
  if (!h || h.down || !here) return null;
  const next = hunterNext(s, h), near = hunterSeen(s, h);
  return next && near && (seenOf(s, next) || classOf(s) === 'infiltrator') ? next : null;
}
const n1 = (v) => +v.toFixed(1);
// A room's look on the map: its kind's outline and hue (floorplan.css .look-*), so a room reads before its name does.
// An elite (a guard post, a wild elite) looks like an elite; a socket keeps its pins with a program in it.
const LOOKS = { down: 'down', up: 'hall', process: 'process', elite: 'elite', guard: 'elite', core: 'core', socket: 'socket', cache: 'cache', stash: 'cache', secret: 'cache', purse: 'cache', vault: 'vault', rest: 'rest', entry: 'hall', den: 'hall' };
const lookOf = (s, room) => (!known(s, room.id) || room.nook ? null : room.kind === 'socket' ? 'socket' : LOOKS[kindIcon(s, room)] || LOOKS[room.kind] || null);
// Its outline as a path, centred on (x, y): process (and anything without a look) the cut-corner chip; an elite deep
// bevels; the Core a point at the foot; a socket a bus slot's pins on both sides; a cache rounded; the vault square;
// the rest room deeply rounded; the entry and the den a hexagon.
// Kept by its arguments: the map draws every room's outline on every redraw, and they rarely move.
const CHIPS = new Map();
function chipD(look, x, y, hw, hh, c) {
  const k = `${look}|${x}|${y}|${hw}|${hh}|${c}`;
  let d = CHIPS.get(k);
  if (d === undefined) { if (CHIPS.size > 2000) CHIPS.clear(); CHIPS.set(k, (d = chipPath(look, x, y, hw, hh, c))); }
  return d;
}
function chipPath(look, x, y, hw, hh, c) {
  const P = (pts) => 'M' + pts.map(([a, b]) => `${n1(a)} ${n1(b)}`).join('L') + 'Z';
  const L = x - hw, T = y - hh, R = x + hw, B = y + hh;
  const round = (r) => `M${n1(L + r)} ${n1(T)}H${n1(R - r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(R)} ${n1(T + r)}V${n1(B - r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(R - r)} ${n1(B)}H${n1(L + r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(L)} ${n1(B - r)}V${n1(T + r)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(L + r)} ${n1(T)}Z`;
  const cut = (k) => P([[L + k, T], [R - k, T], [R, T + k], [R, B - k], [R - k, B], [L + k, B], [L, B - k], [L, T + k]]);
  if (look === 'elite') return cut(c * 2.4);
  if (look === 'core') return P([[L + c, T], [R - c, T], [R, T + c], [R, B - c * 1.6], [x, B + c * 0.6], [L, B - c * 1.6], [L, T + c]]);
  if (look === 'socket') {
    const t = c / 2, pin = (side) => [1, 2, 3, 4].flatMap((i) => { const py = T + (i * 2 * hh) / 5, e = side > 0 ? R : L; return [[e, py - 4], [e + side * t, py - 4], [e + side * t, py + 4], [e, py + 4]]; });
    return P([[L, T], [R, T], ...pin(1), [R, B], [L, B], ...pin(-1).reverse()]);
  }
  if (look === 'cache') return round(c * 1.4);
  if (look === 'vault') return P([[L, T], [R, T], [R, B], [L, B]]);
  if (look === 'rest') return round(c * 2.6);
  if (look === 'hall') return P([[L + c, T], [R - c, T], [R, y], [R - c, B], [L + c, B], [L, y]]);
  return cut(c);
}
const hashOf = (str) => { let x = 7; for (const c of str) x = (x * 31 + c.charCodeAt(0)) % 233280; return x; };
// A hop's trace bows out; a Tunnel's arc, from the entry to its room, bows a little less.
const hopC = (p, q) => ({ x: n1((p.x + q.x) / 2 + (q.y - p.y) * 0.35), y: n1((p.y + q.y) / 2 - (q.x - p.x) * 0.35) });
const hopD = (p, q) => { const c = hopC(p, q); return `M${p.x} ${p.y} Q${c.x} ${c.y} ${q.x} ${q.y}`; };
const tunnelD = (e, t) => `M${e.x} ${e.y} Q${n1((e.x + t.x) / 2 + (t.y - e.y) * 0.3)} ${n1((e.y + t.y) / 2 - (t.x - e.x) * 0.3)} ${t.x} ${t.y}`;
// A Router's one-way link (floorplan.mjs oneWay): a chevron at the trace's middle, pointing the way it runs.
function oneWayMark(g, a, b, p, q) {
  const w = (g.oneway || []).find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (!w) return '';
  const [f, t] = w[0] === a ? [p, q] : [q, p], ang = (Math.atan2(t.y - f.y, t.x - f.x) * 180) / Math.PI;
  return `<g class="fp-oneway" transform="translate(${n1((p.x + q.x) / 2)} ${n1((p.y + q.y) / 2)}) rotate(${n1(ang)})"><title>One-way: this link only runs the way it points, for you and the hunter.</title><path d="M-5 -7L4 0L-5 7"/></g>`;
}
// The trace a step from one room into the next runs along, for the step's effect (travelfx.mjs): its path as the map
// draws it, whether you walk it backwards (rev), both rooms' centres and a chip's half size. Null when no trace joins them.
export function stepPath(s, from, to, tall) {
  const g = s.rooms?.graph;
  if (!g?.rooms[from] || !g.rooms[to]) return null;
  const { at, G } = frame(s, tall), hw = G.nw / 2, hh = G.nh / 2, a = at(g.rooms[from]), b = at(g.rooms[to]);
  const link = linksOf(g).find(([x, y]) => (x === from && y === to) || (x === to && y === from));
  if (link) {
    const [x, y] = link, p = at(g.rooms[x]), q = at(g.rooms[y]), hop = (g.hops || []).some(([u, v]) => (u === x && v === y) || (u === y && v === x));
    return { d: hop ? hopD(p, q) : `M${p.x} ${p.y} L${q.x} ${q.y}`, rev: x !== from, a, b, hw, hh };
  }
  const tun = tunnelOf(s);
  if (tun && ((from === g.entry && to === tun) || (from === tun && to === g.entry))) {
    const e = at(g.rooms[g.entry]), t = at(g.rooms[tun]);
    return { d: tunnelD(e, t), rev: from !== g.entry, a, b, hw, hh };
  }
  return null;
}
// ---------- the Door (away.mjs, r13-away-stop B) ----------
// A bar across the door from room a into room b (b's edge, on their link).
function doorBar(p, q, G, cls) {
  const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const cut = Math.min(Math.abs(ux) > 1e-3 ? G.nw / 2 / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-3 ? G.nh / 2 / Math.abs(uy) : 1e9) + 8;
  const cx = q.x - ux * cut, cy = q.y - uy * cut, h = 9;
  return `<line class="${cls}" x1="${n1(cx - uy * h)}" y1="${n1(cy + ux * h)}" x2="${n1(cx + uy * h)}" y2="${n1(cy - ux * h)}"/>`;
}
// Where a walk stopped before danger: the room ringed red, a bar across its door, and a small card at the door (what
// holds it, Walk in, Jack out), until you act.
function doorSvg(s, at, G, box) {
  const R = s.rooms, g = R.graph, stop = AW.stopOf(s), r = stop?.room && g.rooms[stop.room];
  if (!r || !R.at) return '';
  const p = at(r), label = AW.labelOf(r), bare = label.replace(/^(an?|the) /, ''), W = 300;
  const right = p.x + G.nw / 2 + 12 + W <= box[2] ? p.x + G.nw / 2 + 12 : p.x - G.nw / 2 - 12 - W; // at the door's right, else its left
  const bar = neighbours(g, r.id).includes(R.at) ? doorBar(at(g.rooms[R.at]), p, G, 'fp-sw-bar') : '';
  const tip = `Stopped: Your walk stopped next door: ${label} holds ${r.path}.\n▸ Walk in, or jack out with your pack.`;
  return `<g class="fp-door-g"><rect class="fp-sw-ring hot" x="${n1(p.x - G.nw / 2 - 5)}" y="${n1(p.y - G.nh / 2 - 5)}" width="${n1(G.nw + 10)}" height="${n1(G.nh + 10)}" rx="4"/>${bar}<foreignObject class="fp-door-fo" x="${n1(right)}" y="${n1(p.y - 36)}" width="${W}" height="72"><div xmlns="http://www.w3.org/1999/xhtml" class="fp-door" title="${esc(tip)}" data-tt-kind="Stop before danger"><div class="h"><i class="sq"></i><b>${esc(r.path)}</b>${r.path.toLowerCase().includes(bare) ? '' : `<span>${esc(bare)}</span>`}</div><div class="b"><button type="button" class="btn small fp-in" data-rooms="go" data-arg="${esc(r.id)}">Walk in</button><button type="button" class="btn small hot-btn" data-rooms="jackout">Jack out</button></div></div></foreignObject></g>`;
}
let lastStep = null; // the room you were last drawn in, and when you left the one before (the pool's fade)
function mapSvg(s, tall) {
  const R = s.rooms, g = R.graph, { at, G, width, height } = frame(s, tall), here = R.at, h = hunterOf(s);
  const reach = new Set([...exits(s), retreat(s)].filter(Boolean).map((x) => x.id)), walked = R.visit?.walked || {};
  const deep = depthOf(hereOf(s)), shown = (id) => !!seenOf(s, id) && depthOf(g.rooms[id]) === deep, found = (id) => known(s, id); // one depth at a time (depths.mjs)
  // A Patroller's beat, once you've seen any room of it (an Infiltrator sees all of it): its traces' beds run red.
  const beat = new Set();
  if (g.route && (classOf(s) === 'infiltrator' || g.route.some(found))) {
    const ids = g.ping ? g.route : [...g.route, g.route[0]];
    for (let i = 1; i < ids.length; i++) beat.add([ids[i - 1], ids[i]].sort().join('|'));
  }
  // Traces: a dark bed and a thin line between two rooms on the map. Out of your room (an exit, known or not), amber
  // and flowing over a faint wider glow; any other link to an unknown room, dotted. A hop (a Relay's) bows out.
  const lines = linksOf(g).filter(([a, b]) => shown(a) && shown(b)).map(([a, b]) => {
    const p = at(g.rooms[a]), q = at(g.rooms[b]), hop = (g.hops || []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    const live = !!here && ((a === here && reach.has(b)) || (b === here && reach.has(a))), fog = !live && (!found(a) || !found(b)), trod = R.at && walked[a] && walked[b];
    const d = hop ? hopD(p, q) : '';
    const shape = (cls) => (hop ? `<path class="${cls}" d="${d}"/>` : `<line class="${cls}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`);
    const out = shape(`fp-bed${beat.has([a, b].sort().join('|')) ? ' beat' : ''}`) + (live ? shape('fp-under') : '') + shape(`fp-link ${fog ? 'fog' : live ? 'live' : trod ? 'walked' : 'seen'}${hop ? ' hop' : ''}`)
      + (live ? flowSvg(hop ? quadPts(p, hopC(p, q), q) : [p, q], 'fp-flow', 14, { id: tall ? 't' : 'w' }) : '') + oneWayMark(g, a, b, p, q);
    return revealing(s, a) || revealing(s, b) ? `<g class="reveal">${out}</g>` : out; // a hidden room's trace fades in with it
  }).join('');
  // A Tunnel's link to the entry (a program, R2): a dashed amber arc, yours to walk free; the hunter never takes it.
  const tun = tunnelOf(s), tg = tun && shown(tun) && shown(g.entry) ? [at(g.rooms[g.entry]), at(g.rooms[tun])] : null;
  const tunnel = tg ? `<path class="fp-tunnel" d="${tunnelD(tg[0], tg[1])}"><title>Tunnel: a free step to the entry</title></path>` : '';
  // The hunter's next step: one red dashed arrow, bowed off the trace, from its room into the next; the Exfil's, amber.
  const next = huntStep(s), exfil = exfilShown(s), flee = exfilStep(s);
  let arrow = next ? routeSvg(at(g.rooms[h.at]), at(g.rooms[next]), G, '', tall) : '';
  if (flee) arrow += routeSvg(at(g.rooms[exfil.at]), at(g.rooms[flee]), G, 'exfil', tall);
  // A thread's file walking here (threads.mjs): an amber dashed arrow into the room it walks into next.
  const files = filesHere(s);
  for (const f of files) if (f.next && shown(f.at) && shown(f.next)) arrow += routeSvg(at(g.rooms[f.at]), at(g.rooms[f.next]), G, 'exfil', tall);
  // Out of sight but within two rooms: the room at the edge of your fog is ringed red (the one between, nearest you).
  let near = null;
  if (h && !h.down && here && !hunterSeen(s, h)) {
    const d = distOf(g, here, h.at);
    if (d != null && d <= 2) near = neighbours(g, h.at).filter((id) => shown(id) && id !== here).sort((a, b) => (distOf(g, here, a) ?? 9) - (distOf(g, here, b) ?? 9))[0] || null;
  }
  // A rival's whole route, a red dotted trace from its room to where it's going (rivals.mjs: it shows through the fog).
  const rv = rivalOf(s), route = rv ? routeOf(s, rv) : [];
  const trail = route.length > 1 ? `<polyline class="fp-rv-route" points="${route.map((id) => { const p = at(g.rooms[id]); return `${p.x},${p.y}`; }).join(' ')}"/>` : '';
  // A run card's way (runcards.mjs): the courier's route to its drop, violet dots; the pack's way to you, red dashes.
  const line = (ids, cls) => (ids.length > 1 ? `<polyline class="${cls}" points="${ids.map((id) => { const p = at(g.rooms[id]); return `${p.x},${p.y}`; }).join(' ')}"/>` : '');
  const cardWay = line(escortRoute(s), 'fp-cr-route') + line(packRoute(s), 'fp-pk-route');
  const ctx = { reach, next, near, G, marks: net(s, 'marks') || {}, th: R_th(s), bl: net(s, 'blips') || {}, files, rv, mt: meetingsOf(s, isUp), dd: deadOf(s, isUp) };
  ctx.pp = (room) => (R.world && WORLD.people ? (WORLD.people(s, room) || []).filter((h) => runnerOf(s, h)) : []); // runners standing in a room (SPRAWL-00)
  const rooms = roomList(s).filter((r) => shown(r.id)).map((room) => roomSvg(s, room, at(room), ctx)).join('');
  const bits = here ? bitsSvg(at(g.rooms[here]), G, here) : '';
  // Fit (the designer's pick, a desktop and a phone): the view fits the rooms you've found, so it starts close and
  // widens as you walk.
  // *Widen*: a rival's race (its room, its route, the vault) and a hunter pack's way count as found, so the view eases
  // out once to hold them (app.js easeRooms).
  const wide = new Set([...route, ...packRoute(s), ...(vaultCardOf(s) ? [vaultCardOf(s).room] : [])]); // an Open vault's vault too
  const fit = roomList(s).filter((r) => (shown(r.id) && (R.drawn || found(r.id))) || wide.has(r.id)).map(at); // half cleared: the whole map drawn, and taken in (*Unfold*)
  const fx = G.nw / 2 + 80, fy = G.nh / 2 + 80, box = fit.length
    ? [Math.max(-PAD, Math.min(...fit.map((p) => p.x)) - fx), Math.max(-PAD, Math.min(...fit.map((p) => p.y)) - fy), Math.min(width + PAD, Math.max(...fit.map((p) => p.x)) + fx), Math.min(height + PAD, Math.max(...fit.map((p) => p.y)) + fy)]
    : [-PAD, -PAD, width + PAD, height + PAD];
  const vw = n1(box[2] - box[0]), vh = n1(box[3] - box[1]), vb = `${n1(box[0])} ${n1(box[1])} ${vw} ${vh}`;
  // The floor's material under it all (ground.mjs), clear of every room and link shown.
  const ground = groundSvg(R.floor, { id: tall ? 't' : 'w', rooms: roomList(s).filter((r) => shown(r.id)).map(at), links: linksOf(g).filter(([a, b]) => shown(a) && shown(b)).map(([a, b]) => [at(g.rooms[a]), at(g.rooms[b])]),
    box: { w: G.nw + 26, h: G.nh + 26, link: 24 }, cx: width / 2, cy: height / 2, rx: width / 2 + G.w * 0.9, ry: height / 2 + G.h * 0.9 });
  // The floor's light round your room (*Carried*), fading up where you arrive.
  const visit = `${R.id}:${R.visits}`, t = now();
  if (!lastStep || lastStep.visit !== visit) lastStep = { visit, here, prev: null, t: -Infinity };
  else if (lastStep.here !== here) lastStep = { visit, here, prev: lastStep.here, t };
  const pool = here ? poolSvg(R.floor, { id: tall ? 't' : 'w', rooms: roomList(s).filter((r) => shown(r.id)).map(at), links: linksOf(g).filter(([a, b]) => shown(a) && shown(b)).map(([a, b]) => [at(g.rooms[a]), at(g.rooms[b])]),
    box: { w: G.nw + 26, h: G.nh + 26, link: 24 }, size: { w: G.nw, h: G.nh }, here: at(g.rooms[here]), prev: lastStep.prev && g.rooms[lastStep.prev] ? at(g.rooms[lastStep.prev]) : null, since: t - lastStep.t }) : '';
  return `<svg class="fp-svg ${tall ? 'tall' : 'wide'}" viewBox="${vb}" data-vb="${vb}" width="${vw}" height="${vh}" preserveAspectRatio="xMidYMid meet" style="--w:${vw}px;--h:${vh}px" role="group" aria-label="Room map of ${esc(R.name)}">${ground}${pool}${lines}${tunnel}${trail}${cardWay}${rooms}${arrow}${doorSvg(s, at, G, box)}${bits}</svg>`;
}
// A dashed arrow, bowed off the trace, from one room into the next (the hunter's red, the Exfil's amber).
function routeSvg(p, q, G, kind, tall) {
  const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len, ny = dx / len;
  if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; } // over the top of a row, down the left of a column (the respawn ring is on the right)
  // It leaves the chip from the face on the bow's side (beside the skull) and lands on the same face of the next.
  const ux = dx / len, uy = dy / len, along = Math.abs(ux) > Math.abs(uy) ? G.nw / 2 : G.nh / 2, ext = Math.abs(ny) > Math.abs(nx) ? G.nh / 2 : G.nw / 2;
  const bow = Math.min(48, Math.max(28, len * 0.22)), cx = n1((p.x + q.x) / 2 + nx * (ext + bow)), cy = n1((p.y + q.y) / 2 + ny * (ext + bow));
  const a = { x: n1(p.x + ux * along * 0.45 + nx * (ext + 4)), y: n1(p.y + uy * along * 0.45 + ny * (ext + 4)) }, b = { x: n1(q.x - ux * along * 0.45 + nx * (ext + 7)), y: n1(q.y - uy * along * 0.45 + ny * (ext + 7)) };
  return `<path class="fp-route${kind ? ' ' + kind : ''}" d="M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}" marker-end="url(#fp-arrow${kind ? '-' + kind : ''})"/>`
    + flowSvg(quadPts(a, { x: cx, y: cy }, b), `fp-flow route${kind ? ' ' + kind : ''}`, 14, { wrap: 'fp-route-flow', id: tall ? 't' : 'w' }); // its dashes, flowing (flowfx.mjs); the path keeps the arrowhead
}
// The Exfil: a gold archive with an upload arrow in a small dark badge (filled gold once it's cornered).
const exfilSvg = (cx, cy, k, cornered) => `<g class="fp-exfil${cornered ? ' cornered' : ''}" transform="translate(${n1(cx - 10 * k)} ${n1(cy - 10 * k)}) scale(${k})"><rect class="bg" x="0" y="0" width="20" height="20" rx="2"/><use href="#fp-i-archive" x="1.5" y="1.5" width="17" height="17"/></g>`;
// A rival's lineup under its room: a numbered red chip for each fight, struck once beaten.
function lineupSvg(s, v, cx, y) {
  const n = v.fights, w = 16, gap = 4, x0 = cx - (n * w + (n - 1) * gap) / 2;
  return `<g class="fp-rv-lineup">${Array.from({ length: n }, (_, i) => { const x = n1(x0 + i * (w + gap)), done = i < v.fight; return `<g class="${done ? 'done' : i === v.fight ? 'next' : ''}"><rect x="${x}" y="${n1(y)}" width="${w}" height="14" rx="2"/><text x="${n1(x + w / 2)}" y="${n1(y + 10.5)}" text-anchor="middle">${i + 1}</text>${done ? `<line x1="${x}" y1="${n1(y + 14)}" x2="${n1(x + w)}" y2="${n1(y)}"/>` : ''}</g>`; }).join('')}</g>`;
}
// A rival's tooltip, lean: its name, kind and level (and your record), the race as numbers, its lineup, the answer.
function rivalTip(s, v) {
  const P = rivalP(v), m = memoryOf(s, v.id), race = raceOf(s, v);
  return [`${P.name}: Rival · ${crewName(v)} · level ${v.level}${m.met ? ` · ${m.won}–${m.lost}` : ''}`,
    race ? `To the vault: ${race.it} · you ${race.you ?? '?'}` : 'Has the files · heading out',
    `${v.fights} fights back to back · no key`,
    '▸ Win: their pack, and the vault if open.'].join('\n');
}
// The 1s and 0s drifting off the room you're in: they start just outside its edge and drift 14 to 32 out.
function bitsSvg(p, G, id) {
  let seed = hashOf(id);
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, hw = G.nw / 2, hh = G.nh / 2;
  let out = '<g class="fp-bits" aria-hidden="true">';
  for (let i = 0; i < 12; i++) {
    const a = rnd() * Math.PI * 2, e = Math.min(hw / Math.max(1e-3, Math.abs(Math.cos(a))), hh / Math.max(1e-3, Math.abs(Math.sin(a)))) + 7, d = 14 + rnd() * 18;
    out += `<text x="${n1(p.x + Math.cos(a) * e)}" y="${n1(p.y + Math.sin(a) * e + 3)}" text-anchor="middle" style="--dx:${n1(Math.cos(a) * d)}px;--dy:${n1(Math.sin(a) * d)}px;--d:${(-rnd() * 2.6).toFixed(2)}s;--t:${(2.2 + rnd() * 1.2).toFixed(2)}s">${rnd() < 0.5 ? '0' : '1'}</text>`;
  }
  return out + '</g>';
}
// The hunter: a glitched red pixel skull (11×9: eye sockets, a nose gap, teeth; the jaw rows knocked sideways, a dark
// scanline through it, a couple of stray pixels) in a small dark badge.
const SKULL = ['..1111111..', '.111111111.', '11111111111', '11...1...11', '11...1...11', '11111111111', '.1111.1111.', '..1111111..', '..1.1.1.1..'];
const skulls = {};
// The dead runner tab's skull: the hunter's shape, one unit a pixel, dark on the tab.
let deadD = '';
const deadSkull = (x, y) => { if (!deadD) SKULL.forEach((row, j) => [...row].forEach((c, i) => { if (c === '1') deadD += `M${i} ${j}h1v1h-1z`; })); return `<path class="sk" transform="translate(${n1(x)} ${n1(y)})" d="${deadD}"/>`; };
function skullSvg(cx, cy, px, asleep) {
  if (!skulls[px]) {
    const shift = { 7: 1, 8: -1 };
    let d = '';
    SKULL.forEach((row, j) => [...row].forEach((c, i) => { if (c === '1') d += `M${n1((i + (shift[j] || 0)) * px)} ${n1(j * px)}h${px}v${px}h-${px}z`; }));
    skulls[px] = `<rect class="bg" x="-4" y="-4" width="${n1(11 * px + 8)}" height="${n1(9 * px + 8)}" rx="2"/><path class="px" d="${d}"/>`
      + `<rect x="-3" y="${n1(6.55 * px)}" width="${n1(11 * px + 6)}" height="1.4" fill="#140503"/><rect x="${n1(7.5 * px)}" y="${n1(0.4 * px)}" width="${n1(4 * px)}" height="${n1(0.5 * px)}" fill="#ffd2c8" opacity=".85"/><rect class="px" x="${n1(-1 * px)}" y="${n1(2.4 * px)}" width="${n1(2 * px)}" height="${n1(0.5 * px)}" opacity=".6"/>`;
  }
  return `<g class="fp-skull${asleep ? ' asleep' : ''}" transform="translate(${n1(cx - 5.5 * px)} ${n1(cy - 4.5 * px)})">${skulls[px]}</g>`;
}
// A name plate's type: its letter-spacing (then its size) gives way so a long name fits the plate.
function plateType(name, G) {
  const room = G.plW - 8, cw = 0.6, n = name.length;
  if (n * (G.fs * cw + G.ls) <= room) return { fs: G.fs, ls: G.ls };
  if (n * G.fs * cw <= room) return { fs: G.fs, ls: n1(room / n - G.fs * cw) };
  return { fs: n1(room / n / cw), ls: 0 };
}
const tagW = (t) => 18 + t.length * 6;
// A hidden room that just opened (floorplan.mjs revealSecret): its chip fades in the first time the map draws it this
// visit, and only then (a view's memory, never saved).
const REVEALED = new Map();
function revealing(s, id) {
  if (!s.rooms?.visit?.revealed?.includes(id)) return false;
  const k = `${s.rooms.id}:${s.rooms.visits}:${id}`, t = now();
  if (!REVEALED.has(k)) REVEALED.set(k, t);
  return t - REVEALED.get(k) < 1600;
}
// A runner fighting in a room (runners.mjs meetingOf): the tooltip's lines.
// A crashed runner in it (runners.mjs deadOf, R3).
// Runners standing in it, between jobs (SPRAWL-00).
const standTip = (s, room, hs) => `${hs.join(' and ')} ${hs.length === 1 ? 'is' : 'are'} here between jobs.${s.rooms.at === room.id ? '' : `\n▸ Walk in to meet ${hs.length === 1 ? 'them' : 'them all'}.`}`;
const deadRoomTip = (d) => `The runner ${d.r.handle} crashed here.\n▸ Win the room to pull them out.`;
const runnerRoomTip = (s, m) => `The runner ${m.r.handle} is fighting it, at ${Math.round(m.sig * 100)}% Integrity.${s.rooms.at === m.room.id ? '' : '\n▸ Walk in to help.'}`;
// Your hired runners on this run: { name, sig, max, r } (crew.mjs; not a runner you're only helping).
function crewWith(s) {
  if (!s.rooms?.world) return [];
  return matesOf(s).filter((m) => m.runner && !m.helpSig && !m.guest).map((m) => ({ name: m.who, sig: mateSignal(s, m), max: maxSig(m), r: runnerOf(s, m.who) })).filter((m) => m.r);
}
function roomSvg(s, room, p, { reach, next, near, G, marks, th = {}, bl = {}, files = [], rv = null, mt = [], dd = null, pp = null }) {
  const R = s.rooms, g = R.graph, kind = known(s, room.id), h = hunterOf(s);
  const look = lookOf(s, room);
  const sock = kind && isSocket(s, room) && socketOpen(s, room), prog = sock ? programIn(s, room.id) : null; // an open socket (a held server's Core too) and what runs in it
  const here = R.at === room.id, can = reach.has(room.id), fight = kind && fightKind(room) && !sock, up = fight && isUp(s, room), down = fight && !up;
  const hunted = hunterSeen(s) && h.at === room.id;
  const sealed = kind && room.kind === 'core' && !coreOpen(s);
  const stocked = STOCKED.includes(room.kind);
  const exfil = exfilShown(s)?.at === room.id;
  const full = kind && stocked && cacheFull(s, room), empty = kind && stocked && !full;
  const used = empty || (kind && room.kind === 'rest' && restUsed(R, room)) || (kind && room.kind === 'vault' && opened(s, room));
  const live = up || (full && !!room.mirror);
  const denEdge = kind && g.hunter === 'track' && g.den && neighbours(g, g.den).includes(room.id) && h && !h.awake && !h.down;
  // Its colour: you, a live threat, used up (or a plain room you've cleared), or something there for you.
  const tone = here ? 'you' : !kind ? 'fog' : room.nook ? (nookLive(s, room, th) ? 'amber' : 'gray') : live ? 'hot' : down || used || (['entry', 'junction', 'den', 'empty'].includes(room.kind) && R.cleared[room.id]) ? 'gray' : 'amber';
  const cls = ['fp-room', revealing(s, room.id) ? 'reveal' : '', `k-${kind ? room.kind : 'fog'}`, `t-${tone}`, prog ? `prog p-${prog}` : sock ? 'open' : '', prog && socketOff(s, room) ? 'off' : '', here ? 'here' : can ? 'reach' : kind ? 'seen' : 'shape', up ? 'up' : '', down ? 'down' : '', used ? 'used' : '', room.mirror && kind ? 'mirror' : '', sealed ? 'sealed' : '', hunted ? 'hunted' : '', look ? `look-${look}` : '', kind && room.windfall ? 'windfall' : '', kind && room.kind === 'down' && !across(g, room) ? 'shut' : ''].filter(Boolean).join(' ');
  // A room you can walk into walks on one click (Enter too); any other room on the map opens its pop-up.
  const attrs = can ? ` data-rooms="go" data-arg="${esc(room.id)}" tabindex="0" role="button"` : ` data-fp-sel="${esc(room.id)}" tabindex="0" role="button" aria-haspopup="dialog"`;
  const hw = G.nw / 2, hh = G.nh / 2, x0 = n1(p.x - hw), y0 = n1(p.y - hh), d = chipD(look, p.x, p.y, hw, hh, G.ch), ring = chipD(look, p.x, p.y, hw + 5, hh + 5, G.ch + 2);
  // Runners in it, only on a room you've found (as the network map keeps its diamonds off a ?).
  const meet = (kind && mt.find((m) => m.room.id === room.id)) || null, dead = kind && dd?.room.id === room.id ? dd : null, met = !kind || meet || dead ? [] : pp?.(room) || [];
  let out = `<g class="${cls}" data-room="${esc(room.id)}"${attrs} title="${esc(tileTip(s, room, marks) + (meet ? '\n' + runnerRoomTip(s, meet) : '') + (dead ? '\n' + deadRoomTip(dead) : '') + (met.length ? '\n' + standTip(s, room, met) : ''))}" aria-label="${esc(kind ? labelOf(s, room) : 'Unknown room')}">`;
  // You: a soft teal glow and a pulsing outline. The hunter just out of sight next door: a red pulse.
  if (here) out += `<path class="fp-you-glow" d="${d}" filter="url(#fp-glow)"/><path class="fp-you-ring" d="${d}"/>`;
  const rival = rv?.at === room.id;
  if (rival) out += `<path class="fp-rv-ring" d="${ring}"/>`;
  // A run card here (runcards.mjs): the lit surge room, the pack's room, the courier's room and its drop.
  const surge = surgeAt(s, room.id), pk = packOf(s)?.at === room.id ? packOf(s) : null, cr = escortOf(s), crHere = cr?.at === room.id, drop = cr?.dest === room.id;
  if (surge || pk) out += `<path class="fp-card-ring ${pk ? 'pack' : 'surge'}" d="${ring}"/>`;
  if (near === room.id) out += `<path class="fp-near" d="${chipD(look, p.x, p.y, hw + 9, hh + 9, G.ch + 4)}" title="${esc(`${huntName(h)}: Is in a room next to this one, just out of sight.`)}"/>`; // a dashed ring outside its outline; it swells once with each step it takes (app.js), then holds still
  const after = !kind && ((rv && room.id === g.vaults[0]) || openVaultAt(s, room.id)); // the vault a rival is after, or an Open vault, shows through the fog
  if (after) { const sz = n1(24 * G.ic); out += `<path class="fp-body" d="${d}"/><use class="fp-icon fp-rv-vault" href="#fp-i-vault" x="${n1(p.x - sz / 2)}" y="${n1(p.y - sz / 2)}" width="${sz}" height="${sz}"/>`; }
  else if (!kind) out += `<path class="fp-body" d="${d}"/><text class="fp-q" x="${p.x}" y="${n1(p.y + 8)}" text-anchor="middle">?</text>`;
  else {
    // The chip, its hairline, the icon (the largest thing on it) and the name plate under it, centred as one block.
    const sz = n1(24 * G.ic), name = (room.kind === 'socket' && prog ? PROGRAMS[prog].name : plateOf(s, room)).toUpperCase(), t = plateType(name, G);
    out += `<g filter="url(#fp-shadow)"><path class="fp-body" d="${d}"/></g><path class="fp-hair" d="${chipD(look, p.x, p.y, hw * 0.9, hh * 0.9, G.ch * 0.9)}"/>`;
    // A Stash is a minor thing: a smaller mark, lower on the chip.
    const isz = room.kind === 'purse' ? n1(sz * 0.62) : sz, iy = room.kind === 'purse' ? n1(y0 + G.icY + (sz - isz) * 0.7) : n1(y0 + G.icY);
    out += `<use class="fp-icon" href="#fp-i-${iconOf(s, room)}" x="${n1(p.x - isz / 2)}" y="${iy}" width="${isz}" height="${isz}"${tone === 'gray' || room.kind === 'empty' ? '' : ' filter="url(#fp-glow)"'}/>`;
    out += `<rect class="fp-plate" x="${n1(p.x - G.plW / 2)}" y="${n1(y0 + G.plY)}" width="${G.plW}" height="${G.plH}" rx="1"/><text class="fp-name" x="${p.x}" y="${n1(y0 + G.plY + G.plH / 2 + t.fs * 0.36)}" text-anchor="middle" font-size="${t.fs}" letter-spacing="${t.ls}">${esc(name)}</text>`;
  }
  // An Open vault (the *Shutters*): two hatched red doors close over the vault from its sides, an eighth a move, and
  // meet when it locks. Drawn where they stood a move ago, then slid on (--k0 to --k).
  const ov = openVaultAt(s, room.id) || (kind && sealedVault(s, room.id));
  if (ov) {
    const N = RUNCARD.vault.moves, k = ov.sealed ? 1 : (N - ov.left) / N, k0 = ov.sealed ? 1 : Math.max(0, k - 1 / N), half = n1(G.nw / 2 - 4), top = n1(y0 + 6), h = n1(G.nh - 12);
    out += `<g class="fp-shut${ov.sealed ? ' sealed' : ''}" style="--k0:${k0};--k:${k};--e:${half}px" title="${esc(cardTip(s, ov))}"><rect class="door l" x="${n1(p.x - half)}" y="${top}" width="${half}" height="${h}"/><rect class="door r" x="${n1(p.x)}" y="${top}" width="${half}" height="${h}"/><line class="edge l" x1="${n1(p.x - half)}" y1="${top}" x2="${n1(p.x - half)}" y2="${n1(top + h)}"/><line class="edge r" x1="${n1(p.x + half)}" y1="${top}" x2="${n1(p.x + half)}" y2="${n1(top + h)}"/></g>`;
  }
  // Top left: the tags.
  const tags = [];
  if (kind) {
    if (look === 'elite') tags.push(['', 'elite', 'rank', 'Elite. A tougher virus, worth more for the kill.']);
    if (room.kind === 'guard' && room.key && !R.opened[room.key] && !R.visit?.keys.includes(room.key)) tags.push(['KEY', 'key']);
    if (room.kind === 'vault' && !opened(s, room)) tags.push(R.visit?.keys.includes(room.id) ? ['KEY FITS', 'key'] : ['LOCKED', 'lock']);
    if (sealed) tags.push(['SEALED', 'hot']);
    if (up && R.rare[room.id]) tags.push(['★', 'rare']);
    if (up && R.orphan?.[room.id]) tags.push(['◌', 'orphan', null, ORPHAN_TIP]);
    const gap = up && !room.mirror ? (fightOf(s, room).level || 0) - hackerLevel(s) : 0; // its virus above your level: ▲n
    if (gap > 0) tags.push([`▲${gap}`, `lvup ${upCon(gap)}`, null, `Level ${fightOf(s, room).level}: ${gap} ${gap === 1 ? 'level' : 'levels'} above you.`]);
    const ob = objOf(s, room);
    if (ob) tags.push([OBJECTIVES[ob].n ? String(OBJECTIVES[ob].n) : '', 'obj', OBJ_ICON[ob], `${OBJECTIVES[ob].name}: ${objectiveLine(ob)}`]);
    if (denEdge) tags.push(['WAKES', 'hot']);
    if (room.kind === 'nest') tags.push(['NEST', 'rare']);
    if (room.rule && up) tags.push([DEEP_RULES[room.rule].plate, 'hot', null, `${DEEP_RULES[room.rule].name}: ${ruleLine(room.rule, depthOf(room))}`]); // a depth's room (depths.mjs)
    if (room.windfall && full) tags.push(['WINDFALL', 'rare', null, windTip()]);
    if (room.kind === 'down' && !across(g, room)) tags.push(['NEXT REBOOT', 'lock', null, 'Way down: Opens with the next reboot.']);
    if (isPuzzle(room.kind)) { const st = puzzleState(s, room); if (st === 'live') tags.push(['IN PLAY', 'rare']); else if (st === 'won') tags.push(['SOLVED', 'done']); else if (st === 'lost') tags.push(['FAILED', 'hot']); }
  }
  const race = rv && room.id === g.vaults[0] ? raceOf(s, rv) : null; // the race on the vault: your rooms to it, and the rival's
  if (race) tags.push([`YOU ${race.you ?? '?'}`, 'race-you'], [`${rv.id} ${race.it}`, 'race-it']);
  let tx = x0 - 6;
  for (const [t, c, icon, tip] of tags) { // a tag with an icon (an objective's): the icon, then its number
    const big = c === 'elite', w = t ? tagW(t) + (icon ? 10 : 0) : big ? 24 : 18, h = big ? 22 : 16, is = big ? 18 : 10; // an icon alone (a Backup's, a Clean run's); an elite's rank larger
    out += `<g class="fp-tag ${c}"${tip ? ` title="${esc(tip)}"` : ''}><rect x="${n1(tx)}" y="${n1(y0 - h / 2)}" width="${w}" height="${h}" rx="2"/>${icon ? `<use href="#fp-i-${icon}" x="${n1(tx + (t ? 4 : (w - is) / 2))}" y="${n1(y0 - is / 2)}" width="${is}" height="${is}"/>` : ''}<text x="${n1(tx + w / 2 + (icon ? 5 : 0))}" y="${n1(y0 + 3.5)}" text-anchor="middle">${t}</text></g>`;
    tx += w + 4;
  }
  // Top centre: YOU, and the hunter's skull (beside YOU when it's on you).
  if (here) { const ux = n1(Math.max(p.x, tx + 20)); out += `<g class="fp-you-tab"><rect x="${n1(ux - 20)}" y="${n1(y0 - 9)}" width="40" height="16" rx="2"/><text x="${ux}" y="${n1(y0 + 3)}" text-anchor="middle">YOU</text></g>`; tx = ux + 24; }
  // Your hired crew, with you (the *Count*): a paper-white tab each beside YOU, their Integrity under it.
  if (here) for (const m of crewWith(s)) { const w = tagW(m.name) + 4, rx = n1(tx); out += `<g class="fp-rn-tab mate" title="${esc(`${m.name}: with you. ${m.sig}/${m.max} Integrity.`)}"><rect x="${rx}" y="${n1(y0 - 9)}" width="${w}" height="16" rx="2"/><text x="${n1(rx + w / 2)}" y="${n1(y0 + 3)}" text-anchor="middle">${esc(m.name)}</text><rect class="sig" x="${rx}" y="${n1(y0 + 9)}" width="${w}" height="3"/><rect class="sig fill" x="${rx}" y="${n1(y0 + 9)}" width="${n1((w * m.sig) / m.max)}" height="3"/></g>`; tx = rx + w + 4; }
  const cardTab = (t, cls, tip) => { const w = tagW(t) + 4, rx = n1(Math.max(p.x - w / 2, tx + 2)); tx = rx + w + 4; return `<g class="fp-card-tab ${cls}" title="${esc(tip)}"><rect x="${rx}" y="${n1(y0 - 9)}" width="${w}" height="16" rx="2"/><text x="${n1(rx + w / 2)}" y="${n1(y0 + 3)}" text-anchor="middle">${t}</text></g>`; };
  const cardBar = (f, cls, tip) => `<g class="fp-card-bar ${cls}" title="${esc(tip)}"><rect x="${n1(x0)}" y="${n1(y0 + G.nh + 5)}" width="${G.nw}" height="6"/><rect class="fill" x="${n1(x0)}" y="${n1(y0 + G.nh + 5)}" width="${n1(G.nw * f)}" height="6"/></g>`;
  if (surge) out += cardTab('SURGE', 'surge', cardTip(s, surge)) + cardBar(surgeFill(surge), 'surge', `Surge: ${surge.kills}/${RUNCARD.surge.waves} waves${surge.guardian ? ', the guardian up' : ''}.`);
  if (pk) out += cardTab(`PACK ×${pk.n}`, 'pack', cardTip(s, pk));
  if (drop) out += cardTab('DROP', 'surge', cardTip(s, cr));
  if (crHere) { const k = 18, bx = n1(x0 - 4), by = n1(y0 + G.nh - k + 4); out += `<g class="fp-courier" title="${esc(cardTip(s, cr))}"><rect x="${bx}" y="${by}" width="${k}" height="${k}" rx="2"/><use href="#fp-i-archive" x="${n1(bx + 2)}" y="${n1(by + 2)}" width="${k - 4}" height="${k - 4}"/></g>` + cardBar(cr.hp / cr.max, 'surge', `Courier: ${cr.hp}/${cr.max} Integrity.`); }
  if (rival) { const nm = rv.id, w = tagW(nm) + 4, rx = n1(Math.max(p.x - w / 2, tx + 2)); out += `<g class="fp-rv-tab"><rect x="${rx}" y="${n1(y0 - 9)}" width="${w}" height="16" rx="2"/><text x="${n1(rx + w / 2)}" y="${n1(y0 + 3)}" text-anchor="middle">${esc(nm)}</text></g>`; tx = rx + w + 4; out += lineupSvg(s, rv, p.x, y0 + G.nh + 6); }
  // A runner fighting in it: a paper-white tab with their handle (beside YOU once you're in), their Integrity under it.
  if (meet) { const nm = meet.r.handle, w = tagW(nm) + 4, rx = n1(Math.max(p.x - w / 2, tx + 2)); out += `<g class="fp-rn-tab"><rect x="${rx}" y="${n1(y0 - 9)}" width="${w}" height="16" rx="2"/><text x="${n1(rx + w / 2)}" y="${n1(y0 + 3)}" text-anchor="middle">${esc(nm)}</text><rect class="sig" x="${rx}" y="${n1(y0 + 9)}" width="${w}" height="3"/><rect class="sig fill" x="${rx}" y="${n1(y0 + 9)}" width="${n1(w * meet.sig)}" height="3"/></g>`; tx = rx + w + 4; }
  // Runners standing in it (SPRAWL-00): a paper-white tab, their handle, +n for more.
  if (met.length) { const nm = met.length > 1 ? `${met[0]} +${met.length - 1}` : met[0], w = tagW(nm) + 4, rx = n1(Math.max(p.x - w / 2, tx + 2)); out += `<g class="fp-rn-tab stand"><rect x="${rx}" y="${n1(y0 - 9)}" width="${w}" height="16" rx="2"/><text x="${n1(rx + w / 2)}" y="${n1(y0 + 3)}" text-anchor="middle">${esc(nm)}</text></g>`; tx = rx + w + 4; }
  // A crashed runner in it: a paper-white tab, a dark skull and their handle (R3).
  if (dead) { const nm = dead.r.handle, w = tagW(nm) + 16, rx = n1(Math.max(p.x - w / 2, tx + 2)); out += `<g class="fp-rn-tab dead"><rect x="${rx}" y="${n1(y0 - 9)}" width="${w}" height="16" rx="2"/>${deadSkull(rx + 4, y0 - 5.5)}<text x="${n1(rx + 15 + (w - 15) / 2)}" y="${n1(y0 + 3)}" text-anchor="middle">${esc(nm)}</text></g>`; tx = rx + w + 4; }
  if (hunted) { const half = 5.5 * G.px + 4; out += skullSvg(n1(Math.max(p.x, tx + half)), n1(y0 - 2), G.px, h.kind === 'track' && !h.awake && !h.returning); }
  if (exfil) { const k = G.px / 2.2, half = 10 * k; out += exfilSvg(n1(Math.max(p.x, tx + half + 2)), n1(y0 + 1), k, !exfilNext(s)); tx += 2 * half + 6; }
  // A thread's mark (threads.mjs): an amber ! where one starts, ? where the step you're on sends you.
  if (th[room.id]) out += questSvg(Math.max(p.x, tx + 12), y0 - 1, th[room.id]);
  // A blip of the director's here (events.mjs: a stray cache, a ★ sighting): its spark on the chip's top-left corner.
  if (bl[room.id]) out += roomSpark(n1(x0 + 2), n1(y0 + 2), bl[room.id]);
  // Top right: the live light.
  if (live && !here) out += `<circle class="fp-live" cx="${n1(x0 + G.nw - 18)}" cy="${n1(y0 + 16)}" r="3.5" filter="url(#fp-glow)"/>`;
  // Bottom left: a program's badge: the slot it sits in (a socket room's chip shows the program itself), or, on a held
  // server's Core, the program it runs.
  if (prog) { const k = 18, bx = n1(x0 - 4), by = n1(y0 + G.nh - k + 4); out += `<g class="fp-prog"><rect x="${bx}" y="${by}" width="${k}" height="${k}" rx="2"/><use href="#fp-i-${room.kind === 'socket' ? 'socket' : prog}" x="${n1(bx + 2)}" y="${n1(by + 2)}" width="${k - 4}" height="${k - 4}"/></g>`; }
  // Bottom left: its address (C2), a small plate on the chip's bottom edge (clear of a program's badge), dim; amber with
  // the contract's mark when a job points here.
  const addr = addrOf(s, room.id), job = marks[room.id];
  if (addr) {
    const fs = G.afs, ph = fs + 4, mark = job ? fs + 1 : 0, pw = n1(addr.length * fs * 0.62 + 8 + (mark ? mark + 2 : 0)), px = n1(x0 + (prog ? 20 : 10)), py = n1(y0 + G.nh - ph / 2);
    out += `<g class="fp-addr${job ? ' job' : ''}"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="2"/><text x="${n1(px + 4)}" y="${n1(py + ph / 2 + fs * 0.36)}" font-size="${fs}">${esc(addr)}</text>`
      + (mark ? `<use href="#fp-i-contract" x="${n1(px + pw - mark - 3)}" y="${n1(py + (ph - mark) / 2)}" width="${mark}" height="${mark}"/>` : '') + '</g>';
  }
  // Bottom right: the level of the virus holding it (a live fight you can see), red when it's over yours.
  if (up && !sealed) {
    const lv = fightOf(s, room).level, over = lv > hackerLevel(s), t = `lv ${lv}`, fs = G.afs, ph = fs + 4, pw = n1(t.length * fs * 0.62 + 8), px = n1(x0 + G.nw - 10 - pw), py = n1(y0 + G.nh - ph / 2);
    out += `<g class="fp-lvl${over ? ' over' : ''}"><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="2"/><text x="${n1(px + 4)}" y="${n1(py + ph / 2 + fs * 0.36)}" font-size="${fs}">${t}</text></g>`;
  }
  // Bottom right: the respawn ring (a fight down, a cache empty) fills back up, its countdown under it.
  const from = down && downAt(s, room) != null ? downAt(s, room) : empty ? R.taken[room.id] : null;
  const back = from == null ? null : down ? backAt(s, room) : refillAt(s, room);
  if (back != null) {
    const cx = n1(x0 + G.nw - 2), cy = n1(y0 + G.nh - 2), r = G.rr;
    out += `<g class="fp-respawn ${stocked && !room.mirror ? 'amber' : 'hot'}"><circle class="bg" cx="${cx}" cy="${cy}" r="${r + 3}"/><circle class="track" cx="${cx}" cy="${cy}" r="${r}"/>`
      + `<circle class="arc" cx="${cx}" cy="${cy}" r="${r}" pathLength="100" transform="rotate(-90 ${cx} ${cy})" data-ring-from="${from}" data-ring-at="${back}"/>`
      + `<text x="${cx}" y="${n1(cy + r + 13)}" text-anchor="middle"><tspan data-at="${back}" data-fmt="s"></tspan></text></g>`;
  }
  // A thread's file in this room: its badge and Integrity on the chip's bottom edge.
  for (const f of files) if (f.at === room.id) out += fileSvg(s, p.x + G.nw * 0.2, y0 + G.nh + 8, f.t, G.nw > 100 ? 1.25 : 1.1); // under the chip, clear of its plate
  return out + '</g>';
}

// ---------- the strip ----------
// Depths (depths.mjs): the depth you stand on, ▾ a depth, and how many are open.
function depthStat(s) {
  const R = s.rooms, open = depthsOf(R.graph), here = depthOf(hereOf(s));
  if (!open) return '';
  const tip = `Depth: ${here ? `You are ${here} ${here === 1 ? 'depth' : 'depths'} under ${R.name}.` : `${R.name} has ${open} ${open === 1 ? 'depth' : 'depths'} open under it.`} Each reboot opens one more, down to ${DEPTH.max}, past the Core.\n▸ Deeper rooms are harder and pay more.`;
  return `<span class="fp-stat fp-depth" title="${esc(tip)}"><span class="lbl">Depth</span><b>${here ? `${'▾'.repeat(here)} ${here}` : '0'}/${open}</b></span>`;
}
function hudMarkup(s) {
  const R = s.rooms, sig = signalNow(s), max = R.max, f = max ? sig / max : 0, lvl = f <= 0.3 ? 'low' : f <= 0.6 ? 'mid' : 'ok';
  const prog = progressOf(s), h = hunterOf(s), K = net(s, 'kind') || KINDS[R.kind], author = (AUTHORS[R.author]?.name || R.author).toUpperCase();
  const hunt = R.at && h ? `<span class="fp-stat fp-hunt${h.down ? ' out' : ''}" title="${esc(`${hunterLine(s)}\n${huntName(h)}: ${HUNTERS[h.kind].text} It moves only when you walk or wait.`)}">${ic('den')}<span class="lbl">${esc(huntName(h))}</span>${huntBars(s, h)}<b>${h.down ? 'down' : h.kind === 'track' && !h.awake && !h.returning ? 'asleep' : `<span class="fp-in">moves in </span>${paceOf(s) - h.count}`}</b></span>` : '';
  const ml = R.at && exfilShown(s) ? `<span class="fp-stat fp-exfilstat" title="${esc(`Exfil: Uploading an archive. It runs a room for each of your moves.\n▸ Corner it, then break its Uplink within ${CONFIG.exfil.escape} cycles.`)}">${ic('archive')}<span class="lbl">Exfil</span><b>${exfilNext(s) ? 'running' : 'cornered'}</b></span>` : '';
  const rv = R.at ? rivalOf(s) : null, race = rv ? raceOf(s, rv) : null;
  const rival = rv ? `<span class="fp-stat fp-rvstat" title="${esc(rivalTip(s, rv))}">${ic('rival')}<span class="lbl">${esc(rv.id)}</span><b>${rv.state === 'on' ? 'on you' : race ? `${race.it} to vault` : 'leaving'}</b></span>` : '';
  const card = R.at ? runCardOf(s) : null, cardStat = card?.kind === 'vault' ? `<span class="fp-stat fp-cardstat pack" title="${esc(cardTip(s, card))}">${ic('vault')}<span class="lbl">Open vault</span><b>${card.left}</b></span>` : card ? `<span class="fp-stat fp-cardstat ${card.kind === 'pack' ? 'pack' : 'surge'}" title="${esc(cardTip(s, card))}"><span class="lbl">${card.kind === 'surge' ? 'Surge' : card.kind === 'escort' ? 'Courier' : 'Pack'}</span>${card.kind === 'pack' ? '' : `<i class="fp-cardbar" style="--f:${card.kind === 'surge' ? surgeFill(card) : card.hp / card.max}"></i>`}<b>${card.kind === 'surge' ? `${Math.round(surgeFill(card) * 100)}%` : card.kind === 'escort' ? `${Math.max(0, escortRoute(s, card).length - 1)} rooms` : `${packRooms(s, card)} rooms off`}</b></span>` : '';
  // The reboot (floorplan.mjs ROOMS.reboot): the fight rooms still up, or its countdown once every one is down.
  const rb = rebootOf(s);
  const reboot = rb ? `<span class="fp-stat fp-reboot${rb.pending ? ' on' : ''}" title="${esc(`Reboot\nFallen fight rooms stay down until every one has fallen. Then ${R.name} reboots, and ${fmtLeft(rb.ms)} later they all come back.\n${rb.pending ? 'Rebooting now.' : `${rb.up} ${rb.up === 1 ? 'fight room is' : 'fight rooms are'} still up.`}`)}"><span class="lbl">Reboot</span><b>${rb.pending ? `<span data-at="${rb.at}"></span>` : `${rb.up} up`}</b></span>` : '';
  const keys = R.at && R.visit?.keys.length ? `<span class="fp-stat fp-keys" title="Keys: Each key opens its vault for this visit only. If you jack out, it goes back to the elite that held it.">${ic('key')}<b>${R.visit.keys.length}</b></span>` : '';
  const packed = R.world ? (s.run?.pack || []).map((f) => net(s, 'packLine', f)) : R.pack.map((id) => itemLabel(stashItem(s, id) || { name: '?' }));
  // A network visit (visit.mjs): the Warm cache and the Pack sit beside Jack out (the stake, below).
  const v = visitOf(s);
  const pack = v ? ''
    : packed.length ? `<span class="fp-stat fp-packstat" title="${esc(`Pack: ${packed.join(', ')}.\nBanks when you jack out. Lost if your Integrity hits 0.`)}"><span class="lbl">Pack</span><b>${packed.length}</b></span>` : '';
  // An invader at HOME chips this run's Integrity while you're out (invasion.mjs tickNetwork): a quiet mark, its rule in the tooltip
  // (its clock in whole minutes: a text that changes every second redraws the mark and closes its tooltip).
  const inv = R.at && R.world && s.run && s.invasion?.state !== 'travel' ? s.invasion : null;
  const drain = inv ? `<span class="fp-stat fp-drain" title="${esc(`${inv.name}: Invader at HOME.\nWhile it sits at HOME it chips this run's Integrity, ${chipRate()}% of your max a minute, never below 1. Only you can stop it, from HOME.\n▸ It leaves in ${Math.max(1, Math.ceil(leavesIn(inv) / 60000))} min.`)}">${glyph('kill')}<span class="lbl">HOME</span><b>−${chipRate()}%/min</b></span>` : '';
  // Contracts on this server, and how far along each is. The tip draws them as the map's tracker does, a row each.
  const jobs = net(s, 'jobs') || [], tracked = jobs.length ? trackedJobs(s).filter((t) => jobs.some((j) => j.id === t.id)) : [];
  const job = jobs.length ? `<span class="fp-stat fp-jobs${jobs.some((j) => j.ready) ? ' ready' : ''}" title="${esc(`Contract${jobs.length > 1 ? 's' : ''}: On this server.`)}"><template class="tt-more">${contractTipRows(tracked)}</template>${ic('contract')}<span class="lbl">Contract${jobs.length > 1 ? 's' : ''}</span><b>${jobs.length > 1 ? jobs.length : esc(jobs[0].ready ? 'ready' : jobs[0].text.split('.')[0].slice(0, 28))}</b></span>` : '';
  const rule = ['a', 'b', 'c'].map((k) => `<button type="button" class="fp-rule${R.bossRule === k ? ' on' : ''}" data-rooms="bossrule" data-arg="${k}" aria-pressed="${R.bossRule === k}" title="${esc(`Boss rule ${k}: ${BOSS_RULES[k].name}.\n${BOSS_RULES[k].text}`)}">${k}</button>`).join('');
  // Wait and Jack out (Connect at home), always in reach at the strip's right.
  const c = connectOf(s);
  // The stake (docs/demo-plan.md D9): the Warm cache, all a disconnect loses, beside Jack out; then the Pack.
  const stake = v ? `<span class="fp-stake">${warmBox(s)}<span class="fp-packwrap">${packButton(s)}${packUi.open ? packPop(s) : ''}</span></span>` : '';
  const acts = stake + (R.at
    ? btn('wait', 'Wait', { small: true, disabled: held(R) || active(s), tip: held(R) ? 'Wait: Finish what is in front of you first.' : 'Wait: The hunter and any file you escort take a step. Costs nothing.' })
      + btn('jackout', 'Jack out', { small: true, hot: true, disabled: active(s), tip: `Jack out: banks your pack${heldOf(s) ? ` and the Warm cache's ${heldOf(s)} XP` : ''}. Integrity rests at home.` })
    : btn('connect', 'Connect', { small: true, primary: true, disabled: !c.can, tip: c.can ? `Connect to ${R.name}.` : c.wait > 0 ? `${R.name} takes you back in ${fmtLeft(c.wait)}.` : `You need ${c.need} Integrity to connect.` }));
  const idTip = net(s, 'idTip') ?? `${R.name}: ${author} ${kindName(R.kind)}, level ${R.level}, floor ${R.floor}.\n${K.rule}: ${K.text}`;
  return `<header class="fp-hud" aria-label="The server">
    <span class="fp-id"${idTip ? ` title="${esc(idTip)}"` : ''}><span class="ico" ${icon('server')}></span><b>${esc(R.name)}</b><small>${esc(net(s, 'idLine') ?? `${kindName(R.kind)} · lv ${R.level} · ${K.rule}`)}</small></span>
    <div class="fp-sig ${lvl}" title="${esc(`Integrity: Your health. It carries from fight to fight and rests back at home.`)}"><span class="lbl">Integrity</span><span class="sigbar"><span style="width:${(f * 100).toFixed(1)}%"></span></span><strong>${sig}</strong><small>/${max}</small></div>
    <div class="fp-prog" title="${esc(`Rooms cleared: ${prog.done} of ${prog.total}. ${R.mapped ? 'The server is Mapped.' : `At ${Math.ceil(prog.total / 2)}, the whole map is drawn. At ${prog.total}, the server is Mapped and pays ${listOf(mapPay(s))}. Mapped servers respawn their rooms fast.`}`)}"><span class="lbl">Rooms</span><b>${prog.done}/${prog.total}</b>${R.mapped ? '<small class="fp-mapped">MAPPED</small>' : R.world ? `<span class="rw">${glyph('xp')}${mappedXp(s).toLocaleString('en-US')}</span>` : ''}</div>
    ${keys}${reboot}${depthStat(s)}${hunt}${rival}${cardStat}${ml}${pack}${job}${drain}${R.world && s.threads ? threadHud(s) : ''}
    <span class="fp-tools">${R.world ? '' : `<span class="fp-rules" role="group" aria-label="Boss rule"><span class="lbl" title="${esc(`Boss rule: How ${BOSSES[RESIDENT].name}'s ticks work. Applies to your next fight with ${BOSSES[RESIDENT].name}.`)}">Boss</span>${rule}</span>`}
    <span class="fp-acts">${acts}</span></span>
  </header>`;
}
// What a kill will pay (the picked *On the card*): its XP by its level against yours (struck at 0, the cut beside it) and
// the cycle a Fast kill must beat, from your usual pace (combat.mjs fastKill) and this virus's size. The virus is built
// once per spawn to measure it (seeded, so the same one you'll fight).
const sizeOf = new Map();
function killWorth(s, room) {
  const f = fightOf(s, room);
  if (!f?.opts || f.size === 'boss') return '';
  const lvl = f.level ?? f.opts.level, gap = hackerLevel(s) - lvl, xp = Math.round(xpFor(s, lvl) * (f.elite || f.size === 'guard' ? ELITE.xp : 1) * (f.xp || 1));
  const cut = gap > 0 ? Math.min(100, gap * 10) : 0;
  const xpTip = `Kill\nXP\nA kill pays by its level against yours: a tenth less for each level under you, none at ten under.\n▸ ${xp ? `${xp} XP${cut ? ` (−${cut}%: ${gap} ${gap === 1 ? 'level' : 'levels'} below you)` : ''}.` : `No XP: ${gap} levels below you.`}`;
  const p = s.par?.[classOf(s)];
  let par = 0;
  if (p && p.n >= FAST.after) {
    const key = `${f.key}:${f.seed}:${lvl}`;
    if (!sizeOf.has(key)) { if (sizeOf.size > 64) sizeOf.clear(); try { sizeOf.set(key, encounterVirus(s, f.key, f.seed, f.opts).parts.reduce((n, x) => n + x.max, 0)); } catch { sizeOf.set(key, 0); } }
    par = Math.floor((p.rate * FAST.share * sizeOf.get(key)) / 100);
  }
  const parTip = `Fast kill\nPace\nWin a quarter faster than your usual pace for a quarter more XP.\n▸ Win by cycle ${par}.`;
  return `<p class="x-worth"><span class="rw x-xp${xp ? '' : ' none'}" title="${esc(xpTip)}">${glyph('xp')}<b>${xp}</b>${xp && cut ? `<small>−${cut}%</small>` : ''}</span>${par > 0 ? `<span class="rw x-par" title="${esc(parTip)}">${glyph('clock')}<b>${par}</b></span>` : ''}</p>`;
}
// What Mapped pays (floorplan.mjs mapped): its XP, an item two levels over the server, and a traced server's credits.
const listOf = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a.join(''));
const mapPay = (s) => [`${mappedXp(s).toLocaleString('en-US')} XP`, `a level ${s.rooms.level + 2} item`, ...(net(s, 'mappedCredits') ? [`${net(s, 'mappedCredits')} credits`] : [])];
// The Warm cache (visit.mjs WARM): a ladder of its stacks, lit amber as rooms are won, what they add now, and the XP it
// holds (the picked *Spark*: a won room's rung flies in from the spoils card, app.js warmSpark).
function warmBox(s) {
  const n = warmOf(s), xp = Math.round(WARM.xp * 100 * n), sc = WARM.scavenge * n, held = heldOf(s);
  const bars = ladderHtml(n).replace(/^<span class="fp-ladder" aria-hidden="true">|<\/span>$/g, '');
  const tip = `Warm cache: Each room won adds +${WARM.xp * 100}% XP and +${WARM.scavenge} Scavenge to the next, up to ${WARM.max}. Banked on jack out, lost on a disconnect.\n▸ ${n} room${n === 1 ? '' : 's'}: +${xp}% XP, +${sc} Scavenge. ${held} XP held.`;
  return `<span class="fp-stat fp-visit fp-warm${n ? '' : ' empty'}" data-tt-kind="Visit bonus" title="${esc(tip)}"><span class="lbl">Warm</span><span class="fp-ladder" aria-hidden="true">${bars}</span><b class="w-pct">${glyph('xp')}+<span class="w-pn">${xp}</span>%</b><b class="w-sc">${glyph('scavenge')}+<span class="w-sn">${sc}</span></b>${held ? `<b class="w-h2">${glyph('xp')}<span class="w-hn">${held.toLocaleString('en-US')}</span><small class="w-unit">XP</small></b>` : ''}</span>`;
}
// The Pack: what you carry on this visit, a row per thing (credits summed, each code summed, each item its own).
export const packUi = { open: false };
function packRows(s) {
  const credits = { n: 0 }, code = {}, rows = [];
  for (const f of s.run?.pack || []) {
    if (f.kind === 'credits') credits.n += f.amount || 0;
    else if (f.kind === 'code') code[f.material] = (code[f.material] || 0) + (f.amount || 0);
    else if (f.kind === 'gear' && f.item) rows.push(`<li class="iname r-${shownRarity(f.item)}">${glyph('item')}<span>${esc(f.item.name)}</span><small>lv ${f.item.level}</small></li>`);
    else if (f.kind !== 'payload') rows.push(`<li>${glyph('item')}<span>${esc(net(s, 'packLine', f))}</span></li>`);
  }
  const top = [credits.n ? `<li>${glyph('credits')}<span>${credits.n.toLocaleString('en-US')} credits</span></li>` : '', ...Object.entries(code).map(([k, n]) => `<li>${glyph(k)}<span>${n} ${esc(MATERIALS[k]?.name || `${k} code`)}</span></li>`)];
  return [...top.filter(Boolean), ...rows];
}
function packButton(s) {
  const n = packRows(s).length;
  return `<button type="button" class="fp-packbtn fp-packstat${packUi.open ? ' open' : ''}" data-fp-pack aria-expanded="${packUi.open}"${packUi.open ? ' aria-label="Pack"' : ' title="Pack: What you carry. It banks when you go home."'}>${glyph('pack')}<b>${n}</b></button>`;
}
function packPop(s) {
  const rows = packRows(s);
  return `<div class="fp-packpop" role="dialog" aria-label="Pack"><header><b>Pack</b></header><ul>${rows.join('') || '<li class="none"><span>Empty</span></li>'}</ul></div>`;
}
// Whether you can connect from home: Integrity enough, and the reconnect wait over.
function connectOf(s) {
  const R = s.rooms, sig = signalNow(s), wait = R.reconnectAt - now(), need = Math.ceil(R.max * 0.25);
  return { sig, wait, need, can: wait <= 0 && sig >= need };
}

// ---------- the pop-up ----------
// Where you stand: a step, a wait, a fight, a visit. A room you clicked stays up until this changes.
const stampOf = (s) => `${s.rooms.visits}:${s.rooms.at || 'home'}:${s.rooms.visit?.moves ?? 0}:${s.rooms.stats.fights}`;
// The decision the room you're in (or home) puts in front of you, as a key, or null when there is none.
function needOf(s) {
  const R = s.rooms;
  if (!R) return null;
  if (!R.at) return `home:${R.visits}`;
  if (active(s)) return null;
  const room = hereOf(s), v = R.visit;
  const ask = !!R.screen || (isSocket(s, room) && socketOpen(s, room) && !programIn(s, room.id) && !socketOff(s, room)) || (roomRuns(s, room, 'defrag') && !v.bays?.[room.id] && sigOf(s) < R.max) || ((room.kind === 'cache' || room.kind === 'stash' || room.kind === 'secret' || isPuzzle(room.kind)) && cacheFull(s, room)) || (room.kind === 'vault' && (!opened(s, room) || (net(s, 'vaultLeft', room) || 0) > 0)) || (room.kind === 'rest' && !restUsed(R, room) && restGain(s) > 0) || (room.kind === 'entry' && (net(s, 'entryFiles') || 0) > 0) || !!net(s, 'plantHere', room) || (R.world && !!s.threads && threadAsks(s, room)) || v.metWon?.room === room.id; // a room won beside a runner: their standing, up
  return ask ? `${stampOf(s)}:${R.screen?.kind || room.kind}` : null;
}
// The room the pop-up is on: the one you clicked, or the one you're in when it wants a decision you haven't closed.
// At home it sits on the entry.
export function popOf(s, ui = fpUi) {
  const R = s.rooms;
  if (!R || active(s)) return null;
  if (ui.sel && ui.selAt === stampOf(s) && R.graph.rooms[ui.sel] && (seenOf(s, ui.sel) || (!R.at && ui.sel === R.graph.entry))) return ui.sel;
  const need = needOf(s);
  return need && need !== ui.closed ? R.at || R.graph.entry : null;
}
// A click on a room on the map: its pop-up (a second click closes it).
export function pickRoom(s, id, ui = fpUi) {
  if (popOf(s, ui) === id) return closePop(s, ui);
  ui.sel = id; ui.selAt = stampOf(s);
}
// ×, Esc or the map's background: closed, and the decision in front of you stays closed until a new one.
export function closePop(s, ui = fpUi) {
  ui.sel = null; ui.selAt = null; ui.closed = needOf(s);
}

const btn = (verb, label, { arg = null, primary = false, hot = false, small = false, disabled = false, note = '', tip = '' } = {}) => `<button type="button" class="btn${small ? ' small' : ''}${primary ? ' primary' : ''}${hot ? ' hot-btn' : ''}" data-rooms="${verb}"${arg != null ? ` data-arg="${esc(arg)}"` : ''}${disabled ? ' disabled' : ''}${tip ? ` title="${esc(tip)}"` : ''}>${esc(label)}${note ? `<small>${esc(note)}</small>` : ''}</button>`;
// A run card's tooltip: its name, its kind, what it does, then the answer, muted.
function cardTip(s, c) { const C = RUN_CARDS[c.kind]; return c.kind === 'vault' ? `${C.name}\nRun card\n${c.sealed ? 'The vault stood open, no key needed, with twice its files. It has locked as usual.' : `The vault stands open, no key needed, with twice its files. In ${c.left} of your moves it locks as usual.`}\n${c.sealed ? 'Its key is with the elite again.' : C.muted}` : `${C.name}\nRun card\n${C.tip}\n${C.muted}`; }
const note = (html, cls = '') => `<p class="fp-note${cls ? ' ' + cls : ''}">${html}</p>`;
// What holds the room: its icon, its name, and its line.
// A level above yours reads orange (red from 5 above), never yellow: it should look like a step up.
const upCon = (gap) => (gap >= 5 ? 'con-red' : gap > 0 ? 'con-orange' : conClass(gap));
// Its level against yours (L), in WoW's colours, with ▲n when it's above you.
const lvMark = (sub, L) => (L == null ? esc(sub) : esc(sub).replace(/\b(lv|Level) (\d+)/, (_, w, n) => {
  const gap = +n - L, tip = gap > 0 ? `${gap} ${gap === 1 ? 'level' : 'levels'} above you` : gap < 0 ? `${-gap} ${gap === -1 ? 'level' : 'levels'} below you` : 'Your level';
  return `<b class="fp-lv ${upCon(gap)}" title="${tip}">${w} ${n}${gap > 0 ? `<i class="fp-up">▲${gap}</i>` : ''}</b>`;
}));
const holder = (name, title, sub, tip = '', cls = 'hot', L = null) => `<div class="fp-virus ${cls}"${tip ? ` title="${esc(tip)}"` : ''}>${ic(name)}<span><b>${esc(title)}</b><small>${lvMark(sub, L)}</small></span></div>`;
// The card's one state line: the room's address (dim, first, like a number on a door), here, live, cleared ↻ 4:12,
// locked, stocked…
const kicker = (st, here = false, at = '') => {
  const words = [here ? 'you are here' : '', st.word].filter(Boolean).join(' · '), lead = at ? `<span class="fp-at">${esc(at)}</span>${words || st.at != null ? ' · ' : ''}` : '';
  return words || st.at != null || at ? `<h2 class="fp-kick ${st.cls}">${lead}${esc(words)}${st.at != null ? `${words ? ' · ' : ''}↻ ${clock(st.at)}` : ''}</h2>` : '';
};
// The room you're in: who's with you (the *Count*), a row each under the card's body.
let withYou = '';
const cardOf = (st, here, title, body, acts, focus = false, at = '') => `<section class="card fp-screen${focus ? ' focus' : ''}">${kicker(st, here, at)}<h1>${esc(title)}</h1>${body}${here ? withYou : ''}${acts ? `<div class="row acts">${acts}</div>` : ''}</section>`;
// A contract that points at this room (an Install's room, a heist's vault): its line, with the mark.
const jobNote = (s, room) => { const job = (net(s, 'marks') || {})[room.id]; return job ? `<p class="fp-note fp-job">${ic('contract')}<span>${esc(job)}</span></p>` : ''; };
// How close the hunter is: three red bars on the strip, one lit while it's up and far, two two rooms off, three next door
// or nearer (none asleep, losing you or down).
export function huntLit(s, h = hunterOf(s)) {
  const R = s.rooms;
  if (!h || h.down || !R?.at || (h.kind === 'track' && (!h.awake || h.returning))) return 0;
  const d = distances(R.graph, R.at)[h.at] ?? 99;
  return d >= 3 ? 1 : d === 2 ? 2 : 3;
}
const huntBars = (s, h) => { const n = huntLit(s, h); return `<span class="fp-hbars" aria-hidden="true">${[0, 1, 2].map((i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`; };
// The hunter, when it's about this room: in it, or stepping into it next.
function hunterNote(s, room) {
  const h = hunterOf(s);
  if (!h || h.down || !s.rooms.at) return '';
  if (h.at === room.id && room.id !== s.rooms.at) return '';
  return huntStep(s) === room.id ? note(esc(`The ${huntName(h)} steps in here next.`), 'hot') : '';
}
// A rival on you (rivals.mjs): the challenge, or the card between its fights. Engage only.
//   challenge   its crew's byline, level and your record, its line, the lineup as numbered rows, the stakes, wick.
//   between     the lineup rail (beaten ones struck), what you did → the part it adds, your Integrity, wick.
function rivalCard(s, room, sc) {
  const v = s.rooms.visit.rival, P = rivalP(v), m = memoryOf(s, v.id), add = sc.between && v.next ? COUNTERS[v.next.counter] : null;
  const by = `<p class="fp-rv-by"><span style="${crewColour(v) ? `color:${crewColour(v)}` : ''}">${esc(crewName(v))}</span> · lv ${v.level}${m.met > 1 || m.won || m.lost ? ` · <span title="${esc(`Meeting ${m.met}: you've beaten ${P.name} ${m.won} ${m.won === 1 ? 'time' : 'times'} and lost to them ${m.lost}.`)}">meeting ${m.met} · ${m.won}–${m.lost}</span>` : ''}</p>`;
  const says = sc.between ? '' : `<p class="fp-rv-says">${esc(rivalSays(s, v))}</p>`;
  const addTip = (c) => { const G = GENES[c.gene]; return `${c.name}\nPart · added by ${P.name}\n${c.veil ? 'Every part of their next virus is veiled, and wears a ◆ at least.' : G?.does || ''}${G?.answer ? `\n▸ ${G.answer}` : ''}`; };
  const rows = lineupOf(s, v).map((x) => `<li class="${x.beaten ? 'beaten' : x.next ? 'next' : ''}"><b>${x.i + 1}</b><span>${esc(x.name)}</span>${x.next && add ? `<i class="fp-rv-add" title="${esc(addTip(add))}">+ ${esc(add.name)}</i>` : ''}</li>`).join('');
  const did = add ? `<p class="fp-rv-read" title="${esc(`How you won the last fight. ${P.name} answers it with one part, on their next virus.`)}"><span>${esc(v.next.read === 'slow' ? `${v.next.cycles} cycles` : READS[v.next.read])}</span> → <b title="${esc(addTip(add))}">${esc(add.name)}</b></p>` : '';
  const sig = sc.between ? `<p class="fp-rv-sig" title="Your Integrity carries from fight to fight. Your cooldowns start fresh."><b>${signalNow(s)}</b>/${s.rooms.max} Integrity</p>` : '';
  const stakes = sc.between ? '' : `<p class="fp-rv-stakes" title="${esc(`Beat ${P.name} and their pack is yours${v.vault ? ', with the vault they opened' : ''}. Lose and they're gone with both.`)}">${v.vault ? `${ic('vault')}<span>Vault</span>` : ''}${ic('cache')}<span>Their pack</span></p>`;
  const wick = `<p class="fp-rv-wick"><span>wick</span>${esc(wickLine(s, v, sc.between ? 'between' : 'challenge'))}</p>`;
  const st = { word: sc.between ? `${v.fight} of ${v.fights} down` : 'challenged', cls: 'hot' };
  return cardOf(st, true, P.name, by + says + did + `<ol class="fp-rv-line">${rows}</ol>` + sig + stakes + wick, btn('engage', 'Engage', { primary: true }), true, addrOf(s, room.id));
}
// Slip past (an Infiltrator's): the hunter, or a virus holding the room. The room stays held.
const slipTip = (s) => `Slip past: walk on without a fight. The virus stays.\n${slipsLeft(s)} of ${ROOMS.slips} slips left this visit.`;
// The room you're in: what holds it and its verbs.
function hereCard(s) {
  const R = s.rooms, g = R.graph, room = hereOf(s), sc = R.screen, h = hunterOf(s);
  let st = stateOf(s, room), body = '', acts = '';
  if (sc?.kind === 'rival') return rivalCard(s, room, sc);
  if (sc?.kind === 'hunter') {
    st = { word: 'caught', cls: 'hot' };
    body = holder('den', `${huntName(h).toUpperCase()} ICE`, `Level ${fightOf(s, room, 'hunter').level} hunter`, '', 'hot', hackerLevel(s)) + note('Beat it and it stays down the rest of the visit.');
    acts = btn('engage', 'Fight it', { primary: true }) + btn('slip', 'Slip past', { tip: slipTip(s) });
  } else if (sc?.kind === 'virus' && sc.as === 'surge') {
    const c = surgeAt(s, room.id);
    body = holder(iconOf(s, room), sc.name, c?.guardian ? 'Guardian · elite' : `Wave ${(c?.kills || 0) + 1} of ${RUNCARD.surge.waves}`, c ? cardTip(s, c) : '') + note(`<i class="fp-cardbar" style="--f:${c ? surgeFill(c) : 0}"></i> ${c?.guardian ? 'Beat it and the surge ends.' : `<span class="fp-wavepay" title="${wavePay(s)} components a wave">${glyph('salvage')}<b>+${wavePay(s)}</b></span>`}`);
    acts = btn('engage', 'Engage', { primary: true });
  } else if (sc?.kind === 'virus') {
    const k = whoOf(s, room), G = room.kind === 'guard' ? GUARDS[room.guard] : null;
    const tip = G ? `${G.name}: ${G.summary.split('. ').slice(1).join('. ') || G.summary}` : room.kind === 'core' && !R.world ? `${BOSSES[RESIDENT].name}: ${BOSSES[RESIDENT].about}` : '';
    // A plain process or elite: the card's title is its name, so the holder says what it is (its family), as from afar.
    body = fightKind(room) && !['guard', 'core', 'boss'].includes(room.kind) && !room.wild && labelOf(s, room) === sc.name ? holder(iconOf(s, room), k.short, k.sub, tip, 'hot', hackerLevel(s))
      : holder(iconOf(s, room), sc.name, fightKind(room) && !['guard', 'core', 'boss'].includes(room.kind) && !room.wild ? `${k.short} · ${k.sub}` : k.sub, tip, 'hot', hackerLevel(s));
    body += killWorth(s, room);
    const notes = [];
    if (R.rare[room.id]) notes.push(`<span class="fp-tag-inline next">★ rare</span> ${ROOMS.rareLevel} levels up, better loot.`);
    if (room.rule && depthOf(room)) notes.push(`<span class="fp-tag-inline hot">${DEEP_RULES[room.rule].name}</span> ${esc(ruleLine(room.rule, depthOf(room)))}<span class="fp-obj-pay">${deepPay(room)}</span>`); // a depth's room (depths.mjs)
    if (R.orphan?.[room.id]) notes.push(`<span class="fp-tag-inline orphan" title="${esc(ORPHAN_TIP)}">◌ orphan</span> Breaking it frees a slot.`);
    if (room.queue && R.kind === 'Mailhub') notes.push('A Spam Flood joins the fight.');
    const ob = objOf(s, room); // its objective (objectives.mjs), and what it pays met
    if (ob) notes.push(`<span class="fp-tag-inline next fp-obj">${ic(OBJ_ICON[ob])}${OBJECTIVES[ob].name}</span> ${esc(objectiveLine(ob))}<span class="fp-obj-pay">${objBonus()}</span>`);
    if (room.kind === 'guard' && room.key && !R.opened[room.key]) notes.push(esc(`Carries the ${g.rooms[room.key].path} key.`));
    if (room.kind === 'elite') notes.push(`Enrages from cycle ${ROOM_RULES.enrage.elite}.`);
    if (room.kind === 'nest') notes.push(esc(`Optional. A kill pays ${ROOMS.nest.parts} components.`));
    if (room.kind === 'core' && !R.world) notes.push(esc(`Boss rule ${R.bossRule}: ${BOSS_RULES[R.bossRule].name}.`));
    if (R.world) { const extra = net(s, 'fightNote', room); if (extra) notes.push(esc(extra)); }
    body += notes.map((n) => note(n)).join('');
    const meet = R.world ? meetingOf(s, isUp, room.id) : null, helping = !!meet; // a runner fighting it (runners.mjs)
    if (helping) body += roomRunner(s, meet);
    acts = (helping ? btn('assist', 'Help', { primary: true, tip: `Help ${meet.r.handle}: they fight beside you, and take no XP.` }) : btn('engage', 'Engage', { primary: true }))
      + (slippable(s, room) && slipsLeft(s) ? btn('slip', 'Slip past', { tip: slipTip(s) }) : '');
    if (sc.slipped) body += note('Slipped past. Walk on, or engage.', 'dim');
  } else if (isSocket(s, room) && socketOpen(s, room)) {
    ({ body, acts } = socketCard(s, room));
  } else if (fightKind(room)) {
    const k = whoOf(s, room);
    body = holder(iconOf(s, room), k.short, k.sub, '', 'down', hackerLevel(s)) + (R.down[room.id] != null ? note(esc(net(s, 'downNote', room) || (rebootOf(s) ? `Down until ${R.name} reboots, ${fmtLeft(rebootOf(s).ms)} after its last fight room falls.` : null) || `Back ${fmtLeft(respawnMs(s, room))} after it falls${farmed(s) ? ' (fast: this server is Mapped or yours)' : ', faster once the server is Mapped'}. Never while you stand in it.`), 'dim') : '');
    const won = R.visit?.metWon; // a room you won beside a runner: their standing, up
    if (won?.room === room.id && runnerOf(s, won.h)) body += `<div class="rc-room">${runnerRow(s, runnerOf(s, won.h)).replace(/<\/div>$/, `<span class="rc-gain">+${gainOf(runnerOf(s, won.h))}</span></div>`)}<p class="rc-line">${tierBar(s, won.h, { climb: room.id })}</p></div>`;
  } else if (room.kind === 'cache') {
    // Standing in it, you see what it is: take it or leave it.
    const full = cacheFull(s, room), bait = !room.mirror && isBait(s, room), lose = pctOf(s, ROOMS.bait);
    if (full) {
      body = note(esc(room.mirror ? mirrorLine(s, room) : bait ? `Bait. Taking it costs ${lose} Integrity.` : 'Clean: credits.'), bait || room.mirror ? 'hot' : '');
      acts = btn('pull', room.mirror ? 'Break the mirror' : 'Take it', { primary: !bait && !room.mirror, hot: bait || room.mirror, note: bait ? `−${lose} Integrity` : '' }) + '<button type="button" class="btn" data-fp-pop-close>Leave it</button>';
    } else body = note('Credits.', 'dim');
  } else if (room.kind === 'vault') {
    const open = opened(s, room), has = R.visit.keys.includes(room.id), main = room.id === g.vaults[0], force = pctOf(s, ROOMS.force);
    const left = open && R.world ? net(s, 'vaultLeft', room) || 0 : 0;
    if (room.farm) {
      body = note(esc(open ? 'The ledger is open. The Coldwallet waits past it.' : 'Opens on the Foreman\'s badge word and the Heatsink\'s cycle tag: beat them both.'));
      acts = open ? '' : btn('open', 'Open', { primary: true });
    } else {
      body = open ? (main ? note('The Core is unsealed.') : '') + (left ? note(esc(`${left} ${left === 1 ? 'file' : 'files'} still in it.`)) : '') : note(esc(has ? `Your key fits.${main ? ' Opening it unseals the Core.' : ''}` : `Its key is in ${guardOf(s, room.id) ? labelOf(s, guardOf(s, room.id)) : 'an elite'}.${main ? ' Opening it unseals the Core.' : ''}`));
      acts = open ? (left ? btn('pull', 'Take them', { primary: true }) : '') : btn('open', 'Open', { primary: true, disabled: !has, note: has ? 'your key' : 'no key' }) + btn('force', 'Force it', { hot: true, note: `−${force} Integrity` });
      const files = !open && R.world && main ? net(s, 'vaultLeft', room) || 0 : 0; // what opening it pays, in sight before you act (the picked *On the screen*)
      if (files) body += `<div class="pay-row"><span class="rw" title="${esc(`Files\nVault\nOpening it puts them in your pack.\n▸ ${files} ${files === 1 ? 'file' : 'files'}.`)}">${glyph('storage')}<b>${files}</b></span></div>`;
    }
  } else if (room.kind === 'secret') {
    const full = cacheFull(s, room);
    body = note(full ? 'A stash: credits, now and then a blue.' : 'Taken. It fills again in two hours.', full ? '' : 'dim');
    acts = full ? btn('pull', 'Take it', { primary: true }) + '<button type="button" class="btn" data-fp-pop-close>Leave it</button>' : '';
  } else if (room.kind === 'stash') {
    body = note(cacheFull(s, room) ? 'The server\'s code, kept for its owner.' : 'Empty. It fills again in two hours.', cacheFull(s, room) ? '' : 'dim');
    acts = cacheFull(s, room) ? btn('pull', 'Take it', { primary: true }) : '';
  } else if (room.kind === 'rest') {
    body = note('The hunter never comes in.', 'dim');
    const used = restUsed(R, room);
    acts = btn('rest', used ? 'Rested' : 'Rest', { primary: !used && restGain(s) > 0, disabled: used || !restGain(s), note: used ? 'once a visit' : restGain(s) ? `+${restGain(s)} Integrity` : 'Integrity full' });
  } else if (room.kind === 'entry') {
    const files = R.world ? net(s, 'entryFiles') || 0 : 0;
    body = files ? note(esc(`${files} ${files === 1 ? 'file' : 'files'} left here for you.`)) : note('The hunter never comes in.', 'dim');
    if (files) acts = btn('pull', 'Take', { primary: true });
  }
  else if (isPuzzle(room.kind)) {
    // A puzzle room: its board opens over the map as you walk in (puzzle-view.mjs); closed, Play opens it again.
    const pst = puzzleState(s, room), M = PUZZLES[room.kind];
    body = holder(room.kind, M.title, M.name, '', 'pz') + note(esc(M.rule), 'dim');
    acts = `<button type="button" class="btn${pst === 'ready' || pst === 'live' ? ' primary' : ''}" data-pz-open>${pst === 'live' ? 'Resume' : pst === 'ready' ? 'Play' : 'The board'}</button>`;
  }
  else if (room.kind === 'den') body = note(g.hunter === 'track' ? 'The Tracker sleeps here.' : 'The Patroller walks its loop from here.', 'dim');
  else if (room.kind === 'empty') body = note('Nothing here.', 'dim');
  else if (room.kind === 'purse') body = note(cacheFull(s, room) ? 'A few credits.' : `Taken. Full again in ${clock(refillAt(s, room))}.`, 'dim');
  // A thread's business here (threads-view.mjs): who waits in it and Talk (Read, Take…), the file standing in it.
  if (R.world && s.threads && !sc) { const th = threadCard(s, room, true, holder, note, btn); if (th.body) body = th.body + (room.nook ? '' : body); acts = th.acts + acts; }
  // An Install job's item, carried for this room: Install it (nothing holds the room).
  const item = !sc && net(s, 'plantHere', room);
  if (item) acts = btn('install', 'Install', { primary: true, note: item, tip: `Install ${item} here. The contract is then ready to deliver.` }) + acts;
  return cardOf(st, true, labelOf(s, room), jobNote(s, room) + body + hunterNote(s, room), acts, !!sc, addrOf(s, room.id));
}
// A socket you stand in (sockets.mjs): what runs in it, or the Build card. Each codebase you know is a row: its icon and
// name, its rule in a line, what it costs here (each part lit when you hold it), and Build.
function socketCard(s, room) {
  const R = s.rooms, p = programIn(s, room.id);
  if (p) {
    const P = PROGRAMS[p], off = socketOff(s, room), bay = p === 'defrag' && !off;
    const body = holder(p, P.name, `Program · ${P.weight}${off ? ' · offline' : ''}`, '', 'prog') + note(esc(P.rule), off ? 'dim' : '') + (off ? note(esc(WORLD.view?.offNote?.(s, room) || 'Offline.'), 'hot') : '');
    const used = !!R.visit?.bays?.[room.id], gain = Math.min(R.max - sigOf(s), Math.round(R.max * SOCKET.rest));
    // A Lure: the families you've met, the one it calls lit.
    const lure = p === 'lure' && !off ? `<p class="bp-lure">${lureFamilies(s).map((f) => `<button type="button" class="btn small${R.lure === f ? ' primary' : ''}" data-command="lure ${f}" aria-pressed="${R.lure === f}">${esc(familyName(f))}</button>`).join('')}</p>` : '';
    const acts = lure + (bay ? btn('rest', used ? 'Rested' : 'Rest', { primary: !used && gain > 0, disabled: used || gain <= 0, note: used ? 'once a visit' : gain > 0 ? `+${gain} Integrity` : 'Integrity full' }) : '')
      + `<button type="button" class="btn small" data-rooms="uninstall" title="Uninstall: Returns half its components and code.">Uninstall</button>`;
    return { body, acts };
  }
  if (socketOff(s, room)) return { body: note(esc(WORLD.view?.offNote?.(s, room) || 'Offline.'), 'hot'), acts: '' };
  const known = codebasesOf(s).filter((id) => PROGRAMS[id]);
  const m = materialsOf(s), cash = s.server?.credits || 0;
  const rows = known.map((id) => {
    const P = PROGRAMS[id], c = programCost(R, id), why = buildBlock(s, R, room, id);
    const chip = (ok, label, tip) => `<span class="bc${ok ? ' ok' : ''}" title="${esc(tip)}">${label}</span>`;
    const chips = [chip(cash >= c.credits, `${glyph('credits')}${c.credits}`, `${c.credits} credits (you hold ${cash})`),
      ...Object.entries(c.code).map(([k, n]) => chip((m[k] || 0) >= n, `${glyph(k)}${n}`, `${n} ${MATERIALS[k].name} (you hold ${m[k] || 0})`)),
      ...(c.exploit ? [chip((m.exploit || 0) >= c.exploit, `${glyph('exploit')}${c.exploit}`, `${c.exploit} Exploit (you hold ${m.exploit || 0})`)] : [])].join('');
    const blocked = why && !/costs/.test(why);
    return `<li class="bp-prog${why ? ' short' : ''}"><span class="bp-ic">${ic(id)}</span><span class="bp-txt"><b>${esc(P.name)}</b><small>${esc(P.rule)}</small><span class="bp-cost">${chips}</span></span><button type="button" class="btn small${why ? '' : ' primary'}" data-command="build ${id}" ${why ? `disabled title="${esc(blocked ? why : `Short: ${programCostLine(c)}`)}"` : `title="Build: Injects this program now."`}>Build</button></li>`;
  }).join('');
  return { body: `<ul class="bp-list">${rows || '<li class="quiet">You know no codebase yet.</li>'}</ul>`, acts: '' };
}
// A room you're not in: what holds it, its state and its one rule. Its verbs wait until you walk in.
function farCard(s, room) {
  if (!known(s, room.id)) return unknownCard(s, room);
  const st = stateOf(s, room), { who, rule } = aboutOf(s, room);
  let body = exfilNote(s, room);
  if (isSocket(s, room) && socketOpen(s, room)) {
    const p = programIn(s, room.id);
    body += p ? holder(p, PROGRAMS[p].name, `Program · ${PROGRAMS[p].weight}${socketOff(s, room) ? ' · offline' : ''}`, '', 'prog') + note(esc(PROGRAMS[p].rule), 'dim') : note(room.kind === 'core' ? 'The core socket. Walk in to build.' : 'An open socket. Walk in to build.');
    return cardOf(st, false, labelOf(s, room), jobNote(s, room) + body + hunterNote(s, room), '', false, addrOf(s, room.id));
  }
  if (fightKind(room) || room.mirror) {
    const k = whoOf(s, room), up = isUp(s, room) && !(room.kind === 'core' && !coreOpen(s)), f = room.mirror ? fightOf(s, room, 'mirror') : null;
    body += room.mirror ? holder('mirror', `Elite ${familyName(room.family)}`, `behind a mirror · lv ${f.level}`, '', cacheFull(s, room) ? 'hot' : 'down', hackerLevel(s))
      : holder(iconOf(s, room), k.short, k.sub, '', up ? 'hot' : 'down', hackerLevel(s));
  } else if (who) body += note(esc(who));
  if (rule) body += note(esc(rule), /hunter is here|wakes the Tracker/.test(rule) ? 'hot' : 'dim');
  if (s.rooms.world && s.threads) { const th = threadCard(s, room, false, holder, note, btn); if (th.body) body = room.nook ? th.body : body + th.body; }
  return cardOf(st, false, labelOf(s, room), jobNote(s, room) + body + hunterNote(s, room), '', false, addrOf(s, room.id));
}
// The Exfil, when it's in this room and you can see it: its name, running or cornered, and where it runs next.
function exfilNote(s, room) {
  const x = exfilShown(s);
  if (x?.at !== room.id) return '';
  const next = exfilNext(s);
  return holder('archive', x.name, `Exfil · ${next ? 'running' : 'cornered'}`, '', 'exfil') + note(esc(next ? `It runs to ${nameOf(s, next)} on your next move. Corner it.` : `Cornered. Walk in and break its Uplink within ${CONFIG.exfil.escape} cycles.`), next ? 'dim' : '');
}
// A room you've never been in: unknown. The hunter or the Exfil if you can see them
// there; nothing about what it is.
function unknownCard(s, room) {
  const h = hunterOf(s);
  let body = exfilNote(s, room);
  if (hunterSeen(s) && h.at === room.id) body += note(esc(`The ${huntName(h)} is here: walk in and you fight it.`), 'hot');
  if (s.rooms.world && s.threads) body += threadCard(s, room, false, holder, note, btn).body;
  if (!body) body = note("You haven't been in it.", 'dim');
  return cardOf({ word: 'unknown', cls: 'dim' }, false, 'Unknown room', jobNote(s, room) + body + hunterNote(s, room), '', false, addrOf(s, room.id));
}
// Home: Integrity resting, the reconnect wait, what the last visit did, and Connect.
function homeCard(s) {
  const R = s.rooms, t = now(), { sig, wait, need, can } = connectOf(s), full = t + Math.max(0, Math.ceil(((R.max - sig) / (R.max * 0.2 * R.speed)) * 60000));
  const L = R.last;
  // A network disconnect banks the pack and loses the Warm cache (L.banked); the playtest's loses the pack (L.lost).
  const banked = L?.banked != null ? `<li><span class="lbl">banked</span><span>${L.banked} ${L.banked === 1 ? 'item' : 'items'}</span></li>` : '';
  const lost = L?.result === 'lost' ? `<li class="hot"><span class="lbl">lost</span><span>${esc(L.lost ? `${L.why} ${L.lost.length ? `${L.lost.length} unbanked ${L.lost.length === 1 ? 'item' : 'items'} lost: ${L.lost.join(', ')}.` : 'Nothing unbanked was lost.'}` : `${L.why}${L.warm ? ` Warm cache lost${L.held ? `, and its ${L.held} XP` : ''}.` : ''}`)}</span></li>` : '';
  const last = L ? `<ul class="fp-lines">${lost}${banked}<li><span class="lbl">xp</span><span>+${(L.xp || 0).toLocaleString('en-US')}</span></li></ul>` : '';
  const items = R.banked.map((id) => stashItem(s, id)).filter(Boolean);
  const loot = items.length ? `<h3 class="fp-sec">Banked <small>${items.length}</small></h3><ul class="fp-items">${items.slice(-6).map((it) => `<li data-ptip="${esc(it.id)}"><b class="iname r-${shownRarity(it)}">${esc(itemLabel(it))}</b><small class="fp-stats">${Object.keys(it.stats || {}).map((k) => statLine({ [k]: it.stats[k] })).filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}</small></li>`).join('')}</ul>` : '';
  const lines = [sig < R.max ? `Full in ${clock(full)}.` : '', wait > 0 ? `Reconnect in ${clock(R.reconnectAt)}. ${deathMark(R.deaths || 0)}` : '', sig < need ? esc(`You need ${need} Integrity to connect.`) : ''].filter(Boolean).join(' ');
  return `<section class="card fp-screen fp-home"><h2>${R.visits ? `Home · visit ${R.visits}` : 'Home'}</h2><h1>${R.visits ? (L?.result === 'lost' ? 'Disconnected' : 'Jacked out') : 'Ready to connect'}</h1>
    ${lines ? note(lines) : ''}${L?.result === 'lost' ? recapMarkup(L.recap) : ''}${last}<div class="row acts">${btn('connect', 'Connect', { primary: true, disabled: !can, note: can ? '' : wait > 0 ? 'wait' : `${need} Integrity` })}</div>
    <p class="fp-note dim">${esc(`This session: +${xpEarned(s).toLocaleString('en-US')} XP · fights won ${R.stats.won}/${R.stats.fights} · ${BOSSES[RESIDENT].name} ${R.stats.boss.won}/${R.stats.boss.tries}`)}</p>${loot}</section>`;
}
function popCard(s, id) {
  const R = s.rooms;
  if (!R.at) return id === R.graph.entry ? homeCard(s) : farCard(s, R.graph.rooms[id]);
  return id === R.at ? hereCard(s) : farCard(s, R.graph.rooms[id]);
}

// The page in two parts: the map (its pop-up's place a marker) and the pop-up, so a click that only opens or closes a
// pop-up swaps the card and leaves the map's nodes alone (app.js). The popped room's tooltip is held off there too.
export const POP_MARK = '<!--fp-pop-->';
export function roomsMarkup(s, ui = fpUi) { const v = roomsView(s, ui); return v.shell.replace(POP_MARK, v.pop); }
export function roomsView(s, ui = fpUi) {
  const R = s.rooms;
  if (!R) return { shell: '<section class="card"><h2>Rooms</h2><h1>No server</h1></section>', pop: '', id: null };
  const pz = puzzlePanel(s) || (R.world && s.threads ? threadPanel(s, thUi, sweepBlock) : ''), id = pz ? null : popOf(s, ui); // a puzzle room's board, or a thread's dialogue, over the map: the pop-up stands aside
  // Placed beside its room by app.js (placeRoomsPop) once it's drawn: hidden until then.
  const pop = id ? `<div class="map-pop fp-pop" id="fp-pop" data-pop="${esc(id)}" role="dialog" aria-label="${esc(R.at || id !== R.graph.entry ? (known(s, id) ? labelOf(s, R.graph.rooms[id]) : 'Unknown room') : 'Home')}" style="visibility:hidden"><button type="button" class="btn small map-pop-x" data-fp-pop-close title="Close (Esc)" aria-label="Close">×</button>${(withYou = crewWith(s).map((m) => `<div class="rc-room"><p class="rc-with">With you</p>${runnerRow(s, m.r, { sig: m.sig / m.max })}</div>`).join(''), popCard(s, id))}</div>` : '';
  return { shell: `<div class="fp${R.at ? '' : ' home'}">
    ${sprite()}${hudMarkup(s)}
    <section class="panel fp-map${pz ? ' pz-on' : ''}" data-pane="map"><div class="fp-scroll">${mapSvg(s, false)}${mapSvg(s, true)}</div>${R.at ? `<div class="fp-ctrack">${hotRail(s)}${serverTracker(s, (net(s, 'jobs') || []).map((j) => j.id))}</div>` : ''}<button type="button" class="btn small fp-zoom" data-fp-zoom title="Fit the server (double-click the map too). Scroll to zoom, drag to pan." aria-label="Fit the server">⤢</button>${traceMarkup(s, ui)}${POP_MARK}${pz}</section>
  </div>`, pop, id };
}
