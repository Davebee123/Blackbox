// Floor jobs: each floor's fixed chain of contracts (WoW's zone storyline), between the board's random offers. A floor's
// chain opens once you've reached that floor and the LOWLIGHT storyline's initiate jobs are done (the ledger delivered),
// and carries that storyline on: wick's read of the claims ledger, followed down the floors. pathOf is the next of it.
//
//   chains   content/contracts.mjs `floors`: a chain a floor (its title, who sends it, why, its lore line) of 4–6 steps.
//            One step is open at a time; delivering it posts the next as a letter. Never on the board, never timed,
//            never dropped, and never counted toward the contracts you can hold (MAIL.take), like the storyline's jobs.
//   steps    each wraps an existing activity as a contract (mail.mjs runs it): map, rooms, takeover, item, install,
//            sweep, heist (past the Tracker) and bounty (a named process in SPRAWL-00, floor 1 only), plus three of
//            its own, polled here: puzzle (win a puzzle board on the server), lair (beat the floor's lair boss) and
//            boss (a named boss in a Core, with its challenge and fall lines: once built (namedBoss), it holds that
//            server's Core in the Resident's place for good (jobBossAt); until then the floor's lair boss stands in, or
//            SPRAWL-00's RELAY-KING on floor 1, at: 'sprawl').
//   letters  a step's letter: one with no job, from someone else, sent when the step is delivered.
//   targets  fixed by the floor's diagram (floors.mjs), so every save of a network gets the same ones: the landing
//            server, a server along the main road (never a rogue server or the lair) by its place from the entry, the
//            first main-road server with a Tracker from there (a Mirror, an Archive or a Lab), or the lair. A target
//            you haven't located yet is the ? at its slot, or further out: the step says how many links past what
//            you've found, and becomes the plain contract once you locate it.
//   rewards  credits, Halcyon standing (or the sender's rep) and contract XP, all paid by mail.mjs's delivery. The XP is
//            fixed when the step is posted: its kind's baseline and size at your level (mail.mjs BASE, SIZE,
//            contractXp), as the board's. A step marked pick offers one of three items at your level (WoW's quest
//            reward): the last step's are yellows, one rarity over a contract's blue; a middle step's are blues. Never
//            a unique or a set piece.
// State: s.arcs = { [floor]: { step, at, done, doneAt, titles }, offers: [{ floor, step, items }] }. A chain done before
// it gained a step opens again at that step (regrown). The jobs themselves
// are mail jobs (s.mail.jobs) marked chain: <floor>, step: <k>, slot: <the target's slot>.
import { noteFinish } from './finish.mjs';
import { openUp, onEvent, FALLS } from './progression.mjs';
import { emit, warn, hackerLevel, hooks, addItem, classOf, subOf } from './combat.mjs';
import { BOSSES, SUBS, defaultSub, CONFIG, lastFloor } from './data.mjs';
import { seeded, rollItem, itemLabel } from './gear.mjs';
import { graphOf, locAt, hiddenAt, neighbours, floorName, reached, serverSlot, floorOfSlot, exitOpen } from './floors.mjs';
import { lairBoss, NETWORK } from './network.mjs';
import { addrsOf, sweepRooms } from './address.mjs';
import { zoneOf, zoneRooms } from './zone.mjs';
import { letter, arm, disarm, boardOpen, openContracts, title, CREWS, contractXp, initiateDone, initiateOf } from './mail.mjs';
import { FACTIONS } from './factions.mjs';
import { fill } from './content.mjs';
import STORY_TEXT from './content/story.mjs';
import CONTRACT_TEXT from './content/contracts.mjs';
import { markOnce } from './timeline.mjs';

