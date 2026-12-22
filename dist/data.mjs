// BLACKBOX rules data. Every tunable number lives here; see GAME_RULES.md.
// Subclasses (level 10) live in dist/classes/<class>.data.mjs and join ABILITIES and ARCHETYPES below.
import * as BREAKER_SUBS from './classes/breaker.data.mjs';
import * as BASTION_SUBS from './classes/bastion.data.mjs';
import * as INFILTRATOR_SUBS from './classes/infiltrator.data.mjs';
import * as OPERATOR_SUBS from './classes/operator.data.mjs';
const CLASS_DATA = { breaker: BREAKER_SUBS, bastion: BASTION_SUBS, infiltrator: INFILTRATOR_SUBS, operator: OPERATOR_SUBS };
// Viruses are built from genes (genes.mjs) and written by authors (authors.mjs): docs/genome.md.
import { GENES, partGenes, compatible, MECH_GENES, CLASHES } from './genes.mjs';
import { PARTS, rollParts, roleOf, ratchetSpan, along as alongParts, echoOn } from './parts.mjs';
import { rollExe, makeExe, EXE, EXE_ROLL } from './exe.mjs';
import { crewOf, buildAuthor, bossAuthor } from './authors.mjs';
import { levelCap, floorCap } from './demo.mjs';

export const CONFIG = {
  // Heals you cast keep this share of the level line's growth (levelLine) and all of the lift above it, off your own
  // line (docs/scaling.md step 2): no item stat fills a heal; Restore adds to them.
  healLevel: 0.5,
  cycleMs: 8000, // default; players pick a speed below
  speeds: { relaxed: 12000, normal: 8000, fast: 5000 },
  // Server
  scramble: { chance: 0.25, self: 0.5 }, // Ghostroot's Scrambler: while you're Scrambled, each attack may hit you instead, at half
  // Level gap, WoW-style, from the first level up: something above you takes 5% less from you a level (never under
  // 40%) and hits you 6% harder, on top of its own level's numbers, so +1 costs more, +3 is a coin flip and +5 a loss.
  // Below you, a little the other way (3% a level, up to +15% dealt / −30% taken).
  gap: { dealt: 0.05, taken: 0.06, floor: 0.4, below: 0.03 },
  phaseBounce: 0.15, // Flicker: 15% of your command's hit on an out-of-phase part bounces back at you
  enrage: 1.3, // Bricker: a part under half Integrity hits this much harder
  linked: 0.33, // Linked parts (v2+): the share of a broken part's hit its survivor takes on (a half broke Breakers on v2 Ghostroots)
  startingCredits: 0, // you start broke: caches, kills and contracts pay
  // Topping up: Integrity rests back for free, or you pay to have it full now. The price is for a full bar at your
  // class level; less missing costs less (at least 1).
  topUp: [8, 1.5], // [base, per level]
  // Crits: your hits crit at baseCrit% (+ Crit from protocols) for ×1.5. Enemy damage attacks
  // crit at enemyCrit (from enemy level 3; a brand-new server never sees one).
  baseCrit: 5,
  enemyCrit: 0.1,
  // Misses, Classic-style: against a same-level target, 5% of damaging hits miss; each level
  // the target is above you adds 1%, each level below takes 1% off (never under 0). Your
  // Accuracy (and the defender's Evasion) adjust it. A miss still spends the cooldown. Resists: a part above
  // you resists your delays, stuns, jams and statuses resist% a level (Accuracy doesn't help), cooldown spent too.
  misses: true,
  baseMiss: 5,
  maxMiss: 60,
  resist: 10, // % a level a part above you resists your delays and statuses (combat.mjs resistChance)
  maxResist: 75,
  // Power: every level, players' and enemies' numbers grow this much, compounding (level 1 = the base numbers),
  // so a mob a few levels below you is clearly weaker and one ten below is trivial (docs/scaling.md).
  powerPerLevel: 0.06,
  // The level line: 4% a level, linear, the curve the game's flat numbers were tuned on. What grows only partly with
  // level (gear's edge: gear.mjs ITEM_CURVE) is measured on it, and lift()
  // carries it up to power().
  levelLine: 0.04,
  // Gear carries your power (docs/scaling.md step 2): your own numbers (skill damage, base Integrity, heals, shields) grow
  // with power() to level ownFrom (the first levels play as they did), then ownPerLevel a level; mobs keep compounding.
  // Item stats that stand in for what level no longer gives (gear.mjs FILLS) are × gearFill at their item level
  // ([level, fill] points, linear between), so a fight at your level in its blues costs what it did.
  ownPerLevel: 0,
  ownFrom: 6,
  // WoW's coefficients (combat.mjs gearDamage, gearTick): gear Damage counts in full on a skill hit of damageRef (Spike's)
  // and on a burn tick or helper hit of tickRef, Payload on a tick of dotRef, all at your level; a bigger hit gets more of
  // it, a smaller one less. A typical 14 tick takes about a third of Damage's share and half of Payload's, so a burn or
  // helper class gains about the share of its damage from gear a skill-hit one does (docs/scaling.md).
  damageRef: 25,
  tickRef: 50,
  dotRef: 28,
  gearReq: 3, // an item loads from this many levels under its own (gear.mjs reqLevel)
  // Smooth, no step at a floor's edge (WoW's way: the last floor's best carries you into the next): each floor's middle
  // keeps the share of a mob it had on average under the floor tiers (save v68 refills on it).
  gearFill: [[6, 1], [9.5, 1.96], [15.5, 2.3], [21.5, 3.14], [27.5, 3.79], [33.5, 4.27], [39.5, 4.84], [45.5, 5.35], [50, 5.73]],
  // Depth: mobs take mob a floor on top of power, compounding, spread smoothly over the levels (mobPower): none to
  // level 6, one step by floor 2's middle (9.5), then a sixth of a step a level.
  floorStep: { mob: 0.15 },
  // Enemy parts are tougher than one or two of your hits: fights run long enough that attacks
  // land, so gear and planning are what keep you standing.
  partToughness: 1.7,
  // Enemy hits also grow a little faster than your power, level by level: your kit and talents
  // keep up only if your gear and services do.
  enemyRamp: 0.03,
  // The monster pass (friction.mjs): fights on your Integrity (runs, SPRAWL-00, rogue servers) are
  // tuned against the gear you're likely to have, so a level is a grind until an item lands.
  runHp: 1.4, // × part Integrity on top of partToughness
  runDamage: 2.1, // × enemy attacks
  // Fight length (docs/scaling.md step 3): an Integrity fight's virus Integrity × hp and its hits × dmg, by enemy level (runLate
  // points: linear between, flat after the last), so a fight at your level in its blues runs longer for about the Integrity
  // it cost before. Steeper late: your damage outgrows a mob's Integrity with level, and a fight bound by its ◆ is as long
  // ten levels down as at your level. boss: a solo boss's on top, unless it has its own (BOSSES long: its Integrity, hits
  // and enrage, about 15% past a geared kill). Adds keep their size (addPower). Crew bosses (raid.mjs) and breaches (their
  // own pace) skip it.
  length: { hp: [[1, 2.2], [10, 2.5], [18, 2.3], [30, 3.5], [45, 5.5]], dmg: [[1, 0.42], [10, 0.4], [18, 0.5], [30, 0.42], [45, 0.33]], boss: { hp: 1.4, dmg: 0.45 },
    // heal: your sustain's potency in such a fight (combat.mjs potency): every heal you take and your skills' flat shields,
    // by the virus's level, so a longer fight doesn't hand a healer or a tank twice the casts against the same damage
    // (0.6 of the hits' factor). drawn: a heal drawn from what you deal (lifesteal, Leech, Reclaim) is this share of
    // 1 / hp, the Integrity it draws on (without it the Sysop alone lost nothing at 20 and 30, and won five levels up).
    heal: [[1, 0.25], [10, 0.24], [18, 0.3], [30, 0.25], [45, 0.2]], drawn: 0.5 },
  thirdTrim: 0.85, // a family's third part (Lockbox, Mirror, Decoy) comes out of the other two's Integrity
  ward: 0.25, // Lockbox: the warded part loses at most this share of its max a cycle
  wardHeld: 0.5, // Lockbox: what the cap holds back isn't lost; the Lockbox holds it, and when it breaks this share lands on the partner at once (docs/puzzle-levers.md 3.4)
  twinReboot: { in: 3, at: 0.4, max: 1 }, // Mirror: a twin reboots this many cycles later at 40% with its armor, once
  mirrorBounce: 0.5, // Decoy: pointing at itself, this share of a hit bounces back at you
  // Decoy (docs/puzzle-levers.md 3.8): its beat bends your command (mirrorBounce: the share of a hit that bounces back when it
  // points at itself). veil: the ◆ it wears at any level (the pointer shows once they're stripped); first: its first
  // beat's cycle (then every 4, as the Mimic's).
  decoy: { veil: 1, first: 3 },
  // The third parts that change the fight (FAMILIES, pool 'third'; GAME_RULES.md Families):
  mutex: { share: 0.25, every: 4 }, // Mutex: the part it locks carries a shield of a quarter of its max, back to full 4 cycles after it breaks
  // Tripwire: break it while the others live and they go loud, both ways (docs/puzzle-levers.md 3.2): they hit 25% harder
  // (loud) and every attack comes a cycle sooner (sooner: off each interval, 2 at the fastest), and they take 40% more
  // damage (taken) and drop their ◆ for good. Loud wins (the planner's and the routine chip's reading, order.mjs): the
  // others' Integrity is under what your next `window` cycles deal them loud.
  tripwire: { loud: 1.25, sooner: 1, taken: 1.4, window: 5 },
  c2: { gnaw: 0.5 }, // C2 Node: while it lives, fragments gnaw 50% harder; break it and they drop with it
  // Zip Bomb: break it and it goes off 2 cycles later, on both sides (docs/puzzle-levers.md 3.3): 20% of your max to you (a
  // ◆ or a shield takes it), and to every part of the virus 20% of its own max and one ◆ (parts).
  zipbomb: { fuse: 2, share: 0.2, parts: 0.2 },
  runEarly: [1, 1, 1.35, 1.5, 1.45, 1.45, 1.45, 1.45, 1.45, 1.45, 1.45, 1.45, 1.35, 1.25, 1.15, 1.05], // and this on top, by enemy level (1 past 16): levels 5–12 hit hardest, before gear catches up
  // ...and from level 10 a late step on top of that (linear between the points, flat after the last): your
  // subclass, talents, a fifth and sixth protocol slot and v2–v3 services outgrow the 4% a level, so without
  // it a same-level fight cost blues 30% at 10 and only 22–30% at 18–30. Bosses and elites keep their own
  // numbers (crew content is tuned for crews).
  // 1.32 at 30 (was 1.2 from 30 on) since gear follows one smooth curve (gear.mjs ITEM_CURVE): the tiers left 26–33 at
  // the weak end of the 26 tier, and the curve gives those levels about 15% more Damage and Integrity. Back to 1.2 by 50,
  // where the curve is anchored to what the last tier rolled, so the level cap plays as it did.
  runLate: [[9, 1], [10, 0.95], [18, 1], [30, 1.32], [50, 1.2]], // lower than it was (1.1, 1.12, 1.35): a tell you let land costs more now (TELL)
  // ...and the same kind of step on their Integrity (1 up to 10, linear between the points, flat after the last), for
  // the same gear: 4% less at 18, where the tiers at 11 and 18 had given more, back to 1 by 22, 5% more at 30, where
  // hits alone barely move a fight your Damage now ends sooner, and 1 again at 50. Bosses and elites skip it too.
  runLateHp: [[10, 1], [18, 0.96], [30, 1.05], [50, 1]],
  // A broken part leaves salvage behind only sometimes.
  salvageChance: 0.35,
  maxMobLevel: 60,
  // Armor: a hit on an armored part does no damage and breaks one chit (a heavy hit from your
  // command, heavyHit or more, breaks two); this many cycles after its last chit breaks, a part
  // patches one chit back (unless you've broken it). Parts with 2+ chits wear half again as many.
  patchDelay: 5,
  heavyHit: 40,
  armorScale: 1.5,
  // Status
  exposedMultiplier: 1.5,
  exposedCycles: 2,
  weakMultiplier: 1.5,
  // Interrupt
  interruptDelay: 2,
  // Trace
  traceGain: 20,
  reactiveBonus: 1.5, // unused since Reactive was cut; kept so old saves don't break
  // Planning and daemons
  planLength: 3, // cycles you can queue ahead with ';'
  // Sync Window: a slice early in a cycle (always inside the first half), at a new spot each time.
  // It opens on 25% of cycles; the Sync protocol stat adds to that. Fire your command inside it
  // for +10% damage and your class's sync bonus (SYNC). About a second at the normal speed, and
  // forgiving: a press up to `grace` (of the cycle) either side of it still counts.
  // Auto-repeat and planned steps never sync.
  sync: { width: 0.1, grace: 0.03, from: 0.05, to: 0.5, bonus: 0.1, chance: 0.25 },
  // Infiltrator Surprise: an Infiltrator's first command of every fight lands as if synced (+10% damage and the
  // class's sync bonus), no window to hit. On top: Inject ticks once at once (on top of its cycle's tick), Tag lasts
  // 6 cycles and burns tick +75%, Keepalive stretches burns 4 cycles.
  surprise: { injectNow: 1, tagCycles: 6, tagged: 1.75, keepalive: 4 },
  // Infiltrator Slip: walk past a guard without a fight, once a run (Leaked Creds: 3).
  slip: { perRun: 1 },
  daemonSlots: 2, // +1 at server levels 15, 30 and 45 (your highest class level); Operators +1
  // Runs
  depthThreat: 3, // guard threat added per depth below the first
  depthLoot: 0.4, // caches hold 40% more credits per old layer down (layerOf: floors 1, 2, 3–4, 5–6, 7–8)
  maxSignal: 100, // your health out in the net (it carries between connections and rests back up)
  cdCost: 1, // Integrity spent per move between directories
  leadBase: 10, // lead progress every neutralized virus gives (ten kills)
  cacheCredits: 30,
  hoardBonus: 0.5, // Hoard quirk: caches pay 50% more
  trapSignal: 10, // pulling honeypot bait
  // Worm fragments
  fragmentIntegrity: 18, // no armor: one Spike breaks one
  fragmentDamage: 3,
  fragmentCap: 3,
  // Invasions (idle play): found locations send viruses home while you're logged on. Times
  // are logged-on time (a closed or hidden game doesn't advance them), except Degraded mode,
  // which runs on the real clock.
  invasion: {
    firstMs: 3 * 60000, // after your first location is found
    everyMs: [20 * 60000, 30 * 60000], // between one invasion clearing and the next setting out (fewer, bigger: invasion.mjs KINDS)
    travelMs: 2 * 60000, // from a floor-1 server; +1 minute per floor down (perFloorMs)
    perFloorMs: 60000,
    maxTickMs: 5000, // a long gap (closed tab, sleep) counts as this much
    mutated: 1.1, // a mutated invader is built this much stronger (invasion.mjs strength)
    chip: 1, // % of max Integrity an invasion at HOME takes per minute
  },
  // Resting: Integrity back per minute at home, out of a fight: empty to full in 5 minutes, offline too, at half that
  // while an invasion is at HOME. Or pay to top up (topUp above).
  signalRest: 0.2,
  booster: { restore: 0.5 }, // Integrity booster (retired: no longer crafted; ones already carried still work on a run)
  // The rogue server: where you go to fight from the start. Viruses sit in its folders at
  // your level, up to level 3 (it's a starter area), and come back a while after you kill them. Integrity carries between connections
  // (and rests back up like the server); you need a quarter of it to connect.
  zone: { id: 'sprawl', name: 'SPRAWL-00', respawnMs: 90000, minSignal: 0.25, maxLevel: 5, starterKills: 2, starterHit: 0.6, firstLevel: 1, bossRespawnMs: 30 * 60000, fullFrom: 3 }, // your first two kills: SPRAWL's hits land at 60% while you learn the board; firstLevel: your first server is SPRAWL's neighbour nearest it // fullFrom: a stray at this level or more brings three parts (run.mjs spawnFight; a third when its family has one open) // SPRAWL follows you up to level 5 (a spawn now and then one higher); past that it's grey-ish filler
  relockMs: 30000, // any server but an outpost won't take you back for 30 seconds after you leave: no jack out, top up, return
  // Each disconnect on a server's run (Integrity 0, a lost fight) adds this to its wait, up to the cap in all; a clean jack
  // out clears the count (combat.mjs relockWait, loc.deaths).
  deathWait: { each: 15000, cap: 120000 },
  // Jacking out mid-fight takes this many cycles: the virus keeps attacking and only defence fires (combat.mjs
  // startLeave). It counts as a disconnect on the reconnect wait, never a clean jack out.
  jackOut: { cycles: 2 },
  // The Exfil (floorplan.mjs, netrooms.mjs): a process smuggling a stolen archive off a rogue server, a loot mob. One
  // roll a run (rogue.mjs: a run lasts until the server reboots), chance of an Exfil; after one turns up, none on any of
  // your rogue servers for cooldownMs (yours:
  // it lives on your save). Caught, it escapes after `escape` cycles. Beaten: one item roll (rolls: the best of two,
  // never a guaranteed blue), `credits` Stashes' worth of credits, one of the server's uniques at `unique`.
  exfil: { chance: 0.25, cooldownMs: 45 * 60000, escape: 6, credits: 10, rolls: 2, unique: 0.05 },
};

// Every ability that works in a fight. Each does ONE thing (a verb):
//   hit (direct damage) · burn (damage every cycle) · stun (delays an attack)
//   debuff (makes a part easier to hurt, or weaker) · shield/heal · buff (you, for a while) · util
// Synergy comes from combining verbs (a debuff boosts every hit and every burn tick;
// burn ticks and helper hits count as hits for Hook), never from rules inside one skill.
// Keys are not fixed per skill: 1 is Spike, 2–9 and 0 your equipped skills (seven slots, eight at 22, nine at 30), - SIGINT from level 10 (see keyMap).
// target: 'part' | 'attack' (a part with an attack; optional) | 'none'. pierce: goes through armor chits. bare: only on a part with no armor.
export const ABILITIES = {
  // cantrips: everyone
  sigint: { verb: 'stun', name: 'SIGINT', target: 'none', damage: 0, cooldown: 8, icon: 'interrupt', short: 'Stops a cast or a charge', help: 'sigint — Interrupts a cast that is compiling on a virus part or a crew boss, or cuts a virus part\'s charge on the cycle it lands. With both in their windows, it stops the cast. Some casts can\'t be interrupted, and a crew boss you interrupt casts its next one sooner. 8 cycle cooldown.' },
  // Key 1: every class's plain hit, with a name of its own (SPIKE below). Typing `spike` works for every class.
  spike: { verb: 'hit', name: 'Spike', target: 'part', damage: 25, cooldown: 0, icon: 'spike', short: '25 damage', help: 'spike <part> — Deals 25 damage to the target. With no target, Spike hits the last part you hit.' },
  // Every class skill is simple, with one twist: a burn (damage over cycles), a proc (something
  // you do lights up a key for a cycle or two), a reactive window (usable right after an event),
  // or an execute. proc: the event that opens it; window: how many cycles it stays lit.
  // Breaker: burst, crits, breaking armor
  overload: { cls: 'breaker', verb: 'hit', name: 'Overload', target: 'part', damage: 40, cooldown: 3, icon: 'overload', short: '40 damage; crits reset it', help: 'overload <part> — Deals 40 damage to the target. A critical strike resets the cooldown.' },
  exploit: { cls: 'breaker', verb: 'debuff', name: 'Exploit', target: 'part', damage: 15, status: 'exposed', cycles: 1, cooldown: 2, icon: 'exploit', short: '15 damage, Exposes 2 cycles', help: 'exploit <part> — Deals 15 damage and Exposes the target for 2 cycles. Attacks against an Exposed target have a 25% higher chance to critically strike.' },
  crack: { cls: 'breaker', verb: 'debuff', name: 'Crack', target: 'part', damage: 0, strip: 3, cooldown: 2, icon: 'shell-shield', short: 'Breaks 3 ◆', help: 'crack <part> — Breaks 3 ◆ on the target.' },
  // noAnswer: a follow-up, not an answer to a tell (tells.mjs): its hit never calls one off.
  shatter: { cls: 'breaker', verb: 'hit', name: 'Shatter', target: 'part', damage: 38, shards: 12, scales: ['shards'], proc: 'stripped', window: 1, noAnswer: true, cooldown: 0, icon: 'overload', short: '38 damage; shards hit 12', help: 'shatter <part> — Deals 38 damage to the target, and its shards deal 12 damage to every other part with no armor. Usable only for 1 cycle after you break the target\'s last ◆.' },
  flood: { cls: 'breaker', verb: 'hit', name: 'Flood', target: 'part', damage: 38, cooldown: 6, icon: 'overload', short: '38 damage, ×2 vs no armor', help: 'flood <part> — Deals 38 damage to the target. Deals double damage to a target with no armor.' },
  segfault: { cls: 'breaker', verb: 'hit', name: 'Segfault', target: 'part', damage: 30, execute: 3, below: 0.3, cooldown: 3, icon: 'spike', short: '30 damage, ×3 under 30%', help: 'segfault <part> — Deals 30 damage to the target. Deals triple damage to a target under 30% of its max Integrity.' },
  'fork-bomb': { cls: 'breaker', verb: 'hit', name: 'Fork Bomb', target: 'none', damage: 0, strip: 3, bareHit: 16, fragx: 3, scales: ['bareHit'], cooldown: 4, icon: 'overload', short: 'Breaks 3 ◆ on all; 16 to bare', help: 'fork-bomb — Breaks 3 ◆ on every armored part and deals 16 damage to every part with no armor. Fragments take triple damage.' },
  'thermal-runaway': { cls: 'breaker', verb: 'burn', name: 'Thermal Runaway', target: 'part', damage: 0, tick: 4, grow: 4, ticks: 4, cooldown: 4, icon: 'injector', short: 'Burn 4→16', help: 'thermal-runaway <part> — Burns the target for 4, 8, 12 and 16 damage over 4 cycles.' },
  brace: { cls: 'breaker', verb: 'buff', name: 'Brace', target: 'none', damage: 0, cycles: 2, cut: 0.3, back: 2, cooldown: 5, icon: 'shell-shield', short: '−30% taken; returns 2×', help: 'brace — Reduces the damage you take by 30% for 2 cycles. Attackers take twice the damage prevented.' },
  sudo: { cls: 'breaker', verb: 'buff', name: 'Sudo', target: 'none', damage: 0, cycles: 2, cooldown: 8, icon: 'behavior', short: 'Hits ignore ◆ and rules', help: 'sudo — For 2 cycles, your hits pass through ◆, still breaking one each, and ignore locks and wards. Tripwires you break stay quiet, and Decoys and Mimics cannot copy you.' },
  'zero-day': { cls: 'breaker', verb: 'hit', name: 'Zero-day', target: 'part', damage: 65, pierce: true, unlock: true, once: true, cooldown: 0, icon: 'event-warning', short: '65 damage, ignores ◆; once', help: 'zero-day <part> — Deals 65 damage to the target, ignoring armor, locks and wards. Usable once per fight.' },
  // Bastion: the battle cleric. Shields and heals that feed its hits.
  'rate-limit': { cls: 'bastion', verb: 'hit', name: 'Rate Limit', target: 'part', damage: 45, due: 15, chits: 2, status: 'throttled', cooldown: 3, icon: 'interrupt', short: '45 damage; halves its hit', help: 'rate-limit <part> — Deals 45 damage and Throttles the target, halving its next attack. Deals 15 additional damage if the target attacks this cycle. Breaks 2 ◆ on an armored target.' },
  firewall: { cls: 'bastion', verb: 'shield', name: 'Firewall', target: 'none', damage: 0, shield: 16, taunt: 3, cooldown: 4, icon: 'shell-shield', short: 'Shield 16; draws fire', help: 'firewall — Shields you from the next 16 damage. If the shield absorbs an entire hit, Retaliate becomes usable. In a crew, draws all attacks to you for 3 cycles.' },
  retaliate: { cls: 'bastion', verb: 'hit', name: 'Retaliate', target: 'part', damage: 0, proc: 'struck', window: 1, cap: 60, cooldown: 0, icon: 'shell-shield', short: 'Returns 2× the last hit', help: 'retaliate <part> — Deals twice the damage of the last attack that hit you or your shield, up to 60. Usable only the cycle after you are hit.' },
  suspend: { cls: 'bastion', verb: 'stun', name: 'Suspend', target: 'attack', damage: 0, delay: 2, cooldown: 4, icon: 'interrupt', short: 'Delays its attack 2', help: 'suspend [part] — Delays the target\'s next attack by 2 cycles. With no target named, delays the attack due soonest.' },
  patch: { cls: 'bastion', verb: 'heal', name: 'Patch', target: 'none', damage: 0, heal: 4, pack: 10, tick: 2, ticks: 3, cooldown: 4, icon: 'server', short: 'Heal 4, then 2 ×3', help: 'patch [name] — Heals for 4, then 2 every cycle for 3 cycles. In a crew, can target a crewmate.' },
  throttle: { cls: 'bastion', verb: 'debuff', name: 'Throttle', target: 'attack', damage: 20, status: 'throttled', cycles: 3, loud: 6, cooldown: 4, icon: 'interrupt', short: '20 damage; its hits halved', help: 'throttle [part] — Deals 20 damage and halves the target\'s attack damage for 3 cycles. Against a loud part (a Tripwire set off, Double Extortion, a Bricker\'s rage), lasts 6 cycles and silences it.' },
  purge: { cls: 'bastion', verb: 'burn', name: 'Purge', target: 'part', damage: 0, tick: 6, ticks: 4, drain: 2, cooldown: 4, icon: 'clear', short: 'Burn 6 ×4; heals, cleanses', help: 'purge <part> — Burns the target for 6 damage every cycle for 4 cycles, healing you for 2 with each tick. Removes encryption and Corrupted from you.' },
  harden: { cls: 'bastion', verb: 'shield', name: 'Harden', target: 'none', damage: 0, cooldown: 6, icon: 'shell-shield', short: 'Blocks the next attack', help: 'harden — Grants you 1 ◆. The next attack against you deals no damage.' },
  reclaim: { cls: 'bastion', verb: 'hit', name: 'Reclaim', target: 'part', damage: 35, lifesteal: 0.5, chits: 2, cooldown: 3, icon: 'server', short: '35 damage, heals 50%', help: 'reclaim <part> — Deals 35 damage and heals you for 50% of the damage dealt. Breaks 2 ◆ on an armored target.' },
  quarantine: { cls: 'bastion', verb: 'stun', name: 'Quarantine', target: 'attack', damage: 0, delay: 3, status: 'quarantined', cycles: 3, cooldown: 6, icon: 'event-lock', short: 'Delays 3, +25%; interrupts', help: 'quarantine [part] — Delays the target\'s next attack by 3 cycles, and the target takes 25% more damage until it attacks. Interrupts a cast it is compiling.' },
  failover: { cls: 'bastion', verb: 'hit', name: 'Failover', target: 'none', damage: 0, cooldown: 5, icon: 'event-warning', short: 'Hits all: ¼ missing health', help: 'failover — Deals damage to every part equal to 25% of your missing health (minimum 20).' },
  // Infiltrator: burns and precision
  // Inject: one heavy burn a part. Pressing it again on the same part refreshes it (refresh: no second copy).
  inject: { cls: 'infiltrator', verb: 'burn', name: 'Inject', target: 'part', damage: 0, tick: 20, ticks: 4, refresh: true, cooldown: 3, icon: 'injector', short: 'Burn 20 ×4; refreshes', help: 'inject <part> — Burns the target for 20 damage every cycle for 4 cycles. Reapplying it refreshes the duration.' },
  tag: { cls: 'infiltrator', verb: 'debuff', name: 'Tag', target: 'part', damage: 10, status: 'tagged', cycles: 4, cooldown: 3, icon: 'weakness', short: '10 damage; burns +50%', help: 'tag <part> — Deals 10 damage and Tags the target for 4 cycles. Burns on a Tagged part deal 50% more damage, and its attack timer shows through a veil.' },
  backdoor: { cls: 'infiltrator', verb: 'hit', name: 'Backdoor', target: 'part', damage: 24, pierce: true, burning: 12, cooldown: 4, icon: 'injector', short: '24 ignoring ◆; +12 if burning', help: 'backdoor <part> — Deals 24 damage to the target, ignoring armor, and 12 more if it is burning (any burns, not per burn).' },
  keepalive: { cls: 'infiltrator', verb: 'util', name: 'Keepalive', target: 'part', damage: 0, cycles: 2, cooldown: 3, icon: 'injector', short: 'Burns tick now; +2 cycles', help: 'keepalive <part> — Every burn on the target ticks once immediately and lasts 2 cycles longer.' },
  detonate: { cls: 'infiltrator', verb: 'hit', name: 'Detonate', target: 'part', damage: 0, mult: 1.5, cooldown: 4, icon: 'event-warning', short: 'Burns go off now, +50%', help: 'detonate <part> — Every burn on the target deals all its remaining damage at once, increased by 50%.' },
  opening: { cls: 'infiltrator', verb: 'hit', name: 'Opening', target: 'part', damage: 50, proc: 'slipped', window: 1, cooldown: 0, icon: 'behavior', short: '50 damage after a miss', help: 'opening <part> — Deals 50 damage to the target. Usable only the cycle after an attack misses you or is delayed.' },
  propagate: { cls: 'infiltrator', verb: 'util', name: 'Propagate', target: 'part', damage: 0, cooldown: 5, icon: 'mutation', short: 'Copies its burns to all', help: 'propagate <part> — Copies your burns on the target to every other part.' },
  'null-route': { cls: 'infiltrator', verb: 'shield', name: 'Null Route', target: 'none', damage: 0, cooldown: 6, icon: 'behavior', short: 'Next attack misses; crit', help: 'null-route — The next attack against you misses, and your next skill is a critical strike.' },
  implant: { cls: 'infiltrator', verb: 'burn', name: 'Rootkit Implant', target: 'part', damage: 0, tick: 10, ticks: 99, once: true, cooldown: 0, icon: 'injector', short: 'Burn 10 until it breaks', help: 'implant <part> — Burns the target for 10 damage every cycle until it breaks. The target cannot be healed or grow while burning. Usable once per fight.' },
  // Operator: helpers, and what you do with them
  deploy: { cls: 'operator', verb: 'burn', name: 'Deploy', target: 'part', damage: 0, helper: 12, ticks: 4, cooldown: 4, icon: 'command', short: 'Helper: 12 ×4', help: 'deploy <part> — Sends a helper that deals 12 damage to the target every cycle for 4 cycles. It moves to another part if the target breaks.' },
  hook: { cls: 'operator', verb: 'debuff', name: 'Hook', target: 'part', damage: 10, status: 'hooked', cycles: 4, cooldown: 3, icon: 'injector', short: '10 damage; hits on it +6', help: 'hook <part> — Deals 10 damage and Hooks the target for 4 cycles. Every hit on a Hooked part adds 6 damage, helpers and burns included. The extra lands as one hit each cycle.' },
  botnet: { cls: 'operator', verb: 'burn', name: 'Botnet', target: 'part', damage: 0, helper: 4, helpers: 3, ticks: 3, cooldown: 5, icon: 'command', short: '3 helpers: 4 ×3 each', help: 'botnet <part> — Sends three small helpers that each deal 4 damage to the target every cycle for 3 cycles.' },
  spawn: { cls: 'operator', verb: 'burn', name: 'Spawn', target: 'part', damage: 0, helper: 7, ticks: 3, cooldown: 1, icon: 'command', short: 'Helper: 7 ×3', help: 'spawn <part> — Sends a small helper that deals 7 damage to the target every cycle for 3 cycles.' },
  jam: { cls: 'operator', verb: 'hit', name: 'Jam', target: 'attack', damage: 15, cooldown: 2, icon: 'interrupt', short: '15 damage; Jams it', help: 'jam <part> — Deals 15 damage and Jams the target until its next attack. If one of your helpers is on it, spends that helper to delay the attack 1 cycle.' },
  'kill-switch': { cls: 'operator', verb: 'hit', name: 'Kill Switch', target: 'none', damage: 0, cooldown: 3, icon: 'event-warning', short: 'Helpers cash in at once', help: 'kill-switch — All your helpers deal their remaining damage at once, plus their Last Gasp. Each part hit counts it as a hit from you, calling off a charge.' },
  'garbage-collect': { cls: 'operator', verb: 'hit', name: 'Garbage Collect', target: 'none', damage: 0, all: 14, fragx: 3, cooldown: 3, icon: 'clear', short: '14 to all; helpers +1 cycle', help: 'garbage-collect — Deals 14 damage to every part and triple damage to fragments. Your helpers last 1 cycle longer.' },
  fork: { cls: 'operator', verb: 'buff', name: 'Fork', target: 'none', damage: 0, cycles: 4, cooldown: 6, icon: 'expand', short: 'Each ◆ broken: a helper', help: 'fork — For 4 cycles, each ◆ your helpers break spawns another helper on that part, up to your helper cap.' },
  barrier: { cls: 'operator', verb: 'shield', name: 'Barrier', target: 'part', damage: 0, recall: true, cooldown: 3, icon: 'shell-shield', short: 'Spends a helper: shield', help: 'barrier <part> — Spends one of your helpers on the target to shield you for all the damage it had left.' },
  reroute: { cls: 'operator', verb: 'util', name: 'Reroute', target: 'part', damage: 0, cooldown: 4, icon: 'command', short: 'All helpers to it; stops a cast', help: 'reroute <part> — Moves all your helpers to the target, each striking once on arrival. With 2 or more helpers, interrupts a cast the target is compiling.' },
  'cron-storm': { cls: 'operator', verb: 'hit', name: 'Cron Storm', target: 'none', damage: 0, cooldown: 6, icon: 'expand', short: 'Every helper strikes twice', help: 'cron-storm — Every helper you have running strikes twice this cycle.' },
};
// The subclasses' own skills (dist/classes/<class>.data.mjs).
for (const d of Object.values(CLASS_DATA)) Object.assign(ABILITIES, d.abilities);

