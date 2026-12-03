// Routines (docs/routines.md, phase R1): a program fights for you when you don't act. They unlock at class level 5
// (ROUTINES.unlockLevel); below it the timer repeats your last hit, as it always did. Each class (each subclass from
// level 10) keeps one program: a routine per virus (a Codex body: a family, a strain, a guard, the Exfil) it has met,
// and its default rotation for every virus with no routine: the kit player (planner.mjs kitPlanner), which plays your
// skills well and reads the timers but nothing of the virus, no tell and no part's rule (docs/puzzle-fights.md 3.1:
// the program fits the trick, so answering a lever is a handler's job). The fight's virus picks the routine. Each
// cycle you let the timer run out, the routine checks its handlers top to bottom and the first that fits fires; if
// none fits, the rotation does. Anything you type overrides it.
//
//   handler    three chips: WHEN (a condition), DO (a skill on your bar; Rotation, your rotation's move at the part;
//              Hold from level 8, nothing), TARGET (that part, the soonest attacker, the lowest, a part with no ◆, the
//              soonest with no beat on the board, the other parts). Stored { when, do, target }. A handler that names
//              its part and holds but can't fire (its skill cooling) aims the rotation at that part. A part's WHEN
//              chips open with its research (research.mjs): decoded (3) its name and health, rule (15) its rule and
//              timer, mastered (60) prediction.
//   RAM        a budget per routine, not shared: ramFor(s, body) = ramOf(class level) (4 at level 1 to 10 at 50) +
//              ramBonus(s, body) (0 in R1; R2's Codex mastery adds there, per virus). A handler costs its WHEN chip's
//              RAM (1 plain, 2 a rule chip, 3 a mastered one), +1 when it fires a long cooldown. Handlers past the
//              budget, top to bottom, sit out.
//   presets    ready-made routines for a virus (presetsFor), built from its parts, your research and your bar, each
//              fitting its RAM; first a lever's (Quiet on the beat, Tripwire last, Lockbox first) for each lever part
//              whose rule you've researched. Picking one replaces the stack; an edited stack can be got back with
//              program undo.
//   break ◆    an option on each routine, on by default (armorFirst): before a handler fires a hit that a ◆ on its
//   first      target would take (combat.mjs armorTakes), the program fires your best ready armor-breaker at that part
//              instead (breakerFor: the skills whose data breaks ◆, strip or chits); none ready, the hit goes at a part
//              with no ◆ if the TARGET chip allows one (soonest, lowest; that part: another the WHEN chip names), else
//              it fires anyway. It costs ROUTINES.armorRam (0: free). The rotation strips ◆ first on its own.
//   can't      fire SIGINT or a once-a-fight skill unless a handler names it (long cooldowns it fires when ready); press Enter in
//              the Sync Window (it fires when the timer runs out, so never synced); read what the board doesn't show
//              (hidden timers, a veiled part's attack); read a tell (its moves count like auto-repeat: a tell's
//              simple answer, never its Open).
//   exception  only against a virus whose routine you made or confirmed (a preset picked, a handler added or edited,
//              Confirm pressed; a virus with none is the rotation's and never throws): a part no handler names and your research doesn't cover (a charge on it, until mastered), or a lever no handler names (a beat, a part to break first or last, a seal or a cast): that part is
//              yours to play. The program plays the rest of the fight and never targets it; once it's gone, or you
//              have acted on it, the program takes it too. Only excepted parts left: it holds (nothing fires). A boss,
//              lair boss, Resident or crew boss: the whole fight is yours. One cue a fight.
//   rails      auto jack-out at an Integrity share you set (off, 10–50%), with your pack; stop-before-danger (on by
//              default): a walk never steps into an elite, a boss, the Resident or a vault guard.
//
// Rewards: a program's fight pays exactly what the same fight pays you (nothing here touches XP or loot).
//
// State: s.programs = { on, focus, rails: { jackOut, danger }, by: { <class or subclass>: { routines: { <body>:
// { handlers: [], confirmed, undo, armor } } } } } (armor: false when Break ◆ first is off; missing is on), made on
// first use (an older save gets the defaults: no SAVE_VERSION change; an R1 save's single stack moves into its viruses'
// routines, migrate). A fight's exceptions live on e.program.
import { startLeave, hooks, emit, warn, gearStat, selectEncounter, command as runCommand, resolveCycle, active, alive, part, livingParts, intents, toIntent, said, classOf, subOf, hackerLevel, barKeys, cooldownOf, codexKey, defender, maxSignal, timersHidden, armorTakes, frontOf, buffed, frozenNow, packed, mirrorOn, bendOf, readyIn, momentumStacks, gearFx } from './combat.mjs';
import { compile, fromHandlers, canon, vocab, parseLine } from './routine-lang.mjs';
import { copyOf, dearCopy, beatOn, beatBlind } from './tells.mjs';
import { CONFIG, ABILITIES, MUTATIONS, FAMILIES, ROOM_FAMILIES, GUARDS, STRAINS, BOSSES, ARCHETYPES, SUBS, TELL, TELLS, TELL_SETS } from './data.mjs';
import { researchAt, TIER } from './research.mjs';
import { decoded as geneDecoded } from './genome.mjs';
import { kitPlanner, kitPlannerAt, soonest } from './planner.mjs';
import { GENES } from './genes.mjs';
import { sigintTarget, dearest } from './tells.mjs';
import { isUp } from './floorplan.mjs';
import { loudWins, blastPays, cashIn } from './order.mjs';

export const ROUTINES = {
  unlockLevel: 5, // the class level routines open at; below it the timer repeats your last hit
  ram: [4, 10], // RAM at class level 1 and at 50, a straight line between: every routine's base
  long: 6, // a cooldown this long or longer stays your call unless a handler names it
  jackOut: [0, 10, 20, 30, 40, 50], // the auto jack-out line, % of your max Integrity (0: off)
  low: 0.5, // "under half": a part's Integrity, your Integrity
  fragments: 2, encrypted: 3,
  sealDear: 2, sealOut: 2, // seal dear (docs/puzzle-levers.md 7): a seal that lands within sealOut cycles on a part still wearing sealDear ◆ or more
  danger: ['elite', 'guard', 'core', 'boss'], // rooms a walk stops before
  presets: 5, // the most plain presets a virus shows (a lever's preset comes on top, one per lever researched)
  holdFrom: 8, // the Hold chip (a DO that fires nothing) opens at this class level, with the Mimic's first beats
  mastery: { per: 3, cap: 6, full: 1 }, // Codex mastery's RAM, per virus: +1 for every 3 of its parts mastered (at most 6), +1 more with all of them
  gearRam: 3, // the most RAM your gear adds (the RAM stat, gear.mjs)
  bench: 50, benchCycles: 80, // the benchmark: fights against a virus's builds at your level, and the cycles before one counts as lost
  cueLow: 0.3, // the Integrity cue's line (a share of your max)
  lapse: 2, // cycles an exception waits for you before the rotation plays its part (the amber row and the cue stay)
  recue: 5, // a held fight's cue again every this many held cycles
  jackOutDefault: 30, // the auto jack-out line a save starts with
  armorRam: 0, // what Break ◆ first costs a routine: free, since it's on by default (a cost would cut every routine's RAM, and push the last handler of a full one out)
};
export const LOCKED = `Routines unlock at level ${ROUTINES.unlockLevel}.`;
export const unlocked = (s, arch = classOf(s)) => hackerLevel(s, arch) >= ROUTINES.unlockLevel;
export const ramOf = (level) => Math.round(ROUTINES.ram[0] + ((Math.min(50, Math.max(1, level || 1)) - 1) * (ROUTINES.ram[1] - ROUTINES.ram[0])) / 49);
// RAM a virus's routine gets on top of the base: Codex mastery of that virus (its parts at research 60), and your gear's
// RAM stat (gear.mjs, at most ROUTINES.gearRam).
export const masteredParts = (s, body) => bodyRefs(body).filter((ref) => researchAt(s, ref) >= TIER.mastered).length;
export function ramMastery(s, body) {
  const M = ROUTINES.mastery, all = bodyRefs(body).length, n = masteredParts(s, body);
  return Math.min(M.cap, Math.floor(n / M.per)) + (all && n === all ? M.full : 0);
}
export const ramGear = (s) => Math.min(ROUTINES.gearRam, Math.max(0, Math.floor(gearStat(s, 'ram') || 0)));
export const ramBonus = (s, body) => ramMastery(s, body) + ramGear(s);
export const ramFor = (s, body = null, arch = classOf(s)) => ramOf(hackerLevel(s, arch)) + (body ? ramBonus(s, body) : 0);
// Where a routine's RAM comes from: { level, mastery, gear }.
export const ramParts = (s, body, arch = classOf(s)) => ({ level: ramOf(hackerLevel(s, arch)), mastery: body ? ramMastery(s, body) : 0, gear: body ? ramGear(s) : 0 });

// ---------- the chips ----------
// WHEN chips on a part, by the research tier that opens them. ref is the part's Codex key (combat.mjs codexKey).
export const PART_WHEN = {
  present: { tier: TIER.decoded, ram: 1, icon: 'part', short: 'on board', label: (n) => `${n} on board`, tip: (n) => `The ${n} is on the board.` },
  low: { tier: TIER.decoded, ram: 1, icon: 'kill', short: 'under half', label: (n) => `${n} under half`, tip: (n) => `The ${n} is under half its Integrity.` },
  bare: { tier: TIER.decoded, ram: 1, icon: 'cracker', short: 'no ◆', label: (n) => `${n} no ◆`, tip: (n) => `The ${n} has no armor left.` },
  due: { tier: TIER.rule, ram: 2, icon: 'clock', short: 'hits now', label: (n) => `${n} hits now`, tip: (n) => `The ${n}'s attack lands this cycle, and its timer shows.` },
  soon: { tier: TIER.rule, ram: 2, icon: 'clock', short: 'hits in 2', label: (n) => `${n} hits in 2`, tip: (n) => `The ${n}'s attack lands this cycle or the next, and its timer shows.` },
  tell: { tier: TIER.rule, ram: 2, icon: 'counter', short: 'tell live', label: (n) => `${n} tell live`, tip: (n) => `A tell on the ${n} can be answered this cycle.` },
  pretell: { tier: TIER.mastered, ram: 3, icon: 'mastered', short: 'before tell', label: (n) => `before ${n} tell`, tip: (n) => `The cycle before a tell on the ${n} can be answered.` },
  open: { tier: TIER.mastered, ram: 3, icon: 'mastered', short: 'Open', label: (n) => `${n} Open`, tip: (n) => `The ${n} is Open: you read its tell.` },
  // The order levers (docs/puzzle-levers.md 7; order.mjs reads them): each only on the part whose gene it reads.
  loudwins: { tier: TIER.rule, ram: 2, icon: 'trace', short: 'loud wins', gene: 'tripwire', label: (n) => `${n} loud wins`, tip: (n) => `Breaking the ${n} now, then every other part loud, ends the others no later and costs you no more than leaving it. No big hit lands while you're still on it.` },
  blastpays: { tier: TIER.rule, ram: 2, icon: 'payload', short: 'blast pays', gene: 'zipbomb', label: (n) => `${n} blast pays`, tip: (n) => `The ${n} breaks this cycle, and its blast would break another part with a ◆ or a shield of yours covering its fuse, or cut a charge or a cast you can't cut yourself that costs more than the blast.` },
  cashin: { tier: TIER.rule, ram: 2, icon: 'unlock', short: 'cash in', gene: 'ward', label: (n) => `${n} cash in`, tip: (n) => `Half of the damage the ${n} holds would break its partner the moment it breaks.` },
  // A seal's lever (docs/puzzle-levers.md 3.5, 7): it would hand out a lot.
  sealdear: { tier: TIER.rule, ram: 2, icon: 'cracker', short: 'seal dear', label: (n) => `${n} seal dear`, tip: (n) => `A seal on the ${n} lands within ${ROUTINES.sealOut} cycles while it still wears ${ROUTINES.sealDear} ◆ or more.` },
};
// A part chip that reads one gene's rule fits only the parts that carry it.
const chipFits = (cond, spec) => !PART_WHEN[cond]?.gene || !!(spec && GENES[PART_WHEN[cond].gene].carried(spec));
// WHEN chips about the fight or you. open(s): whether your research has it.
const anyKey = (s, end, tier) => Object.keys(s.research || {}).some((k) => k.endsWith(':' + end) && researchAt(s, k) >= tier);
export const GLOBAL_WHEN = {
  always: { ram: 1, icon: 'cron', label: 'every cycle', tip: 'Every cycle the timer runs out.', open: () => true },
  hurt: { ram: 1, icon: 'integrity', label: 'you under half', tip: 'Your Integrity is under half.', open: () => true },
  fragments: { ram: 2, icon: 'worm', label: `${ROUTINES.fragments}+ fragments`, tip: `${ROUTINES.fragments} or more fragments are on the board.`, open: (s) => anyKey(s, 'replicator', TIER.decoded) },
  encrypted: { ram: 2, icon: 'lock', label: `encrypted ${ROUTINES.encrypted}+`, tip: `Your encryption is ${ROUTINES.encrypted} or more.`, open: (s) => anyKey(s, 'encryptor', TIER.decoded) },
  anytell: { ram: 2, icon: 'counter', label: 'any tell live', tip: 'A tell on any part can be answered this cycle.', open: (s) => Object.keys(s.research || {}).some((k) => researchAt(s, k) >= TIER.rule) },
  beat1: { ram: 2, icon: 'echo', label: 'beat in 1', tip: 'A beat lands this cycle: what you fire now is played back.', open: (s) => beatKnown(s) },
  beat2: { ram: 2, icon: 'echo', label: 'beat in 2', tip: 'A beat lands this cycle or the next.', open: (s) => beatKnown(s) },
  // Each beat's own chip (docs/puzzle-levers.md 7) reads the fact that decides it. dear copy, the Mimic's: the copy of
  // your rotation's move costs a tenth of your max or more (tells.mjs copyOf). bent onto a lever, the Decoy's: its beat
  // this cycle points at a part that must not take a hit (combat.mjs bendBad), and the board shows where.
  dearcopy: { ram: 2, icon: 'echo', label: 'dear copy', tip: `On the Mimic's beat, the copy of your rotation's move costs ${Math.round(TELL.copy.dear * 100)}% of your max or more.`, open: (s) => beatKnown(s, (p) => !!p.mimic) },
  bent: { ram: 2, icon: 'echo', label: 'bent onto a lever', tip: 'The Decoy\'s beat this cycle points at a part that must not be hit now: the Decoy itself, or a part to break last.', open: (s) => beatKnown(s, (p) => !!p.reflect) },
  // SIGINT's lever (docs/puzzle-levers.md 3.6, 7): open at the rule tier, as any tell live is.
  dearer: { ram: 2, icon: 'interrupt', label: 'dearer', tip: 'The cast or charge SIGINT would stop now costs more than every other one on the board, or is the only one.', open: (s) => Object.keys(s.research || {}).some((k) => researchAt(s, k) >= TIER.rule) },
};
// A beat (docs/puzzle-fights.md 3): a part that plays your command back on its cycle (the Mimic, the Decoy's bend).
// The beat chips open with any such part's rule; a beat's own chip with its part's.
const beating = (p) => !!p && (!!p.mimic || !!p.reflect);
const beatKnown = (s, kind = beating) => Object.keys(s.research || {}).some((k) => !!specOf(k) && kind(specOf(k)) && researchAt(s, k) >= TIER.rule);
const MUT_WHEN = { ram: 2, icon: 'debuff' };
export const TARGETS = {
  that: { icon: 'part', label: 'that part', tip: 'The part the WHEN chip names (a tell: its part; fragments: the lowest).' },
  soonest: { icon: 'clock', label: 'soonest', tip: 'The part whose attack lands soonest, by the timers you can see.' },
  lowest: { icon: 'kill', label: 'lowest', tip: 'The part with the least Integrity left.' },
  bare: { icon: 'cracker', label: 'no ◆', tip: 'The lowest part with no armor. None: the handler waits.' },
  nobeat: { icon: 'echo', label: 'no beat', tip: 'The part whose attack lands soonest, of those with no beat on the board.' },
  twins: { icon: 'chain', label: 'the twins', tip: 'Whichever of a pair of twins has more of its Integrity left, so they break close together. No twins: the handler waits.' },
  others: { icon: 'chain', label: 'other parts', tip: 'Any part but the ones the WHEN chip names: Rotation plays with them out of its sight. None left: the handler waits.' },
};