export const ARC = {
  rarity: { last: 'custom', mid: 'tuned' }, // a pick's three: the last step's a rarity over a contract's item (a blue), a middle step's a blue
  stats: ['damage', 'crit', 'signal', 'restore', 'clock', 'payload'], // what the three lean to: yours first, then two others
  trackers: ['mirror', 'archive', 'lab'], // server kinds with a Tracker (floorplan.mjs KINDS): a heist's target
  own: ['puzzle', 'lair', 'boss'], // step kinds this module runs (polled); every other kind is a mail.mjs contract type
};
export const CHAINS = Object.fromEntries((CONTRACT_TEXT.floors || []).map((c) => [c.floor, c]));
export const chainOf = (n) => CHAINS[n] || null;
export const arcsOf = (s) => (s.arcs ||= { offers: [] });
export const arcOffer = (s) => s.arcs?.offers?.[0] || null;
const nowOf = () => hooks.now?.() ?? Date.now();
const mix = (...xs) => xs.reduce((h, x) => (Math.imul(h ^ (x >>> 0), 2654435761) + 0x9e3779b9) >>> 0, 0x5eed) || 1;
const shuffled = (r, xs) => xs.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const locById = (s, id) => (s.locations || []).find((l) => l.id === id) || null;
const from = (c) => (c.faction && c.faction !== 'halcyon' ? FACTIONS[c.faction].name : STORY_TEXT.contacts?.[c.from] || c.from);
const sender = (k) => (FACTIONS[k] && k !== 'halcyon' ? FACTIONS[k].name : STORY_TEXT.contacts?.[k] || k); // an extra letter's: a faction or a contact

// ---------- targets ----------
// The floor's main road, from the entry out (floors.mjs marks it: never a rogue server or the lair).
function road(s, n) {
  const g = graphOf(s, n);
  return Object.values(g.nodes).filter((x) => x.main && serverSlot(x)).sort((a, b) => a.d - b.d || a.place - b.place);
}
// The slot a step points at (null: SPRAWL-00's bounty). Steps of a chain go to different servers where the road allows.
export function slotFor(s, n, step) {
  const g = graphOf(s, n), steps = chainOf(n)?.steps || [], k0 = steps.indexOf(step);
  const used = new Set(steps.slice(0, Math.max(0, k0)).map((x) => slotFor(s, n, x)).filter(Boolean));
  const R = road(s, n), k = Math.max(0, Math.min(R.length - 1, step.k || 0)), free = (xs) => xs.find((x) => !used.has(x.id)) || xs[0];
  if (step.at === 'land') return (neighbours(s, g.entry).map((id) => g.nodes[id]).filter(serverSlot).sort((a, b) => a.place - b.place)[0] || R[0])?.id || null;
  if (step.at === 'road') return free([...R.slice(k), ...R.slice(0, k).reverse()])?.id || null;
  if (step.at === 'track') { const t = (x) => ARC.trackers.includes(x.template); return free([...R.slice(k).filter(t), ...R.slice(0, k).reverse().filter(t)])?.id || slotFor(s, n, { at: 'road', k }); }
  if (step.at === 'lair') return g.lair || R.at(-1)?.id || null;
  return null;
}
// A target not located yet: the located server nearest it on the floor's links, and how many links past it.
function frontier(s, slot) {
  const seen = new Set([slot]), q = [[slot, 0]];
  while (q.length) {
    const [id, d] = q.shift(), l = d ? locAt(s, id) : null;
    if (l) return { loc: l, hops: d };
    for (const x of neighbours(s, id)) if (!seen.has(x)) { seen.add(x); q.push([x, d + 1]); }
  }
  return null;
}
const where = (s, c) => {
  if (c.type === 'boss' && !c.slot) return CONFIG.zone.name;
  if (c.loc) return locById(s, c.loc)?.name || 'a server';
  const f = c.slot && frontier(s, c.slot);
  return f ? `the server ${f.hops > 1 ? `${f.hops} links ` : ''}past ${f.loc.name}` : `a server on ${floorName(c.chain)}`;
};
const bossOf = (s, n) => BOSSES[(n && graphOf(s, n).lairBoss) || lairBoss(s, 'you')]?.name || 'the lair boss';
const KING_ROOM = '/net/relay'; // SPRAWL-00's Core (run.mjs KING_ROOM): RELAY-KING, floor 1's stand-in
const standIn = (s, c) => (c.type === 'boss' && namedBoss(c.named) ? BOSSES[namedBoss(c.named)].name : c.type === 'boss' && !c.slot ? BOSSES.relayking.name : bossOf(s, c.chain)); // who a Boss step's fight is, until its boss is built
// A Boss step's named boss once it is built (BOSSES by name: a floor job's own, never a lair's or a throne's), or null.
export const namedBoss = (name) => (name && Object.keys(BOSSES).find((k) => BOSSES[k].name === name && !BOSSES[k].native && !BOSSES[k].lair && !BOSSES[k].throne && !BOSSES[k].raid)) || null;
const bossStep = (n) => { const ch = chainOf(n), k = ch ? ch.steps.findIndex((x) => x.kind === 'boss') : -1; return k >= 0 ? { k, step: ch.steps[k] } : null; };
// The floor job's boss in a server's Core (netrooms.mjs): the server its chain's Boss step points at, once the chain has
// reached that step, for good (come back for its uniques). Its id, or null (the Resident holds the Core).
export function jobBossAt(s, loc) {
  const n = floorOfSlot(loc?.slot), b = n && bossStep(n), id = b && namedBoss(b.step.boss), st = id && arcsOf(s)[n];
  if (!st || (!st.done && (st.step ?? -1) < b.k)) return null;
  return slotFor(s, n, b.step) === loc.slot ? id : null;
}

