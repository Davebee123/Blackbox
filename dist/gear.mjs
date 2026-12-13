// Protocols and services. Pure data and pure functions (no state), so the engine, the
// views, runs and the balance sim can all use it.
//
// You run PROTOCOLS: items with rolled stats in generic slots (any protocol in any slot),
// like Corepunk. Loot and salvage build you.
// Your server runs no services any more (R2): the home fight is the firewall's job (filters, tiers) and the daemons',
// and a server's programs (sockets.mjs) are the building. Code builds them, and the wall.
import { CONFIG, power, line, lift, lifted, filled, gearFill, runLate, floorFor, bandOf } from './data.mjs';
import SET_TEXT from './content/sets.mjs';
import ITEM_TEXT from './content/items.mjs';

// Slots by class level: 4 to start, 5 at 15, 6 at 30. Each slot takes one kind of item (SLOTS).
export const PROTOCOL_SLOTS = [{ level: 1, slots: 4 }, { level: 15, slots: 5 }, { level: 30, slots: 6 }];
export const SLOT_KINDS = ['exploit', 'proxy', 'shell', 'script', 'implant', 'implant'];
export const protocolSlots = (level) => PROTOCOL_SLOTS.filter((x) => level >= x.level).at(-1).slots;
// What goes in each slot. All software: you're on a remote box, so code, tools and access.
export const SLOTS = {
  exploit: { name: 'Exploit', like: 'weapon', about: 'The code you fire at a target.' },
  proxy: { name: 'Proxy', like: 'chest', about: 'The route your traffic hides behind.' },
  shell: { name: 'Shell', like: 'helm', about: 'The environment you work from.' },
  script: { name: 'Script', like: 'ring', about: 'A script you run alongside your skills.' },
  implant: { name: 'Implant', like: 'amulet', about: 'Malware you leave resident in your own rig.' },
};
// Old saves: the three category slots become the new ones.
export const OLD_SLOT = { offense: 'exploit', survival: 'proxy', utility: 'script' };

// Stats. Flat stats (most of them) are base × power(L) at item level L, so a better or
// higher-level protocol is a visibly bigger number (an item's numbers are worked out on the level line, then
// lifted: liftItem). Chances (Crit, Evasion…) stay percentages:
// base × (1 + L/25). Then rarity and a ±15% roll.
// side: 'hacker' (rig only), 'server', or 'both'. A defense stat on both sides counts where
// that side is defending: a rig's on runs, the firewall's filters at home.
// group: the protocol's category (its slot kind) and how the pages list stats.
export const STATS = {
  // Offense (rig, everywhere)
  damage: { side: 'hacker', group: 'offense', name: 'Damage', unit: '', base: 2, flat: true, about: 'Adds this much damage to a Spike-sized skill hit, and a share of it to every burn tick and helper hit. A bigger hit gets more of it, a smaller one less.' },
  crit: { side: 'hacker', group: 'offense', name: 'Crit', unit: '%', base: 4, about: 'Increases the chance that a damaging hit is a critical strike. Everyone starts at 5%.' },
  critDamage: { side: 'hacker', group: 'offense', name: 'Crit Damage', unit: '', base: 6, flat: true, about: 'Adds this much damage to every critical strike, on top of the half again a crit deals.' },
  accuracy: { side: 'hacker', group: 'offense', name: 'Accuracy', unit: '%', base: 2.5, about: 'Offsets the enemy\'s evasion, so your damaging skills miss less often. A miss still spends the cooldown.' },
  echo: { side: 'hacker', group: 'offense', name: 'Echo', unit: '%', base: 5, cap: 40, about: 'Gives each skill hit a chance to repeat for half damage. Against an armored part, the echo breaks another ◆.' },
  // Payload is Damage for the hits you don't land yourself: flat, on every burn tick and helper hit (combat.mjs dotHit).
  // A budget point is 60% of Damage's (base 1.2 to its 2): a burn or helper build lands about twice as many of them as
  // skill hits, most of them smaller. Its numbers on the bases, the Loaded affix and uniques are what the old percentage
  // added to a 12 tick at their level, a tick keeping half the level growth (save v44, statsRestore). Damage over time
  // grows on your own line (data.mjs own); gear Damage and Payload carry the rest, × each tick's size (combat.mjs gearTick).
  payload: { side: 'hacker', group: 'offense', name: 'Payload', unit: '', base: 1.2, flat: true, about: 'Adds damage to every burn tick and helper hit, on top of Damage\'s share: half this much to a typical tick. A bigger one gets more of it, a smaller one less.' },
  // Defense (health on its side; the rest on both sides)
  signal: { side: 'hacker', group: 'survival', name: 'Integrity', unit: '', base: 10, flat: true, about: 'Increases your max Integrity.' },
  integrity: { side: 'server', group: 'survival', name: 'Integrity', unit: '', base: 20, flat: true, about: 'Increases your server\'s max Integrity.' },
  // Regen is a whole number, counted over 5 (WoW's mana per 5): Regen R heals R every 5 cycles, a fifth of it each cycle
  // (combat.mjs regenRate). Its numbers are five times what they were when it healed every cycle (save v44), so an item's
  // healing is the same.
  regen: { side: 'both', group: 'survival', name: 'Regen', unit: '', base: 2.5, flat: true, every: 5, about: 'Heals this much every 5 cycles in a fight. On your rig, it also heals this much every 5 moves on a run; on your server, this much every 5 minutes between fights.' },
  reduction: { side: 'both', group: 'survival', name: 'Block', unit: '', base: 1, flat: true, about: 'Reduces the damage of every hit against you by this much, but never below half.' },
  evasion: { side: 'both', group: 'survival', name: 'Evasion', unit: '%', base: 2.5, cap: 20, about: 'Gives each enemy attack that deals damage a chance to miss you, up to 20%.' },
  sanitize: { side: 'both', group: 'survival', name: 'Sanitize', unit: '%', base: 8, cap: 50, about: 'Gives each Encrypt, Scramble or Replicate against you a chance to fail, up to 50%.' },
  restore: { side: 'hacker', group: 'survival', name: 'Restore', unit: '%', base: 6, about: 'Increases every heal you cast, on yourself or a crewmate, by this percentage.' },
  leech: { side: 'hacker', group: 'survival', name: 'Leech', unit: '', base: 1, flat: true, about: 'Heals you this much for every skill hit that deals damage. It heals your Integrity.' },
  shield: { side: 'server', group: 'survival', name: 'Shield', unit: '', base: 10, flat: true, about: 'Shields your server for this much at the start of every home fight.' },
  countermeasures: { side: 'server', group: 'survival', name: 'Countermeasures', unit: '', base: 6, flat: true, about: 'Deals this much damage to a part when its attack lands on your server. It counts as a hit, so against an armored part it breaks a ◆.' },
  // Utility
  clock: { side: 'hacker', group: 'utility', name: 'Clock Speed', unit: '%', base: 8, cap: 25, about: 'Fills a meter every cycle, up to 25%. When the meter is full, all your cooldowns tick down 1 extra cycle. The meter starts empty every fight.' },
  stealth: { side: 'hacker', group: 'utility', name: 'Stealth', unit: '%', base: 8, cap: 60, about: 'Gives each enemy part\'s first attack a chance to come 1 cycle later.' },
  sync: { side: 'hacker', group: 'utility', name: 'Sync', unit: '%', base: 4, cap: 50, about: 'Adds to the 25% chance that a cycle opens a Sync Window.' },
  scavenge: { side: 'hacker', group: 'utility', name: 'Scavenge', unit: '%', base: 8, about: 'Makes items drop more often and at better rarity, and increases the credits from caches you bank.' },
  // RAM (routines.mjs): every routine's budget grows by it, up to ROUTINES.gearRam. It costs the item's primaries, as
  // Scavenge does (RAM_COST).
  ram: { side: 'hacker', group: 'utility', name: 'RAM', unit: '', base: 1, flat: true, about: 'Adds this much RAM to every routine of your program, up to 3 from all your gear.' },
  lead: { side: 'server', group: 'utility', name: 'Lead', unit: '', base: 5, flat: true, about: 'Increases the lead every home or rogue-server kill gives by this much.' },
};
export const GROUPS = { offense: 'Offense', survival: 'Defense', utility: 'Utility' };
// The stats a side can have: 'hacker' = what protocols roll (rig stats + the shared survival
// stats, which count for you on runs); 'server' = what services give.
export const sideStats = (side) => Object.keys(STATS).filter((k) => STATS[k].side === side || STATS[k].side === 'both');
export const PROTOCOL_STATS = sideStats('hacker');
export const PROTOCOL_GROUPS = ['offense', 'survival', 'utility'];
export const groupOf = (item) => { const g = item?.group || STATS[Object.keys(item?.stats || {})[0]]?.group || 'offense'; return OLD_SLOT[g] || g; };
// A protocol is named after its strongest stat.
export const PROTOCOL_NAMES = {
  damage: 'Overdrive', crit: 'Precision', critDamage: 'Amplifier', accuracy: 'Targeting', echo: 'Echo', payload: 'Injector',
  clock: 'Clockrate', leech: 'Leech', stealth: 'Cloak', signal: 'Relay', regen: 'Self-repair', restore: 'Restore Point', reduction: 'Hardening',
  evasion: 'Jitter', sanitize: 'Sanitizer', scavenge: 'Scavenger', sync: 'Phaselock', ram: 'Cache',
};