// ---------- the viruses ----------
// A virus here is a Codex body: what a part's Codex key starts with (a family, a room body, a strain, a guard).
const bodyDef = (body) => STRAINS[body] || FAMILIES[body] || ROOM_FAMILIES[body] || GUARDS[body] || null;
export const isBody = (body) => !!bodyDef(body);
export const BODY_GROUPS = ['family', 'strain', 'guard', 'runner'];
export const groupOf = (body) => (STRAINS[body] ? 'strain' : GUARDS[body] ? 'guard' : ROOM_FAMILIES[body]?.runner ? 'runner' : FAMILIES[body] || ROOM_FAMILIES[body] ? 'family' : null);
// Every body, in the Codex's order: families (and room bodies), strains, guards, the Exfil.
export function allBodies() {
  const fam = [...Object.keys(FAMILIES), ...Object.keys(ROOM_FAMILIES)];
  return BODY_GROUPS.flatMap((g) => [...new Set([...fam, ...Object.keys(STRAINS), ...Object.keys(GUARDS)])].filter((b) => groupOf(b) === g));
}
// Met, as the Codex counts it (codex.mjs met): seen in a fight, or killed.
export const metBody = (s, body) => !!s.met?.[body] || (s.dex?.kills?.[body] || 0) > 0;
export const metBodies = (s) => allBodies().filter((b) => metBody(s, b));
// A body's parts as specs (a boss's extra parts share their family's research, so they count as its).
// A strain's third parts (genes.mjs: a part a gene brings, rolled on the virus) are its lineage's (a family lists its own).
const thirdSpecs = (body) => Object.values(GENES).map((g) => g.parts?.[body] || g.parts?.[STRAINS[body]?.lineage]).filter(Boolean);
const ZOMBIE = { id: 'zombie', name: 'Zombie', zombie: true }; // a C&C's Zombies, one part however many (combat.mjs codexKey)
const bodySpecs = (body) => { const own = [...(bodyDef(body)?.parts || []), ...Object.values(BOSSES).filter((b) => (b.strain || b.family) === body).flatMap((b) => b.extra || []), ...thirdSpecs(body)]; return own.some((x) => x.cnc) ? [...own, ZOMBIE] : own; };
export const bodyRefs = (body) => [...new Set(bodySpecs(body).map((x) => `${body}:${x.id}`))];
// Decoded: any of its parts researched to its name and health.
export const bodyDecoded = (s, body) => bodyRefs(body).some((ref) => researchAt(s, ref) >= TIER.decoded);

// A part's name from its Codex key, from the tables (a strain's, a family's, a guard's, a boss's extra parts).
export function specOf(ref) {
  const [body, id] = String(ref).split(':');
  return bodySpecs(body).find((x) => x.id === id) || null;
}
export const refName = (ref) => specOf(ref)?.name || String(ref).split(':')[1]?.replace(/-/g, ' ') || String(ref);
export const bodyName = (body) => bodyDef(body)?.name || body;
export const refBody = (ref) => String(ref).split(':')[0];
// The key a part in a fight answers to: its Codex key, a second copy (Strobe 2: copy, its id with a number) as the
// first. Only a copy: a part whose own id ends in a number (the C2 Node) keeps it.
export const refOf = (v, p) => (p.copy ? codexKey(v, p).replace(/\d+$/, '') : codexKey(v, p));
const researchOfRef = (s, ref) => researchAt(s, ref);
// The fight's virus: the body its parts' Codex keys name.
export const fightBody = (s) => (s.encounter?.virus ? s.encounter.virus.strain || s.encounter.virus.family : null);
// The routine that plays the fight: its virus's, or for a strain with none of its own (no handler, never confirmed), its
// lineage's. A lineage's handler that names a part names the strain's part of the same id (sameRef).
const setUp = (s, body) => !!programOf(s).routines[body]?.confirmed || !!programOf(s).routines[body]?.lines?.some((x) => String(x).trim());
export function playBody(s, body = fightBody(s)) {
  const from = STRAINS[body]?.lineage;
  return from && !setUp(s, body) && setUp(s, from) ? from : body;
}
const sameRef = (s, ref, named) => ref === named || (!!s.encounter?.virus?.strain && named === `${STRAINS[s.encounter.virus.strain]?.lineage}:${ref.split(':')[1]}`);

// A WHEN id: a global one, mut:<mutation>, or <ref>:<condition> (ref is body:part).
export function parseWhen(id) {
  const w = String(id || '');
  if (GLOBAL_WHEN[w]) return { kind: 'global', id: w, def: GLOBAL_WHEN[w] };
  if (w.startsWith('mut:') && MUTATIONS[w.slice(4)] && !MUTATIONS[w.slice(4)].retired) return { kind: 'mutation', id: w, mut: w.slice(4), def: MUT_WHEN };
  const i = w.lastIndexOf(':'), ref = w.slice(0, i), cond = w.slice(i + 1);
  if (i > 0 && ref.includes(':') && PART_WHEN[cond] && chipFits(cond, specOf(ref))) return { kind: 'part', id: w, ref, cond, def: PART_WHEN[cond] };
  return null;
}
// Is this WHEN chip yours to use (researched)?
export function whenOpen(s, id) {
  const w = parseWhen(id);
  if (!w) return false;
  if (w.kind === 'global') return w.def.open(s);
  if (w.kind === 'mutation') return geneDecoded(s, MUTATIONS[w.mut].gene);
  return researchOfRef(s, w.ref) >= w.def.tier;
}
export function whenLabel(id) {
  const w = parseWhen(id);
  if (!w) return '???';
  if (w.kind === 'global') return w.def.label;
  if (w.kind === 'mutation') return MUTATIONS[w.mut].name;
  return w.def.label(refName(w.ref));
}
export function whenTip(id) {
  const w = parseWhen(id);
  if (!w) return '';
  if (w.kind === 'global') return w.def.tip;
  if (w.kind === 'mutation') return `The virus is ${MUTATIONS[w.mut].name}.`;
  return w.def.tip(refName(w.ref));
}
export const whenIcon = (id) => parseWhen(id)?.def.icon || 'part';
export const whenRam = (id) => parseWhen(id)?.def.ram || 1;
// A long cooldown (or once a fight): only a handler that names it fires it.
export const isLong = (s, id) => !!ABILITIES[id] && id !== 'spike' && (!!ABILITIES[id]?.once || cooldownOf(s, id) >= ROUTINES.long);
export const handlerRam = (s, h) => whenRam(h.when) + (h.do && isLong(s, h.do) ? 1 : 0);

