// What fights in a server's rooms (docs/servers.md 4, phase R0): attack sets for the three families, three new bodies
// (the Trojan, the Cryptominer and the Wiper), and the rules every room fight shares (an elite's enrage, a Lab's
// overheat, a Mailhub's spam). It installs the room hooks in combat.mjs (hooks.roomHit, roomBroke, roomCycle,
// roomLanded, roomIntents), which act on a fight flagged e.rooms (floorplan.mjs), or on a Cryptominer or a Wiper
// anywhere (combat.mjs bodyRules).
//
// Attack sets (4.1): every virus rolls one when it spawns: when each part fires first, how often, and which leads.
// Sets are named, so they're learnable. A set keeps its family's pressure (the damage over the first 20 cycles, by
// pressureOf, stays within 5% of the Standard set's: SET_SCALE evens it out), and each part's first attack moves by up
// to a cycle either way on top (seeded jitter, never onto cycle 1). Authors weight the sets they favour.
//
// The Trojan is kept out of FAMILIES (data.mjs ROOM_FAMILIES), so only a room rolls it. The Cryptominer and the Wiper
// are FAMILIES since the parts plan's P3 (data.mjs, rules: true): their rules here run in every fight they're in.
//   Trojan       Don't hit the box. The Courier drops a hit and delivers Packages (one is on the board when the fight
//                opens); while the Loader lives, any damage to a Package unpacks it into two Droppers, and an unopened
//                one unpacks on its own 5 cycles after delivery. The Loader redeploys a broken Courier 4 cycles later at
//                half its Integrity, as often as it breaks: the Loader is the real target. Once the Loader is broken, the
//                Courier stays down and a Package is an inert box: break it for a Payload Box.
//   Cryptominer  Let it cook, or vent it. The Rig's Hash ramps every time it lands, and it heats up every cycle (faster
//                once a Cooler in the fight is broken, and every Hash lands 50% harder then). At 100 heat it overheats: it stops
//                hashing and burns itself until it breaks. Its ticks vent (ramp and heat back to nothing). Break the
//                Rig first and the Cooler falls back on it (combat.mjs fallback): it takes over the Hash, climb and heat as
//                they were, and runs it uncooled (25 a cycle). Whichever part is left hashing cooks.
//   Wiper        Fire your big key before the Wipe. The Degausser's Wipe hits and takes a key off your bar: your strongest
//                ready skill (Targeted) or the one you used last (Rolling). Key 1 and SIGINT are never wiped.
//   Botnet       Farm it or end it. The C&C's Volley fires every Zombie at once (data.mjs SWARM), so it shrinks as they
//                break. Break the C&C and everything left scatters: the fight ends, paying BODY.botnet.end of a kill.
//                Clear the Zombies first and the kill pays BODY.botnet.farm, until the C&C raises one back (BODY.botnet.raise).
//   Adware       Pop the right Ad, or the Spawner. While it lives the Ad Spawner puts an Ad on the board every few cycles,
//                its kinds in turn (BODY.ad.kinds; one of each alive at most; a Sponsor there when the fight opens). An Ad
//                never attacks. A Sponsor makes every other part hit harder, a Banner halves the damage they take, a Splash
//                makes every hit on you land at one flat number. A broken Ad pays a few credits, the first 4 a fight only.
//   Scareware    Answer the real ones. Some of the Alert's False Alarms are bluffs (data.mjs TELL.bluff; tells.mjs): a bluff
//                lands as a plain hit, and a cut or a SIGINT spent on it is wasted. On the board a real charge pulses
//                with the beat lamp by the cycle, and a bluff flickers off it (view.mjs). Floor 2, from level 8.
//   Logic Bomb   Count your hits. The Payload's fuse burns down with hits on it: your commands' (Contact) or every hit,
//                burns and helpers too, winding back up 1 a cycle (Timed). Its ticks take 2 more. At 0 it detonates
//                (BODY.fuse.blast of your max Integrity) and is gone with its loot; the fight goes on against the rest.
import { hooks, emit, alive, part, attackAmount, livingParts, attackers, defender, hit, usable, readyIn, strikeWith, virusIntegrity, takeDamage } from './combat.mjs';
import { ROOM_FAMILIES, FAMILIES, ABILITIES, CONFIG } from './data.mjs';