// ---------- posting a step ----------
function pay(s, n, step) {
  const c = chainOf(n), k = c.steps.indexOf(step), r = step.reward || {}, L = hackerLevel(s), mine = !c.faction || c.faction === 'halcyon';
  const [base, per] = r.credits || [40, 6];
  return { credits: Math.round(base + per * L), standing: mine ? r.rep || 0 : 0, ...(mine ? {} : { rep: r.rep || 0 }), ...(r.pick ? { pick: k >= c.steps.length - 1 ? ARC.rarity.last : ARC.rarity.mid } : {}) }; // pick: the three's rarity
}
function post(s, n, k, at) {
  const c = chainOf(n), step = c.steps[k];
  const job = { type: step.kind, chain: n, step: k, slot: slotFor(s, n, step) };
  if (step.kind === 'bounty') {
    // A SPRAWL-00 room picked from the chain, not the save's dice: a floor job never moves the board's timing.
    const z = zoneOf(s), rooms = zoneRooms().filter((r) => r !== '/net/relay' && !z.spawns[r]?.bounty && !(s.encounter?.zone && s.encounter.room === r));
    Object.assign(job, { name: step.name, family: step.family || 'ransomware', plus: step.plus ?? 1, room: step.room || rooms[mix(n, k, z.seed || 1) % Math.max(1, rooms.length)], ...(step.grade ? { grade: step.grade } : {}) });
  }
  if (step.kind === 'rooms') job.count = step.count || 4;
  if (step.kind === 'item' || step.kind === 'heist') Object.assign(job, { file: step.file, label: step.label, text: [step.line, step.kind === 'heist' ? 'past the Tracker: bank it from a visit it never reached you.' : 'pull it and bank it, then deliver it from Mail.'].filter(Boolean) });
  if (step.kind === 'install') Object.assign(job, { file: step.file, label: step.label, carry: 'stash' });
  if (step.kind === 'boss') Object.assign(job, { named: step.boss, challenge: step.challenge, fall: step.fall });
  const loc = job.slot && locAt(s, job.slot);
  if (loc) job.loc = loc.id;
  else if (job.slot && hiddenAt(s, job.slot)) job.hidden = hiddenAt(s, job.slot).id;
  const vars = varsOf(s, { ...job, chain: n });
  const msg = { from: from(c), subject: fill(step.subject, vars), body: (step.body || []).map((p) => fill(p, vars)) };
  const l = letter(s, msg, at);
  const j = { id: l.id, ...msg, got: 0, at, faction: c.faction || 'halcyon', ...job, reward: pay(s, n, step) };
  j.xpFixed = true; j.reward.xp = contractXp(hackerLevel(s), j); // its XP, fixed now: its kind and size at your level, like the board's
  l.job = j.id;
  s.mail.jobs.push(j);
  if (j.type === 'bounty') arm(s, j);
  setup(s, j);
  const A = arcsOf(s);
  A[n] = { ...(A[n] || {}), step: k, at: A[n]?.at ?? at, titles: A[n]?.titles || [] };
  return l;
}
function varsOf(s, j) {
  const loc = j.loc && locById(s, j.loc), label = j.label || '';
  return { handle: s.profile?.handle || 'rookie', server: where(s, j), floor: floorName(j.chain), owner: loc?.owner || 'a crew', crew: CREWS[loc?.family] || 'its crew',
    file: j.file, label, Label: label ? label[0].toUpperCase() + label.slice(1) : '', name: j.name, count: j.count, boss: standIn(s, j) };
}
// A step's target located: the plain contract from here (its install room, its file planted, a map already done).
function setup(s, c) {
  // A save's Boss step posted while its boss stood in at SPRAWL-00 (PAGE NINE before it was built): its server once you're at its level.
  if (c.type === 'boss' && !c.slot && namedBoss(c.named)) { const st = chainOf(c.chain)?.steps[c.step]; if (st && st.at !== 'sprawl' && hackerLevel(s) >= (st.lv || 0)) { c.slot = slotFor(s, c.chain, st); c.ok = false; } }
  // A Boss step posted before its boss was built pointed at the lair: its built boss is in its own server's Core.
  // Keyed on the slot, so it runs once.
  if (c.type === 'boss' && c.slot && namedBoss(c.named)) { const at = slotFor(s, c.chain, chainOf(c.chain)?.steps[c.step]); if (at && at !== c.slot) { c.slot = at; delete c.loc; delete c.hidden; c.ok = false; } }
  if (c.ok) return;
  if (c.type === 'bounty' || (c.type === 'boss' && !c.slot)) { c.ok = true; return; }
  const loc = c.loc ? locById(s, c.loc) : c.slot ? locAt(s, c.slot) : null;
  if (!loc) { const h = c.slot && hiddenAt(s, c.slot); if (h) c.hidden = h.id; return; }
  c.loc = loc.id; delete c.hidden;
  const R = loc.floorplan || (() => { try { return hooks.roomsFor?.(s, loc); } catch { return null; } })();
  if (c.type === 'heist' && R?.graph && R.graph.hunter !== 'track') c.type = 'item'; // no Tracker after all: a plain recovery
  if (c.type === 'install') {
    const g = R?.graph;
    if (!g) return; // its rooms come with the first connect
    const ok = sweepRooms(g).filter((id) => id !== g.entry && !['stash', 'core'].includes(g.rooms[id].kind) && !g.rooms[id].extra);
    const room = ok[mix(c.chain, c.step, loc.seed || 1) % Math.max(1, ok.length)] || g.entry;
    Object.assign(c, { room, addr: addrsOf(g)[room] });
  }
  if (c.type === 'rooms') {
    const left = R?.graph ? Object.values(R.graph.rooms).filter((x) => !R.cleared?.[x.id] && !x.nook && !x.optional).length : c.count;
    c.count = Math.max(1, Math.min(c.count, left));
    if (!left) c.got = c.count;
  }
  if (c.type === 'map' && R?.mapped) c.got = 1;
  c.ok = true;
  arm(s, c);
}