// ---------- the save ----------
export function programsOf(s) {
  const P = (s.programs ||= {});
  if (P.on === undefined) P.on = true;
  P.rails ||= {};
  if (!P.rails.defaults) { if (!P.rails.jackOut) P.rails.jackOut = ROUTINES.jackOutDefault; P.rails.defaults = 2; } // auto jack-out on by default (a save from before had it off, the old default)
  if (P.rails.danger === undefined) P.rails.danger = true;
  if (P.rails.cues === undefined) P.rails.cues = true;
  P.by ||= {};
  for (const key of Object.keys(P.by)) {
    if (Array.isArray(P.by[key].handlers)) migrate(s, key, P.by[key]);
    for (const r of Object.values(P.by[key].routines || {})) toLines(r);
  }
  return P;
}
// A routine's handlers become sentences once (routine-lang.mjs fromHandlers): keyed on the field, so it's safe to run
// twice. Its undo too.
function toLines(r) {
  if (!r) return;
  if (Array.isArray(r.handlers)) { r.lines = fromHandlers(r.handlers); delete r.handlers; }
  if (Array.isArray(r.undo) && r.undo.some((x) => x && typeof x === 'object')) r.undo = fromHandlers(r.undo);
  r.lines ||= [];
}
// An R1 save kept one stack a class: each handler moves into the routine of the virus whose part it names; one that
// names no part goes into every routine of a virus you've met that has room for it, else it's dropped.
function migrate(s, key, prog) {
  const old = prog.handlers, arch = SUBS[key]?.cls || key;
  delete prog.handlers;
  const R = (prog.routines ||= {});
  const room = (body, h) => (R[body]?.handlers || []).reduce((n, x) => n + handlerRam(s, x), 0) + handlerRam(s, h) <= ramFor(s, body, arch);
  const put = (body, h) => { const r = (R[body] ||= { handlers: [] }); r.handlers.push({ ...h }); r.confirmed = true; }; // a routine you wrote: it throws
  for (const h of old) {
    const w = parseWhen(h?.when);
    if (!w) continue;
    if (w.kind === 'part') { if (isBody(refBody(w.ref))) put(refBody(w.ref), h); continue; }
    for (const body of metBodies(s)) if (room(body, h)) put(body, h);
  }
}
// Whose program: your subclass's from level 10, your class's before.
export const programKey = (s) => subOf(s) || classOf(s);
export const programName = (s) => SUBS[subOf(s)]?.name || ARCHETYPES[classOf(s)]?.name || classOf(s);
export function programOf(s, key = programKey(s)) {
  const P = programsOf(s);
  if (!P.by[key]) {
    // A subclass's first program starts as its class's (the routines you wrote before level 10).
    const from = SUBS[key] && P.by[SUBS[key].cls];
    P.by[key] = { routines: Object.fromEntries(Object.entries(from?.routines || {}).map(([b, r]) => [b, { lines: [...(r.lines || [])], ...(r.armor === false ? { armor: false } : {}) }])) };
  }
  P.by[key].routines ||= {};
  return P.by[key];
}
// The virus a bare command or the Program tab means: the one you picked last, else the fight's, else the first you met.
export function focusBody(s) {
  const P = programsOf(s);
  if (P.focus && isBody(P.focus)) return P.focus;
  const f = active(s) ? fightBody(s) : null;
  return (f && isBody(f) ? f : null) || metBodies(s)[0] || Object.keys(FAMILIES)[0];
}
// The routine the fight uses (or the Program tab shows): the fight's virus while one runs, else the focus.
const currentBody = (s) => (active(s) && isBody(fightBody(s)) ? fightBody(s) : focusBody(s));
export function routineOf(s, body = currentBody(s), key = programKey(s)) {
  const R = programOf(s, key).routines;
  return (R[body] ||= { lines: [] });
}
export const rails = (s) => programsOf(s).rails;
// Break ◆ first: on unless you turned it off (a new routine, a preset and an older save's routine all have it on).
export const armorFirst = (s, body = currentBody(s)) => routineOf(s, body).armor !== false;
export const armorRam = (s, body = currentBody(s)) => (armorFirst(s, body) ? ROUTINES.armorRam : 0);
// Your bar's skills (Spike, your slots, SIGINT): what a DO chip can be.
export const barSkills = (s) => barKeys(s).map(([key, id]) => ({ key, id })).filter((x) => ABILITIES[x.id]);
// Hold (docs/puzzle-fights.md 3.1): a DO chip that fires nothing that cycle, the routine's way to sit out a beat. Every
// program has it from ROUTINES.holdFrom. It costs no RAM of its own (its handler pays for its WHEN chip).
export const HOLD = { id: 'hold', name: 'Hold', icon: 'stall', tip: 'Fires nothing this cycle.' };
export const holdOpen = (s) => hackerLevel(s) >= ROUTINES.holdFrom;
// Rotation: a DO chip that plays your rotation's move at the TARGET part (other parts: with the WHEN chip's parts out of
// its sight), so a handler can say where and leave what to your kit. A lever's preset is built from it. No RAM of its own.
export const ROTATE = { id: 'rotation', name: 'Rotation', icon: 'cron', tip: 'Your rotation\'s move, at that part.' };
export const doSkills = (s) => [...barSkills(s), { key: '', id: ROTATE.id }, ...(holdOpen(s) ? [{ key: '', id: HOLD.id }] : [])];
export const takesPart = (id) => id !== HOLD.id && (id === ROTATE.id || !['none', 'aggro'].includes(ABILITIES[id]?.target));
// The routine as compiled lines (routine-lang.mjs compile: each line's RAM and state: ok, error, lock, dead, ram),
// cached on the save's serial and the words. lines: other words than the routine's (the page's while you type).
const compiled = { key: '', out: null, s: null };
export function scriptOf(s, body = currentBody(s), lines = routineOf(s, body).lines) {
  const key = `${body}|${s.serial}|${classOf(s)}|${subOf(s)}|${hackerLevel(s)}|${armorFirst(s, body)}|${JSON.stringify(s.loadout?.equipped || null)}|${lines.join('\n')}`; // the bar's keys by what fills it (barKeys is dear)
  if (compiled.s === s && compiled.key === key) return compiled.out;
  Object.assign(compiled, { s, key, out: compile(s, body, lines) });
  return compiled.out;
}
// The lines that run, in order.
const runLines = (s, body) => scriptOf(s, body).rules.filter((L) => L.state === 'ok');
// Whether the rotation's fallback is ever reached (no line that runs plays every cycle).
export const elseReached = (s, body = currentBody(s)) => !scriptOf(s, body).lines.some((L) => L.state === 'ok' && (L.kind === 'else' || L.always) && covered(s, L));
const covered = (s, L) => L.act.kind !== 'skill' || ((cooldownOf(s, L.act.id) || 0) <= 1 && (!L.act.takes || (!!L.tgt && !['part', 'that'].includes(L.tgt.kind))));
export const ramUsed = (s, body = currentBody(s)) => armorRam(s, body) + scriptOf(s, body).used;
// The RAM a stack of handlers takes (a preset's, an R1 save's).
const stackRam = (s, hs) => hs.reduce((n, h) => n + handlerRam(s, h), 0);

// ---------- the levers ----------
// A lever (docs/puzzle-fights.md 3) is a part whose rule makes the default move the wrong one: a beat (fire nothing
// on it), a part to break last (a Tripwire, a Zip Bomb, a Hotspot), a part to break first (a Lockbox, a Mutex, a C2
// Node, a Packer), twins to break together (the Mirror). Each gene says which (genes.mjs lever). The rotation answers none of them: a handler that names
// the part does (a beat chip, for a beat).
export const LEVERS = {
  beat: { label: 'beat', tip: 'Fire nothing on its beat.' },
  last: { label: 'break it last', tip: 'Break it after the other parts.' },
  first: { label: 'break it first', tip: 'Break it before the other parts.' },
  together: { label: 'break both together', tip: 'Break it and its twin close together.' },
};
export function leverOf(p) {
  if (!p) return null;
  for (const g of Object.values(GENES)) if (LEVERS[g.lever] && g.carried?.(p)) return g.lever; // a lever that asks no order of kills (the Recycle Bin's recover) is a ruled part
  return null;
}

// ---------- presets ----------
// Ready-made routines for a virus: plain stacks from its parts (its signature first), your research and your bar.
// Each fits the virus's RAM and uses only chips you have open and skills on your bar. First, one for each lever
// whose part's rule you've researched (Hold on the beat, Tripwire last, Lockbox first): its id says which.
const partSkills = (s) => barSkills(s).map((x) => x.id).filter((id) => ABILITIES[id].target === 'part' && !isLong(s, id));
const bestHit = (s) => partSkills(s).filter((id) => ABILITIES[id].verb === 'hit').sort((a, b) => (ABILITIES[b].damage || 0) - (ABILITIES[a].damage || 0))[0] || 'spike';
const bestStrip = (s) => partSkills(s).filter((id) => ABILITIES[id].strip || ABILITIES[id].pierce).sort((a, b) => (ABILITIES[b].strip || 0) - (ABILITIES[a].strip || 0))[0] || null;
const bestGuard = (s) => barSkills(s).map((x) => x.id).filter((id) => ABILITIES[id].verb === 'shield' && ABILITIES[id].target === 'none' && !isLong(s, id))[0] || null;
export function presetsFor(s, body) {
  const budget = ramFor(s, body) - ROUTINES.armorRam, hit = bestHit(s), strip = bestStrip(s), guard = bestGuard(s); // a preset comes with Break ◆ first on
  const specs = bodySpecs(body).filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i);
  const at = (x, tier) => researchAt(s, `${body}:${x.id}`) >= tier;
  const sig = specs.find((x) => x.special && at(x, TIER.decoded)) || null;
  const out = [], levers = [];
  const add = (id, name, icon, tip, list, lever = null) => {
    const hs = [];
    let used = 0;
    for (const h of list) {
      if (!h || !whenOpen(s, h.when)) { if (lever && h) return; continue; } // a lever's preset is all its handlers or none
      const ram = handlerRam(s, h);
      if (used + ram > budget) { if (lever) return; break; }
      used += ram;
      hs.push(h);
    }
    if (hs.length && ![...out, ...levers].some((p) => same(p.handlers, hs))) (lever ? levers : out).push({ id, name, icon, tip, handlers: hs, lines: fromHandlers(hs), ...(lever ? { part: lever } : {}) });
  };
  // A preset for each lever whose part's rule you've researched: the trick's answer, the rotation doing the rest. One
  // in the fight comes first.
  const here = new Set(active(s) && fightBody(s) === body ? s.encounter.virus.parts.map((p) => p.id) : []);
  for (const x of specs.filter((y) => leverOf(y) && at(y, TIER.rule)).sort((a, b) => here.has(b.id) - here.has(a.id))) {
    const ref = `${body}:${x.id}`, lever = leverOf(x);
    // A beat (docs/puzzle-levers.md 7): the Mimic's, hold when the copy of my move would be dear; the
    // Decoy's, when its beat points at a part that must not be hit, my moves fire nothing it can bend.
    if (lever === 'beat' && x.mimic && holdOpen(s)) add(`beat:${x.id}`, 'Hold on a dear copy', 'echo', `On the ${x.name}'s beat, hold when the copy of my move would cost ${Math.round(TELL.copy.dear * 100)}% of your max or more.`, [{ when: 'dearcopy', do: HOLD.id, target: 'that' }], x.id);
    else if (lever === 'beat' && x.reflect) add(`beat:${x.id}`, 'Quiet when bent', 'echo', `When the ${x.name}'s beat points at a part that must not be hit, my moves fire nothing it can bend: a shield, a buff or an area command.`, [{ when: 'bent', do: ROTATE.id, target: 'nobeat' }], x.id);
    else if (lever === 'beat') add(`beat:${x.id}`, 'Quiet on the beat', 'echo', `On the ${x.name}'s beat, my moves fire what costs least to have copied.`, [{ when: 'beat1', do: ROTATE.id, target: 'nobeat' }], x.id);
    // The order levers' reading presets (docs/puzzle-levers.md 7): the lever's chip first, then its plain answer.
    if (x.deadman) add(`loud:${x.id}`, 'Trip when loud wins', 'trace', `My moves on the ${x.name} when loud wins, else on the other parts while it stands.`, [{ when: `${ref}:loudwins`, do: ROTATE.id, target: 'that' }, { when: `${ref}:present`, do: ROTATE.id, target: 'others' }], x.id);
    if (x.fuse) add(`blast:${x.id}`, 'Blast when it pays', 'payload', `My moves on the ${x.name} when its blast pays, else on the other parts while it stands.`, [{ when: `${ref}:blastpays`, do: ROTATE.id, target: 'that' }, { when: `${ref}:present`, do: ROTATE.id, target: 'others' }], x.id);
    if (x.ward) add(`cash:${x.id}`, 'Cash in', 'unlock', `My moves on the ${x.name} when half of what it holds would break its partner. Until then, your rotation plays the rest.`, [{ when: `${ref}:cashin`, do: ROTATE.id, target: 'that' }], x.id);
    if (lever === 'last') add(`last:${x.id}`, `${x.name} last`, 'part', `My moves on the other parts while the ${x.name} stands, then on it.`, [{ when: `${ref}:present`, do: ROTATE.id, target: 'others' }], x.id);
    if (lever === 'together') add(`together:${x.id}`, 'Twins together', 'part', `My moves on whichever of the ${x.name} and its twin has more left, so they break close together.`, [{ when: `${ref}:present`, do: ROTATE.id, target: 'twins' }], x.id);
    if (lever === 'first') add(`first:${x.id}`, `${x.name} first`, 'part', `My moves on the ${x.name} before the other parts.`, [{ when: `${ref}:present`, do: ROTATE.id, target: 'that' }], x.id);
  }
  // A seal (docs/puzzle-levers.md 3.5, 7), for a virus that brings one: your best strip on a part whose seal would
  // hand out a lot (seal dear → your strip → that part), as a lever's preset.
  const sealer = sealsOf(body) && specs.find((x) => x.special && at(x, TIER.rule));
  if (sealer) {
    const breaker = partSkills(s).filter((id) => breaks(id) > 0).sort((a, b) => breaks(b) - breaks(a))[0] || hit;
    add(`seal:${sealer.id}`, 'Seal dear: strip it', 'cracker', `${ABILITIES[breaker].name} the ${sealer.name} when its seal lands within ${ROUTINES.sealOut} cycles while it still wears ${ROUTINES.sealDear} ◆ or more.`, [{ when: `${body}:${sealer.id}:sealdear`, do: breaker, target: 'that' }], sealer.id);
  }
  if (sig) {
    // A preset comes with Break ◆ first on, so a skill that breaks ◆ needs no handler of its own (one at "on board"
    // would spend it on the part once it's bare); a skill that goes through ◆ (Backdoor) keeps its handler.
    const ref = `${body}:${sig.id}`, through = strip && !breaks(strip) ? strip : null;
    const crackFirst = !through && barSkills(s).some((x) => breaks(x.id) && !isLong(s, x.id));
    add('signature', `${sig.name} first`, 'part', through
      ? `The ${sig.name} before anything else: ${ABILITIES[through].name} it while it wears ◆, ${ABILITIES[hit].name} it once it's bare.`
      : `The ${sig.name} before anything else: ${ABILITIES[hit].name} it${crackFirst ? ', its ◆ broken first' : ''}.`,
      through ? [{ when: `${ref}:bare`, do: hit, target: 'that' }, { when: `${ref}:present`, do: through, target: 'that' }] : [{ when: `${ref}:present`, do: hit, target: 'that' }]);
  }
  // Tells: my moves on the part whose tell can be answered (it cuts a charge or a cast on its cycle, strips a
  // sealing part, or breaks it). SIGINT on the dearer of a cast and a charge (docs/puzzle-levers.md 3.6, 7): its own
  // preset, since SIGINT fired into a cycle a kill was due costs the kill.
  add('tells', 'Answer the tells', 'counter', 'My moves on a part whose tell can be answered.', [{ when: 'anytell', do: ROTATE.id, target: 'that' }]);
  if (barSkills(s).some((x) => x.id === 'sigint')) add('sigint', 'SIGINT the dearer', 'interrupt', 'SIGINT the cast or charge you can stop now when it costs more than the other one on the board.', [{ when: 'dearer', do: 'sigint', target: 'that' }]);
  const hitters = specs.filter((x) => at(x, TIER.rule) && x.attack);
  if (hitters.length) add('hits', 'Before it hits', 'clock', `${ABILITIES[hit].name} each part whose attack lands this cycle, signature first.`, hitters.sort((a, b) => !!b.special - !!a.special).map((x) => ({ when: `${body}:${x.id}:due`, do: hit, target: 'that' })));
  if (guard) add('guard', 'Guard when low', 'signal', `${ABILITIES[guard].name} when you're under half, else focus the lowest.`, [{ when: 'hurt', do: guard, target: 'soonest' }, { when: 'always', do: hit, target: 'lowest' }]);
  add('lowest', 'Focus the lowest', 'kill', `${ABILITIES[hit].name} the part with the least Integrity left.`, [{ when: 'always', do: hit, target: 'lowest' }]);
  if (out.length < 2) add('bare', 'No ◆ first', 'cracker', `${ABILITIES[hit].name} the lowest part with no armor; my moves do the rest.`, [{ when: 'always', do: hit, target: 'bare' }]);
  return [...levers, ...out.slice(0, ROUTINES.presets)];
}
const same = (a, b) => a.length === b.length && a.every((h, i) => h.when === b[i].when && h.do === b[i].do && h.target === b[i].target);
// A body whose tells include a seal (data.mjs TELL_SETS: a family's, a strain's lineage's, a guard's).
const sealsOf = (body) => (TELL_SETS[body] || TELL_SETS[STRAINS[body]?.lineage] || []).some((id) => TELLS[id]?.kind === 'seal');
// The preset the stack is now, or null (edited, or empty: the rotation).
export const presetNow = (s, body) => { const L = routineOf(s, body).lines.filter((x) => String(x).trim()); return L.length ? presetsFor(s, body).find((p) => p.lines.length === L.length && p.lines.every((x, i) => x === L[i]))?.id || null : null; };