// ---------- the bodies (level 6 scale, like FAMILIES) ----------
Object.assign(ROOM_FAMILIES, {
  trojan: {
    name: 'Trojan', stem: 'TROJAN', threatens: 'Integrity', art: 'worm', opens: 4, code: 'worm',
    summary: "The Courier delivers Packages, and one is already on the board. While the Loader stands, any damage to a Package unpacks it into two Droppers. An unopened Package unpacks on its own 5 cycles after delivery. While the Loader stands, a broken Courier redeploys 4 cycles later at half its Integrity. When the Loader breaks, the Courier stays down and stops delivering, and every Package breaks open for credits.",
    answer: 'Break the Loader, and leave the Packages alone.',
    parts: [
      { id: 'courier', name: 'Courier', integrity: 34, armor: 1, loot: 'Courier Packet', special: true, attack: { name: 'Drop', effect: 'damage', amount: 10, interval: 5, first: 3 }, deliver: { interval: 3, first: 2 } },
      { id: 'loader', name: 'Loader', integrity: 30, armor: 2, loot: 'Loader Stub' },
    ],
  },
  // Adware (docs/activities.md, Virus roster): floors 1 and 2 (floors), from level 3. Kept out of the parts roll like the
  // Trojan: only a room rolls it.
  adware: {
    name: 'Adware', stem: 'POPUPZ', threatens: 'Integrity', art: 'worm', opens: 3, floors: [1, 2], code: 'worm',
    summary: 'While it lives, the Ad Spawner puts an Ad on the board every 3 cycles: a Sponsor, a Banner, a Splash, in turn, one of each at most. A Sponsor makes the other parts hit harder. A Banner halves the damage they take. A Splash makes every hit on you land at one flat number. A broken Ad pays a few credits, the first 4 a fight only.',
    answer: 'Pop the Ad that hurts you most, or break the Spawner.',
    parts: [
      { id: 'popup', name: 'Popup', integrity: 38, armor: 1, loot: 'Popup Frame', special: true, attack: { name: 'Pop', effect: 'damage', amount: 10, interval: 3, first: 3 } },
      { id: 'spawner', name: 'Ad Spawner', integrity: 30, armor: 1, loot: 'Ad Tag', deliver: { interval: 3, first: 3 } },
    ],
  },
  // Scareware (docs/activities.md, Virus roster): floor 2, from level 8, where tells are open. Only a room rolls it.
  scareware: {
    name: 'Scareware', stem: 'FAKEAV', threatens: 'Integrity', art: 'ghostroot', opens: 8, floors: [2], code: 'kernel',
    summary: 'The Alert\'s False Alarm is a charge, and some are bluffs. A bluff lands as a plain hit, and a cut or a SIGINT spent on one is wasted. A real charge pulses with the beat lamp; a bluff flickers off it.',
    answer: 'Cut the charges on the beat. Let the bluffs land.',
    parts: [
      { id: 'alert', name: 'Alert', integrity: 38, armor: 1, loot: 'Alert Banner', special: true, attack: { name: 'Warning', effect: 'damage', amount: 11, interval: 4, first: 3 } },
      { id: 'scan', name: 'Fake Scan', integrity: 32, armor: 1, loot: 'Scan Report', attack: { name: 'Scan', effect: 'damage', amount: 8, interval: 3, first: 2 } },
    ],
  },
  // The Exfil (floorplan.mjs, EXFIL-####): a process smuggling a stolen archive off a rogue server. A runner, not a
  // fighter: it flees room to room, and once caught its upload completes after 6 cycles. Its Uplink carries the
  // upload, its Archive what it stole. Never rolled anywhere (runner: the Codex's own row).
  exfil: {
    name: 'Exfil', stem: 'EXFIL', threatens: 'Integrity', art: 'worm', opens: 1, code: 'worm', runner: true,
    summary: 'A process uploading a stolen archive off the server. It runs from you, and its Uplink carries the upload.',
    answer: 'Corner it, then break its Uplink before the upload finishes.',
    parts: [
      { id: 'uplink', name: 'Uplink', integrity: 16, armor: 0, loot: 'Uplink Socket', attack: { name: 'Backchannel', effect: 'damage', amount: 4, interval: 2, first: 2 } },
      { id: 'archive', name: 'Archive', integrity: 20, armor: 1, loot: 'Archive Index', special: true, attack: { name: 'Checksum', effect: 'damage', amount: 5, interval: 3, first: 3 } },
    ],
  },
});
export const BODY = {
  package: { integrity: 16, opens: 5, cap: 3, opening: 1 }, // a Trojan's Package: unpacks 5 cycles after delivery, at most 3 on the board, 1 there when the fight opens
  redeploy: { in: 4, at: 0.5 }, // the Loader redeploys a broken Courier 4 cycles later at half its max Integrity, bare (its ◆ patch back on the usual clock), while it stands
  dropper: { integrity: 14, amount: 2, interval: 2 }, // two from each unpacked Package (2: was 5 before a fight opened on a Package, which kept the Trojan's pressure in line)
  payload: { credits: [12, 24] }, // a Payload Box from an inert Package
  heat: { cooled: 10, hot: 25, at: 100, burn: 0.12, hard: 1.5, blow: 1 }, // the Rig's heat a cycle (Cooler alive, broken), overheat, its burnout, Hash once the Cooler is gone, its Blowout when it burns out (a share of its Hash)
  loader: 2, // a Loader's tick delays the Courier's next delivery this many cycles
  twin: 1, // a Twin Rig left alone climbs this many steps on top of the climb it takes from the broken one
  botnet: { end: 0.6, farm: 1.5, raise: 4 }, // a Botnet's kill: the C&C broken with a Zombie standing, or every Zombie first; with none standing it raises one every 4 cycles
  fuse: { blast: 0.35, tick: 2 },
  ad: { integrity: 12, kinds: ['sponsor', 'banner', 'splash'], boost: 0.3, shield: 0.5, flat: 1.5, opening: 1, credits: 4, pays: 4 }, // Adware: an Ad's size; its kinds in the Spawner's turn (one of each alive at most); a Sponsor's lift (a share of each attack), a Banner's cut to what the other parts take, a Splash's flat hit (a share of the Popup's Pop); 1 at the start; ¤ 4 for each of the first 4 broken
};
// Which families a server's author writes (4.5), and from what level each opens (a P3 family's, data.mjs FAMILIES).
export const OPENS = { ransomware: 1, worm: 1, ghostroot: 1, trojan: 4, adware: ROOM_FAMILIES.adware.opens, scareware: ROOM_FAMILIES.scareware.opens, cryptominer: FAMILIES.cryptominer.opens.level, wiper: FAMILIES.wiper.opens.level, botnet: FAMILIES.botnet.opens.level, logicbomb: FAMILIES.logicbomb.opens.level };
// Open on a server at this level and floor: from its level, and only on its floors (a body's floors: Adware 1–2).
export const openOn = (f, level, floor) => OPENS[f] <= level && (!ROOM_FAMILIES[f]?.floors || ROOM_FAMILIES[f].floors.includes(floor || 1));
export const AUTHOR_FAMILIES = {
  tollgate: ['ransomware', 'adware', 'cryptominer', 'wiper', 'logicbomb'],
  swarmline: ['worm', 'trojan', 'botnet'],
  palemask: ['ghostroot', 'scareware'],
  nullchoir: ['ghostroot'],
  glassjaw: ['ransomware', 'worm', 'ghostroot', 'cryptominer', 'wiper'],
  lantern: ['worm', 'trojan'],
};
// Each family's icon (glyphs.mjs): the codex's row and a fight room's chip on the rooms map.
export const FAMILY_ICON = { ransomware: 'lock', worm: 'worm', ghostroot: 'stealth', trojan: 'crate', adware: 'credits', scareware: 'canary', cryptominer: 'fan', wiper: 'scrubber', botnet: 'spider', logicbomb: 'clock' };
export const familyName = (id) => FAMILIES[id]?.name || ROOM_FAMILIES[id]?.name || id;