// Daemons: small programs that fight beside you, and only invasions drop them (invasion.mjs daemonDrop).
// Each belongs to a band (DAEMON_BANDS, below: an invasion drops its level's band, now and then an earlier one's)
// and drops at the invasion's level, an item level: its number n grows with it like a protocol's stats
// (×power(level); a share, ×line(level)). A higher-level copy is just better and replaces yours; the lower one scraps for code.
//   cd    acts on its own cooldown (cycles), right after your order. exfil: only in an Exfil fight.
//   on    acts when something happens instead (once: once a fight):
//         start (the fight starts) · half, quarter (you drop below half, a quarter) · crash (a hit would take
//         you to 0) · big (a big attack is about to land) · cut (an interrupt cancels a move) · stripped (a
//         part's last ◆ breaks) · told (a part starts winding up a tell) · charge (the same, a charge only) ·
//         answered (you answer a tell) · soaked (your shield takes a hit) · burnout (one of your burns runs
//         out) · crit (you land a crit) · broke (a part breaks) · low (a part drops below a quarter) · synced
//         (you fire in a Sync Window)
//   rule  one tooltip line; {n} is its number at its level (pct: a share of your max).
export const DAEMONS = {
  // ---------- band 1 (levels 1–9): the old ten's first eight, about 60% of what they were ----------
  sweeper: { name: 'Sweeper', band: 1, cd: 4, n: 6, rule: 'Deals {n} damage to the part whose attack lands soonest.' },
  mirror: { name: 'Mirror', band: 1, cd: 3, n: 7, rule: 'Deals {n} damage to the part you last attacked.' },
  spider: { name: 'Spider', band: 1, cd: 5, n: 2.5, rule: 'Burns the part you last attacked for {n} a cycle for 3 cycles.' },
  mender: { name: 'Mender', band: 1, cd: 5, n: 5, rule: 'Heals you for {n}.' },
  fuzzer: { name: 'Fuzzer', band: 1, cd: 6, n: 5, rule: 'Breaks 1 ◆ on the most armored part. With no ◆ left, deals {n} to the soonest attacker.' },
  stall: { name: 'Stall', band: 1, cd: 7, n: 3, rule: 'Delays the attack that lands soonest by 1 cycle, and deals {n} to its part.' },
  canary: { name: 'Canary', band: 1, on: 'half', once: true, n: 9, rule: 'The first time you drop below half health, shields you for {n}.' },
  snapshot: { name: 'Snapshot', band: 1, on: 'half', once: true, n: 5, pct: true, rule: 'The first time you drop below half health, heals you for {n}% of your max.' },
  // ---------- band 2 (7–18): tells and interrupts ----------
  cron: { name: 'Cron Job', band: 2, cd: 3, n: 5, rule: 'Deals {n} damage to the part winding up a tell, or else to the soonest attacker.' },
  watchman: { name: 'Watchman', band: 2, on: 'big', once: true, n: 6, rule: 'The first big attack about to land waits 1 cycle, and its part takes {n}.' },
  breakpoint: { name: 'Breakpoint', band: 2, on: 'cut', n: 8, rule: 'When you interrupt a move, that part takes {n}.' },
  nudge: { name: 'Nudge', band: 2, cd: 4, n: 6, rule: 'Deals {n} damage to the part closest to its next tick.' },
  drain: { name: 'Drain', band: 2, cd: 5, n: 6, rule: 'Deals {n} damage to the soonest attacker and heals you for half that.' },
  kindle: { name: 'Kindle', band: 2, cd: 4, n: 4, rule: 'Deals {n} damage to every burning part.' },
  airbag: { name: 'Airbag', band: 2, on: 'start', n: 10, rule: 'Shields you for {n} as the fight starts.' },
  crowbar: { name: 'Crowbar', band: 2, on: 'stripped', n: 8, rule: "When a part's last ◆ breaks, it takes {n}." },
  // ---------- band 3 (16–28): shields, ◆ and the tells ----------
  flare: { name: 'Flare', band: 3, cd: 6, n: 5, rule: 'Exposes the soonest attacker for 2 cycles and deals {n} damage to it.' },
  wiretap: { name: 'Wiretap', band: 3, on: 'answered', n: 10, rule: 'When you answer a tell, shields you for {n}.' },
  capacitor: { name: 'Capacitor', band: 3, cd: 5, n: 5, rule: 'Shields you for {n}.' },
  backscatter: { name: 'Backscatter', band: 3, on: 'soaked', n: 4, rule: 'When your shield takes a hit, the attacker takes {n}. Once a cycle.' },
  drill: { name: 'Drill', band: 3, cd: 5, n: 6, rule: 'Deals {n} damage to the most armored part, through its ◆.' },
  afterburn: { name: 'Afterburn', band: 3, on: 'burnout', n: 6, rule: 'When one of your burns runs out, its part takes {n}.' },
  lookout: { name: 'Lookout', band: 3, on: 'told', n: 7, rule: 'When a part starts winding up a tell, it takes {n}.' },
  checkpoint: { name: 'Checkpoint', band: 3, on: 'quarter', once: true, n: 14, rule: 'The first time you drop below a quarter of your health, heals you for {n}.' },
  // ---------- band 4 (26–40): breaks, crits, fragments and the Exfil ----------
  leash: { name: 'Leash', band: 4, cd: 2, n: 8, exfil: true, rule: "An Exfil's upload takes 1 cycle longer, and it takes {n} every 2 cycles." },
  sieve: { name: 'Sieve', band: 4, cd: 3, n: 5, rule: 'Deals {n} damage to every fragment.' },
  ricochet: { name: 'Ricochet', band: 4, on: 'crit', n: 5, rule: 'When you land a critical strike, another part takes {n}. Once a cycle.' },
  spite: { name: 'Spite', band: 4, on: 'half', once: true, n: 16, rule: 'The first time you drop below half health, the part that hit you takes {n}.' },
  domino: { name: 'Domino', band: 4, on: 'broke', n: 9, rule: 'When a part breaks, the soonest attacker takes {n}.' },
  rod: { name: 'Lightning Rod', band: 4, on: 'charge', n: 10, rule: 'When a part winds up a charge, shields you for {n}.' },
  overseer: { name: 'Overseer', band: 4, cd: 2, n: 3, rule: 'Deals {n} damage to the soonest attacker.' },
  reaper: { name: 'Reaper', band: 4, on: 'low', n: 8, rule: 'When a part drops below a quarter of its Integrity, it takes {n}.' },
  // ---------- band 5 (38–50): wider reach ----------
  broadcast: { name: 'Broadcast', band: 5, cd: 4, n: 3, rule: 'Deals {n} damage to every part.' },
  void: { name: 'Void', band: 5, cd: 8, n: 6, rule: 'Pushes the attack that lands soonest back a full interval, and deals {n} to its part.' },
  pendulum: { name: 'Pendulum', band: 5, on: 'synced', n: 7, rule: 'When you fire in a Sync Window, your target takes {n}.' },
  sledge: { name: 'Sledge', band: 5, cd: 6, n: 4, rule: 'Breaks 1 ◆ on every armored part. Parts with none take {n}.' },
  hotspare: { name: 'Hot Spare', band: 5, cd: 5, n: 5, rule: 'Heals you for {n}, or shields you for {n} when you are at full health.' },
  lifeline: { name: 'Lifeline', band: 5, on: 'crash', once: true, n: 10, rule: 'The first hit that would take you to 0 leaves you at 1, and heals you for {n}.' },
  tandem: { name: 'Tandem', band: 5, cd: 3, n: 4, rule: 'Deals {n} damage to the soonest attacker and {n} to the part you last attacked.' },
  guillotine: { name: 'Guillotine', band: 5, on: 'cut', n: 5, rule: 'When you interrupt a move, every other part takes {n}.' },
};
// Drops (invasion.mjs daemonDrop): the chance a stop leaves one, by how it was stopped, plus `pity` for every
// stop in a row without one (BOSS_LOOT's bad-luck protection, reset by a drop). `earlier`: the share that comes
// from an earlier band than the invasion's. A capture (a champion you kill) is a sure one.
// What a kill's old daemon drop became (a daemon from a vault became a code cache, run.mjs backup.bin): an Exploit,
// at the same odds, from a kill and from a guard.
export const SPARE_EXPLOIT = { home: 0.0025, guard: 0.01 };
export const DAEMON_DROP = { you: 0.35, intercept: 0.5, capture: 1, pity: 0.05, earlier: 0.25, volatile: 0.5 }; // volatile: a Volatile server's invader you kill (specials.mjs)
// A unit of code at a level: what a point of invasion bounty pays (invasion.mjs), what a scrapped daemon gives,
// and what the wall's prices count in (firewall.mjs: its tiers from +3).
export const codeUnit = (level) => 4 + Math.floor(Math.max(1, level) / 3);
export const daemonBand = (level) => DAEMON_BANDS.reduce((d, [lo], i) => (level >= lo ? i + 1 : d), 1); // an invasion's band: the deepest DAEMON_BANDS entry its level has reached
export const bandDaemons = (band) => Object.keys(DAEMONS).filter((id) => DAEMONS[id].band === band);
// A daemon's number at an item level, like a protocol's stats.
export const daemonN = (id, level) => Math.max(1, Math.round(DAEMONS[id].n * (DAEMONS[id].pct ? line(level) : power(level)))); // a share (pct) grows on the level line
// When it acts, in words: "Every 4 cycles", "Once a fight", "On a cut".
const ON_WORD = { start: 'As a fight starts', half: 'Below half', quarter: 'Below a quarter', crash: 'On a killing blow', big: 'On a big attack', cut: 'On an interrupt', stripped: 'On a stripped part', told: 'On a tell', charge: 'On a charge', answered: 'On an answered tell', soaked: 'On a shield hit', burnout: 'On a burn ending', crit: 'On a crit', broke: 'On a break', low: 'Below a quarter (a part)', synced: 'On a Sync Window' };
export const daemonWhen = (id) => { const d = DAEMONS[id]; return d.cd ? `Every ${d.cd} cycles` : `${ON_WORD[d.on] || d.on}${d.once ? ' · once a fight' : ''}`; };

// Shared numbers for statuses and passives.
// Class meters (December 2026; GAME_RULES.md Class meters): one a class, five points, empty at a fight's start, one a
// fighter (a crewmate's under its name). gain: skills that fill a point as they hit (the rest: combat.mjs meterGain's
// callers). spend: its spenders, all of it or a cost; a spender has no cooldown while the meter is on (talentCooldown).
// hit: a spender's base, and that much more a point spent (Converge: on each helper's hit). text: its key's words.
// Off until the designer keeps it: ?buffer turns them all on for a session (app.js).
// Flow (December 2026, set aside after playtesting; only behind ?flow, app.js): continuous time on the fight board, faked with the
// game's own clock. Every cycle lasts ms, the board looks cols cycles ahead, and its cells slide into Now (app.js setBand).
// Your skills leave the beat: a press fires at once (combat.mjs actNow), a skill's cooldown runs cd × its cycles in
// cycle-time (1.5 s a cycle of cooldown at 2.5 s cycles), and gcd ms of recovery follows any skill (app.js).
export const FLOW = { on: false, ms: 2500, cols: 6, cd: 0.6, gcd: 1000, spike: 2000 }; // spike: key 1's own cooldown in flow, ms
// A skill's cooldown in flow, in cycles: 0.6 of its turn-based cycles, key 1 its own 2 s.
export const flowCd = (id, cd) => (id === 'spike' ? FLOW.spike / FLOW.ms : cd * FLOW.cd);
export function flowOn() { FLOW.on = true; }
export const METER = { on: false, max: 5, read: 2 }; // read: what answering a tell you read fills (tells.mjs read)
export const METERS = {
  // full: Full release, what spending a full meter on a spend-all spender adds (combat.mjs fullRelease).
  breaker: { name: 'Buffer', full: 'Every ◆ on the target breaks first.', gain: ['spike', 'exploit'], spend: { overload: 'all', flood: 3 }, hit: { overload: [15, 22] },
    rule: (s) => `Fills by 1 when you ${s} or Exploit, break a part's last ◆, or land a critical strike. Overload spends it all, and Flood costs 3.`,
    text: { overload: { short: '15 + 22 a Buffer', help: 'overload <part> — Spends all your Buffer to deal 15 damage to the target, plus 22 for each point spent. Needs 1 Buffer.' },
      flood: { short: '38, ×2 vs no armor; 3 Buffer', help: 'flood <part> — Deals 38 damage to the target. Deals double damage to a target with no armor. Costs 3 Buffer.' } } },
  bastion: { name: 'Backpressure', full: "The target's next attack waits 2 cycles.", spend: { retaliate: 'all' }, hit: { retaliate: [20, 20] },
    rule: () => 'Fills by 1 when an attack hits you or your shield, and when Rate Limit hits a part whose attack lands this cycle. Retaliate spends it all.',
    text: { retaliate: { proc: null, short: '20 + 20 a point, + last hit', help: 'retaliate <part> — Spends all your Backpressure to deal 20 damage to the target, plus 20 for each point spent and the damage of the last attack that hit you. Needs 1 Backpressure.' } } },
  infiltrator: { name: 'Payload', full: "The target's burns copy to every other part.", spend: { backdoor: 'all' }, hit: { backdoor: [12, 20] },
    rule: () => 'Fills by 1 each cycle your burns deal damage, and by 2 when two or more of them do. Backdoor spends it all.',
    text: { backdoor: { short: '12 + 20 a Payload, ignores ◆', help: 'backdoor <part> — Spends all your Payload to deal 12 damage to the target, plus 20 for each point spent, ignoring armor, and 12 more if it is burning. Needs 1 Payload.' } } },
  // Converge takes Botnet's key and name (typed `converge` or `botnet`): every helper moves to the target and strikes.
  operator: { name: 'Swarm', full: 'Your helpers last 2 cycles longer.', spend: { botnet: 'all' }, hit: { botnet: [0, 5] }, alias: { converge: 'botnet' },
    rule: () => 'Fills by 1 each cycle your helpers land a hit, and by 2 when three or more are out. Converge spends it all.',
    text: { botnet: { name: 'Converge', verb: 'hit', helper: 0, helpers: 0, short: 'Helpers strike; +5 a Swarm', help: 'converge <part> — Spends all your Swarm. Every helper moves to the target and strikes it at once, dealing 5 more damage for each point spent. Needs 1 Swarm.' } } },
};
// A subclass's hooks into its class's meter (December 2026, with the meters): one more way to fill it (feed: its
// tooltip sentence; the fills themselves live where the skill does) and a second spender. hit: a direct hit's base and
// that much more a point (skillBase); extra: what a skill with its own damage adds a point, read where it deals it.
export const SUB_METERS = {
  demolitionist: { feed: 'Every ◆ you break fills 1 Buffer, up to 2 a cycle.', spend: { 'logic-bomb': 'all' }, extra: { 'logic-bomb': [20, 14, 8, 6] },
    text: { 'logic-bomb': { short: 'Bomb: 20 + 14 a Buffer', help: 'logic-bomb <part> — Spends all your Buffer to plant a bomb on the target that goes off after 2 cycles, dealing 20 damage plus 14 for each point spent, and 8 plus 6 for each point to every other part. Needs 1 Buffer.' } } },
  overclocker: { feed: 'Each Overvolt strike that deals damage fills 1 Buffer.', spend: { segfault: 'all' }, hit: { segfault: [10, 18] },
    text: { segfault: { short: '10 + 18 a Buffer, ×3 low', help: 'segfault <part> — Spends all your Buffer to deal 10 damage to the target, plus 18 for each point spent. Deals triple damage to a target under 30% of its max Integrity, 5% higher for each point. Needs 1 Buffer.' } } },
  warden: { feed: 'Suspend on an attack due this cycle fills 1 Backpressure. A Throttled attack landing fills 1, and Harden blocking one fills 2.', spend: { blowback: 'all' }, extra: { blowback: 12 },
    text: { blowback: { short: 'Hits taken + 12 a point', help: 'blowback <part> — Spends all your Backpressure to deal every attack that has hit you since your last Blowback, up to 70, plus 12 for each point spent. Makes Retaliate usable next cycle. Breaks 2 ◆ on an armored target. Needs 1 Backpressure.' } } },
  sysop: { feed: 'A heal that runs past your max fills 1 Backpressure, once a cycle.', spend: { reclaim: 'all' }, hit: { reclaim: [15, 15] },
    text: { reclaim: { short: '15 + 15 a point, heals 50%', help: 'reclaim <part> — Spends all your Backpressure to deal 15 damage to the target, plus 15 for each point spent, and heals you for 50% of the damage dealt. Breaks 2 ◆ on an armored target. Needs 1 Backpressure.' } } },
  payload: { feed: 'A burn spreading to a new part fills 1 Payload.', spend: { detonate: 'all' }, extra: { detonate: 0.15 },
    text: { detonate: { short: 'Burns now, +50% and 15% a point', help: 'detonate <part> — Spends all your Payload. Every burn on the target deals all its remaining damage at once, increased by 50%, and by 15% more for each point spent. Needs 1 Payload.' } } },
  phantom: { feed: 'An attack that misses you fills 2 Payload, and your critical strike fills 1.', spend: { backstab: 'all' }, hit: { backstab: [14, 18] },
    text: { backstab: { short: '14 + 18 a Payload; crits', help: 'backstab <part> — Spends all your Payload to deal 14 damage to the target, plus 18 for each point spent. Always critically strikes a part whose attack lands this cycle. Needs 1 Payload.' } } },
  herder: { feed: 'With five or more helpers out, they fill 1 more Swarm a cycle.', spend: { 'kill-switch': 'all' }, extra: { 'kill-switch': 4 },
    text: { 'kill-switch': { short: 'Cash in, +4 each a point', help: 'kill-switch — Spends all your Swarm. All your helpers deal their remaining damage at once, plus their Last Gasp, and 4 more each for every point spent. Each part hit counts it as a hit from you, calling off a charge. Needs 1 Swarm.' } } },
  hijacker: { feed: 'Each helper you spend with Jam, Barrier, Hijack or Blackhole fills 1 Swarm.', spend: { replay: 'all' }, extra: { replay: 12 },
    text: { replay: { short: 'Its attack + 12 a point', help: "replay <part> — Spends all your Swarm. Turns the target's own attack against it, dealing 25 to 40 damage and ignoring armor, plus 12 for each point spent. If the target is winding up a charge, replays the charged attack instead, up to 80. Needs 1 Swarm." } } },
};
// Talents that hung on a spender's cooldown or Retaliate's lighting, which the meters take away: their rules while the
// meters are on (metersOn swaps them in; each one's code checks hasMeter where it fires).
export const METER_TALENTS = {
  'hair-trigger': 'Makes Overload leave 1 Buffer behind, but it deals 15% less damage.',
  'context-switch': "Fills 1 Buffer when you cut a part's move.",
  'flow-control': 'Makes Blowback leave 2 Backpressure behind.',
  retransmit: 'Fills 1 Backpressure when you land a critical strike.',
  'chain-letter': 'Fills 2 Payload when a part you are burning breaks.',
  'kill-chain': 'Makes Opening usable and fills 1 Payload when you break a part.',
  'node-pool': 'Increases the damage of each helper Converge sends by 3.',
  rebroadcast: 'Fills 2 Swarm when a hijacked hit breaks a part.',
};
export const SKILLS = {
  exposed: 25, // Exposed: +25% crit chance on hits against it (Breaker)
  tagged: 1.5, // Tagged: burns on it tick +50% (Infiltrator)
  quarantined: 1.25, // Quarantined: +25% damage while its attack is held (Bastion)
  helperCap: 6, // Operator: most helpers out at once
  hooked: 6, // Hooked: +6 per hit (Operator)
  throttled: 0.5, // Throttled: attacks deal half (Bastion)
  momentum: 0.1, // Breaker passive: +10% per part you break...
  momentumMax: 3, // ...up to 3 stacks (+30%)...
  momentumCycles: 2, // ...lasting 2 cycles after your last break (each break refreshes it)
  hardened: 1, // Bastion passive: damage hits each fight that land softer (a full block was too much)...
  hardenedCut: 0.25, // ...by this much (half kept Bastion far below the friction target)
  siphonSignalShare: 1, // Siphon heals your Integrity
  fixedCounter: 12,
};

// Attack effects: damage (to your Integrity), encrypt (a stack of damage every cycle until the
// Encryptor breaks), blind (your timeline goes dark for a few cycles), replicate (spawn a fragment).
// Damage is the threat: nothing a virus does takes credits, trace or files.
// Every virus is its parts: a basic attacker and a signature part, each small enough
// to break off in a hit or two once its armor is gone. Armor is chits on the part:
// a hit on an armored part does no damage and breaks one chit (armor-piercing hits go
// through). Attacks are rare and heavy, telegraphed well ahead: plan the takedown.
// `veiled` parts hide their attack timers while they still have armor.
// A family is a body: its two core parts and their core genes (genes.mjs), its stem (the name its viruses
// carry: CRYPTJACK-4821), and its pool of third parts. A third part is a gene's part (genes.mjs GENES[id].parts);
// a wild virus brings one of those open at its level, picked by its seed, in the pool's order.
const thirds = (family, ids) => ids.map((g) => ({ ...GENES[g].parts[family], gene: g }));
// The basic slot (GAME_RULES.md "Viruses"): each family's plain attackers and guards beside the Pulse Node,
// free because each is pressure-matched to its family's Pulse Node (k: its hit as a share of the Pulse Node's;
// parts.test.mjs holds the match within 5% after a level's Block). A basic keeps its own timing under any attack set.
//   accum      Accumulator: one big Discharge, never a charge (tells.mjs)
//   taps       Repeater, Prism: a volley of that many hits on back to back cycles, one move (a cut stops the rest,
//              a delay moves them all)
//   buffer     Buffer: every N cycles it shields the part below it; the shield takes command hits only
//   cipher     Cipher Block: its hit grows this share for each Encrypt on you
//   fanin      Fan-in: its hit grows this share for each fragment on the board
//   obfuscate  Obfuscator: while it lives every part stays veiled, bare or not (Tag still shows a timer)
export const BASICS = {
  accumulator: { name: 'Accumulator', integrity: 30, armor: 1, loot: 'Charge Cell', accum: true, attack: { name: 'Discharge', k: 1.25, interval: 5, first: 4 } },
  strobe: { name: 'Strobe', integrity: 26, armor: 0, loot: 'Strobe Diode', attack: { name: 'Tick', k: 0.42, interval: 1, first: 2 } },
  repeater: { name: 'Repeater', integrity: 32, armor: 1, loot: 'Relay Coil', taps: 2, attack: { name: 'Double Tap', k: 0.63, interval: 5, first: 3 } },
  buffer: { name: 'Buffer', integrity: 30, armor: 1, loot: 'Buffer Plate', buffer: { every: 3, share: 0.5 } }, // a shield of half its own max
  prism: { name: 'Prism', integrity: 30, armor: 1, veiled: true, loot: 'Prism Shard', taps: 3, attack: { name: 'Spread', k: 0.43, interval: 5, first: 3 } },
  cipherblock: { name: 'Cipher Block', integrity: 30, armor: 1, loot: 'Cipher Plate', cipher: 0.25, attack: { name: 'Cipher', k: 0.67, interval: 4, first: 3 } },
  fanin: { name: 'Fan-in', integrity: 30, armor: 1, loot: 'Fan-in Bus', fanin: 0.5, attack: { name: 'Fan-in', k: 0.46, interval: 4, first: 4 } },
  obfuscator: { name: 'Obfuscator', integrity: 22, armor: 1, veiled: true, loot: 'Smoke Lens', obfuscate: true },
  cooler: { name: 'Cooler', integrity: 26, armor: 1, loot: 'Heat Pipe', cools: true }, // the Rig heats 10 a cycle while it lives, 25 once it breaks (families.mjs)
};
// What a part (or a spec) lands in a fight's first 20 cycles if nothing were broken, as families.mjs pressureOf counts it:
// a hit its amount (a volley each of its hits), an Encrypt its stack every cycle from its landing, a Replicate its
// Splice and a fragment gnawing 4 cycles, a Scramble its hit and its cycles of static. The parts plan's share-out reads it.
// until: the last cycle counted (20; the parts plan's damage profiles count a typical fight, PARTS.horizon).
export function nominal(p, until = 20) {
  const a = p?.attack;
  if (!a) return 0;
  let n = 0;
  for (let c = a.first ?? a.due, k = 0; c <= until; k++) {
    if (a.effect === 'damage') n += a.amount + (a.ramp ? k * (a.rampBy ?? a.ramp) : 0); // a ramp (the Rig's Hash) climbs each landing (a built part's by its rampBy)
    if (a.effect === 'encrypt') n += a.amount * (until - c); // its stack ticks from the next cycle on
    if (a.effect === 'replicate') n += (a.hit || 0) + CONFIG.fragmentDamage * 4;
    if (a.effect === 'scramble') n += (a.hit || 0) + a.amount * 3;
    c += p.taps && (k + 1) % p.taps ? 1 : Math.max(1, a.interval) - (p.taps ? p.taps - 1 : 0);
  }
  return n;
}
// A family's basic: its spec at the family's Pulse Node's size (Ghostroot's are veiled, as all its parts are).
function basicOf(family, id, from) {
  const b = BASICS[id], pulse = FAMILIES[family].parts.find((x) => x.id === 'pulse');
  // (k is against a Pulse Node every 4 cycles: one that hits more often, the Logic Bomb's Trigger, scales it up)
  const attack = b.attack ? { name: b.attack.name, effect: 'damage', amount: Math.max(1, Math.round(((pulse.attack.amount * b.attack.k * 4) / pulse.attack.interval) * 10) / 10), interval: b.attack.interval, first: b.attack.first } : undefined;
  const { attack: _, ...rest } = b;
  // One with no attack is its signature's fallback (combat.mjs breakPart): break the signature first and it takes the
  // attack over, so no kill order leaves the rest harmless (degenerate.test.mjs).
  const sig = FAMILIES[family].parts.find((x) => x.special);
  return { id, ...rest, ...(family === 'ghostroot' ? { veiled: true } : {}), ...(attack ? { attack } : { fallback: sig.id }), from, pool: 'basic' };
}
// The genes a part's own fight brings (?playtest=part:<id>, developer fight part:<id>): its gene, and for a Packer a
// second third open at that level, so there's a rule on the board for it to pack. A part whose rule reads a status only
// a tell or another part puts on you (spec.feed: the Punisher's Stunner, the Harvester's Volatile) brings that part.
export function partGenesFor(family, spec, level) {
  if (spec.feed) return [spec.gene, spec.feed];
  if (!spec.packer) return [spec.gene];
  const other = FAMILIES[family].parts.find((x) => x.pool === 'third' && x !== spec && !x.sig && (x.from || 1) <= level);
  return other ? [spec.gene, other.gene] : [spec.gene];
}
// A Damper's dropped kind (genes.mjs damper), one of these by its virus's seed.
export const DAMPER_KINDS = ['burn', 'helper', 'area'];
export const FAMILIES = {
  ransomware: {
    name: 'Ransomware',
    stem: 'CRYPTJACK',
    threatens: 'Integrity',
    summary: 'Encrypts your server. Each Encrypt adds damage every cycle until you break the Encryptor, which holds the key.',
    core: ['surge', 'encrypt'],
    basic: [['accumulator', 1], ['buffer', 3], ['cipherblock', 5]],
    third: ['ward', 'zipbomb', 'hotspot', 'mutexlock', 'idletimer', 'frontend', 'limiter', 'tripwire', 'scraper', 'coldstore', 'exposed', 'predator', 'leak', 'feeder', 'harvester', 'backtrace', 'volatile'], // the Lockbox from level 3, the Zip Bomb from 5, the Hotspot from 6, the Mutex from 8, the Idle Timer from 9, the Front End from 10, the Limiter from 13, the Tripwire from 16, the Scraper from 19, the Cold Store from 24; the mechanics list's (docs/mechanics-list.md): the Prober from 4, the Predator from 6, the Leaker from 9, the Feeder from 10, the Harvester from 15, the Backtrace from 16, the Volatile from 17
    parts: [
      { id: 'pulse', name: 'Pulse Node', integrity: 34, armor: 1, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount: 14, interval: 4, first: 3 } },
      { id: 'encryptor', name: 'Encryptor', integrity: 38, armor: 1, loot: 'Cipher Seed', special: true, attack: { name: 'Encrypt', effect: 'encrypt', amount: 4, interval: 5, first: 4 } },
    ],
  },
  worm: {
    name: 'Worm',
    stem: 'SPLINTER',
    threatens: 'Integrity',
    summary: 'Spawns fragments that gnaw your server every cycle. The Replicator makes them.',
    core: ['surge', 'replicate'],
    basic: [['strobe', 1], ['repeater', 3], ['fanin', 5]],
    third: ['twin', 'zipbomb', 'c2', 'backlog', 'spare', 'amplifier', 'lag', 'thorns', 'bodyguard', 'vendetta', 'countdown', 'junk', 'leak', 'backtrace'], // the Mirror from level 3, the Zip Bomb from 5, the C2 Node from 8, the Backlog from 12, the Spare from 14; the mechanics list's: the Amplifier from 5, the Jitter and the Thorns from 7, the Bodyguard from 9, the Vendetta from 11, the Countdown from 13, the Junker from 14, the Leaker from 9 (the Doomsday's, to spread), the Backtrace from 16 (the Junkyard's)
    parts: [
      { id: 'pulse', name: 'Pulse Node', integrity: 34, armor: 1, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount: 12, interval: 4, first: 4 } },
      { id: 'replicator', name: 'Replicator', integrity: 38, armor: 1, loot: 'Replication Seed', special: true, attack: { name: 'Replicate', effect: 'replicate', amount: 1, interval: 4, first: 3, hit: 4 } }, // a small Splice hit with each spawn
    ],
  },
  ghostroot: {
    name: 'Ghostroot',
    stem: 'GHOSTROOT',
    threatens: 'Integrity',
    summary: 'Its parts hide their timers while they wear ◆. The Scrambler hits you and Scrambles you for 2 cycles. While you are Scrambled, each of your attacks has a 25% chance to hit you instead, at half damage.',
    core: ['surge', 'scramble', 'veil'],
    basic: [['strobe', 1], ['prism', 3], ['obfuscator', 5]],
    third: ['decoymirror', 'hotspot', 'mimic', 'frontend', 'spare', 'packer', 'badblock', 'opportunist', 'feeder', 'turncoat', 'sandboxed', 'stunned', 'punisher', 'backtrace', 'swap', 'lag', 'exposed'], // the Decoy from level 4, the Hotspot from 6, the Mimic from 8, the Front End from 10, the Spare from 14, the Packer from 20, the Bad Block from 21; the mechanics list's: the Opportunist from 8, the Feeder and the Turncoat from 10, the Sandbox from 11, the Stunner from 12, the Punisher from 13, the Backtrace from 16, the Swap from 18, the Jitter from 7 (the Desync's, to spread), the Prober from 4 (the Last Stand's)
    parts: [
      // The Scrambler carries the threat, not the Pulse: killing the Pulse first no longer halves the fight.
      { id: 'pulse', name: 'Pulse Node', integrity: 34, armor: 1, veiled: true, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount: 11, interval: 4, first: 3 } },
      { id: 'scrambler', name: 'Scrambler', integrity: 40, armor: 1, veiled: true, loot: 'Signal Key', special: true, attack: { name: 'Scramble', effect: 'scramble', amount: 2, hit: 9, interval: 4, first: 2 } },
    ],
  },
  // The parts plan's P3 (docs/parts-plan.md): two families that open deeper (opens: the level and floor they're first
  // sent from), with their rules in families.mjs. rules: their bodies' rules run in every fight, not just a room's.
  cryptominer: {
    name: 'Cryptominer',
    stem: 'XMRIG',
    threatens: 'Integrity',
    opens: { level: 9, floor: 2 }, rules: true, art: 'ransomware',
    summary: 'The Rig\'s Hash lands every 2 cycles, dealing more each time, and the Rig heats up every cycle. At 100 heat it overheats, stops hashing and burns itself until it breaks. Hitting it across a tick vents it.',
    core: ['surge', 'hash'],
    basic: [['cooler', 1], ['strobe', 1], ['accumulator', 1]],
    third: ['twinrig', 'idletimer', 'backlog', 'damper'], // the Twin Rig (its lever) from 9, the Idle Timer from 9, the Backlog from 12, the Damper from 23 (P4 adds the Reactor, Monitor and Reservoir)
    parts: [
      { id: 'pulse', name: 'Pulse Node', integrity: 34, armor: 1, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount: 12, interval: 4, first: 3 } },
      { id: 'rig', name: 'Rig', integrity: 40, armor: 1, loot: 'ASIC Die', special: true, hash: true, attack: { name: 'Hash', effect: 'damage', amount: 5, interval: 2, first: 2, ramp: 1 } },
    ],
  },
  wiper: {
    name: 'Wiper',
    stem: 'SHAMOON',
    threatens: 'Integrity',
    opens: { level: 19, floor: 4 }, rules: true, art: 'ransomware',
    summary: 'The Degausser\'s Wipe deals damage and takes your strongest ready key off your bar for 3 cycles. A wiped key can\'t be pressed, and its cooldown stands still. Key 1 and SIGINT are never wiped.',
    core: ['surge', 'wipe'],
    basic: [['accumulator', 1], ['repeater', 1], ['buffer', 1]],
    third: ['limiter', 'recyclebin', 'scraper', 'badblock', 'damper', 'coldstore'], // the Limiter from 13, the Recycle Bin (its lever) from 19, the Scraper from 19, the Bad Block from 21, the Damper from 23, the Cold Store from 24 (P4 adds the Latch and Bleeder)
    parts: [
      // The Eraser is its Pulse Node: the plain attacker every basic is matched to.
      { id: 'pulse', name: 'Eraser', integrity: 34, armor: 1, loot: 'Zero Block', attack: { name: 'Zero', effect: 'damage', amount: 12, interval: 4, first: 3 } },
      { id: 'degausser', name: 'Degausser', integrity: 38, armor: 1, loot: 'Degauss Coil', special: true, attack: { name: 'Wipe', effect: 'damage', amount: 10, interval: 5, first: 3, wipe: 'strongest', wipeFor: 3 } },
    ],
  },
  // Priority 3 (docs/content.md 5): floor 2's two bodies, their rules in families.mjs.
  botnet: {
    name: 'Botnet',
    stem: 'MIRAINET',
    threatens: 'Integrity',
    opens: { level: 8, floor: 2 }, rules: true, art: 'worm',
    summary: 'The C&C\'s Volley fires every Zombie at once. Break the C&C and the Zombies scatter: the fight ends, but pays 0.6 of a kill. Clear the Zombies first and it pays 1.5.',
    core: ['surge', 'volley'],
    basic: [['strobe', 1], ['repeater', 1], ['accumulator', 1]],
    third: ['idletimer', 'backlog', 'spare'], // the Idle Timer from 9, the Backlog from 12, the Spare from 14
    parts: [
      { id: 'pulse', name: 'Pulse Node', integrity: 34, armor: 1, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount: 12, interval: 4, first: 3 } },
      // Its Volley is every Zombie's share (data.mjs SWARM: 6 of them, 2 each: at 3 a Volley was 1.5 Pulse Nodes); it shrinks as they break.
      { id: 'cnc', name: 'C&C', integrity: 46, armor: 2, loot: 'C&C Beacon', special: true, cnc: true, attack: { name: 'Volley', effect: 'damage', amount: 12, interval: 4, first: 4 } },
    ],
  },
  logicbomb: {
    name: 'Logic Bomb',
    stem: 'TIMEBOMB',
    threatens: 'Integrity',
    opens: { level: 12, floor: 2 }, rules: true, art: 'ransomware',
    cap: 2.6, // its one attacker carries the whole budget: a Tick may grow to 2.6 of its own (PARTS.cap is 1.3, half a fight's)
    summary: 'The Payload carries a fuse, and your hits on it burn it down. At 0 it detonates for 35% of your max Integrity, and the Payload is gone with its loot.',
    core: ['surge', 'payload'],
    basic: [['strobe', 1], ['repeater', 1], ['accumulator', 1]],
    third: ['idletimer', 'frontend', 'backlog'], // floor 2's natives: the Idle Timer from 9, the Front End from 10, the Backlog from 12
    parts: [
      // The Trigger is its Pulse Node: the plain attacker every basic is matched to.
      { id: 'pulse', name: 'Trigger', integrity: 30, armor: 1, loot: 'Trigger Pin', attack: { name: 'Tick', effect: 'damage', amount: 9, interval: 3, first: 2 } },
      { id: 'payload', name: 'Payload', integrity: 70, bulk: 38, armor: 1, loot: 'Warhead', special: true, payload: true }, // bulk: what it counts for in the family's Integrity when it isn't rolled (a signature's size: the basic doesn't take its pinata's)
    ],
  },
};
for (const [k, f] of Object.entries(FAMILIES)) f.parts.push(...f.basic.map(([id, from]) => basicOf(k, id, from)), ...thirds(k, f.third));

