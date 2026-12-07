# Tells and the class kits: an audit

**Status.** For the designer's decisions, line by line. Nothing here is built; the interrupt-only switch on
`wip/interrupt-only` (`?proto=interrupt`) is the playtest.

## The rule (the designer, December 2026)

- **A tell is answered by an interrupt**: SIGINT, or a cut (damage across a part's 50% or 25% tick on the cycle its
  move is due). That's the extra depth, the same for every class, as in WoW.
- **A kit works with no tells at all.** Its identity and its loop stand alone, against a virus that never tells.
- **Tell help is optional.** A few skills are worth slotting against a virus with many tells. They are specialists
  (docs/kits.md 1.1), never core rotation, and a class carries one at most.

## How to read the tables

Each subclass gets its fantasy and its loop, then every skill and talent that touches tells today, with a proposal:

| Proposal | Means |
|---|---|
| **Keep** | Works without tells; a tell rider is a small bonus or a part rule. |
| **Drop rider** | Keep the skill, cut the clause that answers a tell. |
| **Optional** | Stays a tell answer, as the class's one slot-in for tell-heavy fights. Off the `rotation` preset. |
| **Rework** | Its main job was a tell. A new job from the class's own loop is proposed. |

Part rules (locks, wards, Tripwires, loud parts, twins, healers, the Echo, a Decoy) are a virus's rules, not tells,
and stay out of scope. Talents that fire on a **cut** stay: a cut is the shared interrupt working on any move.

## Breaker

### Demolitionist

**Fantasy:** demolition. **Loop:** strip armor, break the part, spill the rest onto the next (Overkill, Momentum).

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Backfire | Detonates a charge inside its part | **Optional**: the Breaker's tell slot-in. Off `rotation`. |
| Thermal Runaway | Each tick counts as a hit on a cast | **Drop rider**. |
| Bit Rot | A seal it lands while rotting fails | **Keep**: stripping beats a seal anyway (see Open questions). |
| Shock Front (tier 2) | Strips a part when you answer its tell | **Rework**: strips every ◆ on the next part when Shatter breaks one. |

### Overclocker

**Fantasy:** running hot. **Loop:** bank Momentum, spend it on one huge hit, take more damage while you hold it.

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Segfault | ×3 on a part winding up a charge | **Rework**: an execute, ×3 on a part under 30%. |
| Overvolt | Two hits that each count against a tell | **Rework**: two hits; the second gives a Momentum stack. |
| Clock Glitch (tier 2) | 2 stacks when you answer a tell | **Rework**: 2 stacks when Thermal Throttle breaks a part. |

## Bastion

### Warden

**Fantasy:** the wall that hits back. **Loop:** take hits, store them, return them (Grudge, Blowback, Retaliate).

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Suspend | Drains a charge | **Drop rider**: it still delays any attack 2 cycles. |
| Quarantine | Stops a cast | **Optional**: the Bastion's slot-in, a second interrupt for casts. |
| Bulkhead | Charged attacks deal a quarter | **Keep**: a big hit is a big hit. |
| Flow Control (tier 2) | Lights Retaliate when you answer a tell | **Rework**: lights Retaliate when Blowback fires. |

### Sysop

**Fantasy:** the medic. **Loop:** hit to heal, keep everyone topped up, undo the worst blow.

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Heartbeat | Charged attacks deal 25% less | **Keep**. |
| Rollback | Alone, undoes a cast that just compiled | **Rework** the solo rider: alone, also shields what it healed. |
| Revoke | Stops a Self-Update cast | **Drop rider**: it still stops heals and patches (a part rule). |
| Clean Slate (tier 3) | Next heal +50% when you answer a tell | **Rework**: next heal +50% after Maintenance Window ends. |

## Infiltrator

### Payload

**Fantasy:** plague. **Loop:** infect one part, spread it to all, cash every burn in at once.

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Fuzz | Counts as two hits on a tell | **Optional**: the Infiltrator's slot-in, it stops a cast as an interrupt does. |
| IRQ Storm | Calls off a charge on a burning part | **Drop rider**: it still ticks every burn at once. |
| IRQ Chain (tier 6) | Readies IRQ Storm when you answer a tell | **Rework**: readies IRQ Storm when a burning part breaks. |

### Phantom

**Fantasy:** the assassin. **Loop:** a crit on every part's first hit, then evade and punish the opening.

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Backstab | Sure crit on a part busy with a tell; counts as the answer | **Rework**: sure crit on a part that attacks this cycle (timing, no tell). |
| Timing Attack (tier 2) | Lights Opening when you answer a tell | **Rework**: lights Opening when Backstab crits. |

## Operator

### Herder

**Fantasy:** the swarm. **Loop:** flood the board with helpers, then cash them in at once.

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Kill Switch | Its hits call off a charge | **Keep**: that's a cut, which stays for everyone. |
| Watchdog Reset (tier 4) | Helpers last longer when you answer a tell | **Rework**: helpers last a cycle longer when Kill Switch breaks a part. |

### Hijacker

**Fantasy:** turning the virus on itself. **Loop:** plant footholds, spend them to make its parts hit each other.
Today the fantasy rides tells, but every skill but Hijack already works on plain attacks, so it survives.

| Skill or talent | Tell job today | Proposal |
|---|---|---|
| Hijack | Steals a charge or a cast | **Rework**: the part's next attack, any attack, lands on another part at full. |
| Jam | A charge loses its charge | **Drop rider**: it still delays the attack with a foothold. |
| Replay | A charged hit plays back up to 80 | **Keep**: it reads the attack, tell or not. |
| Reroute | Two helpers stop a cast | **Optional**: the Operator's slot-in. |
| Rebroadcast (tier 2) | Readies Replay when you answer a tell | **Rework**: readies Replay when a hijacked hit breaks a part. |
| Double Agent (tier 2) | Hijack takes two tells | **Keep**: with the rework it takes the next two attacks. |

## The count

| Proposal | Skills | Talents |
|---|---:|---:|
| Keep | 5 | 1 |
| Drop rider | 5 | 0 |
| Optional | 4 | 0 |
| Rework | 5 | 8 |

One slot-in a class: Backfire, Quarantine, Fuzz, Reroute.

## Open questions

1. **Seals and the Mimic.** Neither is an attack to interrupt: a seal is answered by stripping armor, the Mimic by
   choosing what to fire on its beat. Are they tells, or part rules? As part rules they stay as they are, and Bit Rot
   and Cache Poison keep their seal riders.
2. **Charges before level 17.** SIGINT cuts only casts below 17; a charge there falls to a cut. Is that enough, or
   does SIGINT cut charges from level 10?
3. **One SIGINT.** With every class on one interrupt with an 8-cycle cooldown, do elites and bosses keep their tell
   counts, or come down a step?
4. **Gear that pays on an answer** (docs/item-builds.md *Read the room*: Sampler, Ctrl-C, Tide Table, Sideband). It
   reads as "pays on an interrupt", which fits the rule. Keep?
5. **Demolitionist and Herder.** Their loops are the thinnest with tells out. Each wants a stronger fantasy beat of
   its own, a separate pass after this one.

## After the decisions

The changes land in one session, alone (combat rules): the kit edits, `rotation` presets without the slot-ins, the
planner taught only enough to keep the balance tests green, then GAME_RULES.md, docs/subclasses/ and the guides.