// ---------- reading the board (only what it shows) ----------
const isFrag = (p) => p.kind === 'fragment';
const partsFor = (s, ref) => livingParts(s).filter((p) => !isFrag(p) && sameRef(s, refOf(s.encounter.virus, p), ref));
const shown = (s) => intents(s, 4);
// A beat the board shows (the Mimic's, the Decoy's bend), up to `upto` columns out: the parts it's on.
const beatParts = (s, upto) => [...new Set(shown(s).filter((i) => (i.tell === 'mimic' || i.effect === 'mirror') && !i.hidden && i.col <= upto).map((i) => part(s, i.source)))].filter(alive);
const isBeat = (i) => i.tell === 'mimic';
const attackNow = (i, upto) => !i.tell && !i.hidden && i.col <= upto && ['damage', 'encrypt', 'replicate', 'scramble', 'heal', 'fuse'].includes(i.effect);
// The parts a WHEN chip holds for right now (null: it doesn't hold; [] for a chip that names no part but holds).
export function holds(s, w) {
  const e = s.encounter, list = shown(s);
  if (w.kind === 'global') {
    if (w.id === 'always') return [];
    if (w.id === 'hurt') { const d = defender(s); return d && d.integrity < d.max * ROUTINES.low ? [] : null; }
    if (w.id === 'fragments') { const f = livingParts(s).filter(isFrag).sort((a, b) => a.integrity - b.integrity); return f.length >= ROUTINES.fragments ? f : null; }
    if (w.id === 'encrypted') return (e.encrypt || 0) >= ROUTINES.encrypted ? [] : null;
    if (w.id === 'anytell') { const ps = list.filter((i) => i.tell && i.open && !isBeat(i)).map((i) => part(s, i.source)).filter(alive); return ps.length ? ps : null; } // a beat isn't answered by a hit: the beat chips
    if (w.id === 'beat1' || w.id === 'beat2') { const ps = beatParts(s, w.id === 'beat1' ? 0 : 1); return ps.length ? ps : null; }
    if (w.id === 'dearcopy') { // the Mimic's beat this cycle, and the copy of your rotation's move is dear (tells.mjs copyOf)
      const b = beatOn(s);
      if (!b || b.t.next !== e.cycle || beatBlind(s, b.p, e.cycle)) return null;
      const text = rotation(s), [id, at] = text.split(' ');
      return dearCopy(s, copyOf(s, id, part(s, at))) ? [b.p] : null;
    }
    if (w.id === 'bent') { const d = mirrorOn(s), b = d && bendOf(s, d); return b?.shown && b.bad ? [d] : null; } // the Decoy's beat this cycle, on a part that must not be hit (combat.mjs bendBad)
    // dearer: the part of the cast or charge SIGINT would stop now, when it costs the most of those on the board (tells.mjs).
    if (w.id === 'dearer') { const t = sigintTarget(s), p = t && part(s, t.part); return t && alive(p) && dearest(s, t) ? [p] : null; }
    return null;
  }
  if (w.kind === 'mutation') return e.virus.mutation === w.mut ? [] : null;
  const ps = partsFor(s, w.ref).filter((p) => {
    const mine = list.filter((i) => i.source === p.id);
    switch (w.cond) {
      case 'present': return true;
      case 'low': return p.integrity < p.max * ROUTINES.low;
      case 'bare': return !(p.armor > 0);
      case 'due': return !timersHidden(s, p) && mine.some((i) => attackNow(i, 0));
      case 'soon': return !timersHidden(s, p) && mine.some((i) => attackNow(i, 1));
      case 'tell': return mine.some((i) => i.tell && i.open && !isBeat(i));
      case 'pretell': return mine.some((i) => i.tell && !i.open && i.winFrom === 1 && !isBeat(i));
      case 'open': return p.openUntil >= e.cycle;
      case 'loudwins': return loudWins(s)?.part === p;
      case 'blastpays': return blastPays(s)?.part === p;
      case 'cashin': return cashIn(s)?.part === p;
      case 'sealdear': return p.armor >= ROUTINES.sealDear && mine.some((i) => i.tell === 'seal' && i.col <= ROUTINES.sealOut);
      default: return false;
    }
  });
  return ps.length ? ps : null;
}
// A broad TARGET (soonest, lowest, no ◆) does what it says: it knows your kit, not the virus. Leaving a Tripwire for
// last is a preset's job (docs/puzzle-fights.md 3.1: the program fits the trick), by handlers that name the parts.
// When a part's next attack lands, by the timers the board shows (a hidden one counts as 2, no attack as last).
const dueOf = (s, p) => shown(s).find((i) => i.source === p.id && !i.hidden && !i.tell)?.col ?? (p.attack ? 2 : 9);
// ok: only parts it passes (Break ◆ first's no-◆ retarget); that part then picks among the parts the WHEN chip names.
function targetOf(s, h, ps, ok = null) {
  const live = (ok ? livingParts(s).filter(ok) : livingParts(s)).filter((p) => !frozenNow(s, p)); // a Cold Store still frozen: nothing reaches it
  if (h.target === 'that') return (ok ? (ps || []).filter(ok) : ps || []).filter((p) => !frozenNow(s, p))[0] || null;
  const soon = (list) => [...list].sort((a, b) => dueOf(s, a) - dueOf(s, b) || b.max - a.max)[0] || null;
  if (h.target === 'soonest') return soon(live);
  if (h.target === 'lowest') return [...live].sort((a, b) => a.integrity - b.integrity)[0] || null;
  if (h.target === 'bare') return live.filter((p) => !(p.armor > 0)).sort((a, b) => a.integrity - b.integrity)[0] || null;
  if (h.target === 'nobeat') { const beat = new Set(beatParts(s, 3)); return soon(live.filter((p) => !beat.has(p))); }
  if (h.target === 'others') { const named = new Set(ps || []); return soon(live.filter((p) => !named.has(p))); }
  if (h.target === 'twins') { const tw = live.filter((p) => p.twin || live.some((x) => x.twin === p.id)); return tw.length === 2 ? [...tw].sort((a, b) => b.integrity / b.max - a.integrity / a.max)[0] : null; }
  return null;
}
const fires = (s, text) => !toIntent(s, text).error;

// ---------- Break ◆ first ----------
// The ◆ a skill breaks on an armored part, from its data: strip (Crack, Shaped Charge, Fork Bomb) or chits (Chain
// Reaction, Bit Rot, Rate Limit, Reclaim, Blowback: 2). A skill that goes through ◆ (Backdoor) breaks none.
export const breaks = (id) => { const a = ABILITIES[id]; return a && !a.pierce ? Math.max(a.strip || 0, a.chits > 1 ? a.chits : 0) : 0; };
// Your best ready armor-breaker at p, as a command, or null: the one that breaks the most of its ◆, then the shortest
// cooldown, then the first on your bar. Never a long cooldown (only a handler that names one fires it).
export function breakerFor(s, p) {
  const list = barSkills(s).map((x) => x.id).filter((id) => breaks(id) && !isLong(s, id))
    .map((id, i) => ({ id, i, n: Math.min(breaks(id), p.armor), cd: cooldownOf(s, id), text: takesPart(id) ? `${id} ${p.id}` : id }))
    .filter((x) => fires(s, x.text));
  return list.sort((a, b) => b.n - a.n || a.cd - b.cd || a.i - b.i)[0]?.text || null;
}
// The part a hit at p lands on: a Front End wearing ◆ takes a command at its partner (combat.mjs hit), Sudo aside.
const landsOn = (s, p) => (buffed(s.encounter, 'sudo') ? null : livingParts(s).find((x) => x.front && x !== p && (x.armor > 0 || x.exe) && frontOf(s, x) === p)) || p;
// With Break ◆ first on: a hit a ◆ would take becomes your best breaker at that part; none ready, it goes at a part
// with no ◆ its TARGET chip allows (soonest, lowest; that part: another the WHEN chip names); none, it fires anyway.
function armorMove(s, h, ps, t, text) {
  const at = landsOn(s, t);
  if (!(armorTakes(s, h.do, at) > 0)) return { text };
  const b = breakerFor(s, at);
  if (b) return { text: b, armor: 'break' };
  const alt = h.target === 'bare' ? null : targetOf(s, h, h.target === 'that' ? ps : null, (p) => !armorTakes(s, h.do, landsOn(s, p)));
  if (alt && fires(s, `${h.do} ${alt.id}`)) return { text: `${h.do} ${alt.id}`, armor: 'retarget' };
  return { text, armor: 'through' };
}
// The move a handler makes with its WHEN's parts in hand (ps): { text, armor? }, or null when it can't act (its skill
// cooling or spent, nothing to hit). reads: the beat or the tell its conditions read (a Rotation it fires reads it too).
function moveOf(s, h, ps, body, reads = {}) {
  if (!takesPart(h.do)) return fires(s, h.do) ? { text: h.do } : null;
  // Rotation at no beat, with only beat parts left: at the beat's part (a beat chip's Rotation reads the beat anyway).
  const t = targetOf(s, h, ps) || (h.do === ROTATE.id && h.target === 'nobeat' && reads.beat ? ps?.[0] : null);
  if (!t) return null;
  if (h.do === ROTATE.id) { const text = h.target === 'others' ? without(s, new Set((ps || []).map((p) => p.id)), () => rotation(s)) : aimed(s, t, reads.beat ? BEAT_GENES : reads.tell ? [READ_TELLS] : null); return fires(s, text) ? { text } : null; }
  const text = `${h.do} ${t.id}`;
  if (!fires(s, text)) return null;
  return armorFirst(s, body) ? armorMove(s, h, ps, t, text) : { text };
}
// A handler (a preset's, an old stack's: { when, do, target }): its move now, or null.
export function handlerMove(s, h, body = playBody(s)) {
  const w = parseWhen(h.when);
  if (!w || !whenOpen(s, h.when)) return null;
  const ps = holds(s, w);
  if (!ps) return null;
  return moveOf(s, h, ps, body, { beat: READS.has(w.id), tell: TELL_CHIP(w) });
}