// Strains: variants of a home family, each built around one rule: a named build of its author (authors.mjs), its
// fixed genes (genes) on its rule's part, and its charge's gene (tell.gene). They share their lineage's
// art, materials and leads. They live deeper in the network, never on SPRAWL-00: from its layer
// and its level on, a strain takes the place of the plain family about half the time in what a
// server sends (invaders, outpost natives, swarms). See the strains design doc.
const PULSE = (amount, first) => ({ id: 'pulse', name: 'Pulse Node', integrity: 34, armor: 1, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount, interval: 4, first } });
export const STRAINS = {
  keylogger: {
    lineage: 'ghostroot', from: 4, depth: 2, name: 'Keylogger', genes: ['synclock', 'keystrokedump'], tell: { name: 'Keystorm', gene: 'overcharge' },
    rule: 'A Sync Window opens every cycle. The Logger takes damage only from commands fired inside the window. The Logger logs every command fired outside it. At 3 logs, its Dump deals 18 damage to you. The Logger also Dumps every 6 cycles.',
    answer: 'Fire inside the Sync Window.',
    parts: [PULSE(12, 3), { id: 'logger', name: 'Logger', integrity: 30, armor: 1, loot: 'Logger Spool', special: true, syncOnly: true, attack: { name: 'Dump', effect: 'damage', amount: 18, interval: 6, first: 6, dump: true } }],
  },
  hashrat: {
    lineage: 'cryptominer', from: 5, depth: 2, name: 'Hashrat', genes: ['cycletax'], tell: { name: 'Overcharge', part: 'basic', gene: 'overcharge' },
    rule: 'While the Miner stands, your cooldowns tick down only every other cycle. As the last part left, the Miner\'s Overclock deals 4 damage to you every 2 cycles.',
    answer: 'Break the Miner first.',
    parts: [PULSE(12, 3), { id: 'miner', name: 'Miner', integrity: 30, armor: 0, loot: 'Miner Rig', special: true, tax: true, attack: { name: 'Overclock', effect: 'damage', amount: 4, interval: 2, first: 2, alone: true } }],
  },
  floodgate: {
    lineage: 'worm', from: 6, depth: 2, name: 'Floodgate', genes: ['floodramp'], tell: { name: 'Deluge', gene: 'overcharge' },
    rule: 'The Flooder attacks every cycle, dealing 1 more damage each time. Any delay resets it.',
    answer: 'Delay the Flooder, or break it.',
    parts: [PULSE(12, 4), { id: 'flooder', name: 'Flooder', integrity: 28, armor: 0, loot: 'Flood Valve', special: true, attack: { name: 'Flood', effect: 'damage', amount: 2, interval: 1, first: 2, ramp: 1 } }],
  },
  leech: {
    lineage: 'worm', from: 8, depth: 2, name: 'Leech', genes: ['siphon'], tell: { name: 'Gorge', gene: 'hotfix' },
    rule: 'The Tap\'s Siphon heals the most damaged part for the damage it deals. It also removes 1 burn from that part.',
    answer: 'Shrink the Siphon with shields, or break the Tap.',
    parts: [PULSE(12, 4), { id: 'tap', name: 'Tap', integrity: 28, armor: 1, loot: 'Tap Fang', special: true, attack: { name: 'Siphon', effect: 'damage', amount: 8, interval: 3, first: 3, siphon: true } }],
  },
  sleeper: {
    lineage: 'ghostroot', from: 10, depth: 2, name: 'Sleeper', genes: ['dormant'], tell: { name: 'Wake-up Call', gene: 'overcharge' }, dormant: 6,
    rule: 'Dormant until you deal damage or cycle 6 begins. When it wakes, the Cell\'s Alarm deals 14 damage to you. From then on, the Pulse Node attacks 1 cycle faster.',
    answer: 'Set up before it wakes, then open big.',
    parts: [PULSE(14, 3), { id: 'cell', name: 'Cell', integrity: 32, armor: 1, loot: 'Cell Key', special: true, attack: { name: 'Alarm', effect: 'damage', amount: 14, interval: 5, first: 999, alarm: true } }],
  },
  // Wave 1b: six more for the early climb (levels 3–11), all from layer 2.
  patchwork: {
    lineage: 'worm', from: 3, depth: 2, name: 'Patchwork', genes: ['mend'], tell: { name: 'Hotfix', gene: 'hotfix' },
    rule: 'Every 3 cycles, the Patcher heals the most damaged part for 12. If the Pulse Node breaks first, the Patcher drops its Patch and takes over the Surge.',
    answer: 'Break the Patcher first, or burst a part between heals.',
    parts: [PULSE(12, 4), { id: 'patcher', name: 'Patcher', integrity: 28, armor: 1, loot: 'Patch Kit', special: true, fallback: 'pulse', attack: { name: 'Patch', effect: 'heal', amount: 12, interval: 3, first: 3 } }],
  },
  flicker: {
    lineage: 'ghostroot', from: 4, depth: 2, name: 'Flicker', genes: ['phaseshift'], tell: { name: 'Blink', gene: 'overcharge' },
    rule: 'The Shade attacks only on even cycles. On odd cycles, your hits pass through the Shade and 15% of the damage hits you.',
    answer: 'Hit the Shade on even cycles.',
    parts: [PULSE(13, 3), { id: 'shade', name: 'Shade', integrity: 22, armor: 1, loot: 'Shade Lens', special: true, phase: true, attack: { name: 'Fade', effect: 'damage', amount: 5, interval: 2, first: 2 } }],
  },
  extortion: {
    lineage: 'ransomware', from: 6, depth: 2, name: 'Extortion', genes: ['deadline'], tell: { name: 'Overcharge', part: 'basic', gene: 'overcharge' },
    rule: 'The Demand winds up a Deadline that deals 26 damage to you. Dealing 14 damage to the Demand in the 2 cycles before it lands calls the Deadline off.',
    answer: 'Save a burst for the wind-up.',
    parts: [PULSE(12, 3), { id: 'demand', name: 'Demand', integrity: 40, armor: 0, loot: 'Ransom Note', special: true, attack: { name: 'Deadline', effect: 'damage', amount: 26, interval: 5, first: 4, windup: 14 } }],
  },
  echo: {
    lineage: 'ghostroot', from: 8, depth: 2, name: 'Echo', genes: ['echo'], tell: { name: 'Feedback', gene: 'overcharge' },
    rule: 'While the Echo stands, every hit you take repeats 1 cycle later at half damage. The Echo\'s Reverb also deals 6 damage to you every 4 cycles.',
    answer: 'Break the Echo early.',
    parts: [PULSE(14, 3), { id: 'echo', name: 'Echo', integrity: 30, armor: 1, loot: 'Echo Chamber', special: true, echo: true, attack: { name: 'Reverb', effect: 'damage', amount: 6, interval: 4, first: 3 } }],
  },
  bricker: {
    lineage: 'ransomware', from: 9, depth: 2, name: 'Bricker', genes: ['rage'], tell: { name: 'Brick Wall', gene: 'overcharge' }, enrage: true,
    rule: 'Each part deals 30% more damage once it drops below half Integrity.',
    answer: 'Take each part from healthy to broken in one burst.',
    parts: [PULSE(12, 3), { id: 'locker', name: 'Locker', integrity: 36, armor: 1, loot: 'Brick Key', special: true, attack: { name: 'Brick', effect: 'damage', amount: 10, interval: 3, first: 3 } }],
  },
  overrun: {
    lineage: 'worm', from: 11, depth: 2, name: 'Overrun', genes: ['hivebrood'], tell: { name: 'Swarm', spawn: 1, gene: 'massmailer' },
    rule: 'The Hive spawns fragments. Each fragment\'s bite deals 1 more damage every cycle it lives.',
    answer: 'Clear fragments young, or break the Hive.',
    parts: [PULSE(10, 4), { id: 'hive', name: 'Hive', integrity: 34, armor: 1, loot: 'Hive Comb', special: true, overrun: true, attack: { name: 'Swarm', effect: 'replicate', amount: 1, interval: 4, first: 2 } }],
  },
  // Wave 2 (docs/variety-plan.md 1.1): the mechanics list's parts (mechanics.mjs, by `mech`), each paired by hand, three
  // parts where a feeder is the point. Their mechanics parts spread to wild viruses of their lineage (parts.mjs PARTS.spread).
  lurker: {
    lineage: 'ghostroot', from: 12, depth: 2, name: 'Lurker', genes: ['opportunist'], tell: { name: 'Lure', gene: 'possession', longer: 2 },
    rule: 'The Scrambler Scrambles you. The Opportunist sleeps off the timeline until you carry any debuff. Then it wakes for good, and its Pounce lands every 3 cycles.',
    answer: 'Cut the Scramble or take it on a ◆, or break the Opportunist while it sleeps.',
    parts: [PULSE(11, 3), { id: 'scrambler', name: 'Scrambler', integrity: 30, armor: 1, veiled: true, loot: 'Signal Key', special: true, attack: { name: 'Scramble', effect: 'scramble', amount: 2, hit: 9, interval: 4, first: 2 } },
      { id: 'opportunist', name: 'Opportunist', integrity: 18, armor: 1, veiled: true, loot: 'Lurk Sensor', mech: 'opportunist', attack: { name: 'Pounce', effect: 'damage', amount: 5, interval: 3, first: 999 } }],
  },
  bloodhound: {
    lineage: 'ransomware', from: 13, depth: 2, name: 'Bloodhound', genes: ['predator'], tell: { name: 'Bloodlust', gene: 'fulldisk' },
    rule: 'The Encryptor Encrypts you. While you are Encrypted, the Predator\'s Bite lands every cycle.',
    answer: 'Cleanse the encryption at once, or race the Predator.',
    parts: [PULSE(12, 3), { id: 'encryptor', name: 'Encryptor', integrity: 30, armor: 1, loot: 'Cipher Seed', special: true, attack: { name: 'Encrypt', effect: 'encrypt', amount: 4, interval: 5, first: 4 } },
      { id: 'predator', name: 'Predator', integrity: 18, armor: 1, loot: 'Fang Chip', mech: 'predator', attack: { name: 'Bite', effect: 'damage', amount: 2, interval: 3, first: 3 } }],
  },
  scythe: {
    lineage: 'ransomware', from: 14, depth: 2, name: 'Scythe', genes: ['volatile', 'harvester'], tell: { name: 'Meltdown', gene: 'overcharge' },
    rule: 'The Volatile Corrupts you for 3 cycles, and cleansing that Corrupted deals what it had left at once. The Harvester\'s Reap consumes your Corrupted for 4% of your max for each cycle it had left.',
    answer: 'Cleanse behind a shield before the Reap, or break the Harvester first.',
    parts: [PULSE(12, 3), { id: 'volatile', name: 'Volatile', integrity: 26, armor: 1, loot: 'Unstable Cell', special: true, mech: 'volatile', attack: { name: 'Unstable', effect: 'damage', amount: 4, interval: 4, first: 3 } },
      { id: 'harvester', name: 'Harvester', integrity: 20, armor: 1, loot: 'Reaper Blade', mech: 'harvester', attack: { name: 'Reap', effect: 'damage', amount: 3, interval: 4, first: 4 } }],
  },
  doomsday: {
    lineage: 'worm', from: 15, depth: 2, name: 'Doomsday', genes: ['countdown', 'leak'], tell: { name: 'Zero Hour', part: 'pulse', gene: 'overcharge' },
    rule: 'The Countdown counts the commands you fire. At 10, every part attacks at once. The Leaker\'s Drip leaks you for 3 cycles, and each command you fire then costs 3% of your max. Holding is free, and it doesn\'t count.',
    answer: 'Hold while you leak, or break the Countdown.',
    parts: [PULSE(12, 4), { id: 'countdown', name: 'Countdown', integrity: 26, armor: 1, loot: 'Tick Counter', special: true, mech: 'countdown' },
      { id: 'leaker', name: 'Leaker', integrity: 18, armor: 1, loot: 'Drip Valve', mech: 'leak', attack: { name: 'Drip', effect: 'damage', amount: 3, interval: 4, first: 3 } }],
  },
  badblood: {
    lineage: 'worm', from: 16, depth: 2, name: 'Bad Blood', genes: ['vendetta', 'amplifier'], tell: { name: 'Blood Feud', gene: 'overcharge' },
    rule: 'Each cycle the Amplifier boosts the next attack of the Pulse Node or the Vendetta, in turn, by 50%. While the Vendetta stands, each other part you break makes the rest hit 20% harder.',
    answer: 'Break the Vendetta first, then the part the Amplifier boosts.',
    parts: [PULSE(12, 4), { id: 'vendetta', name: 'Vendetta', integrity: 26, armor: 1, loot: 'Grudge File', special: true, mech: 'vendetta', attack: { name: 'Grudge', effect: 'damage', amount: 5, interval: 3, first: 3 } },
      { id: 'amplifier', name: 'Amplifier', integrity: 18, armor: 1, loot: 'Gain Stage', mech: 'amplifier' }],
  },
  bodysnatcher: {
    lineage: 'ghostroot', from: 18, depth: 2, name: 'Bodysnatcher', genes: ['swap', 'stunned'], tell: { name: 'Body Swap', gene: 'overcharge' },
    rule: 'The Swap\'s Pass Throttles you for 2 cycles. While the Swap stands, your next command hit moves your Throttled, Exposed or Corrupted onto the part it hits. The Stunner\'s Jolt Stuns you, and your next command does not fire.',
    answer: 'Pass the Throttle to the part whose hit you want weak, and take the Jolt on a ◆.',
    parts: [PULSE(13, 3), { id: 'swap', name: 'Swap', integrity: 26, armor: 1, veiled: true, loot: 'Swap File', special: true, mech: 'swap', attack: { name: 'Pass', effect: 'damage', amount: 4, interval: 4, first: 3 } },
      { id: 'stunner', name: 'Stunner', integrity: 18, armor: 1, veiled: true, loot: 'Jolt Coil', mech: 'stunner', attack: { name: 'Jolt', effect: 'damage', amount: 3, interval: 5, first: 4 } }],
  },
  thornwall: {
    lineage: 'worm', from: 20, depth: 2, name: 'Thornwall', genes: ['thorns', 'bodyguard'], tell: { name: 'Briar', gene: 'overcharge' },
    rule: 'Each command that hits the Thorns leaves you Corrupted for 1% of your max a cycle, for 3 cycles. At the end of each cycle, the Bodyguard shields the part your command hit for 15% of its max. The shield takes only commands.',
    answer: 'Switch targets each cycle, and burn the Thorns.',
    parts: [PULSE(13, 3), { id: 'thorns', name: 'Thorns', integrity: 26, armor: 1, loot: 'Thorn Mesh', special: true, mech: 'thorns', attack: { name: 'Prick', effect: 'damage', amount: 4, interval: 4, first: 3 } },
      { id: 'bodyguard', name: 'Bodyguard', integrity: 20, armor: 1, loot: 'Guard Plate', mech: 'bodyguard' }],
  },
  desync: {
    lineage: 'ghostroot', from: 22, depth: 2, name: 'Desync', genes: ['sandboxed', 'lag'], tell: { name: 'Clock Skew', gene: 'overcharge' },
    rule: 'The Jitter lags you for 2 cycles, and your command lands after the virus acts. The Sandbox\'s Contain Sandboxes you for 1 cycle, and only quiet commands fire.',
    answer: 'Shield a cycle early while you lag, and land your direct hits before the Contain.',
    parts: [PULSE(13, 3), { id: 'sandbox', name: 'Sandbox', integrity: 26, armor: 1, veiled: true, loot: 'Sandbox Shell', special: true, mech: 'sandbox', attack: { name: 'Contain', effect: 'damage', amount: 4, interval: 4, first: 3 } },
      { id: 'jitter', name: 'Jitter', integrity: 18, armor: 1, veiled: true, loot: 'Jitter Buffer', mech: 'lag', attack: { name: 'Jitter', effect: 'damage', amount: 3, interval: 4, first: 2 } }],
  },
  junkyard: {
    lineage: 'worm', from: 24, depth: 2, name: 'Junkyard', genes: ['junk', 'backtrace'], tell: { name: 'Scrap Heap', gene: 'overcharge' },
    rule: 'The Junker\'s Junk puts a dead key on your bar. Firing it clears it, and that is your command. Each cycle, each status you carry adds a stack to the Backtrace. At 5, it calls in a fragment.',
    answer: 'Clear the junk at once, or break the Backtrace.',
    parts: [PULSE(13, 4), { id: 'junker', name: 'Junker', integrity: 26, armor: 1, loot: 'Junk Page', special: true, mech: 'junk', attack: { name: 'Junk', effect: 'damage', amount: 4, interval: 4, first: 2 } },
      { id: 'backtrace', name: 'Backtrace', integrity: 20, armor: 1, loot: 'Trace Log', mech: 'backtrace' }],
  },
  laststand: {
    lineage: 'ghostroot', from: 26, depth: 2, name: 'Last Stand', genes: ['turncoat', 'exposed'], tell: { name: 'Last Rites', gene: 'overcharge' },
    rule: 'The Prober\'s Probe Exposes you, and your next incoming hit deals 50% more. A ◆ on you blocks it. Below half your Integrity, the Turncoat\'s Turn Scrambles you for 2 cycles too.',
    answer: 'Stay over half, and take the Probe on a ◆.',
    parts: [PULSE(13, 4), { id: 'turncoat', name: 'Turncoat', integrity: 26, armor: 1, veiled: true, loot: 'Turn Key', special: true, mech: 'turncoat', attack: { name: 'Turn', effect: 'damage', amount: 5, interval: 3, first: 3 } },
      { id: 'prober', name: 'Prober', integrity: 16, armor: 0, veiled: true, loot: 'Probe Tip', mech: 'exposed', attack: { name: 'Probe', effect: 'damage', amount: 3, interval: 3, first: 2 } }],
  },
  sweatshop: {
    lineage: 'ransomware', from: 28, depth: 2, name: 'Sweatshop', genes: ['feeder'], tell: { name: 'Overtime', gene: 'fulldisk' },
    rule: 'The Encryptor Encrypts you. At the end of each cycle, the Feeder heals the most damaged part by 2% of its max for each debuff you carry.',
    answer: 'Cleanse the encryption, or break the Feeder first.',
    parts: [PULSE(13, 3), { id: 'encryptor', name: 'Encryptor', integrity: 30, armor: 1, loot: 'Cipher Seed', special: true, attack: { name: 'Encrypt', effect: 'encrypt', amount: 4, interval: 5, first: 3 } },
      { id: 'feeder', name: 'Feeder', integrity: 20, armor: 1, loot: 'Feed Tube', mech: 'feeder' }],
  },
};
// Wave 3 (docs/variety-plan.md 1.3): each old strain's mutated form, the strain plus one mechanics part that sharpens
// its lesson, named by the part's adjective, from 10 levels past the strain's own. It keeps the strain's rule, tell and
// author, and its part spreads as any strain's does.
const MUTANT = (base, gene, part, rule, answer) => { const b = STRAINS[base]; return { ...b, from: b.from + 10, name: `${GENES[gene].adj} ${b.name}`, genes: [...b.genes, gene], mutates: base, rule: `${b.rule} ${rule}`, answer, parts: [...b.parts, part] }; };
Object.assign(STRAINS, {
  leakingkeylogger: MUTANT('keylogger', 'leak', { id: 'leaker', name: 'Leaker', integrity: 18, armor: 1, loot: 'Drip Valve', mech: 'leak', attack: { name: 'Drip', effect: 'damage', amount: 3, interval: 4, first: 3 } },
    'The Leaker\'s Drip leaks you for 3 cycles, and each command you fire then costs 3% of your max.', 'Fire inside the Sync Window, and hold while you leak.'),
  junkinghashrat: MUTANT('hashrat', 'junk', { id: 'junker', name: 'Junker', integrity: 20, armor: 1, loot: 'Junk Page', mech: 'junk', attack: { name: 'Junk', effect: 'damage', amount: 3, interval: 4, first: 3 } },
    'The Junker\'s Junk puts a dead key on your bar. Firing that key clears it, and that is your command.', 'Break the Miner first, and clear the junk when the key matters.'),
  amplifiedfloodgate: MUTANT('floodgate', 'amplifier', { id: 'amplifier', name: 'Amplifier', integrity: 18, armor: 1, loot: 'Gain Stage', mech: 'amplifier' },
    'Each cycle the Amplifier boosts the next attack of the Pulse Node or the Flooder, in turn, by 50%.', 'Delay the boosted Flood, or break the Amplifier.'),
  feedingleech: MUTANT('leech', 'feeder', { id: 'feeder', name: 'Feeder', integrity: 20, armor: 1, loot: 'Feed Tube', mech: 'feeder' },
    'Each cycle the Feeder heals the most damaged part by 2% of its max for each debuff you carry.', 'Stay clean, shield the Siphon, and break the Tap.'),
  lurkingsleeper: MUTANT('sleeper', 'opportunist', { id: 'opportunist', name: 'Opportunist', integrity: 20, armor: 1, loot: 'Lurk Sensor', mech: 'opportunist', attack: { name: 'Pounce', effect: 'damage', amount: 5, interval: 3, first: 999 } },
    'The Opportunist sleeps on until you carry any debuff. Then it wakes for good, and its Pounce lands every 3 cycles.', 'Set up clean, then open big.'),
  guardedpatchwork: MUTANT('patchwork', 'bodyguard', { id: 'bodyguard', name: 'Bodyguard', integrity: 22, armor: 1, loot: 'Guard Plate', mech: 'bodyguard' },
    'Each cycle the Bodyguard shields the part your command hit for 15% of its max.', 'Switch targets, and break the Patcher between heals.'),
  laggingflicker: MUTANT('flicker', 'lag', { id: 'jitter', name: 'Jitter', integrity: 18, armor: 1, loot: 'Jitter Buffer', mech: 'lag', attack: { name: 'Jitter', effect: 'damage', amount: 3, interval: 4, first: 3 } },
    'The Jitter\'s hit lags you for 2 cycles, and your command lands after the virus acts.', 'Hit the Shade on even cycles, and break the Jitter early.'),
  probingextortion: MUTANT('extortion', 'exposed', { id: 'prober', name: 'Prober', integrity: 16, armor: 0, loot: 'Probe Tip', mech: 'exposed', attack: { name: 'Probe', effect: 'damage', amount: 3, interval: 3, first: 2 } },
    'The Prober\'s Probe leaves you Exposed, and your next incoming hit deals 50% more.', 'Save a burst for the wind-up, or a ◆ for the Deadline.'),
  volatileecho: MUTANT('echo', 'volatile', { id: 'volatile', name: 'Volatile', integrity: 20, armor: 1, loot: 'Unstable Cell', mech: 'volatile', attack: { name: 'Unstable', effect: 'damage', amount: 3, interval: 4, first: 3 } },
    'The Volatile Corrupts you for 3 cycles, and cleansing that Corrupted deals what it had left at once.', 'Break the Echo early, and let the Corrupted run out.'),
  vengefulbricker: MUTANT('bricker', 'vendetta', { id: 'vendetta', name: 'Vendetta', integrity: 20, armor: 1, loot: 'Grudge File', mech: 'vendetta' },
    'While the Vendetta stands, each other part you break makes the rest hit 20% harder.', 'Break the Vendetta first, then each part in one burst.'),
  countingoverrun: MUTANT('overrun', 'countdown', { id: 'countdown', name: 'Countdown', integrity: 22, armor: 1, loot: 'Tick Counter', mech: 'countdown' },
    'The Countdown counts the commands you fire. At 10, every part attacks at once, the fragments too. Holding doesn\'t count.', 'Clear fragments young, and hold before the count comes due.'),
});
for (const [k, st] of Object.entries(STRAINS)) st.author = buildAuthor(k);
// The strains a family can field at a level, on a server this many floors down.
export const strainsFor = (family, level, depth = 99) => Object.keys(STRAINS).filter((k) => STRAINS[k].lineage === family && level >= STRAINS[k].from && depth >= (STRAINS[k].depth || 2));
// The spread (docs/variety-plan.md 1.2): the mechanics-list genes of the strains a family fields at a level and depth.
// A wild virus of that family can roll their parts as a third, at PARTS.spread (parts.mjs weightOf).
export const spreadOf = (family, level, depth) => new Set(strainsFor(family, level, depth || 1).flatMap((k) => STRAINS[k].genes.filter((g) => MECH_GENES.has(g))));
// The strain a family's spread part came from (the Codex names it): the earliest that spreads it.
export const spreadFrom = (family, gene) => Object.keys(STRAINS).filter((k) => STRAINS[k].lineage === family && STRAINS[k].genes.includes(gene) && MECH_GENES.has(gene)).sort((a, b) => STRAINS[a].from - STRAINS[b].from)[0] || null;
export const STRAIN_SHARE = 0.5;

