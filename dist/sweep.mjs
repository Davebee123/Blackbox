// The Sweep (r13-away-walk C · Sweep): on a server's rooms map, your program clears what you can see while you look
// away. It walks to the nearest known fight, safe cache or ?, and to one rest once you're under half; it never steps
// into danger (an elite, a boss, the Resident, a vault guard: it stops at the door, rooms.stop) and needs the auto
// jack-out on. No vaults, terminals, puzzles or threads, and no cache that's a Mirror. Anything you do takes over. The
// walker is plain game logic (sweepLeg) so the balance sims can measure a looked-away run; app.js plays it with a
// beat between steps. Its state lives on the visit (rooms.visit.sweep, and what it did, rooms.visit.away) and in
// rooms.stop, so it's in the save.
import { rails, unlocked, programsOf, dangerous } from './routines.mjs';
import { roomList, distances, pathTo, known, seenOf, isUp, act, go } from './floorplan.mjs';
import { active, emit } from './combat.mjs';

export const SWEEP = {
  lead: 1500, // ms: the next leg shows this long before it walks
  step: 650, // ms between steps
  spoils: 1800, // ms: the spoils card closes itself after this, while it sweeps
  rest: 0.5, // one rest once under this share of your Integrity
  fights: ['process', 'nest'],
  legs: 24, // a sweep walks at most this many legs (a sim's guard)
};
const graph = (s) => s.rooms.graph;
const roomOf = (s, id) => graph(s).rooms[id];
const cleared = (s, id) => !!s.rooms.cleared?.[id];
const seen = (s, id) => !!seenOf(s, id);
// A room it won't walk into: danger still up and not cleared.
export const danger = (s, id) => { const r = roomOf(s, id); return !!r && dangerous(s, r) && !cleared(s, id); };
const fightRoom = (s, id) => { const r = roomOf(s, id); return SWEEP.fights.includes(r?.kind) && !r.mirror && isUp(s, r) && !cleared(s, id); };
const cacheRoom = (s, id) => { const r = roomOf(s, id); return r?.kind === 'cache' && !r.mirror && isUp(s, r) && !cleared(s, id); };
const restRoom = (s, id) => { const r = roomOf(s, id); return r?.kind === 'rest' && isUp(s, r) && !cleared(s, id); };

export const sweepOf = (s) => s.rooms?.visit?.sweep || null;
export const sweepOn = (s) => !!sweepOf(s)?.on;
export const awayOf = (s) => s.rooms?.visit?.away || null;
export const stopOf = (s) => s.rooms?.stop || null;
// Whether a sweep can start here: { ok, why }.
export function canSweep(s) {
  const R = s.rooms;
  if (!R?.at || !s.run) return { ok: false, why: 'Connect to a server first.' };
  if (!unlocked(s) || !programsOf(s).on) return { ok: false, why: 'Your program is off.' };
  if (!rails(s).jackOut) return { ok: false, why: 'Turn on the auto jack-out first (program jackout 30).' };
  if (active(s)) return { ok: false, why: 'Finish the fight first.' };
  return { ok: true, why: '' };
}
// The path over rooms you've seen that never steps into danger (the goal may be danger: then it ends next door).
export const sweepPath = (s, to, from = s.rooms.at) => pathTo(graph(s), from, to, (x) => seen(s, x) && (x === to || !danger(s, x))) || [];
// What it goes for next: { to, why: 'rest' | 'fight' | 'cache' | 'scout', path } or { stop: id | null, why: 'danger' | 'done' }.
export function sweepPick(s) {
  const R = s.rooms, at = R.at, sw = sweepOf(s) || {};
  const d = distances(graph(s), at, (x) => seen(s, x) && !danger(s, x));
  const ids = roomList(s).map((r) => r.id);
  const run = s.run;
  if (!sw.rested && run && run.integrity < (run.max || 1) * SWEEP.rest) {
    const r = ids.find((x) => known(s, x) && restRoom(s, x) && d[x] != null);
    if (r) return { to: r, why: 'rest', path: sweepPath(s, r) };
  }
  const goal = ids.filter((x) => x !== at && seen(s, x) && d[x] != null && (!known(s, x) || fightRoom(s, x) || cacheRoom(s, x))).sort((a, b) => d[a] - d[b]);
  if (goal.length) { const to = goal[0]; return { to, why: !known(s, to) ? 'scout' : cacheRoom(s, to) ? 'cache' : 'fight', path: sweepPath(s, to) }; }
  const all = distances(graph(s), at, (x) => seen(s, x));
  const dz = ids.filter((x) => known(s, x) && danger(s, x) && all[x] != null).sort((a, b) => all[a] - all[b])[0];
  return { stop: dz || null, why: dz ? 'danger' : 'done' };
}
// Every door it stops at: each danger room you know (the map draws a red bar across its door).
export const sweepStops = (s) => roomList(s).map((r) => r.id).filter((x) => seen(s, x) && known(s, x) && danger(s, x));