// ---------- the path ----------
// The critical path (the map's Path, view.mjs pathTracker): the one thing the story wants next, with the steps done
// before it. The initiate storyline's open job; then the first floor whose chain isn't done: its open step, the step
// waiting for your level, or, once the chain above is done and its floor isn't reached, the way down (an open exit to
// locate, if you've found one). Null between letters, and once the last chain is done.
export function pathOf(s) {
  const ini = initiateOf(s);
  if (ini.job) return { floor: 1, title: 'Initiate', done: ini.titles, job: ini.job };
  if (!ini.done) return null;
  for (let n = 1; n <= lastFloor(); n++) {
    const ch = chainOf(n), st = s.arcs?.[n];
    if (!ch || st?.done) continue;
    if (n > reached(s)) return { floor: n, title: floorName(n), done: [], down: true, exit: graphOf(s, n - 1).exits.find((x) => exitOpen(s, x)) || null };
    const done = (st?.titles || []).filter(Boolean), job = openContracts(s).find((c) => c.chain === n);
    if (job) return { floor: n, title: ch.title, done, job };
    if (st?.wait != null) return { floor: n, title: ch.title, done, lv: ch.steps[st.wait]?.lv || 0 };
    return null;
  }
  return null;
}

// ---------- the clock ----------
// mail.mjs tickMail: open the chains of the floors you've reached, settle targets you've located, and check the steps
// this module runs.
export function arcTick(s, at = nowOf()) {
  if (!s.mail?.jobs || !s.mail.list || !boardOpen(s)) return; // a mail state with no letters (a test's) has nowhere to post
  const A = arcsOf(s);
  // A chain whose step is in your mail is under way, whatever s.arcs says (a save from when a death rolled s.arcs back
  // to the connect); a step posted twice drops the copy.
  const held = {};
  for (const c of openContracts(s).filter((x) => x.chain)) {
    const k = `${c.chain}:${c.step}`;
    if (!held[k]) { held[k] = c; continue; }
    disarm(s, c); s.mail.jobs.splice(s.mail.jobs.indexOf(c), 1); if (c.type === 'bounty') arm(s, held[k]); // the same room: the one kept stays there
  }
  for (let n = 1; n <= reached(s); n++) {
    regrown(s, n, at);
    const st = A[n], k = st?.wait;
    if (k != null && hackerLevel(s) >= (chainOf(n)?.steps[k]?.lv || 0) && !openContracts(s).some((x) => x.chain === n)) {
      delete st.wait;
      const l = post(s, n, k, at);
      emit(s, 'mail', `New mail from ${l.from}: ${l.subject}.`, { letter: l.id, from: l.from, subject: l.subject, chain: n });
    }
    if (!chainOf(n) || A[n]) continue;
    const c = Object.values(held).find((x) => x.chain === n);
    if (c) { A[n] = { step: c.step, at: c.at, titles: [] }; continue; }
    if (!initiateDone(s)) continue; // wick's page nine follows the ledger he read: no chain opens before it's delivered
    const l = post(s, n, 0, at);
    emit(s, 'mail', `New mail from ${l.from}: ${l.subject}.`, { letter: l.id, from: l.from, subject: l.subject, chain: n });
  }
  for (const c of openContracts(s).filter((x) => x.chain)) {
    setup(s, c);
    if (c.got || !c.ok || !ARC.own.includes(c.type)) continue;
    if (c.type === 'puzzle' ? puzzleWon(s, c) : c.type === 'boss' && !c.slot ? kingDown(s, c) : c.type === 'boss' && namedBoss(c.named) ? jobDown(s, c) : lairDown(s, c)) {
      c.got = 1;
      if (c.fall) emit(s, 'arc-fall', c.fall, { contract: c.id, chain: c.chain });
      if (c.type === 'boss') for (const sc of FALLS[c.chain] || []) onEvent(s, sc); // its transmission (scenes.mjs)
      emit(s, 'contract-ready', `Contract ready: ${title(s, c)}. Deliver it from Mail.`, { contract: c.id });
    }
  }
}
// A chain finished before it gained a step (floor 1's Boss step): open again at the first step it never had. Keyed on
// its titles, one a delivered step, so it runs once.
function regrown(s, n, at) {
  const st = arcsOf(s)[n], c = chainOf(n), k = st?.titles?.length || 0;
  if (!st?.done || !c || !k || k >= c.steps.length || openContracts(s).some((x) => x.chain === n)) return;
  delete st.done; delete st.doneAt;
  const l = post(s, n, k, at);
  emit(s, 'mail', `New mail from ${l.from}: ${l.subject}.`, { letter: l.id, from: l.from, subject: l.subject, chain: n });
}
// A puzzle board on its server won since the step was posted (floorplan.mjs finishPuzzle: puzzles[room] { at, won }).
function puzzleWon(s, c) {
  const loc = locById(s, c.loc), R = s.run?.loc === c.loc && s.rooms?.puzzles ? s.rooms : loc?.floorplan;
  return Object.values(R?.puzzles || {}).some((p) => p?.won && (p.at || 0) >= c.at);
}
// The lair's boss beaten since (rogue.mjs rogueKill: its Core's spawn down, back NETWORK.lairMs after it fell).
function lairDown(s, c) {
  const sp = locById(s, c.loc)?.spawns?.['/core'];
  return !!sp && !sp.alive && sp.respawnAt != null && sp.respawnAt - NETWORK.lairMs >= c.at;
}
// A floor job's built boss beaten in its Core since (netrooms.mjs won: loc.jobFell).
const jobDown = (s, c) => (locById(s, c.loc)?.jobFell || 0) >= c.at;
// SPRAWL-00's RELAY-KING beaten since (back CONFIG.zone.bossRespawnMs after it fell).
function kingDown(s, c) {
  const sp = zoneOf(s).spawns?.[KING_ROOM];
  return !!sp && !sp.alive && sp.respawnAt != null && sp.respawnAt - CONFIG.zone.bossRespawnMs >= c.at;
}
// A Boss step's challenge line, for the Core it points at (netrooms.mjs fightNote): loc a server, or SPRAWL-00 (zone).
export function arcChallenge(s, loc, room) {
  const c = openContracts(s).find((x) => x.chain && x.type === 'boss' && !x.got && x.challenge && (x.slot ? x.loc === loc?.id && room.path0 === '/core' : loc?.zone && room.path0 === KING_ROOM));
  return c?.challenge || '';
}