// Grades: the same virus, bigger. Floor 1 servers send v1 (the starter numbers), floors 2 and 3 v2,
// floor 4 and deeper v3 (where the old layer 3 began, by level). Only the stats change: Integrity, attack damage, and at
// v3 one more armor chit on the basic part. (On top of the level a deeper server already adds.)
export const GRADES = { 1: { hp: 1, dmg: 1, armor: 0 }, 2: { hp: 1.15, dmg: 1.1, armor: 0 }, 3: { hp: 1.35, dmg: 1.25, armor: 0 } };
export const gradeFor = (floor) => ((floor || 1) <= 1 ? 1 : floor <= 3 ? 2 : 3);
// What a server this deep sends: its grade, and maybe a strain (fixed by the seed).
// native: the network's native strain (network.mjs), STRAIN_NATIVE times as likely as its family's others there.
export const STRAIN_NATIVE = 5;
export function variantFor(family, level, depth, seed, native = null) {
  const grade = gradeFor(depth);
  const pool = strainsFor(family, level, depth || 1), roll = rng((seed ^ 0x5bd1e995) >>> 0);
  if (!pool.length || roll() >= STRAIN_SHARE) return { grade, strain: null };
  const w = (k) => (k === native ? STRAIN_NATIVE : 1);
  let r = roll() * pool.reduce((n, k) => n + w(k), 0), strain = pool.at(-1);
  for (const k of pool) { r -= w(k); if (r < 0) { strain = k; break; } }
  return { grade, strain };
}

// Guards found out in the net. Never picked for home intrusions. Lighter: you have 50 Integrity.
export const GUARDS = {
  watchdog: {
    name: 'Watchdog',
    threatens: 'Integrity',
    guard: true,
    art: 'watchdog',
    summary: 'A security program guarding a directory. Its Tracker lands one big hit every 5 cycles.',
    parts: [
      { id: 'sentry', name: 'Sentry', integrity: 24, armor: 0, loot: 'Sentry Lens', attack: { name: 'Sweep', effect: 'damage', amount: 6, interval: 3, first: 2 } },
      { id: 'tracker', name: 'Tracker', integrity: 28, armor: 1, loot: 'Tracker Core', special: true, attack: { name: 'Trace-back', effect: 'damage', amount: 16, interval: 5, first: 4 } },
    ],
  },
  // Part ids match the Ghostroot art regions, so it draws as a veiled root creature.
  sentinel: {
    name: 'Sentinel',
    threatens: 'Integrity',
    guard: true,
    art: 'ghostroot',
    summary: 'A veiled security program. Its parts hide their timers while they wear ◆.',
    parts: [
      { id: 'pulse', name: 'Lens', integrity: 24, armor: 1, veiled: true, loot: 'Sentinel Lens', attack: { name: 'Glare', effect: 'damage', amount: 10, interval: 4, first: 3 } },
      { id: 'scrambler', name: 'Lockout', integrity: 24, armor: 1, veiled: true, loot: 'Lockout Relay', special: true, attack: { name: 'Lockout', effect: 'damage', amount: 7, interval: 3, first: 2 } },
    ],
  },
  // Worm-shaped guard: its Brood spawns fragments that gnaw your Integrity.
  crawler: {
    name: 'Crawler',
    threatens: 'Integrity',
    guard: true,
    art: 'worm',
    summary: 'A nesting guard. Its Brood spawns fragments that deal damage to your Integrity every cycle. If the Maw breaks first, the Brood takes over its Bite.',
    parts: [
      { id: 'pulse', name: 'Maw', integrity: 24, armor: 0, loot: 'Crawler Maw', attack: { name: 'Bite', effect: 'damage', amount: 7, interval: 3, first: 2 } },
      { id: 'replicator', name: 'Brood', integrity: 28, armor: 1, loot: 'Brood Seed', special: true, fallback: 'pulse', attack: { name: 'Brood', effect: 'replicate', amount: 1, interval: 4, first: 3 } },
    ],
  },
  // Ransomware-shaped guard: the Shredder winds up one heavy strike.
  shredder: {
    name: 'Shredder',
    threatens: 'Integrity',
    guard: true,
    art: 'ransomware',
    summary: 'An archive guard. Its Shredder lands one heavy strike on your Integrity every 5 cycles.',
    parts: [
      { id: 'pulse', name: 'Grinder', integrity: 26, armor: 1, loot: 'Grinder Core', attack: { name: 'Grind', effect: 'damage', amount: 9, interval: 4, first: 3 } },
      { id: 'encryptor', name: 'Shredder', integrity: 26, armor: 1, loot: 'Shredder Blade', special: true, attack: { name: 'Shred', effect: 'damage', amount: 14, interval: 5, first: 4 } },
    ],
  },
  // ICE: countermeasures that replace a Watchdog or Sentinel on layer 2 and deeper, about half
  // the time. Each has one rule (shown as a tag in the fight header).
  // Ransomware-shaped: the Keyring re-arms the Gate to full armor every 4 cycles.
  bouncer: {
    name: 'Bouncer',
    threatens: 'Integrity',
    guard: true,
    ice: true,
    art: 'ransomware',
    rule: 'Every 4 cycles, the Keyring re-arms the Gate to full ◆, for as long as it lives. The Keyring has no attack of its own. If the Gate breaks first, the Keyring takes over its Ram.',
    answer: 'Break the Gate between re-arms.',
    summary: 'ICE on the door. Its Keyring re-arms the Gate, and takes over its Ram if the Gate breaks first.',
    parts: [
      { id: 'pulse', name: 'Gate', integrity: 30, armor: 3, loot: 'Gate Hinge', attack: { name: 'Ram', effect: 'damage', amount: 10, interval: 3, first: 2 } },
      { id: 'encryptor', name: 'Keyring', integrity: 22, armor: 1, loot: 'Keyring', special: true, rearm: 4, fallback: 'pulse' },
    ],
  },
  // Watchdog-shaped: the longer the fight, the harder the Trace-back.
  tracer: {
    name: 'Tracer',
    threatens: 'Integrity',
    guard: true,
    ice: true,
    art: 'watchdog',
    rule: 'The Tracker\'s Trace-back deals more damage every cycle the fight goes on.',
    answer: 'Break the Tracker early.',
    summary: 'Trace ICE. Every cycle you spend brings it closer.',
    parts: [
      { id: 'sentry', name: 'Probe', integrity: 22, armor: 0, loot: 'Probe Lens', attack: { name: 'Ping', effect: 'damage', amount: 4, interval: 2, first: 2 } },
      { id: 'tracker', name: 'Tracker', integrity: 28, armor: 1, loot: 'Trace Coil', special: true, attack: { name: 'Trace-back', effect: 'damage', amount: 6, interval: 3, first: 3, grow: 2 } },
    ],
  },
};

// Every mutation is visible from the start and changes a decision. A mutation is a passive rule gene a wild virus
// rolls (genes.mjs, mutation: true): its rule is the gene's. Rerouting is retired (every v2+ virus is Linked now,
// combat.mjs), and only lingers on old saves' viruses.
const mutation = (id) => ({ name: GENES[id].name, rule: GENES[id].does, gene: id });
export const MUTATIONS = {
  armored: mutation('armored'),
  regenerative: mutation('regenerative'),
  hasty: mutation('hasty'),
  rerouting: { name: 'Rerouting', rule: 'When a part breaks, a third of its attack damage reroutes to the surviving part that attacks next.', retired: true, gene: 'linked' },
  adaptive: mutation('adaptive'),
};

// The mutations a virus can roll (a retired one only lingers on old saves' viruses).
export const ROLLED_MUTATIONS = Object.keys(MUTATIONS).filter((k) => !MUTATIONS[k].retired);

export const FIXTURES = {
  cryptjack: { name: 'CRYPTJACK', family: 'ransomware', mutation: null, threat: 15 },
  splinter: { name: 'SPLINTER', family: 'worm', mutation: 'regenerative', threat: 14 },
  ghostroot: { name: 'GHOSTROOT', family: 'ghostroot', mutation: 'hasty', threat: 15 },
  xmrig: { name: 'XMRIG', family: 'cryptominer', mutation: null, threat: 18 },
  shamoon: { name: 'SHAMOON', family: 'wiper', mutation: null, threat: 28 },
  mirainet: { name: 'MIRAINET', family: 'botnet', mutation: null, threat: 17 },
  timebomb: { name: 'TIMEBOMB', family: 'logicbomb', mutation: null, threat: 21 },
  watchdog: { name: 'WATCHDOG', family: 'watchdog', mutation: null, threat: 13 },
  sentinel: { name: 'SENTINEL', family: 'sentinel', mutation: null, threat: 13 },
  crawler: { name: 'CRAWLER', family: 'crawler', mutation: null, threat: 13 },
  shredder: { name: 'SHREDDER', family: 'shredder', mutation: null, threat: 13 },
  bouncer: { name: 'BOUNCER', family: 'bouncer', mutation: null, threat: 13 },
  tracer: { name: 'TRACER', family: 'tracer', mutation: null, threat: 13 },
};

// A Botnet's Zombies (createVirus): their Integrity at level 6 scale, and how many from each level.
export const SWARM = { integrity: 8, count: [[1, 6], [15, 7], [25, 8]] };

// Bodies that live only in server rooms (dist/families.mjs registers the Trojan and the Exfil here). They are kept out of
// FAMILIES so nothing outside the rooms rolls them.
export const ROOM_FAMILIES = {};
const familyOf = (id) => FAMILIES[id] || GUARDS[id] || ROOM_FAMILIES[id];

export const TICKER = ['SCRAP 14.22 +1.8%', 'ZERO-DAY 441.08 −3.1%', 'KESSLER NETWORK DENIES BREACH', 'BOUNTY: VANTA NODE / 850C', 'SECTOR 07: RELAY TRAFFIC UNUSUAL'];

function rng(seed) {
  let state = (seed ^ 0x9e3779b9) >>> 0;
  state = Math.imul(state ^ (state >>> 16), 0x21f0aaad) >>> 0;
  state = Math.imul(state ^ (state >>> 15), 0x735a2d97) >>> 0;
  return () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296);
}

export function makePart(spec, kind, scale, extraArmor = 0) {
  const max = Math.max(1, Math.round(spec.integrity * scale * (kind === 'fragment' ? 1 : CONFIG.partToughness)));
  const worn = (spec.armor || 0) + extraArmor;
  const armor = spec.spare?.armor != null ? spec.spare.armor : spec.reflect ? Math.min(worn, CONFIG.decoy.veil) : worn >= 2 ? Math.round(worn * CONFIG.armorScale) : worn; // 2 → 3, 3 → 5, 4 → 6 (a Spare's sleeping ◆: as written, genes.mjs spare)
  return {
    id: spec.id,
    name: spec.name,
    kind,
    integrity: max,
    max,
    armor,
    maxArmor: armor,
    patchAt: null,
    veiled: !!spec.veiled,
    loot: spec.loot || null,
    special: !!spec.special,
    syncOnly: !!spec.syncOnly, // Keylogger's Logger: only commands fired in a Sync Window hurt it
    ...(spec.hash ? { hash: true } : {}), // the Cryptominer's Rig (families.mjs: heat, vent)
    ...(spec.twinrig ? { twinrig: true } : {}), // its Twin Rig: a second Rig on the same heat
    ...(spec.bin ? { bin: true } : {}), // the Wiper's Recycle Bin: holds the wiped key
    ...(spec.cnc ? { cnc: true } : {}), // the Botnet's C&C: its Volley is its Zombies' (families.mjs)
    ...(spec.payload ? { payload: true } : {}), // the Logic Bomb's Payload: a fuse your hits burn down (families.mjs)
    ...(spec.zombie ? { zombie: true, noTicks: true } : {}), // a Botnet's Zombie: no ticks, no attack of its own
    tax: !!spec.tax, // Hashrat's Miner: your cooldowns run at half speed while it lives
    phase: !!spec.phase, // Flicker's Shade: only there on even cycles
    echo: !!spec.echo, // Echo: every hit you take repeats next cycle at half
    overrun: !!spec.overrun, // Overrun's Hive: its fragments bite harder every cycle
    rearm: spec.rearm || 0, // Bouncer's Keyring: re-arms the other part every N cycles
    ward: spec.ward || null, // Lockbox: the part it wards loses at most CONFIG.ward of its max a cycle
    twin: spec.twin || null, // Mirror: its twin; break one while the other lives and it reboots
    reflect: spec.reflect || 0, // Decoy: every Nth cycle its beat bends your command (combat.mjs bendCommand), the first on cycle CONFIG.decoy.first
    reflectOff: spec.reflect ? (spec.reflect - (CONFIG.decoy.first % spec.reflect)) % spec.reflect : 0,
    lock: spec.lock || null, // Mutex: the part it holds a lock (a shield) on
    deadman: !!spec.deadman, // Tripwire: break it while the others live and they go loud
    command: !!spec.command, // C2 Node: fragments gnaw harder while it lives, and drop when it breaks
    mimic: !!spec.mimic, // Mimic: plays your last command back at you (its tell)
    fallback: spec.fallback || (!spec.attack && spec.ward) || null, // Fallback (Keyring, Brood, Patcher, Cooler; a Lockbox or Pool Lock with no attack, on the part it wards; never the Mutex: on DEADBOLT it took the reader under its band): the part whose attack it takes over when that part breaks
    // The parts plan (BASICS, genes.mjs): only on the parts that carry them, so every other part is built as it was.
    ...(spec.pool === 'basic' ? { basic: true } : {}), ...(spec.copy ? { copy: true } : {}),
    ...(spec.accum ? { accum: true } : {}), ...(spec.taps ? { taps: spec.taps } : {}), ...(spec.buffer ? { buffer: { ...spec.buffer } } : {}),
    ...(spec.cipher ? { cipher: spec.cipher } : {}), ...(spec.fanin ? { fanin: spec.fanin } : {}), ...(spec.obfuscate ? { obfuscate: true } : {}),
    ...(spec.fuse ? { fuse: true } : {}), ...(spec.hotspot ? { hotspot: true } : {}), ...(spec.idle ? { idle: spec.idle } : {}), ...(spec.front ? { front: true } : {}), ...(spec.backlog ? { backlog: spec.backlog } : {}),
    ...(spec.limit ? { limit: spec.limit } : {}), ...(spec.spare ? { spare: { ...spec.spare } } : {}), ...(spec.scrape ? { scrape: spec.scrape } : {}),
    ...(spec.packer ? { packer: true } : {}), ...(spec.badblock ? { badblock: spec.badblock } : {}), ...(spec.damper ? { damper: true } : {}), ...(spec.frozen ? { frozen: spec.frozen } : {}),
    ...(spec.mech ? { mech: spec.mech } : {}), // the mechanics list (mechanics.mjs): its rule, by id
    ...(spec.wardCommands ? { wardCommands: true } : {}), // HASHLORD's Pool Lock: its ward holds back your commands only, not burns or helpers
    ...(spec.role ? { role: spec.role } : {}), // the floor 4 bosses' parts (floorbosses.mjs)
    ...(spec.gavel ? { gavel: true } : {}), ...(spec.noTicks ? { noTicks: true } : {}), ...(spec.deadline ? { deadline: true } : {}), ...(spec.frame != null ? { frame: spec.frame } : {}), ...(spec.beat ? { beat: true } : {}), // the floor bosses' own parts (floorbosses.mjs)
    ...(spec.lien ? { lien: spec.lien } : {}), ...(spec.broadcast ? { broadcast: true } : {}), // REPO MAN's Ledger (its Collection grows by each Lien), RELAY-KING's Relay
    attack: spec.attack ? { ...spec.attack, due: spec.attack.first, amount: spec.attack.amount } : null,
    exposedUntil: 0,
    lastDamaged: 0,
    boosted: false,
  };
}

// What an enemy's level adds beyond size: an armor chit on the signature part at level 3
// and again at 7, one on the basic part at 13, and first attacks a cycle sooner from 15.
// (Threat = level + 9.) Home intrusions reach these as the server levels up; deep guards sooner.
export const THREAT_STEPS = { armor: [{ threat: 14, part: 'special' }, { threat: 16, part: 'special' }, { threat: 22, part: 'basic' }], sooner: 24 };

// The late step (CONFIG.runLate) at an enemy level: 1 up to the first point, linear between points, flat after.
export function runLate(level, pts = CONFIG.runLate) {
  if (!pts?.length || level <= pts[0][0]) return 1;
  for (let i = 1; i < pts.length; i++) if (level <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + ((y - x) * (level - a)) / (b - a); }
  return pts.at(-1)[1];
}
// Power at a level: CONFIG.powerPerLevel more per level, compounding from level 1 (players and enemies alike).
export const power = (level) => (1 + CONFIG.powerPerLevel) ** (Math.max(1, level) - 1);
// The level line (CONFIG.levelLine), and the lift: power over the line. A flat number tuned on the line (an item's
// stats, a unique's +6 damage, a talent's +4 Integrity) is that number × lift(its level), so it keeps its weight.
export const line = (level) => 1 + CONFIG.levelLine * (Math.max(1, level) - 1);
export const lift = (level) => power(level) / line(level);
// A flat number at a level: n × lift, whole, never under 1.
export const lifted = (n, level) => Math.max(1, Math.round(n * lift(level)));
// Your own line (CONFIG.ownPerLevel): what your level alone gives you.
export const own = (level) => { const L = Math.max(1, level), F = Math.max(1, CONFIG.ownFrom || 1); return power(Math.min(L, F)) * (1 + CONFIG.ownPerLevel * Math.max(0, L - F)); };
// Gear's fill at an item level (CONFIG.gearFill), and a flat item number lifted and filled.
export const gearFill = (level) => runLate(level, CONFIG.gearFill);
export const filled = (n, level) => Math.max(1, Math.round(n * lift(level) * gearFill(level)));
// Enemies match you level for level (no soft start: the first fights should cost something), and take the depth step
// (CONFIG.floorStep.mob) smoothly by level, the same on any floor: nothing jumps at a floor's edge. A breach's fights
// (short) keep their own pace without it, as they skip fight length.
const depthOf = (L) => (L <= 6 ? 0 : L < 9.5 ? (L - 6) / 3.5 : (L - 3.5) / 6);
export const mobPower = (level, short = false) => power(level) * (short ? 1 : (1 + CONFIG.floorStep.mob) ** depthOf(Math.max(1, level)));