// ---------- a line ----------
// What one condition reads now: the parts it holds on ([] for one that names none), or null when it doesn't hold. it:
// the part a broad target picks (a condition on it reads that part).
function partFact(s, p, a) {
  const n = a.n;
  switch (a.x.id) {
    case 'hpUnder': return p.integrity < (p.max * n) / 100;
    case 'hpOver': return p.integrity > (p.max * n) / 100;
    case 'armored': return p.armor > 0;
    case 'armorN': return (p.armor || 0) >= n;
    case 'within': return !timersHidden(s, p) && shown(s).some((i) => i.source === p.id && attackNow(i, n - 1));
    case 'exposed': return p.exposedUntil >= s.encounter.cycle;
    default: return false;
  }
}
function fightFact(s, a) {
  const e = s.encounter, d = defender(s), n = a.n, yes = (b) => (b ? [] : null);
  switch (a.x.id) {
    case 'meUnder': return yes(d && d.integrity < (d.max * n) / 100);
    case 'meOver': return yes(d && d.integrity > (d.max * n) / 100);
    case 'shield': return yes((e.shield || 0) > 0);
    case 'noshield': return yes(!(e.shield > 0));
    case 'momentum': return yes(momentumStacks(s) >= 1);
    case 'momentumN': return yes(momentumStacks(s) >= n);
    case 'encrypt': return yes((e.encrypt || 0) >= n);
    case 'fragments': { const f = livingParts(s).filter(isFrag).sort((x, y) => x.integrity - y.integrity); return f.length >= n ? f : null; }
    case 'cycleFrom': return yes(e.cycle >= n);
    case 'cycleBefore': return yes(e.cycle < n);
    case 'onePart': return yes(livingParts(s).filter((p) => !isFrag(p)).length === 1);
    default: return null;
  }
}
export function atomHolds(s, a, it = null) {
  const e = s.encounter;
  if (a.kind === 'part' || a.kind === 'it') {
    if (a.kind === 'it' && !it?.length) return null;
    if (a.x.id === 'broken') return partsFor(s, a.ref).length ? null : [];
    if (a.chip && a.kind === 'part') return holds(s, parseWhen(`${a.ref}:${a.chip}`));
    if (a.chip) { const t = it[0], w = parseWhen(`${refOf(e.virus, t)}:${a.chip}`), hs = w && holds(s, w); return hs?.includes(t) ? [t] : null; }
    const ps = (a.kind === 'it' ? it : partsFor(s, a.ref)).filter((p) => partFact(s, p, a));
    return ps.length ? ps : null;
  }
  if (a.chip) return holds(s, parseWhen(a.chip));
  if (a.kind === 'skill') { const ready = !readyIn(s, a.id) && !(ABILITIES[a.id]?.once && e.once?.[a.id]); return (a.x.id === 'ready') === ready ? [] : null; }
  if (a.kind === 'gear') { const spent = !!e.once?.['fx:rule:' + a.rule]; return (a.x.id === 'spent') === spent ? [] : null; }
  return fightFact(s, a);
}
// A line's conditions: the and-groups, any of which holds; its parts are the first condition's that points at any.
function testHolds(s, L, it) {
  if (L.kind === 'else' || L.always) return [];
  for (const group of L.test || []) {
    let parts = null, ok = true;
    for (const a of group) { const ps = atomHolds(s, a, it); if (!ps) { ok = false; break; } if (!parts?.length) parts = ps; }
    if (ok) return parts || [];
  }
  return null;
}
// A line as the handler it plays: { h: { do, target }, reads }. My moves on the next to attack, on a line that reads a
// replay, is the next to attack with no replay on it.
function lineHandler(L) {
  const act = L.act, tk = L.tgt?.kind;
  const reads = { beat: L.atoms.some((a) => READS.has(a.chip)), tell: L.atoms.some((a) => a.chip === 'anytell' || (a.kind !== 'fight' && ['tell', 'pretell'].includes(a.chip))) };
  const target = !act.takes || !tk ? null : tk === 'part' ? 'that' : tk === 'soonest' && act.kind === 'rotation' && reads.beat ? 'nobeat' : tk;
  return { h: { do: act.kind === 'skill' ? act.id : act.kind === 'rotation' ? ROTATE.id : HOLD.id, target }, reads };
}
// Why a line whose conditions hold can't act (the sample fight's verdicts).
function whyNot(s, h, parts) {
  const a = ABILITIES[h.do];
  if (a && readyIn(s, h.do)) return `${a.name} cooling`;
  if (a?.once && s.encounter.once?.[h.do]) return `${a.name} spent`;
  if (takesPart(h.do) && !targetOf(s, h, parts)) return 'nothing to hit';
  const err = toIntent(s, takesPart(h.do) ? `${h.do} ${targetOf(s, h, parts)?.id}` : h.do).error;
  return err ? err.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase()) : 'nothing to hit';
}
// A line's move now: { text, armor? }, or { st: 'false' } (its conditions don't hold) or { st: 'blocked', why } (they
// hold, but it can't act: it passes to the next line).
export function lineMove(s, L, body = playBody(s)) {
  const { h, reads } = (L.plays ||= lineHandler(L));
  let it = null;
  if (L.tgt && !['part', 'that'].includes(L.tgt.kind) && L.atoms.some((a) => a.kind === 'it')) { const t = targetOf(s, h, null); it = t ? [t] : []; }
  const ps = testHolds(s, L, it);
  if (!ps) return { st: 'false' };
  if (h.do === ROTATE.id && !h.target) return { text: rotation(s) };
  let parts = ps;
  if (L.tgt?.kind === 'part') { const own = ps.filter((p) => sameRef(s, refOf(s.encounter.virus, p), L.tgt.ref)); parts = own.length ? own : partsFor(s, L.tgt.ref); }
  return moveOf(s, h, parts, body, reads) || { st: 'blocked', why: whyNot(s, h, parts) };
}
// The rotation: the kit player (planner.mjs kitPlanner: your kit played well, the timers read, nothing of the virus:
// no tell, no part's rule; docs/puzzle-fights.md 3.1). It fires a long cooldown when it's ready (never saved for the
// right moment: that's yours), but never SIGINT or a once-a-fight skill: only a handler that names one fires it. Key 1 on
// the soonest attacker if that leaves it nothing.
export const unrotated = (id) => id === 'sigint' || !!ABILITIES[id]?.once;
function rotation(s) {
  const plan = kitPlanner(s, unrotated);
  if (plan && !toIntent(s, plan).error) return plan;
  const t = soonest(s);
  return t && !toIntent(s, `spike ${t.id}`).error ? `spike ${t.id}` : 'hold';
}
// A beat chip is the reading: the Rotation it fires reads the beat, and goes quiet on it (a shield, a strip, a burn).
const BEAT_GENES = ['mimic', 'decoymirror'];
// A tell chip is the reading too: the Rotation it fires answers the tell (a shield before a charge, SIGINT on a cast,
// planner.mjs's answer), SIGINT included.
const READ_TELLS = 'tells';
const TELL_CHIP = (w) => w.id === 'anytell' || (w.kind === 'part' && ['tell', 'pretell'].includes(w.cond));
// The rotation's move at one part (planner.mjs kitPlannerAt: it works on that part).
function aimed(s, t, read = null) {
  const plan = kitPlannerAt(s, t, read?.includes(READ_TELLS) ? (id) => !!ABILITIES[id]?.once : unrotated, read);
  return plan && !toIntent(s, plan).error ? plan : `spike ${t.id}`;
}
// The board with some parts out of it (the ones that are yours): the program reads and plans as if they weren't there,
// so it never targets one. Put back however fn ends.
function without(s, ids, fn) {
  if (!ids.size) return fn();
  const hidden = livingParts(s).filter((p) => ids.has(p.id)).map((p) => [p, p.integrity]);
  for (const [p] of hidden) p.integrity = 0;
  try { return fn(); } finally { for (const [p, n] of hidden) p.integrity = n; }
}

// ---------- exceptions ----------
// Parts whose rule changes a decision (a third part, a guard's rule): the program covers one only at its rule tier.
const RULED = ['ward', 'wardsToo', 'lock', 'twin', 'reflect', 'mimic', 'command', 'deadman', 'fuse', 'hotspot', 'idle', 'front', 'backlog', 'buffer', 'rearm', 'syncOnly', 'phase', 'echo', 'tax', 'pkg', 'obfuscate', 'limit', 'spare', 'scrape', 'packer', 'badblock', 'damper', 'frozen', 'mech', 'bin'];
export const ruled = (p) => RULED.some((k) => p[k]);
const BEATS = new Set(['beat1', 'beat2']);
// A part to break last with no other part left (fragments aside): breaking it now is the answer, so the rotation has it.
const lone = (s, p) => leverOf(p) === 'last' && !livingParts(s).some((x) => x !== p && !isFrag(x));
// A beat chip, or a beat's own chip (its rule's: the Mimic's dear copy, the Decoy's bent onto a lever): what covers its part's
// lever, and what makes the Rotation it fires read the beat.
const READS = new Set([...BEATS, 'dearcopy', 'bent']);
const coversBeat = (w, p) => BEATS.has(w.id) || (w.id === 'dearcopy' && !!p?.mimic) || (w.id === 'bent' && !!p?.reflect);
const named = (s, pred) => runLines(s, playBody(s)).some((L) => lineNames(L).some(pred));
// What a line names, as WHEN chips (an exception reads them): each condition on a part, the part it targets, and each
// fight-wide chip it reads.
const lineNames = (L) => (L.names ||= [
  ...L.atoms.flatMap((a) => (a.kind === 'part' ? [{ kind: 'part', ref: a.ref, cond: a.chip || a.x.id, id: `${a.ref}:${a.chip || a.x.id}` }] : a.kind !== 'it' && a.chip && GLOBAL_WHEN[a.chip] ? [{ kind: 'global', id: a.chip }] : [])),
  ...(L.tgt?.kind === 'part' ? [{ kind: 'part', ref: L.tgt.ref, cond: 'present', id: `${L.tgt.ref}:present` }] : [])]);
const names = (s, w, ref) => w.kind === 'part' && sameRef(s, ref, w.ref);
export const EXCEPTION = { label: 'YOURS', phrase: 'no line', tip: 'Your program has no line for this part yet. Play it yourself, or research it in fights.', lever: 'Your program has no line for this part\'s rule. Play it yourself, or pick its preset in the Program tab.', unread: 'Your program has no line for this part\'s rule. Play it yourself, or research its rule in fights to open its preset.', lapse: `Nobody played it for ${ROUTINES.lapse} cycles, so the rotation plays it now.`, sync: 'Only a command fired in the Sync Window hurts this part, and your program fires when the timer runs out. Play it yourself.', fight: 'Your program leaves this fight to you: a boss is always yours to play.', wait: 'The fight waits for your first move. After it, your program plays any cycle you leave.' };
// A lever's tip: its preset once you've researched its rule, else research it (no preset exists before).
export const leverTip = (s, x) => (s.encounter && researchAt(s, refOf(s.encounter.virus, part(s, x.part) || { id: x.part })) >= TIER.rule ? EXCEPTION.lever : EXCEPTION.unread);
// What the program doesn't cover on the board now: [{ key, kind, part, name }], before the parts you've acted on.
// A boss, a lair's native, the Resident or a crew boss: the whole fight (kind 'fight'). Else each part your research
// doesn't cover and no handler names (a plain part: decoded; a part with a rule: its rule tier), or that has a tell on
// the board you haven't mastered and no handler answers.
export function uncovered(s) {
  const e = s.encounter;
  if (!active(s)) return [];
  const v = e.virus, out = new Map();
  if (v.boss || v.raid) return [{ key: 'fight', kind: 'fight', part: null, name: v.name }];
  // A part only the Sync Window hurts (the Logger): the program fires when the timer runs out, never synced, so it's
  // yours, routine or none, and never lapses to the rotation.
  for (const p of livingParts(s)) if (p.syncOnly) out.set(p.id, { key: `part:${p.id}`, kind: 'part', part: p.id, name: p.name, sync: true });
  if (!confirmed(s, playBody(s))) return [...out.values()]; // a routine you never made or confirmed: the rotation plays the rest
  for (const p of livingParts(s)) {
    if (isFrag(p)) continue;
    const ref = refOf(v, p), n = researchOfRef(s, ref);
    // A lever (a beat, a part to break first or last): only a handler that names it covers it, a beat chip for a beat.
    if (leverOf(p)) {
      if (!lone(s, p) && !named(s, (w) => names(s, w, ref) || (leverOf(p) === 'beat' && coversBeat(w, p)))) out.set(p.id, { key: `part:${p.id}`, kind: 'lever', part: p.id, name: p.name, lever: leverOf(p) });
      continue;
    }
    if (p.syncOnly) continue;
    const need = ruled(p) ? TIER.rule : TIER.decoded;
    // A Packer standing (combat.mjs packed): a rolled part's rule reads as ???, so no research covers it.
    if ((n < need || packed(s, v, p)) && !named(s, (w) => names(s, w, ref))) out.set(p.id, { key: `part:${p.id}`, kind: 'part', part: p.id, name: p.name });
  }
  for (const i of shown(s).filter((x) => x.tell)) {
    const p = part(s, i.source);
    if (!alive(p) || out.has(p.id)) continue;
    const ref = refOf(v, p);
    // The rotation reads no tell. A charge is covered once mastered (it lands or is cut by chance, as a hit); a seal or
    // a cast is a lever (strip before it, save SIGINT for it), answered only by a handler: a tell chip on its part, or
    // any tell live. A beat: a beat chip, or a handler that names its part.
    // A seal is covered by its part's seal dear too, a cast by dearer (SIGINT on the dearer one).
    if ((i.tell === 'charge' && researchOfRef(s, ref) >= TIER.mastered) || named(s, (w) => (isBeat(i) ? coversBeat(w, p) || names(s, w, ref) : w.id === 'anytell' || (i.tell === 'cast' && w.id === 'dearer') || (names(s, w, ref) && ['tell', 'pretell', ...(i.tell === 'seal' ? ['sealdear'] : [])].includes(w.cond))))) continue;
    out.set(p.id, { key: `part:${p.id}`, kind: 'tell', part: p.id, name: p.name, tell: i.name });
  }
  return [...out.values()];
}
// A routine you made or confirmed (a preset picked, a handler added or edited, Confirm pressed): only its fights throw.
export const confirmed = (s, body) => !!programOf(s).routines[body]?.confirmed;
const progE = (e) => (e.program ||= { thrown: {}, played: {}, cued: false });
// The exceptions now: uncovered, less the parts you've acted on (the program takes those back). None while it's off.
export const exceptionsOf = (s) => (live(s) && active(s) ? uncovered(s).filter((x) => !x.part || !progE(s.encounter).played[x.part]) : []);
// An exception nobody answered for ROUTINES.lapse cycles: still marked, but the rotation plays its part (looking away is
// never fatal). A whole fight (a boss) never lapses.
export const lapsed = (s, x) => !!x.part && !x.sync && active(s) && progE(s.encounter).thrown[x.key] !== undefined && s.encounter.cycle - progE(s.encounter).thrown[x.key] >= ROUTINES.lapse;
export const wholeFight = (s) => exceptionsOf(s).some((x) => x.kind === 'fight');
export const yoursNow = (s) => new Set(exceptionsOf(s).map((x) => x.part).filter(Boolean));
// Say each new exception once (the log line, in the exception colour); the first one in a fight carries the cue.
export function noteExceptions(s) {
  if (!live(s) || !active(s)) return false;
  const P = progE(s.encounter), xs = exceptionsOf(s).filter((x) => !P.thrown[x.key]);
  if (!xs.length) return false;
  for (const x of xs) P.thrown[x.key] = s.encounter.cycle;
  const what = (x) => (x.kind === 'fight' ? `the whole fight (${x.name})` : x.kind === 'tell' ? `the ${x.name} (${x.tell})` : x.kind === 'lever' ? `the ${x.name} (${LEVERS[x.lever]?.label || x.lever})` : `the ${x.name}`);
  const names = xs.map(what), list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  emit(s, 'exception', `${EXCEPTION.label} · ${EXCEPTION.phrase}: ${list}.`, { target: xs.find((x) => x.part)?.part || null, exception: xs.map((x) => x.key), kind: xs[0].kind, cue: !P.cued });
  P.cued = true;
  return true;
}
// You acted on a part that was yours (combat.mjs playerPhase, your typed command): the program takes it from here.
function acted(s, q) {
  const T = s.encounter?.test?.cur;
  if (T) { T.line = -1; T.text = q.target ? `${q.ability} ${q.target}` : q.ability; } // a cycle you took yourself
  if (!q?.target || !live(s) || !active(s)) return;
  if (exceptionsOf(s).some((x) => x.part === q.target && !x.sync)) progE(s.encounter).played[q.target] = s.encounter.cycle; // a sync-only part stays yours
}

