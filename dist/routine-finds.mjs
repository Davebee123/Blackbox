// Routines you find (round 25's *Under yours*; docs/routines.md 35, GAME_RULES.md *Routines*): a runner's own routine
// for a virus, a file in a vault on the floor it names, the way a journal entry is (journals.mjs). Its find is a
// document card; then it sits under your routine on the Program page, each line yours to take across.
//
//   FOUND                      the table (moth's cryptjack.rt so far), FOUND_BY by id
//   routineFor(s, loc)         the routine a traced server's vault holds now, or null: the first unfound of its floor
//   findRoutine(s, id, where)  records it (s.foundRt[id] = { at, where }) and queues its card (s.foundCard)
//   shownFor(s, body)          the found routines the Program page shows under yours for a virus (× folds one away)
//
// s.foundRt = { [id]: { at, where, shut } }, made on first use. s.foundCard: the routine whose card is up, or null.
import { emit } from './combat.mjs';

export const FOUND = [
  {
    id: 'moth-cryptjack', file: 'cryptjack.rt', author: 'moth', role: 'Runner · LOWLIGHT', date: 'C+28', floor: 7, body: 'ransomware',
    lines: [
      '# ~/bin/cryptjack.rt · rev 4',
      '# wick read this over my shoulder. the seal line is his.',
      'Shaped Charge the Encryptor when it would seal while armored',
      'Spike the Mutex when it is on the board',
      'Overload the Encryptor when it has no armor left',
      'Exploit the Cipher Block when it is about to warn',
      '# rest is my moves. tested on the lv 15s in the sink.',
    ],
  },
];
export const FOUND_BY = Object.fromEntries(FOUND.map((f) => [f.id, f]));

export const foundRt = (s) => s.foundRt || {};
export function routineFor(s, loc) {
  if (!loc || s.who) return null;
  const floor = loc.depth || 1, got = foundRt(s);
  return FOUND.find((f) => f.floor === floor && !got[f.id]) || null;
}
export function findRoutine(s, id, where = '', t = Date.now()) {
  const f = FOUND_BY[id];
  if (!f || s.who) return false;
  const got = (s.foundRt ||= {});
  if (got[id]) return false;
  got[id] = { at: t, where };
  s.foundCard = id;
  emit(s, 'found-routine', `Found: ${f.author}'s ${f.file}.`, { found: id });
  return true;
}
export const shownFor = (s, body) => FOUND.filter((f) => f.body === body && foundRt(s)[f.id] && !foundRt(s)[f.id].shut);
export const shutFor = (s, body) => FOUND.filter((f) => f.body === body && foundRt(s)[f.id]?.shut);
export function shut(s, id, on = true) { const x = foundRt(s)[id]; if (!x) return false; if (on) x.shut = true; else delete x.shut; return true; }