// ---------- what mail.mjs asks of a chain's job ----------
// Its title, while its target isn't located or for a kind of its own (null: mail.mjs's own).
export function arcTitle(s, c) {
  if (ARC.own.includes(c.type)) return c.type === 'puzzle' ? `Win a puzzle board on ${where(s, c)}` : `Beat ${standIn(s, c)} on ${where(s, c)}`;
  if (c.ok || c.type === 'bounty') return null;
  const w = where(s, c);
  return { map: `Map ${w}`, rooms: `Clear ${c.count} rooms on ${w}`, takeover: `Take over ${w}`, install: `Install ${c.label} on ${w}`, sweep: `Map ${w} without resting`, item: `Recover ${c.file}`, heist: `Recover ${c.file} past the Tracker` }[c.type] || null;
}
export function arcProgress(s, c) {
  if (!c.ok && c.type !== 'bounty') {
    const h = c.slot && hiddenAt(s, c.slot), f = c.slot && frontier(s, c.slot);
    if (h) return { text: `Locate it: the ? past ${f?.loc.name || 'a server you know'}, traced ${h.lead}%`, part: 0.1 * (h.lead / 100) };
    if (c.loc && c.type === 'install') return { text: `Connect to ${where(s, c)} for its room`, part: 0.05 };
    return { text: f ? `${f.hops} links past ${f.loc.name}: trace your way there` : `Somewhere on ${floorName(c.chain)}`, part: 0 };
  }
  if (c.type === 'puzzle') return c.got ? { text: 'Board won', part: 1 } : { text: `Any puzzle room on ${where(s, c)}`, part: 0.3 };
  if (c.type === 'lair' || c.type === 'boss') return c.got ? { text: `${standIn(s, c)} beaten`, part: 1 } : { text: `In the Core of ${where(s, c)}`, part: 0.3 };
  return null;
}
export const arcReady = (s, c) => ARC.own.includes(c.type) && !!c.got;