// Base items: seven per slot (the Implant three), a tier every few levels. A base's primaries are its stat mix
// (Damage as a range); how big they are comes from the item level alone (ITEM_CURVE), so a new base changes the
// name and the mix, never the power. See the items design doc.
export const BASES = {
  'proof-of-concept': { slot: 'exploit', name: 'Proof of Concept', level: 1, primary: { damage: [5, 7] }, flavour: 'Works on the third try.' },
  'weaponized-exploit': { slot: 'exploit', name: 'Weaponized Exploit', level: 5, primary: { damage: [9, 12] }, flavour: "Somebody else's research, your target." },
  'exploit-chain': { slot: 'exploit', name: 'Exploit Chain', level: 11, primary: { damage: [15, 19] }, flavour: 'Three bugs, one door.' },
  'zero-click': { slot: 'exploit', name: 'Zero-click', level: 18, primary: { damage: [22, 28] }, flavour: 'They never touch a thing.' },
  wormable: { slot: 'exploit', name: 'Wormable', level: 26, primary: { damage: [32, 40] }, flavour: 'Hit one box, hit them all.' },
  'sandbox-escape': { slot: 'exploit', name: 'Sandbox Escape', level: 34, primary: { damage: [52, 65] }, flavour: 'The walls were only ever a suggestion.' },
  'hypervisor-escape': { slot: 'exploit', name: 'Hypervisor Escape', level: 42, primary: { damage: [83, 104] }, flavour: 'Out of the guest. Into the host. Into all of them.' },
  'open-proxy': { slot: 'proxy', name: 'Open Proxy', level: 1, primary: { signal: 25, reduction: 1 }, flavour: 'Left open by someone who should know better.' },
  'socks-tunnel': { slot: 'proxy', name: 'SOCKS Tunnel', level: 5, primary: { signal: 45, reduction: 1 }, flavour: 'Everything goes through one quiet hole.' },
  'vpn-cascade': { slot: 'proxy', name: 'VPN Cascade', level: 11, primary: { signal: 70, reduction: 2 }, flavour: "Three countries before you're anywhere." },
  'onion-circuit': { slot: 'proxy', name: 'Onion Circuit', level: 18, primary: { signal: 100, reduction: 3 }, flavour: 'Layer on layer. Nobody sees the middle.' },
  mixnet: { slot: 'proxy', name: 'Mixnet', level: 26, primary: { signal: 140, reduction: 4 }, flavour: 'Your packets, shuffled with ten thousand others.' },
  'domain-front': { slot: 'proxy', name: 'Domain Front', level: 34, primary: { signal: 227, reduction: 6 }, flavour: 'Every request looks like it went to someone too big to block.' },
  'covert-channel': { slot: 'proxy', name: 'Covert Channel', level: 42, primary: { signal: 362, reduction: 10 }, flavour: 'Hidden in the timing between packets nobody reads.' },
  'reverse-shell': { slot: 'shell', name: 'Reverse Shell', level: 1, primary: { signal: 12, regen: 2.5, restore: 12 }, flavour: 'It called home. You answered.' },
  'tty-upgrade': { slot: 'shell', name: 'TTY Upgrade', level: 5, primary: { signal: 22, regen: 5, restore: 16 }, flavour: 'Tab completion. History. Civilisation.' },
  'root-shell': { slot: 'shell', name: 'Root Shell', level: 11, primary: { signal: 35, regen: 7.5, restore: 20 }, flavour: '#' },
  'restricted-shell-escape': { slot: 'shell', name: 'Restricted Shell Escape', level: 18, primary: { signal: 50, regen: 10, restore: 24 }, flavour: 'They boxed you in. Cute.' },
  'ghost-shell': { slot: 'shell', name: 'Ghost Shell', level: 26, primary: { signal: 70, regen: 15, restore: 30 }, flavour: 'No process name. No parent. No logs.' },
  'ring-zero-shell': { slot: 'shell', name: 'Ring 0 Shell', level: 34, primary: { signal: 114, regen: 24.5, restore: 49 }, flavour: 'Below the kernel, nothing asks who you are.' },
  'firmware-shell': { slot: 'shell', name: 'Firmware Shell', level: 42, primary: { signal: 181, regen: 39, restore: 78 }, flavour: 'Reinstall the OS. It is still there.' },
  'one-liner': { slot: 'script', name: 'One-liner', level: 1, primary: { damage: 2, signal: 10, payload: 1.4 }, flavour: 'Pipes all the way down.' },
  'cron-job': { slot: 'script', name: 'Cron Job', level: 5, primary: { damage: 4, signal: 18, payload: 2.0 }, flavour: "Runs at 3 a.m. whether you're awake or not." },
  dropper: { slot: 'script', name: 'Dropper', level: 11, primary: { damage: 6, signal: 28, payload: 2.9 }, flavour: 'Small, polite, carries something worse.' },
  loader: { slot: 'script', name: 'Loader', level: 18, primary: { damage: 9, signal: 40, payload: 3.8 }, flavour: 'Unpacks in memory. Leaves nothing on disk.' },
  'polymorphic-engine': { slot: 'script', name: 'Polymorphic Engine', level: 26, primary: { damage: 13, signal: 55, payload: 5.4 }, flavour: 'Never the same twice.' },
  'living-off-the-land': { slot: 'script', name: 'Living off the Land', level: 34, primary: { damage: 21, signal: 89, payload: 9.7 }, flavour: 'Every tool it needs was already installed.' },
  'metamorphic-engine': { slot: 'script', name: 'Metamorphic Engine', level: 42, primary: { damage: 34, signal: 142, payload: 17.0 }, flavour: 'It rewrites itself, and the rewrite rewrites itself.' },
  implant: { slot: 'implant', name: 'Implant', level: 15, primary: { damage: 6, signal: 30 }, flavour: 'Resident. Quiet. Yours.' }, // drops from item level 15 (the first Implant slot)
  bootkit: { slot: 'implant', name: 'Bootkit', level: 34, primary: { damage: 12.5, signal: 62 }, flavour: 'Loads before anything that could notice it.' },
  'firmware-rootkit': { slot: 'implant', name: 'Firmware Rootkit', level: 42, primary: { damage: 20, signal: 100 }, flavour: 'Lives in the chip. Survives the disk.' },
};
export const PRIMARY_STATS = ['damage', 'signal', 'reduction', 'regen', 'restore', 'payload'];
// Every base's primaries × this (tuned with the monster pass, see friction.mjs).
// unique: a named unique's own listed stats (not its downside). uniqueBase: a unique's primaries are also
// the best base of its slot at its item level times this (a yellow's), and it keeps whichever is higher.
export const ITEM_SCALE = { primary: 0.42, unique: 0.5, uniqueBase: 1.2 };
// The best base of a slot at an item level (the highest tier unlocked).
export const baseFor = (slot, level) => Object.entries(BASES).filter(([, b]) => b.slot === slot && !b.uniqueOnly && b.level <= Math.max(1, level)).sort((a, b) => b[1].level - a[1].level)[0]?.[0] || null;
// Item power by item level: one smooth curve for every slot, with no step where a base unlocks (power spikes come
// from skills, talents, capstones, uniques and sets, never from a base). It follows the enemies' hits, which grow
// with power(L) and the enemy ramp (`ramp`, CONFIG.enemyRamp's number, kept here so a test that zeroes the ramp
// doesn't move the gear), to the power `n`: the rest of you grows only 4% a level, so plain gear has to outgrow the
// hits to keep a same-level fight costing the same share of your Integrity. Level `top` (the level cap) is the anchor:
// there each slot's last base rolls what it rolled when bases came in tiers. All of it on the level line (data.mjs
// line): the compounding rest, the lift, comes on at the end (liftItem), so gear keeps its share at every level.
export const ITEM_CURVE = { n: 1.4, ramp: 0.03, top: 50 };
const hits = (level) => line(level) * (1 + ITEM_CURVE.ramp * (Math.max(1, level) - 1));
export const itemPower = (level) => (hits(level) / hits(ITEM_CURVE.top)) ** ITEM_CURVE.n;
// A base's size against its slot's last base: the geometric mean of its primaries over the last base's, so a
// new base starts at the power the one before it had (its stats can shift between themselves, not grow).
const lastBase = (slot) => BASES[baseFor(slot, Infinity)];
const mean = (v) => (Array.isArray(v) ? (v[0] + v[1]) / 2 : v);
const sizeOf = (b) => { const top = lastBase(b.slot), ks = Object.keys(top.primary).filter((k) => b.primary[k]); return Math.exp(ks.reduce((n, k) => n + Math.log(mean(b.primary[k]) / mean(top.primary[k])), 0) / ks.length); };

