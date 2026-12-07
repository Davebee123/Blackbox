# Bastion guide

Tank, healer. Survives the most, and tanks and heals for a crew. Key 1 is **Ban**.

| | |
|---|---|
| Passive: **Hardened** | The first hit that damages you each fight deals 25% less. |
| Sync Window | Shields you for 8. |
| Status | Throttled (Rate Limit): its attacks deal half damage. |
| Kit talent (level 5) | **Stateful Firewall** (Firewall absorbs +5 a rank) or **Patch Notes** (Patch heals +3 a rank). Warden takes Stateful Firewall; Sysop takes Patch Notes. |

## Core skills (levels 1, 3, 5, 7)

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 1 | Rate Limit | 3 | Deals 45 and halves the part's next attack; 15 more if it attacks this cycle. Breaks 2 ◆ on an armored part. |
| 3 | Firewall | 4 | Shields you from the next 16. Soaking a whole hit lights Retaliate. In a crew, draws every attack for 3 cycles. |
| 5 | Purge | 4 | Burns 6 a cycle for 4 cycles, each tick healing you 2. Clears your encryption and Corrupted. |
| 7 | Retaliate | lit | Deals twice the last attack that reached you or your shield, up to 60. Lit the cycle after you're hit. |

**Levels 1 to 9.** Keep Purge on the target. Rate Limit the part whose attack lands this cycle. Firewall before a hit,
Retaliate the cycle after. Ban between.

---

## Warden

The tank. Wants to be hit, has a key for each kind of tell, and sends the damage back.

**Edge: Grudge.** The part that last hit you takes 20% more from your hits.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Reject | 2 | Deals 28. If the part last hit you (your Grudge), shields you for 10. |
| 12 | Suspend | 4 | Delays a part's next attack by 2 cycles; a charge loses its charge. With no part named, the attack due soonest. |
| 14 | Bulkhead | 6 | For 2 cycles, attacks on you deal half, charged ones a quarter. In a crew, draws every attack. |
| 16 | Blowback | 3 | Deals every attack that hit you since your last Blowback, up to 70, shields and cuts included. Breaks 2 ◆ on armor. Lights Retaliate. |
| 18 | Harden | 6 | Gives you 1 ◆. The next attack on you deals nothing. |
| 20 | Quarantine | 6 | Delays a part's next attack by 3 cycles and stops its cast; it takes 25% more until it attacks. |
| 22 | Throttle | 4 | Deals 20 and halves the part's attacks for 3 cycles. A loud part (a Tripwire set off, Double Extortion, a Bricker's rage) is silenced for 6. |
| 26 | Circuit Breaker | 12 | For 3 cycles no single attack deals more than 10% of your max. What it stopped adds to your next Blowback. |
| 30 | DMZ | 6 | For 2 cycles attacks deal 30% less to you and the crew. Fragment bites and small hits deal nothing; a Replicate spawns nothing. |
| 34 | Honeypot | 6 | For 2 cycles the next hit on you deals 15 less, and it soaks a Scramble, Possession or Mimic beat aimed at you. |
| 38 | Failover | 5 | Deals 25% of your missing Integrity to every part, at least 20. |

### Rotation

**Opener.** Purge the target, then Rate Limit the part whose attack lands first.

**Each cycle, the first that applies:**

1. A tell is up: answer it (table below).
2. Retaliate is lit: Retaliate.
3. Two or more hits are stored: Blowback.
4. A part attacks this cycle: Rate Limit it.
5. Reject the part that last hit you.
6. Purge has run out: Purge.
7. Ban.

**Cooldowns.** Circuit Breaker before a boss's big act or a burst of hits; Blowback after it collects. Harden before the
hit you can't otherwise stop. Failover late, when you're well down and several parts stand.

