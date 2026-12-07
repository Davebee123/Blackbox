# Demolitionist and Herder: a fantasy pass

**Status.** Proposals for the designer to decide line by line; nothing built. Follows docs/tell-audit.md (decision 5)
and assumes its decided kit edits. Each new mechanic is prototyped as an applet and shown before it is built.

**The ask.** A fantasy that stands alone: no tells, no other class's statuses, no gear needed. Built from procs (one
ability firing when another does something) and statuses on a part for some cycles. Diablo 2 and WoW as the North Star.

| Proposal | Means |
|---|---|
| **Keep** | Unchanged. |
| **Proc** | Unchanged, plus a rider that feeds the new loop. |
| **Rework** | A new job in the new loop. |

## Demolitionist: *bring the building down*

**Why it's thin.** The loop needs armor: on a bare virus Shatter never lights and Crack, Shaped Charge and Fork Bomb
idle. The rest (Logic Bomb, rm -rf, Chain Reaction, Bit Rot) are loose area buttons that don't feed each other.

**Fantasy.** A demolition engineer: load a structure until it buckles, wire it, and let the collapse take the rest.
D2: Amplify Damage into Corpse Explosion. WoW: Sunder Armor's five stacks into Colossus Smash; Sweeping Strikes.

**Loop.** **Stress → Buckle → Blow.** Stack Stress on parts, Buckle them, Shatter the Buckled part, and its break
(Wired, Overkill) stresses the next. Armor speeds it up; it isn't needed.

### New statuses

| Status | Rule | Tooltip draft |
|---|---|---|
| **Stress** | Stacks to 3 on a part, gone 3 cycles after the last stack. The third Buckles it. | *Stress. Status. At 3 stacks the part Buckles. ▸ Fades 3 cycles after the last stack.* |
| **Buckled** | 2 cycles: every ◆ gone, no patching, +20% damage from you, Shatter lit on it. | *Buckled. Status. Loses every ◆ and takes 20% more damage from you for 2 cycles. ▸ Shatter is lit on it.* |

Wired (Chain Reaction) stays as it is and becomes the loop's third beat.

### Edge and skills

