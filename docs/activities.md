# Activities: what to add for variety

A brainstorm with the designer (October 2026) on more things to do, at every scale: the fight, the room, the run, home,
the floor and the long term. This page keeps what was wanted, what was cut and why, so a later brainstorm doesn't
offer the cut ones again. Only the scanner is built (GAME_RULES.md "The scanner"). **Every one is prototyped first** as standalone applets (pages in the
session's scratchpad, never in the repo), shown as screenshots, before any of it goes in the game.

## The bar a new activity has to clear

- **It changes a decision.** A modifier you only put up with is tedium. If you still clear the server the same way, it
  isn't worth its rule.
- **It never asks a player to change class.** No rule favours one class or subclass: players keep the class fantasy
  they chose. A rule works with every class's core kit.
- **It doesn't assume a kit.** Some players one-shot parts; some have no support skills.
- **It rewards attention,** never punishes its absence (the standing rule: friction, not spikes).
- **One rule, not a subsystem.** No feature creep.

## Wanted: prototype these

| Activity | What it is | Open points for the prototype |
|---|---|---|
| **More puzzle rooms** | New boards beside Quarantine, Hunter chase, Cascade and Ping sweep. Named gaps first: **Defrag** (floor 5: slide fragments into one block), **Deadlock** (floor 6: a ring of processes each holding a lock; pick the release order so all finish), **Bit flip** (floor 8: Lights Out on a register, to a target word). New: **Packet routing** (rotate wire tiles to join a source to a sink, on the room map's dot grid), **Hex dump** (find the planted string in a dump), **Cryptogram** (a substitution-cipher note; letters you've solved stay solved on later boards) | Which read well at a glance; board size; what each pays (the puzzle rooms' one rule holds) |
| **The scanner** | **Built** (GAME_RULES.md "The scanner"): the Listening Post, LANTERN's hub beside HOME on the map, found through the thread Nine Days Deaf, which starts when numbers break into the radio chatter: its terminal's Tune window is lantern-rx's pad: find the station's cloud with your light, hold the lock, catch its symbols (the decoder for its kind). The post tapes the last broadcast to play back once. Numbers stations pay lore (a hit schedule read out to the crews), pirates a market tip, distress calls a thread | Kept for later: *Bearing*, an Antenna knob and a teal beam from HOME across the map, a station fading outside ±25° of its source |
| **Your house** | **Built** (GAME_RULES.md "Your house", docs/house.md): Rig → House, a cutaway whose floors open with achievement points, and ASCII furniture from achievements. | Thresholds against real pacing; the phone |
| **Rivals** | Named, recurring runners, one per crew, who grow with you across the floors and remember your last meeting (wick has a line for it). On a server, a rival walks toward the vault; their lineup shows as 2 or 3 virus chips. Meeting them is a trainer battle: their viruses one after another, your Signal carrying over, and between fights they counter-pick (burn their first one down and the next brings a Patcher). First to the vault takes its contents; beat them and you take theirs too. You never lose anything. | The roster and their personalities; the lineup between fights; how a run with a rival on it reads on the map |
| **Leanings** | **Built** (GAME_RULES.md "Server kinds, specials and quirks", docs/leanings.md): Venting, Wind-up and Brownout, one a traced server, on its card and in its fights. | |
| **wick's card** | A 3×3 card of different activities (a Cascade win, an Exfil, a lair kill, a trade…). A line pays; a full card is a cosmetic. No timer: a finished line's three squares are replaced, weighted toward what you haven't done lately and what's open at your level. **Picked (prototype):** in Mail, a row above Contracts with a mini 3×3, the card in the reading pane; *Tiles* (a tile a square, lit amber when done, flips to its replacement). A done square's position keeps a corner notch through the swap; the full card is all nine notches. A finished line is a News line, not a page. | What a line pays; how squares are chosen |
| **Dead runner** | A room where a crashed hacker's session sits: their rig (a real build: class, subclass, loadout), one item from their stash, and their last log, which says what killed them (a hint about this server's Resident or an elite's tells). Sometimes their ghost session starts a thread. With real players, later: a player's disconnect leaves one. **Picked (prototype):** a **rare room** (★ like a rare spawn): one server in 25, at most one a server, never on your first servers; the stash (3 protocols, take 1) rolls like a rare spawn's loot. Chip: a cracked NET ID badge, the runner's handle on the plate, amber until taken. Card: the *session dump* (rig and log in one terminal block, cycle-stamped, their voice, no advice; the stash as rows with Take). Later, its runner's routine for the room's virus too: a few a floor (docs/routines.md 35). | The log's lines per Resident and elite |
| **Runners** | The people on the net: a stable cast per network with jobs and someone's frozen money to chase, met in the world and hired as crew; a friend takes a runner's slot (docs/runners.md) | Looks picked (the Rail; meeting and hiring). Next: build R1 |
| **Open vault** | **Built lean** (GAME_RULES.md "Run cards", feel pass build 7): a run card; the vault stands open, no key needed, with twice its files, for 8 of your moves, then locks as usual. The bar: it changes your route (go for the vault now, past its key's elite, or clear as you would), works for every class with no kit, and costs nothing if you ignore it | Played and kept? Then its weight in the deal |
| **What pays what** | **Designed** (docs/pays.md): gear general; on top, each activity pays its own thing at today's value, and every currency is spent somewhere | Supply orders (economy.md 3), so every ware has a buyer; the ticker, for reacting |
| **INIT's table** | The process table's count, filled by logged-on time and emptied by breaking orphans; its bands change fights, drops, XP and events (docs/init-table.md) | A prototype of the count over a session, and the bar's look |
| **The ticker** | Market cards that move hub prices, each with a reason in its owner's voice (docs/ticker.md) | Mock-ups of three looks in the market window; pick one |
| **Quest sites** | **Picked** (docs/sites.md): the director mounts a temporary server on your floor: a Rack pull, a Settlement run, a runner's trade. Each pays its own thing on top of gear | Build order; sizing each one's pay |
| **Off-map servers** | Small handmade servers found only from clues (the scanner, a dead runner's log, a cryptogram, wick), never by tracing. The Museum (retired viruses from old builds), a LOWLIGHT safehouse, a dev box (debug viruses with every number shown), the Graveyard (dead runners' sessions), a pirate station (the scanner's broadcasts). | How many; how a clue puts one on the floor map |

## Virus roster (prototyped and kept)

Variety across viruses, one rule each, with an answer in every kit.

| Virus | Kind | Rule | Note |
|---|---|---|---|
| **Adware** | Room body, floors 1–2 (**built**, GAME_RULES.md "Room bodies") | Spawns Ads that never attack while the Spawner lives, in turn: a Sponsor (the other parts hit harder), a Banner (they take half), a Splash (every hit on you lands at one flat number); a broken ad pays a few credits | Must not be farmable: one Ad of each kind alive at most, and only the first 4 a fight pay (December 2026: the cycle-12 stop went, the three kinds came in). Kept: each Ad its own row with ¤ 4 (¤ 0 once 4 have paid), *+N ▸ POP* and *=N ▸ POP* in the Popup's attack column; an *Ad spawner* row with *n/3 alive*, *¤ n/4 paid*, *+ BANNER* and *capped* |
| **Scareware** | Room body, floor 2 (**built**: the False Alarm, GAME_RULES.md "Room bodies") | Some tells are bluffs; a bluff's chip flickers off the beat. Answer the real ones | Kept: a red beat lamp by the cycle; a real charge's strip pulses on it, a bluff's flickers off it. SIGINT on a bluff floats *BLUFF* and its cooldown is spent |
| **Spyware** | Family | A skill used twice in a row is learned (an icon on its part) and does less to it | Kept: per part, for the fight. Seen once: a dashed ○ code on the part and *○ seen* on the key; learned: a red ◉ code and *LEARNED · ½* (half damage, Crack 1 ◆ fewer) |
| **Journaler** | Strain | Every 5 cycles it rewinds its parts to 3 cycles before; a ghost bar shows where to | Kept: Integrity and ◆ go back to the start of the cycle 2 before; a broken part stays broken. A *Rewind* row with *● save* and *↺ rewind ▸ cN*; a hatched ghost on the bar; *↺ +N* on each part in the rewind column |
| **Molter** | Strain | At cycle 8 it molts into its v2 form: re-armed, one part more, better loot | Kept: a *Molt* row whose chip shows v2, +1 part and the new loot 3 cycles out, *+N ◆* on each part; HUD chips *v1*/*v2* and the loot. Broken parts stay broken |
| **Cocoon** | Part | No attack; hatches into a stronger part at cycle 6 | Needs more ◆ or Integrity than a usual third, or it's always broken first. Kept: 95 Integrity and ◆3 beside a 50-Integrity basic; a *hatch N* tag and a Hatch chip naming the Moth's Integrity, which keeps the Cocoon's damage |
| **Anchor** | Part | While it lives, no other part drops below 1 | Kept: no attack; a steel tether to every part, a steel floor line on their bars, *held at 1* and *−N · HELD* |
| **Mesh node** | Room virus | A part more for each live room beside it, its links drawn on the map | Kept: steel links to the rooms beside it, each with a *+1* node (dashed *+0* once cleared); its card lists a Node part per linked room |
| **Burner** (rework) | Strain | Each part lives 3 cycles, then is thrown away for a fresh one, its damage gone; a part broken in time isn't replaced | Was "deletes itself at cycle 10": boring. Kept: a 3-cell red fuse and *#n* on each part, staggered; *↻ fresh +N* in the column it's replaced |
| **Cavity** (rework) | Strain | A pressure gauge of 10: each skill adds 2, key 1 drains 1. Open only in a 3-cell band (4–6); over it every part heals 8 a cycle, under it every part patches 1 ◆ a cycle | Was "heals when you fire no skill": you always fire skills. The first prototype let key 1 alone stay Open and win. Kept, the *band*: steel cells under it, bright in it, red over it, *OPEN* / *+8 HEAL* / *+1 ◆ DRAIN* beside it; keys show ▲2 / ▼1, coloured when they'd leave the band. A fight starts at 4, so the rhythm is a skill, then key 1 twice; stepping out (a SIGINT, an Overload on Open) costs a cycle |
| **Museum classics** | Named elites | CREEPER, ELK, BRAIN, CHERNOBYL, SLAMMER, MORRIS: wanted, but each needs a mechanic not already discussed | — |
| **Rare daemons** | Daemons | A ★ rare and a legendary tier beside the common 40: sidegrades with a rule no common has. Sources open up (golden invaders, rivals' signatures, dead runners, the Museum, roamers); invasions stay the only source of the common 40. A small legendary set. Some are **native**: each network rolls its own, like native uniques, so the rest are found on other players' networks (a member's servers, co-op) | Profiles proposed: Metronome, Familiar, Rubber Duck, Paperclip, Shuffle, Archivist, Stray, Pay Day; rivals' Cutting, Auditor, Shh; legendaries Heisenbug, Maxwell, Kernel Panic, INIT. (Reaper is taken: a common.) Prototyped; picked: the Roster's ★ Rare and ★★ Legendary groups as **rows** like the commons (an unfound one names its source: *Native to nyx's network*, *KUDZU, after 3 wins*); a **hairline** violet frame with ★ on its corner (a legendary's double, ★★); cards in WoW grammar with the source muted last; Heisenbug marks every part you aren't targeting with a dashed violet **?** in the aim rail, which turns into **HB** on the part it hits. |

## Kept for later

- **Signal storm.** A front that crosses a floor over an hour. On a Mapped or held server it brings every room back at
  once with storm-touched viruses that drop more, so finished servers are where it pays.
- **Par.** A move count for a clear of a Mapped server. Only from a solver's true shortest walk (doubling back
  included), shown only once Mapped, and missing it shows nothing.
- **Fight ideas, not yet discussed:** fixtures (a neutral prop on the board: a capacitor, a coolant line, a loose
  cache); wired parts (break both within 2 cycles to short them); *Engage hot* (a visible third part for a better drop).

## Cut (don't offer again)

| Idea | Why |
|---|---|
| Room conditions (Overheating, Packet loss, Low bandwidth) | Tedium that doesn't change how you play. Mythic+ affixes work for Mythic+; roguelites like Slay the Spire leave them out |
| Live capture (leave a part at 10% and extract it) | Not wanted; hard on a kit that one-shots |
| Bystander (a process to protect in the fight) | Assumes support skills not every class has |
| Infighting (bait one virus into another) | Tedious |
| A central exchange (a stock market for code and components; docs/exchange.md) | Tabled (November 2026): it over-complicates the game. The hubs' markets stay as built |
| Overclock rack (pick a buff for the next fights) | Belongs to games where you blow everything up; this isn't one |
| Ripening cache | Feature creep |
| Class-flavoured server moods | Push people to switch class |
| Weaknesses by damage shape (burst, burn, helpers, spread, reactive) | A part weak to one shape favours the class that deals it |
| A world that moves while you're logged off | Hard to design around. Factions gaining and losing ground while you play came back (November 2026): docs/market.md |
| Trace-back after an invasion | Repeats systems already there |
| Daily seed | Out of scope for now |
| Home layout as tower defense | The house is a cosmetic, not a defence game |
| Port knocking | An intrusion metaphor |
| Rabbit (tiny copies that breed) | Too close to the Replicator |
| Negotiator (a deal at half Integrity) | Not wanted |
| Coalesce (fragments merge) | No decision: you kill the fragment every time |
| Beacon (calls allies for more loot) | Farmable |
| Held item (a visible protocol on a part) | Not wanted |
| Ballast (slows attacks while alive) | Not wanted |
| Magpie (gets richer the longer you wait) | Rewards waiting |