// The page whose foot reads *process table at 81%* (Carrier, content/contracts.mjs): delivering it opens INIT's table.
export const TABLE_PAGE = 'sched.0412';
// Delivered (mail.mjs mailCommand): the step's title kept for the chain's page, its pick of three, and the next step.
export function arcDelivered(s, c, at = nowOf()) {
  const A = arcsOf(s), n = c.chain, ch = chainOf(n), st = (A[n] ||= { step: c.step, at, titles: [] });
  (st.titles ||= [])[c.step] = title(s, c);
  markOnce(s, 'step', `${n}.${c.step}`); // the report's timeline (timeline.mjs)
  const step = ch?.steps[c.step];
  if (step?.file === TABLE_PAGE) openUp(s, 'table'); // Carrier's schedule page read: INIT's table (progression.mjs)
  const last = !ch || c.step >= ch.steps.length - 1;
  if (step?.reward?.pick) {
    A.offers.push({ floor: n, step: c.step, last, items: pickOf(s, n, c.step, last) });
    emit(s, 'arc-offer', `${ch.title}: pick your reward.`, { chain: n });
  }
  if (step?.letter) {
    const l = letter(s, { from: sender(step.letter.from), subject: step.letter.subject, body: step.letter.body.map((p) => fill(p, varsOf(s, c))) }, at);
    emit(s, 'mail', `New mail from ${l.from}: ${l.subject}.`, { letter: l.id, from: l.from, subject: l.subject, chain: n });
  }
  if (last) {
    st.done = true; st.doneAt = at;
    emit(s, 'arc-done', `${ch?.title || 'Floor job'}, done. ${ch?.lore || ''}`.trim(), { chain: n });
    noteFinish(s, 'chain', ch?.title || 'Floor job'); // the finish card (finish.mjs)
    return null;
  }
  if (ch.steps[c.step + 1]?.lv > hackerLevel(s)) { st.wait = c.step + 1; return null; } // a step that waits for your level (lv): arcTick posts it then
  const l = post(s, n, c.step + 1, at);
  emit(s, 'mail', `New mail from ${l.from}: ${l.subject}.`, { letter: l.id, from: l.from, subject: l.subject, chain: n });
  return l;
}

