# Infiltrator guide

DPS, damage over time, and the easiest runs. Key 1 is **Poke**.

| | |
|---|---|
| Passive: **Ghost** | Your first command of every fight is a Surprise: +10% damage, and Inject, Tag and Keepalive are stronger (Inject ticks at once). `slip` gets you past the hunter, or out of a held room, twice a visit. |
| Sync Window | Your burns on the part you hit last 1 cycle longer. |
| Status | Tagged (Tag): burns on it deal 50% more; its attack timer shows through a veil. |
| Kit talent (level 5) | **Heap Spray** (Inject +3 a tick a rank) or **Recon** (Opening +5 a rank). Payload takes Heap Spray; Phantom takes Recon once Opening arrives at 14. |

## Core skills (levels 1, 3, 5, 7)

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 1 | Inject | 3 | Burns 20 a cycle for 4 cycles. Pressing it again refreshes it: one Inject a part. |
| 3 | Backdoor | 4 | Deals 24 through armor, 12 more if the part is burning. |
| 5 | Keepalive | 3 | Every burn on the part ticks once now and lasts 2 cycles longer. |
| 7 | Tag | 3 | Deals 10 and Tags the part for 4 cycles. |

**Levels 1 to 9.** Open with Inject as your Surprise. Backdoor the burning part, Tag it, then Keepalive once Tag is up.
Inject the next part to attack when the first one's burn is running. Poke between.

Burns never call off a tell. Hit a part winding up with a skill that hits.

---

## Payload

Burns. Spreads them over every part and cashes them in at once.

**Edge: Bloom.** When a part you're burning breaks, its burns jump to the next part.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Wormable | 3 | Burns 8 a cycle for 4 cycles and copies itself to a new part each tick, carrying your Inject. Copies don't spread. |
| 12 | Detonate | 4 | Every burn on the part deals all its remaining damage at once, +50%. |
| 14 | Fuzz | 4 | Deals 12 and burns 8 a cycle for 3. Counts as two hits on a tell: one Fuzz stops a cast. |
| 16 | Rootkit Implant | once | Burns 10 a cycle until the part breaks. It can't be healed or grow meanwhile. |
| 18 | Skim | 3 | Burns 9 a cycle for 4 cycles; each tick heals you 4. |
| 20 | Polymorph | 3 | Burns 14 a cycle for 3 cycles, ignoring ◆. |
| 22 | Logic Trap | 6 | The next hit on you deals half, and its part catches a copy of every burn on your target. |
| 26 | Propagate | 5 | Copies your burns on the part to every other part. |
| 30 | Thrash | 5 | For 3 cycles every burn on the part ticks twice a cycle, the crew's too. |
| 34 | Outbreak | 10 | Injects every part. For 4 cycles nothing the virus does clears your burns. |
| 38 | IRQ Storm | 4 | Every burn you run ticks once now. Each part it reaches takes it as your hit, so it calls off a charge on a burning part. |

### Rotation

**Opener.** Inject the part that hurts most (the Surprise ticks it at once). On two or more parts, Wormable next.

**Each cycle, the first that applies:**

1. A tell is up: answer it (table below).
2. Detonate finishes the part this cycle: Detonate.
3. The target has no Inject: Inject.
4. Two or more parts and nothing spreading: Wormable, or Propagate from 26.
5. Tag the target.
6. Keepalive, then Backdoor.
7. Poke.

**Cooldowns.** Rootkit Implant on the biggest part early; Bloom carries it on when that part breaks. Thrash under a
Tagged target full of burns. Outbreak on a many-part virus, or against a Leech or Patchwork that clears burns.
Propagate before a Detonate when the part has time left, so the burns live on elsewhere.

