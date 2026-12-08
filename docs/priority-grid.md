# Priority grid: what a virus leans on, what climbs in each kit

**Status.** A first pass for the designer (December 2026), read from GAME_RULES.md *Viruses* and the class data, not
measured. The rotation stays the same per subclass. The virus moves skills up or down it.

## The axes

| Axis | The virus | What pays |
|---|---|---|
| **Armor** | Many ◆, or ◆ that come back | Strips, hits through ◆ |
| **Bulk** | Few parts with a lot of Integrity | Ramp, execute, long burns |
| **Width** | Many parts, adds, fragments | Area, spread, spawns |
| **Spikes** | Big hits on a clock | Mitigation timed to the hit, punishing it |
| **Ramp** | A clock that grows or goes off | Burst, racing, resetting the clock |
| **Regrowth** | Heals, reboots, re-arms | Locking it out, breaking parts together |
| **On you** | Encryption, Scramble, Corrupted, Cracked, Wiped keys | A cleanse |
| **Kind rules** | Rules that block, cap or redirect one kind of hit | The kind it lets through |

## 1. Families against the axes

● leans hard, ○ some.

| Family | Armor | Bulk | Width | Spikes | Ramp | Regrowth | On you | Kind rules |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Ransomware | ● | | | ○ | ● | ○ | ● | ○ |
| Worm | | | ● | | ○ | ● | | ○ |
| Ghostroot | | | | ● | | ○ | ● | ● |
| Cryptominer | ○ | | ○ | | ● | ○ | | ○ |
| Wiper | ○ | | | ● | | | ● | ● |
| Botnet | | ○ | ● | ● | | | | ○ |
| Logic Bomb | | ● | | | ● | | | ● |
| Trojan | | | ● | | ○ | ● | | |
| Adware | | | ● | | ○ | | | |
| Scareware | | | | ○ | | | | ○ |

What puts a family on an axis:
- **Ransomware:** the Encryptor's ◆◆, the Mutex and Lockbox (armor); Encrypt stacking +4 a cycle (ramp, on you).
- **Worm:** fragments and the Replicator (width); the Mirror's reboot, Patchwork, the Leech (regrowth).
- **Ghostroot:** two thirds of its damage in bursts; Scramble; the veil, Decoy, Mimic, Front End and Packer.
- **Cryptominer:** the Hash climbing and the Rig's heat (ramp); the Damper; the Hashrat slowing your cooldowns.
- **Wiper:** the Wipe takes your strongest ready key; the Limiter, Damper, Scraper and Recycle Bin.
- **Botnet:** six or more Zombies and one Volley from all of them; farm the Zombies or end it on the C&C.
- **Logic Bomb:** the Payload's 70 behind a fuse that counts hits.
- **Trojan:** Packages unpacking into Droppers; the Courier redeploying while the Loader lives.
- **Adware:** Ads, each making the Pop hit 30% harder.

Across every family:
- **Mutations:** Armored and Regenerative push armor (Regenerative regrowth too); Hasty pushes ramp and spikes;
  Adaptive punishes hitting one part three cycles running.
- **Part count:** a two-part fight is bulk (the same Integrity in fewer parts); a four-part fight is width.
- **Third parts:**
  - armor: Mutex, Scraper, Spare, Damper, Idle Timer, Cold Store;
  - width: C2 Node, Buffer, Spare;
  - regrowth: Mirror, Spare, Idle Timer;
  - on you: Bad Block, Scraper;
  - kind rules: Front End, Damper, Limiter, Hotspot, Decoy, Mimic, Backlog.
- **Strains** that punish a debuff (Lurker, Bloodhound, Scythe, Sweatshop) put a cleanse on top.

### Where a virus flips a priority

These are the strongest pulls in the data: one rule turns a skill from filler into the first press, or the reverse.

| The virus | Climbs | Falls |
|---|---|---|
| Logic Bomb, Contact fuse (commands' hits burn it) | Burns and helpers (they don't burn the fuse); the biggest single hits | Many small commands |
| Logic Bomb, Timed fuse (every hit burns it) | The biggest single hits | Burns and helpers |
| Limiter (no hit over 20% of its max) | Helpers, burns, many small hits | Thermal Throttle, Segfault, Zero-day |
| Damper (one kind does nothing) | Every other kind | The kind it names |
| Front End | Burns, helpers, area, Sudo (they go through) | Single-target commands |
| Wiper | Your strongest key before the Wipe lands | Holding a big key ready |
| Hashrat (cooldowns tick every other cycle) | Key 1, short cooldowns | Long cooldowns |
| Doomsday (all attack at 10 commands) | Few, big commands; holding | Small commands |
| Thornwall (a command on the Thorns Corrupts you) | Burns and helpers on the Thorns | Commands on it |
| Botnet | Width (farm, 1.5 of a kill) or one target (end it on the C&C, 0.6) | — |
| Regenerative | Strip only what you can finish | Stripping ahead |
| Adaptive | Spreading hits across parts | Focusing one part |

## 2. What climbs in each kit