// ---------- attack sets (4.1) ----------
// parts: per part id, its attack's first cycle and interval (and an amount multiplier, mult; a scramble's cycles,
// amount; a replicate's spawns), deliver (the Courier's), ramp (the Rig's), heat (the Rig's heat rate), wipe (the
// Degausser's: what it takes, for how long). lead: the part that leads. by: the authors that favour it. fuse: a Logic
// Bomb's Payload: its length, what it counts (cmd: your commands' hits, ◆ included; all: every hit), its wind back a cycle.
export const ATTACK_SETS = {
  ransomware: {
    standard: { name: 'Standard', lead: 'pulse', by: [], parts: { pulse: { interval: 4, first: 3 }, encryptor: { interval: 5, first: 4 } } },
    lockout: { name: 'Lockout', lead: 'encryptor', by: ['tollgate'], parts: { pulse: { interval: 5, first: 5 }, encryptor: { interval: 4, first: 2 } } },
    hammer: { name: 'Hammer', lead: 'pulse', by: ['tollgate', 'glassjaw'], parts: { pulse: { interval: 6, first: 4, mult: 1.5 }, encryptor: { interval: 5, first: 3 } } },
    lockstep: { name: 'Lockstep', lead: 'both', by: ['nullchoir'], parts: { pulse: { interval: 4, first: 3 }, encryptor: { interval: 4, first: 5 } } },
  },
  worm: {
    standard: { name: 'Standard', lead: 'replicator', by: [], parts: { pulse: { interval: 4, first: 4 }, replicator: { interval: 4, first: 3 } } },
    bloom: { name: 'Bloom', lead: 'replicator', by: ['swarmline'], parts: { pulse: { interval: 5, first: 5 }, replicator: { interval: 3, first: 2 } } },
    wave: { name: 'Wave', lead: 'pulse', by: ['swarmline', 'lantern'], parts: { pulse: { interval: 4, first: 3 }, replicator: { interval: 6, first: 4, spawns: 2 } } },
  },
  ghostroot: {
    standard: { name: 'Standard', lead: 'scrambler', by: [], parts: { pulse: { interval: 4, first: 3 }, scrambler: { interval: 4, first: 2 } } },
    ambush: { name: 'Ambush', lead: 'pulse', by: ['palemask'], parts: { pulse: { interval: 3, first: 2, mult: 0.75 }, scrambler: { interval: 6, first: 5, amount: 3 } } },
    flicker: { name: 'Flicker', lead: 'both', by: ['nullchoir', 'palemask'], parts: { pulse: { interval: 4, first: 4 }, scrambler: { interval: 4, first: 2 } } },
  },
  trojan: {
    express: { name: 'Express', lead: 'courier', by: ['swarmline'], parts: { courier: { interval: 5, first: 3, deliver: { interval: 3, first: 2 } } } },
    freight: { name: 'Freight', lead: 'courier', by: ['lantern'], parts: { courier: { interval: 3, first: 3, deliver: { interval: 4, first: 2 } } } },
  },
  adware: {
    standard: { name: 'Standard', lead: 'popup', by: [], parts: { popup: { interval: 3, first: 3 }, spawner: { deliver: { interval: 3, first: 3 } } } },
  },
  scareware: {
    standard: { name: 'Standard', lead: 'alert', by: [], parts: { alert: { interval: 4, first: 3 }, scan: { interval: 3, first: 2 } } },
  },
  cryptominer: {
    cold: { name: 'Cold rig', lead: 'rig', by: ['tollgate'], heat: 0.8, parts: { rig: { interval: 2, first: 2, ramp: 1.5 } } },
    hot: { name: 'Hot rig', lead: 'rig', by: ['glassjaw'], heat: 1.4, parts: { rig: { interval: 2, first: 2, ramp: 0.5 } } },
  },
  wiper: {
    targeted: { name: 'Targeted', lead: 'degausser', by: ['tollgate'], parts: { pulse: { interval: 4, first: 3 }, degausser: { interval: 5, first: 3, amount: 10, wipe: 'strongest', wipeFor: 3 } } },
    rolling: { name: 'Rolling', lead: 'degausser', by: ['glassjaw'], parts: { pulse: { interval: 4, first: 3 }, degausser: { interval: 3, first: 2, amount: 6, wipe: 'last', wipeFor: 2 } } },
  },
  botnet: {
    barrage: { name: 'Barrage', lead: 'cnc', by: ['swarmline'], parts: { cnc: { interval: 4, first: 4 } } },
    drizzle: { name: 'Drizzle', lead: 'cnc', by: [], parts: { cnc: { interval: 2, first: 2, amount: 6 } } },
  },
  logicbomb: {
    contact: { name: 'Contact', lead: 'pulse', by: ['tollgate'], fuse: { at: 8, counts: 'cmd', wind: 0 }, parts: {} },
    timed: { name: 'Timed', lead: 'pulse', by: [], fuse: { at: 6, counts: 'all', wind: 1 }, parts: {} },
  },
};
const STANDARD = { ransomware: 'standard', worm: 'standard', ghostroot: 'standard', trojan: 'express', adware: 'standard', scareware: 'standard', cryptominer: 'cold', wiper: 'targeted', botnet: 'barrage', logicbomb: 'contact' };
export const setsOf = (family) => ATTACK_SETS[family] || null;
const bodyOf = (family) => FAMILIES[family] || ROOM_FAMILIES[family];
// A part's attack under a set (its spec with the set's timing on top).
function underSet(spec, x = {}) {
  const a = { ...spec.attack, interval: x.interval ?? spec.attack.interval, first: x.first ?? spec.attack.first };
  if (x.mult) { a.amount *= x.mult; if (a.hit) a.hit *= x.mult; }
  if (x.amount != null) a.amount = x.amount;
  if (x.ramp != null) a.ramp = x.ramp;
  return a;
}
// Pressure: the damage a set lands in its first 20 cycles if nothing were broken, from its family's core parts. A hit
// is its amount; an Encrypt drains its amount every cycle from its landing to cycle 20; a fragment gnaws its damage for
// 4 cycles (and a Replicate's Splice hit); a Scramble its hit, and a cycle of your own static per cycle scrambled; a
// Package unpacks into two Droppers that spray for 4 cycles; the Rig's Hash climbs by its ramp.
export function pressureOf(family, setId, cycles = 20, amounts = null) {
  const set = ATTACK_SETS[family]?.[setId], body = bodyOf(family);
  if (!set || !body) return 0;
  let n = 0;
  for (const spec of body.parts.filter((p) => p.attack && p.pool !== 'third')) {
    const x = set.parts[spec.id] || {}, a = { ...underSet(spec, x), ...(amounts?.[spec.id] || {}) };
    let k = 0;
    for (let c = a.first; c <= cycles; c += a.interval, k++) {
      if (a.effect === 'damage') n += a.amount + (a.ramp ? k * a.ramp : 0);
      if (a.effect === 'encrypt') n += a.amount * (cycles - c + 1);
      if (a.effect === 'replicate') n += (a.hit || 0) + (x.spawns || 1) * CONFIG.fragmentDamage * 4;
      if (a.effect === 'scramble') n += (a.hit || 0) + a.amount * 3;
    }
    const d = x.deliver || spec.deliver;
    if (d) for (let c = d.first; c <= cycles - BODY.package.opens; c += d.interval) n += 2 * BODY.dropper.amount * 2;
    if (d && family === 'trojan') n += BODY.package.opening * 2 * BODY.dropper.amount * 2; // the Package on the board when it opens
  }
  return n;
}
// The scale each set's damage takes so its pressure matches its family's Standard (4.1: "same pressure, different timing").
export const SET_SCALE = {};
for (const [fam, sets] of Object.entries(ATTACK_SETS)) {
  const std = pressureOf(fam, STANDARD[fam]);
  SET_SCALE[fam] = Object.fromEntries(Object.keys(sets).map((id) => [id, std / Math.max(1, pressureOf(fam, id))]));
}
// A set for a virus, by its author's taste: Standard (or a body's first) twice as often as a set nobody favours, a
// favoured set three times. r: the room's dice.
export function rollSet(family, author, r) {
  const sets = ATTACK_SETS[family];
  if (!sets) return null;
  const w = Object.entries(sets).map(([id, x]) => [id, x.by.includes(author) ? 3 : id === STANDARD[family] ? 2 : 1]);
  let roll = r() * w.reduce((a, [, v]) => a + v, 0);
  for (const [id, v] of w) if ((roll -= v) < 0) return id;
  return w[0][0];
}
// Lay a set on a built virus (its parts' amounts already at its level): timing, the scale that keeps its pressure, and
// the seeded jitter on each part's first attack. jitter: the room's dice (null: none, the Standard rhythm as written).
export function applySet(v, setId, jitter = null) {
  const sets = ATTACK_SETS[v.family], set = sets?.[setId];
  if (!set) return v;
  const k = SET_SCALE[v.family][setId] || 1, body = bodyOf(v.family);
  for (const p of v.parts) {
    const spec = body.parts.find((x) => x.id === p.id);
    const x = set.parts[p.id];
    if (!spec || !p.attack || !spec.attack) { // (a basic's carried Surge, parts.mjs PARTS.steadyCarry, keeps its share-out's size)
      if (x?.deliver) p.deliver = { ...x.deliver }; continue; }
    const base = spec.attack, a = p.attack;
    const scale = (x?.mult || 1) * k;
    const levelOf = (field) => (base[field] ? a[field] / base[field] : 1); // what the level and the room's size did to it
    if (x?.amount != null && base.effect === 'scramble') a.amount = x.amount; // a scramble's amount is its cycles
    else if (x?.amount != null) a.amount = Math.max(1, Math.round(x.amount * levelOf('amount') * k));
    else if (['damage', 'encrypt'].includes(a.effect) && scale !== 1) a.amount = Math.max(1, Math.round(a.amount * scale));
    if (a.hit && scale !== 1) a.hit = Math.max(1, Math.round(a.hit * scale));
    if (x?.ramp != null && a.ramp) { a.rampBy = Math.max(1, Math.round((a.rampBy || 1) * (x.ramp / base.ramp))); a.ramp = x.ramp; }
    if (x?.interval) a.interval = x.interval;
    const first = x?.first ?? base.first;
    a.due = first;
    if (x?.wipe) { a.wipe = x.wipe; a.wipeFor = x.wipeFor; }
    if (x?.spawns) a.spawns = x.spawns;
    if (x?.deliver) p.deliver = { ...x.deliver };
  }
  if (jitter) jitterFirst(v, jitter);
  for (const p of v.parts) if (p.deliver) p.deliver.due = p.deliver.first;
  // A Trojan opens with a Package already delivered (so the boxes are never optional), unpacking on the usual clock.
  if (v.family === 'trojan' && !v.parts.some((p) => p.pkg)) for (let k = 0; k < BODY.package.opening; k++) addPackage(v, 0, true);
  // Adware opens with an Ad on the board (so the rule shows from the first cycle), and the Pop it lifts.
  if (v.family === 'adware' && !v.parts.some((p) => p.ad)) { v.adFlat = adFlatOf(v); for (let k = 0; k < BODY.ad.opening; k++) addAd(v, nextAdKind(v)); adLift(v); }
  if (set.heat) v.heatRate = set.heat;
  if (set.fuse) v.fuse = { ...set.fuse };
  v.attackSet = setId;
  return v;
}
// Each part's first attack (and a Courier's first delivery) moved by up to a cycle either way, never onto cycle 1.
export function jitterFirst(v, r) {
  for (const p of v.parts) {
    if (p.attack && p.attack.due < 900) p.attack.due = Math.max(2, p.attack.due + Math.floor(r() * 3) - 1);
    if (p.deliver) { p.deliver.first = Math.max(2, p.deliver.first + Math.floor(r() * 3) - 1); p.deliver.due = p.deliver.first; }
  }
  return v;
}
export const setName = (family, id) => ATTACK_SETS[family]?.[id]?.name || null;