// ---------- a cycle ----------
// Is a program running your fights? (The browser installs it; a bot crewmate never has one, a co-op player seated as a
// crewmate brings their own (crew.mjs m.seat, coop.mjs); it opens at level 5.)
export const live = (s) => !!hooks.program && (!s?.who || !!s?.seat) && unlocked(s) && programsOf(s).on;
// What the program does when the timer runs out: { text, handler } (handler: its index, or -1 for the rotation), or
// { hold } when nothing is left for it (only parts that are yours, or a boss: the whole fight). null when it's off.
export function decide(s, all = false) {
  if (!live(s) || !active(s)) return null;
  const xs = exceptionsOf(s), mine = new Set(xs.filter((x) => !lapsed(s, x)).map((x) => x.part).filter(Boolean));
  if (xs.some((x) => x.kind === 'fight')) return { hold: true, whole: true, exceptions: xs, part: null };
  if (livingParts(s).every((p) => mine.has(p.id))) return { hold: true, exceptions: xs, part: xs.find((x) => mine.has(x.part))?.part || null };
  const body = playBody(s);
  return without(s, mine, () => {
    const st = all ? {} : null;
    let pick = null;
    // The first line whose conditions hold and whose move can act plays it; a line that can't act passes.
    for (const L of runLines(s, body)) {
      const m = lineMove(s, L, body);
      if (m.st) { if (st) st[L.n] = m; continue; }
      if (pick) { st[L.n] = { st: 'waits', behind: pick.n }; continue; }
      pick = { n: L.n, m };
      if (!st) break;
      st[L.n] = { st: 'fired' };
    }
    const out = pick ? { text: pick.m.text, handler: pick.n - 1, line: pick.n, ...(pick.m.armor && pick.m.armor !== 'through' ? { armor: pick.m.armor } : {}) } : { text: rotation(s), handler: -1, line: 0 };
    if (st) out.st = st;
    return out;
  });
}
// The same, for the board: nothing it reads may move the game's dice or log.
export function preview(s) {
  if (!live(s) || !active(s)) return null;
  const e = s.encounter, key = previewKey(s);
  if (cache.e === e && cache.key === key) return cache.out;
  const rng = s.rng, serial = s.serial, logs = s.logs.length;
  let out = null;
  try { out = decide(s); } catch { out = null; } finally { s.rng = rng; s.serial = serial; s.logs.length = logs; }
  if (out && !out.hold) out.target = toIntent(s, out.text).target || null;
  Object.assign(cache, { e, key, out });
  return out;
}
const cache = { e: null, key: '', out: null };
const previewKey = (s) => { const e = s.encounter; return `${e.cycle}:${s.serial}:${e.queue?.text || ''}:${JSON.stringify(e.program?.played || {})}`; };
// The script now, a row a line (the board's pips, r13-fight-move B): what each line would do this cycle, read the way
// the sample fight's verdicts are. why: fired, when (its conditions don't hold), yours (it names a part that's yours),
// cooling (left: cycles left), spent, locked, target (nothing to hit), blocked (msg), below (a line above fires), lock,
// ram, error. No dice, no log; cached on preview's key. null when the program is off.
export function stackNow(s) {
  if (!live(s) || !active(s)) return null;
  const e = s.encounter, key = previewKey(s);
  if (stack.e === e && stack.key === key) return stack.out;
  const rng = s.rng, serial = s.serial, logs = s.logs.length;
  let d = null;
  try { d = decide(s, true); } catch { d = null; } finally { s.rng = rng; s.serial = serial; s.logs.length = logs; }
  const v = e.virus, mine = exceptionsOf(s).filter((x) => x.part && !lapsed(s, x)).map((x) => refOf(v, part(s, x.part) || { id: x.part }));
  const yours = (L) => lineNames(L).some((w) => w.kind === 'part' && mine.some((ref) => sameRef(s, ref, w.ref)));
  const rows = scriptOf(s, playBody(s)).rules.map((L) => {
    const r = { n: L.n, text: L.text };
    if (L.state === 'lock') return { ...r, why: 'lock', msg: L.lock };
    if (L.state === 'ram' || L.state === 'error') return { ...r, why: L.state };
    if (L.state === 'dead') return { ...r, why: 'below', by: L.deadBy };
    const x = d?.st?.[L.n];
    if (!x) return { ...r, why: d?.hold ? 'yours' : 'below' };
    if (x.st === 'fired') return { ...r, why: 'fired' };
    if (x.st === 'waits') return { ...r, why: 'below', by: x.behind };
    if (x.st === 'false') return { ...r, why: yours(L) ? 'yours' : 'when' };
    const id = (L.plays ||= lineHandler(L)).h.do;
    if (/ cooling$/.test(x.why)) return { ...r, why: 'cooling', left: readyIn(s, id) || 1 };
    if (/ spent$/.test(x.why)) return { ...r, why: 'spent' };
    if (x.why === 'nothing to hit') return { ...r, why: 'target' };
    return { ...r, why: /lock|shield/i.test(x.why) ? 'locked' : 'blocked', msg: x.why };
  });
  const out = { rows, line: d && !d.hold ? d.line : null };
  Object.assign(stack, { e, key, out });
  return out;
}
const stack = { e: null, key: '', out: null };
// The engine's hook (combat.mjs playerPhase): the move, or a hold with its line.
function programHook(s) {
  if (live(s) && active(s)) noteExceptions(s);
  const T = s.encounter?.test?.cur;
  if (T) { const rng = s.rng, serial = s.serial, logs = s.logs.length; try { T.st = decide(s, true)?.st || {}; } catch { T.st = {}; } finally { s.rng = rng; s.serial = serial; s.logs.length = logs; } }
  const d = decide(s);
  if (T) { T.line = d && !d.hold ? d.line : 0; T.text = d?.hold ? 'hold' : d?.text || ''; }
  if (!d) return null;
  if (!d.hold) return d;
  const P = progE(s.encounter);
  P.held = (P.held || 0) + 1;
  if (P.held % ROUTINES.recue === 0) emit(s, 'exception', `${EXCEPTION.label} · still yours: ${d.whole ? 'the whole fight' : `the ${part(s, d.part)?.name || 'part'}`}.`, { target: d.part, exception: [], kind: d.whole ? 'fight' : 'part', cue: true, again: true }); // the cue again every ROUTINES.recue held cycles
  return { hold: true, part: d.part, type: 'hold', message: d.whole ? '⟳ Nothing fired: this fight is yours to play.' : `⟳ Nothing fired: ${EXCEPTION.phrase} for what is left.` };
}

// ---------- the rails ----------
// Auto jack-out: on a run, crossing your line jacks you out with your pack (in a fight, the emergency jack out).
export function railCheck(s) {
  const r = rails(s), run = s.run;
  if (!r.jackOut || !run || s.who || !unlocked(s)) return false;
  const max = run.max || maxSignal(s), pct = max ? (run.integrity / max) * 100 : 100;
  const was = run.railAt;
  run.railAt = pct;
  // In a fight, the hits the board shows landing while a jack-out runs (CONFIG.jackOut.cycles) count too: it trips before
  // they'd take you under the line, so it leaves in time.
  const fore = active(s) && s.encounter.mode === 'run' && !s.encounter.leaving && pct >= r.jackOut && was !== undefined && was >= r.jackOut && max ? ((run.integrity - forecast(s)) / max) * 100 : pct;
  if (was === undefined || was < r.jackOut || fore >= r.jackOut || run.integrity <= 0) return false; // only a crossing (a run you start under it never trips)
  if (active(s) && s.encounter.mode === 'run') {
    return startLeave(s, `AUTO JACK OUT: Integrity under ${r.jackOut}%.`);
  }
  if (active(s)) return false;
  emit(s, 'rail', `AUTO JACK OUT: Integrity under ${r.jackOut}%.`, { rail: 'jackout' });
  hooks.jackOut?.(s);
  return true;
}
// The damage the board shows landing on you before a jack-out could finish, less your shield.
export const forecast = (s) => Math.max(0, intents(s, CONFIG.jackOut.cycles).filter((i) => !i.hidden && !i.tell && i.col < CONFIG.jackOut.cycles && (i.effect === 'damage' || i.hit)).reduce((n, i) => n + (i.effect === 'damage' ? i.amount || 0 : i.hit || 0), 0) - (s.encounter.shield || 0));
// Stop before danger: what a walk won't step into on its own (an elite, a boss, the Resident, a vault guard, still up).
export function dangerous(s, room) {
  return !!room && ROUTINES.danger.includes(room.kind) && isUp(s, room);
}
export function walkStop(s, room) {
  if (!unlocked(s) || !rails(s).danger || !dangerous(s, room)) return false;
  const label = room.kind === 'core' ? 'the Resident' : room.kind === 'boss' ? 'a boss' : room.kind === 'guard' ? 'a vault guard' : 'an elite';
  if (s.rooms) s.rooms.stop = { room: room.id, why: 'danger' }; // the Door (away.mjs): held until you act
  emit(s, 'rail', `Stopped before ${room.path}: ${label} holds it. Walk in when you're ready.`, { rail: 'danger', room: room.id, door: true });
  return true;
}

