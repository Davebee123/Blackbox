// Simulated crew: bot crewmates in your run fights, to try co-op before there's a server.
// `crew sim breaker bastion` (up to 3), `crew` to list, `crew off`. Each crewmate is a full player
// state of its own (its class at its own level, fixed when it joins, a Stock protocol in every slot unless its entry gives a rarity (a runner Tuned, with talents), its own Integrity), fighting
// the same virus object as you on the same cycle, played by the balance planner (planner.mjs).
//
// Rules being tried out:
// - Everyone acts first each cycle (you, then the crew), then the virus.
// - A damage attack lands on everyone in the fight, each taking it in full (as if they fought it
//   alone). Encryption, scrambles and fragments stay on you.
// - Enemies get CREW.hpPer more Integrity per extra player (CREW.dmgPer more damage, if set).
// - A crewmate at 0 Integrity is down for the rest of the fight. You going down still ends it.
// - Only run fights (SPRAWL-00, rogue servers, guards); home intrusions stay solo.
// - A crewmate's Integrity carries from fight to fight through a run, like yours (s.run.crew[name].signal).
//   One that went down reboots at CREW.reboot of its Integrity for the next fight. A new run starts them full.
// - The sim crew is there from CREW.from: early levels are solo.
// Crewmates live beside the save (not in it): s.crewSim holds who's in the crew.
import { hooks, fresh, command, playerPhase, active, addItem, maxSignal, hackerLevel, classOf, emit, warn, livingParts, alive, part, classEach, presetKeys } from './combat.mjs';
import { rollItem, seeded, protocolSlots, SLOT_KINDS, chaseStat } from './gear.mjs';
import { ARCHETYPES, SKILLS, SUBS, SUBCLASS, LOADOUT, defaultSub } from './data.mjs';
import { botTiers } from './talents.mjs';
import { planner } from './planner.mjs';
import { raidDef, crewHp } from './raid.mjs';
import { playerFrom } from './coop-char.mjs';
import { runnerOf, levelOf as runnerLevel, sigOf as runnerSig, setSig as setRunnerSig, helped as runnerHelped, cantHire, feeOf, feePaid, cutOf, runnersOf, know } from './runners.mjs';

export const CREW = {
  max: 3, // crewmates besides you
  hpPer: 0.3, // enemy Integrity: +30% per extra player: a party makes normal fights easier (MMO-style), long enough for their mechanics to show. At +50% a runner a level or two under you, in worse gear, added less than the virus grew, and every hit still lands on you in full: a fight with them was harder than alone
  bossPer: 0.8, // a boss grows more with the party than an ordinary fight (a crew of four made RELAY-KING trivial at +50%)
  elitePer: 0.05, // elites are built for a crew of four: they barely grow with it (0.15 made a full crew lose 8 in 20 at level 18)
  dmgPer: 0, // enemy damage per extra player (0: each player takes each hit at its solo size)
  from: 5, // class level for crew sim
  reboot: 0.25, // a crewmate that went down comes back at this much Integrity for the next fight
  names: ['nyx', 'kilo', 'vanta', 'sable', 'wisp', 'quill'],
};

// The crewmates' states, rebuilt from s.crewSim when needed. Kept off the save (not enumerable).
// Co-op (coop.mjs, docs/coop.md): a real player seated by the host (s._coop.seats, off the save too) is a crewmate
// built from the character their game sent, and a co-op guest's view of the host's fight carries the other players
// ready-made (s._coopMates).
const seatsOf = (s) => (s._coop?.seats || []).map((x) => ({ name: x.name, cls: x.char.cls, level: x.char.level, char: x.char, rev: x.rev, seat: x }));
export function matesOf(s) {
  if (s._coopMates) return s._coopMates;
  // A crewmate's level is its own, fixed when it joined (an old save's crew keeps the level it has now).
  // A hired runner (runners.mjs) levels with you: their level around yours.
  for (const x of s.crewSim || []) { const r = x.runner && runnerOf(s, x.name); if (r) x.level = runnerLevel(s, r); else x.level ??= hackerLevel(s); }
  if (s.guests?.length && !(s.encounter && active(s))) s.guests = []; // a guest is in a fight or gone: one left over (a fight you left mid-way) never stays in your crew
  const want = [...(s.crewSim || []), ...seatsOf(s), ...(s.guests || [])]; // guests: consortium members who joined a fight on the consortium's ground
  let m = s._mates;
  const key = want.map((x) => `${x.cls}:${x.sub || ''}:${x.name}:${x.level ?? hackerLevel(s)}:${x.rarity || ''}:${x.rev ?? ''}:${x.preset || ''}`).join(',');
  if (!m || m.key !== key) {
    m = want.map((x, i) => makeMate(s, x, i));
    m.key = key;
    Object.defineProperty(s, '_mates', { value: m, enumerable: false, writable: true, configurable: true });
  }
  return m;
}
const inFight = (s) => matesOf(s).filter((m) => m.encounter && active(m));
// A crewmate's Integrity between fights: what it carried out of the last one on this run, else full.
// A hired runner comes in with what they carried out of their last fight with you, refilled on logged-on time; a runner
// you're helping, at the Integrity they have in that room.
export const mateSignal = (s, m) => {
  const c = m.seat || (!m.guest && s.run?.crew?.[m.who]);
  if (m.helpSig) return Math.max(1, Math.round(maxSignal(m) * m.helpSig));
  if (m.runner && c?.signal == null) return Math.max(1, Math.round(maxSignal(m) * runnerSig(s, m.who)));
  return c && c.signal != null ? (c.signal > 0 ? Math.min(c.signal, maxSignal(m)) : Math.max(1, Math.round(maxSignal(m) * CREW.reboot))) : maxSignal(m);
};
export const mateUp = (m) => m.encounter && active(m) && m.run.integrity > 0;

