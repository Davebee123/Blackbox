// A server as a graph of rooms (docs/servers.md 2). Pure like the combat engine: state in, events out. Two hosts:
//   the playtest  (R0, app.js ?playtest=rooms): one server on a fresh character that's never saved, s.rooms its own,
//                 its Integrity and pack on it (R.signal, R.pack), its clocks ten times as fast.
//   the network   (R1, netrooms.mjs): every server on the real save is a room graph, kept on its location
//                 (loc.floorplan, R.world), s.rooms the one you're connected to. Integrity is the run's (s.run.integrity,
//                 resting at home as s.server.integrity), the pack the run's files (banked by run.mjs when you jack out), and
//                 the world's own rules (what a room spawns, the Resident, takeover, Root, contracts) come through
//                 the WORLD hooks netrooms.mjs fills.
//
//   rooms       a fight (process ▣, elite ◆▣, guard post ◆▣, the core ♛, the hunter's den ☠), an interactable (cache ▤,
//               vault ▥, rest ☰) or an empty junction (·). The marks are the terminal's; the page draws icons. A fight room's family, author and attack set are fixed by the
//               server's seed, so a room is a place you learn. Its mutation rerolls with each respawn, and one respawn
//               in 25 is a rare spawn (★, two levels up, better loot: LOOT.odds.rare).
//   moving      walking is free. A live virus blocks its room: engage it, or step back.
//   keys        the vault's key sits in a guard post on another branch, three or more rooms from the vault. A guard
//               post is an elite to the player (named Elite n with the others, the elite's icon and a KEY badge): its
//               kind stays 'guard' here, and its enemy is a guard or Kestrel ICE. Beat the
//               guard, walk the key back and open the vault (or force it for ROOMS.force of your max). A key lasts one
//               visit: jack out with it and it goes back to its post, guard and all. The vault unseals /core.
//   the hunter  on a medium or large server (from floor 2): a Patroller walks a fixed loop, a Tracker sleeps in its den
//               and wakes when you walk next to it, follows you and loses you at ROOMS.hunter.lose rooms. Either moves a
//               room for every ROOMS.hunter.pace of your moves (a Lab's Tracker every move once awake), and only when you
//               walk or wait: never while you fight, loot, open or rest. It never enters the rest room or the entry.
//   respawns    fight rooms come back on real time (ROOMS.respawn, ×ROOMS speed in the playtest), never while you stand
//               in them; a cache refills. Nothing expires: a week away and the server is just full again.
//   quiet rooms a rogue server's (netrooms.mjs rogueGraph): Empty (nothing in it, cleared as you walk in) and Stash
//               (a few credits, taken as you walk in, full again ROOMS.respawn.purse minutes later).
//   quirk rooms a traced server's quirk (netrooms.mjs placeQuirkRoom), both optional (never in Rooms n/N): a Worm
//               server's nest (a Crawler with its brood out, paying components: addNest) and a Ghostroot server's
//               hidden room (off the map until you clear the room beside it, then open for good, a stash: addSecret,
//               revealSecret).
//   the Exfil   a process smuggling a stolen archive off a rogue server, a loot mob on a visit (CONFIG.exfil; the
//               world decides when one turns up, netrooms.mjs). It starts in a room away from you and flees after each
//               of your moves to the neighbour farthest from you (never your room, never a room with a live virus);
//               with no neighbour farther than where it stands it's cornered and stays. Walk into its room and you
//               fight it; its upload completes after CONFIG.exfil.escape cycles, and the archive is gone.
//   fog         a room is unknown (a "?" chip) until you've been in it; then it's discovered for good (look, below).
//   progress    rooms cleared at least once, for good: a fight room when you first beat it, an interactable when you
//               first use it, a junction when you first walk it. At 50% the whole graph is drawn (the rooms you haven't
//               been in as unknown chips); at 100% the server is Mapped (an item roll two levels over it, and a lump
//               of XP: mappedShare). Caches and puzzle rooms refill in two hours, so they never count (counted).
//   visits      connect at the entry, jack out from any room (the pack banks, the visit is saved), rest at home
//               (Integrity back at CONFIG.signalRest a minute), reconnect after ROOMS.reconnect. Lose a fight and you're
//               disconnected: on the network you keep what the visit paid but its Warm cache (visit.mjs), and
//               CONFIG.deathWait.each more on the wait
//               for each disconnect since your last clean jack out, up to its cap.
//
// Fights are ordinary run fights (combat.mjs selectEncounter, mode 'run') flagged e.rooms: combat.mjs finish hands the
// end back here (hooks.roomEnd), and families.mjs and interrupt.mjs play the room rules (attack sets, the new bodies,
// the interrupt). The Resident is DEADBOLT, under the boss rule the playtest switches (interrupt.mjs BOSS_RULES).
import { openUp, isOpen } from './progression.mjs';
import { warmUp, warmOf } from './visit.mjs';
import { CREW } from './crew.mjs';
import { hooks, emit, warn, active, selectEncounter, encounterVirus, command, maxSignal, hackerOf, hackerLevel, classOf, addItem, takeItem, overflowHeld, stashItem, gainXp, gainCode, xpFor, deedXpFor, rollDrop, fxPct, puzzleUnique } from './combat.mjs';
import { GUARDS, SUBS, LOADOUT, SUBCLASS, defaultSub, ARCHETYPES, BOSSES, FAMILIES, CONFIG, ELITE, ROLLED_MUTATIONS, SERVER, xpToNext, spreadOf, dealFloor } from './data.mjs';
import { botTiers } from './talents.mjs';
import { clearXp } from './sets.mjs';
import { LOOT, vaultRarity, seeded, rollItem, itemLabel, protocolSlots, SLOT_KINDS, chaseStat, MATERIALS } from './gear.mjs';
import { AUTHORS } from './authors.mjs';
import { ROOM_RULES, AUTHOR_FAMILIES, OPENS, openOn, rollSet, applySet, jitterFirst, setsOf, familyName, setName } from './families.mjs';
import { armTicks, bossRule, BOSS_RULES } from './interrupt.mjs';
import { logSet } from './genome.mjs';
import { weightOf, nativeFloor, PARTS, mechRolls } from './parts.mjs';
import { deathRecap } from './recap.mjs';
import { contractDid } from './mail.mjs';
import { TABLE, moveTable, orphanShare, full as tableFull, rareMult } from './table.mjs';
import { addrsOf, byAddr } from './address.mjs';
import { DEPTH, openDepth, applyDeepRule, depthOf, depthsOf, across } from './depths.mjs';
import { gainComponents } from './salvage.mjs';
import { codeCredits } from './pays.mjs';
import { rollObjective, armObjective } from './objectives.mjs';
import { GENES } from './genes.mjs';
import { PROGRAMS, SOCKET, buildProgram, uninstallProgram, programCost, buildBlock as programBlock, costLine as programCostLine, codebasesOf } from './sockets.mjs';
import { PUZZLES, PUZZLE_KINDS, isPuzzle, cipherOf, cgOpen, newPuzzle, puzzleMove, puzzleScore, puzzleStarted, cellOf, boardLines, moveLine } from './puzzles.mjs';
import { spawnRival, rivalOf, rivalAt, rivalMove, rivalMeet, rivalLeave, rivalFight, rivalArm, rivalWon, rivalLost, rivalLine } from './rivals.mjs';
import { meetingOf, pulledOut, know, runnerOf } from './runners.mjs';
import { dealCard, cardLeave, surgeAt, surgeScreen, surgeFight, surgeWon, escortMove, escortArm, escortAfter, packAt, packMove, packFight, packWon, openVaultAt, vaultTaken, vaultMove } from './runcards.mjs';

// ---------- tuning ----------
export const ROOMS = {
  sizes: { small: 8, medium: 12, large: 16 },
  spine: { small: 4, medium: 5, large: 6 }, // entry to /core, both counted
  force: 0.15, bait: 0.1, rest: 0.3, // forcing a vault, pulling bait, the rest room
  // Respawns, in minutes. A server you've Mapped or hold is a farm: at real play's 150 kills an hour (LOOT.killsPerHour)
  // a medium server's fights take about 4 minutes, so its rooms are back as you finish (respawn). Until then it keeps
  // the slow timers (respawnNew): a rest at home takes 3 to 5 minutes, and on the farm timers every visit would fight its
  // way back down the spine (the rooms sim mapped 0 servers in 12). Caches and puzzle boards: 2 hours either way. The
  // core: R0 has no takeover, so it comes back on its own.
  respawn: { process: 2, elite: 5, guard: 3, core: 10, cache: 120, purse: 30 },
  respawnNew: { process: 15, elite: 45, guard: 20, core: 60 },
  // The reboot, on a traced server (not a wild one: rogue servers, SPRAWL-00, lairs and the farm keep their own
  // timers): a fight room that falls stays down until every counted fight room on the server is down; then the
  // server reboots and this many minutes later they all come back at once. A Cron Spawner halves the wait.
  reboot: { minutes: 2 },
  speed: 1, // the playtest runs the clocks ten times as fast (app.js)
  reconnect: 30000, // after you leave, the server takes you back this much later
  rare: 0.04, rareLevel: 2, // one respawn in 25 is a ★ rare spawn (it was one in ten: 11% of all kills on the long climb and 70% of the blues)
  // XP (7.2): a room kill pays 1.25 kills (an elite three times that, via ELITE.xp), a rare spawn five times (twice when
  // one respawn in ten was one: fewer of them, each worth more, the climb's pace kept), the Resident four times, the
  // hunter twice. Mapped pays 5 kills and what the server's first clears paid before they were folded into it: half of
  // each counted fight room's kill (first), in one lump.
  xp: { room: 1.25, first: 0.5, rare: 5, boss: 4, hunter: 2, mapped: 5 },
  // Each fight's size in a room, on top of the run sizes every Integrity fight has (CONFIG.runHp, runDamage): a process at
  // your level costs 20–30% of your Integrity, the Resident wins about one fight in three (2.5). An elite is data.mjs ELITE's
  // size (docs/puzzle-fights.md P3), with nothing on top.
  // stray: SPRAWL-00's strays (netrooms.mjs), the levels 1 to 5 where you learn the ticks: a plain virus's Integrity, lighter hits.
  // exfil: the Exfil (a runner, quick to break): a plain virus's Integrity, light hits.
  // nest: a Worm server's nest, elite-lite: the Crawler and its two hatchlings cost about 40% of your Integrity over the
  // classes at levels 6, 12 and 20 (a process there about 35%, an elite 53%), and almost never lose.
  size: { process: { hp: 1.3, dmg: 0.9 }, elite: { hp: 1, dmg: 1 }, nest: { hp: 2.3, dmg: 1 }, guard: { hp: 1.2, dmg: 0.85 }, hunter: { hp: 1.6, dmg: 0.7 }, boss: { hp: 1.25, dmg: 0.9 }, stray: { hp: 1, dmg: 0.8 }, exfil: { hp: 1.5, dmg: 0.35 }, rival: { hp: 1.3, dmg: 0.9 } },
  slips: 2, // an Infiltrator's slips a visit: past the hunter, or out of a room a virus holds (not the Core)
  hunter: { pace: 2, lose: 5, level: 2 }, // a room per 2 of your moves; a Tracker loses you 5 rooms away; 2 levels over the server (its size: twice a guard's Integrity)
  cache: { credits: [18, 36], code: [2, 4] },
  purse: (level) => 4 + Math.floor(level / 2), // a rogue server's Stash: credits (and 1 code one time in five, netrooms.mjs)
  junctions: 0.2, // about a fifth of the rooms
  sockets: { small: 1, medium: 2, large: 3 }, // socket rooms by size (6.1), a process's room first: clear it and it's yours to build in
  // Puzzle rooms (9.11): one, and a second this often by size; what each pays (L: the server's level). A board played
  // to its end (won or lost) stays done until it refills, a cache's two hours. XP: a kill for a win (intel).
  puzzles: { second: { small: 0.25, medium: 0.5, large: 0.75 }, worm: 3, chase: 2, xp: 1,
    code: (L) => 6 + Math.floor(L / 2), // Quarantine: the whole board's worth of the server's code (a node's share of it, ★ three)
    parts: 3, spare: 2, // Cascade: components, and this many more for each tap left over (Deadlock: parts)
    cache: 1, budget: 0.25, // Ping sweep: a cache's credits (its code as credits), a quarter more for each of the budget left
    trail: 0.5, // the chase: half a cache, and the Tracker loses your trail for the visit
    low: 0.5, // Packet routing, Deadlock and Cryptogram pay less: half a kill's XP
    route: 0.5, // Packet routing: half a cache's code; Deadlock: Cascade's components; Cryptogram: the note
    terminal: 1.5 }, // the terminal (floor 2+) comes this much more often than one board; it pays a cache
  // The quirks' rooms (netrooms.mjs places them): a Worm server's nest, a Ghostroot server's hidden room. Both optional,
  // never in Rooms n/N. The nest: a Crawler with its brood already out (brood fragments), an elite-lite fight, a kill
  // paying parts components (a cache's worth, past a process room's one or two) and xp room kills of XP; it respawns
  // like an elite. The hidden room: a cache's pile and a blue this often, refilled like a cache.
  nest: { brood: 2, parts: 6, xp: 2 },
  secret: { blue: 0.1 },
  honeypot: 2, // a Honeypot's bait pays this many times a cache
  cold: 6, // Cold storage: its viruses sleep until a hit or this cycle (combat.mjs's Sleeper wake)
};
// The server kinds (2.2), as room themes: one rule each, the hunter they keep, and the directory names their rooms take.
export const KINDS = {
  Mailhub: { name: 'Mailhub', rule: 'Spam floods', text: 'Fights on its mail queue bring a Spam Flood.', hunter: 'patrol', author: 'tollgate',
    dirs: ['spool', 'postfix', 'mqueue', 'smtpd', 'relay', 'aliases', 'maildrop', 'bounce', 'virtual', 'transport', 'lmtp', 'pickup', 'qmgr', 'cleanup', 'tlsmgr', 'anvil', 'scache', 'flush'] },
  Relay: { name: 'Name server', rule: 'Hops', text: 'Two links skip a room, for the hunter too.', hunter: 'patrol', author: 'swarmline',
    dirs: ['bind', 'named', 'zones', 'resolv', 'forward', 'slave', 'keys', 'dyn', 'stats', 'hints', 'rndc', 'journal', 'views', 'acl', 'dnssec', 'notify', 'axfr', 'master'] },
  Mirror: { name: 'Mirror', rule: 'Mirrors', text: 'One cache is a mirror with an elite behind it.', hunter: 'track', author: 'palemask',
    dirs: ['www', 'private', 'html', 'assets', 'cdn', 'static', 'uploads', 'cgi-bin', 'logs', 'media', 'themes', 'vhosts', 'certs', 'cache', 'drafts', 'mirror', 'stage', 'public'] },
  Archive: { name: 'Archive', rule: 'Deep storage', text: 'Two vaults with their own keys. The one before the Core unseals it.', hunter: 'track', author: 'glassjaw',
    dirs: ['backups', 'srv', 'cold', 'dumps', 'snapshots', 'incr', 'full', 'catalog', 'index', 'offsite', 'restore', 'media', 'rotate', 'weekly', 'monthly', 'ledger', 'escrow', 'ltfs'] },
  Lab: { name: 'Lab', rule: 'Overheat', text: 'From cycle 10 its rack burns you and every part. Its Tracker is fast.', hunter: 'track', fast: true, author: 'lantern',
    dirs: ['lab', 'tmp', 'bench', 'rig', 'sandbox', 'builds', 'cores', 'gpu', 'scratch', 'fuzz', 'harness', 'probe', 'samples', 'jit', 'debug', 'trace', 'cold', 'kiln'] },
  // The floors' signatures (floors.mjs FLOOR.signature): a Router on Backhaul (2), a Honeypot on the Stacks (3), Cold
  // storage on Coldline (4).
  Router: { name: 'Router', rule: 'Routes', text: 'Two links are one-way, for the hunter too.', hunter: 'track', author: 'tollgate', floor: 2,
    dirs: ['bgp', 'ospf', 'rib', 'fib', 'acl', 'nat', 'qos', 'vlan', 'trunk', 'uplink', 'peer', 'arp', 'mpls', 'lsp', 'edge', 'core-sw', 'lag', 'span'] },
  Honeypot: { name: 'Honeypot', rule: 'Bait', text: 'Every cache is bait, and bait pays double.', hunter: 'patrol', author: 'palemask', floor: 3,
    dirs: ['honey', 'decoy', 'lure', 'canary', 'tarpit', 'sinkhole', 'glue', 'trap', 'fake-db', 'shadow', 'mock', 'bait', 'sticky', 'comb', 'hive', 'jar', 'net', 'snare'] },
  Cold: { name: 'Cold storage', rule: 'Cold', text: 'Viruses sleep until hit or cycle 6. The vault holds two kits.', hunter: 'track', author: 'glassjaw', floor: 4,
    dirs: ['vault', 'frozen', 'tape', 'glacier', 'deep', 'escrow', 'wallet', 'offline', 'airgap', 'rime', 'cellar', 'crypt', 'ledger', 'seal', 'hsm', 'shard', 'keep', 'permafrost'] },
};
export const KIND_IDS = Object.keys(KINDS);
// A traced server's template (data.mjs TEMPLATES) as its kind.
export const KIND_OF = { relay: 'Relay', mailhub: 'Mailhub', mirror: 'Mirror', archive: 'Archive', lab: 'Lab', router: 'Router', honeypot: 'Honeypot', cold: 'Cold' };
// A server kind as the player reads it (the id stays: a Relay is a name server on every screen).
export const kindName = (kind) => KINDS[kind]?.name || kind;
// Its one rule, as a tooltip says it.
export const kindRule = (kind) => (KINDS[kind] ? `${KINDS[kind].rule}: ${KINDS[kind].text}` : '');
// The network's rules (netrooms.mjs fills these; the playtest leaves them empty). Each returns undefined to leave a
// room to the playtest's rules.
//   up(s, room, now)        is its fight there (a wild server's spawns)        back(s, room) / from(s, room): its timer
//   fight(s, room, as)      what its fight is                                    respawn(s, room): minutes
//   coreOpen(s)             the Core unsealed                                   vaultOpen(s, room) / canOpen(s, room)
//   won(s, room, e, how)    what a kill pays besides XP (contracts, leads, drops, Root, the takeover)
//   lost(s, room, e)        a loss (a Resident grows)                           leave(s, how, why): the run ends
//   cleared(s, room) / mapped(s)                                                 rare(s): rare spawns' odds
//   cache(s, room, take) / vault(s, room) / pull(s, room) / drops(s, room, e, rare): what you take goes in the pack
export const WORLD = {};
const world = (s) => !!s.rooms?.world;
// Room kinds: their mark on the map, and what they are.
// What each room is called on the map, its card and in the log.
// boss: a crew boss's room (KESSLER-FARM-00's three); stash: Root 2's /root on a server you hold (netrooms.mjs);
// empty, purse: a rogue server's quiet rooms (Empty, and a Stash of a few credits); nest, secret: the quirks' rooms (a
// Worm server's nest, a Ghostroot server's hidden room).
export const ROOM_LABEL = { down: 'Way down', up: 'Up', nest: 'Nest', secret: 'Hidden room', socket: 'Socket', entry: 'Entry', process: 'Process', elite: 'Elite', guard: 'Elite', core: 'Core', boss: 'Boss', den: "Hunter's den", cache: 'Cache', vault: 'Vault', rest: 'Rest room', junction: 'Junction', stash: 'Stash', empty: 'Empty', purse: 'Stash', quarantine: 'Quarantine', chase: 'Hunter chase', cascade: 'Cascade', sweep: 'Ping sweep', routing: 'Packet routing', deadlock: 'Deadlock', cryptogram: 'Cryptogram', terminal: 'Terminal' };
export const MARKS = { down: '▾', up: '▴', nest: '▦', secret: '▧', socket: '⊕', entry: '⌂', process: '▣', elite: '◆▣', guard: '◆▣', core: '♛', boss: '♛', den: '☠', cache: '▤', vault: '▥', rest: '☰', junction: '·', stash: '▤', empty: '·', purse: '¤', quarantine: '⊞', chase: '⇥', cascade: '≋', sweep: '◎', routing: '╬', deadlock: '⊗', cryptogram: '¶', terminal: '≣' };
// Rooms that hold something you take, and refill (a puzzle room's board, played to its end, refills like a cache).
export const STOCKED = ['cache', 'stash', 'purse', 'secret', ...PUZZLE_KINDS];
export { PUZZLES, PUZZLE_KINDS, isPuzzle };
export const FIGHTS = ['process', 'elite', 'guard', 'core', 'boss', 'socket', 'nest']; // a socket: guarded by a process until its first clear, then never again
// Optional rooms (a quirk's: the nest, the hidden room), a thread's room and the rooms on a long refill (caches and
// puzzle rooms, back in two hours) never count toward Rooms n/N or Mapped.
export const LONG_REFILL = ['cache', ...PUZZLE_KINDS];
export const counted = (x) => !x.nook && !x.optional && !LONG_REFILL.includes(x.kind);
hooks.counted = counted; // for mail.mjs, which this module imports (its contracts read Rooms n/N)
hooks.familiesAt = (L) => Object.keys(OPENS).filter((f) => openOn(f, L, dealFloor(L))); // the virus families open at level L (a Grind contract's)
// A hidden room stays off the map until it opens (revealSecret): no link, no fog, no path, no address, no chip.
export const onMap = (x) => !x.concealed;
export const HUNTERS = {
  patrol: { name: 'Patroller', body: 'bouncer', text: 'Walks a fixed loop, a room for every 2 of your moves.' },
  track: { name: 'Tracker', body: 'tracer', text: 'Wakes when you walk next to its den, then follows you a room for every 2 of your moves. Loses you 5 rooms off.' },
};
const GUARD_POOL = ['watchdog', 'sentinel', 'crawler', 'shredder'], ICE_POOL = ['tracer', 'bouncer'];
export const RESIDENT = 'nb-deadbolt';