// ---------- the command ----------
// program [<virus>] · program on|off · program [<virus>] add <sentence> · set <n> <sentence> · move <n> <to> ·
// remove <n> · clear · undo · preset <id> · confirm · armor on|off · test [1–3] · bench · program jackout off|10–50 ·
// program danger on|off · program cues on|off. A virus named picks it (the Program page opens on it); with none, the
// one picked last (focusBody). A sentence is said back in its own words (routine-lang.mjs canon).
const listed = (lines) => lines.map((x, i) => `${i + 1}. ${x}`).join(' ');
// The page's edits: the routine's lines as typed (an error stays on its line, which never runs). Makes the routine yours.
export function writeLines(s, body, lines) {
  const R = routineOf(s, body), next = lines.map((x) => String(x).replace(/\s+$/, ''));
  while (next.length && !next.at(-1).trim()) next.pop();
  if (next.length === R.lines.length && next.every((x, i) => x === R.lines[i])) return false;
  R.lines = next;
  delete R.undo;
  if (R.confirmed !== false) R.confirmed = true;
  return true;
}
export function programCommand(s, text) {
  if (!unlocked(s)) return warn(s, LOCKED);
  const raw = text.trim().split(/\s+/);
  let [, verb = '', ...args] = raw;
  const P = programsOf(s);
  if (isBody(verb)) { P.focus = verb; [verb = '', ...args] = args; }
  const body = focusBody(s), R = routineOf(s, body), L = R.lines, name = bodyName(body), budget = ramFor(s, body);
  const n = (x) => { const i = Number(x) - 1; return Number.isInteger(i) && i >= 0 && i < L.length ? i : -1; };
  // A sentence, read: its own words, or the error that stops it (a lock still goes in: it never runs until it opens).
  const read = (words) => {
    const C = compile(s, body, [words.join(' ')]).lines[0];
    if (C.kind === 'blank') return { err: 'Say a line: Overload the Encryptor when it is on the board.' };
    const said = canon(C);
    return said == null ? { err: C.errs.find((e) => !e.lock)?.msg || 'That line can\'t run.' } : { said, lock: C.lock };
  };
  const after = (i) => { const C = scriptOf(s, body).lines[i]; return C?.state === 'lock' ? ` Locked: ${C.lock}.` : C?.state === 'ram' ? ' Out of RAM: it never runs.' : C?.state === 'dead' ? ` Never reached: line ${C.deadBy} plays every cycle.` : ''; };
  const edited = () => { delete R.undo; if (R.confirmed !== false) R.confirmed = true; };
  if (!verb) return emit(s, 'info', `${programName(s)} program: ${P.on ? 'on' : 'off'}. ${name}: ${ramUsed(s, body)}/${budget} RAM, break ◆ first ${armorFirst(s, body) ? 'on' : 'off'}. ${L.length ? listed(L) : 'No lines: my moves play.'}`);
  if (verb === 'on' || verb === 'off') { P.on = verb === 'on'; return emit(s, 'info', `Program ${verb}.${P.on ? '' : ' The timer repeats your last hit again.'}`); }
  if (verb === 'jackout') {
    const v = args[0] === 'off' ? 0 : Number(String(args[0]).replace('%', ''));
    if (!ROUTINES.jackOut.includes(v)) return warn(s, 'program jackout off, 10, 20, 30, 40 or 50.');
    P.rails.jackOut = v;
    if (s.run) delete s.run.railAt;
    return emit(s, 'info', v ? `Auto jack-out at ${v}% Integrity.` : 'Auto jack-out off.');
  }
  if (verb === 'cues') { if (!['on', 'off'].includes(args[0])) return warn(s, 'program cues on or off.'); P.rails.cues = args[0] === 'on'; return emit(s, 'info', `Cues ${args[0]}.`); }
  if (verb === 'danger') { if (!['on', 'off'].includes(args[0])) return warn(s, 'program danger on or off.'); P.rails.danger = args[0] === 'on'; return emit(s, 'info', `Stop before danger ${args[0]}.`); }
  if (verb === 'bench') {
    if (!benchable(body)) return warn(s, `${name} can't be benchmarked.`);
    if (active(s)) return warn(s, BENCH_BUSY);
    const b = R.bench = benchmark(s, body);
    return emit(s, 'bench', `Benchmark, ${name} ×${b.n}: won ${b.wins}, ${b.cycles} cycles to kill, ${b.lost}% Integrity lost${b.asked ? `, ${b.asked} left a part to you` : ''}.`, { body, ...b });
  }
  // test: the sample fight against build 1–3 (the page plays it as a practice fight; here, its result).
  if (verb === 'test') {
    const k = args[0] ? Number(args[0]) - 1 : 0;
    if (!(k >= 0 && k < SAMPLE.seeds.length)) return warn(s, 'program test 1, 2 or 3.');
    if (!benchable(body)) return warn(s, `${name} has no sample fight.`);
    if (active(s)) return warn(s, TEST_BUSY);
    const tr = sampleFight(s, body, k);
    return emit(s, 'info', tr ? `test ${body} · build ${k + 1}: ${tr.name} · ${tr.result ? (tr.result.win ? `won in ${tr.result.cycles} cycles` : 'lost') : `${tr.cyc.length}+ cycles`} · Integrity 100% → ${tr.end}% · your lines played ${tr.played} of ${tr.cyc.length} cycles.` : `${name} has no sample fight.`);
  }
  if (verb === 'add') {
    const x = read(args);
    if (x.err) return warn(s, x.err);
    const at = L.findIndex((y) => /^\s*otherwise\b/i.test(y)), i = at < 0 ? L.length : at;
    L.splice(i, 0, x.said); edited();
    return emit(s, 'info', `${name}, line ${i + 1}: ${x.said}${after(i)}`);
  }
  if (verb === 'set') {
    const i = n(args[0]);
    if (i < 0) return warn(s, `No line ${args[0] || ''}.`.replace(' .', '.'));
    const x = read(args.slice(1));
    if (x.err) return warn(s, x.err);
    L[i] = x.said; edited();
    return emit(s, 'info', `${name}, line ${i + 1}: ${x.said}${after(i)}`);
  }
  if (verb === 'move') {
    const i = n(args[0]), to = Number(args.at(-1)) - 1, j = Math.max(0, Math.min(L.length - 1, to));
    if (i < 0 || !Number.isInteger(to)) return warn(s, 'program move <n> <to>.');
    const [x] = L.splice(i, 1);
    L.splice(j, 0, x); edited();
    return emit(s, 'info', `${name}: line ${i + 1} is now line ${j + 1}.`);
  }
  if (verb === 'remove') { const i = n(args[0]); if (i < 0) return warn(s, `No line ${args[0] || ''}.`.replace(' .', '.')); L.splice(i, 1); edited(); return emit(s, 'info', `${name}: line ${i + 1} removed.`); }
  if (verb === 'clear' || (verb === 'preset' && args[0] === 'rotation')) {
    if (L.length && !presetNow(s, body)) R.undo = [...L];
    L.length = 0;
    R.confirmed = true;
    return emit(s, 'info', `${name}: no lines, my moves play.`);
  }
  if (verb === 'preset') {
    const p = presetsFor(s, body).find((x) => x.id === args[0]);
    if (!p) return warn(s, `No preset ${args[0] || ''} for ${name}. Try: ${['rotation', ...presetsFor(s, body).map((x) => x.id)].join(', ')}.`);
    if (L.length && !presetNow(s, body)) R.undo = [...L]; // your own lines: program undo brings them back
    L.splice(0, L.length, ...p.lines);
    delete R.armor; // a ready-made routine comes with Break ◆ first on
    R.confirmed = true;
    return emit(s, 'info', `${name}: ${p.name}.${R.undo ? ' program undo brings your own back.' : ''}`);
  }
  // Break ◆ first: a setting of the routine, not a line, so it doesn't make the routine yours (exceptions stay as they were).
  if (verb === 'armor') {
    if (!['on', 'off'].includes(args[0])) return warn(s, 'program [virus] armor on or off.');
    if (args[0] === 'on') { if (R.armor === false && ramUsed(s, body) + ROUTINES.armorRam > budget) return warn(s, `That needs ${ramUsed(s, body) + ROUTINES.armorRam} RAM. ${name} has ${budget}.`); delete R.armor; } else R.armor = false;
    return emit(s, 'info', `${name}: break ◆ first ${args[0]}.`);
  }
  if (verb === 'confirm') {
    if (args[0] === 'off') { R.confirmed = false; return emit(s, 'info', `${name}: exceptions off. My moves play every part it has no line for.`); }
    R.confirmed = true;
    return emit(s, 'info', `${name}: routine confirmed. A part it doesn't cover is yours to play.`);
  }
  if (verb === 'undo') {
    if (!R.undo) return warn(s, `Nothing to undo for ${name}.`);
    L.splice(0, L.length, ...R.undo);
    delete R.undo;
    R.confirmed = true;
    return emit(s, 'info', `${name}: your own lines are back.`);
  }
  return warn(s, 'program [virus] [on|off|add|set|move|remove|clear|preset|undo|confirm|armor|test|bench|jackout|danger|cues].');
}