// A co-op seat's crewmate: the player's own character (coop-char.mjs), played by their commands (a human), or by the
// planner once they drop (seat.bot).
const human = (m) => !!m.seat && !m.seat.bot;
function seatMate(host, { name, char, seat }, i) {
  const m = playerFrom(char);
  m.who = name;
  Object.defineProperty(m, 'host', { value: host, enumerable: false, configurable: true });
  Object.defineProperty(m, 'seat', { value: seat, enumerable: false, configurable: true });
  m.rng = ((host.rng || 1) * 31 + i * 7919) >>> 0;
  m.logs = host.logs;
  Object.defineProperty(m, 'serial', { get: () => host.serial, set: (v) => { host.serial = v; }, enumerable: false, configurable: true });
  m.run = { loc: 'crew', cwd: '/', integrity: maxSignal(m), max: maxSignal(m), pack: [], visited: [] };
  return m;
}
function makeMate(host, { cls, sub, name, guest, level: own, rarity: given, char, seat, runner, helper, helpSig, preset, trade }, i) {
  if (char) return seatMate(host, { name, char, seat }, i);
  const m = fresh();
  if (guest) m.guest = true;
  if (runner) m.runner = true; // a hired runner (runners.mjs)
  if (helper) { m.helper = true; m.helpSig = helpSig; } // a runner you walked in on and helped: takes no XP
  if (trade) m.trade = true; // a runner on their trade's server (sites.mjs): standing comes with the trade, not each room
  m.who = name;
  Object.defineProperty(m, 'host', { value: host, enumerable: false, configurable: true });
  m.loadout.archetype = cls;
  const level = own ?? hackerLevel(host);
  const pick = sub || (level >= SUBCLASS.from ? defaultSub(cls) : null); // a bot picks its subclass at 10: the one named, else its class's default
  if (pick) m.loadout.sub = { [cls]: pick };
  m.hackers = { [cls]: { level, xp: 0 } };
  // A runner (hired, helped or on their trade) is a whole character at their level: Tuned gear carrying their stats,
  // a talent in every open tier and the capstone, like the balance sims' build (bench.mjs). In Stock and no talents
  // they added less than the +50% the virus grows for them, and a fight with one ran longer than alone.
  const whole = runner || helper || trade, rarity = given || (whole ? 'tuned' : 'stock');
  if (whole && pick) {
    m.loadout.tiers = { [pick]: botTiers(level, null, pick) };
    if (level >= LOADOUT.capstoneAt[0]) m.loadout.caps = { [pick]: 0 };
  }
  m.rng = ((host.rng || 1) * 31 + i * 7919) >>> 0;
  // Its gear: a protocol of its rarity (Stock unless the crew entry says) in every slot, each carrying a
  // stat its subclass chases (SUBS[sub].chase) when the rarity has affixes.
  const chase = SUBS[pick]?.chase;
  for (let k = 0; k < protocolSlots(level); k++) {
    const it = addItem(m, rollItem(seeded(level * 100 + k + i * 17), { level, rarity, group: SLOT_KINDS[k], stat: chaseStat(chase, k, rarity) }));
    command(m, 'load ' + it.id);
  }
  // A hired runner's bar: the preset you picked (their subclass's shipped one), at their level.
  if (preset && pick && preset !== 'rotation') { const keys = presetKeys(m, cls, preset); if (keys?.length) { m.loadout.equipped[pick] = keys; (m.loadout.follow ||= {})[pick] = preset; } }
  // One log and one event counter for the whole fight, so the log reads in order.
  m.logs = host.logs;
  Object.defineProperty(m, 'serial', { get: () => host.serial, set: (v) => { host.serial = v; }, enumerable: false, configurable: true });
  m.run = { loc: 'crew', cwd: '/', integrity: maxSignal(m), max: maxSignal(m), pack: [], visited: [] };
  return m;
}