// ---------- the bodies' rules ----------
const scaleOf = (v) => v.addPower || v.hpPower || 1; // adds (Packages, Droppers) keep their size: no fight length (data.mjs CONFIG.length)
const nextId = (v, stem) => { let n = 1; while (v.parts.some((p) => p.id === `${stem}${n}`)) n++; return `${stem}${n}`; };
function fragment(v, id, name, hp, extra = {}) {
  const p = { id, name, kind: 'fragment', integrity: hp, max: hp, armor: 0, maxArmor: 0, patchAt: null, veiled: false, loot: null, special: false, attack: null, exposedUntil: 0, lastDamaged: 0, boosted: false, ...extra };
  v.parts.push(p);
  return p;
}
// A Package on the board, delivered on this cycle (it unpacks BODY.package.opens later, unless it's inert).
function addPackage(v, cycle, loader) {
  const id = nextId(v, 'pkg'), hp = Math.max(1, Math.round(BODY.package.integrity * scaleOf(v) * (v.roomHp || 1)));
  return fragment(v, id, `Package ${id.slice(3)}`, hp, { pkg: { opensAt: cycle + BODY.package.opens, inert: !loader } });
}
// Adware's Ads (BODY.ad): no attack. A Sponsor lifts every other part's attack by BODY.ad.boost of it, a Banner cuts what
// the other parts take (roomTaken), a Splash sets every hit on you to v.adFlat (roomFlat).
export const AD_KINDS = { sponsor: 'Sponsor', banner: 'Banner', splash: 'Splash' };
const adsOf = (v) => v.parts.filter((x) => x.ad && x.integrity > 0);
const adUp = (v, kind) => adsOf(v).some((x) => x.ad === kind);
export const adBoost = (p) => (p?.attack ? Math.max(1, Math.round(p.attack.amount * BODY.ad.boost)) : 0);
// The Splash's number: half again the Popup's Pop as the fight opens.
const adFlatOf = (v) => { const pop = v.parts.find((x) => x.id === 'popup'); return Math.max(1, Math.round((pop?.attack?.amount || 10) * BODY.ad.flat)); };
export const adFlat = (v) => v.adFlat || adFlatOf(v);
// The next kind in the Spawner's turn that isn't on the board (null: one of each is), given the kinds up.
function nextAdKind(v, up = adsOf(v).map((x) => x.ad)) {
  const K = BODY.ad.kinds, from = v.adNext || 0;
  for (let k = 0; k < K.length; k++) { const kind = K[(from + k) % K.length]; if (!up.includes(kind)) return kind; }
  return null;
}
function addAd(v, kind) {
  const id = nextId(v, 'ad'), hp = Math.max(1, Math.round(BODY.ad.integrity * scaleOf(v) * (v.roomHp || 1)));
  v.adNext = (BODY.ad.kinds.indexOf(kind) + 1) % BODY.ad.kinds.length;
  return fragment(v, id, AD_KINDS[kind], hp, { ad: kind });
}
function adLift(v) {
  const n = adsOf(v).filter((x) => x.ad === 'sponsor').length;
  for (const p of v.parts) if (p.attack && !p.ad && p.integrity > 0 && !(p.cipher || p.fanin || p.lien)) p.attack.lift = adBoost(p) * n;
}
// While a Banner lives, every other part takes BODY.ad.shield as much (combat.mjs damageMultiplier).
hooks.roomTaken = (s, p) => (s.encounter.virus.family === 'adware' && !p.ad && adUp(s.encounter.virus, 'banner') ? BODY.ad.shield : 1);
// While a Splash lives, every damage attack on you lands at the Splash's number (combat.mjs: past your cuts and crits).
hooks.roomFlat = (s, p, atk) => { const v = s.encounter.virus; return v.family === 'adware' && atk.effect === 'damage' && adUp(v, 'splash') ? adFlat(v) : null; };
export const adsPaid = (v) => v?.adsPaid || 0;
// The Ad Spawner's beat: the next kind in turn that isn't on the board, unless one of each is.
const AD_DOES = { sponsor: 'The other parts hit harder while it lives.', banner: 'The other parts take half damage while it lives.', splash: (v) => `Every hit on you lands at ${adFlat(v)} while it lives.` };
function spawnAd(s, p) {
  const e = s.encounter, v = e.virus;
  p.deliver.due = e.cycle + p.deliver.interval;
  const kind = nextAdKind(v);
  if (!kind) return emit(s, 'info', `The ${p.name} is capped: one Ad of each kind is alive.`, { source: p.id });
  const ad = addAd(v, kind), does = AD_DOES[kind];
  adLift(v);
  emit(s, 'spawn', `The ${p.name} spawns a ${ad.name}. ${typeof does === 'function' ? does(v) : does}`, { source: p.id, target: ad.id });
}
// A Courier delivers a Package (at most BODY.package.cap on the board).
function deliver(s, p) {
  const e = s.encounter, v = e.virus;
  p.deliver.due = e.cycle + p.deliver.interval;
  const boxes = livingParts(s).filter((x) => x.pkg);
  if (boxes.length >= BODY.package.cap) return emit(s, 'info', `The ${p.name} has no room for another Package. ${BODY.package.cap} are on the board.`, { source: p.id });
  const box = addPackage(v, e.cycle, true), n = box.id.slice(3);
  emit(s, 'spawn', `The ${p.name} delivers Package ${n}. It unpacks in ${BODY.package.opens} cycles, or the moment anything damages it while the Loader lives.`, { source: p.id, target: box.id });
}
// The Loader redeploys a broken Courier: back at half its max Integrity, bare (a ◆ patches back on the usual clock), its
// Drop and its deliveries on their own clocks again (a Mirror's twin reboot, but as often as it breaks, while the
// Loader stands).
const redeployOf = (s) => (s.encounter?.virus?.family === 'trojan' ? s.encounter.virus.parts.find((x) => x.id === 'courier' && !alive(x) && x.redeployAt != null) || null : null);
function redeploy(s, p) {
  const e = s.encounter, d = p.redeploy || {};
  p.redeployAt = null;
  Object.assign(p, { integrity: Math.max(1, Math.round(p.max * BODY.redeploy.at)), armor: 0, patchAt: e.cycle + CONFIG.patchDelay, redeploys: (p.redeploys || 0) + 1 });
  if (p.attack) p.attack.due = e.cycle + 2;
  if (d.deliver) p.deliver = { ...d.deliver, due: e.cycle + 1 + d.deliver.interval };
  emit(s, 'patch', `The Loader REDEPLOYS the ${p.name} at ${p.integrity}/${p.max}. Break the Loader and it stays down.`, { target: p.id, reboot: true, redeploy: true });
}
// A Package unpacks: it leaves the board, and two Droppers take its place.
function unpack(s, box, why) {
  const e = s.encounter, v = e.virus;
  box.integrity = 0; box.unpacked = true; box.attack = null;
  const hp = Math.max(1, Math.round(BODY.dropper.integrity * scaleOf(v) * (v.roomHp || 1))), dmg = Math.max(1, Math.round(BODY.dropper.amount * (v.power || 1) * (v.roomDmg || 1)));
  const ids = [];
  for (let k = 0; k < 2; k++) { const id = nextId(v, 'dropper'); ids.push(id); fragment(v, id, `Dropper ${id.slice(7)}`, hp, { attack: { name: 'Spray', effect: 'damage', amount: dmg, interval: BODY.dropper.interval, due: e.cycle + 1 } }); }
  emit(s, 'spawn', `${box.name} unpacks${why ? ` ${why}` : ''}. Two Droppers spray ${dmg} every ${BODY.dropper.interval} cycles.`, { source: box.id, target: ids[0], unpacked: true });
  return 'gone';
}
// The Rig vents: its ramp and heat back to nothing (and back to hashing if it had overheated).
function vent(s, p) {
  const e = s.encounter, v = e.virus;
  if (p.attack) p.attack.step = 0;
  const was = v.heat || 0;
  v.heat = 0;
  if (v.overheated) { v.overheated = false; if (p.attack) p.attack.due = e.cycle + p.attack.interval; }
  emit(s, 'cut', `VENTED. You take the ${p.name} across a tick: its Hash drops back to ${p.attack ? p.attack.amount : 0}, and its heat from ${was} to 0.`, { target: p.id, vent: true });
}
// What a tick does on a part whose body has its own verb (interrupt.mjs): vent, or delay the next delivery.
// The part hashing: the Rig, or the Cooler once it has failed over.
// (A Cooler carrying the family's Surge, parts.mjs PARTS.steadyCarry, keeps it when the Rig breaks: it never hashes.)
// A Twin Rig (its lever) hashes beside it on the same heat.
const burnOf = (r) => Math.max(1, Math.round(r.max * BODY.heat.burn));
const blowOf = (r) => Math.max(1, Math.round(r.attack.amount * BODY.heat.blow));
// The cycle an overheated Rig burns out on, counted from now (its burns land at each cycle's end). A tick left on it
// vents it first (back to hashing), so it can't burn out before its last tick: Infinity then.
const burnoutIn = (r) => ((r.ticks || []).some((t) => !t.spent) ? Infinity : Math.max(0, Math.ceil(r.integrity / burnOf(r)) - 1));
const hashersOf = (s) => (s.encounter?.virus?.family === 'cryptominer' ? livingParts(s).filter((x) => x.id === 'rig' || x.twinrig || (x.tookOver === 'rig' && x.attack?.ramp)) : []);
const hasherOf = (s) => hashersOf(s)[0] || null;
hooks.tickVerb = (s, p) => (hashersOf(s).includes(p) ? 'vent' : p.bin && p.binHeld ? 'restore' : p.payload ? 'fuse' : s.encounter.virus.family === 'trojan' && p.id === 'loader' ? 'delay' : 'cancel');
hooks.tickDo = (s, p, verb) => {
  if (verb === 'fuse') { if (!p.detonated) burnFuse(s, p, BODY.fuse.tick); return; } // a Payload's tick: never an interrupt
  if (verb === 'vent') return vent(s, p);
  if (verb === 'restore') return restore(s, p);
  if (verb === 'delay') {
    const c = livingParts(s).find((x) => x.deliver), down = redeployOf(s);
    if (!c && down) { down.redeployAt += BODY.loader; return emit(s, 'cut', `DELAYED. You take the ${p.name} across a tick: it redeploys the ${down.name} ${BODY.loader} cycles later.`, { target: p.id, delay: true }); }
    if (!c) return emit(s, 'tick-wasted', `The ${p.name} crosses a tick, but nothing is left to deliver.`, { target: p.id, wasted: true });
    c.deliver.due += BODY.loader;
    emit(s, 'cut', `DELAYED. You take the ${p.name} across a tick: the ${c.name}'s next delivery comes ${BODY.loader} cycles later.`, { target: p.id, delay: true });
  }
};
// The strongest skill ready on your bar (never key 1 or SIGINT), or the one you used last.
function wipeTarget(s, how) {
  const e = s.encounter, skip = (id) => ['spike', 'sigint'].includes(id) || !ABILITIES[id];
  if (how === 'last') return e.lastSkill && !skip(e.lastSkill) && usable(s).includes(e.lastSkill) ? e.lastSkill : null;
  const ready = usable(s).filter((id) => !skip(id) && readyIn(s, id) === 0 && !(e.wiped?.[id] >= e.cycle));
  return ready.sort((a, b) => (ABILITIES[b].damage || 0) - (ABILITIES[a].damage || 0) || (ABILITIES[b].cooldown || 0) - (ABILITIES[a].cooldown || 0))[0] || null;
}
function wipe(s, p, atk) {
  const e = s.encounter, id = wipeTarget(s, atk.wipe), n = atk.wipeFor || 3;
  if (!id) return emit(s, 'status', `${atk.name} finds no key to take.`, { source: p.id });
  const until = e.cycle + n;
  // A Recycle Bin (the Wiper's lever) holds it: cross one of the Bin's ticks and it comes back (restore).
  const bin = livingParts(s).find((x) => x.bin);
  if (bin) bin.binHeld = { id, at: e.cycle, readyAt: e.readyAt[id] || 0 };
  // It can't be pressed while wiped, and its cooldown stands still: a skill cooling carries the cycles it had left.
  e.readyAt[id] = e.readyAt[id] > e.cycle ? e.readyAt[id] + n : until + 1;
  (e.wiped ||= {})[id] = until;
  (e.locked ||= {})[id] = until;
  emit(s, 'locked', `${atk.name} lands. ${ABILITIES[id].name} is WIPED off your bar for ${n} cycles.`, { source: p.id, ability: id, cycles: n, wiped: true });
}
// A Recycle Bin crossed past a tick: the key it holds comes back, its cooldown where it stood (ready, if it was).
function restore(s, p) {
  const e = s.encounter, h = p.binHeld;
  if (!h) return; // a second tick in the same hit: the first one restored it
  p.binHeld = null;
  if (!(e.wiped?.[h.id] >= e.cycle)) return emit(s, 'tick-wasted', `The ${p.name} crosses a tick, but ${ABILITIES[h.id].name} is back already.`, { target: p.id, wasted: true });
  e.wiped[h.id] = e.cycle - 1; if (e.locked) e.locked[h.id] = e.cycle - 1;
  e.readyAt[h.id] = p.binCool ? e.cycle + (ABILITIES[h.id].cooldown || 0) : h.readyAt <= h.at ? e.cycle : h.readyAt + (e.cycle - h.at); // a Recycle Bin.exe's comes back cooling
  emit(s, 'cut', `RESTORED. You take the ${p.name} across a tick: ${ABILITIES[h.id].name} is back on your bar${p.binCool ? ', cooling' : ''}.`, { target: p.id, restore: true, ability: h.id });
}