// Install: the browser's fights run your program (app.js). Tests install it too.
// ---------- the benchmark ----------
// Your program alone against a virus's builds at your level (seeds 1 to n: its parts, mutations and part counts as a
// fight would roll them), on a copy of your save, no rails: the fights the balance harness runs. Wins, the average
// cycles a win takes, the Integrity lost (a loss: all of it; a fight past benchCycles is a loss), and how many fights left
// a part to you (asked: held for you, as looked away, until it lapses). The result keeps the routine it measured (sig):
// edit it and the result shows as stale.
const BENCH_HOOKS = ['stepped', 'runWon', 'flee', 'jackOut', 'crewEngage', 'crewTurns', 'crewMates', 'crewAll', 'crewAllies', 'crewGuests']; // stepped: the browser's cycles play out in beats; a bench run plays them at once
export const BENCH_BUSY = 'Finish the current fight first: the benchmark runs between fights.';
export const benchable = (body) => ['family', 'strain', 'guard'].includes(groupOf(body)) && !ROOM_FAMILIES[body];
export const benchSig = (s, body) => JSON.stringify([routineOf(s, body).lines, armorFirst(s, body), hackerLevel(s), ramFor(s, body)]);
// One fight at a time (benchRun(...).step()), so the page can run it in slices with a bar filling (app.js); benchmark()
// runs them all at once. A routine you made plays as it would with you away: a part left to you is held until it
// lapses (ROUTINES.lapse), then the rotation plays it.
export function benchRun(s, body, n = ROUTINES.bench, lines = null) {
  const level = hackerLevel(s), base = benchCopy(s);
  const P = programsOf(base);
  if (lines) routineOf(base, body).lines = [...lines]; // another routine's words (the ledger's Rotation: none)
  P.on = true; P.focus = body; P.rails = { ...P.rails, jackOut: 0, danger: false };
  const runs = [];
  let seed = 0;
  const step = () => {
    if (seed >= n) return false;
    seed++;
    const keep = BENCH_HOOKS.map((k) => hooks[k]);
    BENCH_HOOKS.forEach((k) => { hooks[k] = null; }); // a bench run has no folders, no trace, no crew and no exit
    try {
      const c = structuredClone(base);
      c.run = { loc: 'bench', cwd: '/', integrity: maxSignal(c), max: maxSignal(c), pack: [], visited: ['/'] };
      if (!benchFight(c, body, seed, level)) return true;
      runCommand(c, 'engage');
      c.encounter.paused = false; // an attention fight's wait: the bench presses on
      let asked = false;
      for (let k = 0; k < ROUTINES.benchCycles && active(c); k++) {
        asked ||= uncovered(c).length > 0;
        resolveCycle(c);
      }
      const r = c.reports.at(-1), win = r?.result === 'victory' && !active(c);
      runs.push({ asked, win, cycles: r?.cycles || ROUTINES.benchCycles, lost: win ? Math.max(0, Math.round(((c.run.max - c.run.integrity) / c.run.max) * 100)) : 100 });
    } finally { BENCH_HOOKS.forEach((k, i) => { hooks[k] = keep[i]; }); }
    return seed < n;
  };
  const result = () => {
    const won = runs.filter((r) => r.win), avg = (xs) => (xs.length ? Math.round((xs.reduce((a, x) => a + x, 0) / xs.length) * 10) / 10 : 0);
    return { n: runs.length, wins: won.length, asked: runs.filter((r) => r.asked).length, cycles: avg(won.map((r) => r.cycles)), lost: Math.round(avg(runs.map((r) => r.lost))), sig: benchSig(s, body) };
  };
  return { step, result, done: () => seed >= n, at: () => seed, n };
}
export function benchmark(s, body, n = ROUTINES.bench) {
  const b = benchRun(s, body, n);
  while (b.step());
  return b.result();
}
// ---------- the sample fight ----------
// The Program page's run (docs/routines.md 1): the routine alone against build 1, 2 or 3 of the virus at your level
// (seeds SAMPLE.seeds), 30 cycles at most, on a copy of your save, on the real engine with the quiet hooks off. Each
// cycle: the line that played (0: my moves), its move, each line's state (fired, waits behind a line above, false,
// blocked and why), what each part and you took. Cached on the words, the build, your level, bar and gear.
export const SAMPLE = { seeds: [3, 11, 7], cycles: 30 };
export const TEST_BUSY = 'Finish the current fight first: a test runs between fights.';
const sampled = new Map();
const gearKey = (s) => `${hackerLevel(s)}|${subOf(s)}|${barKeys(s).map((x) => x[1]).join(',')}|${maxSignal(s)}|${gearFx(s).map((x) => `${x.id}:${x.fx?.value ?? ''}`).join(',')}|${ramFor(s)}`;
// A copy of the save with nothing of the run, the fight or the logs: what a bench, a sample or a test plays on.
export const benchCopy = (s) => JSON.parse(JSON.stringify({ ...s, logs: [], reports: [], encounter: null, run: null, breach: null, crew: null }));
// Starts a fight against build seed of body on c (a copy) at level: as a fight would roll it.
export function benchFight(c, body, seed, level, opts = {}) {
  const g = groupOf(body);
  c.rng = (seed * 2654435761) >>> 0;
  if (g === 'guard') selectEncounter(c, body, seed, { mode: 'run', room: '/bench', level, quiet: true, ...opts });
  else selectEncounter(c, 'random', seed, { mode: 'run', room: '/bench', level, zone: true, quiet: true, ...opts, ...(g === 'strain' ? { strain: body } : { family: body }) });
  return c.encounter;
}
export function sampleFight(s, body, k = 0, lines = routineOf(s, body).lines) {
  if (!benchable(body)) return null;
  const key = `${body}|${k}|${armorFirst(s, body)}|${gearKey(s)}|${lines.join('\n')}`;
  if (sampled.has(key)) return sampled.get(key);
  const keep = BENCH_HOOKS.map((x) => hooks[x]), hook = hooks.program;
  BENCH_HOOKS.forEach((x) => { hooks[x] = null; });
  let out = null;
  try {
    const level = hackerLevel(s), c = benchCopy(s), P = programsOf(c);
    P.on = true; P.focus = body; P.rails = { ...P.rails, jackOut: 0, danger: false };
    const rt = routineOf(c, body);
    rt.lines = [...lines]; rt.confirmed = false; // the lines alone: nothing is left to you
    const mx = maxSignal(c);
    c.run = { loc: 'bench', cwd: '/', integrity: mx, max: mx, pack: [], visited: ['/'] };
    if (!benchFight(c, body, SAMPLE.seeds[k], level)) return null;
    runCommand(c, 'engage');
    c.encounter.paused = false;
    const e = c.encounter, parts = e.virus.parts.map((p) => ({ id: p.id, name: p.name, ref: refOf(e.virus, p) }));
    const cyc = [];
    let cur = null;
    hooks.program = (cc) => {
      const rng = cc.rng, serial = cc.serial, logs = cc.logs.length;
      let all = null;
      try { all = decide(cc, true); } catch { all = null; } finally { cc.rng = rng; cc.serial = serial; cc.logs.length = logs; }
      const d = programHook(cc);
      cur.st = all?.st || {};
      cur.line = d && !d.hold ? d.line : null;
      cur.text = d?.hold ? 'hold' : d?.text || '';
      return d;
    };
    for (let j = 0; j < SAMPLE.cycles && active(c); j++) {
      const hp = () => Object.fromEntries(e.virus.parts.map((p) => [p.id, Math.max(0, p.integrity)])), ar = () => Object.fromEntries(e.virus.parts.map((p) => [p.id, p.armor || 0]));
      cur = { n: e.cycle, st: {}, line: null, text: '', you0: c.run.integrity, hp0: hp(), ar0: ar() };
      resolveCycle(c);
      Object.assign(cur, { hp1: hp(), ar1: ar(), you1: c.run.integrity });
      for (const p of e.virus.parts) if (!parts.some((x) => x.id === p.id)) parts.push({ id: p.id, name: p.name, ref: refOf(e.virus, p) }); // a fragment, a copy
      cyc.push(cur);
    }
    const rep = c.reports.at(-1), over = !active(c);
    out = { name: e.virus.name, parts, cyc, youMax: c.run.max, played: cyc.filter((x) => x.line).length, end: Math.round(((cyc.at(-1)?.you1 ?? c.run.max) / c.run.max) * 100),
      result: over && rep ? { win: rep.result === 'victory', cycles: rep.cycles, lost: Math.round(((c.run.max - c.run.integrity) / c.run.max) * 100) } : null };
  } finally { BENCH_HOOKS.forEach((x, i) => { hooks[x] = keep[i]; }); hooks.program = hook; }
  if (sampled.size > 60) sampled.clear();
  sampled.set(key, out);
  return out;
}
// ---------- Test: a practice fight ----------
// The Program page's Test (docs/routines.md 1): a normal fight against a mob of the virus at your level, build k, on
// a copy of your save (benchCopy: nothing it gives or takes is kept; combat.mjs finish pays nothing for e.test, and
// research.mjs researches nothing). Your routine plays every cycle; you can take any cycle yourself. Its cycles are kept
// as a sample fight's are (testTrace), so the page can show its log when you come back.
export function startTest(s, body, k = 0) {
  if (!benchable(body) || active(s)) return null;
  const level = hackerLevel(s), c = benchCopy(s), P = programsOf(c);
  P.on = true; P.focus = body; P.rails = { ...P.rails, jackOut: 0, danger: false };
  const mx = maxSignal(c);
  c.run = { loc: 'bench', cwd: '/', integrity: mx, max: mx, pack: [], visited: ['/'] };
  if (!benchFight(c, body, SAMPLE.seeds[k], level)) return null;
  c.encounter.test = { body, k, cyc: [], parts: [] };
  runCommand(c, 'engage');
  c.encounter.paused = false; // no wait for your first move
  testOpen(c);
  return c;
}
const testSnap = (s) => { const e = s.encounter; return { hp: Object.fromEntries(e.virus.parts.map((p) => [p.id, Math.max(0, p.integrity)])), ar: Object.fromEntries(e.virus.parts.map((p) => [p.id, p.armor || 0])), you: defender(s)?.integrity ?? 0 }; };
function testOpen(s) {
  const T = s.encounter?.test;
  if (!T) return;
  const x = testSnap(s);
  T.cur = { n: s.encounter.cycle, st: {}, line: null, text: '', you0: x.you, hp0: x.hp, ar0: x.ar };
}
function testClose(s) {
  const T = s.encounter?.test, c = T?.cur;
  if (!c) return;
  const x = testSnap(s);
  Object.assign(c, { you1: x.you, hp1: x.hp, ar1: x.ar });
  for (const p of s.encounter.virus.parts) if (!T.parts.some((y) => y.id === p.id)) T.parts.push({ id: p.id, name: p.name, ref: refOf(s.encounter.virus, p) });
  if (c.line !== null || c.text) T.cyc.push(c);
  T.cur = null;
}
// The test's record as a sample fight's trace (routines-view.mjs draws it on the page).
export function testTrace(s) {
  const e = s.encounter, T = e?.test;
  if (!T) return null;
  const rep = s.reports.at(-1), over = !active(s), max = s.run?.max || maxSignal(s);
  return { name: e.virus.name, parts: T.parts, cyc: T.cyc, youMax: max, played: T.cyc.filter((x) => x.line > 0).length, end: Math.round(((s.run?.integrity ?? max) / max) * 100),
    result: over && rep && e.phase !== 'active' ? { win: rep.result === 'victory', cycles: rep.cycles, lost: Math.round(((max - (s.run?.integrity ?? 0)) / max) * 100) } : null, test: { body: T.body, k: T.k } };
}

// What one line did in a sample fight: { cls, mark, short, extra, text } (the page's side column, status bar and title).
const ranges = (ns) => { const out = []; for (const n of ns) { const r = out.at(-1); if (r && n === r[1] + 1) r[1] = n; else out.push([n, n]); } return out.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(', '); };
export function verdictOf(L, tr) {
  if (!L || L.kind === 'blank') return null;
  const one = (cls, mark, short, extra = '') => ({ cls, mark, short, extra, text: `${short}${extra ? `; ${extra}` : ''}`.replace(/([^.?!])$/, '$1.').replace(/^./, (c) => c.toUpperCase()) });
  if (L.state === 'error') return one('err', '!', (L.errs.find((e) => !e.lock)?.msg || 'this line can\'t run').replace(/\.$/, ''));
  if (L.state === 'lock') return one('lock', 'lock', `locked: ${L.lock.replace(/\.$/, '')}`);
  if (L.state === 'dead') return one('dead', '·', `never reached: line ${L.deadBy} plays every cycle`);
  if (L.state === 'ram') return one('ram', 'R', 'out of RAM: never runs');
  if (!tr) return { cls: 'none', mark: '', short: '', extra: '', text: '' };
  const fired = [], why = {}, waits = {}, held = [];
  for (const c of tr.cyc) {
    const x = c.st[L.n];
    if (!x) continue;
    if (x.st !== 'false') held.push(c.n);
    if (x.st === 'fired') fired.push(c.n);
    if (x.st === 'blocked') (why[x.why] ||= []).push(c.n);
    if (x.st === 'waits') (waits[x.behind] ||= []).push(c.n);
  }
  const extra = [...Object.entries(why).map(([w, ns]) => `${w} on ${ranges(ns)}`), ...(L.kind === 'else' ? [] : Object.entries(waits).map(([k, ns]) => `waited for line ${k} on ${ranges(ns)}`))].join(' · ');
  if (fired.length) return { ...one('fired', '●', `fired on ${ranges(fired)}`, extra), fired };
  if (held.length) return one('never', '○', `true on ${ranges(held)}, never fired`, extra);
  return one('never', '○', L.kind === 'else' ? 'never needed' : 'never true in this fight');
}

// The page's bench while it runs in slices: { body, at, n } (routines-view.mjs draws its bar).
export const benching = { body: null, at: 0, n: 0 };
export const benchOf = (s, body) => { const b = routineOf(s, body).bench; return b ? { ...b, stale: b.sig !== benchSig(s, body) } : null; };

// ---------- cues ----------
// Sounds that say when to look back, while your program plays (its move was the last one: you're away) and Cues are on:
// a tell landing on you, your Integrity crossing under ROUTINES.cueLow, an item of yellow rarity or better dropping. The
// elite ahead and a run's end already have their own (the rails, the loss). Each is its own voice (app.js plays it).
export const CUES = {
  tell: { voice: 'chime-tell', name: 'A tell lands' }, // the Chime (cues.mjs): one bell struck twice,
  low: { voice: 'chime-low', name: `Integrity under ${Math.round(ROUTINES.cueLow * 100)}%` }, // falling,
  drop: { voice: 'chime-drop', name: 'A rare drop' }, // climbing
};
const RARE = new Set(['custom', 'zeroday', 'indemnified']);
const landedIn = (e) => Object.values(e?.metrics?.tells || {}).reduce((n, x) => n + (x.landed || 0), 0);
export function cuesOf(s, events) {
  if (!unlocked(s) || s.who) return [];
  const P = programsOf(s), out = new Set();
  for (const ev of events) {
    if (ev.who) continue;
    if (ev.type === 'resolved' && ev.auto !== 'daemon') P.away = ev.auto === 'program';
    else if (ev.type === 'hold' && ev.auto === 'program') P.away = true;
    else if (ev.type === 'drop' && P.away && (RARE.has(ev.rarity) || ev.set || ev.item?.unique)) out.add('drop');
  }
  const e = s.encounter, d = active(s) ? defender(s) : null;
  if (e) {
    const x = progE(e), n = landedIn(e);
    if (n > (x.landed || 0) && P.away) out.add('tell');
    x.landed = n;
  }
  if (d?.max) {
    const pct = d.integrity / d.max, was = P.cueAt ?? 1;
    if (P.away && was >= ROUTINES.cueLow && pct < ROUTINES.cueLow && d.integrity > 0) out.add('low');
    P.cueAt = pct;
  } else delete P.cueAt;
  return P.on && P.rails.cues && live(s) ? [...out] : [];
}

// An attention fight (docs/routines.md 2): an elite, the hunter, a feud or a bounty. With your program on, it waits at
// its start for your first move (any order resumes it); from then the program plays any cycle you leave.
export function attentionOf(s) {
  const e = s.encounter, v = e?.virus;
  if (!v || v.boss || v.raid) return null;
  return v.elite ? 'an elite' : e.rooms?.as === 'hunter' ? 'the hunter' : e.attention ? `a ${e.attention}` : null;
}
function programBoot(s) {
  if (s.who || !live(s) || !active(s) || s.encounter.paused) return;
  const why = attentionOf(s);
  if (!why) return;
  s.encounter.paused = true;
  progE(s.encounter).waits = true;
  emit(s, 'rail', `${s.encounter.virus.name} is ${why}: it waits for your first move.`, { rail: 'wait' });
}
export function installPrograms() {
  hooks.programBoot = programBoot;
  hooks.program = programHook;
  hooks.programCycle = (s) => { if (s.who) return; if (s.encounter?.test) { testClose(s); testOpen(s); } noteExceptions(s); railCheck(s); };
  hooks.testEnd = (s) => testClose(s);
  hooks.programActed = acted;
  hooks.railCheck = railCheck;
  hooks.walkStop = walkStop;
}
hooks.programCommand = programCommand; // the command works anywhere the engine runs; the program only once installed