// ---------- the graph ----------
const pick = (r, xs) => xs[Math.floor(r() * xs.length)];
// Weighted (w(x) ≥ 0), one draw: the same number of rolls as pick, so a server's other dice stay where they were.
const pickWeighted = (r, xs, w) => { let x = r() * xs.reduce((n, y) => n + w(y), 0); for (const y of xs) if ((x -= w(y)) < 0) return y; return xs.at(-1); };
const key = (x, y) => `${x},${y}`;
export const linksOf = (g) => [...g.links, ...(g.hops || [])];
// A Router's one-way links (g.oneway, [from, to]) run only the way they point: to is never a neighbour's way back.
export const neighbours = (g, id) => linksOf(g).filter(([a, b]) => (a === id || b === id) && !g.oneway?.some(([f, t]) => t === id && f === (a === id ? b : a))).map(([a, b]) => (a === id ? b : a));
// Rooms by distance from one (BFS), through the rooms `can` lets through.
export function distances(g, from, can = () => true) {
  const d = { [from]: 0 }, q = [from];
  while (q.length) { const id = q.shift(); for (const x of neighbours(g, id)) if (!(x in d) && can(x)) { d[x] = d[id] + 1; q.push(x); } }
  return d;
}
export function pathTo(g, from, to, can = () => true) {
  const prev = { [from]: null }, q = [from];
  while (q.length) { const id = q.shift(); if (id === to) break; for (const x of neighbours(g, id)) if (!(x in prev) && (can(x) || x === to)) { prev[x] = id; q.push(x); } }
  if (!(to in prev)) return null;
  const out = [];
  for (let x = to; x != null; x = prev[x]) out.unshift(x);
  return out;
}
// The generator (2.2), from the server's seed, size, kind and floor: the same inputs always build the same server.
//   1 a spine from the entry to /core (ROOMS.spine long), the vault the room before /core
//   2 branches of 1 to 3 rooms off the spine, on a grid so the map draws without crossings
//   3 a loop on a medium server (two branches joined), two on a large; a Relay's two hops
//   4 the rooms' kinds (the table in 2.2), then what each fight room spawns
//   5 its socket rooms (ROOMS.sockets by size, or `sockets`: a Backbone server's one more), at the ends of branches
export function generate(seed, { size = 'medium', kind = 'Mailhub', level = 10, floor = 2, author = null, hunter = null, sockets = null } = {}) {
  for (let t = 0; t < 60; t++) { const g = tryGenerate(seed, t, { size, kind, level, floor, author, hunter }); if (g) { addSockets(g, sockets ?? ROOMS.sockets[size] ?? 1, seed); return g; } }
  throw new Error('No room graph for seed ' + seed);
}
// Socket rooms (6.1, 2.2: at the end of a branch): n new rooms, each a leaf hung off the deepest branch rooms with a free
// cell beside them (never the entry, the vault, the Core, the den or the spine), each guarded on your first visit by a
// process of the server (a fight room's family, author and third part). Clear it once and it's a socket for good. Also
// an older save's graph (netrooms.mjs socketRoomsRestore): g.sockets marks it done. The same graph and seed always add
// the same rooms.
export function addSockets(g, n, seed) {
  if (g.sockets != null) return g;
  const r = seeded(((seed || 1) * 6151 + 97) >>> 0), R = g.rooms, spine = new Set(g.spine);
  const taken = new Set(Object.values(R).map((x) => `${x.x},${x.y}`));
  const fights = Object.values(R).filter((x) => ['process', 'elite'].includes(x.kind) && x.family).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  const bad = new Set([g.entry, g.core, g.den, ...(g.vaults || [])]);
  const free = (p) => [[0, -1], [0, 1], [1, 0], [-1, 0]].map(([dx, dy]) => [p.x + dx, p.y + dy]).filter(([x, y]) => !taken.has(`${x},${y}`) && !(x < 0 && y === 0) && !(y === 0 && x >= 0 && x < g.spine.length));
  let placed = 0;
  for (let i = 0; i < n; i++) {
    const anchors = Object.values(R).filter((x) => !bad.has(x.id) && !spine.has(x.id) && x.kind !== 'socket' && free(x).length)
      .map((x) => ({ x, k: [-(x.depth || 0), neighbours(g, x.id).length, r()] })).sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2]);
    const a = anchors[0]?.x || Object.values(R).filter((x) => !bad.has(x.id) && x.kind !== 'socket' && free(x).length).sort((p, q) => Number(p.id.slice(1)) - Number(q.id.slice(1)))[0];
    if (!a) break;
    const [cx, cy] = free(a)[Math.floor(r() * free(a).length)], id = `r${Math.max(...Object.keys(R).map((k) => Number(k.slice(1)))) + 1}`;
    const like = fights.length ? fights[Math.floor(r() * fights.length)] : null;
    R[id] = { id, kind: 'socket', x: cx, y: cy, depth: (a.depth || 0) + 1, branch: a.branch || a.id, seed: Math.floor(r() * 2 ** 31), ...(like ? { family: like.family, author: like.author, third: like.third || null } : {}) };
    g.links.push([a.id, id]);
    taken.add(`${cx},${cy}`);
    placed++;
  }
  g.sockets = placed;
  return nameRooms(g);
}
// One more socket room (Root 4, a Grid consortium: netrooms.mjs), beside the Core or the spine: open from the start
// (nothing guards it), tagged with what added it.
export function addSocketRoom(g, tag) {
  if (Object.values(g.rooms).some((x) => x.kind === 'socket' && x.extra === tag)) return null;
  const taken = new Set(Object.values(g.rooms).map((x) => `${x.x},${x.y}`)), around = [g.core, ...[...g.spine].reverse()].filter(Boolean);
  let at = null, by = null;
  for (const id of around) {
    const c = g.rooms[id];
    at = [[c.x, c.y - 1], [c.x, c.y + 1], [c.x + 1, c.y]].find(([x, y]) => !taken.has(`${x},${y}`));
    if (at) { by = id; break; }
  }
  if (!at) return null;
  const id = `r${Math.max(...Object.keys(g.rooms).map((k) => Number(k.slice(1)))) + 1}`;
  g.rooms[id] = { id, kind: 'socket', x: at[0], y: at[1], depth: 0, seed: 0, extra: tag, open: true };
  g.links.push([by, id]);
  nameRooms(g);
  return g.rooms[id];
}
// One more rest room (a Stable server, specials.mjs), beside the spine nearest its middle, never left of the entry or
// above the top row (no address moves). It rests once a visit, apart from the server's own (restUsed). g.stable marks
// it done; the same graph always adds the same room.
export function addRestRoom(g) {
  if (g.stable != null) return null;
  const all = Object.values(g.rooms), taken = new Set(all.map((x) => `${x.x},${x.y}`)), y0 = Math.min(...all.map((x) => x.y)), spine = g.spine || [];
  const mid = (spine.length - 1) / 2, around = spine.filter((id) => id !== g.entry && id !== g.core).sort((a, b) => Math.abs(spine.indexOf(a) - mid) - Math.abs(spine.indexOf(b) - mid));
  for (const by of around) {
    const c = g.rooms[by], at = [[c.x, c.y + 1], [c.x, c.y - 1]].find(([x, y]) => y >= y0 && x >= 0 && !taken.has(`${x},${y}`));
    if (!at) continue;
    const id = `r${Math.max(...Object.keys(g.rooms).map((k) => Number(k.slice(1)))) + 1}`;
    g.rooms[id] = { id, kind: 'rest', x: at[0], y: at[1], depth: 0, seed: 0, extra: 'stable' };
    g.links.push([by, id]);
    g.stable = 1;
    nameRooms(g);
    return g.rooms[id];
  }
  g.stable = 0;
  return null;
}
// Puzzle rooms (9.11), a server's from its seed: kinds, each a new leaf room on a free cell off a branch room (never off
// the entry, a vault, the Core, the den, a guard post or a socket, never beside the Core, never left of the entry or above
// the top row, so no address moves). The chase only beside the den (off a room next to it). g.puzzles marks it done
// (also an older save's graph: netrooms.mjs puzzleRoomsRestore). The same graph, seed and kinds always add the same rooms.
export function addPuzzles(g, kinds, seed, spare = []) {
  if (g.puzzles != null) return [];
  const r = seeded(((seed || 1) * 7411 + 313) >>> 0), R = g.rooms, spine = new Set(g.spine || []), added = [];
  const all = () => Object.values(R), taken = new Set(all().map((x) => `${x.x},${x.y}`));
  const x0 = Math.min(0, ...all().map((x) => x.x)), y0 = Math.min(...all().map((x) => x.y), ...(g.sockets != null ? [-1] : []));
  const core = g.core && R[g.core], bad = new Set([g.entry, g.core, g.den, ...(g.vaults || [])]);
  const nearCore = (x, y) => !!core && Math.abs(core.x - x) + Math.abs(core.y - y) <= 1;
  const free = (p) => [[0, -1], [0, 1], [1, 0], [-1, 0]].map(([dx, dy]) => [p.x + dx, p.y + dy]).filter(([x, y]) => !taken.has(`${x},${y}`) && x >= x0 && y >= y0 && !(y === 0 && x < (g.spine || []).length) && !nearCore(x, y));
  const okAnchor = (x) => !bad.has(x.id) && !['guard', 'socket', 'vault', 'core', 'entry', 'den', ...PUZZLE_KINDS].includes(x.kind) && free(x).length;
  const queue = [...kinds], more = spare.filter((k) => !kinds.includes(k));
  for (let q = 0; q < queue.length; q++) {
    const kind = queue[q];
    if (all().some((x) => x.kind === kind)) continue; // never two of a kind on a server
    let pool = kind === 'chase' ? (g.den ? neighbours(g, g.den).map((id) => R[id]).filter((x) => x && okAnchor(x)) : []) : all().filter((x) => okAnchor(x) && !spine.has(x.id));
    if (!pool.length && kind !== 'chase') pool = all().filter(okAnchor);
    if (!pool.length) { if (more.length) queue.push(more.shift()); continue; } // no room for it: another kind in its place
    pool.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
    const a = pool[Math.floor(r() * pool.length)], cells = free(a), [cx, cy] = cells[Math.floor(r() * cells.length)];
    const id = `r${Math.max(...Object.keys(R).map((k) => Number(k.slice(1)))) + 1}`;
    R[id] = { id, kind, x: cx, y: cy, depth: (a.depth || 0) + 1, branch: a.branch || a.id, seed: Math.floor(r() * 2 ** 31) };
    g.links.push([a.id, id]);
    taken.add(`${cx},${cy}`);
    added.push(R[id]);
  }
  g.puzzles = added.length;
  nameRooms(g);
  return added;
}
// A quirk's room (netrooms.mjs): one new leaf room on a free cell beside an anchor, on the same rules as a puzzle room's
// cells (never left of the entry, above the top row or on the spine's row, so no address moves; not beside the Core).
// The anchor: a branch room (never the entry, a vault, the Core, the den, a stash, a thread's room or another quirk
// room, nor a guard post, a socket or a puzzle room) that `ok` lets through, picked by the seed among them by id. On a
// crowded server, in turn: a spine room's free side, the kinds `wide` names (a guard post, a socket or a puzzle room),
// then a cell beside the Core (it never links to it). The same graph and seed always add the same room. Its kind and
// extra fields come from `room`.
function addLeaf(g, seed, salt, ok, room, wide = []) {
  const r = seeded((((seed || 1) * 8191 + salt) >>> 0) || 1), R = g.rooms, spine = new Set(g.spine || []);
  const all = Object.values(R), taken = new Set(all.map((x) => `${x.x},${x.y}`));
  const x0 = Math.min(0, ...all.map((x) => x.x)), y0 = Math.min(...all.map((x) => x.y), ...(g.sockets != null ? [-1] : []));
  const core = g.core && R[g.core], bad = new Set([g.entry, g.core, g.den, ...(g.vaults || [])]);
  const nearCore = (x, y) => !!core && Math.abs(core.x - x) + Math.abs(core.y - y) <= 1;
  const never = ['vault', 'core', 'entry', 'den', 'stash'], side = ['guard', 'socket', ...PUZZLE_KINDS];
  let loose = false;
  const free = (p) => [[0, -1], [0, 1], [1, 0], [-1, 0]].map(([dx, dy]) => [p.x + dx, p.y + dy]).filter(([x, y]) => !taken.has(`${x},${y}`) && x >= x0 && y >= y0 && !(y === 0 && x < (g.spine || []).length) && (loose || !nearCore(x, y)));
  const fit = (x, also) => !bad.has(x.id) && !x.nook && !x.optional && !x.extra && !never.includes(x.kind) && (!side.includes(x.kind) || also.includes(x.kind)) && ok(x) && free(x).length;
  const byId = (a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1));
  let pool = [];
  for (const [also, onSpine, near] of [[[], false, false], [[], true, false], [wide, true, false], [wide, true, true]]) {
    loose = near;
    pool = all.filter((x) => fit(x, also) && (onSpine || !spine.has(x.id))).sort(byId);
    if (pool.length) break;
  }
  if (!pool.length) return null;
  const a = pool[Math.floor(r() * pool.length)], cells = free(a), [cx, cy] = cells[Math.floor(r() * cells.length)];
  const id = `r${Math.max(...Object.keys(R).map((k) => Number(k.slice(1)))) + 1}`;
  R[id] = { id, x: cx, y: cy, depth: (a.depth || 0) + 1, branch: a.branch || a.id, seed: Math.floor(r() * 2 ** 31), optional: true, ...room(a) };
  nameRooms(g);
  return { room: R[id], at: a };
}
// A Worm server's nest (its Nest quirk): a dead end off a branch room, a fight room of its own (a Crawler and its brood).
export function addNest(g, seed) {
  if (Object.values(g.rooms).some((x) => x.kind === 'nest')) return null;
  const got = addLeaf(g, seed, 4099, () => true, () => ({ kind: 'nest' }), ['guard', 'socket', ...PUZZLE_KINDS]);
  if (got) g.links.push([got.at.id, got.room.id]);
  return got?.room || null;
}
// A Ghostroot server's hidden room (its Hidden quirk): beside a process or elite room off the spine (a guard post or a
// socket on a crowded server, any room on a boxed-in one), and off the map until you clear that room (revealSecret): no
// link until then, so the fog, the hunter, paths and the map never see it.
export function addSecret(g, seed) {
  if (Object.values(g.rooms).some((x) => x.kind === 'secret')) return null;
  const room = (a) => ({ kind: 'secret', concealed: true, off: a.id });
  const got = addLeaf(g, seed, 6007, (x) => ['process', 'elite', 'guard', 'socket'].includes(x.kind) && !x.mirror, room, ['guard', 'socket'])
    || addLeaf(g, seed, 6007, () => true, room, ['guard', 'socket', ...PUZZLE_KINDS]); // boxed in: beside any room, open once it's cleared
  return got?.room || null;
}
// The hidden room beside a room you just cleared opens: linked for good, on the map as a room you haven't been in, with a
// line saying where. Returns it, or null.
export function revealSecret(s, by) {
  const R = s.rooms, g = R?.graph, x = g && by ? Object.values(g.rooms).find((r) => r.concealed && r.off === by.id) : null;
  if (!x) return null;
  delete x.concealed;
  g.links.push([by.id, x.id]);
  R.seen[x.id] ||= 'shape';
  if (R.visit) (R.visit.revealed ||= []).push(x.id); // the map fades its chip in (floorplan-view.mjs)
  say(s, `A hidden room opens off ${by.path}.`, 'rooms-reveal');
  return x;
}
// A Mailhub's mail queue: the Patroller's loop, or on a server without one its longest branch with a fight room on it
// (the lowest ids first on a tie), so every Mailhub has its Spam floods. Nothing rolled: an older graph gets the same queue.
export function markQueue(g) {
  const R = g.rooms, spine = new Set(g.spine || []);
  if (Object.values(R).some((x) => x.queue)) return g;
  const by = {};
  for (const x of Object.values(R)) if (!spine.has(x.id) && x.branch && !x.optional && !x.nook) (by[x.branch] ||= []).push(x);
  const fights = (xs) => (xs.some((x) => ['process', 'elite'].includes(x.kind) && !x.mirror) ? 1 : 0);
  const best = Object.values(by).sort((a, b) => fights(b) - fights(a) || b.length - a.length || Math.min(...a.map((x) => Number(x.id.slice(1)))) - Math.min(...b.map((x) => Number(x.id.slice(1)))))[0];
  for (const x of best || []) x.queue = true;
  return g;
}
// Which puzzles a server gets, from its seed: one, two this often by its size (ROOMS.puzzles.second), never two of a
// kind. Quarantine leans to Worm-family servers, the chase comes only where a Tracker sleeps, the terminal from floor 2
// (PUZZLES.terminal.from); the rest anywhere.
export function puzzleKinds(g, seed, { size = 'medium', worm = false, floor = 1 } = {}) {
  const P = ROOMS.puzzles, r = seeded(((seed || 1) * 9173 + 41) >>> 0);
  const n = 1 + (r() < (P.second[size] ?? 0.5) ? 1 : 0), w = { quarantine: worm ? P.worm : 1, chase: g.hunter === 'track' && g.den ? P.chase : 0, cascade: 1, sweep: 1, routing: 1, deadlock: 1, cryptogram: 1, terminal: floor >= PUZZLES.terminal.from ? P.terminal : 0 }, out = [];
  while (out.length < n) {
    const left = PUZZLE_KINDS.filter((k) => w[k] > 0 && !out.includes(k)), sum = left.reduce((a, k) => a + w[k], 0);
    if (!left.length) break;
    let x = r() * sum, k = left[0];
    for (const c of left) if ((x -= w[c]) < 0) { k = c; break; }
    out.push(k);
  }
  return out;
}
function tryGenerate(seed, attempt, { size, kind, level, floor, author, hunter }) {
  const r = seeded((seed * 7919 + attempt * 104729 + 13) >>> 0);
  const N = Math.min(18, ROOMS.sizes[size] + Math.max(0, floor - 3)), L = ROOMS.spine[size];
  const rooms = {}, links = [], grid = {};
  const add = (id, x, y, extra = {}) => { rooms[id] = { id, x, y, depth: 0, ...extra }; grid[key(x, y)] = id; return rooms[id]; };
  const link = (a, b) => links.push([a, b]);
  for (let i = 0; i < L; i++) { add(`r${i}`, i, 0, { spine: i }); if (i) link(`r${i - 1}`, `r${i}`); }
  const deg = (id) => links.filter(([a, b]) => a === id || b === id).length;
  let n = L;
  for (let guard = 0; n < N && guard < 400; guard++) {
    // A parent: a spine room before the vault, or a branch room under depth 3, with a free cell beside it.
    const free = (p) => [[0, -1], [0, 1], [1, 0], [-1, 0]].filter(([dx, dy]) => (p.spine == null || dx === 0) && !grid[key(p.x + dx, p.y + dy)] && !(p.x + dx < 0 && p.y + dy === 0));
    const pool = Object.values(rooms).filter((p) => (p.spine == null ? p.depth < 3 : p.spine <= L - 3) && free(p).length && deg(p.id) < 4);
    if (!pool.length) return null;
    const w = pool.map((p) => ({ p, w: (p.spine != null ? 1.4 : 1) / (1 + Math.max(0, deg(p.id) - 1) * 1.5) }));
    let x = r() * w.reduce((a, b) => a + b.w, 0), parent = w[0].p;
    for (const c of w) if ((x -= c.w) < 0) { parent = c.p; break; }
    const [dx, dy] = pick(r, free(parent));
    const id = `r${n++}`;
    add(id, parent.x + dx, parent.y + dy, { depth: parent.depth + 1, branch: parent.branch || id });
    link(parent.id, id);
  }
  if (n < N) return null;
  const g = { rooms, links, hops: [], loops: [], entry: 'r0', core: `r${L - 1}`, vaults: [`r${L - 2}`], spine: Array.from({ length: L }, (_, i) => `r${i}`) };
  const want = Math.max(kind === 'Router' ? 1 : 0, size === 'large' ? 2 : size === 'medium' ? 1 : 0), banned = new Set([g.core, g.vaults[0]]);
  // Loop candidates: two grid neighbours not yet linked (never the vault or /core), whose cycle is 4 to 7 rooms.
  const loopCands = () => {
    const cands = [];
    for (const a of Object.values(rooms)) for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const b = rooms[grid[key(a.x + dx, a.y + dy)]];
      if (!b || banned.has(a.id) || banned.has(b.id) || links.some(([p, q]) => (p === a.id && q === b.id) || (p === b.id && q === a.id))) continue;
      if (a.spine != null && b.spine != null) continue;
      const cyc = pathTo(g, a.id, b.id);
      if (cyc && cyc.length >= 4 && cyc.length <= 7) cands.push({ a: a.id, b: b.id, cyc });
    }
    return cands;
  };
  // A loop through a hop that a Patroller can walk (never the entry's or a vault's).
  const hopped = (c) => !c.cyc.includes(g.entry) && !c.cyc.some((id) => g.vaults.includes(id)) && c.cyc.some((id, j) => j && g.hops.some(([x, y]) => (x === id && y === c.cyc[j - 1]) || (y === id && x === c.cyc[j - 1])));
  if (kind === 'Relay') {
    // Two hops: a link between two rooms a room apart (not through the vault or /core), skipping the one between. They
    // come before the loops, the first one where a loop can run through it, so a Patroller's beat takes it (assign:
    // "the hunter uses them too").
    const pairs = [];
    for (const b of Object.keys(rooms)) for (const a of neighbours(g, b)) for (const c of neighbours(g, b)) if (a < c && !banned.has(a) && !banned.has(c) && !banned.has(b) && !neighbours(g, a).includes(c)) pairs.push([a, c]);
    const shuffled = pairs.sort(() => r() - 0.5), loopy = (p) => { g.hops = [p]; const ok = loopCands().some(hopped); g.hops = []; return ok; };
    const first = want ? shuffled.find(loopy) : null;
    for (const p of first ? [first, ...shuffled.filter((x) => x !== first)] : shuffled) { if (g.hops.length >= 2) break; if (g.hops.some(([x, y]) => [x, y].some((id) => p.includes(id)))) continue; g.hops.push(p); }
    if (g.hops.length < 2) return null;
  }
  // Loops (on a Relay, one through a hop first).
  const shuffled = loopCands().sort(() => r() - 0.5), first = kind === 'Relay' ? shuffled.filter(hopped) : [];
  if (kind === 'Relay' && want && !first.length) return null; // no loop through a hop: another layout
  for (const c of [...first, ...shuffled.filter((c) => !first.includes(c))]) {
    if (g.loops.length >= want) break;
    if (g.loops.some((l) => l.cyc.some((id) => c.cyc.includes(id)))) continue;
    link(c.a, c.b);
    g.loops.push(c);
  }
  if (g.loops.length < want) return null;
  if (kind === 'Router' && !oneWay(g, r)) return null;
  return assign(g, r, { size, kind, level, floor, author, hunter, N, L }) ? g : null;
}
// A Router's routes: two links on its loops turn one-way, each the way round its loop, never the vault's or the Core's;
// every room still reaches every other.
function oneWay(g, r) {
  const bad = new Set([g.core, ...g.vaults]), cands = [];
  for (const c of g.loops) { const cyc = [...c.cyc, c.cyc[0]], flip = r() < 0.5; for (let j = 1; j < cyc.length; j++) { const e = flip ? [cyc[j], cyc[j - 1]] : [cyc[j - 1], cyc[j]]; if (!e.some((x) => bad.has(x))) cands.push(e); } }
  const all = Object.keys(g.rooms).filter((id) => id !== g.core), reachAll = () => all.every((id) => all.every((x) => x in distances(g, id)));
  for (const e of cands.sort(() => r() - 0.5)) {
    if ((g.oneway ||= []).length >= 2) break;
    g.oneway.push(e);
    if (!reachAll()) g.oneway.pop();
  }
  return (g.oneway?.length || 0) >= 2 || ((g.oneway = null), false);
}
// What each room is (2.2's table, R0's room kinds), and what its fights spawn.
function assign(g, r, { size, kind, level, floor, author, hunter, N, L }) {
  const R = g.rooms, all = Object.keys(R), spine = new Set(g.spine);
  const set = (id, k, extra = {}) => Object.assign(R[id], { kind: k, ...extra });
  set(g.entry, 'entry'); set(g.core, 'core', { boss: RESIDENT }); set(g.vaults[0], 'vault');
  const free = () => all.filter((id) => !R[id].kind);
  const offSpine = () => free().filter((id) => !spine.has(id));
  const dVault = distances(g, g.vaults[0], (x) => x !== g.core);
  // The key: a guard post on another branch, 3+ rooms from the vault (the farthest end of a branch, by the dice).
  const farFrom = (d, xs) => xs.filter((id) => (d[id] ?? 0) >= 3).sort((a, b) => neighbours(g, a).length - neighbours(g, b).length || d[b] - d[a] || r() - 0.5);
  const guard = farFrom(dVault, offSpine())[0];
  if (!guard) return false;
  set(guard, 'guard', { key: g.vaults[0] });
  if (kind === 'Archive') {
    // Deep storage: a second vault at the end of a branch, its own guard post 3+ rooms from it.
    const v2 = offSpine().filter((id) => neighbours(g, id).length === 1 && (dVault[id] ?? 0) >= 2).sort(() => r() - 0.5)[0];
    if (!v2) return false;
    set(v2, 'vault', { second: true }); g.vaults.push(v2);
    const d2 = distances(g, v2, (x) => x !== g.core);
    const g2 = farFrom(d2, offSpine())[0];
    if (!g2) return false;
    set(g2, 'guard', { key: v2 });
  }
  // The hunter (2.5): on a medium or large server from floor 2 (or forced by the playtest).
  const kindHunter = hunter || KINDS[kind].hunter;
  const hunted = !!hunter || (size !== 'small' && floor >= 2);
  if (hunted) {
    const toKey = pathTo(g, g.entry, guard) || [];
    if (kindHunter === 'patrol') {
      // A Patroller walks a loop (one of the generator's, never through the entry or the rest room), else a path there
      // and back. Its den is on it.
      const loop = g.loops.map((l) => l.cyc).find((cyc) => !cyc.includes(g.entry) && !cyc.some((id) => g.vaults.includes(id)));
      let route = loop, ping = !loop;
      const isHop = (a, b) => (g.hops || []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      if (!route) {
        // (On a Relay, the first such path that crosses a hop, so its Patroller uses one.)
        const starts = offSpine().filter((id) => R[id].kind == null).sort((a, b) => neighbours(g, a).length - neighbours(g, b).length);
        for (const a of starts) {
          const d = distances(g, a, (x) => x !== g.entry && !g.vaults.includes(x) && x !== g.core);
          const far = Object.keys(d).filter((x) => d[x] >= 2 && d[x] <= 3).sort((x, y) => d[y] - d[x])[0];
          if (!far) continue;
          const p = pathTo(g, a, far, (x) => x !== g.entry && !g.vaults.includes(x) && x !== g.core);
          if (!p || p.length < 3) continue;
          route ||= [...p, ...p.slice(1, -1).reverse()];
          if (kind !== 'Relay' || p.some((id, j) => j && isHop(p[j - 1], id))) { route = [...p, ...p.slice(1, -1).reverse()]; break; }
        }
      }
      // A Relay's Patroller that can't take a hop on its loop or its path: a path there and back across a hop instead
      // (a room either side of it, none of them the entry, a vault or the Core).
      const free4 = (x) => x !== g.entry && !g.vaults.includes(x) && x !== g.core;
      const hopOn = (p) => p.some((id, j) => j && isHop(p[j - 1], id)) || (!ping && isHop(p.at(-1), p[0]));
      if (route && ping && kind === 'Relay' && !hopOn(route)) {
        for (const [a, c] of g.hops.filter(([a, c]) => free4(a) && free4(c))) {
          const x = neighbours(g, a).find((id) => id !== c && free4(id) && !isHop(a, id)), y = neighbours(g, c).find((id) => id !== a && id !== x && free4(id) && !isHop(c, id));
          if (x && y) { route = [x, a, c, y, c, a]; ping = true; break; }
        }
      }
      if (!route) return false;
      const den = route.find((id) => !R[id].kind && !spine.has(id)) || route.find((id) => !R[id].kind);
      if (!den) return false;
      set(den, 'den');
      const i = route.indexOf(den);
      g.route = [...route.slice(i), ...route.slice(0, i)];
      g.ping = ping;
    } else {
      // A Tracker's den sits beside the way to the key, a room or more from the entry.
      const dEntry = distances(g, g.entry);
      // (Never so near the entry that the first room you walk into wakes it.)
      const beside = (far) => offSpine().filter((id) => !toKey.includes(id) && neighbours(g, id).some((x) => toKey.includes(x)) && dEntry[id] >= far);
      const den = beside(3).sort(() => r() - 0.5)[0] || beside(2).sort(() => r() - 0.5)[0] || offSpine().filter((id) => dEntry[id] >= 3).sort(() => r() - 0.5)[0] || offSpine().filter((id) => dEntry[id] >= 2).sort(() => r() - 0.5)[0];
      if (!den) return false;
      set(den, 'den');
    }
    g.den = all.find((id) => R[id].kind === 'den');
    g.hunter = kindHunter;
    if (kind === 'Mailhub' && g.route) for (const id of g.route) R[id].queue = true; // the mail queue is the Patroller's loop
  }
  const nearDen = (id) => g.den && neighbours(g, g.den).includes(id);
  const dEntry = distances(g, g.entry);
  // The rest room: mid-spine or one off it, never beside the den or the entry.
  if (size !== 'small') {
    const ok = (id) => !nearDen(id) && !g.route?.includes(id) && id !== g.den;
    const rest = free().filter((id) => (spine.has(id) || neighbours(g, id).some((x) => spine.has(x))) && dEntry[id] >= 2 && ok(id)).sort(() => r() - 0.5)[0]
      || free().filter((id) => dEntry[id] >= 1 && ok(id)).sort((a, b) => dEntry[a] - dEntry[b] || r() - 0.5)[0];
    if (!rest) return false;
    set(rest, 'rest');
  }
  const count = (k) => ({ small: { elite: 0, cache: 1 }, medium: { elite: 1, cache: 2 }, large: { elite: 2, cache: 3 } }[size][k]);
  for (let i = 0; i < count('elite'); i++) { const id = free().filter((x) => dEntry[x] >= 2).sort(() => r() - 0.5)[0]; if (id) set(id, 'elite'); }
  for (let i = 0; i < count('cache'); i++) { const id = offSpine().sort(() => r() - 0.5)[0]; if (id) set(id, 'cache'); }
  // Mirror: one cache is a mirror, with an elite behind it.
  if (kind === 'Mirror') { const c = all.find((id) => R[id].kind === 'cache'); if (c) R[c].mirror = true; }
  // Junctions where branches split (about a fifth, the entry among them, less the socket rooms R0 doesn't build yet:
  // a socket is a process's room first, so R0 keeps the process); the rest are processes.
  const junctions = Math.max(0, Math.round(N * ROOMS.junctions) - 1 - { small: 1, medium: 1, large: 2 }[size]);
  for (const id of free().sort((a, b) => neighbours(g, b).length - neighbours(g, a).length).slice(0, junctions)) if (neighbours(g, id).length >= 2) set(id, 'junction');
  for (const id of free()) set(id, 'process');
  if (kind === 'Mailhub' && !g.route) markQueue(g); // no Patroller: its longest branch is the mail queue
  // What spawns where: a family from the author's open ones (each at least once where there's room), its attack set by
  // the author's taste, a third part fixed for the room. Guard posts take a guard (ICE from floor 2, half the time).
  const fams = (AUTHOR_FAMILIES[author] || AUTHOR_FAMILIES.tollgate).filter((f) => openOn(f, level, floor));
  const fights = all.filter((id) => ['process', 'elite'].includes(R[id].kind) || R[id].mirror).sort();
  const order = [...fams].sort(() => r() - 0.5);
  fights.forEach((id, i) => {
    const family = i < order.length ? order[i] : pick(r, fams);
    const spread = spreadOf(family, level, floor); // its strains' mechanics parts (parts.mjs PARTS.spread)
    const pool = (FAMILIES[family]?.parts || []).filter((p) => p.pool === 'third' && (!p.from || level >= p.from) && (mechRolls(p.gene) || spread.has(p.gene)));
    Object.assign(R[id], { family, author, set: rollSet(family, author, r), third: pool.length && r() < 0.6 ? pickWeighted(r, pool, (x) => weightOf(x.gene, floor, spread)).gene : null }); // a native weighs PARTS.floor on its own floor (parts.mjs)
  });
  for (const id of all) {
    R[id].seed = Math.floor(r() * 2 ** 31);
    if (R[id].kind === 'guard') R[id].guard = floor >= 2 && r() < 0.5 ? pick(r, ICE_POOL) : pick(r, GUARD_POOL);
    if (R[id].kind === 'cache') R[id].baitSeed = Math.floor(r() * 2 ** 31);
    if (R[id].kind === 'vault') R[id].loot = { kind: 'gear', rarity: vaultRarity(r) }; // a treasure chest's rarity (LOOT.vault)
  }
  nameRooms(g);
  return true;
}
// Names: what each room is (Process 2, Elite 1, Vault, Core), numbered when a name repeats (a guard post is named and
// numbered with the elites). path is the label every screen and line shows; dir is its slug, for typing (cd process-2).
export function nameRooms(g) {
  const R = g.rooms, sorted = Object.keys(R).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  const many = {}, nth = {}, base = (x) => x.label || ROOM_LABEL[x.kind] || x.kind;
  for (const id of sorted) many[base(R[id])] = (many[base(R[id])] || 0) + 1;
  for (const id of sorted) {
    const x = R[id], b = base(x);
    nth[b] = (nth[b] || 0) + 1;
    x.path = many[b] > 1 ? `${b} ${nth[b]}` : b;
    x.dir = x.path.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  return g;
}
// Addresses: every room's grid address (C2), address.mjs.
export { addrsOf, byAddr };
export const addrOf = (s, id) => (s.rooms ? addrsOf(s.rooms.graph)[id] : null) || '';

// ---------- the server on you ----------
const nowOf = () => hooks.now?.() ?? Date.now();
const mins = (s, m) => (m * 60000) / (s.rooms?.speed || ROOMS.speed);
// Your Integrity on the server: the playtest's own, or the run's on the network (and at home, what rests there).
export const sigOf = (s) => (world(s) ? (s.run ? s.run.integrity : Math.min(maxSignal(s), s.server.integrity)) : s.rooms.signal);
function setSig(s, n) { if (!world(s)) s.rooms.signal = n; else if (s.run) s.run.integrity = n; }
const ask = (fn, ...a) => { const f = WORLD[fn]; return f ? f(...a) : undefined; }; // a WORLD hook, on the network only
export const roomOf = (s, id) => s.rooms?.graph.rooms[id] || null;
export const hereOf = (s) => (s.rooms?.at ? roomOf(s, s.rooms.at) : null);
export const roomList = (s) => Object.values(s.rooms.graph.rooms).filter(onMap); // a hidden room only once it opens
// Start the playtest's server: a fresh map, you at home with full Integrity.
//   seed, size, kind, level, floor, author: the server. hunter: 'patrol' | 'track' (overrides its kind's). boss: a | b | c.
//   speed: the clocks' speed (the playtest 10). name: shown on the card.
export function startRooms(s, { seed = 1, size = 'medium', kind = 'Mailhub', level = hackerLevel(s), floor = 2, author = null, hunter = null, boss = 'a', speed = ROOMS.speed, name = null } = {}) {
  s.rooms = newRooms(s, { seed, size, kind, level, floor, author, hunter, boss, speed, name });
  s.run = null;
  say(s, `${s.rooms.name}: a ${s.rooms.author.toUpperCase()} ${kindName(s.rooms.kind)}. ${BOSSES[RESIDENT].name} holds the Core.`);
  return s.rooms;
}
// A server's rooms, built and not yet anyone's: the playtest's (startRooms) or a location's (netrooms.mjs, with its
// own graph and world: true). The room state a save keeps: what's cleared, seen, down, taken and opened, for good.
export function newRooms(s, { seed = 1, size = 'medium', kind = 'Mailhub', level = hackerLevel(s), floor = 2, author = null, hunter = null, boss = 'a', speed = ROOMS.speed, name = null, graph = null, world = false, ...more } = {}) {
  kind = KINDS[kind] ? kind : 'Mailhub';
  author = AUTHOR_FAMILIES[author] ? author : KINDS[kind].author;
  graph ||= generate(seed, { size, kind, level, floor, author, hunter });
  const max = maxSignal(s);
  const R = {
    v: 1, fog: FOG, seed, size, kind, level, floor, author, speed, bossRule: world ? null : BOSS_RULES[boss] ? boss : 'a', graph,
    id: (name || serverName(seed, kind)).toLowerCase(), name: name || serverName(seed, kind),
    at: null, visit: null, visits: 0, cleared: {}, seen: {}, been: {}, down: {}, spawns: {}, rare: {}, taken: {}, opened: {},
    signal: max, max, homeAt: nowOf(), reconnectAt: 0, deaths: 0, screen: null, pack: [], banked: [], credits: 0, xpStart: 0,
    log: [], codex: {}, mapped: false, last: null, rolls: 0,
    stats: { fights: 0, won: 0, lost: 0, cuts: 0, wasted: 0, ticks: 0, signalBy: {}, boss: { tries: 0, won: 0 }, hunted: 0, moves: 0, cycles: 0 },
    ...(world ? { world: true } : {}), ...more,
  };
  R.xpStart = xpTotal(s);
  if (graph.core) R.seen[graph.core] = 'shape';
  return R;
}
const NAMES = { Mailhub: 'MERIDIAN-MX', Relay: 'HALVARD-NS', Mirror: 'VANTA-WWW', Archive: 'MOTHWELL-BK', Lab: 'SABLE-LAB', Router: 'TALLIS-RT', Honeypot: 'GLOAM-HP', Cold: 'RIMEVAULT-CS' };
export const serverName = (seed, kind) => `${NAMES[kind] || 'KESSLER-SRV'}-${String(seed % 100).padStart(2, '0')}`;
function say(s, text, type = 'rooms') {
  const R = s.rooms;
  R.log.push(text);
  if (R.log.length > 60) R.log.shift();
  return emit(s, type, text);
}
const deny = (s, text) => { warn(s, text); return null; };
// A room's verb played on the map (roomfx.mjs): its kind, on the last thing said since `first` (null: nothing was).
const fxOn = (s, first, fx) => { const e = s.logs[s.logs.length - 1]; if (e && e.id > first) e.fx = fx; };
const out = (s, first) => s.logs.filter((e) => e.id > first);
const rnd = (R, salt = 0) => seeded((R.seed * 2654435761 + (++R.rolls) * 40503 + salt) >>> 0);

// ---------- time: respawns, refills, rest ----------
// A fight room's virus is up: it never fell, or its timer ran out and you're not standing in it.
// A server on the farm timers (ROOMS.respawn): Mapped, or yours (the network says: netrooms.mjs 'held').
export const farmed = (s) => !!s.rooms?.mapped || !!(world(s) && ask('held', s));
const respawnKind = (room) => (room.kind === 'core' || room.kind === 'boss' ? 'core' : room.kind === 'guard' ? 'guard' : room.kind === 'elite' || room.kind === 'nest' ? 'elite' : 'process'); // a nest like an elite
// A room's respawn in minutes, before a Cron Spawner or a Hostile server: the farm timers once farmed, else the slow ones.
export const respawnBase = (s, room) => (farmed(s) ? ROOMS.respawn : ROOMS.respawnNew)[respawnKind(room)];
export const respawnMs = (s, room) => mins(s, ((world(s) ? ask('respawn', s, room) : undefined) ?? respawnBase(s, room)) * (runs(s, 'cron') && !['core', 'boss'].includes(room.kind) ? 0.5 : 1)); // a Cron Spawner: twice as fast
// The reboot (ROOMS.reboot): a traced server's fight rooms come back together, once every one has fallen.
// R.rebootAt: when the pending (or last) reboot brings them back; R.rebootFrom: when it started.
export const rebooting = (s) => !!s.rooms && !roomList(s).some((x) => x.wild);
const resets = (x) => FIGHTS.includes(x.kind) && x.kind !== 'socket' && (counted(x) || depthOf(x) > 0); // what must be down for a reboot: every depth's fight rooms too (depths.mjs)
export const rebootMs = (s) => mins(s, ROOMS.reboot.minutes * (runs(s, 'cron') ? 0.5 : 1));
// A room that fell at `at` comes back with the first reboot after it, or not yet (null).
const rebootBack = (R, at) => (R.rebootAt != null && R.rebootAt > at ? R.rebootAt : null);
// The fight rooms still up (the reboot waits on them), and the reboot if one is under way; null off a traced server.
export function rebootOf(s, now = nowOf()) {
  if (!rebooting(s)) return null;
  const R = s.rooms, pending = R.rebootAt != null && R.rebootAt > now;
  return { pending, at: pending ? R.rebootAt : null, from: pending ? R.rebootFrom : null, up: pending ? 0 : roomList(s).filter((x) => resets(x) && isUp(s, x, now)).length, ms: rebootMs(s) };
}
// After a kill: the last fight room down starts the reboot.
function rebootCheck(s, now = nowOf()) {
  const R = s.rooms, rb = rebootOf(s, now);
  if (!rb || rb.pending || rb.up) return;
  R.rebootFrom = now;
  R.rebootAt = now + rb.ms;
  say(s, R.mapped ? `Every room is down: ${R.name} goes offline to reboot. Back in ${fmtLeft(rb.ms)}.` : `Every room is down: ${R.name} reboots in ${fmtLeft(rb.ms)}, and they all come back.`, 'rooms-good');
}
// A reboot opens the next depth (depths.mjs), down to DEPTH.max, on a traced server (the network says which: never a
// wild one, a site or a temporary server). The new way down shows at once; its rooms wait in the fog.
export function deepen(s) {
  const R = s.rooms, g = R?.graph, n = g ? depthsOf(g) + 1 : 0;
  if (!g || n > DEPTH.max || !g.core || (R.world && !ask('deepens', s))) return null;
  const up = openDepth(g, n, R.seed || 1, nameRooms);
  if (!up) return null;
  for (const x of Object.values(g.rooms)) if (x.kind === 'down') R.seen[x.id] = 'kind';
  say(s, `${R.name} opens depth ${n}, past the Core.`, 'rooms-good');
  return up;
}
// Offline: a Mapped server with every fight room down reboots with you jacked out (app.js leaveFight), and takes no
// connection until it's back. ms left, or 0. Takes the server's rooms (loc.floorplan), connected or not.
export const offlineLeft = (R, now = nowOf()) => (R?.mapped && R.rebootAt != null && R.rebootAt > now && R.rebooted !== R.rebootAt ? R.rebootAt - now : 0);
export const goesOffline = (s) => !!s.rooms?.at && offlineLeft(s.rooms) > 0;
export function isUp(s, room, now = nowOf()) {
  const R = s.rooms, at = R.down[room.id];
  if (!FIGHTS.includes(room.kind)) return false;
  const w = world(s) ? ask('up', s, room, now) : undefined;
  if (w !== undefined) return w;
  if (room.kind === 'core' && !coreOpen(s)) return true; // sealed, with its Resident behind it
  if (room.kind === 'socket') return !R.cleared[room.id] && !room.open; // guarded until its first clear, then a socket for good
  if (at == null) return true;
  const back = rebooting(s) ? rebootBack(R, at) : at + respawnMs(s, room);
  if (back == null) return false; // down until the reboot
  return now >= back && !(R.at === room.id && (R.inSince ?? 0) < back); // it waits while you stand in it
}
// When a fallen room comes back (ms), or null.
export const backAt = (s, room) => { const w = world(s) ? ask('back', s, room) : undefined, at = s.rooms.down[room.id]; return w !== undefined ? w : at == null ? null : rebooting(s) ? rebootBack(s.rooms, at) : at + respawnMs(s, room); };
// When it fell (the respawn ring's start), or null.
export const downAt = (s, room) => { const w = world(s) ? ask('from', s, room) : undefined, at = s.rooms.down[room.id]; return w !== undefined ? w : at != null && rebooting(s) && rebootBack(s.rooms, at) != null ? s.rooms.rebootFrom : at ?? null; }; // a reboot's ring starts with the reboot
const refillMs = (s, room) => mins(s, ROOMS.respawn[room.kind === 'purse' ? 'purse' : 'cache']) * (room.kind === 'cache' && runs(s, 'mill') ? 0.5 : 1); // a Cache Mill: twice as fast
export const cacheFull = (s, room, now = nowOf()) => STOCKED.includes(room.kind) && (s.rooms.taken[room.id] == null || (room.windfall ? (s.rooms.rebooted || 0) > s.rooms.taken[room.id] : now >= s.rooms.taken[room.id] + refillMs(s, room))); // a Windfall fills with the reboot (depths.mjs)
export const refillAt = (s, room) => (s.rooms.taken[room.id] != null && !room.windfall ? s.rooms.taken[room.id] + refillMs(s, room) : null);
// Bait: one cache in four, fresh with each refill.
export const isBait = (s, room) => room.kind === 'cache' && !room.mirror && !room.windfall && (s.rooms.kind === 'Honeypot' || seeded((room.baitSeed + (s.rooms.spawns[room.id] || 0) * 7919) >>> 0)() < 0.25);
// A Honeypot's bait pays double (its credits and code).
export const baitPays = (s, room) => (s.rooms.kind === 'Honeypot' && isBait(s, room) ? ROOMS.honeypot : 1);
export const coreOpen = (s) => { const w = world(s) ? ask('coreOpen', s) : undefined; return w !== undefined ? w : !!s.rooms.opened[s.rooms.graph.vaults[0]]; };
// A vault opened (the farm's ledger locks again when its keeper is back: netrooms.mjs).
export const opened = (s, room) => { const w = world(s) ? ask('vaultOpen', s, room) : undefined; return w !== undefined ? w : !!s.rooms.opened[room.id]; };
// Your Integrity at home rests back (CONFIG.signalRest of your max a minute, at the clock's speed).
export function signalNow(s, now = nowOf()) {
  const R = s.rooms;
  if (R.world) return s.run ? (active(s) ? s.run.integrity : Math.max(1, Math.min(s.run.max, s.run.integrity, R.fightFrom ?? s.run.max))) : sigOf(s);
  if (active(s) && s.run?.rooms) return s.run.integrity;
  // A fight that just ended (its run not settled yet): what it leaves you, on the server or home.
  if (R.at) return s.run?.rooms ? Math.max(1, Math.min(s.run.max, s.run.integrity, R.fightFrom ?? s.run.max)) : R.signal;
  return Math.min(R.max, Math.floor(R.signal + ((now - R.homeAt) / 60000) * CONFIG.signalRest * R.max * R.speed));
}
// The next room to come back (a fight room, or a cache), for the server card.
export function soonest(s, now = nowOf()) {
  let best = null;
  for (const room of roomList(s)) {
    const at = STOCKED.includes(room.kind) ? (cacheFull(s, room, now) ? null : refillAt(s, room)) : FIGHTS.includes(room.kind) && !isUp(s, room, now) ? backAt(s, room) : null;
    if (at != null && (!best || at < best.at)) best = { room, at };
  }
  return best;
}
export const fmtLeft = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return t >= 3600 ? `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

// A rest room used this visit: the server's own, or a Stable server's second (each once a visit).
export const restUsed = (R, room) => (room.extra === 'stable' ? !!R.visit?.bays?.[room.id] : !!R.visit?.rested);

// ---------- sockets and programs (6, R2: sockets.mjs has the catalogue, codebases and costs) ----------
// R.programs: { roomId: program }. A socket room is a bus slot: guarded by its process until its first clear, then
// open for good. A held server's Core is its core socket (WORLD.coreSocket). A socket the world switches off (a Grid
// socket outside a Grid consortium: WORLD.socketOff) holds its program, idle.
export const isSocket = (s, room) => !!room && (room.kind === 'socket' || (room.kind === 'core' && !!(world(s) && ask('coreSocket', s))));
export const socketOpen = (s, room) => isSocket(s, room) && (room.kind === 'core' || room.open || !!s.rooms.cleared[room.id]);
export const socketOff = (s, room) => !!(world(s) && ask('socketOff', s, room));
export const programIn = (s, id) => s.rooms?.programs?.[id] || null;
// Whether this server runs a program (in a socket that isn't switched off).
export const runs = (s, prog) => { const P = s.rooms?.programs; if (!P) return false; for (const [id, p] of Object.entries(P)) if (p === prog && !socketOff(s, s.rooms.graph.rooms[id])) return true; return false; };
export const roomRuns = (s, room, prog) => !!room && programIn(s, room.id) === prog && !socketOff(s, room);
// A Tunnel's link: its room and the entry, walked free, never by the hunter.
export const tunnelOf = (s) => { const P = s.rooms?.programs || {}; const id = Object.keys(P).find((k) => P[k] === 'tunnel' && !socketOff(s, s.rooms.graph.rooms[k])); return id && id !== s.rooms.graph.entry ? id : null; };
const tunnelLink = (s, a, b) => { const t = tunnelOf(s), e = s.rooms?.graph.entry; return !!t && ((a === t && b === e) || (a === e && b === t)); };
// Where you can walk from a room: its links (a Relay's hops too) and a Tunnel's.
export function walkable(s, id) {
  const g = s.rooms.graph, out = neighbours(g, id), t = tunnelOf(s);
  if (t && id === g.entry && !out.includes(t)) out.push(t);
  if (t && id === t && !out.includes(g.entry)) out.push(g.entry);
  return out;
}

// ---------- progress ----------
export const progressOf = (s) => { const all = roomList(s).filter(counted); return { done: all.filter((x) => s.rooms.cleared[x.id]).length, total: all.length }; };
// (quiet: the entry, cleared as you connect, says nothing.)
function clear(s, room, quiet = false) {
  const R = s.rooms;
  if (R.cleared[room.id]) return false;
  R.cleared[room.id] = nowOf();
  const xs = R.world && FIGHTS.includes(room.kind) ? clearXp(s) : 0; // Full Coverage (3): a share of a kill's XP (sets.mjs)
  if (xs > 0) gainXp(s, Math.max(1, Math.round((xpFor(s, R.level) * xs) / 100)), 'First clear', 'breakin');
  const p = progressOf(s);
  if (!quiet) { say(s, `${room.path} cleared.`, 'rooms-good'); won(R, room); }
  if (p.done * 2 >= p.total && !R.drawn) { R.drawn = true; for (const x of roomList(s)) R.seen[x.id] ||= 'shape'; say(s, 'Half cleared: the whole map is drawn.', 'rooms-good'); }
  if (p.done === p.total && !R.mapped) mapped(s);
  if (R.world) ask('cleared', s, room);
  if (!FIGHTS.includes(room.kind)) revealSecret(s, room); // a hidden room beside a room that isn't a fight: its first clear opens it
  return true;
}
// Silt Map (a unique, explore-xp%): Mapped servers pay more XP.
const exploreMult = (s) => 1 + fxPct(s, 'explore-xp%') / 100;
// What Mapped pays, in kills (deed shares): 5, and half of each counted fight room's kill, its first clear's old pay.
export const mappedShare = (rooms) => rooms.filter((x) => counted(x) && FIGHTS.includes(x.kind))
  .reduce((n, x) => n + ROOMS.xp.first * ROOMS.xp.room * (['core', 'boss'].includes(x.kind) ? ROOMS.xp.boss : x.kind === 'elite' ? ELITE.xp : 1), ROOMS.xp.mapped);
// Mapped's lump of XP, before the Warm cache (the strip shows it beside Rooms: floorplan-view.mjs).
export const mappedXp = (s) => Math.round(deedXpFor(s, s.rooms.level, mappedShare(roomList(s))) * exploreMult(s));
// 100%: Mapped. An item roll two levels over the server, and its lump of XP.
function mapped(s) {
  const R = s.rooms;
  R.mapped = nowOf();
  if (R.visit) R.mappedRest = !!(R.visit.rested || Object.keys(R.visit.bays || {}).length); // the visit that mapped it rested or not (achievements.mjs No Rest)
  for (const x of roomList(s)) R.seen[x.id] = 'kind'; // Mapped: every room discovered (one cleared from afar, too)
  const r = rnd(R, 77), it = addItem(s, rollItem(r, { level: R.level + 2, rarity: r() < LOOT.minor ? 'tuned' : 'stock', cls: classOf(s) }), 'Mapped: ');
  if (it) R.banked.push(it.id);
  const x0 = xpTotal(s);
  gainXp(s, mappedXp(s), `${R.name} Mapped`, 'breakin'); // exploration XP (the old break-ins' share): finishing a server
  const xp = xpTotal(s) - x0 || mappedXp(s); // what it paid, its bonuses in (the line said the base, the card the whole)
  say(s, `MAPPED. ${it ? `${itemLabel(it)} goes in your bank. ` : ''}+${xp} XP.`, 'rooms-good');
  if (!rebooting(s)) say(s, `${R.name}'s rooms now respawn fast: a fight room in ${ROOMS.respawn.process} minutes, a guard post in ${ROOMS.respawn.guard}, an elite in ${ROOMS.respawn.elite}.`, 'rooms-good');
  if (R.world) ask('mapped', s, { xp, item: it }); // what it paid, for the finish card (netrooms.mjs)
}

// ---------- fog (2.6) ----------
// A room is unknown until you've been in it. R.seen[id]:
//   'kind'   discovered: you've stood in it or next to it (on this server, ever). Its icon, name, state and badges
//            show from then on, from anywhere. R.been: the rooms you've stood in.
//   'shape'  drawn but unknown: a "?" chip, nothing about what it is. Two links off (an Infiltrator's two and three),
//            the Core's chip, and every room once half the server is cleared.
// What you've seen stays seen. The hunter and the Exfil show in your room, in a room next to you (an Infiltrator's
// two off) and in a discovered room; anywhere else they're out of sight.
export const FOG = 3; // R.fog: 2 discovered means been in, 3 next to it too, with R.been (a save from before is migrated: fogRestore)
export const reachOf = (s) => (classOf(s) === 'infiltrator' ? 2 : 1);
export function look(s) {
  const R = s.rooms, g = R.graph, here = R.at;
  if (!here) return;
  const reach = reachOf(s), d = distances(g, here);
  for (const [id, n] of Object.entries(d)) if (n === 1) R.seen[id] = 'kind'; else if (n <= reach + 1 && !R.seen[id]) R.seen[id] = 'shape';
  R.seen[here] = 'kind';
  (R.been ||= {})[here] = true;
  if (g.core) R.seen[g.core] ||= 'shape';
}
export const seenOf = (s, id) => s.rooms.seen[id] || null;
// Discovered: you've been in it.
export const known = (s, id) => s.rooms.seen[id] === 'kind';
// A room by name if you've discovered it, else "an unknown room" (the log and the terminal never name what you haven't seen).
export const nameOf = (s, id) => (known(s, id) ? s.rooms.graph.rooms[id].path : 'an unknown room');
// Whether you can see what's in a room right now: yours, one next to you (an Infiltrator's two off), or one you've discovered.
export function inSight(s, id) {
  const R = s.rooms;
  if (!R?.at || !id) return false;
  if (id === R.at || known(s, id)) return true;
  return (distances(R.graph, R.at)[id] ?? 99) <= reachOf(s);
}
// A save from before rooms were unknown until walked (R.fog < 2): a room seen at 'kind' stays discovered unless the
// save can tell you were never in it. A junction, an Empty, a Stash and the entry clear as you walk in, so one at
// 'kind' never cleared was only looked at. Everything else at 'kind' (a fight room you stepped back from, a cache you
// left, the Core, which always showed) can't tell, and stays discovered: an old save loses nothing it knew.
const WALK_CLEARS = ['entry', 'junction', 'den', 'empty', 'purse'];
export function fogRestore(R) {
  if (!R?.graph || (R.fog || 0) >= FOG) return;
  if ((R.fog || 0) < 2) for (const [id, lv] of Object.entries(R.seen || {})) {
    const room = R.graph.rooms[id];
    if (lv !== 'kind' || !room) continue;
    const been = !!R.cleared?.[id] || R.at === id || !!R.visit?.walked?.[id];
    if (been) continue;
    if (WALK_CLEARS.includes(room.kind)) R.seen[id] = 'shape';
  }
  // Fog 3: a room next to you shows too, so been-in moves to R.been; everything discovered before was been in.
  if (!R.been) R.been = Object.fromEntries(Object.entries(R.seen || {}).filter(([, lv]) => lv === 'kind').map(([id]) => [id, true]));
  R.fog = FOG;
}

// ---------- the hunter (2.5) ----------
const forbidden = (s, g, id) => depthOf(g.rooms[id]) > 0 || ['down', 'up'].includes(g.rooms[id]?.kind) || id === g.entry || g.rooms[id]?.kind === 'rest' || g.vaults.includes(id) || id === g.core || roomRuns(s, g.rooms[id], 'defrag') || roomRuns(s, g.rooms[id], 'bulkhead'); // a Defrag Bay is a rest room; a Bulkhead seals its room
function newHunter(s) {
  const g = s.rooms.graph;
  if (!g.den) return null;
  const h = { kind: g.hunter, at: g.den, den: g.den, idx: 0, awake: g.hunter === 'patrol', returning: false, count: 0, down: false, held: 0 };
  return h;
}
export const hunterOf = (s) => s.rooms?.visit?.hunter || null;
export const paceOf = (s, h = hunterOf(s)) => (h && h.kind === 'track' && h.awake && KINDS[s.rooms.kind].fast ? 1 : ROOMS.hunter.pace);
// Where it steps next: the next room of its loop, or a step along the shortest way to you (back to its den once it
// has lost you). It never steps into the entry, the rest room, a vault or /core: it waits at the door.
export function hunterNext(s, h = hunterOf(s)) {
  const R = s.rooms, g = R.graph;
  if (!h || h.down) return null;
  if (h.kind === 'patrol') return g.route[(h.idx + 1) % g.route.length];
  if (!h.awake) return null;
  const to = h.returning ? h.den : R.at;
  if (!to || to === h.at) return null;
  const p = pathTo(g, h.at, to, (x) => !forbidden(s, g, x));
  const next = p?.[1];
  return next && !forbidden(s, g, next) ? next : null;
}
// What a move of yours does to it: a Tracker wakes when you walk next to its den, then it counts your moves and steps.
// Returns true if it walked into you.
function hunterMove(s) {
  const R = s.rooms, g = R.graph, h = hunterOf(s);
  if (!h || h.down) return false;
  if (h.held > 0) { h.held--; return false; }
  if (h.kind === 'track' && !h.awake && !h.lost && h.at === h.den && neighbours(g, h.den).includes(R.at)) {
    h.awake = true; h.count = 0;
    say(s, 'The Tracker wakes.', 'rooms-bad');
    return false;
  }
  h.count++;
  if (h.count < paceOf(s)) return false;
  h.count = 0;
  if (h.kind === 'track' && h.awake && !h.returning && (distances(g, h.at)[R.at] ?? 99) >= ROOMS.hunter.lose) {
    h.returning = true;
    say(s, 'The Tracker loses you.', 'rooms-good');
  }
  const next = hunterNext(s, h);
  if (next) { h.at = next; if (h.kind === 'patrol') h.idx = (h.idx + 1) % g.route.length; }
  // A Snare holds it where it stepped, once a visit.
  if (next && roomRuns(s, g.rooms[next], 'snare') && !R.visit.snared) { R.visit.snared = true; h.held = SOCKET.snare; say(s, `The Snare in ${nameOf(s, next)} holds the ${HUNTERS[h.kind].name} for ${SOCKET.snare} moves.`, 'rooms-good'); }
  if (h.kind === 'track' && h.returning && h.at === h.den) { h.returning = false; h.awake = false; say(s, 'The Tracker is back in its den.', 'rooms-good'); }
  return h.at === R.at;
}
// Words for where it is (ls, the room card): "The Patroller is 2 rooms off, in Cache 1, heading for Process 1."
export function hunterLine(s) {
  const R = s.rooms, g = R.graph, h = hunterOf(s);
  if (!h) return '';
  if (h.down) return `The ${HUNTERS[h.kind].name} is down for this visit.`;
  if (h.kind === 'track' && !h.awake) return `The ${HUNTERS[h.kind].name} is asleep in ${known(s, h.den) ? g.rooms[h.den].path : 'its den'}${h.lost ? ': it lost your trail' : ''}.`;
  if (!hunterSeen(s, h)) return `The ${HUNTERS[h.kind].name} is out of sight.`;
  const d = distances(g, R.at)[h.at] ?? null, where = d == null || d > 3 ? 'far off' : d === 0 ? 'here' : `${d} ${d === 1 ? 'room' : 'rooms'} off`;
  const next = hunterNext(s, h);
  return `The ${HUNTERS[h.kind].name} is ${where}, in ${nameOf(s, h.at)}${next ? `, heading for ${nameOf(s, next)}` : ''}.`;
}
// Where you can see it: in your room, next to you (an Infiltrator's two off) or in a room you've discovered (inSight).
export const hunterSeen = (s, h = hunterOf(s)) => !!h && !h.down && inSight(s, h.at);

// ---------- the Exfil ----------
// A process smuggling a stolen archive off a rogue server, a loot mob on a visit: the world says when one turns up
// (WORLD.exfil, netrooms.mjs), it lives on the visit (R.visit.exfil: { at, seed, name, state: loose | down | gone, seen,
// cornered }) and is gone when you leave.
export const exfilOf = (s) => { const m = s.rooms?.visit?.exfil; return m && m.state === 'loose' && s.rooms.at ? m : null; };
// It goes through any room a live virus doesn't hold (a quiet room, a cleared one, the entry), never into yours.
const exfilCan = (s, id) => id !== s.rooms.at && !isUp(s, s.rooms.graph.rooms[id]);
// Where it runs on your next move: the neighbour farthest from you (graph distance), if farther than where it stands.
// null: cornered (or no Exfil).
export function exfilNext(s, m = exfilOf(s)) {
  const R = s.rooms, g = R.graph;
  if (!m || !R.at) return null;
  const d = distances(g, R.at), cur = d[m.at] ?? 0;
  return neighbours(g, m.at).filter((id) => exfilCan(s, id) && (d[id] ?? 0) > cur).sort((a, b) => d[b] - d[a] || Number(a.slice(1)) - Number(b.slice(1)))[0] || null;
}
// You see it in your room, a room next to you or a room you've discovered (the fog's rules: inSight).
export const exfilSeen = (s, m = exfilOf(s)) => !!m && inSight(s, m.at);
// It turns up in the room farthest from you that no live virus holds (the dice among the farthest), named EXFIL-####.
export function spawnExfil(s, seed) {
  const R = s.rooms, d = distances(R.graph, R.at), r = seeded((seed >>> 0) || 1);
  const ok = roomList(s).filter((x) => x.id !== R.at && d[x.id] != null && !isUp(s, x));
  if (!ok.length) return null;
  const far = Math.max(...ok.map((x) => d[x.id])), pool = ok.filter((x) => d[x.id] === far).sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  R.visit.exfil = { at: pool[Math.floor(r() * pool.length)].id, seed: (seed >>> 0) || 1, name: `EXFIL-${1000 + Math.floor(r() * 9000)}`, state: 'loose', seen: false, cornered: false };
  exfilLook(s);
  return R.visit.exfil;
}
function exfilLook(s) {
  const m = exfilOf(s);
  if (!m || m.seen || !exfilSeen(s, m)) return;
  m.seen = true;
  say(s, `${m.name} is uploading a stolen archive from ${nameOf(s, m.at)}. It runs from you: corner it.`, 'rooms-good');
}
// After each move of yours it runs, or stays put once cornered.
function exfilMove(s) {
  const m = exfilOf(s);
  if (!m) return;
  const next = exfilNext(s, m), was = m.seen && exfilSeen(s, m);
  if (next) { m.at = next; m.cornered = false; if (was) say(s, exfilSeen(s, m) ? `The Exfil runs to ${nameOf(s, next)}.` : 'The Exfil runs out of sight.', 'rooms-cmd'); }
  else if (!m.cornered) { m.cornered = true; if (was && exfilSeen(s, m)) say(s, `The Exfil is cornered in ${nameOf(s, m.at)}.`, 'rooms-good'); }
  exfilLook(s);
}
// Words for where it is (ls): "The Exfil is 2 rooms off, in Empty 1, running for an unknown room."
export function exfilLine(s) {
  const R = s.rooms, m = exfilOf(s);
  if (!m || !exfilSeen(s, m)) return '';
  const d = distances(R.graph, R.at)[m.at], next = exfilNext(s, m);
  return `The Exfil is ${d === 1 ? '1 room' : `${d} rooms`} off, in ${nameOf(s, m.at)}${next ? `, running for ${nameOf(s, next)}` : ': cornered'}.`;
}
// Caught: walk into its room and the fight starts. It never fights back hard; it runs out the clock.
function catchExfil(s, room, opts) {
  const R = s.rooms, m = exfilOf(s);
  say(s, `You corner ${m.name}. Break its Uplink before the upload finishes.`, 'rooms-good');
  R.visit.pending = room.id;
  fight(s, room, { as: 'exfil', pause: !!opts.pause });
}

// A vault a rival opened: its files are the rival's until you beat it (rivals.mjs).
const rivalHolds = (s, room) => { const v = s.rooms.visit?.rival; return !!v?.vault && v.state !== 'down' && room.id === s.rooms.graph.vaults[0]; };

// ---------- a visit ----------
export function connect(s) {
  const R = s.rooms, first = s.serial, now = nowOf();
  if (!R) return [];
  settle(s);
  if (R.at) { deny(s, `You are already on ${R.name}.`); return out(s, first); }
  if (overflowHeld(s)) { deny(s, `Your overflow holds ${overflowHeld(s)}. Make room in your stash to connect.`); return out(s, first); } // combat.mjs addItem
  if (now < R.reconnectAt) { deny(s, `${R.name} won't take you back for ${fmtLeft(R.reconnectAt - now)}.`); return out(s, first); }
  if (offlineLeft(R, now)) { deny(s, `${R.name} is offline, rebooting. Back in ${fmtLeft(offlineLeft(R, now))}.`); return out(s, first); }
  const sig = signalNow(s, now);
  if (sig < Math.ceil(R.max * CONFIG.zone.minSignal)) { deny(s, `You need ${Math.ceil(R.max * CONFIG.zone.minSignal)} Integrity to connect. You have ${sig}. It rests back at home.`); return out(s, first); }
  R.max = maxSignal(s);
  R.signal = Math.min(R.max, sig);
  enter(s, now);
  return out(s, first);
}
// In at the entry: a new visit (the network's connect sets up the run first, netrooms.mjs). keys: the vault keys you
// walk in with (a key cracker's, netrooms.mjs).
export function enter(s, now = nowOf(), { keys = [] } = {}) {
  const R = s.rooms;
  if (R.world) R.max = s.run.max;
  R.visits++;
  R.fightFrom = null; // in with the Integrity you connected with, never a fight's from an earlier visit
  R.at = R.graph.entry;
  R.inSince = now;
  R.visit = { n: R.visits, walked: { [R.graph.entry]: true }, keys: [...keys], rested: false, moves: 0, hunter: newHunter(s), slips: 0, back: null, xp0: xpTotal(s), warm: R.warmCarry || 0 }; // Deadman's Switch kept the last visit's Warm cache (combat.mjs disconnect)
  delete R.warmCarry;
  R.screen = null;
  look(s);
  const fresh = clear(s, R.graph.rooms[R.graph.entry], true);
  stood(s, R.graph.rooms[R.graph.entry]);
  say(s, `CONNECTED to ${R.name}, visit ${R.visits}.${R.visit.hunter ? ` A ${HUNTERS[R.visit.hunter.kind].name} walks this server.` : ''}`);
  if (!fresh && !R.mapped) { const p = progressOf(s); if (p.done === p.total) mapped(s); } // done before caches and boards stopped counting
  if (R.world) { const seed = ask('exfil', s, now); if (seed) spawnExfil(s, seed); } // an Exfil this visit (netrooms.mjs: rogue servers, your cooldown)
  if (R.world) { const seed = ask('rival', s, now); if (seed) spawnRival(s, seed); } // a rival this visit (rivals.mjs: a traced server's shut vault, your cooldown)
  if (R.world && !R.visit.rival) { const c = ask('runcard', s); if (c && dealCard(s, c.kind, c.seed)) ask('cardUp', s, R.visit.card); } // a run card (runcards.mjs: the director's, one run in four)
}
// Jack out from any room: home, with the pack banked. A key you didn't use goes back to its post, guard and all.
export function jackOut(s, why = '') {
  const R = s.rooms, first = s.serial;
  settle(s);
  if (!R?.at) { deny(s, 'You are not on the server.'); return out(s, first); }
  if (active(s)) { deny(s, 'No jacking out mid-fight. Win it, or lose the pack.'); return out(s, first); }
  if (R.screen?.kind === 'rival') { deny(s, `${rivalOf(s).id} has you. No stepping back.`); return out(s, first); }
  keysBack(s);
  if (R.world) {
    const held = R.visit.held || 0;
    const n = warmOf(s);
    if (s.run) s.run.warm = n; // the Warm cache's Scavenge reaches what the jack out banks (run.mjs bank), after goHome
    goHome(s);
    if (held) { R.visit.held = 0; gainXp(s, held, 'Warm cache', null, null, { warmPaid: n }); } // the Warm cache's XP, held till now (visit.mjs): it leads the Banked card (app.js)
    R.last = { result: 'out', xp: xpTotal(s) - R.visit.xp0, banked: s.run.pack.length, visit: R.visit.n };
    ask('leave', s, 'out', why);
    return out(s, first);
  }
  const banked = R.pack.length;
  R.banked.push(...R.pack); R.pack = [];
  if (s.run?.fled) R.deaths = (R.deaths || 0) + 1; // out mid-fight: a disconnect's wait
  else R.deaths = 0; // a clean jack out: the next disconnect waits the plain ROOMS.reconnect again
  R.last = { result: 'out', xp: xpTotal(s) - R.visit.xp0, banked, visit: R.visit.n };
  goHome(s);
  say(s, `${why ? `${why} ` : ''}JACKED OUT of ${R.name}.${banked ? ` ${banked} ${banked === 1 ? 'item' : 'items'} banked.` : ''}`, 'jacked-out');
  return out(s, first);
}
// A key you didn't use goes back to its post, guard and all.
function keysBack(s) {
  const R = s.rooms, keys = R.visit?.keys || [];
  for (const vid of keys) { const post = roomList(s).find((x) => x.key === vid); if (post) delete R.down[post.id]; }
  if (keys.length && !R.visit.cracked) say(s, `Your key goes back to ${keys.map((vid) => roomList(s).find((x) => x.key === vid)?.path).filter(Boolean).join(' and ') || 'its elite'}, its guard up again.`, 'rooms-bad');
  if (R.visit) R.visit.keys = [];
}
// Home, and the server's wait (longer after each disconnect since your last clean jack out: R.deaths).
function goHome(s, R = s.rooms) {
  const now = nowOf();
  rivalLeave(s); // a rival still walking finishes the job (rivals.mjs)
  if (R.at) cardLeave(s); // a run card still up ends here (runcards.mjs)
  R.fightFrom = null; // the fight you left (or lost) is over: its Integrity never caps your next visit's
  R.at = null; R.screen = null; R.homeAt = now; R.reconnectAt = now + (R.world ? ROOMS.reconnect : Math.min(CONFIG.deathWait.cap, ROOMS.reconnect + (R.deaths || 0) * CONFIG.deathWait.each)) / R.speed;
  R.visit = { ...R.visit, hunter: null, exfil: R.visit?.exfil?.state === 'loose' ? { ...R.visit.exfil, state: 'gone' } : R.visit?.exfil || null }; // an Exfil you left is gone
}
// Lost a fight: disconnected. On the network you keep what the visit paid, the pack banked (combat.mjs disconnect); in
// the playtest the unbanked pack is lost, XP and banked gear stay.
function disconnected(s, why) {
  const R = s.rooms, lost = [], rc = s.encounter?.metrics ? deathRecap(s) : null, recap = rc ? { recap: rc } : {}; // the fight's last cycles (recap.mjs)
  if (R.world) {
    // The run's end is combat.mjs disconnect (the pack banked, the Warm cache lost; Deadman's Switch jacks you out).
    R.last = { result: 'lost', why, banked: (s.run?.pack || []).length, xp: xpTotal(s) - (R.visit?.xp0 ?? xpTotal(s)), visit: R.visit?.n, warm: R.visit?.warm || 0, held: R.visit?.held || 0, ...recap };
    if (R.at) keysBack(s);
    ask('leave', s, 'lost', why); // Deadman's Switch jacks you out instead (jackOut, home with the pack)
    if (R.at) goHome(s, R);
    return;
  }
  for (const id of R.pack) { const it = takeItem(s, id); if (it) lost.push(itemLabel(it)); } // from the stash or the overflow
  R.pack = [];
  keysBack(s);
  R.last = { result: 'lost', why, lost, xp: xpTotal(s) - (R.visit?.xp0 ?? xpTotal(s)), visit: R.visit?.n, ...recap };
  R.signal = 0;
  R.deaths = (R.deaths || 0) + 1;
  goHome(s);
  say(s, `DISCONNECTED. ${why}${lost.length ? ` ${lost.length} unbanked ${lost.length === 1 ? 'item' : 'items'} lost.` : ''}`, 'rooms-bad');
}

// ---------- moving ----------
// The rooms you can walk to from here: linked ones (a Relay's hops too), /core once the vault is open.
// Something in front of you that keeps you in the room (a room you slipped into doesn't).
export const held = (R) => !!R?.screen && !R.screen.slipped;
// The room you came from, while a virus you walked in on holds you: one click on it steps back out.
export const retreat = (s) => { const R = s.rooms; return R?.at && R.screen?.kind === 'virus' && !R.screen.slipped && R.visit?.back && !active(s) ? R.graph.rooms[R.visit.back] : null; };
export function exits(s) {
  const R = s.rooms;
  if (!R?.at || held(R) || active(s)) return [];
  return walkable(s, R.at).map((id) => R.graph.rooms[id]).filter((x) => x.kind !== 'core' || coreOpen(s));
}
// Walk into a room. opts.pause: a fight starts paused (the browser).
export function go(s, id, opts = {}) {
  const R = s.rooms, first = s.serial;
  if (!R) return [];
  settle(s);
  const named = R.graph.rooms[id] || roomList(s).find((x) => x.dir === id || x.path === id) || R.graph.rooms[byAddr(R.graph, id, depthOf(hereOf(s)))], room = named && onMap(named) ? named : null;
  if (!R.at) deny(s, 'You are not on the server. Connect first.');
  else if (active(s)) deny(s, 'Finish the fight first.');
  else if (R.screen?.kind === 'virus' && !R.screen.slipped && room && room.id === retreat(s)?.id) return back(s, opts); // the room you came from: step back
  else if (R.screen?.kind === 'virus' && !R.screen.slipped) deny(s, `The ${R.screen.name} holds ${hereOf(s).path}. Engage it, or walk back the way you came.`);
  else if (R.screen?.kind === 'hunter') deny(s, 'The hunter is on you.');
  else if (R.screen?.kind === 'rival') deny(s, `${rivalOf(s).id} has you. No stepping back.`);
  else if (!room || !walkable(s, R.at).includes(room.id)) deny(s, room ? `${room.path} is not next to ${hereOf(s).path}.` : `No room ${id}.`);
  else if (room.kind === 'core' && !coreOpen(s)) deny(s, R.world ? `The Core is sealed. ${WORLD.view?.sealed?.(s) || (R.graph.vaults[0] ? `Open the ${R.graph.rooms[R.graph.vaults[0]].path} first.` : '')}`.trim() : `The Core is sealed. Open the ${R.graph.rooms[R.graph.vaults[0]].path} first.`);
  else { step(s, room, opts); hooks.railCheck?.(s); } // routines.mjs: a move that took you under your jack-out line
  return out(s, first);
}
function step(s, room, opts) {
  const R = s.rooms;
  if (R.screen?.slipped) R.screen = null; // walking on from a room you slipped into
  R.visit.back = R.at;
  R.at = room.id;
  R.inSince = nowOf();
  if (R.world && s.run) { s.run.cwd = room.path; for (const c of Object.values(s.run.crew || {})) if (c.link === 'you') c.cwd = room.path; } // the run (and your crew) where you are
  R.visit.walked[room.id] = true;
  R.visit.moves++; R.stats.moves++; vaultMove(s); // an Open vault counts your moves (runcards.mjs)
  say(s, `→ ${room.path}`, 'rooms-cmd');
  look(s);
  const h = hunterOf(s);
  if (h && !h.down && h.at === room.id) return meet(s, room, opts);
  if (hunterMove(s)) return meet(s, room, opts);
  if (rivalAt(s, room.id)) return rivalMeet(s, room, opts);
  if (packAt(s, room.id)) return packMeet(s, room, opts);
  if (exfilOf(s)?.at === room.id) return catchExfil(s, room, opts);
  exfilMove(s);
  escortMove(s, isUp); // the courier walks a room for each of yours (runcards.mjs)
  if (packMove(s)) return packMeet(s, room, opts); // and the pack
  if (rivalMove(s)) return rivalMeet(s, room, opts); // a rival walks a room for each of yours (rivals.mjs)
  if (R.world) ask('moved', s); // a thread's file walks (threads.mjs)
  arrive(s, room, opts);
}
// Stay a move: the hunter takes its step, and you spend nothing.
export function wait(s, opts = {}) {
  const R = s.rooms, first = s.serial;
  settle(s);
  if (!R?.at || active(s) || (R.screen && !R.screen.slipped)) { deny(s, R?.screen ? 'Finish what is in front of you first.' : 'Nothing to wait for.'); return out(s, first); }
  R.visit.moves++; R.stats.moves++; vaultMove(s);
  say(s, 'wait', 'rooms-cmd');
  if (hunterMove(s)) meet(s, hereOf(s), opts);
  else if (rivalMove(s)) rivalMeet(s, hereOf(s), opts);
  else if ((escortMove(s, isUp), packMove(s))) packMeet(s, hereOf(s), opts);
  else { exfilMove(s); if (R.world) ask('moved', s); const line = [hunterLine(s), rivalLine(s)].filter(Boolean).join(' '); if (line) say(s, line); }
  return out(s, first);
}
// Step back out of a fight room you walked into.
export function back(s, opts = {}) {
  const R = s.rooms, first = s.serial;
  settle(s);
  if (R.screen?.kind !== 'virus' || !R.visit.back) { deny(s, 'Nothing to step back from.'); return out(s, first); }
  const to = R.graph.rooms[R.visit.back];
  R.screen = null;
  step(s, to, opts);
  return out(s, first);
}
// What a room does when you walk in: a live virus holds it, the rest wait for your verbs.
function arrive(s, room, opts = {}) {
  const R = s.rooms;
  // A way down or up, walked into from its own depth: on through it (depths.mjs). A way down not open yet waits.
  const to = across(R.graph, room);
  if (to && depthOf(R.graph.rooms[R.visit.back]) === depthOf(room)) { say(s, room.kind === 'down' ? `You go down to depth ${depthOf(to)}.` : depthOf(to) ? `You go back up to depth ${depthOf(to)}.` : `You go back up to ${R.name}.`, 'rooms').fx = { kind: 'depth', from: depthOf(room), to: depthOf(to) }; return step(s, to, opts); }
  if (room.kind === 'down' && !to) say(s, 'The way down opens with the next reboot.', 'rooms');
  const m = R.world && isUp(s, room) ? meetingOf(s, isUp, room.id) : null; // a runner fighting it (runners.mjs): Help, or step back
  const people = (R.world ? ask('people', s, room) || [] : []).filter((h) => h !== m?.r.handle);
  if (people.length) say(s, `${people.join(', ')} ${people.length === 1 ? 'is' : 'are'} here.`, 'rooms');
  for (const h of people) if (runnerOf(s, h)) know(s, h, 'met'); // a runner in the room (SPRAWL-00): you've met them
  if (['junction', 'den', 'empty'].includes(room.kind)) clear(s, room);
  if (room.kind === 'purse' && cacheFull(s, room)) takePurse(s, room); // a rogue server's Stash: taken as you walk in
  if (surgeAt(s, room.id)) { surgeScreen(s, room, opts, virusName(s, room, 'surge')); return; } // a lit surge room: its next wave (runcards.mjs)
  if (isUp(s, room)) {
    const f = fightOf(s, room), v = encounterVirus(s, f.key, f.seed, f.opts), name = f.name || v.name;
    R.screen = { kind: 'virus', room: room.id, name, pause: !!opts.pause };
    say(s, `${name} holds ${room.path}.${R.rare[room.id] ? ' A rare spawn.' : ''}`, 'intrusion');
    if (m) say(s, `The runner ${m.r.handle} is fighting it, at ${Math.round(m.sig * 100)}% Integrity.`, 'rooms');
  } else stood(s, room);
}
// You stand in a room with nothing live in it (walked in, or what held it beaten): this visit's tally (a no-rest map
// contract counts it: mail.mjs).
function stood(s, room) {
  const R = s.rooms;
  if (!R.visit || R.at !== room.id) return;
  (R.visit.stood ||= {})[room.id] = true;
  if (R.world) ask('stood', s, room);
}
// An Infiltrator's slips left this visit (ROOMS.slips): past the hunter, or out of a room a virus holds.
export const slipsLeft = (s) => (classOf(s) === 'infiltrator' && s.rooms?.visit ? Math.max(0, ROOMS.slips - (s.rooms.visit.slips ?? (s.rooms.visit.slipped ? 1 : 0))) : 0);
const useSlip = (R) => { R.visit.slips = (R.visit.slips ?? (R.visit.slipped ? 1 : 0)) + 1; };
// A room you can slip out of: a virus holds it, and it isn't the Core or a surge.
export const slippable = (s, room) => s.rooms.screen?.kind === 'virus' && !s.rooms.screen.slipped && s.rooms.screen.as !== 'surge' && !['core', 'boss'].includes(room?.kind);
function meet(s, room, opts = {}) {
  const R = s.rooms, h = hunterOf(s);
  R.stats.hunted++;
  R.visit.caught = true; // the hunter reached you this visit (a contract's file past a Tracker: mail.mjs)
  say(s, `The ${HUNTERS[h.kind].name} is on you.`, 'rooms-bad');
  if (slipsLeft(s) > 0) { R.screen = { kind: 'hunter', room: room.id, pause: !!opts.pause }; return; }
  R.visit.pending = room.id;
  fight(s, room, { as: 'hunter', pause: !!opts.pause });
}

const slipLine = (s) => (slipsLeft(s) ? `${slipsLeft(s)} slip${slipsLeft(s) === 1 ? '' : 's'} left this visit.` : 'No slips left this visit.');

// A run card's pack on you (runcards.mjs): the fight starts, then the room you walked into.
function packMeet(s, room, opts = {}) {
  const R = s.rooms;
  say(s, 'The pack is on you.', 'rooms-bad');
  R.visit.pending = room.id;
  fight(s, room, { as: 'pack', pause: !!opts.pause });
}

// ---------- the verbs ----------
// One entry point for the page's buttons, the terminal and the bot: act(s, verb, arg). Events out.
export function act(s, verb, arg = null, opts = {}) {
  const R = s.rooms, first = s.serial;
  if (!R) return [];
  settle(s);
  if (verb === 'go') return go(s, arg, opts);
  if (verb === 'connect') return connect(s);
  if (verb === 'jackout') return jackOut(s);
  if (verb === 'wait') return wait(s, opts);
  if (verb === 'back') return back(s, opts);
  if (verb === 'bossrule') { setBossRule(s, arg); return out(s, first); }
  const here = hereOf(s);
  if (!here) { deny(s, 'You are not on the server. Connect first.'); return out(s, first); }
  if (active(s)) { deny(s, 'Finish the fight first.'); return out(s, first); }
  const sc = R.screen;
  if (sc?.kind === 'hunter') {
    if (verb === 'slip') { useSlip(R); R.screen = null; say(s, `You slip past the ${HUNTERS[hunterOf(s).kind].name}. ${slipLine(s)}`, 'rooms-good'); hunterOf(s).held = 1; arrive(s, here, opts); }
    else if (verb === 'engage' || verb === 'fight') { R.screen = null; R.visit.pending = here.id; fight(s, here, { as: 'hunter', pause: !!opts.pause || !!sc.pause }); }
    else deny(s, 'Fight it, or slip past it.');
    return out(s, first);
  }
  if (sc?.kind === 'rival') {
    if (verb === 'engage' || verb === 'fight') { R.screen = null; fight(s, here, { as: 'rival', pause: !!opts.pause || !!sc.pause }); }
    else deny(s, `${rivalOf(s).id} has you. Engage.`);
    return out(s, first);
  }
  // Help a runner fighting in this room (runners.mjs meetingOf): they fight beside you (crew.mjs), and a win raises
  // their standing.
  if (verb === 'assist') {
    const m = R.world && sc?.kind === 'virus' ? meetingOf(s, isUp, here.id) : null;
    if (!m) deny(s, 'No runner here to help.');
    else { R.visit.helping = { h: m.r.handle, room: here.id, sig: m.sig }; R.screen = null; fight(s, here, { pause: !!opts.pause || !!sc.pause, as: sc.as || null }); }
    return out(s, first);
  }
  if (verb === 'slip' && sc?.kind === 'virus') {
    if (!slippable(s, here)) deny(s, `You can't slip past the ${sc.name}.`);
    else if (!slipsLeft(s)) deny(s, classOf(s) === 'infiltrator' ? 'No slips left this visit.' : 'slip is the Infiltrator\'s.');
    else { useSlip(R); sc.slipped = true; say(s, `You slip past the ${sc.name}. ${slipLine(s)}`, 'rooms-good'); }
    return out(s, first);
  }
  if (verb === 'engage') {
    if (sc?.kind !== 'virus') deny(s, 'Nothing here to fight.');
    else { R.screen = null; fight(s, here, { pause: !!opts.pause || !!sc.pause, as: sc.as || null }); }
    return out(s, first);
  }
  if (sc?.kind === 'virus') { deny(s, `The ${sc.name} holds this room. Engage it, or step back.`); return out(s, first); }
  if (verb === 'cat' && here.kind === 'cache') {
    if (!cacheFull(s, here)) deny(s, `The cache is empty. It refills in ${fmtLeft(refillAt(s, here) - nowOf())}.`);
    else { R.read = { ...(R.read || {}), [here.id]: R.spawns[here.id] || 0 }; say(s, here.mirror ? "It's a mirror. An elite waits behind it." : isBait(s, here) ? `Bait: a canary in every block. Taking it costs ${Math.round(R.max * ROOMS.bait)} Integrity.` : 'Clean: credits.', isBait(s, here) || here.mirror ? 'rooms-bad' : 'rooms'); }
    return out(s, first);
  }
  if ((verb === 'pull' || verb === 'pull all') && (here.kind === 'cache' || here.kind === 'secret')) { pull(s, here, opts); return out(s, first); }
  if ((verb === 'pull' || verb === 'pull all') && here.kind === 'stash') { if (!cacheFull(s, here)) deny(s, `The stash is empty. It fills again in ${fmtLeft(refillAt(s, here) - nowOf())}.`); else { const at = s.serial; ask('stash', s, here); fxOn(s, at, { kind: 'cache', room: here.id, lid: false }); R.taken[here.id] = nowOf(); clear(s, here); } return out(s, first); }
  if ((verb === 'pull' || verb === 'pull all') && here.kind === 'vault' && rivalHolds(s, here)) { deny(s, `${R.visit.rival.id} took the files.`); return out(s, first); }
  if ((verb === 'pull' || verb === 'pull all') && here.kind === 'vault' && R.world && opened(s, here)) { const n = ask('pull', s, here); if (!n) deny(s, 'Nothing left in the vault.'); else fxOn(s, first, { kind: 'entry', room: here.id, n }); return out(s, first); }
  if ((verb === 'pull' || verb === 'pull all') && here.kind === 'entry' && R.world) { const n = ask('entryPull', s); if (!n) deny(s, 'Nothing here to take.'); else fxOn(s, first, { kind: 'entry', room: here.id, n }); return out(s, first); }
  if ((verb === 'open' || verb === 'force') && here.kind === 'vault') { openVault(s, here, verb === 'force'); return out(s, first); }
  if (verb === 'rest' && here.kind === 'rest') {
    if (restUsed(R, here)) deny(s, 'You already rested here this visit.');
    else if (sigOf(s) >= R.max) deny(s, 'Your Integrity is full. Your rest keeps for later this visit.');
    else { const n = Math.min(R.max - sigOf(s), Math.round(R.max * ROOMS.rest)); setSig(s, sigOf(s) + n); if (here.extra === 'stable') (R.visit.bays ||= {})[here.id] = true; else R.visit.rested = true; clear(s, here); say(s, `You rest: +${n} Integrity.`, 'rooms-good').fx = { kind: 'rest', room: here.id }; }
    return out(s, first);
  }
  // A Defrag Bay: a rest room of your own, once a visit.
  if (verb === 'rest' && roomRuns(s, here, 'defrag')) {
    const bays = (R.visit.bays ||= {});
    if (bays[here.id]) deny(s, 'You already used this Defrag Bay this visit.');
    else if (sigOf(s) >= R.max) deny(s, 'Your Integrity is full. The bay keeps for later this visit.');
    else { const n = Math.min(R.max - sigOf(s), Math.round(R.max * SOCKET.rest)); setSig(s, sigOf(s) + n); bays[here.id] = true; say(s, `The Defrag Bay: +${n} Integrity.`, 'rooms-good').fx = { kind: 'rest', room: here.id }; }
    return out(s, first);
  }
  // A contract's item (mail.mjs: an Install job's, in your pack on its server): install it in its room. `install` is
  // the item's here when you carry one for this server (`install <program>` still builds); `plant` is only ever the item.
  if (verb === 'install' || verb === 'plant') {
    const done = R.world ? ask('plant', s, here, arg) : undefined;
    if (done !== undefined) return out(s, first);
    if (verb === 'plant') { deny(s, 'plant: you carry nothing to install here.'); return out(s, first); }
  }
  // A socket you've cleared: build a program in it (its codebase known, paid in credits and code), or take it out.
  if ((verb === 'build' || verb === 'install') && isSocket(s, here)) {
    if (!socketOpen(s, here)) deny(s, 'Clear the socket first.');
    else if (socketOff(s, here)) deny(s, WORLD.view?.offNote?.(s, here) || 'This socket is offline.');
    else if (!arg) say(s, buildLines(s, here).join('\n'), 'rooms-out');
    else { const id = progId(arg); if (buildProgram(s, R, here, id)) clear(s, here); }
    return out(s, first);
  }
  if ((verb === 'uninstall' || verb === 'remove') && isSocket(s, here)) { uninstallProgram(s, R, here); return out(s, first); }
  if (verb === 'play') { if (isPuzzle(here.kind)) playPuzzle(s, here, arg, opts); else deny(s, 'play: nothing here to play.'); return out(s, first); }
  // A thread's room (threads.mjs): talk to who's in it, read its log, sweep a process log.
  if (R.world && ask('verb', s, here, verb, arg) !== undefined) return out(s, first);
  deny(s, `${verb}: nothing here takes that.`);
  return out(s, first);
}
// A Mirror's mirrored cache: pulling it breaks the mirror, and the elite behind it steps out (each time it refills).
// Beat it and what the cache held is yours.
function pull(s, room, opts) {
  const R = s.rooms;
  if (!cacheFull(s, room)) return deny(s, `The cache is empty. It refills in ${fmtLeft(refillAt(s, room) - nowOf())}.`);
  if (room.mirror) { say(s, 'The mirror breaks. An elite steps out.', 'rooms-bad'); R.screen = null; return fight(s, room, { as: 'mirror', pause: !!opts.pause }); }
  takeCache(s, room);
}
// A hidden room's stash (a Ghostroot server's) is a cache's pile, never bait, and a blue now and then (ROOMS.secret).
function takeCache(s, room) {
  const R = s.rooms, r = rnd(R, 21), C = ROOMS.cache, mill = runs(s, 'mill') && room.kind === 'cache' ? 1.5 : 1, rich = ((R.world && ask('cacheMult', s, room)) || 1) * mill; // a Cache Mill: half again
  if (isBait(s, room)) { const lost = Math.round(R.max * ROOMS.bait); setSig(s, Math.max(1, sigOf(s) - lost)); say(s, `The canary costs you ${lost} Integrity.`, 'rooms-bad'); }
  const mend = Math.round((R.max * fxPct(s, 'cache-heal%')) / 100); // Sweetener (a floor feat's unique, earned.mjs)
  if (mend > 0) { setSig(s, Math.min(R.max, sigOf(s) + mend)); say(s, `+${mend} Integrity from the cache.`, 'rooms-good'); }
  // Its code comes as credits (docs/pays.md: a cache pays credits), at the code's base price.
  const bait = baitPays(s, room) * (room.windfall ? DEPTH.wind.credits : 1), credits = Math.round((C.credits[0] + Math.floor(r() * (C.credits[1] - C.credits[0] + 1))) * rich * (1 + R.level / 20) * bait) + codeCredits(Math.round((C.code[0] + Math.floor(r() * (C.code[1] - C.code[0] + 1))) * mill * bait));
  if (R.world) ask('cache', s, room, { credits }); // into the pack: banked when you jack out
  else { R.credits += credits; s.server.credits += credits; }
  say(s, `You take the ${room.kind === 'secret' ? 'stash' : room.windfall ? 'Windfall' : 'cache'}: ${credits} credits.`, 'rooms-good').fx = { kind: isBait(s, room) ? 'bait' : 'cache', room: room.id, lid: room.kind === 'cache' };
  if (room.kind === 'secret' && r() < ROOMS.secret.blue) {
    const L = (R.world ? ask('level', s) : undefined) ?? R.level, it = addItem(s, rollItem(r, { level: L, rarity: 'tuned', cls: classOf(s) }), 'Stash: ');
    if (it) { if (R.world) ask('packItem', s, it); else R.pack.push(it.id); say(s, `${itemLabel(it)} goes in your pack.`, 'rooms-good'); }
  }
  if (room.windfall) for (const rarity of DEPTH.wind.items) { // a Windfall (depths.mjs): its items at the depth's level
    const L = ((R.world ? ask('level', s) : undefined) ?? R.level) + depthOf(room), it = addItem(s, rollItem(r, { level: L, rarity, cls: classOf(s) }), 'Windfall: ');
    if (it) { if (R.world) ask('packItem', s, it); else R.pack.push(it.id); say(s, `${itemLabel(it)} goes in your pack.`, 'rooms-good'); }
  }
  R.taken[room.id] = nowOf();
  R.spawns[room.id] = (R.spawns[room.id] || 0) + 1;
  clear(s, room);
}
// A Stash (a rogue server's quiet room): a few credits, now and then a code, full again ROOMS.respawn.purse minutes later.
function takePurse(s, room) {
  const R = s.rooms, got = (R.world ? ask('purse', s, room) : null) || { credits: ROOMS.purse(R.level), code: 0 };
  if (!R.world) { R.credits += got.credits; s.server.credits += got.credits; }
  say(s, `Stash: +${got.credits} credits${got.code ? ` and ${got.code} ${got.material} code` : ''}.`, 'rooms-good');
  R.taken[room.id] = nowOf();
  R.spawns[room.id] = (R.spawns[room.id] || 0) + 1;
  clear(s, room, true);
}
function openVault(s, room, force) {
  const R = s.rooms;
  if (opened(s, room)) return deny(s, 'The vault is already open.');
  const has = R.visit.keys.indexOf(room.id), may = openVaultAt(s, room.id) ? true : R.world ? ask('canOpen', s, room) : undefined; // an Open vault needs no key (runcards.mjs)
  if (may === false) return deny(s, room.locked || 'It won\'t open yet.');
  if (!force && has < 0 && !may) return deny(s, `No key. It's in ${roomList(s).find((x) => x.key === room.id)?.path || 'an elite'}, or force the door for ${Math.round(R.max * ROOMS.force)} Integrity.`);
  const packed = () => (R.world ? s.run?.pack?.length : R.pack.length) || 0, was = packed();
  let ev;
  if (force && !may) { const lost = Math.round(R.max * ROOMS.force); setSig(s, Math.max(1, sigOf(s) - lost)); ev = say(s, `You force the door: −${lost} Integrity.`, 'rooms-bad'); }
  else if (may) ev = say(s, 'The vault opens.', 'rooms-good');
  else { R.visit.keys.splice(has, 1); ev = say(s, 'The key opens the vault.', 'rooms-good'); }
  ev.fx = { kind: 'vault', room: room.id }; // the Dial on the map (roomfx.mjs), its files counted below
  R.opened[room.id] = nowOf();
  if (R.world) openUp(s, 'rivals'); // your first vault: rivals from now on (progression.mjs)
  const v = room.loot || { kind: 'gear', rarity: 'tuned' }, twice = vaultTaken(s, room);
  R.visit.fileMult = twice;
  if (R.world && ask('vault', s, room)) { /* the server's own vault: its files go in the pack (netrooms.mjs) */ }
  else for (let i = 0; i < twice; i++) { const it = addItem(s, rollItem(rnd(R, 5 + i * 11), { level: R.level, rarity: v.rarity, cls: classOf(s) }), 'Vault: '); if (it) { if (R.world) ask('packItem', s, it); else R.pack.push(it.id); say(s, `${itemLabel(it)} goes in your pack.`, 'rooms-good'); } }
  delete R.visit.fileMult;
  ev.fx.n = packed() - was;
  clear(s, room);
  if (room.id === R.graph.vaults[0] && coreOpen(s)) say(s, 'The Core unseals.', 'rooms-bad'); // not a rack's: it stays sealed (sites.mjs)
}

// ---------- puzzle rooms (9.11, puzzles.mjs) ----------
// R.puzzles[id]: { n: the refill its board is from, board, at: when it ended, won }. A board is the same until it refills
// (the server's seed, the room's and its refill count), kept as you left it if you walk out mid-play. Played to its end,
// won or lost, the room is done until it refills (a cache's two hours): one rule for all of them.
export const puzzleSeed = (R, room, n) => (((Math.imul(R.seed || 1, 2654435761) ^ Math.imul(room.seed || 1, 40503) ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0) || 1);
export const puzzleReady = (s, room) => !!room && isPuzzle(room.kind) && cacheFull(s, room);
// The room's board: the one in play, the last one until it refills, or a new one (built the first time it's asked for).
export function boardOf(s, room) {
  const R = s.rooms;
  if (!room || !isPuzzle(room.kind)) return null;
  const n = R.spawns[room.id] || 0, P = (R.puzzles ||= {}), had = P[room.id];
  if (had && (had.n === n || !cacheFull(s, room))) return cgSync(s, had.board);
  P[room.id] = { n, board: newPuzzle(room.kind, puzzleSeed(R, room, n), { floor: R.floor || 1, cipher: room.kind === 'cryptogram' ? cipherOf(s) : undefined }) };
  return P[room.id].board;
}
// A cryptogram in play takes up letters solved since on another note (the key is the player's).
function cgSync(s, b) {
  if (b?.kind !== 'cryptogram' || b.done || b.kseed !== cipherOf(s).seed) return b;
  const key = cipherOf(s).solved;
  b.carried = [...new Set(b.text.replace(/[^a-z]/g, ''))].filter((c) => key.includes(c) && !b.solved.includes(c)).sort();
  if (!cgOpen(b).length) b.done = 'won';
  return b;
}
// Its state in a word: ready (a fresh board), live (one you've started), won or lost (done until it refills).
export function puzzleState(s, room) {
  const R = s.rooms, had = R.puzzles?.[room.id];
  if (!cacheFull(s, room)) return had?.won ? 'won' : 'lost';
  return had && had.n === (R.spawns[room.id] || 0) && puzzleStarted(had.board) ? 'live' : 'ready';
}
// A move on the board you stand in (the card's verbs, the terminal's play): wall 23, up, tap 7, ping 12, dig 30. With
// nothing to play, the terminal draws the board.
function playPuzzle(s, room, text, opts = {}) {
  const R = s.rooms, P = PUZZLES[room.kind];
  if (!cacheFull(s, room)) return deny(s, `${room.path} is done. A fresh board in ${fmtLeft(refillAt(s, room) - nowOf())}.`);
  const b = boardOf(s, room);
  if (!text) return say(s, [`${P.name}: ${P.title}. ${P.rule}`, ...boardLines(b)].join('\n'), 'rooms-out');
  const [verb, ...more] = String(text).trim().toLowerCase().split(/\s+/), cell = more.length ? cellOf(b, more.join(' ')) : null;
  const did = puzzleMove(b, cell == null ? String(text).trim().toLowerCase() : `${verb} ${cell}`);
  if (!did) return deny(s, `${P.name}: that move doesn't go.`);
  if (b.kind === 'cryptogram' && did.ok && b.kseed === cipherOf(s).seed) { const key = cipherOf(s).solved; if (!key.includes(did.p)) key.push(did.p); } // into your key, win or lose
  emit(s, 'puzzle', moveLine(b, did), { room: room.id, kind: room.kind, last: did, done: b.done });
  if (b.done) finishPuzzle(s, room, b, opts);
  return did;
}
// The end of a board: done until it refills, its first end counts as the room cleared, and it pays once.
//   Quarantine  the server's code for the nodes it never reached (the whole board ROOMS.puzzles.code(L), a ★ three
//               shares); half or more saved is a win.
//   Cascade     components (ROOMS.puzzles.parts, +spare for each tap left over), on a win.
//   Ping sweep  a cache (its code as credits) for the caches found, a quarter more for each of the budget left.
//   The chase   a win: half a cache (credits), and the Tracker loses your trail for the rest of the visit. A loss: it's on you, and
//               the fight starts here.
//   Packet routing  half a cache's code, on a win. Deadlock: Cascade's components, on a win. Terminal: a cache (credits). Cryptogram: the note itself.
// A win pays a kill's XP (intel), half one on the last three; only the first four roll the floor's uniques.
function finishPuzzle(s, room, b, opts = {}) {
  const R = s.rooms, P = ROOMS.puzzles, L = (R.world ? ask('level', s) : undefined) ?? R.level, sc = puzzleScore(b), won = b.done === 'won', now = nowOf();
  const had = R.puzzles[room.id];
  had.at = now; had.won = won;
  R.taken[room.id] = now;
  R.spawns[room.id] = (R.spawns[room.id] || 0) + 1;
  const r = rnd(R, 61), C = ROOMS.cache, rich = (R.world && ask('cacheMult', s, room)) || 1;
  const cache = () => ({ credits: Math.round((C.credits[0] + Math.floor(r() * (C.credits[1] - C.credits[0] + 1))) * rich * (1 + L / 20)), code: C.code[0] + Math.floor(r() * (C.code[1] - C.code[0] + 1)) });
  const cash = (c, k) => Math.round((c.credits + codeCredits(c.code)) * k); // a cache's credits and its code as credits (docs/pays.md)
  const pay = { credits: 0, code: 0, parts: 0, material: R.code || serverCodeOf(s) };
  if (room.kind === 'quarantine') pay.code = Math.round((P.code(L) * sc.saved) / Math.max(1, sc.total));
  if (room.kind === 'cascade' && won) pay.parts = P.parts + P.spare * sc.spare;
  if (room.kind === 'sweep' && sc.found) pay.credits = cash(cache(), (sc.found / sc.caches) * P.cache * (1 + P.budget * sc.left));
  if (room.kind === 'chase' && won) pay.credits = cash(cache(), P.trail);
  if (room.kind === 'routing' && won) pay.code = Math.max(1, Math.round(cache().code * P.route));
  if (room.kind === 'deadlock' && won) pay.parts = P.parts; // as Cascade's (no taps to spare)
  if (room.kind === 'terminal' && won) pay.credits = cash(cache(), 1);
  const low = ['routing', 'deadlock', 'cryptogram'].includes(room.kind);
  if (R.world) ask('puzzlePay', s, room, { ...pay, won }); // into the pack (credits, code), components at once, and a won board's set roll (netrooms.mjs)
  else { R.credits += pay.credits; s.server.credits += pay.credits; if (pay.code) gainCode(s, { [pay.material]: pay.code }, `${room.path}: `); if (pay.parts) gainComponents(s, pay.parts); }
  const xp = won ? xpFor(s, L, low ? P.xp * P.low : P.xp) : 0; // a kill's worth: a contract (Solve) is what pays for the minutes
  if (xp) gainXp(s, xp, `${room.path} solved`, 'intel');
  if (won) contractDid(s, 'solve', room.kind); // a Solve contract: any board, or the one it names
  if (won && room.kind === 'terminal') contractDid(s, 'sweeps'); // a Sweep contract counts the log sweep (mail.mjs)
  // A won board deep down may hold one of its floor's uniques (combat.mjs puzzleUnique): into the pack, as a vault's item.
  const gold = won && R.world && !low ? puzzleUnique(s, R.floor || 1, L) : null, got = gold ? addItem(s, gold, `${room.path}: `) : null;
  if (got) { ask('packItem', s, got); say(s, `${itemLabel(got)} goes in your pack.`, 'rooms-good'); }
  const first = clear(s, room, true);
  const h = hunterOf(s), caught = room.kind === 'chase' && !won && !!h && !h.down; // a lost chase with the Tracker up: its fight, here
  const head = { quarantine: won ? 'Contained' : 'Overrun', cascade: won ? 'Rack down' : 'Out of taps', sweep: won ? 'Cache found' : 'Out of budget', chase: won ? 'Through the door' : 'Caught', routing: won ? 'Packet through' : 'Out of turns', deadlock: won ? 'All finished' : 'Deadlocked', cryptogram: won ? 'Decoded' : 'Garbled', terminal: won ? 'Named' : 'Wrong session' }[room.kind];
  const line = { quarantine: `${sc.saved} of ${sc.total} saved`, cascade: won ? `${sc.used} taps, fewest ${sc.best}` : `${sc.left} nodes still up`, sweep: `${sc.found} of ${sc.caches} found, ${sc.left} of the budget left`, chase: won ? `${sc.moves} moves, fewest ${sc.best}` : `after ${sc.moves} moves`,
    routing: won ? `${sc.turns} turns, fewest ${sc.best}` : `fewest ${sc.best}`, deadlock: `${sc.fin} of ${sc.n} finished`, cryptogram: won ? b.text?.replace(/\.$/, '') : `${sc.solved} letters into your key`, terminal: won ? `${b.cards?.[b.culprit]?.tty} in ${sc.greps} grep${sc.greps === 1 ? '' : 's'}` : `it was ${b.cards?.[b.culprit]?.tty}` }[room.kind];
  const rows = [{ label: line, qty: '', kind: won ? 'score' : 'lost' },
    ...(pay.code ? [{ label: MATERIALS[pay.material]?.name || pay.material, qty: `+${pay.code}`, kind: 'code', pack: !!R.world }] : []),
    ...(pay.credits ? [{ label: 'Credits', qty: `+${pay.credits}`, kind: 'credits', pack: !!R.world }] : []),
    ...(pay.parts ? [{ label: 'Components', qty: `+${pay.parts}`, kind: 'loot' }] : []),
    ...(room.kind === 'chase' && won && h && !h.down ? [{ label: 'The Tracker loses your trail', sub: 'for the rest of this visit', qty: '', kind: 'score' }] : [])].map((x) => ({ ...x, text: `${x.qty ? `${x.qty} ` : ''}${x.label}` }));
  R.log.push(`${room.path}: ${head}. ${line}.`);
  emit(s, 'puzzle-end', `${head.toUpperCase()} · ${line}.`, { room: room.id, kind: room.kind, won, head, line, rows, pay, xp, first, name: room.path, fight: caught });
  if (room.kind !== 'chase' || !h || h.down) return;
  if (won) { h.lost = true; if (h.awake) h.returning = true; return; }
  // Caught: the Tracker is on you, here, and the fight starts (no slipping past it: it has you).
  h.at = room.id; h.awake = true; h.returning = false;
  R.stats.hunted++; R.visit.caught = true; R.visit.pending = room.id;
  fight(s, room, { as: 'hunter', pause: !!opts.pause });
}

// A program by its id or name (harvester, cron-spawner, Cron Spawner, cron).
export const progId = (arg) => { const a = String(arg || '').toLowerCase().trim(), slug = a.replace(/[^a-z0-9]+/g, '-'); return PROGRAMS[a] ? a : Object.keys(PROGRAMS).find((k) => PROGRAMS[k].name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug || PROGRAMS[k].name.toLowerCase().split(' ')[0] === a) || a; };
// The Build list in words (`build` with no program): every codebase you know, what it costs here, what it does.
export function buildLines(s, room) {
  const R = s.rooms, here = programIn(s, room.id);
  const known = codebasesOf(s).filter((id) => PROGRAMS[id]);
  return [here ? `${room.path}: ${PROGRAMS[here].name} runs here. uninstall takes it out (half back).` : `${room.path}: an open socket.`,
    ...known.map((id) => { const why = programBlock(s, R, room, id); return `${PROGRAMS[id].name.padEnd(15)} ${programCostLine(programCost(R, id))}${why && !/costs/.test(why) ? `  · ${why}` : why ? '  · short' : ''}\n  ${PROGRAMS[id].rule}`; }),
    known.length ? 'build <program> builds it here.' : 'You know no codebase yet.'];
}

// A Lure's family (sockets.mjs): one you've met, named anywhere on the server. Its fight rooms respawn as it.
export const lureFamilies = (s) => Object.keys(s.met || {}).filter((f) => FAMILIES[f]?.parts && Object.values(AUTHOR_FAMILIES).some((xs) => xs.includes(f)));
export function setLure(s, arg) {
  const R = s.rooms, f = String(arg || '').toLowerCase().trim(), fam = lureFamilies(s).find((x) => x === f || familyName(x).toLowerCase() === f);
  if (!runs(s, 'lure')) return deny(s, 'lure: no Lure runs on this server.');
  if (!fam) return deny(s, `lure: name a family you've met (${lureFamilies(s).map(familyName).join(', ') || 'none yet'}).`);
  R.lure = fam;
  say(s, `The Lure calls ${familyName(fam)}. Fight rooms here respawn as it.`, 'rooms-good');
}

// ---------- fights ----------
// What a room's fight is: [key, seed, opts] for selectEncounter, and its name and kind of size.
export function fightOf(s, room, as = null) {
  if (as === 'exfil') return exfilFight(s, room);
  if (as === 'rival') return rivalFight(s, room);
  if (as === 'surge') return surgeFight(s, room);
  if (as === 'pack') return packFight(s, room);
  const w = world(s) && as !== 'hunter' ? ask('fight', s, room, as) : undefined;
  if (w) return w;
  const R = s.rooms, n = R.spawns[room.id] || 0, rare = !as && !!R.rare[room.id], level = (R.world ? ask('level', s) ?? R.level : R.level) + (rare ? ROOMS.rareLevel : 0) + depthOf(room); // a depth: a level a depth (depths.mjs)
  const seed = ((room.seed + n * 7919) >>> 0) || 1;
  if (as === 'hunter') {
    const body = HUNTERS[hunterOf(s)?.kind || R.graph.hunter]?.body || 'tracer';
    return { key: body, seed: (room.seed ^ 0x7ace) >>> 0, opts: { mode: 'run', room: room.path, level: R.level + ROOMS.hunter.level, name: `${HUNTERS[hunterOf(s)?.kind || 'track'].name.toUpperCase()} ICE` }, size: 'hunter', name: `${HUNTERS[hunterOf(s)?.kind || 'track'].name.toUpperCase()} ICE`, level: R.level + ROOMS.hunter.level, family: null, author: 'kestrel' };
  }
  if (room.kind === 'guard') return { key: room.guard, seed, opts: { mode: 'run', room: room.path, level }, size: 'guard', name: GUARDS[room.guard].name.toUpperCase(), level, family: room.guard, author: GUARDS[room.guard].ice ? 'kestrel' : null };
  // A nest: the Crawler with its brood already out (fight adds the fragments), an elite-lite fight.
  if (room.kind === 'nest') return { key: 'crawler', seed, opts: { mode: 'run', room: room.path, level, nest: true }, size: 'nest', name: null, level, family: 'crawler', author: null, brood: ROOMS.nest.brood, xp: ROOMS.nest.xp };
  if (room.kind === 'core') return { key: 'random', seed, opts: { mode: 'run', room: room.path, level, family: BOSSES[RESIDENT].family, boss: RESIDENT, mutation: null, name: BOSSES[RESIDENT].name, author: R.author }, size: 'boss', name: BOSSES[RESIDENT].name, level, family: BOSSES[RESIDENT].family, author: R.author };
  // A wild virus: its room's family, author, third part and set, and a mutation fresh with each respawn (one at most).
  // A Lure (sockets.mjs) makes it the family you named; a Honeytoken a grade higher, and one in four an elite.
  const fam = familyOf(s, room), lured = fam !== room.family, third = lured ? null : room.third;
  const honey = runs(s, 'honeytoken') && as !== 'mirror', elite = room.kind === 'elite' || as === 'mirror' || (honey && seeded((seed * 13 + 7) >>> 0)() < SOCKET.honey.elite);
  const r = seeded((seed * 31 + 5) >>> 0), mut = level >= 4 && r() < SERVER.mutationChance(level) ? ROLLED_MUTATIONS[Math.floor(r() * ROLLED_MUTATIONS.length)] : null;
  // An elite or a ★ rare spawn brings one of its floor's natives (parts.mjs PARTS.native) in place of the room's third.
  // One plain fight room in two carries an objective (objectives.mjs), and it takes the lever's place: a third that's a lever stays out.
  const objective = !as && room.kind === 'process' && !elite ? rollObjective(seed, level) : null;
  // An orphan (INIT's table, table.mjs): a plain room's respawn tagged ◌ (R.orphan). In the Full band an elite brings one along.
  const orphan = !as && !rare && !elite && room.kind === 'process' && !!R.orphan?.[room.id];
  const orphanAdd = elite && !as && !!R.world && seeded((seed * 17 + 11) >>> 0)() < tableFull(s);
  // An elite from PARTS.lever is the parts roll's (parts.mjs): its native and its clash, two levers that pull against each other.
  const rolled = elite && level >= PARTS.lever;
  const genes = rolled ? null : ((elite && PARTS.native.elite) || (rare && PARTS.native.rare) ? [nativeThird(fam, level, R.floor || 1, seed) || third] : [third]).filter((g) => g && !(objective && GENES[g]?.lever));
  const opts = { mode: 'run', room: room.path, level, family: fam, author: room.author, mutation: mut, ...(genes ? { genes } : { floor: R.floor || 1 }), ...(elite ? { elite: true } : {}), ...(rare ? { rare: true } : {}), ...(honey ? { grade: 1 + SOCKET.honey.grade } : {}) };
  return { key: 'random', seed, opts, size: elite ? 'elite' : 'process', name: null, level, family: fam, author: room.author, set: (!lured && room.pin) || spawnSet(fam, room.author, seed), mutation: mut, elite, rare, objective, orphan, orphanAdd };
}
// The native an elite or a ★ rare spawn brings in a server room (its floor's, open at its level; none there: the nearest
// floor above's), by its own hash of the seed. null: its family has none open yet.
export function nativeThird(family, level, floor, seed) {
  const pool = (FAMILIES[family]?.parts || []).filter((p) => p.pool === 'third' && nativeFloor(p.gene) && (!p.from || level >= p.from));
  for (let f = floor; f >= 1; f--) { const xs = pool.filter((p) => nativeFloor(p.gene) === f); if (xs.length) return xs[(Math.imul((seed >>> 0) ^ 0x1b873593, 2654435761) >>> 0) % xs.length].gene; }
  return null;
}
// The Exfil's fight: a weak, quick runner at the server's level, its name its own (EXFIL-####), no set, no mutation.
function exfilFight(s, room) {
  const R = s.rooms, m = R.visit?.exfil || { seed: room.seed, name: 'EXFIL' }, level = (R.world ? ask('level', s) ?? R.level : R.level);
  return { key: 'random', seed: m.seed, opts: { mode: 'run', room: room.path, level, family: 'exfil', mutation: null, genes: [], name: m.name, author: null }, size: 'exfil', name: m.name, level, family: 'exfil', author: null, set: null };
}
// Each spawn rolls its own attack set (4.1: "every virus rolls one when it spawns"), weighted by its author, so the same
// room can open with its Encryptor one visit and its Pulse Node the next. Seeded by the spawn: the card and the fight agree.
// room.pin holds one set for every spawn (tests).
// The family a fight room spawns: its own, or the one a running Lure calls (sockets.mjs).
export const familyOf = (s, room) => (runs(s, 'lure') && s.rooms.lure) || room.family || null;
export const spawnSet = (family, author, seed) => (setsOf(family) ? rollSet(family, author, seeded((seed ^ 0x5e75) >>> 0)) : null);
// A virus's name before you fight it (the room card): the same build the fight makes, built and thrown away.
// The build is the same for the same fight, place and parts met, so its name is kept (the map names every room on
// every draw, and a build costs about a millisecond).
const VIRUS_NAMES = new Map();
export function virusName(s, room, as = null) {
  const f = fightOf(s, room, as);
  if (f.name) return f.name;
  const k = `${f.key}|${f.seed}|${JSON.stringify(f.opts)}|${s.run?.loc}|${s.rooms?.floor}|${!!s.metAll}|${s.research ? Object.keys(s.research).length : 0}`;
  let n = VIRUS_NAMES.get(k);
  if (n === undefined) { if (VIRUS_NAMES.size > 500) VIRUS_NAMES.clear(); VIRUS_NAMES.set(k, (n = encounterVirus(s, f.key, f.seed, f.opts).name)); }
  return n;
}
// The virus itself, built and thrown away the same way: what a contract asks of it (its family, strain, level, parts).
export const virusOf = (s, room, as = null) => { const f = fightOf(s, room, as); return encounterVirus(s, f.key, f.seed, f.opts); };
export function fight(s, room, { pause = false, as = null } = {}) {
  const R = s.rooms;
  s.encounter = null;
  if (R.world) {
    // The run carries on: your Integrity is its integrity (the heal cap at what you walked in with).
    R.max = s.run.max;
    s.run.integrity = Math.min(s.run.integrity, s.run.max);
    R.fightFrom = s.run.integrity;
    s.run.cwd = room.path;
    for (const c of Object.values(s.run.crew || {})) if (c.link === 'you') c.cwd = room.path; // your crew is with you
  } else {
    R.max = maxSignal(s);
    R.signal = Math.min(R.signal, R.max);
    R.fightFrom = R.signal;
    s.run = { loc: 'rooms', rooms: true, cwd: room.path, integrity: R.signal, max: R.max, pack: [], visited: [room.path] };
  }
  const f = fightOf(s, room, as);
  selectEncounter(s, f.key, f.seed, { ...f.opts, quiet: true });
  const e = s.encounter;
  if (!e) return;
  const v = e.virus;
  e.rooms = { room: room.id, kind: R.kind, as, size: f.size, rare: !!f.rare };
  if (f.orphan) e.orphan = v.orphan = true; // ◌ on its name; its kill frees the table (won) and pays Full's XP (combat.mjs payKill)
  if (as === 'rival') rivalArm(s, e); // the part it adds between fights (rivals.mjs), sized with the rest
  // Its size in a room, its attack set, Spam on a Mailhub's queue. Its tells come by level (tells.mjs, 3.5).
  // A server's special (netrooms.mjs tune: Hostile's hits and XP) and its programs (sockets.mjs): a Patch Injector strips
  // 1 ◆ off every part, a Bulkhead here or next door starts you behind a shield, a Honeytoken's kills pay more XP.
  const T = (R.world && as !== 'exfil' && ask('tune', s, room)) || {}, ice = as === 'hunter' || as === 'exfil';
  const S0 = f.size === 'raw' ? { hp: 1, dmg: 1 } : ROOMS.size[f.size] || ROOMS.size.process; // raw: a crew boss or its packs, sized for a crew already
  const S = { hp: S0.hp, dmg: S0.dmg * (T.hits || 1) };
  v.roomHp = S.hp; v.roomDmg = S.dmg;
  for (const p of v.parts) {
    p.max = p.integrity = Math.max(1, Math.round(p.max * S.hp));
    const a = p.attack;
    if (a && ['damage', 'encrypt'].includes(a.effect)) a.amount = Math.max(1, Math.round(a.amount * S.dmg));
    if (a?.hit) a.hit = Math.max(1, Math.round(a.hit * S.dmg));
    if (a?.rampBy) a.rampBy = Math.max(1, Math.round(a.rampBy * S.dmg));
    if (!ice && runs(s, 'patch') && p.maxArmor) { p.maxArmor -= SOCKET.patch; p.armor = Math.min(p.armor, p.maxArmor); }
  }
  if (!ice && [room.id, ...neighbours(R.graph, room.id)].some((id) => roomRuns(s, R.graph.rooms[id], 'bulkhead'))) { const n = Math.max(1, Math.round(R.max * SOCKET.bulkhead)); e.shield = (e.shield || 0) + n; emit(s, 'status', `The Bulkhead: you start behind a ${n} shield.`, { mark: 'shield' }); }
  // Its timing, fresh each fight (a boss's and crew content's stay fixed, so they can be learned): its set, if its family has them (a wild
  // room's spawn rolls one here), and each part's first attack nudged up to a cycle either way.
  const fresh = !v.boss && !v.raid && f.size !== 'raw'; // crew content (the farm's packs and bosses) is tuned on its own timing
  const set = fresh ? (f.set !== undefined ? f.set : spawnSet(v.family, f.author, f.seed)) : null;
  if (set) { applySet(v, set, seeded((f.seed ^ 0x5e7) >>> 0)); R.codex[`${v.family}:${set}`] = true; logSet(s, v.family, set); }
  else if (fresh) jitterFirst(v, seeded((f.seed ^ 0x5e7) >>> 0));
  if (room.queue && R.kind === 'Mailhub' && !['hunter', 'exfil', 'rival', 'pack'].includes(as)) spamFlood(s, e);
  if (f.brood) brood(s, e, f.brood);
  if (f.orphanAdd) orphanAdd(s, e);
  if (f.objective) armObjective(s, e, f.objective);
  if (as !== 'exfil') escortArm(s, e, room, armObjective); // the courier beside you takes the even cycles' hits (runcards.mjs)
  if (as === 'exfil') { armObjective(s, e, 'exfil', CONFIG.exfil.escape); for (const p of v.parts) { p.armor = p.maxArmor = Math.min(p.maxArmor, 1); p.patchAt = null; } } // still up after its cycles: it gets away (objectives.mjs); a runner wears 1 ◆ at most
  if (v.boss && !v.raid) bossRule(s, R.bossRule || s.bossRule || 'a');
  if (R.kind === 'Cold' && !ice && !v.raid && !v.dormant) coldSleep(v);
  const deep = depthOf(room) && !as ? depthOf(room) : 0; // a depth's room (depths.mjs): its rule, its pay
  if (deep) { e.deep = deep; if (room.rule) applyDeepRule(e, room, seeded((f.seed ^ 0xdee9) >>> 0)); if (room.rule === 'b2b') e.b2b = R.visit?.b2b?.[room.id] ? 2 : 1; }
  armTicks(s);
  if (v.elite && !v.boss) e.enrageAt = ROOM_RULES.enrage.elite;
  e.roomsXp = ROOMS.xp.room * (as === 'hunter' ? ROOMS.xp.hunter : room.kind === 'core' ? ROOMS.xp.boss : f.rare ? ROOMS.xp.rare : 1) * (f.xp || 1) * (T.xp || 1) * (runs(s, 'honeytoken') ? SOCKET.honey.xp : 1) * (deep ? DEPTH.xp : 1);
  if (R.world && !as) e.xpKind = ask('xpKind', s, room); // what its XP counts as in your mix (netrooms.mjs)
  if (v.boss) R.stats.boss.tries++;
  R.stats.fights++;
  say(s, `You engage ${v.name}.${set ? ` ${setName(v.family, set)} set.` : ''}`, 'intrusion');
  command(s, 'engage');
  if (pause && s.encounter) s.encounter.paused = true;
}
// A Mailhub's queue: a weak part that hits quick (about a twelfth of the virus's Integrity, a quarter of its hits).
// Cold storage: the virus sleeps (combat.mjs's Sleeper rule) until you hit it or cycle ROOMS.cold, and wakes at its own
// pace (no faster, no Alarm).
function coldSleep(v) {
  Object.assign(v, { dormant: true, cold: true, wakeAt: ROOMS.cold });
  for (const p of v.parts) if (p.attack && p.attack.due < 900) { p.attack.wake = Math.max(1, p.attack.due - 1); p.attack.due = 999; }
}
function spamFlood(s, e) {
  const total = e.virus.parts.reduce((n, p) => n + p.max, 0), hits = e.virus.parts.filter((p) => p.attack).map((p) => p.attack.amount || 0).filter(Boolean);
  const hp = Math.max(8, Math.round(total * 0.08)), dmg = Math.max(2, Math.round((hits.reduce((a, x) => a + x, 0) / Math.max(1, hits.length)) * 0.25));
  e.virus.parts.push({ id: 'spam', name: 'Spam Flood', kind: 'system', integrity: hp, max: hp, armor: 0, maxArmor: 0, patchAt: null, veiled: false, loot: null, special: false, spam: true, attack: { name: 'Junk Mail', effect: 'damage', amount: dmg, interval: 3, due: 2 }, exposedUntil: 0, lastDamaged: 0, boosted: false });
  emit(s, 'status', `A Spam Flood joins the fight: ${hp} Integrity, ${dmg} damage every 3 cycles.`, { target: 'spam' });
}
// A nest's brood, out before the fight starts: fragments as its Brood spawns them (combat.mjs), gnawing every cycle.
// INIT's table, Full: an elite brings an orphan along, a weak part that hits every other cycle (a hatchling's size).
function orphanAdd(s, e) {
  const pw = e.virus.power || 1, k = e.nextFragment++, amount = Math.max(1, Math.round(CONFIG.fragmentDamage * pw)), hp = Math.max(1, Math.round(CONFIG.fragmentIntegrity * (e.virus.addPower ?? e.virus.hpPower ?? pw)));
  e.virus.parts.push({ id: 'frag' + k, name: '◌ Orphan', kind: 'fragment', orphan: true, integrity: hp, max: hp, armor: 0, maxArmor: 0, patchAt: null, veiled: false, loot: null, special: false, attack: { name: 'Hold', effect: 'damage', amount, interval: 2, due: 2 }, exposedUntil: 0, lastDamaged: 0, boosted: false });
  emit(s, 'status', 'The table is full: an orphan rides with the elite.', { target: 'frag' + k });
}
function brood(s, e, n) {
  const pw = e.virus.power || 1;
  for (let i = 0; i < n; i++) {
    const k = e.nextFragment++, amount = Math.max(1, Math.round(CONFIG.fragmentDamage * pw)), hp = Math.max(1, Math.round(CONFIG.fragmentIntegrity * (e.virus.addPower ?? e.virus.hpPower ?? pw)));
    e.virus.parts.push({ id: 'frag' + k, name: 'Hatchling ' + k, kind: 'fragment', integrity: hp, max: hp, armor: 0, maxArmor: 0, patchAt: null, veiled: false, loot: null, special: false, attack: { name: 'Gnaw', effect: 'damage', amount, interval: 1, due: 2 }, exposedUntil: 0, lastDamaged: 0, boosted: false });
  }
  emit(s, 'status', `The nest's brood is out: ${n} hatchlings gnaw every cycle.`, { target: 'frag1' });
}
// After a fight: your Integrity back on the server (never over what you started it with), and the fight cleared away.
export function settle(s) {
  const R = s.rooms;
  if (!R || !s.run?.rooms || active(s)) return;
  if (R.world) {
    // A fight that ended: what it leaves you (never over what you walked in with), and the board cleared away.
    if (R.fightFrom != null) s.run.integrity = Math.max(1, Math.min(s.run.max, s.run.integrity, R.fightFrom));
    R.fightFrom = null;
    R.max = s.run.max;
    if (s.encounter?.rooms) s.encounter = null;
    return;
  }
  if (R.at) R.signal = Math.max(1, Math.min(s.run.max, s.run.integrity, R.fightFrom ?? s.run.max));
  R.max = s.run.max;
  s.run = null;
  if (s.encounter?.rooms) s.encounter = null;
}
// The end of a room fight (combat.mjs finish, hooks.roomEnd).
hooks.roomEnd = (s, result) => {
  const R = s.rooms, e = s.encounter, room = R?.graph.rooms[e?.rooms?.room];
  if (!R || !room) return;
  const as = e.rooms.as, kind = as === 'hunter' ? 'hunter' : e.rooms.size;
  R.stats.cycles += e.cycle;
  R.stats.cuts += e.metrics.cuts || 0; R.stats.wasted += e.metrics.wasted || 0; R.stats.ticks += e.metrics.ticks || 0;
  const lost = Math.max(0, (R.fightFrom ?? 0) - Math.max(0, s.run.integrity));
  (R.stats.signalBy[kind] ||= []).push(lost / Math.max(1, R.max));
  const fam = ((R.stats.fam ||= {})[as === 'hunter' ? 'hunter' : e.virus.boss ? 'boss' : (e.virus.elite ? 'elite ' : '') + e.virus.family] ||= { n: 0, won: 0, lost: 0, cycles: 0 });
  fam.n++; fam.won += result === 'victory' ? 1 : 0; fam.lost += lost / Math.max(1, R.max); fam.cycles += e.cycle;
  escortAfter(s, e); // what the courier has left (runcards.mjs)
  if (as === 'exfil') {
    const m = R.visit?.exfil;
    if (m) m.state = result === 'victory' ? 'down' : 'gone';
    if (result === 'escaped') {
      say(s, `${e.virus.name} drops off the server with its upload done.`, 'rooms-bad');
      const pending = R.visit.pending;
      R.visit.pending = null;
      if (pending && R.at) arrive(s, R.graph.rooms[pending]);
      return;
    }
  }
  if (result !== 'victory') {
    R.stats.lost++;
    if (as === 'rival') rivalLost(s); // it's gone with its pack (rivals.mjs)
    if (!['hunter', 'exfil', 'rival'].includes(as)) (R.stats.lostAt ||= {})[room.id] = (R.stats.lostAt[room.id] || 0) + 1;
    if (R.world && as !== 'exfil') ask('lost', s, room, e, result);
    if (result === 'fled') return; // jacked out mid-fight (the emergency escape): the run ends as a jack out
    return disconnected(s, `${e.virus.name} took your Integrity to 0 in ${room.path}.`);
  }
  R.stats.won++;
  if (e.virus.boss) R.stats.boss.won++;
  const out = R.world ? pulledOut(s, room.id) : null; // a crashed runner in it (runners.mjs R3): pulled out
  if (out) { R.visit.metWon = { h: out.h, room: room.id }; say(s, `You pull ${out.h} out. Standing ${out.standing}.`, 'rooms-good'); }
  setSig(s, e.down ? Math.max(1, Math.round(s.run.max * CREW.reboot)) : Math.max(1, Math.min(s.run.max, s.run.integrity, R.fightFrom ?? s.run.max))); // down in a co-op win: back at the crew's reboot share
  if (e.roomsLoot?.credits) { if (R.world) s.run.pack.push({ path: `${room.path}/#loot-${s.serial}`, name: 'loot.dat', kind: 'credits', amount: e.roomsLoot.credits }); else { R.credits += e.roomsLoot.credits; s.server.credits += e.roomsLoot.credits; } }
  if (as === 'exfil') {
    say(s, `${e.virus.name} is down. Archive recovered.`, 'rooms-good');
    if (R.world) ask('exfilWon', s, room, e);
    const pending = R.visit.pending;
    R.visit.pending = null;
    if (pending) arrive(s, R.graph.rooms[pending]);
    return;
  }
  if (as === 'rival') {
    if (!rivalWon(s, room, e)) return; // the next of its lineup waits behind the card
    const pending = R.visit.pending;
    R.visit.pending = null;
    if (pending && R.at) arrive(s, R.graph.rooms[pending]);
    return;
  }
  if (as === 'surge' || as === 'pack') { // a run card's fight (runcards.mjs): the kill's loot, never a room's clear
    if (R.world) ask('cardKill', s, room, e); else drops(s, room, e, false);
    if (as === 'pack') { packWon(s); const pending = R.visit.pending; R.visit.pending = null; if (pending && R.at) arrive(s, R.graph.rooms[pending]); return; }
    if (surgeWon(s, room) && R.at === room.id) surgeScreen(s, room, {}, virusName(s, room, 'surge'));
    return;
  }
  if (as === 'hunter') {
    const h = hunterOf(s);
    if (h) h.down = true;
    say(s, `${HUNTERS[h?.kind || 'track'].name} down for this visit.`, 'rooms-good');
    if (room.kind === 'den') clear(s, room);
    const pending = R.visit.pending;
    R.visit.pending = null;
    if (pending) arrive(s, R.graph.rooms[pending]);
    return;
  }
  if (as === 'mirror') {
    drops(s, room, e, false);
    say(s, 'The mirror is down.', 'rooms-good');
    if (R.world) ask('won', s, room, e, { first: false, rare: false, mirror: true });
    takeCache(s, room);
    return stood(s, room);
  }
  // Back to back (depths.mjs): the first virus down, the second comes up in its place; it pays its kill's loot.
  if (e.b2b === 1 && R.visit) {
    (R.visit.b2b ||= {})[room.id] = true;
    R.spawns[room.id] = (R.spawns[room.id] || 0) + 1;
    if (R.world) ask('cardKill', s, room, e); else drops(s, room, e, false);
    const f = fightOf(s, room), name = f.name || encounterVirus(s, f.key, f.seed, f.opts).name;
    say(s, `${name} comes up behind it.`, 'intrusion');
    if (R.at === room.id) R.screen = { kind: 'virus', room: room.id, name };
    return;
  }
  if (R.visit?.b2b) delete R.visit.b2b[room.id];
  if (room.kind !== 'socket') R.down[room.id] = nowOf(); // a socket's guard never comes back
  won(R, room);
  R.spawns[room.id] = (R.spawns[room.id] || 0) + 1;
  const wasRare = !!R.rare[room.id], first = !R.cleared[room.id];
  // One respawn in 25 is a rare spawn (ROOMS.rare): it waits until you kill it (a held server's Root 5, a Legacy server's twice).
  R.rare[room.id] = FIGHTS.includes(room.kind) && !['core', 'boss', 'socket', 'nest'].includes(room.kind) && !room.wild && rnd(R, 31)() < ROOMS.rare * ((R.world && ask('rare', s)) || 1) * (R.world ? rareMult(s) : 1); // INIT's table, Clear: twice as often at its end
  // An orphan (INIT's table): a plain room's respawn, at the table's share (its own seed, so the room's dice stay as they were).
  if (R.world && room.kind === 'process' && !room.wild && isOpen(s, 'table')) (R.orphan ||= {})[room.id] = !R.rare[room.id] && seeded(((room.seed ^ 0x0f0f0f) + R.spawns[room.id] * 7919) >>> 0)() < orphanShare(s);
  if (R.world && e.orphan) { moveTable(s, -TABLE.orphan); contractDid(s, 'orphans'); } // it frees a slot, and counts for an Orphans contract
  programsPay(s, room, e);
  // First clear: progress toward Mapped (its XP comes in Mapped's lump).
  if (!R.cleared[room.id]) clear(s, room);
  if (room.kind !== 'socket') rebootCheck(s); // after the clear: the kill that maps the server takes it offline
  // The key: beat the guard while its vault is shut and it goes in your pack, for this visit.
  if (room.kind === 'guard' && room.key && !R.opened[room.key] && !R.visit.keys.includes(room.key)) { R.visit.keys.push(room.key); say(s, `You take the ${R.graph.rooms[room.key].path} key.`, 'rooms-good').fx = { kind: 'key', room: room.id }; }
  if (room.kind === 'socket' && first) say(s, `${room.path} is open: a socket. Build a program in it.`, 'rooms-good');
  drops(s, room, e, wasRare);
  if (room.kind === 'nest') nestPay(s, room);
  if (R.world) ask('won', s, room, e, { first, rare: wasRare });
  else if (room.kind === 'core') say(s, `${BOSSES[RESIDENT].name} falls.`, 'rooms-good');
  revealSecret(s, room); // a hidden room beside it opens (a Ghostroot server's: addSecret)
  if (warmUp(R)) e.warmed = true; // Warm cache (visit.mjs): a stack for the rooms after this one (the card's Spark: app.js)
  if (R.at === room.id && !R.screen) stood(s, room);
};
// A nest's kill: a cache's worth of components (straight into your stock).
function nestPay(s, room) {
  const n = ROOMS.nest.parts;
  gainComponents(s, n);
  emit(s, 'loot', `The nest gives up ${n} components.`, { harvest: n });
}
// XP the playtest character has earned in all (its level's bars and what's in the current one): the server card's
// count is the difference since you started.
export const xpTotal = (s) => { const h = hackerOf(s); let n = h.xp; for (let l = 1; l < h.level; l++) n += xpToNext(l); return n; };
export const xpEarned = (s) => xpTotal(s) - (s.rooms?.xpStart ?? xpTotal(s));
// This network visit (visit.mjs): the rooms you beat or used, the XP since the connect, the files in the pack, the
// Warm cache's stacks and the XP they hold till you jack out. null off a network visit.
export function visitOf(s) {
  const R = s.rooms;
  if (!R?.world || !R.at || !R.visit || !s.run) return null;
  return { rooms: Object.keys(R.visit.won || {}).length, xp: Math.max(0, xpTotal(s) - (R.visit.xp0 ?? xpTotal(s))), files: (s.run.pack || []).filter((f) => f.kind !== 'payload').length, warm: warmOf(s), held: R.visit.held || 0 };
}
const won = (R, room) => { if (R.visit && R.world) (R.visit.won ||= {})[room.id] = true; };
hooks.visitOf = visitOf; // combat.mjs disconnect: the card strikes the Warm cache through
// What a kill in a fight room pays besides its own drops: an elite's one more component, a Harvester's one more (each
// once a part that drops them broke), a Code Siphon's 3 of the server's code (into the pack on the network).
function programsPay(s, room, e) {
  const R = s.rooms, last = e.lastLoot;
  const elite = !!e.virus.elite || ['elite', 'guard'].includes(e.rooms?.size);
  const more = (elite ? 1 : 0) + (runs(s, 'harvester') ? 1 : 0);
  if (last && more) { gainComponents(s, more); emit(s, 'loot', `+${more} component${more > 1 ? 's' : ''}${runs(s, 'harvester') ? ' (Harvester)' : ''}.`, { harvest: more }); }
  if (runs(s, 'siphon') && FIGHTS.includes(room.kind)) {
    const material = R.code || serverCodeOf(s), n = SOCKET.siphon;
    if (R.world && s.run) s.run.pack.push({ path: `${room.path}/#siphon-${s.serial}`, name: `${material}.code`, kind: 'code', material, amount: n });
    else gainCode(s, { [material]: n }, 'Code Siphon: ');
    say(s, `Code Siphon: +${n} ${material} code${R.world ? ' into your pack' : ''}.`, 'rooms-good');
  }
}
const FAM_CODE = { ransomware: 'cipher', worm: 'worm', ghostroot: 'kernel', trojan: 'worm', adware: 'worm', scareware: 'kernel', cryptominer: 'cipher', wiper: 'cipher', botnet: 'worm', logicbomb: 'cipher' };
const serverCodeOf = (s) => FAM_CODE[roomList(s).find((x) => x.family)?.family] || 'cipher';
// What a won fight drops into the pack: gear now and then at its tier's odds (trash, an elite, a ★ rare spawn: LOOT.odds),
// a boss its sure item (bossLoot).
function drops(s, room, e, rare) {
  const R = s.rooms, lvl = e.virus.level;
  if (R.world) return ask('drops', s, room, e, rare);
  for (let i = 0; i < (e.deep ? 1 + DEPTH.rolls : 1); i++) { // a depth's room (depths.mjs): once more, at its odds
    const it = rollDrop(s, { kind: room.kind === 'guard' || room.kind === 'core' ? 'guard' : 'home', family: e.virus.family, elite: !!e.virus.elite, boss: e.virus.boss || null, rare, deep: e.deep || 0 }, lvl); // a boss's sure item: bossLoot (combat.mjs)
    if (it) { const x = addItem(s, it, 'Dropped: '); if (x) { R.pack.push(x.id); say(s, `${itemLabel(x)} goes in your pack.`, 'rooms-good'); } }
  }
}
// The boss rule, switched mid-session (developer bossrule a|b|c, the core's card): the next fight with the Resident.
export function setBossRule(s, rule) {
  const R = s.rooms;
  if (!BOSS_RULES[rule]) return deny(s, 'bossrule: a, b or c.');
  if (R && !R.world) R.bossRule = rule;
  else s.bossRule = rule; // the network: every boss fight from now on (interrupt.mjs prepareTicks), saved with you
  say(s, `Boss rule ${rule}: ${BOSS_RULES[rule].name}.`, 'rooms-good');
  return rule;
}

// ---------- the clock ----------
// Every second (app.js) and before every action: the rooms that came back this visit say so.
export function tick(s, now = nowOf()) {
  const R = s.rooms;
  if (!R) return [];
  const first = s.serial, reboot = rebooting(s) && R.rebootAt != null && now >= R.rebootAt && R.rebooted !== R.rebootAt;
  if (reboot) { R.rebooted = R.rebootAt; if (R.at) say(s, `${R.name} reboots: every room is back.`, 'rooms-bad'); deepen(s); }
  for (const room of roomList(s)) {
    if (!FIGHTS.includes(room.kind) || R.down[room.id] == null) continue;
    if (isUp(s, room, now) && !R.back?.[room.id]) {
      (R.back ||= {})[room.id] = true;
      if (R.at && !reboot) say(s, `${room.path} respawns${R.rare[room.id] ? ': a rare spawn' : ''}.`, 'rooms-bad');
      else if (R.at && R.rare[room.id]) say(s, `${room.path} is a rare spawn.`, 'rooms-bad');
    }
    if (!isUp(s, room, now) && R.back?.[room.id]) delete R.back[room.id];
  }
  return out(s, first);
}

// ---------- the terminal (2.3) ----------
// A fallen room's ↻ countdown, or that it waits on the server's reboot.
const backLeft = (s, room) => (backAt(s, room) != null ? ` · ↻ ${fmtLeft(backAt(s, room) - nowOf())}` : ' · down until reboot');
const tagOf = (s, room) => {
  const seen = seenOf(s, room.id);
  if (seen !== 'kind') return '?'; // unknown until you've been in it
  const up = isUp(s, room), left = up ? '' : backAt(s, room) != null ? ` · ↻ ${fmtLeft(backAt(s, room) - nowOf())}` : '';
  if (room.wild || room.kind === 'boss' || (room.kind === 'core' && s.rooms.world)) {
    // On the network: who holds it, by name or family (netrooms.mjs), or that it's down.
    const f = up && (room.kind !== 'core' || coreOpen(s)) ? fightOf(s, room) : null, who = f ? f.name || `${f.elite ? 'elite ' : ''}${familyName(f.family) || f.family}` : '';
    return `${room.kind === 'boss' ? 'boss' : room.kind === 'core' ? 'core' : 'fight'}${who ? ` · ${who} lv ${f.level}` : ''}${room.kind === 'core' && !coreOpen(s) ? ' · sealed' : left}`;
  }
  if (isSocket(s, room) && room.kind === 'socket') { const p = programIn(s, room.id); return !socketOpen(s, room) ? `socket · guarded · ${familyName(room.family) || 'process'}` : p ? `socket · ${PROGRAMS[p].name}${socketOff(s, room) ? ' · offline' : ''}` : 'socket · open'; }
  if (room.kind === 'stash' || room.kind === 'purse') return `stash${cacheFull(s, room) ? '' : ` · ↻ ${fmtLeft(refillAt(s, room) - nowOf())}`}`;
  if (room.kind === 'core') return `core · ${BOSSES[RESIDENT].name}${coreOpen(s) ? '' : ' · sealed'}`;
  if (room.kind === 'guard') return `elite · ${GUARDS[room.guard].name}${room.key && !s.rooms.opened[room.key] ? ' · key' : ''}${up ? '' : backLeft(s, room)}`;
  if (['process', 'elite'].includes(room.kind)) return `${room.kind} · ${familyName(room.family)} · ${(AUTHORS[room.author]?.name || '').toUpperCase()}${up ? '' : backLeft(s, room)}`;
  if (room.kind === 'cache' || room.kind === 'secret') return `${room.kind === 'secret' ? 'hidden stash' : 'cache'}${cacheFull(s, room) ? '' : ` · ↻ ${fmtLeft(refillAt(s, room) - nowOf())}`}`;
  if (room.kind === 'nest') return `nest · Crawler and brood${up ? '' : backLeft(s, room)}`;
  if (room.kind === 'vault') return `vault${opened(s, room) ? ' · open' : ''}`;
  if (isPuzzle(room.kind)) { const st = puzzleState(s, room); return `puzzle · ${PUZZLES[room.kind].name}${st === 'ready' ? '' : st === 'live' ? ' · in play' : ` · ${st === 'won' ? 'solved' : 'failed'} · ↻ ${fmtLeft(refillAt(s, room) - nowOf())}`}`; }
  return room.kind;
};
export function roomsCommand(s, text) {
  const R = s.rooms, first = s.serial;
  const [word, ...rest] = text.trim().toLowerCase().split(/\s+/), arg = rest.join(' ');
  if (!R) return null;
  if (word === 'connect' && !R.at) return connect(s);
  if (word === 'jack' && arg === 'out') return jackOut(s);
  if (word === 'ls') {
    if (!R.at) { say(s, 'You are home. Type connect.', 'rooms-out'); return out(s, first); }
    const here = hereOf(s), xs = walkable(s, R.at).map((id) => R.graph.rooms[id]);
    const who = (x) => { const p = R.world ? ask('people', s, x) || [] : []; return p.length ? `  · ${p.join(', ')}` : ''; }; // who else is in there (SPRAWL-00 is shared)
    const at = addrsOf(R.graph); // every room's grid address, unknown ones too (it says where, never what)
    const lines = [`${at[here.id]}  ${here.path}  [${here.kind}]${who(here)}`, ...xs.map((x, i) => `${i + 1}  ${at[x.id]}  ${known(s, x.id) ? x.path : '?'}  [${tagOf(s, x)}]${who(x)}`)]; // who's in a room next door shows, known or not (people, not what the room is)
    const h = hunterLine(s), exfil = exfilLine(s);
    say(s, [...lines, ...(h ? [h] : []), ...(exfil ? [exfil] : [])].join('\n'), 'rooms-out');
    return out(s, first);
  }
  if (word === 'cd' || word === 'go') {
    if (!R.at) { deny(s, 'Connect first.'); return out(s, first); }
    const xs = walkable(s, R.at).map((id) => R.graph.rooms[id]);
    let room = null;
    if (arg === '..' && R.screen?.kind === 'virus') return back(s); // a virus holds the room: cd .. steps back out
    if (arg === '..') { const d = distances(R.graph, R.graph.entry); room = xs.sort((a, b) => d[a.id] - d[b.id])[0]; }
    else room = /^\d+$/.test(arg) ? xs[Number(arg) - 1] : xs.find((x) => x.dir === arg.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || x.id === arg);
    // A wild server's rooms are its folders (netrooms.mjs): cd var, cd log, cd /var/log, cd ../tmp walk the tree, a room
    // at a time, stopping where something holds the way.
    if (!room && R.world) { const t = folderRoom(s, arg); if (t) return t.id === R.at ? out(s, first) : walkTo(s, t.id); }
    // An address (cd C2): next door, or a walk there through the rooms you've seen. One not on your map yet says only that.
    const a = !room && byAddr(R.graph, arg, depthOf(hereOf(s)));
    if (a) return a === R.at ? out(s, first) : xs.some((x) => x.id === a) ? go(s, a) : seenOf(s, a) ? walkTo(s, a) : (deny(s, `cd: ${arg.toUpperCase()}: not on your map yet.`), out(s, first));
    return room ? go(s, room.id) : (deny(s, `cd: ${arg || '?'}: not next to you. Type ls.`), out(s, first));
  }
  if (word === 'map' || word === 'tree') { say(s, treeLines(s).join('\n'), 'rooms-out'); return out(s, first); }
  if (word === 'wait') return wait(s);
  if (word === 'back') return back(s);
  if (['engage', 'fight', 'cat', 'pull', 'open', 'force', 'rest', 'slip'].includes(word)) return act(s, word === 'pull' && arg === 'all' ? 'pull' : word);
  if (word === 'play' && R.at) return act(s, 'play', arg || null); // a puzzle room's board: play draws it, play wall c4 / up / tap b2 / ping d4 moves
  if (['talk', 'read', 'take'].includes(word) && R.at && R.world) return act(s, word, arg || null); // a thread's room (threads.mjs): talk, talk 1, read
  if (word === 'sweep' && R.at && R.world && hereOf(s)?.log === 'sweep') return act(s, 'sweep', arg || null); // a process log's answer (a temporary server's)
  if (word === 'lure' && R.at) { setLure(s, arg); return out(s, first); }
  if (['build', 'install', 'plant', 'uninstall', 'remove'].includes(word) && R.at) {
    return act(s, word === 'remove' ? 'uninstall' : word, arg || null); // install: a contract's item here, else a program (act)
  }
  if (word === 'developer' && rest[0] === 'bossrule') { setBossRule(s, rest[1]); return out(s, first); }
  if (word === 'developer' && rest[0] === 'exfil') { // with ?dev (app.js): an Exfil now, cooldown or not
    if (!R.at || active(s) || exfilOf(s)) deny(s, 'developer exfil: on a server, out of a fight, with no Exfil loose.');
    else if (!spawnExfil(s, ((R.seed * 31 + R.visits * 7919 + R.visit.moves) >>> 0) || 1)) deny(s, 'developer exfil: no room for one.');
    else say(s, `${exfilOf(s).name} is in ${nameOf(s, exfilOf(s).at)}.`, 'rooms-good');
    return out(s, first);
  }
  return null;
}
// A folder named as a path (absolute, or from the room you're in), for a wild server's rooms (room.path0).
function folderRoom(s, arg) {
  const here = hereOf(s), base = here?.path0 ?? '/';
  const parts = (arg.startsWith('/') ? arg : `${base}/${arg}`).split('/').filter(Boolean), out = [];
  for (const p of parts) { if (p === '..') out.pop(); else if (p !== '.') out.push(p); }
  const want = '/' + out.join('/');
  return roomList(s).find((x) => (x.path0 ?? (x.kind === 'entry' ? '/' : null)) === want) || null;
}
// Walk to a room by its name (a crewmate's room: run.mjs).
export function walkToRoom(s, name) {
  const R = s.rooms, room = roomList(s).find((x) => x.path === name);
  if (!R?.at || !room || room.id === R.at) return [];
  return walkTo(s, room.id);
}
// Walk to a room you've seen, a step at a time (each step a move: its Integrity, the hunter, what holds the room).
function walkTo(s, id) {
  const R = s.rooms, first = s.serial, path = pathTo(R.graph, R.at, id, (x) => !!seenOf(s, x)) || [];
  if (path.length < 2) { deny(s, `cd: no way to ${R.graph.rooms[id].path} from here that you've seen.`); return out(s, first); }
  for (const next of path.slice(1)) {
    const was = R.at;
    if (path.length > 2 && hooks.walkStop?.(s, R.graph.rooms[next])) break; // routines.mjs: a walk stops before an elite, a boss, the Resident or a vault guard
    go(s, next);
    if (R.at !== next || R.at === was || R.screen || active(s)) break;
  }
  return out(s, first);
}
// The room graph you've seen, as lines: each room, its links.
export function treeLines(s) {
  const R = s.rooms, lines = [`/ ${R.name} · rooms ${progressOf(s).done}/${progressOf(s).total}`], at = addrsOf(R.graph);
  const d = distances(R.graph, R.graph.entry);
  // Each room you've seen: its mark, its address and name (? for one you haven't been in), and its links by address.
  for (const room of roomList(s).filter((x) => seenOf(s, x.id)).sort((a, b) => d[a.id] - d[b.id] || Number(a.id.slice(1)) - Number(b.id.slice(1)))) {
    const mark = R.at === room.id ? '@' : hunterOf(s)?.at === room.id && hunterSeen(s) ? 'H' : exfilOf(s)?.at === room.id && exfilSeen(s) ? 'X' : known(s, room.id) ? MARKS[room.kind] : '?';
    const to = neighbours(R.graph, room.id).filter((x) => seenOf(s, x)).map((x) => at[x]);
    lines.push(`${'  '.repeat(Math.min(4, d[room.id]))}${mark} ${at[room.id]}  ${known(s, room.id) ? room.path : '?'}${R.cleared[room.id] ? ' ✓' : ''}  → ${to.join(' ')}`);
  }
  return lines;
}

// ---------- your character, for the playtest ----------
// A class at a level with its subclass, its talents spent as a player would, and a blue protocol in every open slot
// (the breach playtest's outfit, here so the room playtest doesn't lean on breach code).
export function outfit(s, { cls = 'breaker', level = 10, sub = null, rarity = 'tuned', gearSeed = 0 } = {}) {
  s.loadout.archetype = ARCHETYPES[cls] ? cls : 'breaker';
  cls = s.loadout.archetype;
  s.hackers = { [cls]: { level, xp: 0 } };
  const pickSub = level >= SUBCLASS.from ? (SUBS[sub]?.cls === cls ? sub : defaultSub(cls)) : null, kit = SUBS[pickSub];
  if (pickSub) s.loadout.sub = { ...(s.loadout.sub || {}), [cls]: pickSub };
  if (kit) {
    (s.loadout.tiers ||= {})[pickSub] = botTiers(level, null, pickSub); // a bot's pick in each open tier (talents.mjs BOT_PICKS)
    if (level >= LOADOUT.capstoneAt[0]) (s.loadout.caps ||= {})[pickSub] = 0; // the first capstone
  }
  for (let i = 0; i < protocolSlots(level); i++) {
    if (SLOT_KINDS[i] === 'implant' && level < 15) continue;
    const it = addItem(s, rollItem(seeded(level * 100 + i + gearSeed * 7919), { level, rarity, group: SLOT_KINDS[i], stat: chaseStat(kit?.chase, i, rarity) }), 'Issued: ');
    if (it) command(s, 'load ' + it.id);
  }
}
