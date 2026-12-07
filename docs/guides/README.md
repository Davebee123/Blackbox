# Class guides

Player guides for the four classes and their eight subclasses: every skill, a rotation, the answer to each tell, talent
builds, gear and a starter program. Numbers are level 1's; your own numbers grow a third by level 6, and gear carries
them after that. The rules as built are in GAME_RULES.md *Classes*; the design behind each kit is in docs/subclasses/.

| Class | Role | Subclasses (level 10) | Guide |
|---|---|---|---|
| Breaker | DPS, burst | Demolitionist (armor, area) · Overclocker (one big target) | [breaker.md](breaker.md) |
| Bastion | Tank, healer | Warden (tank, retaliation) · Sysop (healer) | [bastion.md](bastion.md) |
| Infiltrator | DPS, damage over time | Payload (burns) · Phantom (crits, evasion) | [infiltrator.md](infiltrator.md) |
| Operator | Support, summoner | Herder (helpers) · Hijacker (control) | [operator.md](operator.md) |

## What every class shares

| Thing | How it works |
|---|---|
| A fight | Runs in cycles. You give one command a cycle; with none, key 1 repeats (from level 5 your program moves instead). |
| Key 1 | The free hit: 25 damage, no cooldown. Bash, Ban, Poke or Ping by class. |
| SIGINT (key −, level 10) | Stops a cast compiling on a part. From virus level 17 it also calls off a charge on the cycle it lands. 8-cycle cooldown. |
| Tells | A part announces a charge (a big hit winding up) or a cast (a spell compiling). Each class has its own answers; each guide lists them. |
| The Sync Window | The class's bonus when a command lands in the window, shown on the board. |
| The bar | 11 keys. Seven skills from level 1, an eighth at 22, a ninth at 30. Keys a swap brings in start the next fight cooling. |
| Presets | Two a subclass: `rotation` (the bar follows it as skills unlock) and one for a kind of fight. `loadout use <name>`, `loadout save <name>`. |
| Talents | A kit talent at 5. From 10, six tiers of three (levels 10, 16, 22, 28, 34, 40), one pick each: `talent <1-6> <a\|b\|c>`. A capstone at 45, its second rank at 50: `talent capstone <a\|b>`. Respec is free at home. |
| Subclass | Picked at 10 (`subclass <id>`); switching is free at home, and each keeps its own bar and talents. |
| Program | From level 5. A routine for each virus, in sentences checked top to bottom each cycle; Loadout → Program. |

## Shared statuses

Each class makes one, and anyone's hits cash it in.

| Status | Made by | What it does |
|---|---|---|
| Exposed | Breaker (Exploit) | Hits on it crit 25% more often. |
| Throttled | Bastion (Rate Limit) | Its attacks deal half damage. |
| Tagged | Infiltrator (Tag) | Burns on it deal 50% more; its timer shows through a veil. |
| Hooked | Operator (Hook) | Every hit on it deals 6 more, helpers and burns included. |

## Gear words

What each subclass chases, in the order it chases them, is under *Gear* in its guide.

| Stat | What it does |
|---|---|
| Damage | Adds to every skill hit by its size, and a share to burns and helpers. |
| Crit | The chance a hit crits. Everyone starts at 5%. |
| Payload | Adds to every burn tick and helper hit. |
| Integrity | Your max Integrity. |
| Restore | Makes every heal you cast bigger. |
| Clock Speed | Fills a meter each cycle; a full meter ticks every cooldown one extra cycle. Up to 25%. |