// Affixes: secondaries. A prefix adds offense, a suffix defense or utility. Value at item level 1
// and 20 (linear between, on past 20). `from`: the item level it can first roll at. `cap`: the most it ever rolls.
export const AFFIXES = {
  weaponized: { kind: 'prefix', name: 'Weaponized', stat: 'damage', lo: 1, hi: 4, from: 1 },
  precise: { kind: 'prefix', name: 'Precise', stat: 'crit', lo: 3, hi: 5, from: 1 },
  calibrated: { kind: 'prefix', name: 'Calibrated', stat: 'accuracy', lo: 3, hi: 5, from: 1 },
  loaded: { kind: 'prefix', name: 'Loaded', stat: 'payload', lo: 0.5, hi: 1.7, from: 3 }, // Payload is flat: it lands on every helper hit and burn tick (1 to about 15, 2 by 25, 4 by 50)
  multithreaded: { kind: 'prefix', name: 'Multithreaded', stat: 'clock', lo: 6, hi: 10, from: 6 },
  brutal: { kind: 'prefix', name: 'Brutal', stat: 'critDamage', lo: 4, hi: 10, from: 8 },
  recursive: { kind: 'prefix', name: 'Recursive', stat: 'echo', lo: 4, hi: 8, from: 10 },
  bunker: { kind: 'suffix', name: 'of the Bunker', stat: 'signal', lo: 6, hi: 20, from: 1 },
  mending: { kind: 'suffix', name: 'of Mending', stat: 'regen', lo: 1.5, hi: 5, from: 1 }, // Regen over 5 cycles (STATS.regen.every)
  restoration: { kind: 'suffix', name: 'of Restoration', stat: 'restore', lo: 4, hi: 10, from: 3 }, // Restore is a percentage. It lands on every heal you cast.
  scavenger: { kind: 'suffix', name: 'of the Scavenger', stat: 'scavenge', lo: 3, hi: 6, cap: 10, from: 1 }, // magic find, and it costs the item's primaries (SCAVENGE_COST): 3 at 1, 6 at 20, 10 by about 45
  ghost: { kind: 'suffix', name: 'of the Ghost', stat: 'evasion', lo: 2, hi: 4, from: 3 },
  leeching: { kind: 'suffix', name: 'of Leeching', stat: 'leech', lo: 1, hi: 2, from: 5 },
  silence: { kind: 'suffix', name: 'of Silence', stat: 'stealth', lo: 6, hi: 10, from: 5 },
  beat: { kind: 'suffix', name: 'of the Beat', stat: 'sync', lo: 3, hi: 6, from: 7 },
  scrubbing: { kind: 'suffix', name: 'of Scrubbing', stat: 'sanitize', lo: 6, hi: 12, from: 8 },
  heap: { kind: 'suffix', name: 'of the Heap', stat: 'ram', lo: 1, hi: 1.5, cap: 2, from: 10 }, // RAM for your routines, paid in primaries (RAM_COST): 1, 2 from about level 30
};
// Rule affixes: every blue carries one minor rule and every yellow one major rule, written in the effect
// blocks uniques use (combat.mjs fxFire; content.mjs FX_WHEN, FX_IF, FX_DO). Each changes what a fight asks
// of you, most of them through the tells and the parts. value: [at item level 1, at 40], growing up to a
// quarter more past 40. of: the blue's name when it has no numeric suffix. The same rule twice in a
// loadout counts once, at its best value.
export const RULES = {
  // Minor (blues)
  'interrupt-handler': { tier: 'minor', name: 'Interrupt Handler', of: 'of Interrupts', fx: { when: 'hit', if: 'target-telling', do: 'damage%' }, value: [15, 25] },
  'signature-scan': { tier: 'minor', name: 'Signature Scan', of: 'of Signatures', fx: { when: 'hit', if: 'target-signature', do: 'damage%' }, value: [10, 20] },
  'null-deref': { tier: 'minor', name: 'Null Deref', of: 'of Pointers', fx: { when: 'hit', if: 'target-bare', do: 'damage+' }, value: [1, 6] },
  'safe-mode': { tier: 'minor', name: 'Safe Mode', of: 'of Safe Mode', fx: { when: 'struck', if: 'below-half', do: 'restore%', limit: 'fight' }, value: [3, 5] },
  'stack-canary': { tier: 'minor', name: 'Stack Canary', of: 'of Canaries', fx: { when: 'start', do: 'shield' }, value: [1, 6] },
  'exception-handler': { tier: 'minor', name: 'Exception Handler', of: 'of Exceptions', fx: { when: 'answer', do: 'shield' }, value: [1, 6] },
  'sticky-bit': { tier: 'minor', name: 'Sticky Bit', of: 'of Sticky Bits', fx: { when: 'custom', do: 'patch-slow' }, value: [1, 2] },
  'clock-skew': { tier: 'minor', name: 'Clock Skew', of: 'of Skew', fx: { when: 'hit', if: 'odd-cycle', do: 'crit%' }, value: [5, 10] },
  // Major (yellows)
  'abort-handler': { tier: 'major', name: 'Abort Handler', fx: { when: 'answer', do: 'heal' }, value: [4, 14] },
  'double-tap': { tier: 'major', name: 'Double Tap', fx: { when: 'always', do: 'tell-hits' } },
  'fork-on-break': { tier: 'major', name: 'Fork on Break', fx: { when: 'break', do: 'refund' }, value: [1, 2] },
  'daisy-chain': { tier: 'major', name: 'Daisy Chain', fx: { when: 'break', do: 'break-hit' }, value: [6, 16] },
  'read-only-mount': { tier: 'major', name: 'Read-only Mount', fx: { when: 'struck', if: 'below-half', do: 'halve', limit: 'fight' } },
  'race-window': { tier: 'major', name: 'Race Window', fx: { when: 'crit', do: 'refund-skill' } },
  'deep-inspection': { tier: 'major', name: 'Deep Inspection', fx: { when: 'hit', if: 'target-telling', do: 'damage%' }, value: [30, 45] },
  'clean-room': { tier: 'major', name: 'Clean Room', fx: { when: 'struck', do: 'crit-normal' } },
  // Skill rules: each changed how one skill of one class played, on the breach campaign, which is gone. They no longer
  // roll (rulePool); they stay so an item that carries one still reads. text(v): the rule's sentence.
  aftershock: { tier: 'minor', cls: 'breaker', skill: 'crack', name: 'Aftershock', of: 'of Aftershocks', value: [5, 12], text: (v) => `Crack also deals ${v} damage to the target for each ◆ it breaks.` },
  'zero-click': { tier: 'major', cls: 'breaker', skill: 'exploit', name: 'Zero Click', value: [4, 10], text: (v) => `Exploit also deals ${v} damage to every other part, and Exposes every part for 2 cycles.` },
  backpressure: { tier: 'minor', cls: 'bastion', skill: 'rate-limit', name: 'Backpressure', of: 'of Backpressure', text: () => 'Rate Limit also delays the target\'s next attack by 1 cycle.' },
  'reflective-acl': { tier: 'major', cls: 'bastion', skill: 'firewall', name: 'Reflective ACL', value: [100, 160], text: (v) => `Deals ${v}% of a hit back to the part that dealt it when your shield absorbs that whole hit.` },
  'long-poll': { tier: 'minor', cls: 'infiltrator', skill: 'keepalive', name: 'Long Poll', of: 'of Long Polling', text: () => 'Keepalive makes every burn on the target tick once more.' },
  'viral-load': { tier: 'major', cls: 'infiltrator', skill: 'inject', name: 'Viral Load', value: [2, 6], patch: (v) => ({ grow: v }), short: (v) => `Burn 20 ×4, +${v} a tick`, text: (v) => `Inject's burn deals ${v} more damage each time it ticks.` },
  snare: { tier: 'minor', cls: 'operator', skill: 'hook', name: 'Snare', of: 'of Snares', text: () => 'Hook also delays the target\'s next attack by 1 cycle.' },
  daemonize: { tier: 'major', cls: 'operator', skill: 'deploy', name: 'Daemonize', value: [8, 14], patch: (v) => ({ helper: v, ticks: 40 }), short: (v) => `Helper: ${v} until done`, text: (v) => `Deploy's helper deals ${v} damage each cycle and stays for the rest of the fight.` },
};
// Faction implicits: one fixed line an item from a faction carries (a feud runner's drop, its contracts' items, its
// Shop's sealed item, its servers' vaults; GAME_RULES.md "Items"), in that faction's mark and colour, on top of
// its primaries, affixes and rule. Never on a unique, a set piece or a Zero-day; a faction piece carries its own at
// IMPLICIT.piece times the number. Each is a small mechanic in its faction's voice, a minor rule's strength, written in
// effect blocks (faction-gear.mjs IMPLICIT_HOOKS runs the new kinds; a damage% block the engine's own). value: [at item
// level 1, at 40], a quarter more past 40 like the rules, no roll. The same faction's twice counts once, at its best
// (combat.mjs uniqueFx), so mixing factions is the build. half: a block at half the value. text(v): its tooltip line.
export const IMPLICITS = {
  // The insurer: a big hit is a claim, paid back two cycles later.
  halcyon: { name: 'Claims', fx: [{ when: 'struck', if: 'big-hit', over: 15, do: 'claim' }], value: [15, 30], text: (v) => `A hit that takes more than 15% of your max health is a claim: ${v}% of it is paid back two cycles later.` },
  // The assessors: a break appraises the next part to attack, its next hit shown, more damage to it until it breaks.
  kestrel: { name: 'Appraisal', fx: [{ when: 'break', do: 'appraise' }], value: [10, 20], text: (v) => `When you break a part, the next part to attack is appraised: its next hit shows, and you deal ${v}% more to it until it breaks.` },
  // The black budget: strong while untouched, fragile once hurt.
  glassjaw: { name: 'Glass Jaw', fx: [{ when: 'hit', if: 'above-75', do: 'damage%' }, { when: 'always', if: 'below-25', do: 'glass-taken%', half: true }], value: [8, 16], text: (v) => `Above 75% health you deal ${v}% more damage; below 25% you take ${Math.max(1, Math.round(v / 2))}% more.` },
  // The couriers: a clean line builds, and the first hit breaks it.
  lantern: { name: 'Clean Signal', fx: [{ when: 'cycle', do: 'clean-signal', stacks: 3 }], value: [3, 6], text: (v) => `Each cycle no attack lands on you, your skills deal ${v}% more, up to ${3 * v}%. An attack that lands clears it.` },
  // The choir: the same skill twice in a row, and the second carries a quieter copy.
  nullchoir: { name: 'Chorus', fx: [{ when: 'custom', do: 'chorus' }], value: [25, 40], text: (v) => `Using the same damaging skill twice in a row, the second also hits again for ${v}% of its damage.` },
};
export const IMPLICIT = { piece: 1.25 };
export const implicitValue = (f, level, mult = 1) => { const v = IMPLICITS[f]?.value; return v ? Math.max(1, Math.round((v[0] + (v[1] - v[0]) * Math.min(1.25, (Math.max(1, level) - 1) / 39)) * mult)) : 0; };
// An item with its faction's implicit (a rolled one or a chase protocol; uniques, set pieces and found Zero-days stay as they are).
export const withImplicit = (it, f) => (IMPLICITS[f] && it && !it.unique && (!it.zeroDay || ZERO_DAYS[it.zeroDay]?.chase) ? { ...it, implicit: f, implicitValue: implicitValue(f, it.level) } : it);
// The implicit's effect blocks, its value in (a half block at half), or [] for an item with none.
export const implicitFx = (it, v = it?.implicitValue) => (IMPLICITS[it?.implicit]?.fx || []).map((fx) => ({ ...fx, value: fx.half ? Math.max(1, Math.round(v / 2)) : v }));
// The rules a roll can carry: the general ones, and a class's skill rules when the roll names that class.
export const rulePool = (tier) => Object.keys(RULES).filter((k) => RULES[k].tier === tier && !RULES[k].skill);
// A rule's number at an item level (roll: 0–1, ±10%).
export const ruleValue = (id, level, roll = 0.5) => {
  const v = RULES[id]?.value;
  if (!v) return undefined;
  const t = Math.min(1.25, (Math.max(1, level) - 1) / 39);
  return Math.max(1, Math.round((v[0] + (v[1] - v[0]) * t) * (0.9 + 0.2 * roll)));
};
export const affixValue = (id, level, roll = 0.5) => {
  const a = AFFIXES[id], t = Math.max(0, (Math.max(1, level) - 1) / 19);
  const v = (a.lo + (a.hi - a.lo) * t) * (0.85 + 0.3 * roll);
  return Math.max(1, Math.min(a.cap ?? Infinity, Math.round(v))); // every stat is a whole number
};
const NAME_A = ['Ghost', 'Null', 'Black', 'Silent', 'Hollow', 'Iron', 'Glass', 'Static', 'Dead', 'Pale', 'Burnt', 'Cold', 'Feral', 'Rust', 'Neon', 'Grey'];
const NAME_B = { exploit: ['Fang', 'Needle', 'Spike', 'Wedge', 'Payload', 'Lance'], proxy: ['Veil', 'Lattice', 'Bastion', 'Shroud', 'Bulwark', 'Mesh'], shell: ['Den', 'Cradle', 'Hollow', 'Burrow', 'Root', 'Nest'], script: ['Loop', 'Hook', 'Thread', 'Whisper', 'Daemon', 'Trick'], implant: ['Seed', 'Heart', 'Core', 'Tick', 'Ghost', 'Knot'] };

