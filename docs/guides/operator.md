# Operator guide

Support, summoner. Steady damage through helpers, and makes the crew's hits count for more. Key 1 is **Ping**.

| | |
|---|---|
| Passive: **Extra thread** | +1 daemon slot. |
| Sync Window | Each of your helpers strikes once more. |
| Status | Hooked (Hook): every hit on it deals 6 more, helpers and burns included. |
| Kit talent (level 5) | **Thread Pool** (Deploy helpers +1 a rank) or **Kernel Hook** (Hooked adds +1 a rank). Herder takes Thread Pool; Hijacker takes Kernel Hook. |

**Helpers.** A helper hits one part every cycle after your command until it runs out. When its part breaks it moves to
the part attacking soonest. On an armored part a helper hit breaks a ◆ instead, so a swarm strips armor too. Six run at
once. A helper's hit cuts like any damage, when it crosses a tick on the part's cycle.

## Core skills (levels 1, 3, 5, 7)

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 1 | Deploy | 4 | A helper deals 12 a cycle for 4 cycles. |
| 3 | Hook | 3 | Deals 10 and Hooks the part for 4 cycles. |
| 5 | Spawn | 1 | A small helper deals 7 a cycle for 3 cycles. |
| 7 | Botnet | 5 | Three small helpers deal 4 a cycle each for 3 cycles. |

**Levels 1 to 9.** Hook the target, then Deploy, Botnet and Spawn as they come up. Spawn is ready almost every cycle; Ping
only when nothing else is.

---

## Herder

Helpers. Fills the board with them and makes every one count. It has no way to stop an attack, so it wins by breaking
parts before their attacks come round.

**Edge: Last Gasp.** Each helper strikes once more as it expires.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Fan-out | 4 | A helper on every part, from the target: 6 a cycle for 3 cycles each. |
| 12 | nohup | 2 | Deals 20 and leaves a helper of 5 a cycle for 2 cycles. |
| 14 | Kill Switch | 3 | Every helper deals its remaining damage now, plus its Last Gasp. Each part hit takes it as your hit, calling off a charge. |
| 16 | Load Shed | 5 | Your helpers split the next attack on you, each losing that much of what it had left. |
| 18 | Fork | 6 | For 4 cycles, each ◆ your helpers break spawns another helper there. |
| 20 | Mesh | 8 | Every helper strikes now; for 3 cycles each helper hit deals half to every other part. |
| 22 | Garbage Collect | 3 | Deals 14 to every part, triple to fragments. Your helpers last a cycle longer. |
| 26 | Malloc | 5 | Your next 3 helpers deal 50% more and last a cycle longer. |
| 30 | Crontab | once | A helper deals 20 every other cycle until the fight ends, moving on as parts break. Takes no slot. |
| 34 | OOM Kill | 6 | Ends every helper and heals you 40% of what they had left. |
| 38 | Cron Storm | 6 | Every helper strikes twice this cycle. |

### Rotation

**Opener.** Hook the part that attacks soonest, then Deploy and Botnet on it. Crontab first in a long fight.

**Each cycle, the first that applies:**

1. A part winds up a charge: Kill Switch (it counts as your hit).
2. Three or more parts: Fan-out.
3. Hook has run out on the target: Hook.
4. Deploy, then Botnet.
5. nohup.
6. Spawn.
7. Ping.

**Cooldowns.** Malloc right before Deploy and Botnet. Mesh once four or more helpers are out. Cron Storm at a full swarm.
Garbage Collect when three or more helpers are about to expire. Fork under thick armor. Load Shed before a big hit;
OOM Kill when you're low and the swarm is full.

