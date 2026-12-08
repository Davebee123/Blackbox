# Breaker guide

DPS, burst. Strips armor and kills fastest. Key 1 is **Bash**.

| | |
|---|---|
| Passive: **Momentum** | Each part you break gives +10% damage for 2 cycles, up to 3 stacks. Another break refreshes it. |
| Sync Window | Breaks 1 more ◆ on the part you hit. |
| Status | Exposed (Exploit): anyone's hits on it crit 25% more often. |
| Kit talent (level 5) | **Overclocked Core** (+3% damage a rank) or **Chain Exploit** (+2% per Momentum stack a rank). Take Overclocked Core; Chain Exploit pays only with the Overclocker's 5 stacks. |

## Core skills (levels 1, 3, 5, 7)

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 1 | Overload | 3 | Deals 40. A crit resets its cooldown. |
| 3 | Flood | 6 | Deals 38, doubled against a part with no armor. |
| 5 | Exploit | 2 | Deals 15 and Exposes the part for 2 cycles. |
| 7 | Crack | 2 | Breaks 3 ◆. |

**Levels 1 to 9.** Hit the part whose attack lands soonest. Crack it while it wears ◆, Flood it once it's bare, Overload
on cooldown, Exploit before Overload when both are up. Bash between.

---

## Demolitionist

Armor and area. Hits every part at once and opens them for the crew.

**Edge: Overkill.** When your hit breaks a part, the damage left over spills onto the next part, up to 20.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Shatter | lit | Deals 38 to the part whose last ◆ you just broke; shards deal 12 to every bare part. Lit for 1 cycle after the strip. |
| 12 | Shaped Charge | 5 | Breaks every ◆ on the part, but its next attack comes a cycle sooner. 30 damage to a bare part. |
| 14 | Fork Bomb | 4 | Breaks 3 ◆ on every armored part and deals 16 to every bare one. Fragments take triple. |
| 16 | Debris Field | 6 | For 3 cycles, each ◆ you break shields you for 5, up to 30. |
| 18 | Thermal Runaway | 4 | Burns 4, 8, 12, 16 over 4 cycles. |
| 20 | Backfire | 4 | Deals 25. A charge winding up goes off inside the part (its bonus, up to 60) and the attack lands plain. Slot-in, off `rotation`. |
| 22 | Logic Bomb | 5 | Goes off 2 cycles later: 50 to the part, 20 to every other. A part it breaks stays down; a Tripwire stays quiet. |
| 26 | rm -rf | 10 | For 2 cycles, each of your hits also deals half to every other part. |
| 30 | Chain Reaction | 5 | Deals 40, or breaks 2 ◆, and wires the part for 3 cycles. If it breaks wired, it blows for 30 on every other part, and those chain. |
| 34 | Bit Rot | 5 | Deals 25, or breaks 2 ◆, and rots it for 4 cycles: +20% damage from you, −1 ◆ each turn, no armor patching, a seal fails. |
| 38 | Zero-day | once | Deals 65 through armor, locks and wards. |

### Rotation

**Opener.** Crack the part that attacks soonest. If its attack is 3 or more cycles off, Shaped Charge it instead. Then
Shatter while it's lit.

**Each cycle, the first that applies:**

1. A tell's cycle is up: cut it, or SIGINT.
2. Shatter is lit: Shatter.
3. The target wears ◆: Crack, then Shaped Charge or Bit Rot if Crack is cooling.
4. The target is bare: Flood.
5. Overload.
6. Thermal Runaway or Logic Bomb, whichever is ready.
7. Bash.

**Cooldowns.** rm -rf right before Shatter, Flood or Overload while two or more parts stand. Logic Bomb two cycles before
the part should break. Chain Reaction the part you're about to Shatter. Debris Field before a big strip. Zero-day the
last part of a boss, or a part behind a lock or ward.

| The board shows | Answer |
|---|---|
| A charge winding up | Cut it on its cycle, or SIGINT from 17. Many charges: slot Backfire in. |
| A cast compiling | SIGINT, or cut its part in the window. |
| Twins that reboot each other | Logic Bomb: what it breaks stays down. |
| A Tripwire | Logic Bomb breaks it quietly. |
| A seal or armor patching | Bit Rot. |
| A Mutex lock or Lockbox ward | Zero-day. |
| Fragments, worms, an Overrun | Fork Bomb, Chain Reaction; `loadout use area`. |