| The board shows | Answer |
|---|---|
| A charge winding up | Suspend: it lands plain, 2 cycles later. |
| A charge Suspend can't reach | Bulkhead (a quarter), or Throttle. |
| A cast compiling | Quarantine, which keeps SIGINT for the next cast. |
| A loud part | Throttle: halved and silenced for 6 cycles. |
| Fragments, worms, a Replicate | DMZ; `loadout use swarm`. |
| A Scramble or the Mimic's beat | Honeypot. |
| Encryption or Corrupted on you | Purge. |
| A boss's heaviest act | Circuit Breaker, then Blowback. |

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Rate Limit, Purge, Reject, Retaliate, Firewall |
| 22 | Rate Limit, Purge, Reject, Blowback, Suspend, Harden, Bulkhead, Quarantine |
| 30+ | adds Circuit Breaker |

`swarm` swaps Harden and Bulkhead for DMZ and Throttle: for worms, fragments and loud parts. In a crew, put Firewall
back on: it draws every attack to you.

### Talents

| Tier | Lv | Wall | Counter | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Deep Packet Inspection: Firewall absorbs 30 | Rebound: a hit on you doubles your next Reject | Token Bucket: Rate Limit halves the next 2 attacks |
| 2 | 16 | Tarpit: Suspend also halves the attack | Deep Buffer: Blowback +25% | Flow Control: an answered tell lights Retaliate |
| 3 | 22 | Hardened Kernel: +10% max Integrity | Bounce Buffer: what your shield absorbs hits back | Write Protect: Harden gives 2 ◆ for 10% of your max |
| 4 | 28 | Denylist: Grudge +30% | Counterflow: Retaliate also empties Blowback's store | Dead Letter: a cut part's move goes into Blowback |
| 5 | 34 | Uptime: once a fight, a killing hit leaves you at 1 | Heat Shield: each burn tick shields 3 | Honey Farm: Honeypot softens 2 hits |
| 6 | 40 | Kernel Panic: +30% damage under a third | Retransmit: a crit lights Retaliate | Fail-Fast: Failover hits one part for double |

Bounce Buffer is the strongest tier 3 pick by the planner's measure. Flow Control rewards reading tells.

**Capstone.** **Eye for an Eye**: each attack that hits you deals 40% (80%) back to its part. **Iron Curtain** (the part
that last hit you deals 15% (30%) less) when you tank for a crew.

### Gear

Chases **Integrity**, then **Restore**.

| Level | Pieces |
|---:|---|
| 8–16 | Switchback (8–14): strike the cycle after a delay. Choirbook (10–16): Jam and delay. |
| 26–37 | Fine Print (26–32): tank the tells you can't answer. Semaphore (33–37): a delayed part is Open. |
| 40+ | Siltstone (implant 40): +2 Block a ◆ you hold, with Harden and Write Protect. Seawall, Headcount, Cold Iron, Pressure Hull. |
| 50 | Strongbox (4), which leaves the implant free for Siltstone. |

### Starter program

```
Suspend that part when a warning goes up
DMZ when 2+ fragments are out
Failover when I'm under 30%
```

DMZ and Failover need to be on the bar, and *2+ fragments* opens with research.

---

## Sysop

The healer, built for a crew. Alone its hits and burns deal 75%, though its heals still come from the full hit: it
fights slowly and ends most fights nearly full.

**Edge: Overprovision.** Healing past full becomes a shield, up to 20, on whoever you healed.

| Lv | Skill | CD | What it does |
|---:|---|---:|---|
| 10 | Checksum | 2 | Deals 24 and heals a quarter of it: you, or in a crew the most injured crewmate. |
| 12 | Reclaim | 3 | Deals 35 and heals you half of it. Breaks 2 ◆ on armor. |
| 14 | Patch | 4 | Heals 4, then 2 a cycle for 3 cycles. Can name a crewmate. |
| 16 | Heartbeat | 4 | Heals 4 a cycle for 4 cycles; meanwhile charged attacks on them deal 25% less. |
| 18 | Scrub | 5 | Clears encryption, Scrambled and Corrupted; heals 8, half again if it cleaned something. |
| 20 | Multicast | 4 | Heals you and every crewmate 16, deals 6 to every part and 16 to every fragment. |
| 22 | Rollback | 6 | Heals all of the last attack that hurt you or a crewmate, or deletes the fragment it spawned. Alone, also undoes a cast that just compiled. |
| 26 | Maintenance Window | 12 | For 3 cycles heals are 50% stronger and your hits heal you a quarter of their damage. |
| 30 | Revoke | 4 | Deals 22; for 4 cycles its attacks deal 25% less, its patches and Self-Update fail, and its heals land on you. |
| 34 | Hot Standby | once | The next attack that would drop you or a crewmate to 0 leaves them at 1. |
| 38 | Rebalance | 6 | Evens everyone's Integrity to the crew's average share, then heals 6. Alone, heals you 12. |