// ---------- the Botnet and the Logic Bomb ----------
const zombiesOf = (s) => livingParts(s).filter((x) => x.zombie);
// With no Zombie standing, the C&C raises a broken one every BODY.botnet.raise cycles, at full: the Volley comes back,
// and the kill's pay goes back to 1×.
function raiseZombie(s, c) {
  const e = s.encounter, v = e.virus, z = v.parts.find((x) => x.zombie && !alive(x));
  c.raiseAt = null;
  if (!z) return;
  Object.assign(z, { integrity: z.max, armor: 0, scattered: false });
  delete v.pays;
  volleyLift(s);
  if (c.attack) c.attack.due = e.cycle + c.attack.interval;
  emit(s, 'spawn', `The ${c.name} raises ${z.name}. The Volley fires again in ${c.attack?.interval || 4} cycles, and the kill pays 1×.`, { source: c.id, target: z.id });
}
// The C&C's Volley is its living Zombies' shares (an enrage or a tell on its amount carries through).
function volleyLift(s) {
  const c = livingParts(s).find((x) => x.cnc);
  if (!c?.attack || !c.zombies) return;
  const z = zombiesOf(s).length;
  c.attack.lift = -c.attack.amount * (1 - z / c.zombies);
  if (!z) c.attack.due = 999;
}
// A Payload's fuse: its set's (a wild one's is Contact's), and what's left of it.
export const fuseOf = (v) => v?.fuse || ATTACK_SETS.logicbomb.contact.fuse;
export const fuseLeft = (v, p) => p.fuseLeft ?? fuseOf(v).at;
function burnFuse(s, p, n) {
  p.fuseLeft = Math.max(0, fuseLeft(s.encounter.virus, p) - n);
  if (p.fuseLeft <= 0) detonate(s, p);
}
hooks.burnFuse = burnFuse; // the logic bomb Resident's Short Fuse (acts.mjs lashMore)
// At 0 it detonates: BODY.fuse.blast of your max Integrity (never your last point), and the Payload is gone, loot and all.
function detonate(s, p) {
  const d = defender(s), n = Math.max(1, Math.round(d.max * BODY.fuse.blast));
  p.integrity = 0; p.loot = null; p.detonated = true; p.attack = null;
  const dealt = takeDamage(s, Math.min(n, Math.max(0, d.integrity - 1)), p.id, 'Detonation');
  emit(s, 'server-hit', `The ${p.name} DETONATES: −${dealt}. It's gone, and its loot with it.`, { source: p.id, amount: dealt, atk: 'Detonation', detonate: true });
}
// Every hit on a Payload, before ◆ or Integrity take it (combat.mjs hit): Contact counts your commands' hits, Timed every
// hit but the server's. 'gone': it detonated.
hooks.bodyHit = (s, p, base, opts) => {
  if (!p.payload || base <= 0 || opts.server) return null;
  const cmd = opts.mine && !opts.dot && !opts.by;
  if (fuseOf(s.encounter.virus).counts === 'cmd' && !cmd) return null;
  burnFuse(s, p, 1);
  return p.detonated ? 'gone' : null;
};