Area hits and burns cut like any damage, when they cross a tick on the cycle.

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Crack, Shatter, Flood, Overload, Exploit |
| 22 | Crack, Shatter, Flood, Overload, Shaped Charge, Thermal Runaway, Logic Bomb, Fork Bomb |
| 30+ | adds rm -rf |

`area` leads with Crack, Shatter, Fork Bomb, Chain Reaction, Flood, Overload and rm -rf, and drops Thermal Runaway and
Logic Bomb. About level with `rotation` on an ordinary fight, clearly better on worms, fragments, an Overrun and
bosses with adds. Swap Zero-day in for a boss.

### Talents

| Tier | Lv | Single target | Area | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Shrapnel: Shatter +20% | Splintering: Shatter's shards break 2 ◆ on armored parts | Exposed Wiring: a break Exposes the next attacker |
| 2 | 16 | Pressure Test: Crack breaks 4 ◆ | Cluster Charge: Shaped Charge strips 2 ◆ off every other part | Shock Front: a Shatter break strips the next attacker |
| 3 | 22 | Deep Burn: Thermal Runaway +5 a tick | Meltdown: Thermal Runaway on every part at half | Cook-Off: burn ticks on armor deal damage too |
| 4 | 28 | Crumple Zone: charges deal 20% less | Total Overkill: Overkill spills onto every part | Reactive Plating: a soaked hit strips 2 ◆ (with Debris Field) |
| 5 | 34 | Cascade Failure: a cut takes a cycle off every cooldown | Blast Radius: Fork Bomb, Logic Bomb, Chain Reaction +15% | Ring Circuit: Chain Reaction wires every part |
| 6 | 40 | Soft Target: +10% to bare parts | Recursion: Fork Bomb goes off again at half | Critical Mass: a crit strips 1 ◆ off every other part |

**Capstone (45, rank 2 at 50).** **Structural Failure**: a break strips 1 ◆ (2 ◆) off every other part. Take **Load-Bearing
Wall** (the last part deals 30% (60%) less to you) when you solo bosses and the last part keeps catching you low.

### Gear

Chases **Damage**, then **Crit**.

| Level | Pieces |
|---:|---|
| 1–15 | Boot Disk (1–3), Kestrel Clearance (7), Patchwork (10–15). Eviction Notice (exploit 4) and Hashboard (script 7): a break takes cooldowns off. |
| 15–40 | Fork on Break (yellow rule). Cold Aisle (Kestrel implant). Total Loss (Halcyon Zero-day): a break hits every other part for 25% of its max. |
| 37–44 | Backbone (Demolitionist set: hits on several parts), Catchment. |
| 50 | Wrecking Crew (4) with an implant and the proxy free. |

### Starter program

```
My moves on that part when a warning goes up
Fork Bomb when 2+ fragments are out
Zero-day the weakest part when one part is left
```

Fork Bomb and Zero-day need to be on the bar, and *2+ fragments* opens with research.

---

## Overclocker

One big target. The biggest single hits in the game, paid for in Integrity and in the damage you take. In a crew, Turbo
Boost runs everyone hot.

**Edge: Redline.** Momentum stacks to 5, but you take 10% more damage while you hold any.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Hot Loop | 2 | Deals 22 and gives 1 Momentum for 2 cycles. |
| 12 | Overvolt | 4 | Two hits of 20; the second gives a stack. Costs 6 Integrity. |
| 14 | Segfault | 3 | Deals 30, tripled against a part under 30%. |
| 16 | Thermal Throttle | 3 | Spends all Momentum: 20, +20 a stack. From 2 stacks it goes through armor, locks and wards. |
| 18 | Turbo Boost | 15 | 2 Momentum for 3 cycles for 6 Integrity. Below half Integrity it's free and gives 3. Crew: +30% damage dealt, +20% taken, cooldowns −1. |
| 20 | Brace | 5 | For 2 cycles you take 30% less; attackers take twice what it saved. |
| 22 | Vent | 5 | Spends all Momentum to clear Corrupted, encryption and Scrambled, healing 5 a stack (at least 5). |
| 26 | Stack Smash | 3 | Deals 30. Hits twice on an Exposed part; each crit hits again, up to 3 more. |
| 30 | Fault Injection | 10 | Deals 20. For 3 cycles every hit you land on it crits. |
| 34 | Sudo | 8 | For 2 cycles your hits go through ◆ (still breaking one), locks and wards; Tripwires stay quiet; a Decoy or the Mimic can't copy you. |
| 38 | Zero-day | once | Deals 65 through armor, locks and wards. |