| Today | Proposal | Change |
|---|---|---|
| **Overkill** (edge): leftover damage spills onto the next part, up to 20 | **Proc**: the spill carries the broken part's Stress onto the next part. | The collapse walks. |
| Shatter: 38 to the part whose last ◆ you broke; shards 12 to bare parts; lit 1 cycle | **Proc**: also lit on a Buckled part. Its shards give 1 Stress to every part they hit. | Works on a bare virus. |
| Shaped Charge: every ◆; next attack a cycle sooner; 30 to a bare part | **Rework**: Buckles the part outright, armored or not. Keeps the cost. | The one-button Buckle. |
| Fork Bomb: 3 ◆ off armored parts, 16 to bare, fragments ×3 | **Proc**: 1 Stress on every part. | Area setup. |
| Debris Field: each ◆ you break shields 5, up to 30 | **Proc**: each Stress you apply shields 5 too. | Works on a bare virus. |
| Thermal Runaway: 4/8/12/16 burn (cast rider dropped) | **Proc**: its ticks deal double on a Buckled part. | Burn into the window. |
| Backfire (the audit's slot-in) | **Keep**, plus: 25 becomes 50 on a Buckled part. | A plain use against no tells. |
| Logic Bomb: 50 and 20 to all after 2 cycles | **Proc**: its blast gives 1 Stress to every part. | Feeds the next Buckle. |
| rm -rf: 2 cycles, your hits deal half to every other part | **Proc**: during it, each Stress you apply lands on every part. | Sweeping Strikes. |
| Chain Reaction: wires 3 cycles, blows 30 on others when it breaks | **Proc**: a Buckle on a part Wires it for 2 cycles. Its blast gives 1 Stress to what it hits. | Corpse Explosion: breaks chain. |
| Bit Rot: rots 4 cycles, +20% from you, −1 ◆ a turn, seals fail | **Proc**: also 1 Stress after each of your turns. | The single-target Buckle clock. |
| Zero-day | **Keep**. | |

### Talents (only the rows that change)

| Talent | Today | Proposal |
|---|---|---|
| Splintering (1) | Shatter's shards break 2 ◆ on armored parts | **Proc**: shards give 2 Stress. |
| Exposed Wiring (1) | A break Exposes the next attacker | **Rework**: a break Buckles the next part if it holds 2 Stress. |
| Shock Front (2) | The audit's: strips every ◆ on the next part when Shatter breaks one | **Rework**: a Buckle gives 1 Stress to every other part. |
| Crumple Zone (4) | Charges deal 20% less (a tell answer) | **Rework**: Buckled parts deal 20% less. |
| Ring Circuit (5) | Chain Reaction wires every part | **Keep**: with the Buckle wire it's the chain build. |
| Structural Failure (cap) | A break strips 1 ◆ (2 ◆) off every other part | **Proc**: or 1 (2) Stress on a bare one. |

**Rotation, after.** Shaped Charge or Bit Rot the part attacking soonest; Fork Bomb and Logic Bomb stress the rest;
Shatter whatever Buckles; Chain Reaction the next to break; rm -rf before a Buckle on a full board.

## Herder: *the brood*

**Why it's thin.** Flood, then Kill Switch empties the board and the flood starts over. Where the helpers go is never
a choice: they go where you sent them and move on by themselves. Host Vector leans on Tagged, another class's status.

**Fantasy.** A brood that breeds where it feeds, herded part to part. D2: the Summoner (Raise Skeleton off corpses).
WoW: Demonology (Hand of Gul'dan, Implosion, Demonic Tyrant).

**Loop.** **Infest → Herd → Harvest.** Infest parts so expiring helpers breed, herd the swarm onto the part attacking
soonest, then Kill Switch: on an Infested part the brood grows back instead of emptying.

### New statuses

| Status | Rule | Tooltip draft |
|---|---|---|
| **Infested** | 4 cycles: each of your helpers that ends on it leaves a Spawn, within the cap. | *Infested. Status. Each of your helpers that ends here leaves a Spawn. ▸ 4 cycles.* |
| **Swarmed** | 2 cycles, set when a third of your helpers lands on one part: it deals 20% less, your helpers on it +20%. | *Swarmed. Status. Deals 20% less, and your helpers on it deal 20% more. ▸ Set by 3 helpers on one part.* |

### Edge and skills

| Today | Proposal | Change |
|---|---|---|
| **Last Gasp** (edge): each helper strikes once more as it ends | **Keep**. | On an Infested part it also breeds. |
| Fan-out: a helper on every part, 6 × 3 | **Proc**: Infests every part it reaches. | The seed. |
| nohup: 20 and a helper of 5 × 2 | **Proc**: on an Infested part its helper lasts until the Infest ends. | Cheap upkeep. |
| Kill Switch: every helper cashes in now, a cut where it lands | **Proc**: on an Infested part each helper cashed in leaves a Spawn. | Implosion that regrows. |
| Load Shed: helpers split the next hit on you | **Proc**: the part that hit you is Swarmed by the helpers that took it. | Defense feeds offense. |
| Fork: each ◆ helpers break spawns a helper, 4 cycles | **Keep** (armor specialist). | |
| Mesh: every helper strikes; half to all for 3 cycles | **Rework** as **Herd**: every helper moves to the target and strikes; it is Swarmed. Cooldown 4. | The herding verb. The splash stays in Thundering Herd. |
| Garbage Collect: 14 to all, fragments ×3; helpers +1 cycle | **Keep** (fragments specialist). | |
| Malloc: next 3 helpers +50%, +1 cycle | **Keep**. | |
| Crontab: a helper every other cycle all fight | **Proc**: its part is Infested while it's there. | The boss-long brood. |
| OOM Kill: ends helpers, heals 40% of what's left | **Keep**. | |
| Cron Storm: every helper strikes twice this cycle | **Rework**: every helper strikes twice and runs 2 cycles longer. Cooldown 8. | Demonic Tyrant. |

### Talents (only the rows that change)

| Talent | Today | Proposal |
|---|---|---|
| Watchdog Reset (4) | The audit's: helpers +1 cycle when Kill Switch breaks a part | **Keep**. |
| Hydra (3) | A break splits each helper on the part in two | **Keep**: it breeds on a break as Infested breeds on an end. |
| Full Mesh (3) | Mesh splash at full, 12-cycle cooldown | **Rework**: Herd leaves the part Infested. |
| Host Vector (5) | Helpers on a Tagged part strike when you hit it | **Rework**: helpers on a Swarmed part strike when you hit it. |
| Final Run (6) | Cron Storm triple, ending with Last Gasp | **Keep**. |

**Rotation, after.** Fan-out to Infest; Deploy, Botnet and nohup on the part attacking soonest; Herd it when the
swarm is spread; Kill Switch an Infested, Swarmed part; Cron Storm at a full swarm.

## Open questions

1. **Numbers.** Stress 3 and Buckled 2 cycles, Swarmed at 3 helpers: first guesses for the applets to test.
2. **Overlap.** Bit Rot and Buckled both strip and stop patching. Keep both, or make Bit Rot only the Stress clock?
3. **Gear.** Log4Shell (break to hit a tell) and Worker Pool (helpers on a burning part) lean on other systems.
   Re-aim them at Buckled and Infested, in the itemization pass.

## Prototype, then build

Applets in the scratchpad, shown as screenshots: Stress pips and a Buckle on a part, Shatter lighting on it, the
Wired chain stressing the next; Infested and Swarmed tags, Herd gathering the swarm, Kill Switch on an Infested part
growing it back. Then one combat-rules session alone: the kit edits, a unit test each, the planner taught enough to
keep the balance tests green, GAME_RULES.md, docs/subclasses/ and the guides.