// Rarity: D2 colours. `mult` scales the base's primaries; `affixes`: [min, max] numeric affixes; `rule`:
// the rule affix it carries (RULES). Protocols drop white or better: Scrap is for filters only.
export const RARITIES = {
  scrap: { name: 'Scrap', colour: 'grey', mult: 0.8, affixes: [0, 0], scrap: 1 }, // filters only (filters.mjs)
  stock: { name: 'Stock', colour: 'white', mult: 1, affixes: [0, 0], scrap: 2 },
  tuned: { name: 'Tuned', colour: 'blue', mult: 1.1, affixes: [0, 1], rule: 'minor', scrap: 3 },
  custom: { name: 'Custom', colour: 'yellow', mult: 1.2, affixes: [2, 4], rule: 'major', scrap: 5 },
  zeroday: { name: 'Zero-day', colour: 'gold', mult: 1.3, affixes: [0, 0], scrap: 10 },
  indemnified: { name: 'Indemnified', colour: 'orange', mult: 1.4, affixes: [2, 2], scrap: 10 },
};
export const RARITY_ORDER = ['scrap', 'stock', 'tuned', 'custom', 'zeroday', 'indemnified'];
// What deconstructing gives: salvage, code (the family it dropped from) and Exploits.
export const DECONSTRUCT = {
  scrap: { salvage: [1, 1], code: 0, exploit: 0 },
  stock: { salvage: [1, 2], code: 0, exploit: 0 },
  tuned: { salvage: [2, 3], code: 1, exploit: 0 },
  custom: { salvage: [5, 5], code: 2, exploit: 1 },
  zeroday: { salvage: [10, 10], code: 4, exploit: 3 },
  indemnified: { salvage: [10, 10], code: 4, exploit: 0 }, // bought at Halcyon's store: no Exploits back, or the store mints them
};