// Start: the tally starts over (what it did while you looked away), any held stop goes.
export function startSweep(s) {
  const c = canSweep(s);
  if (!c.ok) { emit(s, 'warning', c.why); return false; }
  const V = s.rooms.visit;
  V.sweep = { on: true, rested: false, legs: 0 };
  V.away = { start: s.run.integrity, max: s.run.max || s.run.integrity, fights: [], xp: 0, code: 0, items: 0, stop: null, since: Date.now() };
  s.rooms.stop = null;
  emit(s, 'sweep', '⟳ Sweep: your program clears the rooms you can see.', { sweep: 'start' });
  return true;
}
// It ends: at a door (danger: the held stop), with nothing left (done), at your jack-out line, or because you acted.
export function endSweep(s, why, room = null) {
  const sw = sweepOf(s);
  if (!sw?.on) return false;
  sw.on = false;
  const A = awayOf(s), r0 = room ? roomOf(s, room) : null;
  const sc = s.rooms?.screen?.kind;
  if (A) A.stop = { why, room, path: r0?.path || '', label: r0 ? labelOf(r0) : sc === 'hunter' ? 'the hunter' : sc === 'rival' ? 'a rival' : 'a virus', line: why === 'jackout' ? rails(s).jackOut : null };
  if (why === 'danger' && room) {
    const r = roomOf(s, room), label = labelOf(r);
    s.rooms.stop = { room, why };
    emit(s, 'rail', `Stopped before ${r.path}: ${label} holds it. Walk in when you're ready.`, { rail: 'danger', room, sweep: 'end' });
  } else emit(s, 'sweep', why === 'done' ? '⟳ Sweep: nothing left it would take.' : why === 'you' ? '⟳ Sweep: yours again.' : why === 'screen' ? `⟳ Sweep: ${A?.stop?.label || 'something'} found you.` : '⟳ Sweep: jacked out.', { sweep: 'end', why });
  return true;
}
export const labelOf = (r) => (r?.kind === 'core' ? 'the Resident' : r?.kind === 'boss' ? 'a boss' : r?.kind === 'guard' ? 'a vault guard' : 'an elite');
// You acted on the held stop (walked in, jacked out, or anything else): it goes.
export const clearStop = (s) => { if (s.rooms) s.rooms.stop = null; };
// The next leg, for app.js (which walks it a step at a time) and the sims (sweepLeg): the pick, or the sweep ended.
export function sweepNext(s) {
  if (!sweepOn(s)) return null;
  const sw = sweepOf(s);
  if (s.rooms.screen) { endSweep(s, 'screen'); return null; } // the hunter, a rival or a virus wants your answer
  if (sw.legs >= SWEEP.legs) { endSweep(s, 'done'); return null; }
  const p = sweepPick(s);
  if (p.stop !== undefined) { endSweep(s, p.why, p.stop); return null; }
  if (p.path.length < 2) { endSweep(s, 'done'); return null; }
  sw.legs++;
  return p;
}
// One step of a leg (into the room at path[i]): true while it can go on walking.
export function sweepStep(s, p, i) {
  const id = p.path[i], was = s.rooms.at;
  if (danger(s, id)) { endSweep(s, 'danger', id); return false; } // a ? that turned out to be danger: stop at its door
  go(s, id);
  return !!s.rooms?.at && s.rooms.at === id && s.rooms.at !== was && !s.rooms.screen && !active(s); // a step can jack you out at your line
}
// At the leg's end: the room's verb (a fight engaged, a cache pulled, a rest taken). A fight starts unpaused: the
// program plays it.
export function sweepArrive(s, p) {
  if (!s.rooms?.at) return;
  const here = s.rooms.at, r = roomOf(s, here);
  if (here !== p.to || active(s)) return;
  const sw = sweepOf(s);
  if (SWEEP.fights.includes(r.kind) && fightRoom(s, here)) { if (awayOf(s)) awayOf(s).before = s.run?.integrity ?? 0; act(s, 'engage', null, { pause: false }); }
  else if (r.kind === 'cache' && cacheRoom(s, here)) act(s, 'pull');
  else if (r.kind === 'rest' && restRoom(s, here)) { act(s, 'rest'); sw.rested = true; }
}
// A whole leg at once (the sims: no beats): walk it, then its verb. The fight, if one starts, is the caller's to play.
export function sweepLeg(s) {
  const p = sweepNext(s);
  if (!p) return null;
  for (let i = 1; i < p.path.length; i++) if (!sweepStep(s, p, i)) break;
  if (sweepOn(s)) sweepArrive(s, p);
  return p;
}
// What the program did while you looked away, from each batch (app.js react): fights, XP, what went into your pack.
export function noteAway(s, events) {
  const A = awayOf(s);
  if (!A || !sweepOn(s)) return;
  for (const e of events) {
    if (e.who) continue;
    if ((e.type === 'victory' || e.type === 'crashed') && (e.mode === 'rooms' || e.mode === 'run')) {
      const enc = s.encounter || null, rep = s.reports?.at(-1);
      A.fights.push({ name: e.message.split(' ')[0], won: e.type === 'victory', cycles: rep?.cycles ?? enc?.cycle ?? 0, lost: Math.max(0, (A.before ?? A.start) - (s.run?.integrity ?? 0)) });
    }
    if (e.type === 'xp' && e.amount > 0) A.xp += e.amount;
    if (e.type === 'code') A.code += Object.values(e.gains || {}).reduce((n, x) => n + x, 0);
    if (e.type === 'drop' && e.pack) A.items++;
  }
}
// The recap card's rows (r13-away-recap B · Card, in the Back card's grammar) from a tally (awayOf, or app.js's copy
// of it once a jack out has taken the visit), and your Integrity now; null when it fought nothing.
export function recapRows(A, now) {
  if (!A || !A.fights.length) return null;
  const max = A.max || 1, won = A.fights.filter((f) => f.won), lost = Math.max(0, A.start - now);
  const fmt = (n) => Math.round(n).toLocaleString('en-US'), st = A.stop || {};
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const rows = [
    { kind: 'score', label: 'Fights won', qty: `${won.length}/${A.fights.length}`, text: `${won.length} of ${A.fights.length} fights won`, title: `Fights won\nYour program\n${A.fights.map((f) => `${f.won ? '✓' : '✗'} ${f.name}: ${f.cycles} cycles, −${fmt(f.lost)} Integrity.`).join('\n')}` },
    { kind: 'lost', label: 'Integrity', qty: `−${fmt(lost)}`, from: Math.round((A.start / max) * 100), pct: Math.round((now / max) * 100), text: `Integrity −${fmt(lost)}`, title: `Integrity\nYour program\nFrom ${fmt(A.start)} to ${fmt(now)} of ${fmt(max)} over ${A.fights.length} ${A.fights.length === 1 ? 'fight' : 'fights'}.\n▸ Rest or jack out to get it back.` },
    { kind: 'xp', label: 'XP', qty: `+${fmt(A.xp)}`, text: `XP +${fmt(A.xp)}`, title: 'XP\nYour program\nWhat the fights paid, as yours would.' },
    ...(A.code ? [{ kind: 'code', label: 'Code', qty: `+${A.code}`, pack: true, text: `Code +${A.code}`, title: 'Code\nYour program\nIn your pack until you jack out.' }] : []),
    ...(A.items ? [{ kind: 'item', label: A.items === 1 ? 'Item' : 'Items', qty: `+${A.items}`, pack: true, text: `Items +${A.items}` }] : []),
  ];
  if (st.why === 'danger') rows.push({ kind: 'stop', label: `Stopped · ${st.path}`, sub: `${cap(st.label)} holds it`, qty: '', text: `Stopped before ${st.path}`, title: `Stopped\nStop before danger\nYour program stopped next door to ${st.path}: ${st.label} holds it.\n▸ Walk in when you're ready.` });
  else if (st.why === 'screen') rows.push({ kind: 'stop', label: `Stopped · ${st.label} found you`, qty: '', text: `Stopped: ${st.label} found you`, title: `Stopped\nYour program\n${cap(st.label)} found you, and that's yours to answer.` });
  else if (st.why === 'jackout') rows.push({ kind: 'stop', label: `Jacked out · under ${st.line}%`, qty: '', text: 'Jacked out', title: `Jacked out\nAuto jack-out\nYour Integrity crossed your line, so your program jacked you out with your pack.` });
  else rows.push({ kind: 'found', label: 'Swept', qty: '', text: 'Swept', title: 'Swept\nYour program\nNothing left a sweep would take.' });
  return rows;
}
// The away tally goes once you've seen it.
export const clearAway = (s) => { if (s.rooms?.visit) s.rooms.visit.away = null; };