// Next cycle's command for a crewmate: what the planner would do (it shows in their row). A human's is their own.
function decide(m) {
  if (human(m) || !mateUp(m) || !livingParts(m).length) return;
  const text = planner(m) || 'hold';
  m.encounter.plan = [];
  command(m, text);
}

// Where a crewmate is on this run (run.mjs keeps s.run.crew); with no positions, they're with you.
export const crewAt = (s, name) => s.run?.crew?.[name]?.cwd ?? s.run?.cwd ?? null;
hooks.crewEngage = (s) => {
  const e = s.encounter;
  if (e.mode !== 'run') return;
  // Consortium members in this folder of its ground join as guests (run.mjs: hooks.crewGuests).
  const guests = (hooks.crewGuests?.(s, e.room) || []).filter((g) => !(s.crewSim || []).some((x) => x.name === g.name));
  s.guests = guests.slice(0, Math.max(0, CREW.max - (s.crewSim || []).length)).map((g) => ({ ...g, guest: true }));
  // A runner you chose to Help in their room (floorplan.mjs assist): they fight beside you, as they are.
  const h = s.rooms?.visit?.helping, r = h && e.rooms?.room === h.room && runnerOf(s, h.h);
  if (r && !s.guests.some((g) => g.name === r.handle)) s.guests.push({ cls: r.cls, sub: runnerLevel(s, r) >= SUBCLASS.from ? r.sub : null, name: r.handle, level: runnerLevel(s, r), guest: true, helper: true, helpSig: h.sig });
  // A runner's trade (sites.mjs): its runner fights beside you on every fight on its server, as one you help.
  const tr = hooks.siteRunner?.(s);
  if (tr && !s.guests.some((g) => g.name === tr.handle) && !(s.crewSim || []).some((x) => x.name === tr.handle)) s.guests.push({ cls: tr.cls, sub: runnerLevel(s, tr) >= SUBCLASS.from ? tr.sub : null, name: tr.handle, level: runnerLevel(s, tr), guest: true, helper: true, trade: true });
  // Only the crew in the fight's folder fights it; the rest are elsewhere on the server.
  const all = matesOf(s);
  for (const m of all) m.encounter = null;
  const mates = all.filter((m) => m.guest || !s.run?.crew || crewAt(s, m.who) === e.room);
  if (!mates.length) return;
  // A bigger party: tougher parts.
  e.party = 1 + mates.filter((m) => !m.helper).length; // for the XP split (combat.mjs payKill); a runner you help takes none
  e.guests = mates.filter((m) => m.guest && !m.helper).map((m) => m.who); // drop-ins earn by their damage (payKill)
  e.splitWith = mates.filter((m) => !m.helper).map((m) => m.who); // who the kill's XP is split with (the spoils card's Split line)
  e.runners = mates.filter((m) => m.helper).length; // runners you helped (never a solo win: achievements.mjs)
  // An elite is already sized for a crew, so it doesn't grow with it.
  // A crew boss (raid.mjs) is sized for four: a smaller crew gets a smaller one.
  const k = raidDef(e.virus) ? crewHp(1 + mates.length) : 1 + (e.virus.elite ? CREW.elitePer : e.virus.boss ? CREW.bossPer : CREW.hpPer) * mates.length;
  const kd = 1 + CREW.dmgPer * mates.length;
  e.crewK = k; // how much tougher the parts are: an effect's weight reads a hit against the part as it was solo (app.js afxCommands)
  for (const p of e.virus.parts) {
    p.max = Math.round(p.max * k); p.integrity = Math.round(p.integrity * k);
    if (p.attack && ['damage', 'encrypt'].includes(p.attack.effect)) p.attack.amount = Math.max(1, Math.round(p.attack.amount * kd));
  }
  for (const m of mates) {
    // Integrity carries between fights on a run; guests (consortium drop-ins) come in rested.
    m.run.max = maxSignal(m);
    m.run.integrity = mateSignal(s, m);
    m.encounter = { ...e, virus: e.virus, queue: null, plan: [], lastAttack: null, readyAt: {}, buffs: {}, burns: [], helpers: [], shield: 0, encrypt: 0, scrambleUntil: 0, echoes: [], once: {}, momentum: null, synced: false, keylog: 0, regenAcc: 0, leechAcc: 0, clock: 0, trace: 0, pendingTrace: 0, breaks: 0, undo: null, fxs: {},
      chits: 0, hardened: classOf(m) === 'bastion' ? SKILLS.hardened : 0, metrics: structuredClone(e.metrics), down: false };
    m.ended = null;
    classEach('start', m); // subclass modules (dist/classes)
    decide(m);
  }
  emit(s, 'status', `${mates.some((m) => m.guest && !m.helper) ? 'Crew and consortium in' : 'Crew in'}: ${mates.map((m) => `${m.who} (${ARCHETYPES[classOf(m)].name}${m.helper ? ', runner' : m.guest ? ', consortium' : ''})`).join(', ')}. ${raidDef(e.virus) ? `${e.virus.name} is a crew boss, sized for a crew of ${1 + mates.length}.` : `The virus is ${Math.round((k - 1) * 100)}% tougher.`}`);
};

