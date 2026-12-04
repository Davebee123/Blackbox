// The command line off a fight (the feel pass's build 6): what the line completes (the *Ghost and column*), the help
// card (the *Key card*), and a typo's nearest word. Pure: app.js draws them.
import { LAYOUT_NAMES } from './view.mjs';
import { walkable, known, moveCost, hereOf, isUp, backAt, fmtLeft, coreOpen, fightOf, WORLD } from './floorplan.mjs';
import { AUTHORS } from './authors.mjs';
import { familyName } from './families.mjs';

// The words you can type at home, and on a server's rooms; a page's word says so.
const HOME = ['connect', 'mail', 'map', 'market', 'loadout', 'load', 'unload', 'install', 'uninstall', 'restore', 'intercept', 'relay', 'detach', 'attach', 'repair', 'craft', 'deconstruct', 'equip', 'unequip', 'buy', 'sell', 'codex', 'rig', 'settings', 'status', 'whoami', 'help'];
const ROOMS = ['go', 'ls', 'map', 'wait', 'back', 'engage', 'cat', 'pull', 'open', 'force', 'rest', 'slip', 'pack', 'jack out', 'help'];
const PAGES = new Set(['map', 'mail', 'loadout', 'codex', 'rig', 'settings']);
const TAKES_SERVER = ['connect', 'relay', 'detach', 'attach'];
const TAKES_ROOM = ['go', 'cd'];
const WHAT = { connect: 'a server', relay: 'a server', detach: 'a server', attach: 'a server', go: 'a room', load: 'a program', unload: 'a program', install: 'an item', market: 'a hub', restore: 'Integrity', intercept: 'an invasion', ls: 'rooms here', pack: 'what you carry', 'jack out': 'leave', engage: 'fight' };

// Damerau–Levenshtein: a swap counts once (mial → mail).
export function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const nearest = (w, words) => { let best = null, n = 3; for (const v of words) { const k = lev(w, v); if (k < n) { n = k; best = v; } } return best; };

// On a server's rooms (out of a fight) or at home.
const onRooms = (s) => !!s.rooms?.at;
const verbs = (s) => (onRooms(s) ? [...ROOMS, 'connect'] : HOME);
const what = (s, v) => (PAGES.has(v) && !(v === 'map' && onRooms(s)) ? 'page' : WHAT[v] || '');

// The servers on your map: { id, name, what } (lv 11 · Mirror).
function servers(s) {
  return (s.locations || []).filter((l) => l.id && l.name).map((l) => ({ id: l.id.toLowerCase(), name: l.name, what: [l.level ? `lv ${l.level}` : '', LAYOUT_NAMES[l.template] || ''].filter(Boolean).join(' · ') }));
}
// The rooms beside yours, by their address (A2) and what you know of them.
function rooms(s) {
  const R = s.rooms;
  if (!R?.graph || !R.at) return [];
  return walkable(s, R.at).map((id) => R.graph.rooms[id]).filter((r) => r?.dir && known(s, r.id)).map((r) => ({ id: r.dir, what: r.kind || '' }));
}

// Completions for the line, best first: { list: [{ text, what }], fix } (fix: a typo's nearest verb, the rest kept).
export function complete(s, raw) {
  const text = String(raw || '').toLowerCase().replace(/^\s+/, '');
  if (!text) return { list: [] };
  const sp = text.indexOf(' ');
  const vs = verbs(s);
  if (sp < 0 || (text.startsWith('jack') && !vs.includes(text.split(' ')[0]))) {
    const list = vs.filter((v) => v.startsWith(text) && v !== text).map((v) => ({ text: v + (TAKES_SERVER.includes(v) || TAKES_ROOM.includes(v) ? ' ' : ''), what: what(s, v) }));
    if (list.length || sp >= 0) return { list };
    if (text.length >= 3 && !vs.includes(text)) { const fix = nearest(text, vs); if (fix) return { list: [], fix }; }
    return { list: [] };
  }
  const verb = text.slice(0, sp), arg = text.slice(sp + 1);
  const pool = TAKES_SERVER.includes(verb) ? servers(s) : TAKES_ROOM.includes(verb) && onRooms(s) ? rooms(s) : null;
  if (!pool) {
    if (!vs.includes(verb) && verb.length >= 3) { const fix = nearest(verb, vs); if (fix) return { list: [], fix: `${fix} ${arg}`.trimEnd() }; }
    return { list: [] };
  }
  const hit = pool.filter((x) => x.id.startsWith(arg) || x.id.split('-').some((seg) => seg.startsWith(arg)));
  return { list: hit.map((x) => ({ text: `${verb} ${x.id}`, what: x.what })).filter((x) => x.text !== text) };
}