A skill per subclass and axis: the one that moves up the list when the virus leans that way. *Thin* marks a rider on a
skill you press anyway; **gap** marks nothing that climbs.

| Subclass | Armor | Bulk | Width | Spikes | Ramp | Regrowth | On you | Kind rules |
|---|---|---|---|---|---|---|---|---|
| Demolitionist | Crack, Bit Rot, Shaped Charge | Logic Bomb, Flood, Zero-day | Fork Bomb, Chain Reaction, rm -rf | Debris Field (thin) | rm -rf | Logic Bomb (stays down), Bit Rot (no patching) | **gap** | Zero-day; area through a Front End |
| Overclocker | Thermal Throttle at 2+, Sudo | Fault Injection, Stack Smash, Segfault | **gap** | Brace | Turbo Boost's window | **gap** | Vent | Sudo |
| Warden | Rate Limit, Blowback (thin) | Blowback's store, Failover | DMZ, Failover | Bulkhead, Harden, Circuit Breaker, Suspend | Circuit Breaker (thin) | **gap** | Purge, Honeypot | Throttle (loud), Honeypot (Mimic) |
| Sysop | Reclaim (thin) | Maintenance Window | Multicast | Rollback, Heartbeat, Hot Standby | Rollback (resets a Ratchet) | Revoke | Scrub, Purge | **gap** |
| Payload | Polymorph, Backdoor | Rootkit Implant, Thrash, Detonate | Wormable, Propagate, Outbreak | Logic Trap | Detonate, IRQ Storm | Rootkit Implant, Outbreak | **gap** | Burns through a Front End |
| Phantom | Side Channel, Unmask | Fingerprint, Unmask | Log Wipe (Weak Spot fresh) | Null Route, Shadow Copy, Vanish | Vanish's Openings (thin) | Rootkit Implant (38) | Rotate Keys | Unmask, Log Wipe, Side Channel |
| Herder | Fork, helpers strip ◆ | Crontab, Malloc, Cron Storm | Fan-out, Garbage Collect, Mesh | Load Shed | Kill Switch, Cron Storm | **gap** | **gap** | Helpers through a Front End and a Limiter |
| Hijacker | Replay (through ◆) | Takeover, Replay | Takeover | Hijack, Blackhole, Spoofed ACK, Barrier | Jam, Spoofed ACK | Cache Poison | **gap** | Echo Cancel |

### What the grid says

**Gaps are fine** (the designer, December 2026) as long as each kit is the best at something other kits lack. The test
is ownership: every subclass owns an axis, and every axis has an owner.

| Axis | Owner | Also good | Gaps |
|---|---|---|---|
| Armor | Demolitionist | Herder (Fork), Payload (Polymorph) | — |
| Bulk | Overclocker | Payload | — |
| Width | **none**: the Demolitionist, Payload and Herder share it | — | Overclocker |
| Spikes | Warden | Phantom, Hijacker | — |
| Ramp | **none** | Overclocker, Sysop (a Ratchet) | — |
| Regrowth | Hijacker (Cache Poison turns it on itself) | Payload, Sysop | Overclocker, Warden, Herder |
| On you | Sysop | Warden, Phantom, Overclocker | Demolitionist, Payload, Herder, Hijacker |
| Kind rules | Phantom | Overclocker (Sudo) | Sysop |

- **Six kits own an axis.** Each one's gaps are other kits' strengths, which is the trade the rule asks for.
- **The Payload** owns none outright: it is second on armor, bulk, width and regrowth. A generalist, or it takes width.
- **The Herder is the generalist** (the designer, December 2026): good at most axes, the best at none, the way pet
  classes often are. Its helpers stay as they are (no bodies that take hits). A generalist earns its place by holding
  up on every family with one bar, so its test is the smallest spread across families, near the middle. Its two gaps
  (regrowth, on you) are the risk: a generalist with more gaps than the specialists is only weaker.
- **The Herder's gaps, proposed** (for the Demolitionist and Herder pass): a rider each on a skill it has, at "also
  good", below the owner.
  - Regrowth: a part **Kill Switch** breaks stays down (no Mirror or Spare reboot), and every part it hits is *Killed*
    for 2 cycles: no heals, no patched ◆, no re-arm. Lighter: Garbage Collect puts the 2-cycle status on every part.
  - On you: **OOM Kill** also clears your encryption, Scrambled and Corrupted, at the cost of the swarm. Lighter: each
    Last Gasp takes a stack of encryption or a cycle of Scramble off you.
  - docs/fantasy-pass.md (the brood) also rides Kill Switch (Spawns on an Infested part) and keeps OOM Kill. Both
    riders fit beside it; decide them together.
- **The Demolitionist** owns armor. Its pass can give width to the Herder and lean harder on armor.

## Next

1. Check the ● marks against play and the planner. A family should lean hard on one or two axes, so one priority
   shift reads clearly.
2. Measure the Herder's spread across families. The Demolitionist and Herder pass settles who owns width and ramp,
   and whether the Payload is a second generalist or takes width.
3. Once kept, the guides' *The board shows* tables become *The virus leans on*, by axis.