// One crewmate's turn (the i-th still standing).
function turn(s, m) {
  if (!m || !mateUp(m) || !livingParts(m).length) return;
  m.encounter.cycle = s.encounter.cycle;
  const q = m.encounter.queue;
  if (q?.target && !alive(part(m, q.target))) decide(m); // its target broke this cycle: pick again
  playerPhase(m);
  // What it decides now runs next cycle. Against a crew boss (raid.mjs) it reads the fight as of that cycle,
  // so a cooldown ready then counts and a mechanic landing then is due now.
  if (m.encounter.virus?.raid) { m.encounter.cycle++; decide(m); m.encounter.cycle--; } else decide(m);
}
const standing = (s) => inFight(s).filter(mateUp);
hooks.crewAct = (s) => { for (const m of standing(s)) turn(s, m); };
hooks.crewTurns = (s) => standing(s).length;
hooks.crewActOne = (s, i) => turn(s, standing(s)[i]);
hooks.crewActNamed = (s, who) => turn(s, standing(s).find((m) => m.who === who));
hooks.crewStanding = (s) => standing(s); // for the turn order (combat.mjs turnOrder)
hooks.crewMates = (s) => matesOf(s).filter((m) => !m.guest); // your own crew (rogue.mjs: the farm's regroup)
// Everyone else standing in the fight, by name, as one player sees them: 'you' is the player.
// Patch takes one of these names (combat.mjs allyOf).
hooks.crewAllies = (s) => {
  const host = s.host || s;
  return [{ who: 'you', st: host }, ...standing(host).map((m) => ({ who: m.who, st: m }))].filter((x) => x.st !== s);
};

// Everyone still standing in the fight besides you: a damage attack lands on each of them too.
hooks.crewAll = (s) => inFight(s).filter(mateUp).map((m) => { m.encounter.cycle = s.encounter.cycle; return m; });

// After an attack on a crewmate: at 0 Integrity they're down for the rest of the fight.
export function checkDown(s) {
  for (const m of inFight(s)) if (m.run.integrity <= 0 && !m.encounter.down) { m.encounter.down = true; m.run.integrity = 0; emit(m, 'status', `${m.who} is down.`); }
}
hooks.crewHurt = checkDown;