### Rotation

**Opener.** Crack if the target wears ◆, then Hot Loop.

**Each cycle, the first that applies:**

1. A tell's cycle is up: cut it, or SIGINT. A part under 30%: Segfault it.
2. You hold 3+ Momentum (2+ on an armored or locked part): Thermal Throttle.
3. The target wears ◆: Crack.
4. Hot Loop.
5. The target is Exposed: Stack Smash. Otherwise Exploit, then Stack Smash next cycle.
6. Flood a bare part, else Overload.
7. Bash.

**Burst window** (when Fault Injection is ready): Turbo Boost → Fault Injection → Segfault → Stack Smash → Thermal Throttle. Turbo
Boost is free under half Integrity, so the window lands best when you're low.

**Heat.** Every stack you hold makes the virus hit you harder. Spend them before a big hit lands, with Thermal Throttle,
or with Vent if you carry Corrupted, encryption or a scramble.

| The board shows | Answer |
|---|---|
| A charge winding up | Cut it on its cycle, or SIGINT from 17. Brace if you can't: the part takes twice what Brace saved. |
| A cast compiling | SIGINT, or cut its part in the window. |
| A Mutex lock, Lockbox ward, Tripwire or the Mimic | Sudo; `loadout use rules`. |
| A thick shell with Crack cooling | Sudo, or Thermal Throttle at 2+ stacks. |
| Encryption, Corrupted, Scrambled | Vent. |

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Crack, Hot Loop, Flood, Overload, Exploit |
| 22 | Crack, Hot Loop, Segfault, Flood, Thermal Throttle, Overvolt, Turbo Boost, Brace |
| 30+ | adds Fault Injection |

`rules` swaps Brace and Fault Injection for Sudo and Vent: for Ransomware, the Ghostroot and bosses built on locks,
Tripwires and the Mimic.

### Talents

| Tier | Lv | Heat | Crit | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Boost Clock: Overload +10 | Feedback Loop: a crit gives a stack | Hair Trigger: Overload every 2 cycles at −15% |
| 2 | 16 | Burn-in: Thermal Throttle spends half your stacks | Core Voltage: Segfault +20% | Clock Glitch: a Thermal Throttle break gives 2 stacks |
| 3 | 22 | Liquid Cooling: Overvolt and Turbo Boost cost nothing | Liquid Cooling | Coolant Dump: Vent shields 8 a stack · Back-EMF: a hit on you gives a stack |
| 4 | 28 | Heat Spreader: stacks last 2 cycles longer | Stack Overflow: Stack Smash always hits twice, three times Exposed | Context Switch: a cut readies Segfault |
| 5 | 34 | Exploit Kit: +8% crit | Exploit Kit | Fault Storm: Fault Injection on every part, 2 cycles · Cold Plate: a shield gives 2 stacks |
| 6 | 40 | Junction Temp: Thermal Throttle +25% | Setuid: every hit during Sudo crits | Flashpoint: a break makes your next hit crit |

The crit build wants Sudo on the bar for Setuid. Context Switch pays a player who cuts every move.

**Capstone.** **Arc Flash**: Thermal Throttle also deals 25% (50%) to the part attacking soonest. **Thermal Paste** heals
1% (2%) of your max for each stack you spend, for solo play that keeps running low.

### Gear

Chases **Crit**, then **Damage**.

| Level | Pieces |
|---:|---|
| 1–24 | Boot Disk, Kestrel Clearance, Patchwork; Glass Ceiling (14–23) pays below half Integrity, where Turbo Boost is free. |
| 25–31 | Burst Buffer: crits to open every fight. |
| 30+ | Hot Reload (implant 30): a crit readies that skill. Crescendo (NULL CHOIR implant): the same skill in a row, up to +60%. |
| 50 | Wrecking Crew (4): +2 Momentum a break. |

Never mix the below-half pieces (Glass Ceiling) with the above-75% ones (Glass Jaw, Cold Storage).

### Starter program

```
Segfault the weakest part when it is under 30%
Thermal Throttle the weakest part when I have 3+ Momentum
Vent when I carry 3+ encryption
Turbo Boost when I'm under half
```

Put Vent on the bar for its line to run.
