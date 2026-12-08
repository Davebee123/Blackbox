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

- **Every kit shifts on most axes.** The richest are the Demolitionist, the Payload and the Phantom: they have a
  different first press on armor, bulk and width.
- **Gaps:**
  - **On you** (Demolitionist, Payload, Herder, Hijacker): no cleanse. That can stay a class trait, as dispels are in
    WoW. Ransomware, Ghostroot and Wiper then hit those four hardest, which is a choice to make on purpose.
  - **Regrowth** (Overclocker, Warden, Herder): nothing locks a heal or a reboot out, so they race it.
  - **Width** (Overclocker): fits a single-target subclass.
  - **Kind rules** (Sysop): a healer reading nothing off the virus's rules.
- **Thin:** the Warden and the Sysop on armor, and their ramp. A tank's and a healer's priorities follow how damage
  arrives (spikes, on you), and there they are the deepest.
- **The Herder** has two gaps and one thin answer to spikes, with the strongest pulls in width and kind rules. Its
  fantasy pass can start from regrowth: a swarm that keeps a broken part down.
- **The Demolitionist** has one gap. Its pass can start from what the grid gives it most: armor and width at once.

## Next

1. Check the ● marks against play and the planner. A family should lean hard on one or two axes, so one priority
   shift reads clearly.
2. The designer decides each gap: keep it as identity, or give the kit one skill that climbs there.
3. Once kept, the guides' *The board shows* tables become *The virus leans on*, by axis.
