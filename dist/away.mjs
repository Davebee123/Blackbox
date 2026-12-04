// While you look away (round 13): what your program did on this visit, and where a walk stopped. You walk the rooms
// yourself; the program plays the fights you leave to it.
//   The Door (r13-away-stop B): a walk that stops before danger (routines.mjs walkStop) holds the stop (rooms.stop): the
//   room ringed red, a bar across its door, a card at the door with Walk in and Jack out, until you act.
//   The Card (r13-away-recap B): the visit's tally (rooms.visit.away: fights the program played, Integrity, XP, the
//   pack) since you last typed an order. When the auto jack-out takes you out, it leads the jack-out's card.
import { programsOf } from './routines.mjs';

export const labelOf = (r) => (r?.kind === 'core' ? 'the Resident' : r?.kind === 'boss' ? 'a boss' : r?.kind === 'guard' ? 'a vault guard' : 'an elite');
export const stopOf = (s) => s.rooms?.stop || null;
export const holdStop = (s, room) => { if (s.rooms) s.rooms.stop = { room, why: 'danger' }; };
// You acted (a step, a verb on the map): the held stop goes.
export const clearStop = (s) => { if (s.rooms) s.rooms.stop = null; };

export const awayOf = (s) => s.rooms?.visit?.away || null;
const fresh = (s) => ({ start: s.run?.integrity ?? 0, max: s.run?.max || s.run?.integrity || 1, before: s.run?.integrity ?? 0, fights: [], xp: 0, code: 0, items: 0 });
// Each batch (app.js react): an order you typed starts the tally over; a fight the program played counts, with what
// it paid and what went into your pack.
export function noteAway(s, events) {
  const V = s.rooms?.visit;
  if (!V || !s.run) return;
  if (events.some((e) => e.type === 'resolved' && !e.who && !e.auto)) { V.away = fresh(s); return; }
  const A = (V.away ||= fresh(s));
  A.now = s.run.integrity; // the card reads this once the jack out has taken the run (app.js awayRows)
  for (const e of events) {
    if (e.who) continue;
    if (e.type === 'engage') { A.before = s.run.integrity; A.on = programsOf(s).away ? { name: s.encounter?.virus?.name || String(e.message || '').replace(/^You engage /, '').split(/[ .]/)[0] } : null; }
    if (e.type === 'victory' || e.type === 'crashed' || e.type === 'escaped') A.on = null; // finished: only a fight the jack-out takes you from stays on
    if ((e.type === 'victory' || e.type === 'crashed') && (e.mode === 'rooms' || e.mode === 'run') && programsOf(s).away) {
      const rep = s.reports?.at(-1);
      A.fights.push({ name: String(e.message).split(' ')[0], won: e.type === 'victory', cycles: rep?.cycles ?? 0, lost: Math.max(0, A.before - (s.run?.integrity ?? 0)) });
    }
    if (!programsOf(s).away) continue;
    if (e.type === 'xp' && e.amount > 0) A.xp += e.amount;
    if (e.type === 'code') A.code += Object.values(e.gains || {}).reduce((n, x) => n + x, 0);
    if (e.type === 'drop' && e.pack) A.items++;
  }
}
// The card's rows (in the Back card's grammar) from a tally and your Integrity now; null when the program fought
// nothing while you were away. line: the auto jack-out's line, its red last row; the fight it took you from counts,
// marked left (as the visit's card counts it).
export function recapRows(A, now, line = null) {
  const fights = [...(A?.fights || []), ...(line && A?.on ? [{ ...A.on, left: true }] : [])];
  if (!fights.length) return null;
  const max = A.max || 1, won = fights.filter((f) => f.won), lost = Math.max(0, A.start - now);
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const said = (f) => (f.left ? `↩ ${f.name}: left at the jack-out.` : `${f.won ? '✓' : '✗'} ${f.name}: ${f.cycles} cycles, −${fmt(f.lost)} Integrity.`);
  return [
    { kind: 'score', label: 'Fights won', qty: `${won.length}/${fights.length}`, text: `${won.length} of ${fights.length} fights won`, title: `Fights won\nYour program\n${fights.map(said).join('\n')}` },
    ...fights.filter((f) => f.left).map((f) => ({ kind: 'left', sico: 'score', label: f.name, qty: 'left', text: `${f.name} left`, title: `${f.name}\nLeft fighting\nThe auto jack-out took you out of this fight.` })),
    { kind: 'lost', label: 'Integrity', qty: `−${fmt(lost)}`, from: Math.round((A.start / max) * 100), pct: Math.round((now / max) * 100), text: `Integrity −${fmt(lost)}`, title: `Integrity\nYour program\nFrom ${fmt(A.start)} to ${fmt(now)} of ${fmt(max)} over ${fights.length} ${fights.length === 1 ? 'fight' : 'fights'}.` },
    { kind: 'xp', label: 'XP', qty: `+${fmt(A.xp)}`, text: `XP +${fmt(A.xp)}`, title: 'XP\nYour program\nWhat the fights paid, as yours would.' },
    ...(A.code ? [{ kind: 'code', label: 'Code', qty: `+${A.code}`, pack: true, text: `Code +${A.code}`, title: 'Code\nYour program\nBanked with your pack.' }] : []),
    ...(A.items ? [{ kind: 'item', label: A.items === 1 ? 'Item' : 'Items', qty: `+${A.items}`, pack: true, text: `Items +${A.items}` }] : []),
    ...(line ? [{ kind: 'stop', label: `Jacked out · under ${line}%`, qty: '', text: 'Jacked out', title: `Jacked out\nAuto jack-out\nYour Integrity crossed your line, so your program jacked you out with your pack.` }] : []),
  ];
}