// ---------- the reward: one of three ----------
// At your level, each a different slot; the first leans to your class and the stat your subclass chases. Yellows on a
// chain's last step, blues on a middle one: rolled as rarities, so never a unique or a set piece.
export function pickOf(s, n, k, last) {
  const r = seeded(mix(s.floors?.seed || 1, n, k, 77)), L = hackerLevel(s), cls = classOf(s);
  const sub = subOf(s) || defaultSub(cls), mine = SUBS[sub]?.chase?.[0] || 'damage';
  const stats = [mine, ...shuffled(r, ARC.stats.filter((x) => x !== mine)).slice(0, 2)];
  const slots = shuffled(r, ['exploit', 'proxy', 'shell', 'script', ...(L >= 15 ? ['implant'] : [])]).slice(0, 3);
  return stats.map((stat, i) => {
    const it = rollItem(r, { level: L, rarity: last ? ARC.rarity.last : ARC.rarity.mid, stat, slot: slots[i], ...(i === 0 ? { cls } : {}) });
    it.name = it.name.replace(/\b(\w+) \1\b/g, '$1');
    return it;
  });
}
// mail take <n>: the item you picked from the reward waiting first, into your stash.
export function arcTake(s, n) {
  const A = arcsOf(s), o = A.offers[0];
  if (!o) return warn(s, 'No reward waiting.');
  const it = o.items[Number(n) - 1];
  if (!it) return warn(s, `Pick 1 to ${o.items.length}.`);
  const ch = chainOf(o.floor), got = addItem(s, it, `${ch?.title || 'Floor job'}: `);
  A.offers.shift();
  const st = A[o.floor];
  if (st && got) (st.took ||= [])[o.step] = itemLabel(got);
  emit(s, 'arc-reward', `${ch?.title || 'Floor job'}: reward taken.`, { chain: o.floor, item: got?.id || null, name: got ? itemLabel(got) : '' });
  return got;
}