| The board shows | Answer |
|---|---|
| A charge winding up | Kill Switch: every part it reaches counts your hit. |
| A cast compiling | SIGINT. |
| Thick armor | Fork: each ◆ broken becomes a helper. |
| Fragments, worms, an Overrun | Garbage Collect (triple), Fan-out; `loadout use swarm`. |
| A big hit you can't stop | Load Shed. |
| A long fight, a boss | Crontab at the start. |

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Deploy, Botnet, Hook, Spawn, Fan-out |
| 22 | Deploy, Botnet, nohup, Hook, Kill Switch, Spawn, Load Shed, Fan-out |
| 30+ | adds Mesh |

`swarm` swaps Mesh for Garbage Collect: level with `rotation` on an ordinary fight, far better on a swarm.

### Talents

| Tier | Lv | Swarm | Shield loop | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Long-running: Deploy lasts 6 cycles | Node Pool: Botnet helpers +3 | Auto-restart: a cut starts a Spawn |
| 2 | 16 | Supervisor: Kill Switch readies Deploy | Dead Man's Switch: Kill Switch +15% | SIGHUP: a hit on you makes its part's helpers strike again |
| 3 | 22 | Hive: 9 helpers at once | Hive | Full Mesh: Mesh at full, 12-cycle cooldown · Hydra: a break splits each helper in two |
| 4 | 28 | Zombie Process: Last Gasp hits twice | Zombie Process | GC Tuning: Garbage Collect +50% · Watchdog Reset: a Kill Switch break lengthens your next helpers |
| 5 | 34 | Load Balancer: −3% taken a helper, to 12% | Page Out: OOM Kill shields 60% | Host Vector: helpers on a Tagged part strike when you hit it |
| 6 | 40 | Renice: helpers +10% | Hot Swap: a shield starts a Spawn on every bare part | Final Run: Cron Storm triple, ending with Last Gasp |

Hot Swap is the strongest tier 6 pick by the planner's measure, and Page Out's shield feeds it.

**Capstone.** **Thundering Herd**: helper hits also deal 15% (30%) to every other part. **Sandbox** (a hit on you ends
your oldest helper, which takes 15% (30%) of it) when you solo and run low.

### Gear

Chases **Payload**, then **Integrity**. Helper hits grow half as fast with level as other numbers; Payload makes up the
rest, and every Script rolls it.

| Level | Pieces |
|---:|---|
| 5 | Worker Pool (script): helpers +20% on a burning part. |
| 6–15 | Hive Mind (4). |
| 32–37 | Domain Admin: breaks shorten your cooldowns. |
| 42–49 | Spawning Run (exploit 42): helpers +15%. Weir (implant 44): a helper takes the first hit. Watchdog Timer (script 46), Load Order (script 49). |
| 50 | Load Balanced (4): every third helper arrives as two. |

### Starter program

```
Kill Switch when a warning goes up
Garbage Collect when 2+ fragments are out
OOM Kill when I'm under 30%
```

Garbage Collect and OOM Kill need to be on the bar, and *2+ fragments* opens with research.

---

## Hijacker

Control. Takes over the virus's own attacks, spending helpers as footholds to do it.

**Edge: Man in the Middle.** Jammed parts take 20% more from everyone. A part with your helper on it (a foothold) takes
20% more from you.

**Jammed.** A part is Jammed from the moment you Jam, Hijack, Blackhole or Spoofed ACK it until the attack you held goes
off.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Sniff | 2 | Deals 18 and leaves a foothold: a helper of 4 a cycle for 2 cycles. |
| 12 | Replay | 5 | Plays the part's attack back at it, 25 to 40 through armor; a charge winding up, up to 80. |
| 14 | Spoofed ACK | 5 | Delays its next attack a cycle and deals it half that attack, up to 40. Jams it. |
| 16 | Hijack | 6 | Spends a foothold: its next attack lands on another part at full size, a charge at its charged size. |
| 18 | Jam | 2 | Deals 15 and Jams it. With a foothold there, spends it: the attack comes a cycle later. |
| 20 | Barrier | 3 | Spends a foothold on the part to shield you for all the damage it had left. |
| 22 | Cache Poison | 4 | Deals 18 and 8 a cycle for 5; its attacks deal 20% less. Its patches, heals and seals hurt it instead. |
| 26 | Takeover | 12 | For 2 cycles every attack the part makes lands on the other parts at full. Alone, it hits itself. |
| 30 | Echo Cancel | 4 | Deals 24. An Echo stops repeating; a Mimic or Decoy plays its next beat into itself. |
| 34 | Reroute | 4 | Moves every helper to the part, each striking on arrival. Two or more stop a cast. Slot-in, off `rotation`. |
| 38 | Blackhole | 6 | Spends a foothold: the part's next attack does nothing at all. |