// Zero-day protocols: a Custom protocol plus one special effect. One of each per loadout.
// Found ready-made in deeper vaults (a .src file).
export const ZERO_DAYS = {
  rootkit: { name: 'Rootkit', effect: 'Your first hit in each fight ignores armor.' },
  'race-condition': { name: 'Race Condition', effect: 'Resets the cooldown of the first skill that misses in each fight.' },
  'buffer-overflow': { name: 'Buffer Overflow', effect: 'Makes your next hit a critical strike whenever you break a part.' },
  // Sold only by Halcyon Mutual (chase items: never found).
  deductible: { name: 'Deductible', effect: 'The first attack that lands on you in each fight deals no damage.', chase: true, group: 'survival' },
  subrogation: { name: 'Subrogation', effect: 'When a part hits you, your next skill hit on it deals double damage.', chase: true, group: 'offense' },
  'total-loss': { name: 'Total Loss', effect: 'When you break a part, deals damage to every other part equal to 25% of the broken part\'s max Integrity. Armor absorbs it as usual, and a part this breaks sets it off again.', chase: true, group: 'offense' },
  actuarial: { name: 'Actuarial Model', effect: 'Veiled parts cannot hide their attack timers from you.', chase: true, group: 'utility' },
  // The other hubs' chase lines (factions.mjs CHASE), each with its faction's implicit (chase.mjs runs their effects).
  failover: { name: 'Failover', effect: 'Once each fight, a hit that would take you under 25% health leaves you at 25%.', chase: true, slot: 'proxy', faction: 'kestrel' },
  escrow: { name: 'Escrow', effect: 'When you break a part, the damage past its last Integrity is held and added to your next hit.', chase: true, slot: 'exploit', faction: 'kestrel' },
  'cold-aisle': { name: 'Cold Aisle', effect: 'After you break a part, your cooldowns run twice as fast for 2 cycles.', chase: true, slot: 'implant', faction: 'kestrel' },
  'shell-company': { name: 'Shell Company', effect: 'The first hit each fight that would take you under 75% health deals half damage.', chase: true, slot: 'proxy', faction: 'glassjaw' },
  'black-budget': { name: 'Black Budget', effect: 'Above 75% health, your critical strikes deal 50% more damage.', chase: true, slot: 'exploit', faction: 'glassjaw' },
  'golden-parachute': { name: 'Golden Parachute', effect: 'Once each fight, falling under 25% health heals you to 50%.', chase: true, slot: 'implant', faction: 'glassjaw' },
  'carrier-wave': { name: 'Carrier Wave', effect: 'Clean Signal keeps its stacks through the first hit each fight.', chase: true, slot: 'script', faction: 'lantern' },
  'numbers-station': { name: 'Numbers Station', effect: 'At full Clean Signal, your next skill hit also hits every other part for the same damage, and spends the stacks.', chase: true, slot: 'exploit', faction: 'lantern' },
  'dead-air': { name: 'Dead Air', effect: 'Each cycle no attack reaches you, blocked or not, your cooldowns tick one extra cycle.', chase: true, slot: 'proxy', faction: 'lantern' },
  refrain: { name: 'Refrain', effect: 'Using the same skill twice in a row halves the second one\'s cooldown.', chase: true, slot: 'script', faction: 'nullchoir' },
  round: { name: 'Round', effect: 'Chorus\'s second hit also lands on another part.', chase: true, slot: 'exploit', faction: 'nullchoir' },
  crescendo: { name: 'Crescendo', effect: 'Each time you repeat the same skill in a row, it deals 15% more, up to 60%, until you use another.', chase: true, slot: 'implant', faction: 'nullchoir' },
};
// Each faction's name for its chase line (the rarity's name on the item; Halcyon's is Indemnified).
export const CHASE_LINE = { halcyon: 'Indemnified', kestrel: 'Bonded', glassjaw: 'Off-book', lantern: 'Broadcast', nullchoir: 'Unsigned' };
// A set piece names its set where a unique names its rarity (Diablo 2's way: *Catchment · Exploit*, not *Zero-day*).
export const rarityName = (it) => (it?.unique && SET_NAME[it.unique] ? SET_NAME[it.unique] : it?.tier === 'jackpot' ? 'Hall of Fame' : it?.rarity === 'indemnified' ? CHASE_LINE[ZERO_DAYS[it.zeroDay]?.faction || 'halcyon'] : RARITIES[it?.rarity]?.name || '');
// The colour an item shows in: a set piece (one listed in a set) in set green, whatever its rarity; the rest by rarity.
const SET_PIECES = new Set((SET_TEXT.sets || []).flatMap((x) => x.pieces || []));
const SET_NAME = Object.fromEntries((SET_TEXT.sets || []).flatMap((x) => (x.pieces || []).map((p) => [p, x.name])));
export const shownRarity = (it) => (it?.unique && SET_PIECES.has(it.unique) ? 'set' : it?.rarity);
export const FOUND_ZERO_DAYS = Object.keys(ZERO_DAYS).filter((z) => !ZERO_DAYS[z].chase);

// Drops: Diablo 2's tables (docs/loot-plan.md, D2-shaped). Each kill drops an item or nothing, then the item's quality
// rolls by who dropped it: trash at D2's normal-monster odds (a unique 1 in 380, a yellow 1 in 91, a blue 1 in 25),
// an elite or a ★ rare spawn at its champion odds (×4.6, never a white), a boss at ×12, one item (BOSS_LOOT in data.mjs).
// Quests (contracts, the storyline; Mapped and dead drops white or blue) pay what they say. lootsim.mjs checks it
// against `per`. Whites most, then blues, yellows, set pieces and uniques.
export const LOOT = {
  killsPerHour: 150, // real play: 10–15 seconds a mob and the walk between rooms (the pacing bot's own clock is far slower, about 7 on the long climb; bot.mjs keeps real play beside it); the System page shows yours
  // The targets from kills, at a real player's mix (about 132 trash, 12 elites, a Resident and half a named boss an
  // hour): a blue in about 35 kills (14 minutes), a yellow in about 300 (2 hours), a world gold under 1 in 2,500.
  per: { tuned: 35, custom: 300, zeroday: 2500 },
  // One kill's odds by what you killed. trash: a plain process, a SPRAWL stray, a home invader (an item 7% of kills).
  // elite: an elite, a guard, a mirror (an item 15% of kills, blue or better). rare: a ★ rare spawn (always an item,
  // blue or better). A gold is a unique that drops there (an elite's or a rare's: any world unique), else a yellow.
  odds: {
    trash: { stock: 0.066, tuned: 0.0028, custom: 0.00077, zeroday: 0.00018 },
    elite: { stock: 0, tuned: 0.141, custom: 0.0071, zeroday: 0.0018 },
    rare: { stock: 0, tuned: 0.94, custom: 0.048, zeroday: 0.012 },
  },
  trophy: 10000, // a strain's own unique: 1 in this many kills of that strain
  vault: { stock: 88.6, tuned: 11, custom: 0.4, zeroday: 0.03 }, // a vault's protocol (kit.bin), white or better: a treasure chest
  vaultKit: 0.5, // share of vaults holding a protocol (kit.bin)
  vaultTokens: 0.5, // share holding spare credits (tokens.dat: where blueprints and codebases were)
  vaultSource: 0.25, // share of layer-2+ vaults holding a Zero-day protocol (its .src)
  quest: 0.1, // a quest's item (a contract's bonus, the storyline) is a yellow this often, else a blue
  minor: 0.5, // a small reward's item (Mapped, a dead drop) is a blue this often, else a white
  rolls: { bounty: 2 }, // a contract's named target rolls twice (the best kept), the rest once (a Pit's folders roll again after: rogue.mjs)
  depthBonus: 0.25, // per old layer past the first (layerOf), on blue and yellow odds
};
// The two rarer unique tiers (docs/jackpots.md), a roll of their own on every kill (combat.mjs jackpotDrop): a head start
// on its floor and the next, a Hall of Fame on its floor and deeper. odds: one of a floor's pair, a kill; elite, boss: ×.
// deeper: a Hall of Fame's odds past its own floor. on: the sims switch it off (bot.mjs, roomsim.mjs, farmsim.mjs).
export const JACKPOT = {
  on: true,
  headstart: { odds: 1 / 1500, elite: 5, boss: 8, reach: 1 },
  jackpot: { odds: 1 / 40000, elite: 10, boss: 50, deeper: 0.1 },
};
// One roll's odds for a tier (trash, elite, rare).
export const lootOdds = (tier = 'trash') => LOOT.odds[tier] || LOOT.odds.trash;
// A target as minutes of real play, at LOOT.killsPerHour.
export const lootMinutes = (r) => Math.round((LOOT.per[r] / LOOT.killsPerHour) * 60);
// Scavenge is magic find, with diminishing returns: +50% Scavenge is +33% better odds.
export const magicFind = (scavenge) => { const x = Math.max(0, scavenge) / 100; return 1 + x / (1 + x); };
// And it costs stats, as magic find did in Diablo 2: a rolled item's primaries are 1% lower for each point of Scavenge
// it carries, at most 15% (rollItem). Uniques and set pieces keep theirs: they are the deliberate magic-find pieces.
export const SCAVENGE_COST = { per: 1, max: 15 };
export const scavengeCut = (scavenge) => Math.min(SCAVENGE_COST.max, Math.max(0, scavenge || 0) * SCAVENGE_COST.per);
// RAM is paid for the same way: a rolled item's primaries are 6% lower for each point, within the same 15% at most.
export const RAM_COST = { per: 6 };
export const statCut = (stats = {}) => Math.min(SCAVENGE_COST.max, scavengeCut(stats.scavenge) + Math.max(0, stats.ram || 0) * RAM_COST.per);
export const STASH_CAP = 40;
export const OVERFLOW_CAP = 10; // the overflow's tray (combat.mjs addItem): what doesn't fit the stash waits there, never scrapped
export const CRIT = { multiplier: 1.5 };
export const ECHO = { share: 0.5 }; // an echo hits for half