// ---------- crew bosses (raid.mjs) ----------
// Each phase gives every role a job (docs/bosses.md has the review sheet). Mechanic kinds and their fields
// are in raid.mjs MECHANICS; size is a share of the victim's max Integrity (scaled down before level 16).
// THE FOREMAN: the tank and interrupt check.
const FOREMAN = {
  targets: { pulse: 'aggro' },
  quiet: ['encryptor'], // its Encryptor casts now: CLOCK IN, then LAYOFFS (casts the crew can stop), and breaking it stops both
  enrage: { name: 'Mass Layoff', size: 0.2 },
  phases: [
    { from: 1, name: 'Day shift', mechs: [
      { id: 'pinkslip', kind: 'buster', name: 'Pink Slip', target: 'aggro', size: 0.9, every: 6, first: 4 },
      { id: 'bell', kind: 'pulse', name: 'Shift Bell', size: 0.1, every: 5, first: 3 },
      { id: 'payroll', kind: 'priority', name: 'Payroll Lockbox', hp: 0.07, ward: 0.75, fuse: 4, size: 0.3, every: 10, first: 2 },
      { id: 'scabs', kind: 'adds', name: 'Scab', target: 'marked', count: 2, hp: 0.02, hit: 0.07, every: 7, first: 6 },
      { id: 'clockin', kind: 'pulse', name: 'Clock In', cast: true, interrupt: true, size: 0.45, every: 5, first: 3, source: 'encryptor' },
    ] },
    { from: 0.5, name: 'Layoffs', say: 'The Foreman starts the layoffs. LAYOFFS compiles every 5 cycles, and every PINK SLIP leaves Thermal Stress.', mechs: [
      { id: 'pinkslip', kind: 'buster', name: 'Pink Slip', target: 'aggro', size: 0.9, every: 6, first: 3, stress: true },
      { id: 'bell', kind: 'pulse', name: 'Shift Bell', size: 0.1, every: 5, first: 4 },
      { id: 'scabs', kind: 'adds', name: 'Scab', target: 'marked', count: 2, hp: 0.02, hit: 0.07, every: 7, first: 4 },
      { id: 'layoffs', kind: 'dot', name: 'Layoffs', target: 'crew', cast: true, interrupt: true, size: 0.08, lasts: 99, every: 5, first: 2, source: 'encryptor' },
    ] },
  ],
};
// HEATSINK: the healer check.
const HEATSINK = {
  targets: { pulse: 'aggro', mirror: 'lowest' },
  enrage: { name: 'Thermal Runaway', size: 0.2 },
  quiet: ['replicator'], // its Replicator sends workers (the adds below) instead of fragments
  phases: [
    { from: 1, name: 'Warm loop', mechs: [
      { id: 'spike', kind: 'pulse', name: 'Thermal Spike', size: 0.06, grow: 0.012, every: 3, first: 3 },
      { id: 'overheat', kind: 'burst', name: 'Overheat', target: 'marked', size: 0.3, every: 5, first: 4 },
      { id: 'leak', kind: 'dot', name: 'Coolant Leak', target: 'marked', count: 1, size: 0.1, lasts: 99, every: 4, first: 2, from: 12 },
      { id: 'workers', kind: 'adds', name: 'Coolant Worker', target: 'marked', count: 2, hp: 0.025, hit: 0.05, every: 7, first: 5, source: 'replicator' },
      { id: 'stall', kind: 'dot', name: 'Fan Stall', target: 'crew', cast: true, interrupt: true, size: 0.06, lasts: 4, every: 8, first: 7 },
    ] },
    { from: 0.4, name: 'Meltdown', say: 'The Heatsink melts down. THERMAL SPIKE every 2 cycles, and COOLANT LEAK on two of you.', mechs: [
      { id: 'meltspike', kind: 'pulse', name: 'Thermal Spike', size: 0.06, grow: 0.008, every: 2, first: 2 },
      { id: 'overheat', kind: 'burst', name: 'Overheat', target: 'marked', size: 0.3, every: 5, first: 3 },
      { id: 'leak', kind: 'dot', name: 'Coolant Leak', target: 'marked', count: 2, size: 0.1, lasts: 99, spread: 3, every: 6, first: 2, from: 12 },
      { id: 'coremelt', kind: 'buster', name: 'Core Melt', target: 'aggro', size: 0.4, every: 5, first: 4 },
      { id: 'stall', kind: 'dot', name: 'Fan Stall', target: 'crew', cast: true, interrupt: true, size: 0.06, lasts: 4, every: 8, first: 5 },
    ] },
  ],
};
// COLDWALLET: the damage check, and everyone's.
const COLDWALLET = {
  targets: { pulse: 'aggro' },
  enrage: { name: 'Liquidation', size: 0.2 },
  phases: [
    { from: 1, name: 'Hot wallet', mechs: [
      { id: 'margin', kind: 'buster', name: 'Margin Call', target: 'aggro', size: 0.55, every: 4, first: 3 },
      { id: 'gas', kind: 'pulse', name: 'Gas Fee', size: 0.1, every: 4, first: 5 },
      { id: 'coldstorage', kind: 'shield', name: 'Cold Storage', amount: 0.12, window: 3, size: 0.35, every: 6, first: 4 },
      { id: 'rugpull', kind: 'pulse', name: 'Rug Pull', cast: true, interrupt: true, size: 0.3, every: 7, first: 6 },
    ] },
    { from: 0.5, name: 'Bank run', say: 'A bank run on the Coldwallet. WITHDRAWAL compiles every 5 cycles and can\'t be interrupted, and ENCRYPTED SECTORS lock up the healer.', mechs: [
      { id: 'margin', kind: 'buster', name: 'Margin Call', target: 'aggro', size: 0.55, every: 4, first: 3 },
      { id: 'withdrawal', kind: 'pulse', name: 'Withdrawal', cast: true, interrupt: false, size: 0.3, every: 5, first: 2 },
      { id: 'sectors', kind: 'absorb', name: 'Encrypted Sectors', target: 'healer', size: 0.3, every: 6, first: 3 },
      { id: 'coldstorage', kind: 'shield', name: 'Cold Storage', amount: 0.12, window: 3, size: 0.35, every: 6, first: 5 },
    ] },
  ],
};
// Elites: group content (a third of a Pit's folders, the trunk server's too). Much bigger, harder
// hitting and better armored; they pay three times the XP and drop better (LOOT.odds.elite in gear.mjs).
// Elites are crew rooms (WoW elites): very unlikely solo, better loot odds than trash and a small
// unique chance. Only in Pit folders, never on the way to anything you need.
// Bosses: a solo fight with phases. hp and dmg scale the whole virus; at each phase's share of its
// total Integrity it does something (re-arm every part, call in a Sentry, attack faster), and from
// enrageAt every attack lands every cycle, a quarter harder. long: on your Integrity (fight length, CONFIG.length), its
// Integrity and hits in place of CONFIG.length.boss's, fitted so it runs 30 to 35 cycles for about the Integrity it cost
// before, and its enrage, about 15% past a geared kill (enrageAt stays a breach's). healerDmg (optional): damage that steps up by
// level (runLate points). raid: a crew boss on the group boss framework (raid.mjs, the farm's three): its
// phases are mechanics with target rules and telegraphs, and its own parts hit softly (dmg).
// A strain boss (two parts, its strain's rule) is soft at 10 and hard to keep up with by 30: its hits step with level.
const STRAIN_BOSS_LATE = [[8, 1], [10, 0.8], [18, 1.1], [30, 1.45]];
// HASHLORD's own step, flatter and longer: its Pulse Node carried the fight (a Surge took half your Integrity at 30), and a
// charge on top of a plain hit that big went past the spike cap (docs/genome.md rule 5). More Integrity, smaller hits.
const HASHLORD_LATE = [[8, 1], [10, 0.8], [18, 0.95], [30, 1.1]];
// The Resident (the Landlord, December 2026): it owns the server and charges Rent from its ♛ (acts.mjs rent). Act 2
// Repairs, act 3 Eviction, the same for every family.
const RENT_OPEN = { name: 'Rent', say: 'The Resident charges Rent every 4 cycles, for each of its parts you have not hit.' };
const RENT_ACTS = [
  { at: 0.5, do: ['repairs'], name: 'Repairs', say: 'Repairs. Each Rent that lands puts a ◆ on the part you have hurt least.' },
  { at: 0.25, do: [], every: 3, name: 'Eviction', say: 'Eviction. Rent comes every 3 cycles.' },
];
// Each family's Resident: its Rent's rhythm, its size and how long its acts run (bar, acts.mjs ACT_BARS).
const RENT_BAR = { worm: 0.6, ransomware: 1.08, ghostroot: 0.9, botnet: 1.15, cryptominer: 1.3, logicbomb: 0.92, wiper: 1 };
export const BOSSES = {
  // The Resident (run.mjs /core): about two wins in three for a geared player at its level.
  // bar: how long its acts run against the rest (acts.mjs ACT_BARS: each act 15 to 20 cycles for the planner); the Resident's
  // by family, in its acts.
  // work (docs/solo-bosses.md "Working the ♛"): share, the ♛'s part of the boss's Integrity (createVirus moves it from the
  // other parts; the total stays); lead, how far ahead of the rest the planner works the ♛ (planner.mjs crownNow).
  // P4 (acts.mjs, docs/puzzle-fights.md 7): a P4 boss plays in three acts, each from a tick on its ♛ part. acts: its beat
  // (rent, copy, bend, broadcast or collect), every and first its rhythm; a phase's every quickens it. The Resident's are by
  // family (its bar).
  resident: { long: { hp: 1.6, dmg: 0.54, enrageAt: 36 }, name: 'Resident', hp: 1.4, dmg: 1, enrageAt: 18, work: { share: 0.5 }, phases: RENT_ACTS,
    acts: Object.fromEntries(Object.entries(RENT_BAR).map(([f, bar]) => [f, { beat: 'rent', every: 4, first: 4, hp: 1.1, enrageAt: 24, bar, ...RENT_OPEN }])),
    actPhases: Object.fromEntries(Object.keys(RENT_BAR).map((f) => [f, RENT_ACTS])) },
  // The Residents (December 2026; landlord.mjs): one bar, no rounds or tells, the Collector ♛ and two parts drawn from the
  // pool by the server's seed (`pick`: createVirus), each with its move on the board and a cut that pays. The boss in every
  // Core (run.mjs residentId), paying as the Resident (lootAs); `developer landlord old` brings the Resident in acts back.
  landlord: { resident: true, lootAs: 'resident', own: true, pick: 2,
    hpLate: [[1, 1], [6, 0.8], [8, 0.8], [12, 1], [20, 1.5], [25, 1.4], [30, 2.2]], healerDmg: [[1, 1], [6, 0.8], [8, 0.75], [12, 1]], // its size and its hits by level (runLate): the same for every family
    noRounds: true, noTells: true, crown: 'collector', ticks: [0.75, 0.5, 0.25],
    name: 'Resident', phases: [], hp: 1, dmg: 1, enrageAt: 45, long: { hp: 1.4, dmg: 0.3, enrageAt: 45 },
    extra: [
      { id: 'collector', name: 'Collector', role: 'collector', integrity: 70, armor: 1, loot: 'Rent Ledger', attack: { name: 'Collection', effect: 'damage', amount: 14, interval: 5, first: 5 } },
      // The pool (landlord.mjs RESIDENT_POOL): each move's name and effect are set landing by landing (residentMove).
      { id: 'defragger', name: 'Defragger', role: 'defragger', pool: true, integrity: 54, armor: 1, loot: 'Cluster Map', attack: { name: 'Defrag', effect: 'damage', amount: 9, interval: 3, first: 3 } },
      { id: 'reimager', name: 'Reimager', role: 'reimager', pool: true, integrity: 56, armor: 3, loot: 'Golden Image', attack: { name: 'Patch', effect: 'heal', amount: 1, interval: 4, first: 4, others: true } },
      { id: 'bouncer', name: 'Bouncer', role: 'bouncer', pool: true, integrity: 50, armor: 1, loot: 'Guest List', attack: { name: 'Bounce', effect: 'guard', amount: 25, interval: 4, first: 4 } },
      { id: 'shuffler', name: 'Shuffler', role: 'shuffler', pool: true, integrity: 50, loot: 'Shell Game', attack: { name: 'Shuffle', effect: 'damage', amount: 9, interval: 5, first: 3 } },
      { id: 'ddoser', name: 'DDoser', role: 'ddoser', pool: true, integrity: 52, loot: 'Flood Script', attack: { name: 'Infect', effect: 'infect', amount: 3, interval: 4, first: 3 } },
      { id: 'hotrod', name: 'Hotrod', role: 'hotrod', pool: true, integrity: 46, armor: 1, loot: 'Nitro Can', attack: { name: 'Nitro', effect: 'haste', amount: 25, interval: 4, first: 2 } },
    ],
    signature: { name: 'Collection', rule: 'The Collector\'s Collection hits harder the more damage you have dealt.' } },
  // The three solo bosses (docs/solo-bosses.md) play in acts too: each has a part and a rule of its own, its beat on that
  // part (acts.mjs), and a mechanic an act, from its ♛ part's ticks (combat.mjs bossPhases).
  // RELAY-KING (run.mjs): a worm boss in SPRAWL-00's /net from level 3, back every half hour. Its Relay's Broadcast grows
  // for each fragment on the board (a Fan-in's lift). Act 2: at its 50% tick the ♛ hops (combat.mjs crownHop). Act 3: each
  // Broadcast that lands hatches a fragment on every part. At its level (5) its Replicator wears one ◆ and hatches every 6. Sized so a reader in blues wins about a quarter of the time at 4.
  relayking: { long: { hp: 1.05, dmg: 1.6, enrageAt: 36 }, name: 'RELAY-KING', bar: 0.7, trim: { below: 6, part: 'replicator', armor: 1, interval: 6 }, family: 'worm', hp: 1.25, dmg: 1.1, enrageAt: 16, acts: { beat: 'broadcast' }, work: { share: 0.45 },
    extra: [{ id: 'relay', name: 'Relay', integrity: 30, armor: 1, loot: 'Crown Relay', fanin: 1, broadcast: true, attack: { name: 'Broadcast', effect: 'damage', amount: 3, interval: 4, first: 5 } }],
    signature: { name: 'Broadcast', rule: 'The Relay\'s Broadcast hits harder for each fragment on the board.' },
    phases: [{ at: 0.5, do: ['hop'], name: 'Crown Hop', say: 'RELAY-KING reroutes. When its ♛ crosses half, it hops to the healthiest part, and the two swap how full they are.' }, { at: 0.25, do: ['flood'], name: 'Flood', say: 'RELAY-KING floods the network. Each Broadcast that lands hatches a fragment on every part.' }] },
  // REPO MAN (events.mjs): the bounty from level 8. Each command a ◆ absorbs puts a Lien on its Ledger; the Ledger's
  // Collection hits harder for each Lien and pays them off. Act 2: a Collection that lands puts a ◆ back for each Lien.
  // Act 3: each Lien counts twice.
  repoman: { long: { hp: 1.15, dmg: 0.54, enrageAt: 34 }, name: 'REPO MAN', bar: 2.2, family: 'ransomware', hp: 1.6, dmg: 1, enrageAt: 18, acts: { beat: 'collect' }, work: { share: 0.45 },
    extra: [{ id: 'ledger', name: 'Ledger', integrity: 32, armor: 2, loot: 'Ledger Page', lien: 1, attack: { name: 'Collection', effect: 'damage', amount: 3, interval: 5, first: 6 } }],
    signature: { name: 'Lien', rule: 'Each command a ◆ absorbs puts a Lien on the Ledger. Its Collection hits harder for each Lien, then clears them.' },
    phases: [{ at: 0.5, do: ['repossess'], name: 'Repossession', say: 'REPO MAN repossesses. A Collection that lands puts a ◆ back for each Lien.' }, { at: 0.25, do: ['interest'], name: 'Interest', say: 'REPO MAN compounds the interest. Each Lien counts twice.' }] },
  // KESSLER-FARM-00 (rogue.mjs FARM), the crew dungeon: crew bosses on the group boss framework (raid.mjs).
  // Sized for a crew of four (smaller crews get a smaller boss: crewHp in raid.mjs). Their own parts hit
  // softly (dmg) and go at whoever holds aggro; the danger is the mechanics, each a share of max Integrity.
  foreman: { name: 'THE FOREMAN', family: 'ransomware', hp: 13, dmg: 0.45, enrageAt: 22, phases: [], raid: FOREMAN },
  heatsink: { name: 'HEATSINK', family: 'worm', hp: 17, dmg: 0.45, enrageAt: 25, phases: [], raid: HEATSINK },
  coldwallet: { name: 'COLDWALLET', family: 'ghostroot', hp: 8.8, dmg: 0.45, enrageAt: 18, phases: [], raid: COLDWALLET },
  // HOLLOW CHOIR (events.mjs): a ghostroot boss from level 10 that sings in rounds. A Mimic from the start; act 2 a second
  // voice in the Pulse Node's seat, beating two cycles behind the first; act 3 the Round, one voice: each beat plays back
  // your last three commands.
  choir: { long: { hp: 0.95, dmg: 1.6, enrageAt: 40 }, name: 'HOLLOW CHOIR', bar: 3.85, family: 'ghostroot', third: 'mimic', hp: 1.4, dmg: 1, enrageAt: 16, acts: { beat: 'copy' }, signature: { name: 'Canon', rule: 'Its Mimic copies your command on its beat.' },
    phases: [{ at: 0.5, do: ['voice'], name: 'Second voice', say: 'A second voice takes the Pulse Node\'s place, two beats behind the first.' }, { at: 0.25, do: ['round'], name: 'Round', say: 'The Hollow Choir sings the round. Each beat plays back your last three commands.' }] },
  // The floor 2 and 3 bosses (docs/solo-bosses.md "Proposed: floors 2–8", floorbosses.mjs): own parts only (own), a
  // crown (♛) carrying its signature rule, their beat on a part of their own (acts 'part'), and a verb an act.
  // throne: the rogue server kind and floor whose last room it holds (rogue.mjs); the others, a floor job's Core (arcs.mjs).
  // PAGE NINE: floor 1's floor job (arcs.mjs), a dead docker's account still paying its premium. Premium Paid: one part
  // Insured a cycle, in board order, the next shown; what it takes that cycle comes back at the cycle's end, and you pay a quarter of what your direct hits gave it. Filed
  // Early: its charges land a cycle before the attack they ride. It fights at your level from 6 to 8 (band). Sized for
  // whites and blues a level behind you (the designer).
  pagenine: { long: { hp: 1, dmg: 0.3, enrageAt: 36 }, name: 'PAGE NINE', bar: 1.2, family: 'ransomware', author: '', own: true, crown: 'policy', floor: 6, band: [6, 8], early: true,
    hp: 0.6, dmg: 1, enrageAt: 18, acts: { beat: 'none' },
    extra: [{ id: 'policy', name: 'Policy', integrity: 60, armor: 1, loot: 'Policy Number', special: true, attack: { name: 'Surge', effect: 'damage', amount: 12, interval: 4, first: 3 } },
      { id: 'premium', name: 'Premium', integrity: 40, armor: 1, loot: 'Premium Stub', attack: { name: 'Debit', effect: 'encrypt', amount: 3, interval: 6, first: 4 } },
      { id: 'claims', name: 'Claims', integrity: 44, armor: 1, loot: 'Claim Form', attack: { name: 'Claim', effect: 'damage', amount: 13, interval: 5, first: 4 } }],
    guide: { open: [['Premium Paid', 'One part is Insured each cycle, in order (Policy, Premium, Claims), and the next one is shown. Damage on the Insured part comes back at the end of the cycle, and it can\'t break. Your direct hits on it cost you a quarter of what they deal.'],
      ['Filed Early', 'Its charges land a cycle before the attack they ride was due.'],
      ['Debit', 'The Premium encrypts you every 6 cycles. Breaking it clears the stack.']],
      phases: [[['Claim', 'Damage the Insured part gives back also hits you.']], [['Double indemnity', 'Two parts are Insured each cycle, never the last one standing.']]] },
    signature: { name: 'Premium Paid', rule: 'One part is Insured each cycle, in a fixed order, the next shown a cycle ahead. Damage on it comes back at the end of the cycle, and your direct hits on it cost you a quarter.' },
    about: 'A dead docker\'s account, paying its premium and filing claims a day early.',
    phases: [{ at: 0.5, do: ['claim'], name: 'Claim', say: 'PAGE NINE files a claim. Damage the Insured part gives back also hits you.' }, { at: 0.25, do: ['indemnity'], name: 'Double indemnity', say: 'PAGE NINE doubles its cover. Two parts are Insured each cycle.' }] },
  // CENTRIFUGE: floor 2's floor job (arcs.mjs), GLASSJAW's. Bidding on the Gavel; its buyers join from its sales.
  centrifuge: { long: { hp: 1, dmg: 0.36, enrageAt: 36 }, name: 'CENTRIFUGE', bar: 1.1, family: 'ransomware', author: 'glassjaw', own: true, crown: 'rotor', floor: 14, hp: 0.91, dmg: 1, enrageAt: 18, acts: { beat: 'none' }, // no beat: withdrawing the Gavel is the answer, so nothing holds its ♛ ticks
    extra: [{ id: 'rotor', name: 'Rotor', integrity: 62, armor: 1, loot: 'Rotor Bearing', special: true, attack: { name: 'Encrypt', effect: 'encrypt', amount: 4, interval: 7, first: 5 } },
      { id: 'gavel', name: 'Gavel', integrity: 50, armor: 2, loot: 'Gavel Head', gavel: true, noTicks: true, beat: true, attack: { name: 'Surge', effect: 'damage', amount: 14, interval: 3, first: 3 } }],
    buyers: { tollgate: { id: 'lockbox', name: 'Lockbox', integrity: 24, armor: 1, loot: 'Lock Pin', ward: 'rotor' }, swarmline: { id: 'mirror', name: 'Mirror', integrity: 18, armor: 1, loot: 'Mirror Shard', twin: 'gavel', attack: { name: 'Splice', effect: 'damage', amount: 18, interval: 3 } }, palemask: { id: 'veil', name: 'Veil', integrity: 20, armor: 1, loot: 'Veil Thread', veiled: true, attack: { name: 'Sting', effect: 'damage', amount: 20, interval: 3 } } },
    guide: { open: [['Encrypt', 'The Rotor ♛ encrypts you every 7 cycles. Each stack deals damage to you every cycle until the Rotor breaks.'],
      ['Surge', 'The Gavel hits you, from every 3 cycles. Each Surge that lands brings the next one sooner, down to every 2. Its ticks never cut it.'],
      ['Bid', 'While the Rotor stands, each one-part command you aim at the Gavel spins it one cycle faster. Delays and Throttles are the exception.'],
      ['Withdraw', 'A delay or Throttle on the Gavel resets it to every 4. SIGINT cuts a selling Surge and does the same.'],
      ['Sold', 'A Surge that lands at every 2 adds the buyer named on the Gavel as a part, and the Rotor ♛ heals 10% of its max. The Gavel then drops to every 4, and its Surge is 30% harder for the act. Nothing sells once the Rotor breaks.'],
      ['Buyers', 'TOLLGATE\'s Lockbox wards the Rotor. SWARMLINE\'s Mirror twins the Gavel. PALEMASK\'s Veil hides its timers.']],
      phases: [[['Reserve price', 'A delay or Throttle steps the Gavel back one interval only, from every 2 to every 3.']], [['Second lot', 'Each sale adds two buyers.']]] },
    signature: { name: 'Bidding', rule: 'The Gavel starts at every 3 cycles. Each Surge it lands, and each command you aim at it, spins it faster. A delay or Throttle withdraws it to every 4, and SIGINT cuts a selling Surge. A Surge at every 2 sells, and the named buyer joins.' },
    about: 'A two-part fight that grows parts if its Gavel runs fast. TOLLGATE\'s Lockbox wards the Rotor, SWARMLINE\'s Mirror twins the Gavel, and PALEMASK\'s Veil hides its timers.',
    phases: [{ at: 0.6, do: ['reserve'], name: 'Reserve price', say: 'CENTRIFUGE sets a reserve price. A delay or Throttle steps the Gavel back only one.' }, { at: 0.3, do: ['lot2'], name: 'Second lot', say: 'CENTRIFUGE opens a second lot. Each sale brings two buyers.' }] },
  // SHAKEDOWN: the throne of floor 2's Pits (rogue.mjs), TOLLGATE's. The Ransom Clock on its bar; its Demand's Deadline pays it.
  shakedown: { long: { hp: 1, dmg: 0.36, enrageAt: 36 }, name: 'SHAKEDOWN', bar: 1.5, family: 'ransomware', author: 'tollgate', own: true, crown: 'collector', floor: 12, hp: 0.4, dmg: 1, enrageAt: 18, acts: { beat: 'part', part: 'demand' }, work: { lead: -1 }, throne: { kind: 'pit', floor: 2 },
    extra: [{ id: 'collector', name: 'Collector', integrity: 76, armor: 1, loot: 'Collection Plate', special: true, attack: { name: 'Surge', effect: 'damage', amount: 12, interval: 4, first: 3 } },
      { id: 'demand', name: 'Demand', integrity: 34, armor: 1, loot: 'Ransom Note', deadline: true, beat: true, attack: { name: 'Deadline', effect: 'damage', amount: 15, interval: 5, first: 4, windup: 14 } },
      { id: 'lockbox', name: 'Lockbox', integrity: 16, armor: 0, loot: 'Lock Pin', ward: 'demand' }],
    guide: { open: [['Ransom Clock', 'Counts down from 14 each act. At 0 it leaks 35% of your max Integrity and restarts at 7. Each leak in an act takes 15% more than the last, up to 65%.'],
      ['Missed payment', 'A Demand broken while the Collector stands halves the time left on the clock.'],
      ['Deadline', 'The Demand winds up a hit every 5 cycles. If it lands, the clock gains 3. Called off, it buys nothing.'],
      ['Wind-up', 'Enough damage to the Demand in the 2 cycles before its Deadline calls it off.'],
      ['Ward', 'While the Lockbox stands, the Demand loses at most a quarter of its max a cycle.'],
      ['Surge', 'The Collector ♛ hits you every 4 cycles. It runs the clock, and the clock stops when it breaks.'],
      ['Leverage', 'The Collector ♛ loses at most 30% of its max a cycle. Breaking a Demand doesn\'t lift it.']],
      phases: [[['Second demand', 'A second Demand takes the Lockbox\'s place. Its Deadline lands on the same cycle as the first.']], [['Final notice', 'Each leak re-arms the Demand and brings the Lockbox back.']]] },
    signature: { name: 'Ransom Clock', rule: 'A 14-cycle clock on the Collector, new each act. At 0 it leaks 35% of your max, 15% more each leak after in that act, and restarts at 7. A Deadline you let land adds 3. One you call off buys nothing. The clock stops when the Collector breaks.' },
    about: 'A race against its clock, where taking a Deadline buys time. While its Lockbox stands, the Demand loses at most a quarter of its max a cycle.',
    phases: [{ at: 0.6, do: ['demand2'], name: 'Second demand', say: 'SHAKEDOWN sends a second Demand in place of the Lockbox. Both Deadlines land on the same cycle.' }, { at: 0.3, do: ['notice'], name: 'Final notice', say: 'SHAKEDOWN sends a final notice. Each leak now re-arms the Demand and brings the Lockbox back.' }] },
  // SHOULDER SURFER: floor 3's floor job (arcs.mjs), NULL CHOIR's. A Logger that only windows hurt, every other cycle.
  shouldersurfer: { long: { hp: 1, dmg: 0.55, enrageAt: 44 }, name: 'SHOULDER SURFER', bar: 1.6, family: 'ghostroot', author: 'nullchoir', own: true, crown: 'logger', floor: 18, hp: 0.85, dmg: 1, enrageAt: 18, acts: { beat: 'part', part: 'logger' },
    extra: [{ id: 'logger', name: 'Logger', integrity: 47, armor: 1, loot: 'Logger Spool', special: true, syncOnly: true, beat: true, attack: { name: 'Dump', effect: 'damage', amount: 14, interval: 6, first: 6, dump: true, noCrit: true } },
      { id: 'pulse', name: 'Pulse Node', integrity: 25, armor: 1, veiled: true, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount: 11, interval: 4, first: 3 } },
      { id: 'scrambler', name: 'Scrambler', integrity: 22, armor: 1, veiled: true, loot: 'Signal Key', attack: { name: 'Scramble', effect: 'scramble', amount: 2, hit: 8, interval: 4, first: 4 } }],
    guide: { open: [['Sync Window', 'Opens on even cycles only. The Logger ♛ takes damage only from commands fired in it.'],
      ['Log', 'Each command fired outside the window is logged.'],
      ['Dump', 'At 2 logged, or every 6 cycles, it hits you with your last logged command at its full hit, and the log clears. Each one that plays your command back makes the next 50% bigger.'],
      ['Surge', 'The Pulse Node lands on the shut cycles.'],
      ['Scramble', 'The Scrambler Scrambles you for 2 cycles, every 4.']],
      phases: [[['Again', 'Every 4 cycles it plays your last three commands back at you, each at 40%.']], [['From the top', 'The log never clears. Each command logged sets off the Dump, and it plays the biggest command logged.']]] },
    signature: { name: 'Replay', rule: 'A Sync Window opens every other cycle. The Logger takes damage only from commands fired in it. Each command fired outside it is logged, and at 2 the Dump plays your last logged command back at you at its full hit.' },
    about: 'A timing fight. Its Logger only takes damage inside a window, and what you fire outside it comes back at you. The Pulse Node lands on the closed cycles.',
    phases: [{ at: 0.6, do: ['again'], name: 'Again', say: 'SHOULDER SURFER plays it again. Every 4 cycles it plays your last three commands back at you.' }, { at: 0.3, do: ['top'], name: 'From the top', say: 'SHOULDER SURFER starts from the top. The log never clears, and the Dump plays the biggest command logged.' }] },
  // RECURSION: the last room of floor 3's Gauntlets (rogue.mjs), NULL CHOIR's. A call stack: main() under its frames.
  recursion: { long: { hp: 1, dmg: 0.55, enrageAt: 38 }, name: 'RECURSION', bar: 1.55, family: 'ghostroot', author: 'nullchoir', own: true, crown: 'main', floor: 19, hp: 0.85, dmg: 1, enrageAt: 18, acts: { beat: 'part', part: 'main' }, throne: { kind: 'gauntlet', floor: 3 },
    extra: [{ id: 'main', name: 'main()', integrity: 66, armor: 1, loot: 'Stack Base', special: true, frame: 0, beat: true, attack: { name: 'Surge', effect: 'damage', amount: 12, interval: 4, first: 4 } },
      { id: 'frame1', name: 'Frame 1', integrity: 30, armor: 1, loot: 'Frame Pointer', frame: 1, attack: { name: 'Surge', effect: 'damage', amount: 9, interval: 4, first: 3 } },
      { id: 'frame2', name: 'Frame 2', integrity: 22, armor: 0, loot: 'Return Address', frame: 2, attack: { name: 'Surge', effect: 'damage', amount: 8, interval: 4, first: 2 } }],
    guide: { open: [['Call stack', 'main() ♛ sits under two frames. One-part commands hit only the top frame. Burns, helpers and area hits reach every frame.'],
      ['Call', 'Every 5 cycles the top frame pushes a new frame at 60% of its max. A frame under a quarter of its max cannot Call, and SIGINT stops a Call on its cycle.'],
      ['Snowball', 'Each Call let through makes every frame hit 35% harder and brings the next Call a cycle sooner, down to every 3.'],
      ['Surge', 'Every frame hits you on its own timer.']],
      phases: [[['Return', 'The top frame pushes a frame at 25% of its max as the phase starts. A frame that breaks makes the frame beneath attack a cycle sooner and 50% harder.']], [['Overflow', 'The top frame pushes one more frame as the phase starts. At 5 frames, every frame attacks at once the cycle after the Call.']]] },
    signature: { name: 'Call', rule: 'Frames stack, with main() at the bottom. Your one-part commands reach only the top frame. Burns, helpers and area hits reach every frame. Every 5 cycles the top frame pushes a new one at 60% of its max, unless it is under a quarter of its own. Each Call makes every frame hit 35% harder.' },
    about: 'A stack of frames with its ♛ at the bottom. You dig down while it keeps adding to the top.',
    phases: [{ at: 0.6, do: ['return'], name: 'Return', say: 'RECURSION returns. A frame that breaks makes the one beneath attack a cycle sooner and 50% harder.' }, { at: 0.3, do: ['overflow'], name: 'Overflow', say: 'RECURSION overflows. At 5 frames every frame attacks at once.' }] }, // each pushes a frame as it starts, when the stack has room (floorbosses.mjs fbVerb says so)
  // The floor 4 bosses (floorbosses.mjs). role: the part's place in its boss's rule.
  // NIGHT DESK: floor 4's floor job (arcs.mjs), Kessler's old settlement process (author '': no crew wrote it). Its attacks wait as pending trades.
  nightdesk: { long: { hp: 1.1, dmg: 0.7, enrageAt: 40 }, name: 'NIGHT DESK', bar: 1.0, family: 'ransomware', author: '', own: true, crown: 'desk', floor: 24, hp: 0.85, dmg: 1, enrageAt: 18, acts: { beat: 'none' },
    extra: [{ id: 'desk', name: 'Desk', integrity: 66, armor: 1, loot: 'Desk Blotter', special: true, role: 'desk', attack: { name: 'Margin Call', effect: 'damage', amount: 16, interval: 5, first: 4 } },
      { id: 'teller', name: 'Teller', integrity: 20, armor: 0, role: 'trader', noTicks: true, attack: { name: 'Sell Order', effect: 'damage', amount: 13, interval: 4, first: 2 } },
      { id: 'clearing', name: 'Clearing House', integrity: 20, armor: 0, role: 'trader', noTicks: true, attack: { name: 'Buy Order', effect: 'damage', amount: 15, interval: 5, first: 3 } }],
    clerk: { id: 'clerk', name: 'Night Clerk', integrity: 20, armor: 0, role: 'trader', noTicks: true, trade: { name: 'Night Order', amount: 24 } }, // clocks in with the night shift, holding one trade; it opens none of its own
    guide: { open: [['No Timeout', 'Its attacks never land. Each one waits on its part as a pending trade.'],
      ['Settle', 'Your one-part command on a part settles every trade pending there, on you, at half.'],
      ['Table full', 'At 4 pending, every trade settles on you in full, and each trade after that opens 25% bigger for the act.'],
      ['On the books', 'The Teller and the Clearing House take no damage while the Desk ♛ stands. They go when it breaks, and their pending trades with them.'],
      ['Limit', 'No single hit takes more than 10% of the Desk\'s max Integrity.'],
      ['Binding', 'SIGINT, delays and Throttles do nothing to a pending trade.']],
      phases: [[['Night shift', 'The Night Clerk takes the Teller\'s place, holding one trade. It opens none of its own. Each pending trade grows 15% a cycle.']], [['Margin Call', 'When the Desk ♛\'s Margin Call comes due, every pending trade settles on you with it, in full.']]] },
    signature: { name: 'No Timeout', rule: 'Its attacks wait on their parts as pending trades. Your one-part command on a part settles its trades on you at half. At 4 pending, all of them settle in full, and later trades open 25% bigger.' },
    about: 'Kessler\'s old settlement process. Its attacks wait as pending trades, and you choose when to take them at half, before four pile up.',
    phases: [{ at: 0.6, do: ['nightshift'], name: 'Night shift', say: 'NIGHT DESK starts the night shift. The Night Clerk takes the Teller\'s seat with a trade pending, and each pending trade grows 15% a cycle.' }, { at: 0.3, do: ['margincall'], name: 'Margin Call', say: 'NIGHT DESK calls the margin. When the Desk\'s Margin Call comes due, every pending trade settles with it, in full.' }] },
  // BYZANTINE: the throne of floor 4's Pits (rogue.mjs), GLASSJAW's. Three Nodes that vote the most damaged back up.
  byzantine: { long: { hp: 0.7, dmg: 0.5, enrageAt: 42 }, name: 'BYZANTINE', bar: 1.0, family: 'ransomware', author: 'glassjaw', own: true, crown: 'nodea', floor: 26, hp: 0.85, dmg: 1, enrageAt: 18, acts: { beat: 'none' }, throne: { kind: 'pit', floor: 4 },
    extra: [{ id: 'nodea', name: 'Node A', integrity: 44, armor: 1, loot: 'Signed Ballot', role: 'node', attack: { name: 'Surge', effect: 'damage', amount: 14, interval: 4, first: 3 } },
      { id: 'nodeb', name: 'Node B', integrity: 44, armor: 1, loot: 'Forged Ballot', role: 'node', attack: { name: 'Replicate', effect: 'replicate', amount: 1, interval: 5, first: 4 } },
      { id: 'nodec', name: 'Node C', integrity: 44, armor: 1, loot: 'Spoiled Ballot', role: 'node', attack: { name: 'Surge', effect: 'damage', amount: 11, interval: 3, first: 2 } }],
    guide: { open: [['Vote', 'Every 4 cycles the Nodes vote. If the most damaged Node is 15% or more under the average of the Nodes standing, the vote passes and restores it to that average.'],
      ['Consensus', 'Each vote that passes makes every Node hit 30% harder for the act.'],
      ['Limit', 'No single hit takes more than 20% of a Node\'s max Integrity.'],
      ['Surge', 'Node A ♛ and Node C hit you on their own timers.'],
      ['Replicate', 'Node B adds a fragment every 5 cycles.']],
      phases: [[['Traitor', 'The most damaged Node turns traitor. While it is not the most damaged, a vote restores the most damaged Node to the healthiest Node\'s level.']], [['Hard fork', 'Every broken Node returns as the phase starts, at the standing Nodes\' average. A Node that breaks after that returns at the next vote, unless every other Node is under half.']]] },
    signature: { name: 'Vote', rule: 'Every 4 cycles the Nodes vote. If the most damaged is 15% or more under their average, it is restored to the average. Every Node then hits 30% harder for the act.' },
    about: 'Three Nodes that vote the most damaged one back up. A Node taken down alone is restored, and each restore hardens all three.',
    phases: [{ at: 0.6, do: ['traitor'], name: 'Traitor', say: 'BYZANTINE turns a Node. While the traitor is not the most damaged, a vote restores to the healthiest Node\'s level.' }, { at: 0.3, do: ['hardfork'], name: 'Hard fork', say: 'BYZANTINE forks. A Node that breaks returns at the next vote, unless every other Node is under half.' }] },
  // CAMSWARM: in floor 4's lair pool (floors.mjs FLOOR.lairs; lair: its server's name), SWARMLINE's. Hurt parts hatch
  // fragments on its Telnet Sweep, and a fragment left alone becomes a Camera.
  camswarm: { long: { hp: 0.9, dmg: 0.9, enrageAt: 40 }, name: 'CAMSWARM', bar: 0.7, family: 'worm', author: 'swarmline', own: true, crown: 'hive', floor: 24, hp: 0.85, dmg: 1, enrageAt: 18, acts: { beat: 'none' }, lair: 'CAMSWARM-HIVE',
    extra: [{ id: 'hive', name: 'Hive', integrity: 62, armor: 1, loot: 'Hive Comb', special: true, role: 'hive' },
      { id: 'pulse', name: 'Pulse Node', integrity: 34, armor: 1, loot: 'Pulse Kernel', attack: { name: 'Surge', effect: 'damage', amount: 14, interval: 4, first: 3 } },
      { id: 'c2', name: 'C2 Node', integrity: 30, armor: 1, loot: 'Beacon Coil', role: 'c2', attack: { name: 'Beacon', effect: 'damage', amount: 7, interval: 3, first: 4 } }],
    camera: { id: 'camera', name: 'Camera', integrity: 14, armor: 0, loot: 'Lens', role: 'camera', noTicks: true, attack: { name: 'Surge', effect: 'damage', amount: 8, interval: 3 } },
    guide: { open: [['Telnet Sweep', 'Every 5 cycles, each part under half its Integrity hatches a fragment. The Hive ♛ never hatches. Each fragment hatched brings the next sweep a cycle sooner, down to every 2.'],
      ['Shielded', 'A fragment takes no damage while the part that hatched it stands. Its fragments drop when that part breaks.'],
      ['Recruit', 'A fragment that lives 3 cycles becomes a Camera, a part with a Surge of its own. A Camera under half hatches too.'],
      ['Limit', 'No single hit takes more than 15% of a part\'s max Integrity.'],
      ['Gnaw', 'Each fragment hits you every cycle.'],
      ['Surge and Beacon', 'The Pulse Node hits you every 4 cycles, and the C2 Node every 3.']],
      phases: [[['Botnet', 'When the Beacon lands, every Camera fires with it. A broken C2 Node comes back, and each other part you broke returns as a Camera at 30% of its Integrity.']], [['Lockout', 'The Hive ♛ boots a Camera, and takes no damage while a Camera stands.']]] },
    signature: { name: 'Telnet Sweep', rule: 'Every 5 cycles, each part under half its Integrity hatches a fragment and shields it. A fragment that lives 3 cycles becomes a Camera with a Surge of its own.' },
    about: 'Hurt parts hatch fragments, and a fragment left alone grows into a Camera. Each part shields the fragments it hatched.',
    phases: [{ at: 0.6, do: ['botnet'], name: 'Botnet', say: 'CAMSWARM links its Cameras. Each one fires when the Beacon lands.' }, { at: 0.3, do: ['lockout'], name: 'Lockout', say: 'CAMSWARM locks you out. The Hive boots a Camera, and takes no damage while a Camera stands.' }] },
  // The floor 5 bosses (floorbosses.mjs).
  // GRACE PERIOD: in floor 5's lair pool (floors.mjs FLOOR.lairs), TOLLGATE's. Each part's grace runs down; your command on
  // it pays it up, and a part left to lapse refills its ◆ and charges.
  graceperiod: { long: { hp: 0.9, dmg: 0.9, enrageAt: 40 }, name: 'GRACE PERIOD', bar: 1.45, family: 'ransomware', author: 'tollgate', own: true, crown: 'policy', floor: 28, hp: 0.75, dmg: 0.6, enrageAt: 18, acts: { beat: 'none' }, lair: 'GRACEPERIOD-LEDGER',
    extra: [{ id: 'policy', name: 'Policy', integrity: 56, armor: 1, loot: 'Policy Number', special: true, role: 'policy', attack: { name: 'Surge', effect: 'damage', amount: 12, interval: 4, first: 3 } },
      { id: 'notice', name: 'Notice', integrity: 24, armor: 1, loot: 'Red Envelope', attack: { name: 'Encrypt', effect: 'encrypt', amount: 3, interval: 5, first: 4 } },
      { id: 'collector', name: 'Collector', integrity: 26, armor: 1, loot: 'Ledger Hook', attack: { name: 'Surge', effect: 'damage', amount: 9, interval: 4, first: 2 } },
      { id: 'rider', name: 'Rider', integrity: 20, armor: 1, loot: 'Rider Clause', role: 'rider', attack: { name: 'Surcharge', effect: 'damage', amount: 6, interval: 4, first: 4 } }],
    guide: { open: [['Grace', 'Each part has 3 cycles of grace. Your command on a part pays it up. Area hits pay every part they hit.'],
      ['Lapse', 'A part whose grace runs out lapses. Its next attack is a heavy charge, and its grace starts over. Your command on the part on the cycle the charge lands calls it off.'],
      ['Balance', 'Each lapse charge that lands makes every later one 100% bigger.'],
      ['Rider', 'While the Rider stands, every other part hits 15% harder.'],
      ['Surge and Encrypt', 'The Policy ♛ and the Collector hit you on their own timers. The Notice encrypts you.']],
      phases: [[['Reinstatement', 'Every broken part comes back at 30% of its Integrity, with full ◆. Grace drops to 2 cycles, and a part that lapses refills its ◆ too.']], [['Acceleration', 'Grace drops to 1 cycle.']]] },
    signature: { name: 'Grace', rule: 'Each part has 3 cycles of grace, and your command on it pays it up. A part whose grace runs out lapses, and its next attack is a heavy charge. Your command on it as the charge lands calls it off.' },
    about: 'A payment plan with four clocks. You can keep three paid, so you choose which part lapses.',
    phases: [{ at: 0.6, do: ['reinstate'], name: 'Reinstatement', say: 'GRACE PERIOD reinstates. Grace is 2 cycles, and a part that lapses refills its ◆ too.' }, { at: 0.3, do: ['accelerate'], name: 'Acceleration', say: 'GRACE PERIOD accelerates. Grace is 1 cycle.' }] },
  // EXIT NODE: floor 5's floor job (arcs.mjs), PALEMASK hiding ACTUARY's backups. Every 6 cycles it rolls its own bars
  // back to an image taken 2 cycles before.
  exitnode: { long: { hp: 0.9, dmg: 0.8, enrageAt: 40 }, name: 'EXIT NODE', bar: 1.4, family: 'ghostroot', author: 'palemask', own: true, crown: 'core', floor: 30, hp: 0.85, dmg: 0.9, enrageAt: 18, acts: { beat: 'none' },
    extra: [{ id: 'core', name: 'Core', integrity: 64, armor: 1, loot: 'Relay Descriptor', special: true, role: 'core', attack: { name: 'Surge', effect: 'damage', amount: 16, interval: 3, first: 3 } },
      { id: 'v7', name: 'Backup v7', integrity: 26, armor: 1, loot: 'Snapshot v7', role: 'front', attack: { name: 'Surge', effect: 'damage', amount: 8, interval: 4, first: 2 } },
      { id: 'v6', name: 'Backup v6', integrity: 24, armor: 1, loot: 'Snapshot v6', role: 'backup', attack: { name: 'Surge', effect: 'damage', amount: 7, interval: 4, first: 4 } },
      { id: 'v5', name: 'Backup v5', integrity: 22, armor: 0, loot: 'Snapshot v5', role: 'backup', attack: { name: 'Surge', effect: 'damage', amount: 9, interval: 5, first: 5 } }],
    guide: { open: [['Rollback', 'Every 6 cycles it restores its own bars to where they were 2 cycles earlier. Your Integrity is never restored. A broken part stays broken.'],
      ['Front', 'While Backup v7 stands, your one-part commands at the Core land on it. Burns, helpers and area hits reach the Core.'],
      ['Glass Cut', 'After each restore, the Core charges. It lands in the next restore\'s window when its timer allows.'],
      ['Chargeback', 'A quarter of what a restore gives back lands on you.'],
      ['Surge', 'Every part hits you on its own timer.']],
      phases: [[['Kept charges', 'A charge you cut in the 2 cycles before a restore comes back at the restore.']], [['Cold image', 'Every restore returns to the image taken as Backup v6 broke. The Core is never restored past its last act tick.']]] },
    signature: { name: 'Rollback', rule: 'Every 6 cycles it restores its own bars to where they were 2 cycles earlier. A quarter of what it gives back lands on you, and a broken part stays broken.' },
    about: 'ACTUARY\'s backups, three deep, kept by PALEMASK. Damage in the 2 cycles before a restore is undone and charged back to you, unless it breaks a part.',
    phases: [{ at: 0.6, do: ['keptcharges'], name: 'Kept charges', say: 'EXIT NODE mounts v6. A charge cut in the 2 cycles before a restore comes back at the restore.' }, { at: 0.3, do: ['coldimage'], name: 'Cold image', say: 'EXIT NODE goes cold. Every restore returns to the image taken as Backup v6 broke.' }] },
  // Native bosses (network.mjs): each network rolls one of these for its lair, a rogue server of its own. Solo bosses
  // on the tells framework: every tell open at their level, a signature charge of their own (TELLS, TELL_SETS by id;
  // a strain boss renames its strain's charge), a third part they always bring (third), and phases. Their drops are
  // their network's native uniques (BOSS_LOOT odds and pity).
  'nb-deadbolt': { act1: 'Mutex', long: { hp: 1.6, dmg: 1.1, enrageAt: 37 }, name: 'DEADBOLT', bar: 0.95, family: 'ransomware', third: 'mutex', native: true, lair: 'DEADBOLT-VAULT', hp: 1.25, dmg: 1, enrageAt: 18, about: 'A Mutex locks its Encryptor. In act 2 it casts Tumblers every 8 cycles. Each one that compiles reboots a broken Mutex, locks the Encryptor again and hits you for 45% of your Integrity. In act 3 a second Mutex takes the Pulse Node\'s place.',
    phases: [{ at: 0.6, do: ['tumblers'], name: 'Tumblers', say: 'DEADBOLT sets its tumblers. Stop every Tumblers it casts, or the Mutex reboots and the pins spring on you.' }, { at: 0.3, do: ['spawn:mutex', 'seat:pulse'], name: 'Double lock', say: 'DEADBOLT throws a second Mutex in the Pulse Node\'s place. The Encryptor holds its lock while either stands.' }] },
  'nb-tripmine': { act1: 'Tripwire', long: { hp: 1.95, dmg: 0.36, enrageAt: 35 }, name: 'TRIPMINE', bar: 0.6, family: 'ransomware', third: 'tripwire', native: true, lair: 'TRIPMINE-YARD', hp: 1.6, dmg: 1, enrageAt: 18, about: 'If its Tripwire breaks first, the other parts go loud. Below level 20 it brings a Lockbox instead. At 60% Integrity, every attack comes 1 cycle sooner.', phases: [{ at: 0.5, do: ['faster'], say: 'TRIPMINE arms the yard. Every attack comes a cycle sooner.' }] },
  // Since R1 (docs/servers.md 3.5) the interrupt answers a charge for every class, and a boss's charges and casts sit off
  // its ♛ part, so HASHLORD hits harder (dmg 1.5, was 1.1) and MIRRORSHADE too (1.15, was 0.9) to stay in the boss band.
  // Since gear follows one smooth curve (gear.mjs ITEM_CURVE) a player at their floors carries less Integrity than the old
  // tiers gave there (about 5% at 16 and 15% at 12, just after the tier at 11), so they hit a little less: 1.45 and 1.08.
  // HASHLORD, rebuilt (GAME_RULES.md "Solo bosses"): GLASSJAW's Hashrat build, from level 16. A Pool Lock wards its Miner, but only
  // against your commands: burns and helpers go through at full. Block Reward (a Self-Update on the Miner) and the Chain Fork
  // at half, when a second Miner spins up (the tax comes back if the first is gone, and the Pool Lock wards it too).
  // Its family stays the Ransomware's though the Hashrat is the Cryptominer's since P3: as a Cryptominer its tells' jitter
  // (keyed on its id) moved its band past the read-over-blind margin (genesim.test.mjs). The designer's call.
  'nb-hashlord': { long: { hp: 0.6, dmg: 1.55, enrageAt: 40 }, name: 'HASHLORD', bar: 0.82, family: 'ransomware', strain: 'hashrat', native: true, lair: 'HASHLORD-RIG', charge: 'Difficulty Bomb', floor: 16, band: 'B',
    extra: [{ id: 'poollock', name: 'Pool Lock', integrity: 16, armor: 0, loot: 'Lock Pin', ward: 'miner', wardCommands: true }],
    signature: { name: 'Chain Fork', rule: 'At 30% Integrity, a second Miner spins up. Its cycle tax returns if the first Miner is gone, and the Pool Lock wards it too while the Lock stands.' },
    // hp 3.9 → 4.3 with the seal a dial and Block Reward on current Integrity (docs/puzzle-levers.md 3.5, 3.6): its band holds (genesim.test.mjs)
    hp: 4.3, dmg: 1.45, healerDmg: HASHLORD_LATE, enrageAt: 18, about: 'A Hashrat boss. While its Miner stands, your cooldowns tick down only every other cycle. A Pool Lock wards the Miner against your commands. Burns and helpers deal full damage. At 60% Integrity it re-arms every part, and at 30% the Chain Fork spins up a second Miner.', phases: [{ at: 0.6, do: ['rearm'], say: 'HASHLORD re-arms every part.' }, { at: 0.5, do: ['spawn:miner'], say: 'HASHLORD forks the chain. A second Miner spins up.' }] },
  'nb-backorifice': { act1: 'Command', long: { hp: 1.4, dmg: 1.1, enrageAt: 37 }, name: 'BACK ORIFICE', bar: 0.95, family: 'worm', third: 'c2', native: true, lair: 'BACKORIFICE-C2', hp: 1.3, dmg: 0.95, enrageAt: 17, about: 'A C2 Node commands its fragments. In act 2 one part at a time is open and the rest take less, and the C2 Node casts Roll call every 8 cycles. Each one that compiles strikes with every part at once, doubled. In act 3 a Mirror twins the Replicator in the Pulse Node\'s place.',
    phases: [{ at: 0.6, do: ['robin'], name: 'Round robin', say: 'BACK ORIFICE runs a round robin. One part is open, and the rest take less. Stop every Roll call, or every part strikes at once.' }, { at: 0.3, do: ['spawn:mirror', 'seat:pulse', 'twice'], name: 'Mirror', say: 'BACK ORIFICE spins up a Mirror in the Pulse Node\'s place. Break it and the Replicator together: each reboots the other twice.' }] },
  'nb-patchday': { act1: 'Patchwork', long: { hp: 1.45, dmg: 0.45, enrageAt: 34 }, name: 'PATCH TUESDAY', bar: 0.7, family: 'worm', strain: 'patchwork', native: true, lair: 'PATCHDAY-WSUS', charge: 'Rollup', hp: 2.2, dmg: 1.45, healerDmg: STRAIN_BOSS_LATE, enrageAt: 18, about: 'A Patchwork boss. Its Patcher heals the most damaged part, and takes over the Surge if its Pulse Node breaks first. In act 2 a part that crosses a tick is patched at once, and every 8 cycles the Patcher casts Forced restart. Each one that compiles lands the Surge five times over. In act 3 the last part you break comes back once at 25%.',
    phases: [{ at: 0.6, do: ['outofband'], name: 'Out of band', say: 'PATCH TUESDAY ships out of band. A part that crosses a tick is patched at once. Stop every Forced restart, or the Surge lands all at once.' }, { at: 0.3, do: ['hotfix'], name: 'Hotfix', say: 'PATCH TUESDAY stages a hotfix. The last part you break comes back once at 25%.' }] },
  'nb-floodwall': { act1: 'Floodgate', long: { hp: 2.3, dmg: 0.158, enrageAt: 31 }, name: 'FLOODWALL', bar: 0.6, family: 'worm', strain: 'floodgate', native: true, lair: 'FLOODWALL-SLUICE', charge: 'Storm Surge', hp: 1.6, dmg: 0.95, healerDmg: STRAIN_BOSS_LATE, enrageAt: 18, about: 'A Floodgate boss. Its Flooder attacks every cycle, harder each time, and any delay resets it. At 60% Integrity it re-arms every part.', phases: [{ at: 0.5, do: ['rearm'], say: 'FLOODWALL re-arms every part.' }] },
  // MIRRORSHADE, rebuilt (GAME_RULES.md "Solo bosses"): NULL CHOIR's, from level 12. One feedback amplifier (the Mimic) on its Scramble,
  // a plain charge (Glass Cut), and the Doppelganger at half: the Mimic stops recording and takes the shape of the first part
  // you broke, or of the Pulse Node. At 12 and 13 its Scrambler is trimmed (trim): ◆3, and a Scramble every 5 cycles.
  // mimic: while you're Scrambled its Mimic plays your hit back twice over (tells.mjs mimicLands). Its beats fall in the
  // Scramble, and with the class kits' openers going quiet there by habit, a plain playback cost a blind player too little.
  // Its long size refit with the floor tiers (fought at 12, floor 2's top): 1.45 and 0.8 left a reader 38%; now 72%.
  'nb-mirrorshade': { long: { hp: 1.25, dmg: 0.6, enrageAt: 35 }, name: 'MIRRORSHADE', bar: 1.04, family: 'ghostroot', third: 'mimic', native: true, lair: 'MIRRORSHADE-HALL', floor: 12, band: 'A',
    trim: { below: 14, part: 'scrambler', armor: 3, interval: 5 },
    signature: { name: 'Feedback', rule: 'While you are Scrambled, the Mimic plays your hit back twice over.' },
    hp: 1.34, dmg: 1.08, mimic: 2, enrageAt: 17, about: 'A Mimic plays your commands back at you on its beat, at double damage while you are Scrambled. In act 2 the Mimic stops recording and becomes a Doppelganger of the first part you broke in act 1. In act 3 its beat plays your command back as three shards, a third each.',
    phases: [{ at: 0.6, do: ['doppelganger'], name: 'Doppelganger', say: 'MIRRORSHADE\'s Mimic stops recording and takes a shape.' }, { at: 0.3, do: ['shatter'], name: 'Shatter', say: 'MIRRORSHADE shatters. Each beat plays your command back as three shards, a third each.' }] },
  'nb-sleepwalker': { act1: 'Dormant', long: { hp: 2.5, dmg: 0.6, enrageAt: 34 }, name: 'SLEEPWALKER', bar: 0.76, family: 'ghostroot', strain: 'sleeper', native: true, lair: 'SLEEPWALKER-WARD', charge: 'Night Terror', hp: 1.5, dmg: 1, healerDmg: STRAIN_BOSS_LATE, enrageAt: 18, about: 'A Sleeper boss. Dormant at the start of each act, until you hit it. Then its Cell sounds the Alarm. In act 2 one part dozes and takes double damage, and a hit on it sounds the Alarm. Every 8 cycles its Cell casts Sleep talk, and each one that compiles sounds the Alarm six times over. In act 3 the dozer charges.',
    phases: [{ at: 0.6, do: ['rem'], name: 'REM', say: 'SLEEPWALKER drifts into REM. One part dozes and takes double damage, and a hit on it sounds the Alarm. Stop every Sleep talk, or the whole ward hears.' }, { at: 0.3, do: ['terror'], name: 'Night Terror', say: 'SLEEPWALKER has night terrors. The part that dozes charges. Wake it, or take the charge.' }] },
  'nb-echolalia': { act1: 'Echo', long: { hp: 2.4, dmg: 0.59, enrageAt: 34 }, name: 'ECHOLALIA', bar: 0.75, family: 'ghostroot', strain: 'echo', native: true, lair: 'ECHOLALIA-CHAMBER', charge: 'Last Word', hp: 1.6, dmg: 1, healerDmg: STRAIN_BOSS_LATE, enrageAt: 18, about: 'An Echo boss. Every hit that gets through to you repeats 1 cycle later at half damage. At 60% Integrity it re-arms every part, and at 30% every attack comes 1 cycle sooner.', phases: [{ at: 0.6, do: ['rearm'], say: 'ECHOLALIA re-arms every part.' }, { at: 0.3, do: ['faster'], say: 'ECHOLALIA starts talking over you. Every attack comes a cycle sooner.' }] },
};
export const NATIVE_BOSSES = Object.keys(BOSSES).filter((k) => BOSSES[k].native);
export const ENRAGE = { dmg: 1.25, warn: 3 };
// Boss rounds (docs/scaling.md step 5, WoW's damage check): a solo boss fights in rounds of `every` cycles, and each round
// its hits are × (1 + grow) the last's (combat.mjs roundOf). A slow kill meets a round it can't survive.
export const ROUNDS = { every: 4, grow: 0.08 };
// A boss's loot (Diablo 2's act bosses, combat.mjs bossLoot): `items` items every kill, each a blue at
// its level or a yellow `yellow` of the time; the first kill's first is a `first` (D2's quest kill), and its uniques
// (two each, content/items.mjs source kind 'boss'; a native boss, its network's):
// `chance` a kill, `pity` more for each kill that gave none, back to `chance` on a drop (the log, the Collection and
// the Codex show it). A crew boss (raid.mjs) is better: always a yellow, its uniques at `raid`'s odds, and `raid.gold`
// a kill for a world unique too. once: bosses that drop each of their own uniques only once (bossUnique).
// resident: 'elite' rolls the Resident like an elite (no sure item: one is met on every takeover), 'boss' like the rest.
// A boss that pays as another (the Landlord as the Resident): its loot, its pity and its takeover.
export const lootId = (boss) => BOSSES[boss]?.lootAs || boss;
// Who holds a Core: the Landlord, or the Resident in acts after `developer landlord old`.
export const residentId = (s) => (s?.landlord === 'old' ? 'resident' : 'landlord');
// The Residents' pool (landlord.mjs), and the two parts a server's Resident draws by its seed (in pool order).
export const RESIDENT_POOL = ['defragger', 'reimager', 'bouncer', 'shuffler', 'ddoser', 'hotrod'];
export function residentPair(seed) {
  const h = Math.imul((seed >>> 0) ^ 0x9e3779b9, 2654435761) >>> 0, n = RESIDENT_POOL.length;
  const i = h % n, j = (i + 1 + ((h >>> 8) % (n - 1))) % n;
  return [RESIDENT_POOL[Math.min(i, j)], RESIDENT_POOL[Math.max(i, j)]];
}
export const BOSS_LOOT = { chance: 0.06, pity: 0.01, yellow: 0.1, items: 1, first: 'custom', raid: { chance: 0.3, pity: 0.1, gold: 0.1 }, once: ['resident'], resident: 'elite' };
// Elites are puzzles (docs/puzzle-fights.md P3): Integrity and hits down (5.2 and 1.3 before) until the planner wins 85%
// of them, the difficulty back as their clash (parts.mjs, genes.mjs CLASHES). A server room's elite takes these too.
// sizedDmg: the hits of an elite sized on its own (a champion, a feud, the farm's packs: eliteHp), as before P3, with no clash.
export const ELITE = { hp: 1.65, dmg: 0.62, // 1.5 and 0.7 before fight length (CONFIG.length)
  sizedDmg: 1.3, armor: 1, xp: 3, share: 1 / 3, goneMs: 30 * 60000 }; // goneMs: an elite that beats you moves on, and its folder fills again this much later