hooks.crewEnd = (s, result) => {
  const out = [];
  for (const m of matesOf(s)) {
    const c = !m.guest && m.encounter && (m.seat || s.run?.crew?.[m.who]);
    if (c) c.signal = Math.max(0, m.run.integrity);
    if (m.seat && m.encounter) { m.ended = m.encounter; hooks.coopEnd?.(s, m, result); } // a co-op player's share of the fight (coop.mjs)
    // A hired runner keeps what they carried out (and at 0 they disconnect, to recover); a runner you helped win: standing.
    if (m.runner && m.encounter) { setRunnerSig(s, m.who, m.run.integrity / Math.max(1, maxSignal(m))); if (m.run.integrity <= 0) out.push(m.who); }
    if (m.helper && !m.trade && m.encounter && result === 'victory') { const h = runnerHelped(s, m.who); if (h && s.rooms?.visit) s.rooms.visit.metWon = { h: m.who, room: s.encounter?.rooms?.room }; if (h) emit(s, 'rooms-good', `${m.who}: standing ${h.standing}${h.tier ? `, now ${h.tier.name}` : ''}.`, { runner: m.who, standing: h.standing, tier: h.tier?.name || null }); }
    m.encounter = null;
  }
  for (const h of out) { emit(s, 'status', `${h}: Integrity's going. I'm out.`, { runner: h }); dropCrew(s, h); }
  if (s.rooms?.visit) s.rooms.visit.helping = null;
  s.guests = []; // guests go back to what they were doing
};
// Off the crew, and off the run.
function dropCrew(s, h) {
  s.crewSim = (s.crewSim || []).filter((x) => x.name !== h);
  if (s.run?.crew) delete s.run.crew[h];
  if (s.run?.linkedTo === h) s.run.linkedTo = null;
}
// Hire a runner you know (runners.mjs): the fee the first time, their bar from a preset of theirs.
export function hireRunner(s, h, preset = 'rotation') {
  const r = runnerOf(s, h);
  if (!r) return warn(s, `No runner called ${h} on your net.`);
  if (active(s)) return warn(s, 'Finish the fight first.');
  const no = cantHire(s, r);
  if (no) return warn(s, `You can't hire ${h}: ${no}.`);
  const sub = runnerLevel(s, r) >= SUBCLASS.from ? r.sub : null, presets = Object.keys(SUBS[sub]?.presets || { rotation: 1 });
  if (!presets.includes(preset)) return warn(s, `${h} has no ${preset} preset. Theirs: ${presets.join(', ')}.`);
  const fee = feePaid(s, h) ? 0 : feeOf(s, r);
  know(s, h, 'met');
  if (fee) { s.server.credits -= fee; runnersOf(s).known[h].paid = true; }
  (s.crewSim ||= []).push({ cls: r.cls, ...(sub ? { sub } : {}), name: h, level: runnerLevel(s, r), runner: true, preset });
  if (s.run) (s.run.crew ||= {})[h] = { cwd: s.run.cwd, link: 'you' };
  emit(s, 'info', `${h} joins your crew${fee ? ` for ${fee} credits` : ''}, on a ${Math.round(cutOf(r) * 100)}% cut.`, { runner: h, fee });
}

// `crew`, `crew sim <class> [<class>…]`, `crew invite <friend>`, `crew kick <name>`, `crew off`.
export function crewCommand(s, rest) {
  const first = s.serial;
  const words = rest.split(' ').filter(Boolean);
  if (!words.length) {
    const c = s.crewSim || [];
    emit(s, 'info', c.length ? `Crew (simulated): ${c.map((x) => `${x.name}, ${ARCHETYPES[x.cls].name}`).join(' · ')}. They fight beside you in run fights.` : 'No crew. Try crew sim bastion infiltrator.');
  } else if (words[0] === 'off') {
    s.crewSim = [];
    emit(s, 'info', 'Crew off. You fight alone.');
  } else if (words[0] === 'sim') {
    if (active(s)) return warn(s, 'Finish the fight first.'), s.logs.filter((e) => e.id > first);
    if (hackerLevel(s) < CREW.from) return warn(s, `The sim crew comes at level ${CREW.from}. Until then you run alone.`), s.logs.filter((e) => e.id > first);
    const picks = words.slice(1);
    const classes = Object.keys(ARCHETYPES);
    const want = (picks.length ? picks : classes.filter((c) => c !== classOf(s))).slice(0, CREW.max);
    const bad = want.find((c) => !ARCHETYPES[c] && !SUBS[c]);
    if (bad) warn(s, `No class or subclass called ${bad}. Classes: ${classes.join(', ')}. Subclasses: ${Object.keys(SUBS).join(', ')}.`);
    else {
      // A class, or a subclass (crew sim sysop): at your level now; switching class later doesn't move theirs.
      s.crewSim = want.map((c, i) => ({ cls: SUBS[c]?.cls || c, ...(SUBS[c] ? { sub: c } : {}), name: CREW.names[i], level: hackerLevel(s) }));
      emit(s, 'info', `Crew (simulated): ${s.crewSim.map((x) => `${x.name}, ${x.sub ? SUBS[x.sub].name : ARCHETYPES[x.cls].name}`).join(' · ')}. They join your run fights.`);
    }
  } else if (words[0] === 'hire' && words[1]) {
    hireRunner(s, words[1], words[2] || 'rotation');
  } else if (words[0] === 'kick' && words[1]) {
    if (active(s)) warn(s, 'Finish the fight first.');
    else if (!(s.crewSim || []).some((x) => x.name === words[1])) warn(s, `${words[1]} isn't in your crew.`);
    else {
      dropCrew(s, words[1]); // off the run too
      emit(s, 'info', `${words[1]} leaves your crew.`);
    }
  } else warn(s, 'crew, hire <runner> [preset], crew kick <name>, crew off');
  return s.logs.filter((e) => e.id > first);
}