| The board shows | Answer |
|---|---|
| A cast compiling | Fuzz (two hits), or SIGINT. |
| A charge on a burning part | IRQ Storm, or Fuzz. |
| A part that heals, patches or grows | Rootkit Implant: it can't. |
| Thick armor | Polymorph: its ticks ignore ◆. |
| A big hit coming | Logic Trap: half the hit, and its part catches your burns. |
| Fragments, worms, a Replicator, an Overrun | Wormable first (it reaches fragments still to come), Propagate; `loadout use swarm`. |
| A part that clears burns | Outbreak. |

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Inject, Tag, Keepalive, Wormable, Backdoor |
| 22 | Inject, Tag, Keepalive, Wormable, Detonate, Backdoor, Fuzz, Rootkit Implant |
| 30+ | adds Thrash |

`swarm` swaps Tag and Rootkit Implant for Propagate and Logic Trap: for worms, fragments and an Overrun.

### Talents

| Tier | Lv | One target | Many parts | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Heap Spray: Inject +6 a tick | Long Fuse: Inject lasts 6 cycles | Third-Party Cookie: Tag ticks every burn on the part |
| 2 | 16 | Assassinate: Detonate doubles on a Tagged part | Chain Letter: a burning part's break readies Detonate | Shaped Charge: Detonate +25% |
| 3 | 22 | Fault Handler: a hit on you ticks your burns on its part | Low Profile: −10% from parts you burn | Spillover: Skim's overheal shields you |
| 4 | 28 | Fever: every third Inject tick crits | Contagion: each Inject also lands on the next attacker | Virulence: Wormable, Skim, Polymorph +5 a tick |
| 5 | 34 | Persistence: Rootkit Implant twice a fight | Superspreader: Bloom copies to every part | Heat Sink: a shield ticks every burn on the target |
| 6 | 40 | Thermal Load: burns +10% | Index Case: Outbreak Tags every part | IRQ Chain: an answered tell readies IRQ Storm |

**Capstone.** **Pandemic**: burn ticks also deal 25% (50%) to every other part. **Siphon** (ticks heal you 5% (10%) of what
they deal) for solo sustain.

### Gear

Chases **Payload**, then **Crit**.

| Level | Pieces |
|---:|---|
| 4–8 | Slow Drip (exploit 4): +25% crit on a burning part. Worker Pool (script 5), Flood Ramp (script 6), Fan Curve (shell 8): burns grow +2 a tick. |
| 6–15 | Hive Mind (4): parts under burns take 8% more from everything. |
| 12–22 | Swarm Intelligence (script 12), Slammer (script 22): burns jump on a break. |
| 32–36 | Hidden Process: burns tick on a part out of reach. |
| 50 | Palemask (4), with Descant (NULL CHOIR script) in the free slot. |

### Starter program

```
Fuzz that part when a warning goes up
Detonate the weakest part when it is under 30%
```

---

## Phantom

Crits and evasion. Hits once, hard, on every part, and turns the attacks it dodges into its biggest hits.

**Edge: Weak Spot.** Your first hit that damages each part is a crit. A hit through armor doesn't count.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Fingerprint | 3 | Deals 15; your next hit on it crits again, as if it were the first. |
| 12 | Null Route | 6 | The next attack on you misses; your next skill crits. |
| 14 | Opening | lit | Deals 50. Lit the cycle after an attack misses you or is delayed. |
| 16 | Backstab | 2 | Deals 32. Always crits on a part charging, compiling, sealing or recording, and counts as your answer. |
| 18 | Side Channel | 2 | Deals 20 through armor; you read its timer for 3 cycles, even through a veil. |
| 20 | Shadow Copy | 5 | The next attack on you, or on a crewmate you name, hits a copy for nothing. Opening lights. |
| 22 | Rotate Keys | 6 | Clears encryption, Scrambled and Corrupted; the next 2 hits deal 30% less, each lighting Opening. |
| 26 | Log Wipe | 6 | Weak Spot is fresh on every part; the next attack deals half; the Mimic's next beat has nothing to copy. |
| 30 | Unmask | 4 | Deals 26 through armor; for 4 cycles your hits on it crit 25% more often and its timer shows. A Decoy or Mimic can't copy you. |
| 34 | Vanish | 12 | The next 2 attacks miss, each lighting Opening for 2 cycles; Weak Spot is fresh everywhere. |
| 38 | Rootkit Implant | once | Burns 10 a cycle until the part breaks. It can't be healed or grow meanwhile. |