// ---------- solo tells (tells.mjs) ----------
// A tell is a big move a part announces ahead, on its row of the board and in the log, that you plan your interrupts
// around (docs/servers.md 3.5). Solo fights only (wild viruses, guards, elites, strains, the solo bosses, home
// intrusions); crew bosses have their own mechanics (raid.mjs). One clock: a tell rides the timeline, it never runs on
// a timer of its own. Four kinds:
//   charge  powers up one of its part's scheduled attacks (mult, capped). Its cell on the board turns into the
//           charge `lead` cycles ahead, and it lands when that attack was due; delaying the attack moves it. An
//           interrupt on its part on its cycle (interrupt.mjs) calls it off, or a skill built for it.
//   cast    compiling a buff on the virus (does) for castLasts cycles, from level 10: a marked cell on its part's
//           row. SIGINT in its window (castWindow cycles, ending the cycle it lands) stops it, and so does an
//           interrupt on its part in the window. From level 17 SIGINT cuts a charge on its cycle too (sigintCharge).
//   seal    a dial (docs/puzzle-levers.md 3.5): each ◆ its part still wears when it lands gives one ◆ back to every
//           part, never past that part's max (and from level 6 that share of your ◆ and shield go). A full strip costs nothing.
//   mimic   the Mimic copies the command you fire on its beat and turns it on you (tells.mjs copyOf). Fire what costs least then.
// Breaking a tell's part always stops it.
export const TELL = {
  // By the virus's level: how many tells it brings (count: none to level 6, the ticks and then the levers are the lesson; one from 7;
  // two from 17), how many can be live at once (live), how far ahead each shows (lead), how much bigger a charge is
  // (mult: its hit × mult; Full Disk's burst a cycle its Encrypt × (mult − 1); no cap, as in WoW), and the
  // after-effects of a tell that lands (after: your last skill locked that many cycles; burn: Corrupted, a share of
  // your max a cycle for 3; hang: your next command doesn't fire).
  tiers: [
    { to: 6, count: 0, live: 1, lead: 3, mult: 2.5, after: 0, burn: 0, hang: 0 },
    { to: 9, count: 1, live: 1, lead: 3, mult: 2.5, after: 1, burn: 0, hang: 0 },
    { to: 16, count: 1, live: 1, lead: 3, mult: 2.5, after: 1, burn: 0.03, hang: 0 },
    { to: 99, count: 2, live: 2, lead: 3, mult: 3, after: 1, burn: 0.04, hang: 0 },
  ],
  castWindow: 2, // a cast can be answered on the cycle it lands and the one before
  // An elite brings one more tell (from level 7), and a charge's extra is 15% more (extra). A solo boss
  // brings every tell open at its level, at least `count`. A boss staggers Open like any part, but keeps its clock
  // (delay 0).
  elite: { count: 1, extra: 1.15, live: 1, clocks: 1 }, // clocks: an elite with a clash, once a fight, times a charge on another part to land with its seal or cast (tells.mjs twoClocks) // live: an elite with a clash has one more at once, and its pile-ups are lifted where a cast is in them (tells.mjs announce)
  boss: { count: 3, extra: 1, mult: 2, delay: 0 }, // a solo boss's charge is its hit × 2: its plain hits carry the pressure, its big move about twice one
  champion: { extra: 1.1 }, // a champion invasion (elite-grade, but sized for one): the usual tells, its charges a little bigger

  castFrom: 10, // casts come with SIGINT
  first: 3, // the first tell lands no sooner than this cycle (a cast and a second charge one later, a seal sealAfter later)
  sealAfter: 1, // a seal's first lands this many cycles after TELL.first (docs/puzzle-levers.md 3.5: it lands mid-fight, while parts are stripped)
  rest: { charge: 7, cast: 7, seal: 7 }, // after a tell lands or is answered, the next of its kind may land this many cycles on, plus a seeded 0..jitter (a charge 4 before R1: a cut answers it now, and a part has two ticks a fight)
  jitter: 2,
  heavy: 0.06, // another part's attack this big (a share of your max) on the same cycle: a charge waits for the next one
  burst: 3, // Full Disk: its burst of encryption lasts this many cycles
  castLasts: 4, // a cast's buff lasts this many cycles (another one starts the clock over, it doesn't stack)
  loud: 1.35, // Double Extortion: its attacks hit 35% harder
  grow: 0.25, // Self-Update: every part grows a quarter of its current Integrity (cheap late in a fight)
  seal: 1, // a seal that lands gives every part this many ◆ back for each ◆ its own part still wears (never past a part's max)
  sigintCharge: true, // SIGINT cuts a charge on its cycle as well as a cast in its window: one key, two clocks (docs/puzzle-levers.md 3.6)
  sigintChargeFrom: 17, // from the virus level two tells are live at once (a charge and a cast compete for it); below it SIGINT stops casts only, since an idle SIGINT on every lone charge made a fight at 10 to 16 about half as costly (balance.test.mjs)
  bluff: 0.5, // Scareware's False Alarm: this share are bluffs (tells.mjs say): a plain hit, and an answer on one is spent
  mimic: 1, // the Mimic hits you with your last command's direct damage, all of it
  // The Mimic copies everything you fire on its beat and turns it on you (docs/puzzle-levers.md 3.1, tells.mjs copyOf). A
  // hit hits you (mimic, above); a hit with no listed damage of its own (a cash-in, a proc, an area hit) copies as your
  // key 1. The rest:
  copy: {
    strips: ['exploit'], // a strip: a skill with strip in its data, and these. It strips that many of your ◆, and your shield
    burn: 0.25, // a burn (a helper's hits count as its ticks): you're Corrupted for its ticks, each this share of one of its ticks
    throttled: 0.5, // a debuff: you're Throttled for its cycles, and your hits deal this share
    gift: 1, // a shield or a buff on you: the Mimic re-arms with this many ◆
    giftCost: 0.25, // what such a ◆ costs you, in cycles: a hit on the Mimic once you get to it, mostly when little else stands
    // a heal heals the virus's most damaged part the same amount; a stun, SIGINT or a utility leaves you Hung (your next
    // command doesn't fire); hold copies nothing, and costs the cycle.
    dear: 0.1, // a copy that costs you this share of your max or more is dear (the dear copy chip, routines.mjs); under it, a read
    lesser: 0.5, // the planner's sum (tells.mjs beatMove): a command other than its plan does this share of a cycle's worth
  },
  // Reading pays: a charge, a cast or the Mimic answered in its window staggers the part. It's Open (×mult from
  // everyone for `cycles`) and its next attack lands `delay` cycles later. A seal stopped readies the skill that
  // did it. Each read adds xp of the kill's XP (up to xpMax), and reading every tell in a fight (two or more said)
  // rolls its loot once more.
  open: { mult: 1.5, cycles: 2, delay: 1 },
  read: { xp: 0.1, xpMax: 0.4, rolls: 1, min: 2 },
  bots: { answer: true }, // sim switch (balance.mjs): a bot that plays as if it can't see tells
  // How the planner weighs a seal (tells.mjs sealStrip), in ◆ on the board: what a seal that lands at full share takes
  // from you (your ◆ and shield, Corrupted) counts as sealYou ◆, and a strip command must save sealCmd ◆.
  weigh: { sealYou: 3, sealCmd: 1.5 },
  sim: { only: null }, // sim switch (genesim.mjs): only the tells of these genes (tells.mjs plannedTells)
};
// The library. part: the fixed part it sits on ('special', the family's signature part; 'basic'; or a part id),
// shown on the chip and in the codex. gene: the tell gene it is (genes.mjs); a boss's or a guard's own name for one. A charge needs a part with an attack (it falls back to the other one).
export const TELLS = {
  // Charges: cut the part on its cycle (an interrupt), or soften it.
  fulldisk: { kind: 'charge', name: 'Full Disk', gene: 'fulldisk', part: 'special' }, // an Encrypt with a burst of encryption on top for 3 cycles
  massmailer: { kind: 'charge', name: 'Mass Mailer', gene: 'massmailer', part: 'special', spawn: 0 }, // a Replicate that hatches two (up to the limit); one more on top before R1, when a burst could answer it
  possession: { kind: 'charge', name: 'Possession', gene: 'possession', part: 'special', longer: 2 }, // a Scramble that lasts two cycles longer (Scrub clears it)
  hashburst: { kind: 'charge', name: 'Hash Burst', gene: 'overcharge', part: 'special' }, // the Cryptominer: an Overcharge on the Rig
  zerofill: { kind: 'charge', name: 'Zero Fill', gene: 'overcharge', part: 'special' }, // the Wiper: an Overcharge on the Degausser
  ddos: { kind: 'charge', name: 'DDoS', gene: 'overcharge', part: 'special' }, // the Botnet: an Overcharge on the C&C's Volley
  shortfuse: { kind: 'charge', name: 'Short Fuse', gene: 'overcharge', part: 'pulse' }, // the Logic Bomb: an Overcharge on the Trigger (the Payload has no attack)
  lockon: { kind: 'charge', name: 'Lock-on', gene: 'overcharge', part: 'special' }, // Watchdog, Tracer: the Tracker
  infest: { kind: 'charge', name: 'Infest', gene: 'massmailer', part: 'special', spawn: 0 }, // Crawler: the Brood
  deepshred: { kind: 'charge', name: 'Deep Shred', gene: 'overcharge', part: 'special', shred: true }, // Shredder: it shreds a file in your pack too
  overcharge: { kind: 'charge', name: 'Overcharge', gene: 'overcharge', part: 'basic' }, // from level 17 (the tier's third tell): a second charge, on the other attacker
  falsealarm: { kind: 'charge', name: 'False Alarm', gene: 'overcharge', part: 'special', bluffs: true }, // Scareware (families.mjs): some are bluffs (TELL.bluff)
  ram: { kind: 'charge', name: 'Battering Ram', gene: 'batteringram', part: 'basic' }, // Bouncer (only its Gate attacks): the Gate wears ◆, so it mostly asks for ◆2 in the window
  // Casts (from level 10): SIGINT or a cut in its window, or break the part.
  extortion: { kind: 'cast', name: 'Double Extortion', gene: 'doubleextortion', part: 'special', does: 'loud' }, // its attacks hit 35% harder for 4 cycles
  turbo: { kind: 'cast', name: 'Turbo Boost', gene: 'doubleextortion', part: 'special', does: 'loud' }, // the Cryptominer's Double Extortion
  fastwipe: { kind: 'cast', name: 'Fast Wipe', gene: 'persistence', part: 'special', does: 'haste' }, // the Wiper's Persistence
  recruit: { kind: 'cast', name: 'Recruit', gene: 'persistence', part: 'special', does: 'haste' }, // the Botnet's Persistence
  armtimer: { kind: 'cast', name: 'Arm Timer', gene: 'persistence', part: 'pulse', does: 'haste' }, // the Logic Bomb's, on the Trigger
  selfupdate: { kind: 'cast', name: 'Self-Update', gene: 'selfupdate', part: 'special', does: 'grow' }, // every part grows a quarter of its current Integrity
  persistence: { kind: 'cast', name: 'Persistence', gene: 'persistence', part: 'special', does: 'haste' }, // its attacks repeat a cycle faster for 4 cycles
  callhome: { kind: 'cast', name: 'Call Home', gene: 'persistence', part: 'special', does: 'haste' }, // guards
  // Seals: strip the part before it lands, or each ◆ it still wears comes back on every part.
  keyrotation: { kind: 'seal', name: 'Key Rotation', gene: 'rekey', part: 'special' },
  resync: { kind: 'seal', name: 'Resync', gene: 'rekey', part: 'special' },
  godark: { kind: 'seal', name: 'Go Dark', gene: 'rekey', part: 'special' },
  coldboot: { kind: 'seal', name: 'Cold Boot', gene: 'rekey', part: 'special' }, // the Cryptominer's
  writelock: { kind: 'seal', name: 'Write Lock', gene: 'rekey', part: 'special' }, // the Wiper's
  rollcall: { kind: 'seal', name: 'Roll Call', gene: 'rekey', part: 'special' }, // the Botnet's
  failsafe: { kind: 'seal', name: 'Failsafe', gene: 'rekey', part: 'special' }, // the Logic Bomb's
  blacklist: { kind: 'seal', name: 'Blacklist', gene: 'rekey', part: 'special' }, // Sentinel: the Lockout
  // The Mimic's beat (a part's nature, not counted against the tier's count): every 4 cycles from cycle 3.
  mimic: { kind: 'mimic', name: 'Mimic', gene: 'mimic', part: 'mimic', first: 3, every: 4 },
  // Native bosses' signature charges (BOSSES nb-*): the family's charge, under the boss's own name.
  deadbolt: { kind: 'charge', name: 'Deadbolt', gene: 'fulldisk', part: 'special' },
  claymore: { kind: 'charge', name: 'Claymore', gene: 'overcharge', part: 'basic' },
  spamrun: { kind: 'charge', name: 'Spam Run', gene: 'massmailer', part: 'special', spawn: 1 },
  doppelganger: { kind: 'charge', name: 'Doppelganger', gene: 'possession', part: 'special', longer: 2 }, // MIRRORSHADE's before its rebuild
  glasscut: { kind: 'charge', name: 'Glass Cut', gene: 'overcharge', part: 'special' }, // MIRRORSHADE: a plain Overcharge on the Scrambler
  difficultybomb: { kind: 'charge', name: 'Difficulty Bomb', gene: 'overcharge', part: 'basic' }, // HASHLORD: on the Pulse Node
  blockreward: { kind: 'cast', name: 'Block Reward', gene: 'selfupdate', part: 'miner', does: 'grow', grow: 0.5 }, // HASHLORD: a Self-Update on the Miner that grows each part by half of what it has left (since Self-Update reads current Integrity, docs/puzzle-levers.md 3.6, its band needed it: genesim.test.mjs)
};
// Which tells each virus brings, in order: a tier's count takes the first ones open at the virus's level
// (a cast from TELL.castFrom; a seal from SEAL_FROM, on a part that wears ◆). Strains bring their own charge
// (STRAINS[id].tell, on their rule's part) and their lineage's cast and seal.
export const SEAL_FROM = 7; // with the first tells (TELL.tiers): levers open at 6, tells at 7
export const TELL_SETS = {
  ransomware: ['fulldisk', 'extortion', 'overcharge', 'keyrotation'],
  worm: ['massmailer', 'selfupdate', 'overcharge', 'resync'],
  ghostroot: ['possession', 'persistence', 'overcharge', 'godark'],
  cryptominer: ['hashburst', 'turbo', 'overcharge', 'coldboot'],
  wiper: ['zerofill', 'fastwipe', 'overcharge', 'writelock'],
  botnet: ['ddos', 'recruit', 'overcharge', 'rollcall'],
  logicbomb: ['shortfuse', 'armtimer', 'overcharge', 'failsafe'],
  scareware: ['falsealarm', 'overcharge'],
  watchdog: ['lockon', 'callhome', 'overcharge'],
  sentinel: ['blacklist', 'callhome'],
  crawler: ['infest', 'callhome', 'overcharge'],
  shredder: ['deepshred', 'callhome', 'overcharge'],
  bouncer: ['ram', 'callhome'],
  tracer: ['lockon', 'callhome', 'overcharge'],
  // Native bosses on a family (a strain boss brings its strain's set, its charge renamed: BOSSES[id].charge).
  'nb-deadbolt': ['deadbolt', 'extortion', 'overcharge', 'keyrotation'],
  'nb-tripmine': ['claymore', 'extortion', 'fulldisk', 'keyrotation'],
  'nb-backorifice': ['spamrun', 'selfupdate', 'overcharge', 'resync'],
  'nb-mirrorshade': ['glasscut', 'persistence', 'godark'], // its charge is a plain one now: the Mimic is its one feedback amplifier
  'nb-hashlord': ['difficultybomb', 'blockreward', 'keyrotation'],
  pagenine: ['overcharge'], // floor 1's: one charge, filed early (floorbosses.mjs)
  // The floor 2 and 3 bosses (docs/genome.md 7.4): a charge, a cast and a third, an act each.
  centrifuge: ['fulldisk', 'extortion', 'keyrotation'],
  shakedown: ['overcharge', 'extortion', 'keyrotation'],
  shouldersurfer: ['overcharge', 'persistence', 'keyrotation'],
  // The floor 4 bosses: none. Their rules are the fight (nothing of NIGHT DESK's can be interrupted).
  nightdesk: [], byzantine: [], camswarm: [],
  // The floor 5 bosses: their charges are their rules' (GRACE PERIOD's lapses, EXIT NODE's Glass Cut after each restore).
  graceperiod: [], exitnode: [],
};