### Rotation

**Solo, each cycle, the first that applies:**

1. A charge is winding up: Heartbeat. A cast just compiled: Rollback.
2. Encryption, Scrambled or Corrupted on you: Scrub.
3. The part that hits hardest attacks next cycle: Revoke it.
4. Reclaim.
5. Checksum.
6. Purge has run out: Purge.
7. Ban.

Maintenance Window goes up for a boss's hardest cycles. Hot Standby once, before a hit you can't survive.

**In a crew.** Multicast whenever two or more are hurt. Heartbeat the tank before a charge (`heartbeat <name>`), Patch the
lowest, Scrub whoever is encrypted, Rollback the biggest hit. Rebalance when one crewmate is far lower than the rest.
Checksum and Reclaim between heals.

| The board shows | Answer |
|---|---|
| A charge winding up | Heartbeat on whoever it targets. |
| A cast compiling | SIGINT; Rollback undoes one that compiled, alone. |
| A Leech, Patchwork or Self-Update | Revoke; `loadout use healers`. |
| Encryption, Scrambled, Corrupted | Scrub. |
| Fragments | Multicast (16 to each). |

### Bars

| Level | `rotation` bar (keys 2 on) |
|---:|---|
| 10 | Rate Limit, Checksum, Purge, Retaliate, Firewall |
| 22 | Rate Limit, Checksum, Reclaim, Purge, Heartbeat, Scrub, Patch, Rollback |
| 30+ | adds Maintenance Window |

`healers` swaps Patch for Revoke: for Leech, Patchwork and PATCH TUESDAY. With Revoke a general key, it plays as well as
`rotation` on an ordinary fight. In a crew, put Multicast on.

### Talents

| Tier | Lv | Solo | Crew | Other pick |
|---:|---:|---|---|---|
| 1 | 10 | Parity Bit: Checksum heals half its damage | Hot Fix: Firewall also heals 10 | Health Probe: gaining a shield readies Checksum |
| 2 | 16 | Tick Rate: Heartbeat +3 a cycle | Tick Rate | Service Pack: Patch heals up front · Health Check: a hit on you ticks Heartbeat |
| 3 | 22 | Clean Slate: an answered tell makes your next heal +50% | Anycast: Multicast +8 | Ping Flood: Multicast hits parts for what it heals |
| 4 | 28 | Redistribute: Reclaim heals you twice alone | Critical Path: +50% heals under a third | Change Freeze: a cut shields everyone 8 |
| 5 | 34 | Overcommit: Overprovision holds 40 | Trickle Charge: burn ticks heal the lowest 3 | Revocation List: Revoke hits and revokes every part |
| 6 | 40 | High Availability: heals +15% | Teardown: a break heals everyone 10 | Graceful Restart: Hot Standby heals to half |

To test in play: Health Probe with Overprovision and Change Freeze, a free Checksum every cycle.

**Capstone.** **Warm Standby**: start each fight shielded for 10% (20%) of your max, best solo. **Root Cause**: your
heals deal 15% (30%) of their size to the part that last hit you.

### Gear

Chases **Restore**, then **Clock Speed**. Heals grow only half as fast with level as other numbers; Restore makes up the
rest, and every Shell rolls it.

| Level | Pieces |
|---:|---|
| 1–15 | Boot Disk, Kestrel Clearance, Night Shift (8–15): chain fights without resting. |
| 18–26 | On-Call: heal through long fights. |
| 26–32 | Fine Print. |
| 39–43 | Payroll: 6% healed every third cycle. |
| 50 | Strongbox (4). |

### Starter program

```
Heartbeat when a warning goes up
Scrub when I carry 3+ encryption
Rollback when I'm under half
```