// help, as a key card: what you can type here as keys, and the fight's four keys with a word each. Each key's tooltip
// in the game's grammar: its name, its kind, what it does.
const LINES = {
  go: 'Walk to a room beside yours. go elite 2 picks the second elite.', ls: 'Lists the rooms beside yours and what each costs.', map: 'Fits the server’s map to the screen.',
  wait: 'Lets a beat pass. The hunter moves.', back: 'Walks back to the room you came from.', engage: 'Starts the fight in this room.', cat: 'Reads a file in this room.',
  pull: 'Takes the vault’s files into your pack.', open: 'Opens the vault with its key.', force: 'Forces the vault door. Costs Integrity.', rest: 'Rests once a visit, for Integrity back.',
  slip: 'Slips past the hunter.', pack: 'Lists what you carry.', 'jack out': 'Leaves the server and banks your pack. In a fight, it’s the escape.',
  connect: 'Connects to a server on your map, or a hub.', mail: 'Opens your mail.', loadout: 'Opens your skills, protocols and programs.', load: 'Loads a protocol from your stash.',
  unload: 'Unloads a protocol to your stash.', restore: 'Restores HOME’s Integrity.', intercept: 'Meets an invasion on its way to HOME.', relay: 'Installs a relay on a server you hold.',
  detach: 'Takes a server off your map.', market: 'Opens a hub’s market.', codex: 'Opens what you’ve learned of the viruses.', rig: 'Opens your achievements, casing and house.', settings: 'Opens Settings.',
};
export function helpCard(s) {
  const here = onRooms(s) ? ROOMS.filter((v) => v !== 'help') : ['connect', 'mail', 'map', 'loadout', 'load', 'unload', 'restore', 'intercept', 'relay', 'detach', 'market', 'codex', 'rig', 'settings'];
  return {
    head: onRooms(s) ? 'Here' : 'Home',
    keys: here.map((v) => ({ key: v, label: v === 'go' ? 'go ‹room›' : v === 'connect' ? 'connect ‹server›' : v, tip: LINES[v] || '' })),
    or: onRooms(s) ? 'or click one' : null,
    fight: [['1', 'hit', 'Your plain hit.'], ['2–0', 'skills', 'Your skills, in the order on your bar.'], ['-', 'SIGINT', 'SIGINT: cuts the part you aim at.'], ['jack out', 'escape', 'Leaves the fight, and the pack with it.']],
  };
}

// ls's tags (the *Callouts*): what ls says that a room's tile doesn't. You, then each room beside you: who holds a fight
// room you know (a fight's name or family, a process's writer), when a downed one is back, the step's cost (0: walked),
// and who else is in there. [{ id, you?, who, back, cost, people }]
export function lsCallouts(s) {
  const R = s.rooms, here = hereOf(s);
  if (!here) return [];
  const people = (x) => (R.world ? WORLD.people?.(s, x) || [] : []);
  const who = (x) => {
    if (!known(s, x.id)) return null;
    if (x.wild || x.kind === 'boss' || (x.kind === 'core' && R.world)) { const f = isUp(s, x) && (x.kind !== 'core' || coreOpen(s)) ? fightOf(s, x) : null; return f ? f.name || `${f.elite ? 'elite ' : ''}${familyName(f.family) || f.family}` : null; }
    return ['process', 'elite'].includes(x.kind) ? (AUTHORS[x.author]?.name || '').toUpperCase() || null : null;
  };
  const back = (x) => { if (!known(s, x.id) || isUp(s, x)) return null; const at = backAt(s, x); return at == null ? null : fmtLeft(at - Date.now()); };
  return [{ id: here.id, you: true, people: people(here) }, ...walkable(s, R.at).map((id) => R.graph.rooms[id]).filter(Boolean).map((x) => ({ id: x.id, who: who(x), back: back(x), cost: moveCost(s, x), people: people(x) }))];
}