### Rotation

**Opener.** Sniff the part that attacks soonest for a foothold, then Botnet and Deploy for more.

**Each cycle, the first that applies:**

1. A tell's cycle is up: cut it, or SIGINT. A charge winding up: Hijack it.
2. Replay a part whose attack is big.
3. Sniff where you have no foothold.
4. Botnet, then Deploy.
5. Jam the part that attacks next.
6. Cache Poison when Botnet and Deploy are cooling.
7. Ping.

**Cooldowns.** Takeover the hardest hitter on a virus of three or more parts. Barrier when you're low and a big hit is
landing. Blackhole the attack nothing else answers.

| The board shows | Answer |
|---|---|
| A charge winding up | A cut on its cycle, Hijack (it lands on another part), Replay (up to 80), or Spoofed ACK. |
| A cast compiling | SIGINT. Many casts: slot Reroute in (two helpers stop one). |
| A seal, a heal, an armor patch | Cache Poison; `loadout use rules`. |
| An Echo, the Mimic, a Decoy | Echo Cancel. |
| Anything left | Blackhole. |

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Sniff, Botnet, Deploy, Spawn, Hook |
| 22 | Sniff, Replay, Botnet, Deploy, Jam, Spoofed ACK, Hijack, Barrier |
| 30+ | adds Takeover |

`rules` swaps Barrier and Deploy for Cache Poison and Echo Cancel: for healers, the Echo and the Mimic.

### Talents

| Tier | Lv | Control | Damage | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Port Mirror: Sniff leaves two footholds | Kernel Hook: Hooked +3 | Line Tap: a cut readies Sniff |
| 2 | 16 | Double Agent: Hijack takes the next two attacks | ACK Flood: Spoofed ACK sends back three quarters | Rebroadcast: a hijacked hit's break readies Replay |
| 3 | 22 | Loopback: Jam leaves the helper running | Cold Storage: Barrier +25% | Shim: a soaked hit leaves a foothold |
| 4 | 28 | Traceback: the part that hits you is Jammed | Packet Capture: Replay +15 | Crosstalk: a hijacked hit lands on every other part |
| 5 | 34 | Handoff: breaking a Jammed part readies Jam, Spoofed ACK, Hijack | Full Duplex: Jammed parts take 30% more | Sidetone: Echo Cancel also Jams |
| 6 | 40 | Event Horizon: Blackhole drops two attacks, 9-cycle cooldown | Elevate: a crit on a Jammed part readies Hijack | Refcount: spending a helper heals 5 |

**Capstone.** **Dead Air**: Jammed parts deal 25% (50%) less to you, best solo. **Puppet Master**: Takeover lasts 1 (2)
cycles longer.

### Gear

Chases **Payload**, then **Clock Speed**.

| Level | Pieces |
|---:|---|
| 8–16 | Switchback (8–14), Choirbook (10–16): Jams last a cycle longer. |
| 32–37 | Domain Admin; Semaphore (33–37): a delayed part is Open. Pressure Relief (shell 36). |
| 42–47 | Riptide (proxy 42): helpers +15% on Jammed parts. Bus Fault (implant 47): Jams push the attack back. |
| 50 | Load Balanced (4). |

### Starter program

```
Hijack that part when a warning goes up
Spoofed ACK that part when a warning goes up
Barrier the next to attack when I'm under 30%
```

If Hijack is cooling, its line passes and Spoofed ACK answers instead.