// A seeded random source (for things that must come out the same every time, like a vault's kit).
export function seeded(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pickWeighted = (rand, weights) => {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  let r = rand() * entries.reduce((n, [, w]) => n + w, 0);
  for (const [k, w] of entries) if ((r -= w) < 0) return k;
  return entries.at(-1)[0];
};
// A treasure chest's rarity (LOOT.vault).
export const vaultRarity = (rand) => pickWeighted(rand, LOOT.vault);
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

export function statValue(stat, level, mult, rand) {
  const st = STATS[stat];
  const raw = st.base * (st.flat ? power(level) : 1 + level / 25) * mult * (0.85 + 0.3 * rand());
  return Math.max(1, Math.round(raw));
}
const round = (stat, v) => Math.round(v); // every stat is a whole number
// The lift (data.mjs lift, docs/scaling.md): a flat number that meets power-scaled ones (damage, Integrity, heals, Block)
// is worked out on the level line, then × lift(its item level). It stays a flat number; it never becomes a share.
// RAM and Lead don't meet power, so they stay as they are.
export const grows = (k) => !!STATS[k]?.flat && k !== 'ram' && k !== 'lead';
// The rig's stats that carry what your level no longer gives (data.mjs gearFill): they're lifted and filled. Block and
// the server's stats are only lifted.
export const FILLS = new Set(['damage', 'critDamage', 'payload', 'signal', 'regen', 'leech']);
const up = (k, n, L) => (FILLS.has(k) ? filled(n, L) : lifted(n, L));
// Effect kinds whose value is a flat number (damage, healing, shield, burn growth), and those that add a stat.
const FLAT_FX = new Set(['damage+', 'heal', 'shield', 'break-hit', 'read-hit', 'burn-grow', 'slow-hit', 'break-frags']), STAT_FX = new Set(['stat+', 'stack', 'stat', 'buff']);
export const liftsFx = (fx) => !!fx && Number.isFinite(Number(fx.value)) && (FLAT_FX.has(fx.do) || (STAT_FX.has(fx.do) && grows(fx.stat)));
// An effect block at an item level: its flat value (and cap) lifted, and its written text with it. Others as they are.
export function liftFx(fx, level) {
  if (!liftsFx(fx)) return fx;
  const k = FLAT_FX.has(fx.do) ? 'damage' : fx.stat, v = up(k, Number(fx.value), level), out = { ...fx, value: v };
  if (Number.isFinite(fx.cap)) out.cap = up(k, fx.cap, level);
  if (typeof fx.text === 'string') out.text = fx.text.replace(new RegExp(`(^|[^\\d.])${fx.value}(?!\\d|\\.\\d)`), `$1${v}`);
  if (typeof out.text === 'string' && Number.isFinite(fx.cap)) out.text = out.text.replace(new RegExp(`up to ${fx.cap}(?!\\d|\\.\\d)`), `up to ${out.cap}`); // its cap, written in the text too
  return out;
}
// An item's flat stats and flat rule value, lifted at its level (rollItem, uniqueItem, curveRestore).
export function liftItem(it) {
  const L = Math.max(1, it.level || 1);
  for (const k of Object.keys(it.stats || {})) if (grows(k) && it.stats[k]) it.stats[k] = it.stats[k] < 0 ? -up(k, -it.stats[k], L) : up(k, it.stats[k], L);
  const fx = RULES[it.rule]?.fx;
  if (it.ruleValue && fx && liftsFx({ ...fx, value: it.ruleValue })) it.ruleValue = up(FLAT_FX.has(fx.do) ? 'damage' : fx.stat, it.ruleValue, L);
  return it;
}
// Worn gear keeps up: a loaded item counts at a level part of the way from its own to yours (CATCH_UP.gear of the gap,
// CATCH_UP.unique for a unique, a Zero-day or a set piece), so a good item lasts about ten levels. Never lower than its own.
export const CATCH_UP = { gear: 0.5, unique: 2 / 3 };
export const lasting = (it) => !!(it?.unique || it?.zeroDay || it?.rarity === 'zeroday' || it?.rarity === 'indemnified');
// A story reward (wick's Old Toolkit, the LOWLIGHT Badge, the Black Ledger) is handed to everyone, so it doesn't keep up.
const GIVEN = new Set((ITEM_TEXT.uniques || []).filter((u) => u.sources?.length && u.sources.every((x) => x.kind === 'story')).map((u) => u.id));
export const given = (it) => !!(it?.unique && GIVEN.has(it.unique));
export function wornLevel(it, you) {
  const L = Math.max(1, it?.level || 1);
  return you > L && !given(it) ? L + Math.round((you - L) * (lasting(it) ? CATCH_UP.unique : CATCH_UP.gear)) : L;
}
// How much a stat on a rolled item carries at an item level, on a mid roll: its base's primary and its affixes, lifted and
// filled as rollItem makes them (unrounded, so the ratio between two levels is smooth).
const upBy = (k, L) => (grows(k) ? lift(L) * (FILLS.has(k) ? gearFill(L) : 1) : 1);
function carried(it, k, L) {
  const b = BASES[it.base];
  let n = 0;
  const p = b?.primary?.[k];
  if (p !== undefined) n += (Array.isArray(p) ? (p[0] + p[1]) / 2 : p) * baseScale(it.base, L) * ITEM_SCALE.primary;
  for (const id of it.affixes || []) { const a = AFFIXES[id]; if (a?.stat === k) n += a.lo + (a.hi - a.lo) * Math.max(0, (Math.max(1, L) - 1) / 19); }
  return n * upBy(k, L);
}
// A rolled item's stats at a higher level, its rolls kept: each stat times what its base and affixes carry at L over its
// own level. A stat with nothing to scale by (an old save's) stays; a capped affix stays under its cap.
export function statsAtLevel(it, L) {
  const out = { ...it.stats }, L0 = Math.max(1, it.level || 1);
  if (!(L > L0) || !BASES[it.base]) return out;
  for (const [k, v] of Object.entries(it.stats || {})) {
    const a = carried(it, k, L0), b = carried(it, k, L);
    if (!v || !(a > 0) || !(b > 0)) continue;
    const cap = (it.affixes || []).map((id) => AFFIXES[id]).find((x) => x?.stat === k && x.cap !== undefined)?.cap;
    out[k] = round(k, v * (b / a));
    if (cap !== undefined && !BASES[it.base].primary?.[k]) out[k] = Math.min(Math.max(v, cap), out[k]);
  }
  return out;
}
// A blue's or yellow's rule number at a higher level: its roll kept, grown as ruleValue and the lift grow it.
export function ruleAtLevel(it, L) {
  const L0 = Math.max(1, it.level || 1), r = RULES[it.rule], v = it.ruleValue;
  if (!v || !r || !(L > L0)) return v;
  const fx = { ...r.fx, value: v }, k = FLAT_FX.has(fx.do) ? 'damage' : fx.stat;
  const lv = (x) => { const t = Math.min(1.25, (Math.max(1, x) - 1) / 39); return (r.value[0] + (r.value[1] - r.value[0]) * t) * (liftsFx(fx) ? upBy(k, x) : 1); };
  return Math.max(1, Math.round(v * (lv(L) / lv(L0))));
}
// Save v55 (step 2): a lifted item's filling stats and rule value × the fill at its level (the lift already in them).
// by: what to multiply by (v56, the floor tiers: the new fill over the one it was filled with).
function fillItem(it, by = gearFill) {
  const L = Math.max(1, it.level || 1), f = (n) => Math.max(1, Math.round(n * by(L)));
  for (const k of Object.keys(it.stats || {})) if (FILLS.has(k) && it.stats[k]) it.stats[k] = it.stats[k] < 0 ? -f(-it.stats[k]) : f(it.stats[k]);
  const fx = RULES[it.rule]?.fx;
  if (it.ruleValue && fx && liftsFx({ ...fx, value: it.ruleValue }) && (FLAT_FX.has(fx.do) || FILLS.has(fx.stat))) it.ruleValue = f(it.ruleValue);
}
// What a base's listed primaries are multiplied by at an item level (before ITEM_SCALE and rarity): its mix at the
// size of the slot's last base, the size that base had at the level cap (grown 4% a level from its own), along ITEM_CURVE.
// On the level line: liftItem lifts it.
export const baseScale = (baseId, level) => { const b = BASES[baseId], top = lastBase(b.slot); return (line(ITEM_CURVE.top) / line(top.level)) / sizeOf(b) * (itemPower(level) / itemPower(ITEM_CURVE.top)); };
// A base's primaries at an item level, times a multiplier (rarity), each rolled ±10%.
export function primaries(baseId, level, mult, rand) {
  const b = BASES[baseId], k = baseScale(baseId, level) * ITEM_SCALE.primary, out = {};
  for (const [stat, v] of Object.entries(b.primary)) {
    const x = Array.isArray(v) ? v[0] + (v[1] - v[0]) * rand() : v * (0.9 + 0.2 * rand());
    out[stat] = round(stat, x * k * mult) || 1;
  }
  return out;
}
const addStats = (into, more) => { for (const [k, v] of Object.entries(more || {})) into[k] = round(k, (into[k] || 0) + v); return into; };

// Roll one item. opts: level, rarity (or source: 'vault'), slot (or legacy group), stat (an
// affix it must have), zeroDay (a found or Halcyon Zero-day).
export function rollItem(rand, opts = {}) {
  const level = Math.max(1, opts.level || 1);
  let zeroDay = opts.zeroDay || null;
  let rarity = opts.rarity || (opts.source === 'vault' ? pickWeighted(rand, LOOT.vault) : 'stock');
  if (rarity === 'scrap') rarity = 'stock'; // no grey protocols
  if (rarity === 'zeroday' && !zeroDay) rarity = 'custom'; // a random gold is a unique: see uniqueItem
  if (zeroDay) rarity = ZERO_DAYS[zeroDay].chase ? 'indemnified' : 'zeroday';
  const r = RARITIES[rarity];
  const zSlot = zeroDay ? ZERO_DAYS[zeroDay].slot || OLD_SLOT[ZERO_DAYS[zeroDay].group] || 'script' : null;
  const slot = SLOTS[opts.slot] ? opts.slot : OLD_SLOT[opts.group] || (SLOTS[opts.group] ? opts.group : null) || zSlot || pick(rand, ['exploit', 'proxy', 'shell', 'script', ...(level >= 15 ? ['implant'] : [])]);
  const base = baseFor(slot, level) || baseFor(slot === 'implant' ? 'script' : slot, level) || 'proof-of-concept';
  const prim = primaries(base, level, r.mult, rand), stats = { ...prim };
  // Affixes: at most one prefix and one suffix on a blue, up to three of each on a yellow.
  const affixes = [];
  const pool = Object.keys(AFFIXES).filter((k) => AFFIXES[k].from <= level);
  const want = opts.stat ? AFFIX_FOR[opts.stat] : null;
  if (want && AFFIXES[want].from > level) pool.push(want);
  let n = r.affixes[0] + Math.floor(rand() * (r.affixes[1] - r.affixes[0] + 1));
  if (want && n < 1) n = 1;
  const cap = rarity === 'custom' ? 3 : 1;
  const count = { prefix: 0, suffix: 0 };
  const take = (id) => { affixes.push(id); count[AFFIXES[id].kind]++; addStats(stats, { [AFFIXES[id].stat]: affixValue(id, level, rand()) }); };
  if (want) take(want);
  while (affixes.length < n) {
    const ok = pool.filter((k) => !affixes.includes(k) && count[AFFIXES[k].kind] < cap);
    if (!ok.length) break;
    take(pick(rand, ok));
  }
  // Scavenge and RAM cost the base's primaries (SCAVENGE_COST, RAM_COST), so the tooltip shows the lower numbers. An
  // affix's own stat keeps its roll.
  const cut = statCut(stats);
  if (cut) for (const [k, v] of Object.entries(prim)) stats[k] -= v - Math.max(1, Math.round((v * (100 - cut)) / 100));
  // Its rule: a minor one on a blue, a major one on a yellow (RULES).
  const tier = !zeroDay && r.rule;
  const rule = tier ? pick(rand, rulePool(tier)) : null;
  const ruleVal = rule ? ruleValue(rule, level, rand()) : undefined;
  const pre = affixes.map((a) => AFFIXES[a]).find((a) => a.kind === 'prefix'), suf = affixes.map((a) => AFFIXES[a]).find((a) => a.kind === 'suffix');
  const name = zeroDay ? ZERO_DAYS[zeroDay].name
    : rarity === 'custom' ? `${pick(rand, NAME_A)} ${pick(rand, NAME_B[slot] || NAME_B.script)}`
    : [pre?.name, BASES[base].name, suf?.name || (rule && RULES[rule].of)].filter(Boolean).join(' ');
  const it = liftItem({ kind: 'protocol', side: 'hacker', group: slot, base, rarity, level, stats, affixes, zeroDay, unique: null, name, ...(rule ? { rule, ...(ruleVal ? { ruleValue: ruleVal } : {}) } : {}) });
  return opts.faction ? withImplicit(it, opts.faction) : it; // faction: its implicit (IMPLICITS)
}
// Which affix carries a stat (for compiling a chosen stat).
export const AFFIX_FOR = Object.fromEntries(Object.entries(AFFIXES).map(([id, a]) => [a.stat, id]));
// The stat a player chasing `chase` (a subclass's list, data.mjs SUBS) wants on their i-th protocol: the
// list in turn, one per slot. Only a rarity with affixes can carry one (a white has none).
export const chaseStat = (chase, i, rarity) => (RARITIES[rarity]?.affixes[1] && chase?.length ? chase[i % chase.length] : undefined);

// A named unique (content/items.mjs) at an item level. Each primary is the higher of two numbers: the
// best base of its slot at that level times ITEM_SCALE.uniqueBase (a yellow's), or its own listed number
// grown from its own level. So a unique keeps up with what drops beside it through its level band. A
// listed stat the base doesn't carry comes along at its own number, secondaries as written, and the
// downside in full.
// raw: its stats before the floor (floorToYellow), for tests of what its data carries.
export function uniqueItem(u, level, rand, { raw = false } = {}) {
  const L = Math.max(u.level, level || u.level);
  const k = line(L) / line(u.level); // on the level line: liftItem lifts it
  const stats = {};
  const q = ITEM_SCALE.unique;
  const slot = BASES[u.base]?.slot || 'script';
  const best = baseFor(slot, L) || u.base;
  const fromBase = BASES[best] ? primaries(best, L, ITEM_SCALE.uniqueBase, rand) : {};
  for (const [stat, v] of Object.entries(u.primary || {})) stats[stat] = round(stat, (Array.isArray(v) ? v[0] + (v[1] - v[0]) * rand() : v) * k * q) || 1;
  for (const [stat, v] of Object.entries(fromBase)) stats[stat] = Math.max(stats[stat] || 0, v);
  for (const [stat, v] of Object.entries(u.secondary || {})) addStats(stats, { [stat]: Math.max(1, round(stat, (Array.isArray(v) ? v[0] + (v[1] - v[0]) * rand() : v) * q)) });
  addStats(stats, u.downside);
  const own = u.faction && IMPLICITS[u.faction] ? { implicit: u.faction, implicitValue: implicitValue(u.faction, L, IMPLICIT.piece) } : {}; // a faction piece: its faction's implicit, stronger
  const it = liftItem({ kind: 'protocol', side: 'hacker', group: slot, base: best, rarity: 'zeroday', level: L, stats, affixes: [], zeroDay: null, unique: u.id, name: u.name, ...own, ...(u.tier ? { tier: u.tier } : {}) }); // tier: a jackpot or a head start (docs/jackpots.md)
  return raw ? it : floorToYellow(it);
}
// A good yellow's stat score at a level, by slot (levels 1–50 in order): the top quarter of 400 seeded yellows (rollItem,
// their primaries and 2–4 affixes), each combat stat over its base (statScore). A
// table so it costs nothing in play; items.test.mjs rolls the yellows again and fails when they move.
export const GOOD_YELLOW = {
  exploit: [4, 4.35, 4.75, 5.27, 5.8, 6.43, 7.97, 10.6, 13, 14.9, 16.9, 19.3, 21.1, 23.4, 26.6, 30, 34.3, 38.7, 44.0, 50.4, 58.0, 64.9, 72.6, 81.5, 91.8, 103, 114, 128, 141, 156, 172, 192, 211, 234, 257, 285, 314, 348, 384, 424, 464, 514, 567, 624, 687, 751, 819, 910, 991, 1090],
  proxy: [4.35, 4.65, 5.03, 5.4, 6.5, 6.8, 8.4, 10.9, 13.2, 14.6, 15.5, 17.2, 19, 20.9, 23.6, 26.1, 30.9, 34.4, 39.3, 45.0, 51.8, 58.1, 64.4, 71.3, 79.3, 88.6, 97.9, 109, 121, 134, 147, 163, 179, 203, 223, 247, 276, 304, 335, 368, 406, 438, 481, 529, 579, 637, 695, 760, 837, 914],
  shell: [4.03, 4.3, 4.77, 5.12, 5.8, 6.1, 7.55, 9.72, 11.5, 12.8, 15.0, 16.5, 18.2, 19.9, 22.4, 25.0, 28.6, 32.4, 37.2, 42.6, 48.4, 53.5, 60.8, 66.8, 73.9, 84.3, 94.2, 103, 115, 126, 139, 154, 171, 188, 207, 229, 248, 278, 304, 336, 370, 402, 442, 485, 531, 582, 639, 700, 763, 837],
  script: [4.18, 4.33, 4.77, 5.03, 5.93, 6.13, 7.8, 10.5, 12.2, 13.9, 16.4, 18.5, 21.1, 23.1, 26.9, 29.7, 34.0, 38.3, 43.6, 49.8, 56.1, 64.4, 73.2, 81.7, 90.3, 102, 111, 125, 140, 153, 169, 187, 208, 229, 252, 279, 309, 343, 375, 416, 456, 499, 549, 605, 660, 727, 796, 881, 965, 1050],
  implant: [4.18, 4.33, 4.77, 5.03, 5.93, 6.13, 7.8, 10.5, 12.2, 13.9, 16.4, 18.5, 21.1, 23.1, 17.1, 18.5, 21.3, 24.6, 28.4, 32.7, 36.8, 41.2, 45.0, 50.2, 56.5, 61.9, 67.3, 73.5, 81.7, 88.5, 97.5, 108, 121, 131, 145, 159, 180, 201, 220, 238, 262, 286, 310, 342, 370, 406, 441, 483, 526, 579],
};
const NON_COMBAT = new Set(['scavenge', 'ram', 'lead']); // the floor weighs what fights with you
export const statScore = (st) => Object.entries(st || {}).reduce((n, [k, v]) => n + (STATS[k]?.base && v > 0 && !NON_COMBAT.has(k) ? v / STATS[k].base : 0), 0);
export const goodYellow = (L, slot) => { const t = GOOD_YELLOW[slot] || GOOD_YELLOW.script; return t[Math.min(t.length, Math.max(1, Math.round(L || 1))) - 1]; };
// A unique's stats come to at least a good yellow's at its level and slot, its effect on top, so every unique is a little
// stronger than a yellow (docs/loot-plan.md). A set piece keeps its own rule (about a good blue). It only ever raises.
// A jackpot or a head start (its tier, docs/jackpots.md) lands on its multiple of a good yellow, up or down: floored, then
// its finest stat a point at a time until it is there. Within TIER_MULT.near it is left alone, so it is safe to run twice.
export const TIER_MULT = { headstart: 1.5, jackpot: 1.3, near: 0.02 };
export function floorToYellow(it) {
  if (!it?.unique || SET_PIECES.has(it.unique) || !it.stats) return it;
  const k = TIER_MULT[it.tier] || 1, want = goodYellow(it.level, BASES[it.base]?.slot || it.group) * k, have = statScore(it.stats);
  if (!(have > 0)) return it;
  if (k === 1) {
    if (have >= want) return it;
    const f = want / have;
    for (const key of Object.keys(it.stats)) if (it.stats[key] > 0) it.stats[key] = Math.ceil(it.stats[key] * f); // up, so small numbers clear it
    return it;
  }
  if (Math.abs(have / want - 1) <= TIER_MULT.near) return it;
  const f = want / have, keys = Object.keys(it.stats).filter((key) => it.stats[key] > 0 && STATS[key]?.base && !NON_COMBAT.has(key));
  for (const key of keys) it.stats[key] = Math.max(1, Math.floor(it.stats[key] * f));
  const fine = keys.sort((a, b) => STATS[b].base - STATS[a].base)[0];
  while (fine && statScore(it.stats) < want) it.stats[fine]++;
  return it;
}
// The uniques you hold come up to that floor too (it only raises, so it is safe on every load).
export function uniqueFloorRestore(s) {
  for (const it of s.stash || []) floorToYellow(it);
  for (const f of s.run?.pack || []) if (f?.item) floorToYellow(f.item);
}

// An owned unique's stats at a higher level, its rolls kept: each stat times what the unique carries at L over what it
// carries at its own level (sets.mjs rebasedStats: a set piece rebased onto a newer piece of its set). A stat it gains there comes at L's number.
const mid = () => 0.5;
export function statsAt(u, it, L) {
  const at = uniqueItem(u, it.level, mid).stats, up = uniqueItem(u, L, mid).stats, out = { ...it.stats };
  for (const [k, v] of Object.entries(it.stats || {})) if (v && at[k] && up[k]) out[k] = round(k, v * (up[k] / at[k]));
  for (const [k, v] of Object.entries(up)) if (!(k in out)) out[k] = v;
  return out;
}

// Save v44: whole-number stats. Regen counts over 5 cycles now (STATS.regen.every), so every Regen on a protocol or a
// filter is five times what it was; Payload is flat, so an old percentage becomes what it added to a typical tick at the
// item's level (pct/100 of a 12 tick, which keeps half the level growth: 12 × (1 + 2% a level)), the same rule the
// bases, the Loaded affix and the uniques were converted by. Any other stat left with a decimal is rounded. It walks the
// whole save (the stash, the pack, a breach's draft, a thread's offer, the market), and reads nothing outside it.
export function statsRestore(s, was) {
  if (!(was < 44)) return;
  const whole = (v) => (v < 0 ? Math.min(-1, Math.round(v)) : Math.max(1, Math.round(v)));
  const seen = new Set();
  const walk = (x) => {
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    const st = (x.kind === 'protocol' || x.kind === 'filter') && x.stats && typeof x.stats === 'object' ? x.stats : null;
    if (st) {
      if (typeof st.regen === 'number' && st.regen) st.regen = whole(st.regen * 5);
      if (x.kind === 'protocol' && typeof st.payload === 'number' && st.payload) st.payload = whole((st.payload / 100) * 12 * (1 + 0.02 * (Math.max(1, x.level || 1) - 1)));
      for (const k of Object.keys(st)) if (typeof st[k] === 'number' && st[k] && !Number.isInteger(st[k])) st[k] = whole(st[k]);
      return;
    }
    for (const v of Array.isArray(x) ? x : Object.values(x)) walk(v);
  };
  walk(s);
}

// The compounding curve (docs/scaling.md): an older save's items carry stats rolled on the level line. Each protocol's
// flat stats and flat rule value are lifted at its item level once. Keyed on the
// field: s.curve marks a save whose items are on the curve (fresh saves start with it).
// The fill before the floor tiers (save v56: s.curve 3 refills an item filled on it, × the new fill over this).
const FILL_V55 = [[6, 1], [10, 1.46], [15, 1.67], [25, 1.77], [30, 1.66], [40, 1.6], [50, 1.52]];
// The floor tiers' fill (v56 to v67): a step a floor, drifting down inside it. Save v68 (s.curve 4) refills on the smooth one.
const FILL_V56 = [[6, 1], [7, 2.2], [12, 1.45], [15, 1.75], [25, 1.95], [30, 1.66], [37, 1.6], [42, 1.35], [50, 1.25]];
const tierV56 = (L) => { const f = floorFor(L); return f < 2 ? 1 : 1.25 ** (f - 1) * 0.94 ** (L - bandOf(f)[0]); };
const fillV56 = (L) => runLate(L, FILL_V56) * tierV56(L);
const refill = (L) => gearFill(L) / runLate(L, FILL_V55);
const smooth = (L) => gearFill(L) / fillV56(L);
export function curveRestore(s) {
  if (s.curve >= 4) return;
  const was = s.curve || 0;
  const seen = new Set();
  const walk = (x) => {
    if (!x || typeof x !== 'object' || seen.has(x)) return;
    seen.add(x);
    // filled on the tiers (v56): refilled smooth; filled (v55): refilled smooth from there; lifted (v54): filled
    if (x.kind === 'protocol' && x.stats && typeof x.stats === 'object') return void (was >= 3 ? fillItem(x, smooth) : was >= 2 ? fillItem(x, refill) : was ? fillItem(x) : liftItem(x));
    for (const v of Array.isArray(x) ? x : Object.values(x)) walk(v);
  };
  walk(s);
  s.curve = 4;
}

// "+6% Damage · +2% Crit"
export const fmtStat = (k, v) => `${Math.round(v)}${STATS[k].unit}`; // whole numbers only
export const statLine = (stats) => Object.entries(stats).filter(([k]) => STATS[k]).map(([k, v]) => `${v < 0 ? '−' + fmtStat(k, -v) : '+' + fmtStat(k, v)} ${STATS[k].name}`).join(' · ');
// The level an item loads from: CONFIG.gearReq under its own, so a reward a level or two over you loads at once and
// gear from far deeper waits for you.
export const reqLevel = (item) => Math.max(1, (item?.level || 1) - CONFIG.gearReq);
// Whether this save's hacker can load it.
export const meetsReq = (s, item, level) => level >= reqLevel(item);
export const itemLabel = (item) => `${item.name} v${item.level}`;

// ---------- code materials ----------
// Each virus family's servers give their own code; Exploits are rare. Salvage stays generic.
export const MATERIALS = {
  cipher: { name: 'Cipher code', short: 'Cipher', family: 'ransomware' },
  worm: { name: 'Worm code', short: 'Worm', family: 'worm' },
  kernel: { name: 'Kernel code', short: 'Kernel', family: 'ghostroot' },
  exploit: { name: 'Exploits', short: 'Exploits', family: null },
};
// The later families give their crews' code: the Cryptominer, the Wiper and the Logic Bomb cipher, the Trojan and the Botnet worm.
const CODE_ALSO = { trojan: 'worm', adware: 'worm', scareware: 'kernel', cryptominer: 'cipher', wiper: 'cipher', botnet: 'worm', logicbomb: 'cipher' };
export const codeOf = (family) => Object.keys(MATERIALS).find((k) => MATERIALS[k].family === family) || CODE_ALSO[family] || null;
// How much code a kill drops (1 at level 1, 6 at 50); guards give half again; vault caches more.
export const codeDrop = (level) => 1 + Math.floor(Math.max(1, level) / 10);
export const EXPLOIT_CHANCE = { home: 0.04, elite: 0.08, guard: 0.12 }; // a kill's Exploit: elites and guard posts pay them (docs/pays.md)
export const vaultCode = (level) => 12 + Math.floor(Math.max(1, level) / 2);

// ---------- services (retired) ----------
// Services went with outposts in R2 (GAME_RULES.md "Sockets and programs"): a save that ran one got what it cost back (sockets.mjs
// retireOutposts). SERVICES stays, empty, for the old saves' migrations that still read it.
export const SERVICES = {};
export const SERVICE_SOURCES = [];