// ---------- the hooks (combat.mjs), room fights only ----------
hooks.roomHit = (s, p, was, dealt, opts) => {
  const e = s.encounter;
  // A Package hit while the Loader lives unpacks, whatever hit it.
  if (p.pkg && !p.pkg.inert && livingParts(s).some((x) => x.id === 'loader')) return unpack(s, p, `as ${opts.by || 'your hit'} lands on it`);
  if (p.ad && p.integrity <= 0) {
    const v = e.virus, paid = adsPaid(v) < BODY.ad.pays;
    if (paid) { v.adsPaid = adsPaid(v) + 1; (e.roomsLoot ||= { credits: 0 }).credits += BODY.ad.credits; }
    adLift(v);
    emit(s, paid ? 'loot' : 'info', paid ? `${p.name} pops: ${BODY.ad.credits} credits (${v.adsPaid}/${BODY.ad.pays} paid).` : `${p.name} pops. The first ${BODY.ad.pays} Ads have paid already.`, { target: p.id, ...(paid ? { credits: BODY.ad.credits } : {}) });
  }
  return null;
};
// A Package with the Loader gone breaks open at once: a Payload Box of credits, and it leaves the board.
function payOut(s, box, k) {
  const e = s.encounter, [lo, hi] = BODY.payload.credits, n = lo + ((e.seed + e.cycle * 7 + k * 5) % (hi - lo + 1));
  box.integrity = 0; box.pkg.inert = true;
  (e.roomsLoot ||= { credits: 0 }).credits += n;
  emit(s, 'loot', `${box.name} breaks open: a Payload Box, ${n} credits.`, { target: box.id, credits: n });
}
hooks.roomBroke = (s, p) => {
  const e = s.encounter, v = e.virus;
  if (v.family === 'trojan' && p.id === 'loader') {
    const down = redeployOf(s), courier = v.parts.find((x) => x.id === 'courier');
    if (down) down.redeployAt = null;
    if (courier) { courier.deliver = null; if (courier.redeploy) courier.redeploy.deliver = null; }
    emit(s, 'status', `With the Loader broken, the Courier stops delivering${down ? ` and the ${down.name} stays down` : ''}. Every Package breaks open.`, { target: p.id });
    livingParts(s).filter((x) => x.pkg).forEach((box, k) => payOut(s, box, k));
  }
  // The Courier breaks while the Loader stands: it's redeployed BODY.redeploy.in cycles later.
  if (v.family === 'trojan' && p.id === 'courier' && livingParts(s).some((x) => x.id === 'loader')) {
    p.redeployAt = e.cycle + BODY.redeploy.in;
    p.redeploy = { deliver: p.deliver ? { ...p.deliver } : p.redeploy?.deliver || null };
    emit(s, 'status', `The Loader will redeploy the ${p.name} in ${BODY.redeploy.in} cycles at half its Integrity. Break the Loader before then and it stays down.`, { target: p.id });
  }
  // Twin Rigs: break one while the other stands and the other adds its climb to its own, and BODY.twin steps more.
  if (v.family === 'cryptominer' && (p.id === 'rig' || p.twinrig)) {
    const other = livingParts(s).find((x) => x !== p && (x.id === 'rig' || x.twinrig));
    if (other?.attack && (p.id === 'rig' ? v.parts.some((x) => x.twinrig) : true)) {
      other.attack.step = (other.attack.step || 0) + (p.attack?.step || 0) + (p.twinBonus ?? other.twinBonus ?? BODY.twin); // a Twin Rig.exe's: 3
      emit(s, 'status', `The ${other.name} takes the ${p.name}'s climb: its Hash deals ${Math.round(attackAmount(other))} now.`, { target: other.id, twin: true });
    }
  }
  if (v.family === 'cryptominer' && p.id === 'cooler') {
    const rig = livingParts(s).find((x) => x.id === 'rig');
    if (rig?.attack) { rig.attack.amount = Math.max(1, Math.round(rig.attack.amount * BODY.heat.hard)); rig.attack.rampBy = Math.max(1, Math.round((rig.attack.rampBy || 1) * BODY.heat.hard)); }
    emit(s, 'status', `With the Cooler broken, the Rig heats up ${BODY.heat.hot} a cycle, and every Hash lands 50% harder.`, { target: p.id });
  }
  if (p.deliver) p.deliver = null;
  // A Zombie down: the Volley shrinks; the last one silences the C&C, and the kill pays more.
  if (p.zombie) {
    volleyLift(s);
    const c = livingParts(s).find((x) => x.cnc);
    if (c && !zombiesOf(s).length) { v.pays = BODY.botnet.farm; c.raiseAt = e.cycle + BODY.botnet.raise; emit(s, 'status', `Every Zombie is down. The kill pays ${BODY.botnet.farm}× if the ${c.name} breaks before it raises one, in ${BODY.botnet.raise} cycles.`, { target: c.id, farm: true }); }
  }
  // The C&C down with a Zombie standing: everything left scatters, and the fight ends safely for less.
  if (p.cnc && zombiesOf(s).length) {
    const left = livingParts(s);
    for (const x of left) { x.integrity = 0; x.scattered = true; }
    v.pays = BODY.botnet.end;
    emit(s, 'status', `The ${p.name} breaks, and ${left.length} parts scatter. The kill pays ${BODY.botnet.end}×.`, { target: p.id, scatter: true });
  }
};
hooks.roomLanded = (s, p, atk) => {
  if (atk.wipe) for (let k = 0; k < (p.wipes || 1); k++) wipe(s, p, atk); // a Degausser.exe takes two
  if (atk.effect === 'replicate' && atk.spawns > 1 && !atk.extra) for (let k = 1; k < atk.spawns; k++) strikeWith(s, p, { ...atk, hit: 0, extra: true, spawns: 1 });
};
hooks.roomIntents = (s, columns) => {
  const e = s.encounter, out = [];
  for (const p of livingParts(s)) {
    if (p.deliver && e.virus.family === 'adware') {
      // The Ad Spawner's row: each beat's kind (as if nothing breaks before it), capped once one of each is alive.
      const up = adsOf(e.virus).map((x) => x.ad), was = e.virus.adNext;
      for (let due = p.deliver.due; due - e.cycle < columns; due += p.deliver.interval) {
        const kind = nextAdKind(e.virus, up);
        if (kind) { up.push(kind); e.virus.adNext = (BODY.ad.kinds.indexOf(kind) + 1) % BODY.ad.kinds.length; }
        if (due - e.cycle >= 0) out.push({ source: p.id, name: kind ? `+ ${AD_KINDS[kind]}` : 'Capped', effect: kind ? 'adspawn' : 'adcap', ad: kind, amount: 0, col: due - e.cycle, hidden: false, kind: p.kind });
      }
      e.virus.adNext = was;
    } else if (p.deliver) for (let due = p.deliver.due; due - e.cycle < columns; due += p.deliver.interval) if (due - e.cycle >= 0) out.push({ source: p.id, name: 'Deliver', effect: 'deliver', amount: 0, col: due - e.cycle, hidden: false, kind: p.kind });
    if (p.pkg && !p.pkg.inert && p.pkg.opensAt - e.cycle >= 0 && p.pkg.opensAt - e.cycle < columns) out.push({ source: p.id, name: 'Unpack', effect: 'unpack', amount: 2, col: p.pkg.opensAt - e.cycle, hidden: false, kind: p.kind });
  }
  // A live Sponsor: its share of the Popup's next Pop; a live Splash: the Pop's flat number; in that column on its own row.
  const pop = livingParts(s).find((x) => x.id === 'popup' && e.virus.family === 'adware'), at = pop?.attack ? pop.attack.due - e.cycle : -1;
  if (at >= 0 && at < columns) for (const ad of livingParts(s).filter((x) => x.ad === 'sponsor' || x.ad === 'splash')) out.push({ source: ad.id, name: 'POP', effect: ad.ad === 'splash' ? 'adflat' : 'adpop', amount: ad.ad === 'splash' ? adFlat(e.virus) : adBoost(pop), col: at, hidden: false, kind: ad.kind });
  // A C&C with no Zombie standing: the raise on its row. An overheated Rig: its Blowout on the cycle it burns out.
  for (const c of livingParts(s).filter((x) => x.cnc && x.raiseAt != null && x.raiseAt - e.cycle >= 0 && x.raiseAt - e.cycle < columns)) out.push({ source: c.id, name: 'Raise', effect: 'raise', amount: 0, col: c.raiseAt - e.cycle, hidden: false, kind: c.kind });
  if (e.virus.overheated) for (const r of hashersOf(s).filter((x) => x.attack && burnoutIn(x) < columns)) out.push({ source: r.id, name: 'Blowout', effect: 'blowout', amount: blowOf(r), col: burnoutIn(r), hidden: false, kind: r.kind });
  // A broken Courier's redeploy sits on the Loader's row (the Courier has none while it's down).
  const down = redeployOf(s);
  if (down && livingParts(s).some((x) => x.id === 'loader') && down.redeployAt - e.cycle >= 0 && down.redeployAt - e.cycle < columns) out.push({ source: 'loader', name: 'Redeploy', effect: 'redeploy', amount: Math.max(1, Math.round(down.max * BODY.redeploy.at)), col: down.redeployAt - e.cycle, hidden: false, kind: 'system' });
  return out;
};
// The end of a room fight's cycle: deliveries and unpacking, a Rig's heat, an elite's enrage, a Lab's overheat.
export const ROOM_RULES = {
  enrage: { elite: 17, first: 1.5, step: 1.25, every: 3 }, // an elite still up at cycle 17 (9 before fight length, data.mjs CONFIG.length) hits 50% harder, then a quarter more every 3 (GAME_RULES.md "Families")
  overheat: { from: 10, you: 0.02, parts: 0.03 }, // a Lab: from the 10th cycle the rack burns you and every part
};
hooks.roomCycle = (s) => {
  const e = s.encounter, v = e.virus;
  const down = redeployOf(s);
  if (down && down.redeployAt <= e.cycle) { if (livingParts(s).some((x) => x.id === 'loader')) redeploy(s, down); else down.redeployAt = null; }
  for (const p of livingParts(s).filter((x) => x.deliver && x.deliver.due <= e.cycle)) (v.family === 'adware' ? spawnAd : deliver)(s, p);
  if (v.family === 'adware') adLift(v);
  for (const box of livingParts(s).filter((x) => x.pkg && !x.pkg.inert && x.pkg.opensAt <= e.cycle)) unpack(s, box, 'on its own');
  const rigs = hashersOf(s), rig = rigs[0] || null;
  // The Cooler took over the Hash this cycle (combat.mjs fallback): it runs it uncooled, with the climb and the heat
  // the Rig had (an overheated rig stays overheated).
  if (rig && rig.id !== 'rig' && !rig.uncooled) {
    rig.uncooled = true;
    if (v.overheated) rig.attack.due = 999;
    emit(s, 'status', `The ${rig.name} runs the Hash uncooled: it heats up ${BODY.heat.hot} a cycle until it overheats.`, { target: rig.id });
  }
  if (rig) {
    // Cooled while a Cooler stands, or when the fight never had one (the parts roll: a Rig beside another basic); hot
    // once a Cooler breaks, or running the Hash itself.
    const cooler = rig.id !== 'cooler' && (livingParts(s).some((x) => x.id === 'cooler') || !v.parts.some((x) => x.id === 'cooler'));
    if (!v.overheated) {
      v.heat = Math.min(BODY.heat.at, (v.heat || 0) + Math.round((cooler ? BODY.heat.cooled : BODY.heat.hot) * (v.heatRate || 1)));
      // A Rig.exe (exe.mjs) blows instead: a 1-cycle fuse, a Zip Bomb's blast on both sides (combat.mjs), then it vents.
      const blows = rigs.filter((r) => r.blows);
      if (v.heat >= BODY.heat.at && blows.length) { for (const r of blows) { r.fuseAt = e.cycle + 1; r.fused = false; if (r.attack) r.attack.step = 0; } v.heat = 0; emit(s, 'phase', `The ${blows.map((r) => r.name).join(' and the ')} OVERHEAT${blows.length > 1 ? '' : 'S'} and will blow next cycle, on both sides.`, { target: blows[0].id, fuse: true }); }
      else if (v.heat >= BODY.heat.at) { v.overheated = true; for (const r of rigs) if (r.attack) r.attack.due = 999; emit(s, 'phase', `The ${rigs.map((r) => r.name).join(' and the ')} OVERHEAT${rigs.length > 1 ? '' : 'S'}. Hashing stops, and each burns itself every cycle until it breaks.`, { target: rig.id }); }
    } else for (const r of rigs) {
      hit(s, r, burnOf(r), { by: 'Burnout', pierce: true, server: true });
      // Burnt out: it blows, a hit on you of its Hash. Break it yourself first and it doesn't.
      if (!alive(r) && r.attack) { const n = blowOf(r), took = takeDamage(s, n, r.id, 'Blowout'); emit(s, 'server-hit', `The ${r.name} burns out and BLOWS: −${took}.`, { source: r.id, amount: took, atk: 'Blowout' }); }
    }
  }
  for (const c of livingParts(s).filter((x) => x.cnc && x.raiseAt != null && x.raiseAt <= e.cycle)) raiseZombie(s, c);
  volleyLift(s);
  // A Timed fuse winds back up a cycle.
  const w = fuseOf(v).wind;
  if (w) for (const p of livingParts(s).filter((x) => x.payload)) p.fuseLeft = Math.min(fuseOf(v).at, fuseLeft(v, p) + w);
  const R = ROOM_RULES.enrage;
  if (e.enrageAt && e.cycle >= e.enrageAt && (e.cycle - e.enrageAt) % R.every === 0) {
    const k = e.enraged ? R.step : R.first;
    e.enraged = (e.enraged || 0) + 1;
    for (const p of attackers(s)) { const a = p.attack; if (a.amount && a.effect !== 'scramble') a.amount = Math.round(a.amount * k); if (a.hit) a.hit = Math.round(a.hit * k); }
    emit(s, 'warning', `${v.name} ENRAGES: its attacks deal ${Math.round((k - 1) * 100)}% more.`, {});
  }
  if (e.rooms?.kind === 'Lab' && e.cycle >= ROOM_RULES.overheat.from && virusIntegrity(s).current > 0) {
    const d = defender(s), you = Math.min(d.integrity, Math.max(1, Math.round(d.max * ROOM_RULES.overheat.you)));
    d.integrity -= you;
    for (const p of livingParts(s)) hit(s, p, Math.max(1, Math.round(p.max * ROOM_RULES.overheat.parts)), { by: 'Overheat', pierce: true, server: true });
    emit(s, 'server-hit', `Overheat: the rack burns you for ${you}, and every part with you. Integrity ${d.integrity}/${d.max}.`, { amount: you, atk: 'Overheat' });
  }
};
// What a room body's part says under its name on the board (view.mjs partTags), as [text, tip, kind].
export function bodyTags(s, p) {
  const e = s.encounter, v = e?.virus, out = [];
  if (!v || !alive(p)) return out;
  if (p.pkg) out.push([`opens ${Math.max(0, p.pkg.opensAt - e.cycle)}`, `Package: unpacks into two Droppers at the end of cycle ${p.pkg.opensAt}, or when anything damages it while the Loader stands.`, 'hot']);
  if (p.ad) { const left = Math.max(0, BODY.ad.pays - adsPaid(v)); out.push([`${left ? BODY.ad.credits : 0}`, left ? `Ad: pays ${BODY.ad.credits} credits when it breaks. ${left} of the first ${BODY.ad.pays} left to pay.` : `Ad: pays nothing. The first ${BODY.ad.pays} Ads have paid.`, 'adpay']); }
  if (p.ad === 'banner') out.push(['shields', `Banner: the other parts take half damage while it lives.\n▸ Pop it before a big hit.`, 'hot']);
  if (v.family === 'adware' && !p.ad && adUp(v, 'banner')) out.push(['½ dmg', `Shielded: takes half damage while the Banner lives.\n▸ Pop the Banner.`, 'hot']);
  if (p.deliver && v.family === 'adware') out.push([`${adsOf(v).length}/${BODY.ad.kinds.length} alive`, `Ad Spawner: spawns an Ad every ${p.deliver.interval} cycles while it lives, the next kind in turn. One of each kind at most.`, 'hot'], [`${adsPaid(v)}/${BODY.ad.pays} paid`, `Ads paid: the first ${BODY.ad.pays} broken pay ${BODY.ad.credits} credits each.`, 'adpay']);
  if (p.id === 'loader' && v.family === 'trojan') { const down = redeployOf(s); out.push(down ? [`redeploys in ${Math.max(0, down.redeployAt - e.cycle)}`, `Redeploy: brings the ${down.name} back at the end of cycle ${down.redeployAt} at half its Integrity, unless the Loader breaks first. The Loader's ticks delay the redeploy by ${BODY.loader} cycles.\n▸ Break the Loader before then.`, 'hot'] : ['loader', `Loader: while it stands, any damage to a Package unpacks it. Redeploys a broken Courier ${BODY.redeploy.in} cycles later at half its Integrity. Its ticks delay the next delivery by ${BODY.loader} cycles.`, 'hot']); }
  if (p === hasherOf(s)) out.push([v.overheated ? 'overheated' : `heat ${v.heat || 0}/${BODY.heat.at}`, v.overheated ? 'Overheated: burns itself every cycle. When it burns out, it blows on you. Venting it starts it hashing again.\n▸ Break it before it burns out.' : `Heat: at ${BODY.heat.at}, overheats, stops hashing and burns itself until it blows. Its ticks vent its heat and climb back to nothing.`, v.overheated ? 'you heat' : 'hot heat']);
  if (p.twinrig) out.push(['twin', 'Twin Rig: shares the Rig\'s heat. When one Rig breaks while the other stands, the other takes its climb on top of its own.\n▸ Bring both down close together.', 'hot twin']);
  if (p.bin && p.binHeld && e.wiped?.[p.binHeld.id] >= e.cycle) out.push([`holds ${ABILITIES[p.binHeld.id].name}`, `Recycle Bin: holds the key the Wipe took.\n▸ Push it past a tick and ${ABILITIES[p.binHeld.id].name} comes back, ready.`, 'bin']);
  if (p.payload) { const f = fuseOf(v), n = fuseLeft(v, p); out.push([`fuse ${n}/${f.at}`, `Fuse: ${f.counts === 'cmd' ? 'each hit of your commands on it, a hit on ◆ included,' : 'each hit on it, burns and helpers included,'} burns 1. Each of its ticks burns ${BODY.fuse.tick}.${f.wind ? ` Winds back up ${f.wind} a cycle.` : ''} At 0 it detonates for ${Math.round(BODY.fuse.blast * 100)}% of your max Integrity, and its loot is gone.\n▸ ${f.counts === 'cmd' ? 'Few big hits, or burns.' : 'One big hit a cycle, and no helpers.'}`, 'hot payload']); }
  if (p.cnc && p.zombies) { const z = zombiesOf(s).length; out.push(z ? [`${z} zombies`, `C&C: its Volley fires every Zombie at once. Break it and the rest scatter: the fight ends, and the kill pays ${BODY.botnet.end}×.\n▸ Clear the Zombies first and the kill pays ${BODY.botnet.farm}×.`, 'hot cnc'] : [`raises in ${Math.max(0, (p.raiseAt ?? e.cycle) - e.cycle)}`, `C&C: raises a broken Zombie at full every ${BODY.botnet.raise} cycles while none stands. The kill pays ${BODY.botnet.farm}× until then.\n▸ Break it before the raise.`, 'hot cnc']); }
  if (p.attack?.wipe) out.push([p.attack.wipe === 'last' ? 'wipes your last skill' : 'wipes your strongest', p.attack.wipe === 'last' ? `Wipe: takes the skill you used last off your bar for ${p.attack.wipeFor} cycles.` : `Wipe: takes your strongest ready skill off your bar for ${p.attack.wipeFor} cycles.`, 'hot wipe']);
  return out;
}