// ---------- the genome (genes.mjs, docs/genome.md) ----------
// What a virus is made of, before any number: a body (its family's core genes, or a guard's), a named build (a
// strain's genes on its rule's part), the genes today's dice roll (a third part and a mutation), and its grade
// (Linked from v2). The roll is today's: the third part by its own hash of the seed, the mutation off the virus's
// dice, so nothing else moves. overrides.genes forces the rolled genes instead (a probe in genesim.mjs; phase 3
// rolls them from an author's toolkit by the budget, genes.mjs budgetFor).
// Each gene on the virus says where it came from (src): core, build, rolled, grade or boss.
export function genomeOf(parts, { strain = null, mutation = null, grade = 1, unlinked = false, boss = null, ice = false, srcs = [], linked = false } = {}) {
  const out = [];
  const add = (id, src) => { if (GENES[id] && !out.some((x) => x.id === id)) out.push({ id, src }); };
  const build = STRAINS[strain]?.genes || [];
  const srcOf = (p, i, id) => (srcs[i] ? (boss ? 'boss' : srcs[i]) : build.includes(id) || (ice && p.special) ? 'build' : 'core');
  parts.forEach((p, i) => { for (const id of partGenes(p)) add(id, srcOf(p, i, id)); });
  if (mutation && MUTATIONS[mutation]) add(MUTATIONS[mutation].gene, boss ? 'boss' : 'rolled');
  if (grade >= 2 && !unlinked) add('linked', 'grade');
  else if (linked) add('linked', 'rolled'); // forced (a probe)
  return out;
}
// A wild virus's name before its tag: its body's stem, after the adjective of its costliest rolled gene (the first
// rolled, on a tie). A strain is a named build: its name is its own.
export function stemOf(family, genome = []) {
  const f = familyOf(family), stem = f?.stem || f?.name.toUpperCase() || String(family).toUpperCase();
  const rolled = genome.filter((g) => g.src === 'rolled' && GENES[g.id]);
  const top = rolled.find((g) => g.id === 'packer') || rolled.reduce((best, g) => (!best || GENES[g.id].cost > GENES[best.id].cost ? g : best), null); // a Packer names it: PACKED (its other rules are hidden)
  return top ? `${GENES[top.id].adj.toUpperCase()} ${stem}` : stem;
}
// Who wrote it (authors.mjs): a boss's author, a named build's, Kestrel for ICE and the Sentinel, then whoever
// the fight's place says (a faction's server, a guard's server; null for SPRAWL-00's strays), then the family's crew.
export function authorOf({ family, strain = null, boss = null }, context) {
  if (boss) return BOSSES[boss]?.author ?? bossAuthor(boss) ?? (context !== undefined ? context : crewOf(family));
  if (strain) return STRAINS[strain]?.author || null;
  if (GUARDS[family]?.ice || family === 'sentinel') return 'kestrel';
  if (context !== undefined) return context;
  return crewOf(family);
}

// Every family's budget over a typical fight of T cycles (PARTS.horizon): the average of the first three families'
// pre-P1 fights (the Pulse Node and the signature), so every family deals the same and only the shape differs.
const budgets = {}, BUDGET_FAMILIES = ['ransomware', 'worm', 'ghostroot'];
export const profileBudget = (T) => (budgets[T] ??= BUDGET_FAMILIES.reduce((n, f) => n + FAMILIES[f].parts.filter((x) => x.id === 'pulse' || x.special).reduce((m, x) => m + nominal(x, T), 0), 0) / BUDGET_FAMILIES.length);
// The profile share-out of a rolled fight (createVirus), before the level's damage scale, in nominal's units over T. Each
// role's parts scale to its share (within PARTS.pressure); a role nothing here carries moves onto the basic (the ramp
// as a Ratchet, the burst as the Scrambler's hit and Scramble on the basic's hits); what's still left goes onto
// the other attackers. No single hit grows past PARTS.cap Pulse Nodes: past it, the part hits that size more often.
function shareProfile(familyId, family, specs, parts, r, level) {
  const prof = PARTS.profile[familyId];
  if (!prof) return;
  const pulse = family.parts.find((x) => x.id === 'pulse'), sig = family.parts.find((x) => x.special);
  const lift = alongParts(PARTS.hit, level), [lo, hi] = PARTS.pressure, top0 = PARTS.cap * pulse.attack.amount;
  const topOf = (p) => (family.cap && p.id === 'pulse' ? family.cap / PARTS.cap : 1) * top0; // a family's own cap on its Pulse Node (the Logic Bomb's Trigger)
  const T = alongParts(PARTS.horizon, level), budget = profileBudget(T) * PARTS.budget;
  const scalable = (p) => ['damage', 'encrypt'].includes(p.attack?.effect);
  // A basic is pressure-matched to the Pulse Node over 20 cycles (parts.test.mjs), so it counts as one Pulse Node.
  const eff = nominal(r.basic) > 0 ? (nominal(pulse) / nominal(r.basic)) * (nominal(pulse, T) / nominal(pulse)) : 1;
  const host = parts.find((p) => p.id === r.basic.id);
  // …but a Fan-in with no Replicator to feed it fragments hits only for what it is (a Cipher Block's Ratchet lifts it too).
  const lifted = !r.basic.fanin || parts.some((p) => p.attack?.effect === 'replicate');
  const rows = parts.map((p, i) => ({ p, role: roleOf(specs[i], familyId), d: p.basic && lifted ? nominal(p) * eff : nominal(p, T), k: 1, carry: 0 }));
  // Nothing steady at all (a Buffer or an Obfuscator beside the signature and thirds that don't attack): the basic
  // takes its family's Surge, so the steady share isn't lost and the fight isn't one attacker that a cut answers whole.
  if (prof.steady > 0 && PARTS.steadyCarry && !host.attack && !rows.some((x) => x.role === 'steady')) { host.attack = { ...pulse.attack, due: pulse.attack.first }; Object.assign(rows.find((x) => x.p === host), { role: 'steady', d: nominal(host, T) }); }
  let left = 0;
  for (const role of ['steady', 'ramp', 'burst']) {
    const want = (prof[role] || 0) * budget * lift;
    if (!want) continue;
    // A special's hit scales with its role (the Scrambler's, the Replicator's Splice); its Scramble and fragments stay.
    const hitOf = (x) => (!scalable(x.p) && x.p.attack?.hit ? nominal({ attack: { ...x.p.attack, effect: 'damage', amount: x.p.attack.hit } }, T) : 0);
    const mine = rows.filter((x) => x.role === role), fixed = mine.filter((x) => !scalable(x.p)).reduce((n, x) => n + x.d - hitOf(x), 0), d = mine.reduce((n, x) => n + (scalable(x.p) ? x.d : hitOf(x)), 0);
    if (mine.length) {
      if (d > 0) { const k = Math.max(lo, Math.min(hi, (want - fixed) / d)); for (const x of mine) if (scalable(x.p)) x.k = k; else if (hitOf(x)) x.hk = k; left += Math.max(0, want - fixed - k * d); } else left += Math.max(0, want - fixed);
      continue;
    }
    // Nothing carries it: it moves onto the basic.
    if (role === 'ramp') { const a = sig.attack, from = PARTS.ratchet.from ?? a.first, every = PARTS.ratchet.every ?? a.interval; host.ratchet = { name: 'Ratchet', amount: want / ratchetSpan(from, every, T), every, from }; continue; } // by default the Encryptor's clock
    if (role === 'burst' && host.attack && sig.attack?.effect === 'scramble') {
      // The Scrambler's hit on the basic's hits, and its Scramble on the Scrambler's clock.
      const a = sig.attack, hits = nominal({ attack: { ...a, effect: 'damage', amount: a.hit || 0 } }, T);
      if (PARTS.scrambleCarry) { host.attack.scrambles = a.amount; host.attack.scrambleEvery = a.interval; }
      rows.find((x) => x.p === host).carry = want * (hits / Math.max(1, nominal(sig, T))) * PARTS.burstHit; // the hit's part of the burst
      continue;
    }
    left += want;
  }
  // The basic's carried hits, then what's left over, onto the attackers that can take it.
  for (const x of rows) if (x.carry && x.d > 0) x.k = Math.min(hi, (x.k * x.d + x.carry) / x.d);
  const pool = rows.filter((x) => scalable(x.p)), now = pool.reduce((n, x) => n + x.k * x.d, 0);
  if (left > 0 && now > 0) for (const x of pool) x.k = Math.min(hi, (x.k * (now + left)) / now);
  // No hit to take it (an Obfuscator beside the Scrambler, a Buffer beside the Replicator): onto the hit a special carries.
  else if (left > 0) { const hitters = rows.filter((x) => x.p.attack?.hit); for (const x of hitters) { const n = nominal({ attack: { ...x.p.attack, effect: 'damage', amount: 1 } }, T); if (n) x.p.attack.hit = Math.min(Math.max(x.p.attack.hit, top0), x.p.attack.hit + left / hitters.length / n); } }
  for (const { p, hk } of rows) if (hk && hk !== 1) p.attack.hit = hk > 1 ? Math.min(Math.max(p.attack.hit, top0), p.attack.hit * hk) : p.attack.hit * hk;
  for (const row of rows) {
    // A hit every cycle or two (a Strobe) grows only PARTS.fast of its lift: Block takes the same off each hit, so a bigger small hit gains more than its share.
    const k = row.k > 1 && row.p.attack?.interval <= 2 ? 1 + (row.k - 1) * PARTS.fast : row.k, p = row.p;
    if (k === 1 || !p.attack) continue;
    const a = p.attack;
    const top = topOf(p);
    if (a.effect === 'damage' && !p.taps && k > 1 && a.amount * k > top && a.interval > 2) { const want = a.amount * k, every = Math.max(2, Math.round((a.interval * top) / want)); a.amount = Math.min(top, (want * every) / a.interval); a.interval = every; a.first = a.due = Math.max(2, Math.min(a.due, every + 1)); }
    else if (scalable(p)) { a.amount = a.effect === 'damage' && k > 1 ? Math.min(Math.max(a.amount, top), a.amount * k) : a.amount * k; if (a.ramp) a.ramp *= k; } // a ramp (the Rig's) climbs in step
  }
}

// Build a virus from a named fixture or a seeded random variant.
// overrides: family, strain, grade, mutation, threat, run, elite (eliteHp), boss (bossHp), genes (the rolled genes,
// forced), author (who the fight's place says wrote it, when the virus has no author of its own; null: nobody's), signed
// (who sent it, over even a strain's own author: a faction's runner or invader, events.mjs).
export function createVirus(key = 'cryptjack', seed = 1, overrides = {}) {
  const next = rng(seed);
  const random = key === 'random';
  const fixture = FIXTURES[key];
  const forced = STRAINS[key] ? key : null;
  if (!random && !fixture && !forced) throw new Error('Unknown fixture ' + key);
  const homeFamilies = Object.keys(FAMILIES).filter((f) => !FAMILIES[f].opens); // the later families come only by name (a server's, a lean's)
  const familyId = overrides.family || BOSSES[overrides.boss]?.family || (forced ? STRAINS[forced].lineage : random ? homeFamilies[Math.floor(next() * homeFamilies.length)] : fixture.family);
  const family = familyOf(familyId);
  const mutationIds = ROLLED_MUTATIONS;
  const rolled = random ? mutationIds[Math.floor(next() * mutationIds.length)] : forced ? null : fixture.mutation;
  const genes = Array.isArray(overrides.genes) ? overrides.genes : null; // forced rolled genes
  let mutation = overrides.mutation !== undefined ? overrides.mutation : genes ? genes.find((id) => GENES[id]?.mutation) || null : rolled;
  const threat = overrides.threat ?? (random ? 12 + Math.floor(next() * 9) : forced ? 13 : fixture.threat);
  const level = Math.max(1, threat - 9);
  // A strain (forced by key, or chosen by variantFor for deeper servers) and a grade.
  const strainId = forced || overrides.strain || null;
  const strain = strainId ? STRAINS[strainId] : null;
  const grade = GRADES[overrides.grade] ? overrides.grade : 1, g = GRADES[grade];
  // A strain's build crowds out a mutation, or Linked, that would break the rules beside it (genes.mjs compatible): the
  // Countdown leaves no room for Hasty, the Vendetta and the Swap none for Linked.
  // A build's own pair is the designer's (the Leaking Keylogger's two on Feedback): only what a mutation adds counts.
  const clashes = (g) => compatible([...strain.genes, g]).length > compatible(strain.genes).length;
  if (strain && mutation && MUTATIONS[mutation] && clashes(MUTATIONS[mutation].gene)) mutation = null;
  const unlinked = !!strain && grade >= 2 && clashes('linked');
  const long = !!overrides.run && !overrides.short && !BOSSES[overrides.boss]?.raid; // fight length (CONFIG.length)
  const scale = mobPower(level, !!overrides.short) * (mutation === 'hasty' ? 0.9 : 1) * (overrides.run ? CONFIG.runHp * (overrides.boss || overrides.elite ? 1 : runLate(level, CONFIG.runLateHp)) : 1) * (long ? runLate(level, CONFIG.length.hp) : 1);

  // Tougher viruses wear more armor and strike sooner (see THREAT_STEPS).
  const extra = (spec) => (mutation === 'armored' ? 1 : 0) + THREAT_STEPS.armor.filter((x) => threat >= x.threat && (x.part === 'any' || (x.part === 'special') === !!spec.special)).length;
  // A family's third part joins wild viruses from its level (named fixtures stay as they are); the others give up some Integrity for it.
  // A wild virus (random, no strain, boss or forced genes) is rolled by the parts plan (parts.mjs): a basic or two copies,
  // the signature most of the time, 0 to 2 thirds, its Integrity shared out so the total stays its family's.
  // A forced basic (overrides.basic: the Codex's sample, a probe, the playtest page) builds the same way, with the
  // signature and the forced genes' third (if any): { basic, signature, thirds } as the roll would have it.
  const forced2 = overrides.basic && random && !strain && !overrides.boss && FAMILIES[familyId] ? family.parts.find((x) => (x.pool === 'basic' || x.id === 'pulse') && x.id === overrides.basic) : null;
  const rolled2 = forced2 ? { basic: forced2, dup: false, signature: true, thirds: family.parts.filter((x) => x.pool === 'third' && genes?.includes(x.gene)), strangers: 0 }
    : PARTS.on && !overrides.classic && random && !strain && !overrides.boss && !genes && FAMILIES[familyId] ? rollParts({ family: familyId, body: family, level, rand: rng((seed ^ 0x2545f491) >>> 0), elite: !!overrides.elite, puzzle: !!overrides.elite && overrides.eliteHp == null, rare: !!overrides.rare, min: overrides.minParts || 0, floor: overrides.floor || floorFor(level), spread: spreadOf(familyId, level, overrides.floor || floorFor(level)), seen: overrides.seen || null, extra: [...(mutation && MUTATIONS[mutation] ? [MUTATIONS[mutation].gene] : []), ...(grade >= 2 ? ['linked'] : [])] }) : null;
  const open = (strain ? strain.parts : family.parts).filter((spec) => spec.pool !== 'basic' && (!spec.from || ((random || overrides.family || spec.kestrel) && level >= spec.from)));
  // The third part: a gene's part (genes.mjs), one of those open at its level (the family's pool, in order), picked by its own hash of the
  // seed so it never moves the virus's other rolls. A boss keeps its family's first (the classic one).
  const pool = open.filter((spec) => spec.pool === 'third' && (!spec.plan || genes)); // the parts plan's thirds (plan) come only by its roll, or forced
  const own = overrides.boss && pool.find((spec) => spec.id === BOSSES[overrides.boss]?.third); // a native boss brings its own (data BOSSES nb-*)
  const third = genes ? pool.find((spec) => genes.includes(spec.gene)) || null : pool.length ? own || pool[overrides.boss ? 0 : (Math.imul((seed >>> 0) ^ 0x7f4a7c15, 2246822519) >>> 0) % pool.length] : null;
  // A forced basic (overrides.basic: the Codex's sample, a probe) takes the Pulse Node's place.
  const pick = BOSSES[overrides.boss]?.pick ? overrides.pair || residentPair(overrides.residentSeed ?? seed) : null; // a Resident's two from its pool, by the server's seed
  let specs = BOSSES[overrides.boss]?.own ? BOSSES[overrides.boss].extra.filter((x) => !x.pool || pick?.includes(x.id)) // a boss of its own parts only (the floor bosses, floorbosses.mjs)
    : [...open.filter((spec) => spec.pool !== 'third' || spec === third || (GUARDS[familyId] && genes?.includes(spec.gene))), ...(BOSSES[overrides.boss]?.extra || [])]; // a boss's own parts (HASHLORD's Pool Lock)
  let share = (spec) => (spec.pool === 'third' ? 1 : specs.some((x) => x.pool === 'third') ? CONFIG.thirdTrim : 1);
  if (rolled2) {
    const r = rolled2, sig = family.parts.find((x) => x.special), copy = { ...r.basic, id: r.basic.id + '2', name: r.basic.name + ' 2', copy: true };
    specs = [r.basic, ...(r.dup ? [copy] : []), ...(r.signature ? [sig] : []), ...r.thirds];
    // Its Integrity: the family's two core parts' total (PARTS.bulk), shared out. A third keeps about its own size (never
    // more than PARTS.thirdMax of it); the basic and the signature take the rest.
    const weight = (spec) => (r.dup && (spec === r.basic || spec === copy) ? PARTS.copy : 1);
    const total = alongParts(PARTS.bulk, level) * (family.parts.find((x) => x.id === 'pulse').integrity + (r.signature ? sig.integrity : sig.bulk ?? sig.integrity)), sum = specs.reduce((n, x) => n + x.integrity * weight(x), 0);
    const kt = Math.min(PARTS.thirdMax, total / sum), t3 = r.thirds.reduce((n, x) => n + x.integrity * kt, 0), core = specs.filter((x) => x.pool !== 'third').reduce((n, x) => n + x.integrity * weight(x), 0);
    const kc = (total - t3 * PARTS.carve) / core; // PARTS.carve: how much of the thirds' Integrity comes out of the basic's and the signature's
    share = (spec) => (spec.pool === 'third' ? kt : weight(spec) * kc);
  }
  const parts = specs.map((spec) => makePart(spec, 'system', scale * g.hp * share(spec), extra(spec) + (spec.special ? 0 : g.armor)));
  if (rolled2) parts.forEach((p, i) => { if (specs[i].id === 'pulse' || specs[i].pool === 'basic') p.basic = true; }); // the Pulse Node is a basic too, in a rolled fight
  // Its ◆, like its Integrity and its damage, are its family's (PARTS.armor): the Pulse Node's, the signature's and a
  // third's at this level (from PARTS.gentle: no third before). What its parts lack (no signature, a bare Zip Bomb or Strobe) goes onto its armored parts,
  // the biggest first (onto the basic when none wears any).
  if (rolled2 && alongParts(PARTS.armor, level)) {
    const worn = (spec) => { const w = (spec.armor || 0) + extra(spec) + (spec.special ? 0 : g.armor); return w >= 2 ? Math.round(w * CONFIG.armorScale) : w; };
    const want = [family.parts.find((x) => x.id === 'pulse'), family.parts.find((x) => x.special), ...(level >= PARTS.gentle ? [{ armor: 1 }] : [])].reduce((n, spec) => n + worn(spec), 0);
    // (A Spare's sleeping ◆ are its own, on top: they drop when it boots, so they neither count nor take more.)
    let lack = Math.round((want - parts.reduce((n, p) => n + (p.spare ? 0 : p.armor), 0)) * alongParts(PARTS.armor, level));
    const wearers = parts.filter((p) => p.armor > 0 && !p.spare).sort((a, b) => b.max - a.max);
    if (!wearers.length) wearers.push(parts[0]);
    for (let i = 0; lack > 0; i++, lack--) { const p = PARTS.armorEven ? wearers.reduce((a, b) => (b.armor / b.max < a.armor / a.max ? b : a)) : wearers[i % wearers.length]; p.armor++; p.maxArmor = (p.maxArmor || 0) + 1; } // armorEven: each ◆ onto the part with the fewest for its size
  }
  // A Logic Bomb's Payload and a Botnet's C&C wear their own ◆ (the Payload 1, 2 from level 10; the C&C 2): the fuse
  // counts hits on ◆ too, and the C&C is the way to end a Botnet early, so none are added to them.
  for (const p of parts) if (p.payload || p.cnc) p.armor = p.maxArmor = p.cnc || level >= 10 ? 2 : 1;
  // A Payload falls back on its fight's basic (the Trigger, or what took its slot): break that first and it takes the attack over.
  for (const p of parts) if (p.payload) p.fallback = parts.find((x) => x !== p && x.basic !== false && x.attack && x.kind === 'system' && !x.from)?.id || parts.find((x) => x !== p && x.attack)?.id;
  // A doubled basic: each copy hits for PARTS.copy of one, the second a cycle behind.
  if (rolled2?.dup) for (const p of parts.filter((x) => x.id === rolled2.basic.id + '2' || x.id === rolled2.basic.id)) { if (p.attack) p.attack.amount *= PARTS.copy; if (p.copy && p.attack) { p.attack.first += 1; p.attack.due += 1; } }
  // Its damage, like its Integrity, is its family's: the family's profile (PARTS.profile, GAME_RULES.md
  // "Viruses"), shared out by role (shareProfile).
  if (rolled2) shareProfile(familyId, family, specs, parts, rolled2, level);
  const step = overrides.run ? (CONFIG.runEarly[level - 1] ?? 1) * (overrides.boss || overrides.elite ? 1 : runLate(level)) : 1;
  const dmgScale = mobPower(level, !!overrides.short) * (1 + CONFIG.enemyRamp * (level - 1)) * g.dmg * (overrides.run ? CONFIG.runDamage * step : 1) * (long ? runLate(level, CONFIG.length.dmg) : 1);
  // Encryption stacks, so it skips the early-game and late steps (they would compound).
  for (const p of parts) if (p.attack && ['damage', 'encrypt'].includes(p.attack.effect)) p.attack.amount = Math.max(1, Math.round(p.attack.amount * dmgScale / (p.attack.effect === 'encrypt' || p.hash || p.twinrig ? step : 1))); // a Rig's Hash climbs like encryption: it skips them too
  for (const p of parts) if (p.attack?.effect === 'heal') p.attack.amount = Math.max(1, Math.round(p.attack.amount * scale * g.hp));
  for (const p of parts) if (p.attack?.hit) p.attack.hit = Math.max(1, Math.round(p.attack.hit * dmgScale)); // a special that also hits (the Scrambler)
  for (const p of parts) if (p.attack?.grow) p.attack.grow = Math.max(1, Math.round(p.attack.grow * dmgScale));
  for (const p of parts) if (p.attack?.windup) p.attack.windup = Math.max(1, Math.round(p.attack.windup * scale * g.hp));
  if (strain?.enrage) for (const p of parts) p.enrage = true;
  for (const p of parts) if (p.ratchet) p.ratchet.amount = Math.max(1, Math.round((p.ratchet.amount * dmgScale) / step)); // a Ratchet stacks like encryption: the same steps skipped
  for (const p of parts) if (p.attack?.ramp) { p.attack.rampBy = Math.max(1, p.hash || p.twinrig ? (p.attack.ramp * dmgScale) / step : Math.round(p.attack.ramp * dmgScale)); p.attack.step = 0; } // a Rig's climb compounds like encryption (the same steps skipped) and stays exact (attackAmount rounds each Hash)
  const sooner = (mutation === 'hasty' ? 1 : 0) + (threat >= THREAT_STEPS.sooner ? 1 : 0);
  for (const p of parts) if (p.attack && p.attack.due < 900) p.attack.due = Math.max(2, p.attack.due - sooner); // never on cycle 1: you always get a move first
  // Hasty also repeats faster (at least every 2 cycles), so it stays a pressure mutation at every level.
  if (mutation === 'hasty') for (const p of parts) if (p.attack?.interval) p.attack.interval = Math.max(2, p.attack.interval - 1);
  // A dormant strain's attacks wait off the timeline until it wakes.
  if (strain?.dormant) for (const p of parts) if (p.attack) { p.attack.wake = Math.max(1, p.attack.due - 1); p.attack.due = 999; }

  // A Botnet's C&C brings its Zombies (SWARM), once every number is set: bare, no attack or drops of their own. Its Volley is
  // their shares, so more Zombies hit for less each.
  const cnc = parts.find((p) => p.cnc);
  if (cnc) {
    const n = SWARM.count.filter(([from]) => level >= from).at(-1)[1];
    for (let k = 1; k <= n; k++) parts.push(makePart({ id: `zombie${k}`, name: `Zombie ${k}`, integrity: SWARM.integrity, armor: 0, loot: null, zombie: true }, 'system', scale * g.hp));
    cnc.zombies = n;
  }
  // An elite sized on its own (eliteHp: a champion, a feud, the farm's packs, a breach's) keeps the elite-grade hits, and
  // rolls no clash (parts.mjs puzzle).
  const eliteDmg = overrides.eliteHp != null ? ELITE.sizedDmg : ELITE.dmg;
  if (overrides.elite) for (const p of parts) {
    p.max = p.integrity = Math.round(p.max * (overrides.eliteHp ?? ELITE.hp));
    p.armor = p.maxArmor = p.maxArmor + ELITE.armor;
    if (p.attack && ['damage', 'encrypt'].includes(p.attack.effect)) p.attack.amount = Math.max(1, Math.round(p.attack.amount * eliteDmg));
    if (p.attack?.hit) p.attack.hit = Math.max(1, Math.round(p.attack.hit * eliteDmg));
    if (p.attack?.rampBy) p.attack.rampBy = Math.max(1, Math.round(p.attack.rampBy * eliteDmg));
    if (p.ratchet) p.ratchet.amount = Math.max(1, Math.round(p.ratchet.amount * eliteDmg));
  }
  // A boss (BOSSES): bigger and a little harder; its phases and enrage timer ride on the virus.
  const boss = BOSSES[overrides.boss] || null, acts = boss?.acts?.beat ? boss.acts : boss?.acts?.[familyId] || null; // a P4 boss's acts (acts.mjs): its own Integrity and enrage
  const solo = long && boss ? CONFIG.length.boss : { hp: 1, dmg: 1 };
  if (boss) for (const p of parts) {
    p.max = p.integrity = Math.round(p.max * (overrides.bossHp ?? acts?.hp ?? boss.hp) * (boss.hpLate ? runLate(level, boss.hpLate) : 1) * (long ? boss.long?.hp ?? solo.hp : 1));
    const dmg = boss.dmg * (boss.healerDmg ? runLate(level, boss.healerDmg) : 1) * (long ? boss.long?.dmg ?? solo.dmg : 1);
    for (const k of ['amount', 'hit', 'rampBy']) if (p.attack?.[k] && (k !== 'amount' || ['damage', 'encrypt'].includes(p.attack.effect))) p.attack[k] = Math.max(1, Math.round(p.attack[k] * dmg));
  }
  // A boss whose ♛ is worked through the fight (work.share, docs/solo-bosses.md "Working the ♛"): Integrity moves to its ♛
  // from its other parts, and the total stays.
  const crown = boss?.work?.share ? (boss.crown && parts.find((p) => p.id === boss.crown)) || parts.find((p) => p.special) || parts[0] : null;
  if (crown && parts.length > 1) {
    const total = parts.reduce((n, p) => n + p.max, 0), k = (total * (1 - boss.work.share)) / (total - crown.max);
    for (const p of parts) if (p !== crown) p.max = p.integrity = Math.max(1, Math.round(p.max * k));
    crown.max = crown.integrity = total - parts.reduce((n, p) => n + (p === crown ? 0 : p.max), 0);
  }
  // Under its trim level a boss's budget trims a part: fewer ◆, a slower attack (MIRRORSHADE's Scrambler at 12 and 13).
  const cut = boss?.trim && level < boss.trim.below && parts.find((p) => p.id === boss.trim.part);
  if (cut) { cut.armor = cut.maxArmor = Math.min(cut.maxArmor, boss.trim.armor); if (cut.attack) cut.attack.interval = Math.max(cut.attack.interval, boss.trim.interval); }
  // The parts plan's P2 parts, last, once every number is set: a Cold Store's attack waits (frozen) until it thaws,
  // and a Damper drops one kind of hit, by its own hash of the seed (never moving the virus's other rolls).
  for (const p of parts) if (p.frozen) { p.thawAt = p.frozen; p.chill = p.attack; p.attack = null; }
  for (const p of parts) if (p.damper) p.damperKind = DAMPER_KINDS[(Math.imul((seed >>> 0) ^ 0x3c6ef372, 2654435761) >>> 0) % DAMPER_KINDS.length];
  const weakPoint = parts[Math.floor(next() * parts.length)].id;
  const srcs = specs.map((spec) => (spec.pool === 'third' || boss?.extra?.includes(spec) ? 'rolled' : null));
  const unsigned = rolled2 && !rolled2.signature ? { noSignature: true } : {}; // no signature this fight (tells.mjs skips its tells)
  const genome = genomeOf(parts, { strain: strainId, mutation, grade, unlinked, boss: overrides.boss || null, ice: !!family.ice, srcs, linked: !!genes?.includes('linked') });
  // .exe builds (exe.mjs): from floor 4 a rolled part can come as its .exe, its rule harder or bent, once every number
  // is set and its genome read (an .exe is its part's rule, not a new gene). overrides.exe forces them (a list of part ids: the playtest page, the tests); its own hash of the seed.
  const exeIds = specs.map((spec) => (spec.copy && rolled2 ? rolled2.basic.id : spec.id));
  const exeMet = (i) => !overrides.seen || specs[i].id === 'pulse' || overrides.seen(specs[i].copy ? rolled2.basic : specs[i], familyId);
  // Always as their .exe: an echo (a native PARTS.echo.gap floors below its own), and from EXE_ROLL.clash an elite's clash.
  const exeFloor = overrides.floor || floorFor(level), clash = overrides.elite && exeFloor >= EXE_ROLL.clash && rolled2?.clash ? CLASHES.find((c) => c.id === rolled2.clash) : null;
  const exeSure = exeIds.filter((id, i) => EXE[id] && exeMet(i) && (echoOn(specs[i].gene, exeFloor) || (clash && [clash.a, clash.b].includes(specs[i].gene))));
  const exePick = Array.isArray(overrides.exe) ? overrides.exe : rolled2 && !forced2 && overrides.exe !== false ? [...new Set([...rollExe({ ids: exeIds, floor: exeFloor, rand: rng((seed ^ 0x6a09e667) >>> 0), met: exeMet, sure: !!overrides.elite || !!overrides.rare }), ...exeSure])] : [];
  parts.forEach((p, i) => { if (exePick.includes(exeIds[i])) makeExe(p, parts, exeIds[i]); });
  // Its name (GAME_RULES.md "Rules and authors"): the adjective of its costliest rolled gene, its body's stem or its build's name, its
  // tag (the seed's four digits, or its file's) and its grade: WARDED CRYPTJACK-4821 v2. Named fixtures keep theirs.
  const tagNo = overrides.tag ? String(overrides.tag).slice(-4).padStart(4, '0') : String(seed >>> 0).slice(-4).padStart(4, '0');
  const name = (overrides.elite ? 'ELITE ' : '') + (strain ? strain.name.toUpperCase() + '-' + tagNo : random ? stemOf(familyId, genome) + '-' + tagNo : fixture.name) + (grade > 1 ? ` v${grade}` : '');
  // Enemy damage can crit, from level 3 (like mutations).
  const crit = level >= SERVER.mutationsFrom ? CONFIG.enemyCrit : 0;
  const author = overrides.signed || authorOf({ family: familyId, strain: strainId, boss: overrides.boss || null }, overrides.author);
  return { id: familyId + '-' + seed, name, family: familyId, strain: strainId, grade, dormant: strain?.dormant ? true : false, art: family.art || familyId, mutation, threat, level, power: dmgScale * (overrides.elite ? eliteDmg : 1), hpPower: scale, addPower: scale / (long ? runLate(level, CONFIG.length.hp) : 1), ...(long ? { long: true } : {}), crit, threatens: family.threatens, parts, weakPoint, weakKnown: false, ...(overrides.elite ? { elite: true } : {}), ...(rolled2?.clash ? { clash: rolled2.clash } : {}), ...(boss ? { boss: overrides.boss, phases: (boss.acts?.[familyId] ? boss.actPhases[familyId] : boss.phases).map((x) => ({ ...x, done: false })), enrageAt: (long && boss.long?.enrageAt) || (acts?.enrageAt ?? boss.enrageAt) } : {}),
    genes: genome, author, ...unsigned, ...(unlinked ? { unlinked: true } : {}) };
}