**Run skills** (no key): **Spoof** at 20, the next guarded folder starts no fight; **Tap** at 30, prints the server's tree,
its guards and the key's file. Once a run each.

### Rotation

**Opener.** Inject the part that hurts most, unless it fires within a cycle and Backdoor then Side Channel would break it
first.

**Each cycle, the first that applies:**

1. A part is charging, compiling, sealing or recording: Backstab it (a crit, and the answer).
2. Opening is lit: Opening.
3. A big attack lands next cycle: Null Route or Shadow Copy, then Opening.
4. A part has had no hit yet: hit it (Weak Spot). Backdoor or Side Channel while it wears ◆.
5. The target has no Inject: Inject.
6. Fingerprint, then your biggest hit on the same part.
7. Poke.

**Cooldowns.** Log Wipe once every part has had its first hit. Vanish before a boss's heavy act: two misses, two Openings.
Unmask the part you're focusing.

| The board shows | Answer |
|---|---|
| A charge or cast | Backstab, or SIGINT. |
| A big hit you can't stop | Null Route, Shadow Copy, Vanish: then Opening. |
| A veil | Side Channel or Unmask. |
| A Decoy, the Mimic | Unmask, Log Wipe. |
| A Lockbox | Break it first: it caps what its part loses each cycle. |
| A scramble, encryption | Rotate Keys. |
| Elites, Bricker and Extortion strains, heavy bosses | `loadout use evasion`. |

Each attack is delayed once: a second push does nothing, so the delayed attack lands in the end.

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Fingerprint, Inject, Backdoor, Tag, Keepalive |
| 22 | Backstab, Fingerprint, Opening, Side Channel, Inject, Backdoor, Null Route, Shadow Copy |
| 30+ | adds Unmask |

`evasion` leads with Opening, Null Route, Shadow Copy and Rotate Keys, keeps Backstab, Side Channel, Inject, Backdoor
and Unmask, and drops Fingerprint and Log Wipe. A little better than `rotation` on an ordinary fight, clearly better on
elites and heavy hitters.

### Talents

| Tier | Lv | Burst | Evasion | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Cold Open: Weak Spot crits +15% | Web Beacon: Tag makes Weak Spot fresh | Blind Spot: the first burn tick on each part crits |
| 2 | 16 | Pivot: Backstab +25% | Fast Hands: Opening lit for 2 cycles | Timing Attack: an answered tell lights Opening |
| 3 | 22 | Kill Chain: a break readies Backstab and Opening | Ghost Route: Null Route also delays the soonest attack 2 cycles | Onion Routing: +8 max Integrity |
| 4 | 28 | Data Leak: a crit ticks your Inject | Deep Cover: Log Wipe readies Null Route and Shadow Copy | Log Rotation: Log Wipe every 4 cycles |
| 5 | 34 | Full Disclosure: Unmask lasts until the part breaks | Cover Traffic: a soaked hit lights Opening | Packet Loss: attacks on you miss 10% |
| 6 | 40 | Clean Exploit: crits +20% | Zeroize: a cut makes Weak Spot fresh everywhere | Tracking Pixel: Tag moves on when its part breaks |

Ghost Route is the strongest tier 3 pick by the planner's measure.

**Capstone.** **Ghost Step**: a break pushes the soonest attack 1 (2) cycles later. **Smoke and Mirrors**: the first
attack that hits you each fight deals 50% less (nothing).

### Gear

Chases **Crit**, then **Damage**.

| Level | Pieces |
|---:|---|
| 13 | Cell Key (exploit): crits the opener. |
| 25–31 | Burst Buffer: crits to open every fight. Contiguous (27–31): focus one part. Crypter (26–31): strip ◆, then crit. |
| 45 | POST Code (exploit): also crits the opener, so carry one of it and Cell Key. |
| 50 | Palemask (4): finish off parts below half. |

### Starter program

```
Backstab that part when a warning goes up
Null Route when I'm under half
Opening the next to attack every cycle
```

Opening's line plays only when it's lit, so it goes last.