// ---------- locations ----------

const OWNERS = ['KESSLER', 'VANTA', 'HALVARD', 'ORIN', 'MOTHWELL', 'SABLE'];
const NODES = ['RELAY', 'CACHE', 'MIRROR', 'SINK', 'DEPOT', 'SPUR'];
const WORDS = ['saltmarsh', 'bluejay', 'kiln', 'ferrous', 'parallax', 'marrow', 'lantern', 'quarry'];

export const TEMPLATES = ['relay', 'mailhub', 'mirror', 'archive', 'lab'];

// Every location carries its family's quirk: one visible rule, like a mutation.
export const QUIRKS = {
  hoard: { family: 'ransomware', name: 'Hoard', rule: 'Caches pay 50% more, but the guards are Armored.' },
  nest: { family: 'worm', name: 'Nest', rule: 'An optional nest room holds a Crawler and its brood, and pays in components.' },
  hidden: { family: 'ghostroot', name: 'Hidden', rule: 'A hidden room opens once you clear the room beside it, and holds a stash.' },
};
export const quirkOf = (family) => Object.keys(QUIRKS).find((k) => QUIRKS[k].family === family) || null;
export const MONTHS = ['jan', 'feb', 'mar'];

export function createLocation(family, seed, depth = 1) {
  const next = rng(seed * 7 + 3);
  const pick = (list) => list[Math.floor(next() * list.length)];
  const owner = pick(OWNERS);
  const node = pick(NODES);
  const others = Object.keys(FAMILIES).filter((f) => f !== family && !FAMILIES[f].opens); // the trace leads to one of the first three
  return {
    id: `${owner}-${node}-${String(seed % 100).padStart(2, '0')}`.toLowerCase(),
    name: `${owner}-${node}-${String(seed % 100).padStart(2, '0')}`,
    family,
    seed,
    owner,
    password: pick(WORDS) + String(10 + Math.floor(next() * 89)),
    deeper: pick(others),
    template: TEMPLATES[Math.floor(next() * TEMPLATES.length)],
    quirk: quirkOf(family),
    month: MONTHS[Math.floor(next() * MONTHS.length)],
    depth,
    state: { cleared: {}, unlocked: {}, taken: {} },
    runs: 0,
  };
}

// Your server's level is your highest class level (combat.mjs serverLevel): it has no XP of its own.
// It sets its base Integrity and opens daemon slots, service versions, outpost bandwidth, buildings
// and architecture.
// The network is a stack of eight floors going down (docs/servers.md 5, R3): each its own diagram (floors.mjs), with its
// own level band, shape and size. A server's level is fixed when its floor is generated: the near side of a floor sits
// at the band's floor, the exit's neighbours at its top (EverQuest/WoW zone ranges, each a step down the tower).
export const FLOORS = [
  { name: 'The Sprawl', band: [1, 8], shape: 'star', servers: 10, exits: 1 },
  { name: 'Backhaul', band: [7, 14], shape: 'trunk', servers: 12, exits: 1 },
  { name: 'The Stacks', band: [13, 20], shape: 'lattice', servers: 14, exits: 1 },
  { name: 'Coldline', band: [19, 26], shape: 'ring', servers: 14, exits: 2 },
  { name: 'Deep Core', band: [25, 32], shape: 'bridge', servers: 16, exits: 2 },
  { name: 'Kernel Space', band: [31, 38], shape: 'tree', servers: 16, exits: 2 },
  { name: 'The Sink', band: [37, 44], shape: 'funnel', servers: 18, exits: 2 },
  { name: 'Bedrock', band: [43, 50], shape: 'islands', servers: 18, exits: 0 },
];
const fl = (floor) => FLOORS[Math.min(FLOORS.length, Math.max(1, floor || 1)) - 1];
export const bandOf = (floor) => fl(floor).band;
// Your floor: the deepest one whose band your level has reached (it replaced "your layer").
export const floorFor = (level) => FLOORS.reduce((d, f, i) => (level >= f.band[0] ? i + 1 : d), 1);
// The deepest floor content is dealt on (the demo's last), and the floor your level deals content on: contracts, events,
// sites, runners and members' servers never land below it.
export const lastFloor = () => floorCap(FLOORS.length);
export const dealFloor = (level) => Math.min(lastFloor(), floorFor(level));
// Kestrel's Idle Timer (docs/parts-plan.md P2): from floor 3 (PARTS.kestrel), half the guard posts and ICE bring one
// (combat.mjs encounterVirus, by their seed). It watches the guard's signature part, as a virus's does.
for (const g of Object.values(GUARDS)) g.parts.push({ ...GENES.idletimer.parts.ransomware, gene: 'idletimer', plan: 2, kestrel: true, from: bandOf(PARTS.kestrel.floor)[0] });
// A guard's lever (docs/puzzle-levers.md 5): from PARTS.lever every guard but the Sentinel (its lever is its seal, the
// Blacklist) brings a Zip Bomb (combat.mjs encounterVirus).
for (const [id, g] of Object.entries(GUARDS)) if (id !== 'sentinel') g.parts.push({ ...GENES.zipbomb.parts.ransomware, gene: 'zipbomb', plan: 1, kestrel: true, from: PARTS.lever });
// Daemons keep their own five bands (an invasion drops its level's band, daemons.mjs): the old layers' bands.
export const DAEMON_BANDS = [[1, 9], [7, 18], [16, 28], [26, 40], [38, 50]];
// Content still names the five old layers (an item's vault or rogue source, `layer`; loot's depth bonus): a floor reads
// as the old layer its band's middle sat in (1, 2, 3, 3, 4, 4, 5, 5), so drops by level are as they were.
export const layerOf = (floor) => DAEMON_BANDS.reduce((d, [lo], i) => ((bandOf(floor)[0] + bandOf(floor)[1]) / 2 >= lo ? i + 1 : d), 1);
// The first floor whose band reads as an old layer (for words: "Floor 3 vaults").
export const floorOfLayer = (layer) => FLOORS.findIndex((_, i) => layerOf(i + 1) >= layer) + 1 || FLOORS.length;
export const SERVER = {
  maxLevel: 50,
  // Enemies have a level. Home intrusions come in at your level. A server's level is its place on its floor (place:
  // 0 by the entry, 1 by the exit), fixed when the floor is generated.
  floorFor,
  locationLevel: (floor, place = 0) => { const [lo, hi] = bandOf(floor); return Math.round(lo + Math.max(0, Math.min(1, place)) * (hi - lo)); },
  // What keeps up with you (a rogue server, a held server's root processes, the farm): your level, kept inside its floor's band.
  keepUp: (hackerLevel, floor) => { const [lo, hi] = bandOf(floor); return Math.min(hi, Math.max(lo, hackerLevel)); },
  guardLevel: (level, depth) => level + 3 * (depth - 1), // (old saves without a location level)
  mutationsFrom: 3, // enemy crits start here
  // How often a virus at a level is mutated: none below 4, a quarter to level 9, then 40% (wild ones,
  // invasions; swarms are a little under). The difficulty steps at level 3 no longer all land at once.
  mutationChance: (level) => (level < 4 ? 0 : level < 10 ? 0.25 : 0.4),
  daemonSlotsAt: [15, 30, 45], // +1 daemon slot at each of these server levels
  // Threat is the level on the internal scale that sizes a virus (4% per point from 15).
  threat: (mobLevel) => 9 + mobLevel,
};

// ---------- classes, skills, levels and talents ----------
// Each class levels on its own, from 1 to 50, a long WoW-style climb. Each level to ownFrom (6) adds
// powerPerLevel (6%), and none past it (own); skills unlock along the way (seven bar slots, an eighth at 22 and a ninth at 30; the last skill at 38);
// a talent tier at each of LOADOUT.tiers (10, 16, 22, 28, 34, 40), the capstone at 45.
// bar: [level, slots] steps; equipSlots: the most you'll ever have. keys: the key each slot is on, in order.
// kit: from level 5 (specFrom) one of a class's two first-row talents (ARCHETYPES[cls].spec) is part of its base kit, specRanks
// free ranks: the level-5 specialty pick is gone. The Infiltrator's is Recon: two ranks of Heap Spray took a blue Payload from
// 34% to 21% of its Integrity a fight at level 10 (docs/progression.md), far past the few percent the others add.
export const LOADOUT = { equipSlots: 9, bar: [[1, 7], [22, 8], [30, 9]], keys: ['2', '3', '4', '5', '6', '7', '8', '9', '0'], get maxLevel() { return levelCap(50); }, // the demo stops at its level (demo.mjs)
  talentFrom: 10, tiers: [10, 16, 22, 28, 34, 40], capstoneAt: [45, 50], trialUntil: 5, specFrom: 5, specRanks: 2, kit: { breaker: 'overclocked', bastion: 'patch-notes', infiltrator: 'recon', operator: 'thread-pool' } }; // trialUntil: until a class reaches it, switching carries your level over
// What unlocks at each hacker level (same shape for every class; `order` fills the skill steps).
export const UNLOCKS = [
  { level: 1, what: 'spike' }, { level: 1, what: 0 }, { level: 3, what: 1 }, { level: 5, what: 2 },
  // Your 4th skill comes before Backtrace: armor needs an answer early.
  { level: 7, what: 3 }, { level: 10, what: 'edge' }, // the edge comes with your subclass; its skills at SUBCLASS.unlocks
  { level: 10, what: 'sigint' }, // everyone's interrupt, for casts: a crew boss's (raid.mjs), a solo tell's (tells.mjs)
];
// XP: a kill is worth 20 + 10 per enemy level. The climb is long: about 100 hours of real play to 50 at
// LOOT.killsPerHour (150 kills an hour), front-loaded (an hour to 5, 4 to 10, 15 to 20, 35 to 30, 65 to 40): a sandbox,
// not a storyline. CLIMB.kills is what level L to L+1 takes, in kills of your own level (straight between its points):
// 22 at level 1, 324 at 14, 523 at 20, 818 at 30, 1,000 at 40, 1,137 at 49: about 31,000 to 50 on
// paper. The pacing bot earns about 2 kills of XP a fight (rooms pay 1.25, elites, Mapped servers,
// contracts), so it fights about 15,000 times on the way (pacing.mjs). The points were cut 10-23% when a Mapped or held
// server's rooms began to respawn in minutes (docs/progression.md 7): the bot farms them, which pays less a fight than
// exploring did, and the climb ran 11-33% long. CLIMB.minutes is the real play a level should
// take (4.5 at level 1, 67.5 at 14, 95 at 20, 160 at 30, 200 at 40, 220 at 49): its sum is the pacing table (pacing.mjs
// PACE_TARGET, a player who works contracts).
// Before save v42 a level took 5 + 1.2 × L kills (V41_KILLS): about 1,700 to 50, 7 hours of real play.
export const CLIMB = {
  // 1–14 (the demo, docs/demo-plan.md Phase 8): a straight line, each level a little longer than the last (12–15% in the
  // middle): on the pacing table (a contract worker, 1.5× a farmer's XP) 3 minutes at level 1, 45 at 14, about 5 hours
  // to 14, as before; kills at 4.8 a farmer's minute.
  kills: [[1, 22], [14, 324], [15, 366], [20, 523], [25, 673], [30, 818], [35, 909], [40, 1000], [45, 1068], [49, 1137]],
  minutes: [[1, 4.5], [14, 67.5], [19, 84], [20, 95], [29, 145], [30, 160], [39, 200], [49, 220]],
};
export const along = (pts, L) => {
  if (L <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (L <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + ((y - x) * (L - a)) / (b - a); }
  return pts.at(-1)[1];
};
export const killXp = (level) => 20 + 10 * Math.max(1, level);
export const killsToNext = (level) => along(CLIMB.kills, Math.max(1, level));
export const xpToNext = (level) => Math.round(killXp(level) * killsToNext(level));
export const V41_KILLS = (level) => 5 + 1.2 * Math.max(1, level);
export const v41XpToNext = (level) => Math.round(killXp(level) * V41_KILLS(level)); // the curve before save v42 (its migration)
// One-off deeds (a Mapped server, a takeover, a Root level) grow with the climb, so exploring still pays
// its part: their kill shares (ROOMS.xp, XP, ...) are the old curve's times
// DEED.share of how much longer the level is than before v42 (climbStretch): about 6.5 at level 4, 4.3 at 9, 7.1 at 19,
// 7.9 at 29, 7.1 at 49. A full share kept deeds' part of a level, but the long climb finishes every floor where the old
// one outgrew half of it, so deeds came to 80% of the XP; at 0.4 they are about a quarter (pacing.mjs). Kills are not
// scaled, nor are puzzle boards, decodes and log sweeps (a kill each); contracts pay their kind's baseline and size on
// a level curve (mail.mjs contractXp).
export const climbStretch = (level) => killsToNext(level) / V41_KILLS(level); // how much longer a level is than before v42
export const DEED = { share: 0.4 };
export const deedScale = (level) => Math.max(1, DEED.share * climbStretch(level));
// WoW-style: enemies above you give a little more, ones below give less, 10 levels below nothing.
export const xpScale = (gap) => (gap >= 0 ? 1 + 0.05 * Math.min(gap, 5) : Math.max(0, 1 + 0.1 * gap));
// Other XP, as shares of a kill at that level.
export const XP = { home: 1, guard: 0.8, vault: 1.5, newLocation: 0.7 };
// The real play level L to L+1 should take, in minutes (CLIMB.minutes, straight between its points).
export const levelMinutes = (level) => along(CLIMB.minutes, Math.max(1, level));
// Rested (World of Warcraft's rule): only logged-off time counts. Time safely away (no crash) banks 5% of a level
// every 8 hours, of the level you're on when it banks, up to 1.5 levels (10 days away from empty). Kills spend it: each pays double until it runs out
// (combat.mjs payKill). A night away is about 5% of a level, a weekend about 30%.
export const RESTED = { share: 0.05, everyMs: 8 * 3600000, cap: 1.5 };
export const restedGain = (level, ms) => (xpToNext(level) * RESTED.share * ms) / RESTED.everyMs;
export const restedCap = (level) => Math.round(RESTED.cap * xpToNext(level));
// The talent tree, top to bottom: six tiers (each subclass's `tiers`, one pick of three a tier), each opening at its
// LOADOUT.tiers level, then the capstone row (each subclass's `capstones`, two of them), with its own points, one at each
// LOADOUT.capstoneAt level (45 and 50): the first picks one, the second gives it its second rank.
export const TREE = [...LOADOUT.tiers.map((level, tier) => ({ kind: 'tier', tier, level })), { kind: 'capstone', level: LOADOUT.capstoneAt[0] }];
const f = (id, name, rule, per) => ({ id, name, rule, per, max: 3 });
// Key 1, the plain hit every class has: a plain 25 with no cooldown, the filler under every rotation. Each class
// calls it by its own name and types its own word for it (`spike` works for every class too). Its id stays
// `spike` everywhere in the code and the save.
export const SPIKE = {
  breaker: { word: 'bash', name: 'Bash', rule: 'Deals 25 damage to the target. With no target named, hits the last part you attacked.' },
  bastion: { word: 'ban', name: 'Ban', rule: 'Deals 25 damage to the target. With no target named, hits the last part you attacked.' },
  infiltrator: { word: 'poke', name: 'Poke', rule: 'Deals 25 damage to the target. With no target named, hits the last part you attacked.' },
  operator: { word: 'ping', name: 'Ping', rule: 'Deals 25 damage to the target. With no target named, hits the last part you attacked.' },
};
export const spikeOf = (arch) => SPIKE[arch] || { word: 'spike', name: 'Spike', rule: 'Deals 25 damage to the target. With no target, Spike hits the last part you hit.' };
// The cantrips as a class sees them: key 1 under its own name.
export const cantripsOf = (arch) => CANTRIPS.map((c) => (c.id === 'spike' ? { ...c, name: spikeOf(arch).name, word: spikeOf(arch).word, rule: spikeOf(arch).rule } : c));
export const CANTRIPS = [
  { key: '1', id: 'spike', name: 'Spike', rule: 'Deals 25 damage to the target. With no target, Spike hits the last part you hit.' },
  { key: '-', id: 'sigint', name: 'SIGINT', rule: 'Interrupts a cast compiling on a part or a crew boss. Calls off a part\'s charge on the cycle it lands. If both are in their windows, it interrupts the cast. Some casts can\'t be interrupted. An interrupted crew boss casts its next one sooner. 8-cycle cooldown.' },
];
// Edge: each class's signature passive, from level 10 (the root of its talent tree).
export const EDGE = {
  // sub: since subclasses, the old edge belongs to one of them (edge(s, cls) in combat.mjs checks it).
  breaker: { name: 'Overkill', rule: 'When your hit breaks a part, the leftover damage spills onto the next part, up to 20.', cap: 20, sub: 'demolitionist' },
  bastion: { name: 'Grudge', rule: 'Your hits deal 20% more damage to the part that last hit you.', bonus: 0.2, sub: 'warden' },
  infiltrator: { name: 'Weak Spot', rule: 'Your first hit that damages each part is a critical strike. A hit that pierces armor to get there does not count.', sub: 'phantom' },
  operator: { name: 'Last Gasp', rule: 'Each of your helpers strikes once more as it expires.', sub: 'herder' },
};
// Sync Window bonuses: each class syncs its own way.
export const SYNC = {
  // tag: the word that floats up with SYNCED when the bonus lands; plain: the class pick's line.
  breaker: { amount: 1, rule: 'Breaks 1 more ◆ on the part you hit.', tag: '+1 ◆', plain: 'Breaks 1 more ◆' },
  bastion: { amount: 8, rule: 'Shields you for 8.', tag: '+8 shield', plain: 'Shields you for 8' },
  infiltrator: { amount: 1, rule: 'Extends your burns on the part you hit by 1 cycle.', tag: 'burns +1', plain: 'Burns last 1 cycle longer' },
  operator: { amount: 1, rule: 'Makes each of your helpers strike once more.', tag: 'helpers again', plain: 'Helpers strike once more' },
};
// Shared statuses: each class makes one; anyone's hits cash it in.
export const STATUSES = {
  exposed: { name: 'Exposed', by: 'Breaker', rule: 'Hits on it from anyone have a 25% higher chance to critically strike.' },
  tagged: { name: 'Tagged', by: 'Infiltrator', rule: 'Burns on it from anyone deal 50% more damage. Its attack timer shows even through a veil.' },
  throttled: { name: 'Throttled', by: 'Bastion', rule: 'Its attacks deal half damage.' },
  hooked: { name: 'Hooked', by: 'Operator', rule: 'Every hit on it from anyone, including helpers and burns, deals 6 additional damage.' },
};
const t = (id, name, rule) => ({ id, name, rule });
const sentence = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const card = (id) => ({ id, name: ABILITIES[id]?.name || id, rule: sentence(ABILITIES[id]?.help.replace(/^[^—]*— /, '') || ''), verb: ABILITIES[id]?.verb || 'util' });
const RUN_SKILLS = {
  spoof: { id: 'spoof', name: 'Spoof', rule: 'The next guarded folder you enter does not start a fight, so you can read and pull one file there. Usable once per run.', verb: 'run' },
  tap: { id: 'tap', name: 'Tap', rule: 'Prints the server\'s whole folder tree, its guards, and which file holds the key. Usable once per run.', verb: 'run' },
};
const skillsOf = (ids) => ids.map((id) => RUN_SKILLS[id] || card(id));
// A subclass's line: its eleven bar skills at SUBCLASS.unlocks, and its run skills (`run`) at their own levels,
// in unlock order.
export const SUBCLASS = { from: 10, unlocks: [10, 12, 14, 16, 18, 20, 22, 26, 30, 34, 38] };
// Lines and unlock levels are fixed once the classes load, and a fight asks for them on every command:
// both are worked out once (the pacing bot's long climbs spent a third of their time here).
const LINES = new WeakMap();
function lineOf(x) {
  if (LINES.has(x)) return LINES.get(x);
  const out = x.skills.map((id, i) => ({ id, level: SUBCLASS.unlocks[i] ?? Infinity }));
  for (const [id, level] of Object.entries(x.run || {})) out.push({ id, level });
  out.sort((a, b) => a.level - b.level);
  LINES.set(x, out);
  return out;
}
const lineIds = (x) => lineOf(x).map((y) => y.id);
export { lineOf };
// A class's subclasses, from its module: skill cards for their lines, plus their trees and edge.
const subsOf = (cls) => Object.fromEntries(Object.entries(CLASS_DATA[cls].subs).map(([id, x]) => [id, { ...x, id, cls, cards: skillsOf(lineIds(x)) }]));
export const ARCHETYPES = {
  breaker: {
    name: 'Breaker', role: ['DPS', 'Burst'], idea: 'Break it before it breaks you.', does: 'Kills fastest. Its burst damage breaks armor and opens damage windows for the crew.', solo: 'Fastest kills.', crew: 'Opens damage windows for everyone.',
    status: 'exposed',
    passive: { name: 'Momentum', rule: 'Each part you break increases your damage by 10% for 2 cycles, stacking up to 3 times. Another break refreshes the duration.' },
    core: ['overload', 'flood', 'exploit', 'crack'], // levels 1–7; the rest of a kit is its subclass's (subs)
    spec: [f('overclocked', 'Overclocked Core', 'Increases all damage you deal by 3% per rank.', 0.03), f('chain-exploit', 'Chain Exploit', 'Increases the damage each Momentum stack gives by 2% per rank.', 0.02)], // the level-5 specialty: one of these, two free ranks
    subs: subsOf('breaker'),
    skills: [], // every skill the class can have, core and both subclasses (filled in below)
  },
  bastion: {
    name: 'Bastion', role: ['Tank', 'Healer'], idea: 'Nothing lands unless you allow it.', does: 'Survives the most. It tanks and heals for the crew.', solo: 'Survives anything.', crew: 'The tank and healer.',
    status: 'throttled',
    passive: { name: 'Hardened', rule: 'The first hit that damages you in each fight deals 25% less damage.' },
    core: ['rate-limit', 'firewall', 'purge', 'retaliate'], // levels 1–7; the rest of a kit is its subclass's (subs)
    spec: [f('patch-notes', 'Patch Notes', 'Increases the healing of Patch by 3 per rank.', 3), f('stateful-firewall', 'Stateful Firewall', 'Increases the damage Firewall absorbs by 5 per rank.', 5)], // the level-5 specialty: one of these, two free ranks
    subs: subsOf('bastion'),
    skills: [], // every skill the class can have, core and both subclasses (filled in below)
  },
  infiltrator: {
    name: 'Infiltrator', role: ['DPS', 'Damage over time', 'Stealth runs'], idea: 'Know where to hit, and slip through runs.', does: 'Deals precise damage and damage over time. It gets the crew past guards on runs.', solo: 'Precision damage and the easiest runs.', crew: 'Tags targets and gets the crew past guards.',
    status: 'tagged',
    passive: { name: 'Ghost', rule: 'Slips you past the hunter once a visit, without a fight. Your first command of every fight is a Surprise: +10% damage, and Inject, Tag and Keepalive are stronger.' },
    core: ['inject', 'backdoor', 'keepalive', 'tag'], // levels 1–7; the rest of a kit is its subclass's (subs)
    spec: [f('heap-spray', 'Heap Spray', 'Increases the damage of each Inject tick by 3 per rank.', 3), f('recon', 'Recon', 'Increases the damage of Opening by 5 per rank.', 5)], // the level-5 specialty: one of these, two free ranks
    subs: subsOf('infiltrator'),
    skills: [], // every skill the class can have, core and both subclasses (filled in below)
  },
  operator: {
    name: 'Operator', role: ['Support', 'Summoner'], idea: 'Write the script, let it run.', does: 'Deals steady damage through helpers. It makes the crew’s hits count for more.', solo: 'Steady damage without constant input.', crew: 'Makes everyone’s hits count for more.',
    status: 'hooked',
    passive: { name: 'Extra thread', rule: 'Grants 1 extra daemon slot.' },
    core: ['deploy', 'hook', 'spawn', 'botnet'], // levels 1–7; the rest of a kit is its subclass's (subs)
    spec: [f('thread-pool', 'Thread Pool', 'Increases the damage of Deploy helpers by 1 per rank.', 1), f('kernel-hook', 'Kernel Hook', 'Increases the damage Hooked adds to each hit by 1 per rank.', 1)], // the level-5 specialty: one of these, two free ranks
    subs: subsOf('operator'),
    skills: [], // every skill the class can have, core and both subclasses (filled in below)
  },
};
// Skills in unlock order for a class.
// Subclasses: picked at SUBCLASS.from (when the edge used to come); each has its own skill line of eleven,
// unlocking at SUBCLASS.unlocks in the order its module writes them, its own edge and talent tree. Run skills
// (the Phantom's Spoof and Tap) take no slot and come at levels of their own (the subclass's `run`).
// Every subclass by id (ids are unique across classes): { id, cls, name, edge, skills, cards, fillers, talents }.
export const SUBS = Object.fromEntries(Object.values(ARCHETYPES).flatMap((a) => Object.values(a.subs).map((x) => [x.id, x])));
// The class that never picked one plays its old-edge subclass (EDGE[cls].sub) until it does.
export const defaultSub = (arch) => EDGE[arch]?.sub || Object.keys(ARCHETYPES[arch].subs)[0];
for (const a of Object.values(ARCHETYPES)) {
  const seen = new Set();
  a.skills = skillsOf([...a.core, ...Object.values(a.subs).flatMap((x) => lineIds(x))].filter((id) => !seen.has(id) && seen.add(id)));
}
// A kit's skills in unlock order: the class's core, then its subclass's line (none before you pick), run skills
// in among them at their own levels.
export const skillOrder = (arch, sub = null) => [...ARCHETYPES[arch].core, ...(sub && ARCHETYPES[arch].subs[sub] ? lineIds(ARCHETYPES[arch].subs[sub]) : [])];
// Bar slots at a level (LOADOUT.bar), and the run skills (Spoof, Tap), which never take a slot: they're
// typed on runs.
export const barSlots = (level) => LOADOUT.bar.reduce((n, [l, k]) => (level >= l ? k : n), LOADOUT.bar[0][1]);
export const isRunSkill = (id) => !!RUN_SKILLS[id];
export const startingSkills = (arch) => skillOrder(arch).filter((id) => !isRunSkill(id)).slice(0, barSlots(1));
// Level at which a class learns a skill or cantrip. A subclass skill: at its place in that subclass's
// line (with no subclass named, the first of the class's lines that has it).
const UNLOCK_AT = new Map();
export function unlockLevel(arch, id, sub = null) {
  let byArch = UNLOCK_AT.get(arch);
  if (!byArch) UNLOCK_AT.set(arch, (byArch = new Map()));
  let bySub = byArch.get(sub);
  if (!bySub) byArch.set(sub, (bySub = new Map()));
  let at = bySub.get(id);
  if (at === undefined) bySub.set(id, (at = unlockAt(arch, id, sub)));
  return at;
}
function unlockAt(arch, id, sub) {
  const i = ARCHETYPES[arch].core.indexOf(id);
  const u = UNLOCKS.find((x) => (i >= 0 ? x.what === i : x.what === id)); // the core, the cantrips, the edge
  if (u) return u.level;
  const subs = sub ? [ARCHETYPES[arch].subs[sub]].filter(Boolean) : Object.values(ARCHETYPES[arch].subs);
  for (const x of subs) { const at = lineOf(x).find((y) => y.id === id); if (at) return at.level; }
  return Infinity;
}
// The shipped presets of a subclass (its data's `presets`): `rotation` first. Each is a priority list: the bar it
// gives at a level is the first keys of it you know, in its order, and then whatever else you know in unlock order
// if slots are left over (presetBar).
export const shippedPresets = (sub) => SUBS[sub]?.presets || {};
export function presetBar(arch, sub, level, list, known = null) {
  const slots = barSlots(level);
  const has = known ? (id) => known.includes(id) : (id) => unlockLevel(arch, id, sub) <= level;
  const fight = (id) => !isRunSkill(id) && has(id) && skillOrder(arch, sub).includes(id);
  const out = [];
  for (const id of list) if (out.length < slots && fight(id) && !out.includes(id)) out.push(id);
  for (const id of skillOrder(arch, sub)) if (out.length < slots && fight(id) && !out.includes(id)) out.push(id);
  return out;
}

// Class meters on (?buffer, app.js; meters.test.mjs): the meters, and their spenders' words and rules.
export function metersOn() {
  METER.on = true;
  for (const sub of Object.values(SUBS)) for (const row of sub.tiers || []) for (const x of row) if (METER_TALENTS[x.id]) x.rule = METER_TALENTS[x.id];
  for (const m of [...Object.values(METERS), ...Object.values(SUB_METERS)]) for (const [id, o] of Object.entries(m.text)) for (const [k, v] of Object.entries(o)) { if (v === null || v === 0) delete ABILITIES[id][k]; else ABILITIES[id][k] = v; }
  for (const m of Object.values(SUB_METERS)) for (const id of Object.keys(m.spend)) ABILITIES[id].help += ' ' + m.feed; // the subclass's own fill, on its spender's key
}
