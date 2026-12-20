# BLACKBOX — game rules

How the game plays today, rule by rule. Numbers live in `dist/` (`data.mjs`, and the module named beside a rule).
Design plans live in `docs/`; the code map is README.md.

## Overview

### First launch

A browser's first new game opens with a card on how the game was made (with Claude); **I understand** goes on, and it never shows again in that browser. Every session opens with the power-up (the Horizon): the monitor comes on, a line of light spreads across it, the
black box stands on it, its outline draws itself round while the game loads its sounds (the *Trace*), then its light
leaks round the edges, BLACKBOX settles low on the screen, and **Press any key** waits (a tap on a phone). The game is silent behind it (no music, room tone or effects; a first launch hears only the Horizon's own sound) until that key. A returning session's prompt opens Halcyon's line (the *Carrier*), or its key does where the browser holds audio till a key. A key
while it's coming on lands the picture at once; the prompt waits for the outline, never more than 6 s. A new game first plays the cold open (about
55 s; any key or tap skips it; it plays with Motion off too): KESSLER's clearing house over fifty years, its process table
filling until the frame sticks and NETWORK OFFLINE, then a colder machine recovering. It is someone else's machine, so
it plays off the monitor: on a desktop the room goes dark over the bezel first and comes back up before the login. Then a bare terminal:
`blackbox login:` asks for a handle (2–16 letters, numbers, dots, dashes or underscores); the password, Halcyon's,
types itself. An encrypted transmission from Halcyon Mutual's Office of Loss Prevention says the terminal
was set up for you and that wick of LOWLIGHT will write. Then you pick a class (Classes and loadout): its drawer lists
what level 1 starts with (the basic hit and the first core skill), and on a phone Start stays at the screen's foot. With
`?practice` a **Practice** offer follows, skippable: a training virus on its own state (tutorial.mjs, four lessons: type
the command, or pick a key and click a part; Continue after each), never the save. It is off until the designer keeps it
(`PRACTICE.offer`). Start lands in your class's own rhythm over a boom (the Breaker cuts dead, the Bastion rings on, the
Infiltrator's spreads out late, the Operator's comes in three beats); on a desktop its square flies into the top bar and
becomes the Level chip, the map comes up under it and SPRAWL-00 rings. Then wick's first transmission comes in over the
map (Transmissions).

### The loop

1. `connect sprawl`: **SPRAWL-00**, the starter server, a plus of twelve stray rooms, an arm of three each way
   from the entry, a level a ring (1 beside the entry, then 2, then 3; `ZONE_BAND`), RELAY-KING's Core at the top
   arm's tip. A stray in the outer ring brings three parts (`CONFIG.zone.fullFrom`; a third when its family has one open,
   one stranger a fight still holding), so the first three-part fight comes by level 2 or 3. An older save's SPRAWL-00 is laid out again on load. Walk into a room and `engage`. Your first two kills there hit at 60%
   (`CONFIG.zone.starterHit`). It reboots like every server: a kill's pay is the visit's until you jack out (Visits),
   and the room fills again 90 seconds later. Its Core opens from level 3.
2. The network is a stack of eight **floors**; SPRAWL-00 is floor 1's entry. The servers linked to what you know show
   as **?**: kills and first clears **trace** them, and at 100% one is located (Floors, The hidden network).
3. `connect <server>` starts a run. Out on the net your health is **Integrity** (100 × your power, plus gear). It carries
   between connections and rests back at home (Visits).
4. Walk the server's rooms, take the vault's key from its guard, open the vault, and beat the **Resident** in the
   Core to take the server over.
5. Each floor has an exit (▼) down to the next, deeper and higher in level.
6. `jack out` to bank your pack. **Invasions** come at HOME and chip its Integrity until you intercept them (Home).
7. **Mail** gives it all a reason: LOWLIGHT's storyline, contracts from Halcyon Mutual and the factions, each floor's
   job chain, and the Shops (Mail and contracts).

### Found or bought

Nothing is made at home. Every protocol and relay is **found** (drops, vaults, contracts, events) or
**bought** (the hubs' Shops).

## Fights

### The fight in one paragraph

A virus is its parts: a basic attacker, usually a signature part, sometimes one or two more. Each part wears **armor
chits** (◆): a hit on armor does no damage, however big, and breaks a chit. Strip a part with small hits, then finish
it with a big one. Every part owns one telegraphed attack, and your command always resolves first, so a part you break
on the cycle it would fire never fires. Only attacks cost you anything. Leave a part bare too long and it patches a
chit back. From level 6 a virus also announces big moves ahead (**tells**), and the part you've left alone is the one
that winds up.

**Fight length** (`CONFIG.length`): on your Integrity, a fight at your level in its blues runs about 15 cycles, an elite
about 25, a solo boss 30 to 35, for about the Integrity a shorter one cost. A virus's Integrity is ×2.2 at level 1 up to
×5.5 at 45 and its hits ×0.33 to ×0.5 (steeper late, so a mob ten levels down still falls fast); a plain hit stays
under about 12% of your max. No hit is capped: each is its attack's own number.
Your sustain shrinks with it (`potency`): a heal you take and your skills' flat shields are ×0.2 to
×0.3 (`length.heal`), and a heal drawn from your damage (lifesteal, Leech, Reclaim, Checksum) half of 1 ÷ the Integrity
factor (`length.drawn`). Adds (fragments, Packages, Droppers), breaches and crew bosses keep their size.

### Rules, one per layer

| Layer | Rule |
|---|---|
| Win | Reduce the virus's Integrity (the sum of its parts) to zero. |
| Parts | 2 to 4 a wild virus (Viruses), each with an attack on the timeline. Breaking a part stops its attack and can drop components (Components). |
| Armor | Chits on a part (◆; a part wearing 2 or more wears half again: 2 → 3, 3 → 5). A hit on an armored part does no damage and breaks one chit; a heavy hit from your command (40+ base, `CONFIG.heavyHit`) breaks two, and Kill Process always breaks two. Burn ticks, helper hits and each target of a spread hit break one each. Armor-piercing hits (Backdoor and the like) go straight through. A hit spent on ◆ logs as absorbed and floats *◆ ABSORBED*, never MISS; the tray turns a key's icon steel when armor would absorb its hit. |
| Patch | A part with no chits left patches one back 5 cycles later (`CONFIG.patchDelay`), unless it breaks first. The timeline shows the patch (◆ patch). |
| Veiled | Ghostroot and the Sentinel hide a part's timers while it still has armor. Strip it, or Tag it, to see them. |
| Stakes | Damage is the only threat: your Integrity (0 on a run: a disconnect, home at 1 with the Warm cache and its held XP lost; at home it stops at 1: Home). Nothing takes your credits or files. Ransomware encrypts (a stack that hits you every cycle until the Encryptor breaks), Worm spawns fragments that gnaw every cycle, Ghostroot's Scrambler hits and scrambles you. |
| Time | One command a cycle; entering it turns the cycle at once. A command is typed, or keyed: a skill's number arms it at the part it hits with none named (the row lit; its key plays the skill's brew), ↑ ↓ or Tab move it through the parts, and Enter or its number again fires it (another number swaps the skill, kept on that part). Or clicked: a skill, then a part, and a part picked first fires the skill picked after. Typed nothing, a cycle lasts 12 s (`speed relaxed`; normal 8 s, fast 5 s; the top bar's button). Enter on an empty line or `now` resolves it now. One entry a turn: until the last turn has played out (the virus's answer, its numbers landed and a beat, its ability effects, lashes and shakes done: 0.45–2 s), another order or empty Enter waits (its key lit teal, queued), the last one kept, and goes in the moment it has. The cycle's clock holds while a press waits, so a press late in a cycle is that cycle's order, never an extra one after auto-repeat. A fight's rules count cycles, so it plays the same at any speed; the world's clocks (invasions, sites, the market, the retainer) run in real time. No attack lands on cycle 1. |
| Order | Your command (or your routine's) → your daemons → burns → helpers → heals over time → encryption → attacks due → patches. |
| Crits | Any hit you land that does damage can crit for +50% (5% base, plus Crit and Crit Damage). Enemy damage attacks crit 10% of the time from enemy level 3. Timeline numbers show the normal hit, after your Block. |
| Misses | Your damaging skills miss 5% of the time against a same-level enemy, +1% a level it's above you, −1% a level below, less your Accuracy; the HUD shows *you miss N%*. A miss spends the cooldown. Enemy attacks miss you the same way, plus your Evasion (up to 20%). Burns, helpers and utility skills never miss. |
| Level gap | From one level up, each level an enemy has over you takes 5% off what you deal it (never under 40%) and adds 6% to what it deals you (`CONFIG.gap`), on top of its own level's 6%; below you, 3% a level the other way (up to +15% dealt, −30% taken). |
| Resists | A part above you resists your delays, stuns, jams and statuses (Rate Limit, Throttle, Quarantine, Suspend, SIGINT, Tag and the like) 10% of the time a level, up to 75% (`CONFIG.resist`): the skill does nothing, its cooldown is spent, and the board shows **RESISTED** and a *resisted* tag on the part. Accuracy doesn't help. |
| Clean | A fight where nothing got through says so. |
| Idle | Type nothing and you fire key 1 at the last part you hit (from level 5, your routine moves instead: Routines). `hold` does nothing. |
| No part picked | A skill that needs a part goes at the last part you hit, else the part that attacks soonest. |
| Delays | Skills push an attack back (the Warden's Suspend and Quarantine, the Hijacker's Jam and Spoofed ACK, SIGINT's read of a tell), and so do talents, capstones, uniques, set bonuses, daemons and Stealth. **One delay a wind-up:** once an attack has been pushed later, no other delay moves it until it lands (or is cut); the next attack can be delayed again (`delayAttack` in combat.mjs). A held attack wears a teal pause mark. A delay moves an attack, never a tell's own clock. A miss is not a delay. |
| Edge | Each subclass's signature passive, from level 10 (Subclasses). |
| Encryption | Each Encrypt adds to a stack that hits you every cycle. Breaking the Encryptor clears it. A ◆ on you stops an Encrypt; shields soak the stack's damage; Purge and Rollback wipe it. |
| Scramble | For a couple of cycles, each of your attacks has a 25% chance to hit you instead, at half. A ◆ stops it. |

`jack out` mid-fight (or the red **Jack out** key, two clicks) takes **2 cycles** (`CONFIG.jackOut`, combat.mjs
`startLeave`). The virus keeps attacking and only defence fires (shields, heals, delays, buffs); attacks, auto-repeat
and your program hold. A teal **↑ out** chip on your row marks the cycle you leave. `jack out` again, or **Stay**, calls
it off. You leave with your pack, the virus stays, and the reconnect wait counts it as a disconnect. The auto jack-out
rail starts the same count. Not on a breach, or while a hunter has your trace.
When the count runs out the fight is torn up and off toward you as the map lurches up into place, HOME ringing teal
(the *Snap*: a relay over a whoosh, a plate as the map lands, the Latch). Then the **Jacked out** card: the Warm cache's
XP bar, what banked as amber chips, a red row for the virus that holds the room, and Reconnect with its clock. wick
waits until it closes. Motion or Screen effects off: the sound and the card at once.
Leaving the fight screen pauses a live fight.

### The interrupt

Every part has two ticks on its bar, at 50% and 25% of its Integrity. Take it across one on the cycle its move is due
and that move is cancelled (*INTERRUPTED*); its schedule goes on as if it had landed. Each tick works once a fight:
crossed with nothing due, it's spent for nothing, and one hit across both cancels one move at most. Burns, helpers and
daemons count. Fragments, Packages, Droppers, the Spam Flood and the Mutex have no ticks. A queued command says *cuts*
or *−tick*. A charge riding the cancelled
move is called off with it.

### Tells (tells.mjs)

**Tells are the big moves you plan your interrupts around.** Every virus that fights you alone has them from level 7 (levers come first, at 6):
wild viruses, guards, elites, strains, champions, solo bosses and invaders. Crew bosses have their own mechanics.

**Nothing lands unannounced.** A tell is said once in the log and sits as a chip on its part's row, in the column it
lands, until it does. The chip says what it does, never the answer; an amber SIGINT mark sits on it when SIGINT can
stop it (a cast, from 17 a charge too). Its number is its price (`tellPrice`): a charge's hit, a cast's
extra damage over its 4 cycles in red (*−15*), a Self-Update's Integrity (*+55 hp*), a seal's ◆ in steel (*+4 ◆*).
Hover it for what happens; nothing on the board says how to stop it. Breaking a tell's part always stops it.

**Interrupts answer tells** (docs/tell-audit.md): SIGINT or a cut, the same for every class. Every kit plays
without tells; each class has one optional slot-in for tell-heavy fights, off its `rotation` preset (Breaker
Backfire, Bastion Quarantine, Infiltrator Fuzz, Operator Reroute). Talents never fire on an answer.

| Kind | What it is | What answers it | If you don't |
|---|---|---|---|
| Charge | The part's next scheduled attack, much bigger, 3 cycles ahead. | A cut on that cycle, or a built answer (Backfire, Spoofed ACK, Blackhole; Hijack turns it on another part); soften it with ◆, a shield, Brace, Bulkhead. From level 17 SIGINT cuts a charge too. | ×2.5 to ×3 the plain hit. Charges don't crit. Then the after-effects. |
| Cast | *Casting*: a buff on the virus for 4 cycles. From level 10. | SIGINT or a cut on its part in its two-cycle window, or a class's slot-in (Quarantine, Fuzz, Reroute with 2 or more helpers). SIGINT before the window is refused and keeps its cooldown. | Double Extortion: its attacks hit 35% harder. Persistence and Call Home: its attacks repeat a cycle faster. Self-Update: every part grows by a quarter of the Integrity it has left. Then the after-effects. |
| Seal | A dial, from level 7: the Sentinel's Blacklist, elites and bosses. | Strip its part first, as far as it pays. Bit Rot and Cache Poison make it fail even with ◆ on. | Each ◆ its part still wears gives one ◆ back to every part, never past a part's max. It takes the same share of your ◆ and shield and leaves you Corrupted at that share. |
| Mimic | The Mimic (ghostroot, from level 8) records you; on its beat it copies the command you fire and turns it on you, with each helper you sent onto it after the beat was said. | Fire what costs least to have copied (a strip when you wear no ◆, a heal when every part is whole, a small hit), hold, or cut the Mimic on its beat. | What it copied (Third parts: the Mimic). |

- **No pile-ups.** A charge never lands on the same cycle as another part's heavy attack, or on the Mimic's beat.
  Below level 17 one tell is live at a time; from 17 two can be, never on the same cycle. **An elite** with a clash has one
  more live, and its tells may land together when a cast is among them (its window opens a cycle early: answer it then). After a tell lands or is
  answered, the next of its kind waits 7 cycles, plus up to 2.
- **Two clocks.** Once a fight, as an elite with a clash says its seal or cast (a clash with neither: its first charge),
  it times a one-off Overcharge on another attacker (none: on the same part) to land on that cycle (`TELL.elite.clocks`).
  One command answers one; answer the other early (strip the seal's part, SIGINT the cast a cycle ahead). Both chips
  carry a red clock.
- **A fixed part.** Each tell sits on one part: the signature for its charge, cast and seal, the plain attacker for
  Overcharge, the rule's part for a strain's charge. A boss's charges and casts stay off its ♛ part while another can
  carry them.
- **Reading pays.** A charge, a cast or the Mimic's beat answered **staggers** the part: Open (50% more damage from
  everyone) for 2 cycles and its next attack a cycle later (a solo boss: Open only). A seal stopped by a strip readies
  the skill that did it. Each read adds a tenth of the kill's XP, up to 40%, and reading every tell in a fight (two or
  more said, none landed) rolls its loot once more.
- **Ignoring hurts** (`TELL.tiers`): a charge or cast that gets through knocks your last skill **Offline** for a cycle
  (from level 7; never key 1 or SIGINT), and leaves you **Corrupted** (3% of your max a cycle for 3 cycles at 10–16,
  4% from 17; Purge, Scrub or Rollback cleanses it).
- **A boss's beat** (Boss acts): the Resident's Rent, RELAY-KING's Broadcast, REPO MAN's Collection and HOLLOW CHOIR's Mimic.
- **Helpers count** (docs/puzzle-fights.md 3.2). A helper's hit is your hit on every lever: it can set off a Tripwire,
  cut a part's move or boot a Spare, and on the Mimic's beat each helper you sent onto it after the beat was
  said is played back at its own size (`caughtHelpers`). Helpers never cut a tell on their own. On the board each
  helper's hits left show as teal pips in its part's columns; a pip that trips a lever is edged red.

| Levels | A wild virus brings | Live at once | Charge | After-effects |
|---|---|---|---|---|
| 1–5 | None: the ticks are the lesson | — | — | — |
| 6–9 | Its charge | 1 | ×2.5 | Offline |
| 10–16 | Its charge | 1 | ×2.5 | Offline, Corrupted 3% |
| 17+ | Its charge and its cast | 2 | ×3 | Offline, Corrupted 4% |

An **elite** brings one more from level 7 (its clash's tell first, then its family's seal and cast), each charge's extra 15% bigger; a **solo
boss** brings three, its charges ×2; a **champion** invader the usual ones, its charges' extra a tenth bigger. SPRAWL-00's first two kills
bring none.

**Who brings what** (`TELL_SETS`): Ransomware Full Disk (its Encrypt plus a burst of encryption for 3 cycles, its Encrypt × (mult − 1) a cycle), Double
Extortion, Overcharge, Key Rotation. Worm Mass Mailer (a Replicate that hatches two fragments), Self-Update, Overcharge,
Resync. Ghostroot Possession (a Scramble two cycles longer), Persistence, Overcharge, Go Dark. A strain brings a charge
of its own on its rule's part, and its lineage's cast and seal. Guards: the Watchdog's and the Tracer's Lock-on, the
Crawler's Infest, the Shredder's Deep Shred (it also shreds the newest code or credits file in your pack), the Bouncer's
Battering Ram, the Sentinel's Blacklist (a seal); from level 10 each also has Call Home.

### SIGINT

The **-** key (`sigint` or `interrupt`), everyone's from level 10: it stops a cast while it compiles (a crew boss's or a
virus part's), and from level 17 in a solo fight it also cuts a charge on its cycle. With a cast and a charge both in
their windows it stops the cast. Ready every 8 cycles; it takes your command for the cycle. While a cast or charge is
on the board, its tooltip has a line for each, red while SIGINT will be ready in time, muted when it won't.

### The Sync Window

On **25% of cycles** a window (10% of the cycle) opens on the Now column's cycle bar, inside the first half, at a new
spot each time; up to 3% of the cycle either side still counts. The **Sync** stat adds to the chance (up to +50%). Fire
your command while the bar is inside it and it **syncs**: +10% damage, plus your class's bonus. The window's spot comes
from the fight and the cycle, never the game's dice.

| Class | Sync bonus |
|---|---|
| Breaker | Breaks 1 more ◆ on the part you hit |
| Bastion | Shields you for 8 |
| Infiltrator | Extends your burns on the part you hit by 1 cycle |
| Operator | Each helper strikes once more |

**Infiltrator Surprise:** an Infiltrator's first command of a fight lands synced, no window needed. On top of the sync
bonus: Inject ticks once at once, Tag lasts 6 cycles and its burns tick +75%, and Keepalive stretches burns 4 cycles. Auto-repeat, your routine's moves and later steps of a `;` plan never sync.

### Planning ahead

Separate commands with `;` to plan up to 3 cycles: `exploit encryptor; overload encryptor; spike pulse`. The plan
shows across the *You* row (dashed: later cycles). A new command replaces the whole plan; `cancel` clears it. A later
step that can't fire is skipped with a warning. Add **`last`** after the target to send your command to the back of the
cycle, after your crew's. Type a skill's name or press its key; targets take prefixes (`spike enc`). If your target
breaks before your turn, your command goes at the next threat.

### Statuses

Each class makes one, and anyone's hits cash it in: **Exposed** (+25% crit chance on it, 2 cycles; Breaker),
**Tagged** (burns tick +50% and its timer shows through a veil; Infiltrator), **Throttled** (its attacks deal half) and
**Quarantined** (+25% damage while its attack is held; Bastion), **Hooked** (+6 on every hit, helpers, burns and a crew's too, summed into one Hook hit before the virus's turn;
Operator). An Operator runs at most 6 helpers at once.

On the board every status you put on a part is a 20px chip under its bar, the cycles left on its corner: teal, a burn
orange, a helper violet (`part-status.mjs`). Its name and rule are in its tooltip. The subclass statuses (Rotting,
Wired, Revoked, Unmasked and the rest) show the same way. Above the bar the part's name stands alone, its ◆ and
Integrity on one line under it.

What is on you sits in the HUD's Status column the same way: a 26px square each, its glyph centred and its cycles
left (or its size: a shield's 12, your ◆) on its corner, red for what the virus put on you, teal for your own, violet
for helpers (view.mjs `statusChip`). Its name, kind and rule are in its tooltip. A phone's one-line HUD lists them in
your bar's card.
Your gear that waits on a condition leads the row as one square (view.mjs `gearSquare`): amber with a count while any
rule holds, red while one costs you (Glass Jaw below 25%), dim while none does. Every rule is in its tooltip, live ones
first. The virus's statuses follow it, then your own, a hairline between groups.

### After a fight

A win shows a card over the virus: XP (one bar, any level-up), drops, code, components, leads and bounties. Enter on an
empty line goes back. A card or tip that waits for Enter (a scene, for its number keys) takes none in its first 0.6 s, nor
a held Enter's repeats; Esc and clicks close it at once. **Fast kills:** each class keeps your usual pace (cycles per 100 Integrity); from your sixth kill
with it, a win at least a quarter faster pays **+25% XP** (*Fast kill*). What's new carries **one mark**, an amber
dot (the *Dot*): on the top bar's tab (a phone's tab, or More), on the page's own tab and on each new thing (a skill's
tile, a daemon's row, a Codex entry met or with a part newly decoded). Pointing at the thing clears it, and the tabs clear
with the last one under them. New protocols clear when you open Protocols. An achievement's cosmetic reward is marked down to its section (Casing's
rail) and its tile, cleared when you point at the tile; a reward with no tile clears when you open its tab.

**Disconnect.** At 0 Integrity on a run you go home at 1 with everything the visit paid; the Warm cache and the XP
it held are lost (Visits). The screen holds on the hit with no word while NET stutters out (it stays dark until the server
lets you back), tears (the *Tear*: its bands slip sideways in steps with red and cyan seams; none with Motion off), drops to static with **NO CARRIER** and the server's name, then clears
onto the map: your signal runs home, HOME's outline draws itself round, and HOME lights with its bar at your Integrity
(bootfx.mjs `playReboot`; a key skips each). Then the **No carrier** card: the Warm cache's stacks and held XP struck
through (none, nothing struck), the banked pack as one line of chips under them (lost above, kept below); **Reconnect in** counts down live, rounded up, the longer of the server's wait and your Integrity
resting to a connect's need (its tooltip names which holds you); short of what a connect
needs, a **Restore** button with its credits fills your Integrity there (`restore`, as the top bar's **+**).
When the server's wait ends, NET blinks amber, a ping line says so (*MOTHWELL-SPUR-43 stopped tracing you.*), the
server's Connect sweeps and New plays. On a card still up (No carrier, Jacked out), the clock's row turns amber, reads
**Server open** and holds a swept **Connect**.
What took you out is one red row with what you took; open it for the **death recap** of the last 6 cycles (recap.mjs):
your Integrity as a bar a cycle, the hits that did it (biggest first, at most 4, the last hit tagged **Last**), and
**Taken**, **Healed** and **Shielded**; hover any of it for the sentence. A loss at home leaves you at 1 (Home).

## Viruses

### Families

Numbers at enemy level 6; Integrity and damage grow 6% a level, compounding (a level-1 virus is gentler, 80% of a match, ramping to
100% by level 6). More ◆ at 5, 7 and 10; from level 9 first attacks come a cycle sooner (never on cycle 1).

| Family | Basic part | Signature part |
|---|---|---|
| Ransomware (CRYPTJACK) | Pulse Node: 34, ◆, Surge 14 every 4 (first 3) | Encryptor: 38, ◆ (◆◆ from 5), Encrypt every 5 (first 4): +4 damage a cycle, stacking, until it breaks |
| Worm (SPLINTER) | Pulse Node: 34, ◆, Surge 12 every 4 (first 4) | Replicator: 38, ◆ (◆◆ from 5), spawns a fragment every 4 (first 3) with a 4-damage Splice. Fragments: 18, bare, gnaw 3 every cycle, at most 3 |
| Ghostroot (GHOSTROOT) | Pulse Node: 34, ◆, veiled, Surge 11 every 4 (first 3) | Scrambler: 40, ◆ (◆◆ from 5), veiled, Scramble every 4 (first 2), hitting for 9 |
| Cryptominer (XMRIG), from 9 on floor 2 | Pulse Node: 34, ◆, Surge 12 every 4 (first 3) | **Rig**: 40, ◆ (◆◆ from 5), Hash 5 every 2 (first 2), 1 more each landing. It heats 10 a cycle; at 100 it overheats and burns itself. Its ticks vent it, its own burn's too; past its last tick it burns out and **blows** on you for its Hash (a *Blowout* chip on the cycle). Break it first and it doesn't. |
| Wiper (SHAMOON), from 19 on floor 4 | Eraser: 34, ◆, Zero 12 every 4 (first 3) | **Degausser**: 38, ◆ (◆◆ from 5), Wipe 10 every 5 (first 3): takes your strongest ready key for 3 cycles (*WIPED*), its cooldown standing still. Never key 1 or SIGINT. |
| Botnet (MIRAINET), from 8 on floor 2 | Pulse Node: 34, ◆, Surge 12 every 4 (first 3) | **C&C**: 46, ◆◆, Volley 12 every 4 (first 4): every **Zombie** at once (6; 7 from 15, 8 from 25; 8 each, bare, no ticks or drops), so it shrinks as they break (*6 zombies*). |
| Logic Bomb (TIMEBOMB), from 12 on floor 2 | Trigger: 30, ◆, Tick 9 every 3 (first 2) | **Payload**: 70, ◆ (◆◆ from 10), no attack. A **fuse** of 8 (*fuse 8/8*) that your commands' hits on it burn, a hit on ◆ included; each of its ticks burns 2, and cancels nothing. At 0 it **detonates**: 35% of your max Integrity (never your last point), and it's gone with its loot. |

GLASSJAW writes the Cryptominer (and the Hashrat), TOLLGATE the Wiper and the Logic Bomb, SWARMLINE the Botnet. Their
rules run in any fight (`families.mjs`).
Servers, rogue folders and invasions send them once a server's level and floor allow (`network.mjs` `lateFamilies`,
lean 1.5 each); a random virus with no family named stays one of the first three. A Hash climbs like encryption
(the run's early and late steps skip it). A Cooler in the fight keeps the Rig at 10 heat a cycle; break it and the
Rig heats 25 a cycle, every Hash 50% harder.

**The Botnet: farm it or end it.** Break the C&C while a Zombie stands and everything left scatters: the fight ends,
paying 0.6 of a kill. Clear every Zombie first and the kill pays 1.5, until the C&C raises a broken one at full, 4 cycles later (*Raise* on its row; `BODY.botnet.raise`), and the pay goes back to 1×. Its ticks cancel a
Volley. **The Logic Bomb: count your hits.** A wild one's fuse is Contact's; the fight goes on against the rest after a
detonation. The Payload's ◆ are its own (none added), and it falls back on the fight's attacker: break that first and
it takes the attack over.

**Room bodies.** A traced server's rooms also field bodies by their authors (`families.mjs`), each from its level and only on its floors:
- **Trojan** (SWARMLINE, LANTERN). The Courier drops a hit and delivers Packages; the fight opens with one on the board.
  While the Loader lives, any damage to a Package unpacks it into two Droppers (Spray 2 every 2), and one left alone
  unpacks 5 cycles after delivery. **The Loader redeploys the Courier**: break it and it comes back 4 cycles later at
  half its max, every time (a Redeploy chip and a tether with a countdown while it's down). Break the Loader and the Courier stays
  down and stops delivering, and every Package breaks open at once: a Payload Box, ¤ 12–24 each. The Courier's ticks cancel a delivery; the Loader's delay the next by 2.
- **Adware** (TOLLGATE; floors 1–2, from 3). While it lives, the Ad Spawner puts an Ad on the board every 3 cycles, the
  next kind in turn that isn't up: one of each at most, a Sponsor there when the fight opens (`BODY.ad`). An Ad never
  attacks. A **Sponsor** makes every other part's attack 30% harder (a red *+N ▸ POP* in the Pop's column). A **Banner**
  halves the damage every other part takes (*shields* on its row, *½ dmg* on theirs). A **Splash** makes every damage
  attack on you land at 1.5× the Popup's opening Pop, past your cuts, reduction and crits; a shield still soaks it (*=N ▸
  POP*). The first 4 Ads broken pay ¤ 4 each; the Spawner's row shows *n/3 alive*, *¤ n/4 paid* and each beat's kind
  (*+ BANNER*) or *capped*.
- **Scareware** (PALEMASK; floor 2, from 8). The Alert's charge, **False Alarm**, is a bluff half the time (`TELL.bluff`),
  never the first of a fight. A bluff lands as the plain hit with no after-effect; a cut or a SIGINT spent on one is
  wasted (*BLUFF* floats). A red beat lamp sits by the cycle: a real False Alarm's chip pulses with it, a bluff's flickers
  off it.

**Attack sets.** Each spawn rolls its set (Ransomware Standard, Lockout, Hammer or Lockstep; Worm Standard, Bloom or
Wave; Ghostroot Standard, Ambush or Flicker; Trojan Express or Freight; Adware and Scareware Standard; Cryptominer Cold or Hot rig; Wiper Targeted or
Rolling, the Rolling Wipe taking your last key for 2; Botnet Barrage or Drizzle, a Volley every 2; Logic Bomb Contact or
Timed, a 6-hit fuse that every hit burns, burns and helpers too, winding back up 1 a cycle), and each part's first attack moves a cycle either way. A set changes when things land, not how much (within
5% over 20 cycles). The room's card never names it: you read it on the board, and the Codex keeps every set you've
faced. Bosses and the farm keep their own timing.

### What a wild virus is made of (parts.mjs)

A wild virus (a room's process, a courier, a bounty, an invader, a SPRAWL-00 stray) is 2 to 4 parts: a **basic** (or
two copies of it), usually its family's **signature**, and 0 to 2 **third** parts. Strains, bosses, guards and named
fixtures keep their own shapes. A traced server's process and elite rooms keep a fixed third (6 rooms in 10), drawn
when the server is built. Every number is a named constant in `PARTS`; `developer parts` shows them.

- **Levels 1–2:** the basic and the signature, nothing else.
- **The signature** comes in about 70% of fights from level 3, 55% from 10 and 45% from 20. Without it, another third
  takes its slot (never one that refers to it: a Lockbox, Mutex, Mirror or Idle Timer), its charge becomes an
  Overcharge on another part, and its basic is one that attacks.
- **Part count** (2 · 3 · 4 parts): levels 3–7 30% · 70% · 0; 8–15 15% · 70% · 15%; 16–30 10% · 60% · 30%; 31+
  10% · 50% · 40%. An elite and a ★ rare spawn bring at least three. From level 10 a fight of three or more sometimes
  doubles its basic (one in ten, one in six from 31): two copies at 60% each, a cycle apart, named *Strobe*, *Strobe 2*.
- **The total stays the same.** A fight's Integrity and ◆ are its family's two core parts' (×1.06 from level 3), shared
  out, so a two-part fight's parts are bigger and a four-part fight's smaller.
- **Damage profiles.** Every family deals the same budget over a typical fight at its level, in its own shape:
  Ransomware half steady and half ramp, Worm all steady, Ghostroot a third steady and two thirds burst, Cryptominer
  half steady and half ramp (the Hash), Wiper half steady and half burst (the Wipe), Botnet half steady and half burst
  (the Volley), Logic Bomb all steady on its Trigger, the one attacker (a Tick may grow to 2.6× its own; an unrolled
  Payload counts as 38 in its total). No single hit
  grows past 1.3× its family's Pulse Node; past that a part hits more often instead.
- **A missing role moves onto the basic.** No Encryptor: the basic's **Ratchet** stacks on the Encryptor's clock
  (an amber hatched chip, *▲ ratchet 7*, *Ratcheted* on you; Purge or Rollback resets it); no Rig, on the Rig's. No Scrambler: the basic's
  hits Scramble you, at most once every 4 cycles. Nothing steady: the basic takes its family's Surge too.
- **One stranger a fight.** At most one part you've never met (research 0), and a fight with one is never four parts.
- **One lever a fight** (docs/puzzle-levers.md 5). From level 6 every wild fight (every invasion too) carries one
  **lever**, a part whose rule makes the default move the wrong one: a beat (Mimic, Decoy), a part to break last
  (Tripwire, Zip Bomb, Hotspot), a part to break first (Lockbox, Mutex, C2 Node, Packer). A fight
  that already brings a stranger may have none, and a server fight with an objective has none (Objectives).
- **An elite's clash** (docs/puzzle-levers.md 4). From level 7 an elite carries two levers whose answers pull against
  each other, and no other lever but its floor's native. A ⇄ tag names both; its tooltip says the pull and the answer.

  | Clash | Families, from | The pull | The answer |
  |---|---|---|---|
  | Zip Bomb ⇄ its seal | Ransomware, Worm, 6 | The blast strips every part; the seal re-arms by the ◆ left on its part. | Break the Zip Bomb a cycle before the seal lands. |
  | Mimic ⇄ its cast | Ghostroot, 10 | SIGINT on the beat Hangs you, and the cast can land on the beat. | SIGINT the cast a cycle early, cut its part twice, or let it land. |
  | Tripwire ⇄ Lockbox | Ransomware, 16 | Half the held damage lands at once, and loud parts take 40% more. | Trip the wire, then break the Lockbox into its loud partner. |

  The Mimic ⇄ Lockbox and Decoy ⇄ Tripwire pairs are built but no family carries both yet. A clash that doesn't fit
  (a rule it breaks, a second stranger) is rolled again; none fits, and the elite carries one lever.
- **Floor natives.** A native is a third first met on one floor: the Zip Bomb and Hotspot on floor 1; the Idle Timer,
  Front End and Backlog on 2; the Limiter and Spare on 3; the Scraper, Bad Block and Cold Store on 4. On its own floor
  it weighs three times as much, four floors down twice (an echo: .exe builds); elsewhere it rolls at its own weight
  once its level allows. **Elites and ★ rare spawns** always bring one of their floor's natives, and a rare spawn at
  least three parts and 2 more budget points.

**.exe builds** (exe.mjs). From floor 4 a wild virus's part can come as its **.exe**: the same part, its rule harder or
bent a new way, its *.exe* red on the board (hover it for what changed). Each part with a build comes as it 15% of the
time on floor 4, 5% more each floor down (35% on floor 8); an elite or ★ rare spawn there brings at least one. A part
you've never met never comes as its .exe. Its research and Codex card are the part's.

- **Echoes.** A floor's natives come back four floors down (floor 1's on 5, 2's on 6, 3's on 7, 4's on 8), weighing
  twice as much there and always as their .exe.
- **Elites** from floor 6 bring their clash's parts as .exe builds.
- **Broken,** an .exe part gives one more component, and from then on its Codex card names the build.

| Part | Its .exe |
|---|---|
| Accumulator | Discharge every 4 cycles, not 5. |
| Strobe | Each Tick deals more than the last; a delay starts the climb over. |
| Repeater | A volley of three hits, not two, each at 80%. |
| Buffer | Shields every 2 cycles, not 3. |
| Cipher Block | +50% for each Encrypt, not 25%. |
| Fan-in | +100% for each fragment, not 50%. |
| Obfuscator | Tag reveals nothing while it stands. |
| Lockbox | Caps its partner at 15% a cycle, not 25%. |
| Mirror | A twin reboots twice, not once. |
| Decoy | Bends every 3 cycles, not 4. |
| Zip Bomb | A 1-cycle fuse, not 2. |
| Hotspot | Burns and helpers set it off too. |
| Mutex | A broken lock returns in 2 cycles, not 4. |
| C2 Node | Fragments deal 100% more, not 50%. |
| Idle Timer | Every part re-arms at 4 cycles, not 5. |
| Front End | Fronts its partner while it stands, ◆ or not. |
| Backlog | Its Ack cools your skill 3 cycles longer, not 2. |
| Limiter | Its cap holds every part while it stands. |
| Spare | Boots at 90% of the signature's max, not 60%. |
| Tripwire | Loud parts attack 2 cycles sooner, not 1. |
| Scraper | Gains up to 4 ◆ from what it takes, not 2. |
| Bad Block | Cracked heals lose up to 20% of your max, not 10%. |
| Encryptor | Broken, it leaves your encryption on, one step lighter each cycle; Purge still clears it. |
| Replicator | Each Replicate hatches two fragments, not one. |
| Scrambler | While you're Scrambled, a backfired attack hits you at full, not half. |
| Rig | At 100 heat it blows a cycle later instead of burning out: a Zip Bomb's blast on both sides, then it vents. |
| Degausser | Its Wipe takes your two strongest keys. |
| Prism | A cut stops only the hit it lands on, not the rest of the volley. |
| Mimic | On its beat it plays back the dearer of your last two commands. |
| Packer | Broken, it unpacks one part a cycle from the next, not all at once. |
| Damper | Drops two kinds of damage, not one. |
| Cold Store | Thaws with one more ◆; its Chill lands the next cycle. |
| Twin Rig | A Rig left alone takes the other's climb and 3 steps more, not 1. |
| Recycle Bin | Crossing a tick gives the key back still cooling. |

**Basic parts** (each matched to its family's Pulse Node over 20 cycles; level 6).

| Part | Families | From | Integrity, ◆, attack | Rule |
|---|---|---:|---|---|
| Pulse Node | all | 1 | 34, ◆, Surge 14 / 12 / 11 every 4 | — |
| Accumulator | Ransomware | 1 | 30, ◆, Discharge 18 every 5 | One big hit (a charge bar fills toward it). Never carries a charge. |
| Strobe | Worm, Ghostroot | 1 | 26, bare, Tick 5 every cycle from 2 | Your Block counts on every hit. |
| Repeater | Worm | 3 | 32, ◆, Double Tap 8 + 8 every 5 | Two hits on back-to-back cycles, one move: a cut on the first stops both, a delay moves both. |
| Buffer | Ransomware | 3 | 30, ◆, none | Every 3 cycles it shields the part below it for half its own Integrity; the shield takes your commands' hits only. |
| Prism | Ghostroot | 3 | 30, ◆, veiled, Spread 5 × 3 every 5 | Three hits on three cycles; a cut stops the rest. |
| Cipher Block | Ransomware | 5 | 30, ◆, Cipher 9 every 4 | +25% for each Encrypt on you. |
| Fan-in | Worm | 5 | 30, ◆, Fan-in 6 every 4 | +50% for each fragment on the board. |
| Obfuscator | Ghostroot | 5 | 22, ◆, veiled, none | While it lives every part hides its timers. Tag still shows one. |

A basic with no attack is its signature's **fallback**: break the signature first and it takes the attack over.

**Third parts** (`GENES[id].parts`, each in its family's pool). Each shows on the board; the Codex has the details.

| Family | Third part (from level) | Rule |
|---|---|---|
| Ransomware | **Lockbox** (3): 16, ◆ | Wards the Encryptor: it loses at most 25% of its max a cycle. The damage past the cap is **held** in the Lockbox (*held N*), and when the Lockbox breaks half of it lands on the Encryptor, through ◆. Break it the cycle half of it finishes the Encryptor (*cash in*). Break the Encryptor first and the Lockbox takes over its attack (Fallback). |
| Worm | **Mirror** (3): 18, ◆, Splice 3 every 4 | A boss's only (BACK ORIFICE, SWARMLINE): a wild fight or server room never rolls it (`PARTS.weight` 0). Twinned with the Replicator: break one while the other lives and 3 cycles later it reboots at 40% with its armor, once. Break both close together. |
| Ghostroot | **Decoy** (4): 18, ◆1, veiled | **The bent beat:** every 4 cycles from cycle 3 your command at one part goes to the part the Decoy points at (*→ Pulse Node*; the pointer moves each beat). Pointing at itself, 50% of a hit bounces back at you. Where it points shows once its ◆ is stripped or it's Tagged. Area commands and ones on you aren't bent; Sudo, Unmask and Echo Cancel go straight through. |
| Ransomware, Worm | **Zip Bomb** (5): 14, bare | Break it and its fuse burns 2 cycles, then it goes off **both ways**: 20% of your max to you unless a ◆ or a shield takes it, and every part of the virus loses a ◆ and 20% of its max and has its move that cycle cut (no tick spent). Break it last, or early when the blast pays (*blast pays*). |
| Ransomware, Ghostroot | **Hotspot** (6): 14, bare | A hit from your command on it turns the virus's next attack 2+ cycles away into a *Hot Charge*. Burns and helpers don't set it off. |
| Ransomware | **Mutex** (8): 18, ◆ | Locks the Encryptor behind a shield of a quarter of its max that takes every hit first; a broken lock comes back 4 cycles later while the Mutex lives. |
| Worm | **C2 Node** (8): 18, ◆, Beacon 3 every 4 | Fragments gnaw half again as hard while it lives, and all drop when it breaks. |
| Ghostroot | **Mimic** (8): 18, ◆, veiled | Every 4 cycles (announced two ahead) it copies the command you fire and turns it on you (`copyOf`): a hit for its whole direct hit; a strip strips your ◆ and shield; a burn leaves you Corrupted for its ticks at a quarter each; a debuff Throttles you; a shield or buff re-arms the Mimic with a ◆; a heal heals the virus's most damaged part; SIGINT, a stun or a utility Hangs you (your next command doesn't fire); hold copies nothing. A copy under a tenth of your max is a read. Its chip shows what your selected command would copy. |
| Cryptominer | **Twin Rig** (9): 18, ◆, Hash 2 every 2, climbing | A second Rig on the same heat (*twin*); its ticks vent it too. Break one while the other stands and the other takes its climb, and one step more. Bring both down close together. |
| Ransomware, Cryptominer, Botnet, Logic Bomb | **Idle Timer** (9): 20, ◆ | Hit the signature with a command at least every 4 cycles, or at 5 every part re-arms to full ◆. Pips count down on the signature's row. |
| Ghostroot, Ransomware, Logic Bomb | **Front End** (10): 22, ◆ | While it wears ◆, your single-target commands at its partner land on it. Burns, helpers, area hits and Sudo go through. |
| Worm, Cryptominer, Botnet, Logic Bomb | **Backlog** (12): 20, ◆, Ack 3 every 4 | When its Ack lands, the skill you fired that cycle cools 2 cycles longer. |
| Ransomware, Wiper | **Limiter** (13): 24, ◆, Ping 3 every 3 | No single hit takes more than 20% of its max. Many small hits answer it. |
| Worm, Ghostroot, Botnet | **Spare** (14): 2, ◆◆◆ | Sleeps off the timeline under 3 ◆. When the signature breaks, it boots 2 cycles later at 60% of the signature's max, with its attack, and drops its ◆. Pay its ◆ while it sleeps or its Integrity once it boots. |
| Ransomware | **Tripwire** (16): 18, ◆, Ping 3 every 3 | Break it while the others stand and they go **loud** for the fight: 25% more damage and every attack a cycle sooner, but 40% more damage taken and all their ◆ gone. Trip it when you can finish them fast (*loud wins*), else break it last. Throttle quiets a loud part. |
| Ransomware, Wiper | **Scraper** (19): 22, ◆, Scrape 4 every 4 | When its Scrape lands it takes the buffs you put up before it: your ◆, your shield after its hit, your timed buffs. Buff after it lands. |
| Wiper | **Recycle Bin** (19): 24, ◆ | Holds the key the Wipe takes (*holds Flood*). Push it past a tick while it holds one and the key comes back, ready. |
| Ghostroot | **Packer** (20): 20, ◆ | While it stands, the virus's rolled parts show as *Packed part* (attacks named ???) and its rules as ??? chips. Breaking it unpacks them. |
| Ghostroot, Wiper | **Bad Block** (21): 22, ◆, Bad Write 4 every 4 | When it lands your next heals lose up to 10% of your max (*Cracked*). Purge, Scrub, Rollback, Rotate Keys and Vent clear it. |
| Cryptominer, Wiper | **Damper** (23): 26, ◆◆ | While it wears ◆ it takes nothing from one kind (burns, helpers or area hits, crossed out on its tag), which still breaks a ◆. Strip it first. |
| Ransomware, Wiper | **Cold Store** (24): 30, ◆, Chill 10 every 5 | Frozen and untouchable for its first 5 cycles; its first Chill comes 2 cycles after the thaw. |

**Built, not rolling yet.** The mechanics list's twenty (docs/mechanics-list.md,
`mechanics.mjs`: Prober, Jitter, Leaker, Sandbox, Stunner, Junker, Predator, Opportunist, Feeder, Punisher, Harvester,
Volatile, Amplifier, Bodyguard, Vendetta, Thorns, Countdown, Backtrace, Swap, Turncoat) roll in no fight
(`PARTS.mech` 0) until the designer has played them; `?playtest=part:<id>` shows each, and `developer parts mech 0.5`
rolls them for a session.

**The spread.** A strain's mechanics parts roll as a third on wild viruses of its lineage from its level and floor
(weight `PARTS.spread` 0.5, a server room's fixed third too): a Ghostroot from 12 on floor 2 can be a *LURKING
GHOSTROOT*. A part that reads the signature (the Predator, the Opportunist) comes only beside it. The Codex card names
the earliest strain it spreads from (the Worm's Leaker and Backtrace are the Doomsday's and the Junkyard's, the
Ghostroot's Jitter and Prober the Lagging Flicker's and the Last Stand's).

### Mutations and part rules

Mutations are always visible (a tag), open from level 4, and each changes a decision:

- **Armored**: every part has one more ◆.
- **Regenerative**: a bare part patches its ◆ a cycle sooner. Strip a part only when you can finish it.
- **Hasty**: every attack comes a cycle sooner and repeats a cycle faster (never under every 2 cycles); its parts have
  10% less Integrity. Race it.
- **Adaptive**: a part your commands hit three cycles running gains a ◆ (*ADAPTS +◆*; *adapting* the cycle before).

Two part rules run on many viruses:
- **Linked** (every v2 or bigger virus but Bad Blood, the Bodysnatcher and the Vengeful Bricker): when a part breaks, a third of its hit moves to the surviving part that
  attacks next (`CONFIG.linked`); a survivor whose attack isn't a hit gains one on top. Kill order decides what the
  rest hits for.
- **Fallback**: a part with no attack of its own (or one that doesn't hit you) takes over its partner's attack when the
  partner breaks first (*FALLBACK*), on its own clock: the Keyring takes the Gate's Ram, the Patcher the Surge, the
  Cooler the Hash, the Crawler's Brood bites with each spawn, a Lockbox or Pool Lock its warded part's (not CENTRIFUGE's buyer Lockbox). A
  *fallback* tag and tether show it.

### Strains and grades

A strain is a variant of a family built around one rule; it shares the family's art and code. Strains come from floor
2 (never SPRAWL-00). A server sends one about half the time once its floor and level allow (fixed by its seed); each
network has a **native strain**, five times as likely as its family's others there. The fight header names it, with
its rule on hover.

| Strain | Family | From | Rule |
|---|---|---:|---|
| Patchwork | Worm | 3 | The Patcher heals the most damaged part 12 every 3. Delays stop it; ◆ and misses don't. Break the Pulse Node first and the Patcher falls back on its Surge. |
| Keylogger | Ghostroot | 4 | A Sync Window opens every cycle. The Logger takes damage only from commands fired inside it (and burns and helpers started there). Each command outside it is logged; at 3 its Dump (18) lands next cycle. It also Dumps every 6. |
| Flicker | Ghostroot | 4 | The Shade is out of phase on odd cycles: hits pass through and 15% of your command's hit bounces back. Its Fade (5) lands every even cycle. |
| Hashrat | Cryptominer | 5 | While the Miner lives your cooldowns tick only every other cycle. Last part standing, it Overclocks for 4 every 2. |
| Floodgate | Worm | 6 | Flood hits every cycle from 2, +1 each time; any delay resets it. |
| Extortion | Ransomware | 6 | Deadline (26, every 5): 14 damage to the Demand in the 2 cycles before it calls it off. |
| Leech | Worm | 8 | Siphon (8, every 3) heals the most damaged part by what it deals and clears one burn. Shields and Throttle starve it. |
| Echo | Ghostroot | 8 | While the Echo lives every damage attack that gets through repeats next cycle at half. |
| Bricker | Ransomware | 9 | Each part hits ×1.3 while below half Integrity. |
| Sleeper | Ghostroot | 10 | Dormant until any hit lands or cycle 6; then the Cell's Alarm (14) lands that cycle and every 5. |
| Overrun | Worm | 11 | Swarm spawns a fragment every 4; its fragments bite +1 every cycle they live. |
| Lurker | Ghostroot | 12 | Pulse, Scrambler, Opportunist. The Opportunist sleeps off the timeline until you carry any debuff, then wakes for good (Pounce 5 every 3). Charge: Lure, a Scramble 2 cycles longer. |
| Bloodhound | Ransomware | 13 | Pulse, Encryptor, Predator. While you're Encrypted the Predator's Bite (2) lands every cycle. Charge: Bloodlust, a burst of encryption. |
| Scythe | Ransomware | 14 | Pulse, Volatile, Harvester. The Volatile Corrupts you (2% of your max for 3 cycles); cleansing it deals the rest at once. The Harvester's Reap consumes it for 4% a cycle it had left (a reap is no cleanse). |
| Doomsday | Worm | 15 | Pulse, Countdown, Leaker. At 10 commands fired every part attacks at once; the Drip leaks you (3% a command for 3 cycles). Holding is free and doesn't count. |
| Bad Blood | Worm | 16 | Pulse, Vendetta (Grudge 5 every 3), Amplifier. The Amplifier boosts the Pulse's and the Vendetta's next attack in turn (+50%); while the Vendetta stands each break makes the rest hit 20% harder. |
| Bodysnatcher | Ghostroot | 18 | Pulse, Swap, Stunner. The Swap's Pass Throttles you, and your next command hit moves it (or Exposed or Corrupted) onto that part; the Jolt Stuns you. |
| Thornwall | Worm | 20 | Pulse, Thorns, Bodyguard. A command on the Thorns Corrupts you (1% for 3 cycles); the Bodyguard shields the part your command hit (15%, commands only). |
| Desync | Ghostroot | 22 | Pulse, Sandbox, Jitter. The Jitter lags you 2 cycles (your command lands after the virus acts); the Contain Sandboxes you a cycle (quiet commands only). |
| Junkyard | Worm | 24 | Pulse, Junker, Backtrace. The Junk puts a dead key on your bar; each status you carry stacks the Backtrace, and at 5 it calls a fragment. |
| Last Stand | Ghostroot | 26 | Pulse, Turncoat, Prober. The Probe Exposes you (next hit +50%, a ◆ blocks it); below half the Turn Scrambles you 2 cycles. |
| Sweatshop | Ransomware | 28 | Pulse, Encryptor, Feeder. Each cycle the Feeder heals the most damaged part 2% a debuff you carry. Charge: Overtime, a burst of encryption. |

The last eleven are the mechanics list's parts, paired by hand (docs/variety-plan.md 1.1). A strain's build crowds out what
would break the compatibility rules beside it: the Doomsday never rolls Hasty, and Bad Blood and the Bodysnatcher are
never Linked.

**Mutated strains** (docs/variety-plan.md 1.3). Each of the first eleven has a mutated form 10 levels later: the strain
(its rule, tell and author) plus one mechanics part, named by the part's adjective. Its part spreads as any strain's
does: the Bodyguard onto worms from 13, the Jitter onto ghostroots from 14, the Prober onto ransomware from 16.

| Mutated strain | From | Adds |
|---|---:|---|
| Guarded Patchwork | 13 | Bodyguard: shields the part you hit, 15% of its max. |
| Leaking Keylogger | 14 | Leaker: its Drip leaks you, 3% a command for 3 cycles. |
| Lagging Flicker | 14 | Jitter: lags you 2 cycles; your command lands after the virus acts. |
| Junking Hashrat | 15 | Junker: a dead key on your bar until you fire it. |
| Amplified Floodgate | 16 | Amplifier: the Pulse's and the Flooder's next attack in turn, +50%. |
| Probing Extortion | 16 | Prober: leaves you Exposed; your next incoming hit +50%. |
| Feeding Leech | 18 | Feeder: heals the most damaged part 2% of its max per debuff you carry. |
| Volatile Echo | 18 | Volatile: Corrupts you 2% for 3 cycles; cleansing deals the rest. |
| Vengeful Bricker | 19 | Vendetta: while it stands, each break makes the rest hit 20% harder. Never Linked. |
| Lurking Sleeper | 20 | Opportunist: sleeps on past the virus's wake until you carry a debuff. |
| Counting Overrun | 21 | Countdown: at 10 commands fired every part attacks at once, fragments too. |

The Leaking Keylogger and the Feeding Leech carry two punishments on one axis by design (two leaks, two healers).

**Grades.** Deeper servers send bigger versions: **v1** (SPRAWL-00 and floor 1) as normal, **v2** (floors 2–3) ×1.15
Integrity and ×1.1 damage, **v3** (floor 4 and deeper) ×1.35 and ×1.25. 

### Guards and ICE

A guard holds a traced server's vault key in its guard post (an elite room). Each is a basic attacker and a signature.

| Guard | Parts (base) | Rule |
|---|---|---|
| Watchdog | Sentry 24, bare, Sweep 6 every 3 · Tracker 28 ◆, Trace-back 16 every 5 | One big hit to plan around. |
| Sentinel | Lens 24 ◆, Glare 10 every 4 · Lockout 24 ◆, 7 every 3; both veiled | Timers hidden until you strip or Tag them. Its lever is its seal, the Blacklist. |
| Crawler | Maw 24, bare, Bite 7 every 3 · Brood 28 ◆, a fragment every 4 | Once the Maw is down the Brood bites with each spawn (Fallback). |
| Shredder | Grinder 26 ◆, Grind 9 every 4 · Shredder 26 ◆, Shred 14 every 5 | One slow, heavy strike. |
| **Bouncer** ICE (for the Sentinel) | Gate 30 ◆◆◆, Ram 10 every 3 · Keyring 22 ◆ | Every 4th cycle the Keyring re-arms the Gate to full ◆, for as long as it lives. Kill the Gate between re-arms; break it while the Keyring stands and the Keyring takes the Ram. |
| **Tracer** ICE (for the Watchdog) | Probe 22, Ping 4 every 2 · Tracker 28 ◆ | Its Trace-back (6 every 3) grows 2 every cycle. |

On floor 2 and deeper about half the servers (by seed) field the ICE. From floor 3, half the guard posts and ICE bring
**Kestrel's Idle Timer** as a third part (`PARTS.kestrel`; never a nest's Crawler). From level 6 every guard but the
Sentinel brings a **Zip Bomb** (docs/puzzle-levers.md 5).

### Rules and authors

Every virus is a body plus rules, written by a crew (`genes.mjs` the 41 rules, `authors.mjs` the crews). TOLLGATE
writes ransomware, SWARMLINE worms, PALEMASK ghostroots. A strain is a named build of its author: the Keylogger NULL
CHOIR's, the Hashrat GLASSJAW's, the Floodgate, Leech, Patchwork and Overrun SWARMLINE's, the Sleeper, Flicker and Echo
PALEMASK's, the Extortion and Bricker TOLLGATE's. The mechanics strains go the same way (the Lurker PALEMASK's, the
Bloodhound and Scythe TOLLGATE's, the Doomsday, Bad Blood and Thornwall SWARMLINE's, the Bodysnatcher NULL CHOIR's, the
Desync and Last Stand PALEMASK's, the Junkyard and Sweatshop GLASSJAW's), and their
parts join their authors' toolkits; a mutated strain is its strain's author's. Kestrel writes the ICE and the Sentinel. A faction's server runs its
faction's viruses, and a faction's runner or invader (a feud, a defence call, a counter-raid, LANTERN's courier) signs
with its faction, even on a strain (Halcyon writes none yet); the elite's set drop follows the byline. SPRAWL-00's strays sign nothing.

- **Names.** A wild virus is named for its costliest rolled rule, its body's stem, four digits and its grade:
  *WARDED CRYPTJACK-4821 v2*. The fight header adds the author's byline in its colour.
- **The rules' chips** under the virus's bar name its rules (the body's dim and dashed, rolled ones bright), ??? until
  met or scanned. `inspect <part>` lists a part's rules and what each does once researched; it takes no cycle.
- **Compatibility** (docs/genome.md 5.3): at most one punishment and one amplifier per axis (Burst exempt, tells left
  out), at most one beat, and the hard exclusions.
- **Testing:** `?playtest=<name>` (`?playtest=flicker`, `?playtest=bouncer`) or `encounter <name>` fights any strain or
  fixture.

### Part research

What you know about a virus is what you've done to its **parts** (`research.mjs`). Each part counts on its own, by its
body (a boss's parts count on its family's or strain's):

| You | Research |
|---|---|
| Break it (its first break in a fight) | +1 |
| Cut its move with a tick | +1 |
| Answer a tell it rides (by any answer) | +2 |

A cut that calls off a charge counts as both (+3). A crewmate's counts for them. Research tops out at **60**: a part you
meet often is decoded in about two fights, gives up its rule in about eight and is mastered in about thirty.

| Research | What the Codex and the board show |
|---|---|
| 0 (met) | Its name and what it hits; on the board *???* and how to decode it |
| 3 (decoded) | Integrity, ◆, its attack and timing at your level; a cue under its name (*locks Encryptor*). Pays a kill's XP (Intel) the first time |
| 15 | Its rule, what answers it (a muted ▸ line) and the tells it can ride |
| 60 (mastered) | Its loot; it drops components 25% more often, and every hit of yours on it deals 3% more. A small amber star by its name |

Each tier says so once, in the log and on the part's row (`callouts.mjs`): its name holds a beat where it stood (a breaking
row keeps its place, dark, until the name goes) and a tag punches in on it: *DECODED* as its ? drops, *RULE*, which flies
to the Codex tab, or *★ MASTERED* in amber, the ★ staying. News, News and Earned. A broken part dissolves into 1s and 0s, with no word.
A word in a fight rises off the thing it names (`feel.mjs` home): CRACKED and ◆ ABSORBED off the part's ◆, a mark off its
tag, a tell's name and CALLED OFF off its chip, SYNCED off the Sync Window, OFFLINE off its key, EVADED off your bar; gear
that fires lights its chip in place of a word. A fight's opening read waits for the boot: then the playhead sweeps the board once from
Now to its last column, each virus chip ringing as it passes (a tick), a tell red with a lock-on and its name off its chip
(past a phone's last column, at the board's edge with ›); what the fight puts on you rises off the Status column after. In the virus picture a broken part leaves its **husk**, its bits settled dim where it
stood; the break that wins takes the whole virus at once, husks and body too, pushed out from the hit in the slow
motion (virus-art.mjs `HUSK`, `FINAL`). **Tethers** (`partLinks`): every rule that reaches from
one part to another (a lock, a ward, a twin, a re-arm, a redeploy, a fallback, the Cooler, a C2 Node) draws a steel
tether in the board's gutter, glowing while it holds, grey while it's down, with a clock and the cycles left when it counts down;
a Mutex's lock also sits on its partner's bar as an absorb segment, a Lockbox's ward as a cap line. Before the
protector is decoded its node shows **?**.

**Weight** (`feel10.test.mjs`). Your hit knocks the virus picture away from the board by its share of the part (5 to
25 px, a crit 1.35 times, a phone's thumbnail 2 to 6 px) and it springs back; it holds its contact frame through the
hit-stop and tears more rows for a bigger share (the *Recoil*). A damage number pops by the part's share: 45% or more
drops onto the part and bounces before it rises, the hit that breaks a part prints at least 2.1, and a ◆ breaking or
patched jellies the chits (the *Slam*). A blow on you reads by its share up to half your bar: its tear, its shake along
the strike's line and its contact sound go up with its number, and 35% or more prints 2.3, shakes 1.5 times as far and
holds 1.5 s (the *Heavy*). A part's bar, hit, holds the chunk it lost white and drains it into its new end, longer and
brighter for a bigger share (the *Trail*); the bar's value moves at once. What your next command deals isn't flashed on the parts or the foe's bar: a bar just drains when the hit lands (a lock's take still shows, steady). A shield's soak stops the lash short at a teal ring on your bar. Your shield is a pale teal block at your bar's end, its number beside your Integrity's. On a phone your hit flashes the
part's name line 0.14 to 0.56 bright for 260 to 680 ms by its share, the whole row from a third of the part, and a big
number pops up to 2.1 and holds at its peak 70 to 160 ms (the *Weighted*).

**Keys** (`keysfx.mjs`). A key sinks as your finger or number key goes down (an 8 ms buzz); its order leaving kicks it
past its size and back (a heavy order bounces twice) with a teal outline rising off it, and a 12 ms buzz; a cooling key
says nope, buzzes and shakes 4 px (the *Recoil*). A cooling key's shade drains with the playhead; a key back from its
cooldown flashes and pops after the turn's last number, with the Glint 3 dB down (the *Charge*). The part you aim at
pulls back in the picture and its camera steps 2 px toward the board as the order leaves (the *Flinch*); a phone's
picked key is teal. The Sync Window stands down the board as two gold edges under the window's own in the Now
header's bar, and inside them the playhead turns gold and 3 px wide (the *Gate*); the playhead runs where the bar runs.

**Rhythm.** A told charge draws back into the picture a step each turn from IN 3 to NOW, further the bigger its price;
on its NOW turn the tell's race (the Carrier) runs 1.5 s from a second after the turn, with the prewarn, and your next
order cuts it (the *Draw back*). Under a quarter of your bar it breathes; near the kill (a third of the virus left, or
its last part) the Now band's playhead steps brighter and wider (the *Pulse*). Bars slide a touch past their new value
and settle back, numbers pop in past their size, and the chips and the spoils rows settle the same way (the *Back*);
a bar's figure is always its value.

### The Codex tab

A top tab (`codex`), between Loadout and System. Left, an index in six groups: **Families** (Ransomware, Worm,
Ghostroot and the room bodies), **Strains** (33), **Guards & ICE** (6), **Exfils**, **Bosses**, **Mutations**; each row
its icon, name and count (a body's research %, a boss's wins, kills toward a mutation's decode). Unmet entries are ???.
The groups fold as the Collection's do (*Collection log*), the ??? rows behind an **N unseen** line; a new row's
dot shows on its folded group's heading. Each tab keeps its own folds.
Over the index, two tabs: the Codex and the collection log (*Collection log*).

- **A family, strain or guard:** its art, your kills, its research, the sets you've faced and its authors; one card a
  part you've met, revealed by research (a bar of 60 marked at 3, 15 and 60, *n/60*), then one **N unseen** card for
  the rest; its attack sets as timing strips (only those faced); its tells (??? until said in your fight); its loot (??? until the part is mastered).
- **A boss** (??? until fought): its body, floor and lair, your fights and wins, phases, parts, tells and its **loot
  table** as WoW's dungeon journal shows it: the sure item, its uniques and their odds with the pity (`bossTable`).
- **A mutation:** its axis, level and rule; two kills decode it.

It remembers `s.dex` (genome.mjs) and `s.research`; crewmates' fights don't write it.

## The Resident and bosses

### Solo bosses

Bosses have phases and an enrage. A solo boss's phases are its **acts**, each a fresh bar (below): its **♛ part** (its
signature) carries its own rule, and interrupts at 50% and 25% like every other part (interrupt.mjs rule a;
`developer bossrule b|c` tries the alternatives). A boss brings three tells, every one open at its level. From its
enrage cycle (24 cycles into each act) every attack lands every cycle, a quarter harder, with a warning three cycles
before. A phase change flashes on screen.

**The Residents** (landlord.mjs) hold every Core; `developer landlord old|new` switches back to the Resident in acts and
forward. A Resident pays as the Resident, and beating it takes the server over. One bar: no acts, rounds or tells, an
enrage at 45 cycles. Every Resident is the **Collector** and two parts drawn from a pool of six by the server's seed, so
a server always has the same one. Each part's move is on the board ahead of time, ticks at 75%, 50% and 25% give it three
cuts, and a cut is what answers it. Size and hits go by level (`hpLate`, `healerDmg`).

| Part | Its move | A cut on it |
|---|---|---|
| Collector | Collection every 5 cycles, bigger by 25% of your max for each full board's worth of damage you've dealt (heals don't take it back; at most 1.5 boards) | stops it |
| Defragger | Defrag (a hit) and Lockout in turn, every 3 cycles. Lockout takes every skill but key 1 offline for 2 cycles | stops the Lockout; the next move is a Defrag |
| Reimager | ◆◆◆. Patch (another part gets 10% of its max) and Reimage in turn, every 4 cycles. Reimage brings a broken part back at 40% with its ◆; with none broken it Patches | stops the Reimage |
| Bouncer | Bounce every 4 cycles: while it holds, every part takes 25% less and your commands' hits on the other parts bounce 25% back (never your last point) | drops it until its next Bounce |
| Shuffler | Shuffle every 5 cycles: a hit, then for 3 cycles your commands at the most hurt part land on the healthiest | no shuffle |
| DDoser | Infect every 4 cycles: your last skill (not key 1) deals you 3% of your max each use, 3% more each time (never your last point), until cut or the DDoser breaks | cleans the key |
| Hotrod | Nitro every 4 cycles: the other parts hit 25% harder until its next, and each comes a cycle sooner | ends the Nitro |

On the board each part's tag is a glyph and a number, its rule in the tooltip, dim while the rule rests: the Collection's
growth, the Lockout's 2 cycles, the Reimage's 40%, the Bounce's 25%, the Shuffle's 3 cycles, the infected key's next
use, the Nitro's 25%. A shuffled pair wears ⇢ and ⇠ with the cycles left. A Resident wears no ♛ tag. An infected key is
red; under Lockout the keys are offline and a status square says so. The
reading bot breaks the Hotrod first, then the Reimager, the Bouncer, the Defragger, the DDoser and the Shuffler.

**The Resident** (`developer landlord old`). Opening a server's vault unseals its **Core**, where the Resident waits: the owner's process, a boss of
the server's family (all three parts) at the server's level, 1.1× Integrity, its ♛ half each act's (taken from its
other parts). In acts (below), it charges **Rent** from its ♛ every 4 cycles, 10% of your max
Integrity for each of its parts you haven't hit this act, a hit a ◆ absorbs included (a ⌂ marks each; *⌂ n* on its ♛
counts them; a fragment or a Zombie never counts). Act 2, **Repairs**: each
Rent that lands puts a ◆ on the part you've hurt least. Act 3, **Eviction**: Rent every 3 cycles. Break the ♛ and it
charges nothing.

Its name is on its ♛. Beat it and the server is **taken over**: yours, teal on the map, its Core
quiet for good. Lose and you're disconnected; it stays as it was.

On a run each solo boss takes its own Integrity and hits on top of the fight length (`BOSSES` long). In acts each
act runs 15 to 20 cycles (below). In a breach the Resident keeps its old size and enrages at 18.

**Rounds** (`ROUNDS`): a solo boss fights in rounds of 4 cycles, and each round every hit it lands is 8% harder than the
last round's, compounding (×1.4 by round 5, ×1.85 by round 9), its enrage on top. Each act's rounds start over. A slow kill meets a round it can't survive. Crew bosses have none.

| Boss | Where | From | Integrity | Enrages |
|---|---|---|---|---|
| RELAY-KING (worm) | SPRAWL-00's Core, the top arm's tip (level 5), a Core sealed until level 3; back 30 minutes after it falls | level 3 | 1.31× | cycle 36 |
| REPO MAN (ransomware) | The Bounty event from level 8 | level 8 | 1.84× | cycle 34 |
| HOLLOW CHOIR (ghostroot) | Its own event, from level 10 | level 10 | 1.33× | cycle 40 |

Each plays in acts (below) with a part and a rule of its own, and a mechanic an act (docs/solo-bosses.md). RELAY-KING's
and REPO MAN's ♛ holds 45% of each act's board, taken from its other parts (`BOSSES` work.share). Below level 6 (its
own 5) RELAY-KING's Replicator wears one ◆ and hatches every 6 cycles (`trim`).

| Boss | Its part | Act 1 | Act 2 | Act 3 |
|---|---|---|---|---|
| RELAY-KING | **Relay**: Broadcast every 4 cycles, its hit bigger by its base for each fragment on the board | Broadcast | **Crown Hop**: as the ♛ crosses its 50% tick (after any cut), it hops to the healthiest other part, and the two swap how full they are; once an act, and with no part healthier it stays | **Flood**: each Broadcast that lands hatches a fragment on every part (up to the cap) |
| REPO MAN | **Ledger**: Collection every 5 cycles, its hit bigger by its base for each Lien | **Liens**: each of your commands a ◆ absorbs puts one on the Ledger (strips, piercing hits, burns and helpers don't); a Collection that lands or is cut clears them | **Repossession**: a Collection that lands puts a ◆ back for each Lien, on the parts missing most | **Interest**: each Lien counts twice |
| HOLLOW CHOIR | A **Mimic**, its third part | One voice: the Mimic's beat every 4 cycles | **Second voice**: a second Mimic in the Pulse Node's seat, at its size, beating 2 cycles behind the first | **Round**, one voice: each beat also plays back the two commands before it, at half (only those fired since the Round began); a cycle you hold adds nothing |

On the board: ♛ on the crown part (*hop* in RELAY-KING's act 2), ×*n* fragments on the Relay (*flood* in act 3), §*n*
Liens on the Ledger, *round* on a Mimic.

**Floor bosses** (floorbosses.mjs, docs/boss-guide.md). Floors 1 to 5 have bosses of their own: parts of their own
only, every part's ticks at 50% and 25% (its acts are bars, below), the beat on a part of their own, a tell an act from their set (floor 4's and GRACE PERIOD deal none: their rule is the fight), and a verb an act. 0.4× to 0.91× Integrity, with more of it on the ♛; like every boss in acts they enrage 24 cycles into an act. One misread at the wrong cycle makes the rest of its act harder (a sale, a leak, a Dump or a Call grows the next).

| Boss | Where | Lv | Its rule (on its row) | Act 2 | Act 3 |
|---|---|---|---|---|---|
| PAGE NINE (a dead firm's account) | Floor 1's floor job: its Boss step's server's Core, at your level from 6 to 8 | 6–8 | **Premium Paid**: one part is Insured each cycle, in board order (Policy ♛, Premium, Claims), never the last one standing. It can't break, what it took that cycle comes back at the cycle's end, and your direct hits on it cost you a quarter of what they dealt (a burn's tick, nothing). **Filed Early**: its charges land a cycle before the attack they ride, so they show 2 cycles ahead. The Premium's Debit encrypts every 6 | **Claim**: what an Insured part gets back also hits you | **Double indemnity**: two parts Insured a cycle |
| CENTRIFUGE (GLASSJAW) | Floor 2's floor job: its Boss step's server's Core | 14 | **Bidding**, on the Gavel (no ticks, so never cut): from every 3 cycles, each Surge it lands takes it one sooner, down to 2. Each one-part command you aim at it while the Rotor stands is a bid, one faster too (a delay or a Throttle isn't). A delay or Throttle on it withdraws it to 4, and SIGINT cuts a selling Surge. A Surge at every 2 sells to the buyer it names, whose part joins (TOLLGATE's Lockbox wards the Rotor ♛, SWARMLINE's Mirror twins the Gavel, PALEMASK's Veil hides its timers); the Gavel drops to every 4, each sale makes its Surge 30% harder for the act, and (**Sold**) heals the Rotor ♛ 10% of its max. Nothing sells once the Rotor breaks. The Rotor's Encrypt comes every 7 cycles; no beat holds its ticks | **Reserve price**: a withdraw steps it back one | **Second lot**: two buyers a sale |
| SHAKEDOWN (TOLLGATE) | The last room of every floor-2 Pit; back an hour after it falls | 12 | **Ransom Clock**, one an act, run by the Collector (it stops when the Collector breaks): 14 cycles; at 0 it leaks 35% of your max, 15% more each leak after in that act (up to 65%), and restarts at 7. A Demand broken while the Collector stands halves the time left (*missed payment*). A Deadline (the Demand's, a wind-up) that lands adds 3; one called off buys nothing. Its Lockbox wards the Demand. **Leverage**: the Collector loses at most 30% of its max a cycle, and the rest of a hit is lost; breaking a Demand doesn't lift it | **Second demand** in the Lockbox's seat, its Deadline on the same cycle | **Final notice**: a leak re-arms the Demand and brings the Lockbox back |
| SHOULDER SURFER (NULL CHOIR) | Floor 3's floor job: its Boss step's server's Core | 18 | **Replay**, on the Logger ♛ (half the boss): a Sync Window on even cycles only. The Logger takes damage only from commands fired in it; each one outside is logged, and at 2 (or every 6 cycles) its Dump (each one that plays your command back makes the next 50% bigger) plays your last logged command back at its full hit (a flat Dump if it wasn't a hit). The Pulse Node lands on the shut cycles | **Again**: every 4 cycles it plays your last three commands back, each at 40% | **From the top**: the log never clears, and the Dump plays the biggest command logged |
| RECURSION (NULL CHOIR) | The last room of every floor-3 Gauntlet; back an hour after it falls | 19 | **Call**: frames stack over main() ♛. A one-part command at a lower frame lands on the top one; burns, helpers and area hits reach every frame. Every 5 cycles the top frame pushes a new one at 60% of its max, unless it is under a quarter of its own, or SIGINT stops it on its cycle; each Call let through makes every frame hit 35% harder and brings the next Call a cycle sooner, down to every 3 | **Return**: the top frame pushes a frame at 25% of its max as the act starts (it hardens nothing); a frame that breaks makes the one beneath attack a cycle sooner, 50% harder | **Overflow**: one more frame pushed; at 5 frames every frame attacks at once, the cycle after the Call |
| NIGHT DESK (Kessler's old settlement process) | Floor 4's floor job: its Boss step's server's Core | 24 | **No Timeout**: its attacks never land. Each waits on its part as a pending trade. Your one-part command on a part settles its trades on you at half. At 4 pending, all settle in full and each trade after opens 25% bigger for the act. Only the Desk ♛ takes damage, 10% of its max a hit at most; the Teller and the Clearing House go when it breaks, their trades with them. SIGINT, delays and Throttles do nothing to a trade | **Night shift**: the Night Clerk takes the Teller's seat, holding one trade (it opens none of its own); a pending trade grows 15% a cycle | **Margin Call**: when the Desk's Margin Call comes due, every pending trade settles with it, in full |
| BYZANTINE (GLASSJAW) | The last room of every floor-4 Pit; back an hour after it falls | 26 | **Vote**: every 4 cycles, if the most damaged Node is 15% or more under the average of the Nodes standing, it is restored to that average, and every Node hits 30% harder for the act. A hit takes 20% of a Node's max at most. Node B adds a fragment every 5 cycles | **Traitor**: the most damaged Node turns. While it is not the most damaged, a vote restores the most damaged to the healthiest Node's level | **Hard fork**: every broken Node returns as the act starts, at the standing Nodes' average; a Node that breaks after returns at the next vote, unless every other Node is under half |
| CAMSWARM (SWARMLINE) | Floor 4's lair, on networks whose own boss isn't TRIPMINE (about half) | 24 | **Telnet Sweep**: every 5 cycles each part under half (never the Hive ♛) hatches a fragment and shields it: it takes no damage while that part stands, and drops when it breaks. Each fragment hatched brings the next sweep a cycle sooner, down to every 2. A fragment that lives 3 cycles is a Camera, a part with a Surge of its own. A hit takes 15% of a part's max at most; its fragments gnaw twice as hard | **Botnet**: every Camera fires with the C2 Node's Beacon; a broken C2 Node comes back, and each other part you broke returns in its place as a Camera at 30% | **Lockout**: the Hive boots a Camera, and takes no damage while a Camera stands |
| GRACE PERIOD (TOLLGATE) | Floor 5's lair | 28 | **Grace**, on every part: 3 cycles each, staggered at the start (3, 4, 5, 6). Your command on a part pays it up at the cycle's end; area hits pay every part they hit. A part whose grace runs out lapses: its next attack 2 or more cycles away is a charge 3.5 times a plain one's, and your command on the part on the cycle it lands calls it off (the planner reads this). Each lapse charge that lands makes every later one 100% bigger (the balance, on the ♛). While the Rider stands every other part hits 15% harder | **Reinstatement**: every broken part comes back at 30%, ◆ full; grace is 2, and a lapse refills the part's ◆ too | **Acceleration**: grace is 1 |
| EXIT NODE (PALEMASK) | Floor 5's floor job: its Boss step's server's Core | 30 | **Rollback**, on the Core ♛: every 6 cycles it restores its own bars (Integrity and ◆) to the image taken 2 cycles before, so damage in those 2 cycles is undone, and a quarter of what it gives back lands on you (**Chargeback**). A broken part stays broken. **Glass Cut**: after each restore the Core charges, landing in the next restore's window when its timer allows. **Front**: while Backup v7 stands, a one-part command at the Core lands on it (burns, helpers and area hits reach the Core) | **Kept charges**: a charge cut in the 2 cycles before a restore comes back at it | **Cold image**: every restore returns to the image taken as Backup v6 broke. The Core is never restored past its last spent act tick |

A floor job's Boss step points at a server on its floor's main road (never the lair); once the chain reaches the step,
that server's Core holds the boss in the Resident's place for good, and beating it takes nothing over. A step posted at
the lair before its boss was built moves to that server. On the board: the Gavel's interval and next buyer (red at 2),
*insured* and *next* on PAGE NINE's parts, the buyer on a bought part, the clock on the Collector (red at 3 or less), *cap n* beside it (what Leverage still lets through this cycle) and the leak's chip in its column, *open* or
*shut* and the log on the Logger with *again n*, *call n* (or *top*) on the top frame, *stacked* on the frames under it,
and *n/5* on main() from act 3; a part's pending trades and their total, *n/4* on the Desk and *books* on its traders, and
NIGHT DESK's attack chips as trades (dashed, a clock and the trade's size; solid red with all that settles on the one
that fills the table);
*vote n* on the Node a vote would restore (red, with what it restores, when it passes), *traitor*, *fork*; *sweep n* on
the Hive (red, with how many would hatch), *cam n* on a fragment (*shielded* behind its part), *camera*, *locked*. The
vote, the sweep and the leak are chips in their columns, beside their part's own attack. Each tooltip gives the rule and its answer.

### Boss acts (acts.mjs)

A solo boss plays in **three acts, each a fresh bar**: every part back at full with that act's rules on top. An act
ends when its last part breaks; the next begins at the cycle's end. Built: the floor 1–2 families' Residents, the
three solo bosses, the floor 1–5 bosses and the natives. A crew boss keeps its own framework (raid.mjs).

- **Act 1's board and rules, every act.** Each act starts from act 1's board and the rules act 1 began with, then
  adds its own: an act's rule leaves with it, and what grew in it (a leak, a full table, Liens, a Round) starts over.
  Act 1's tells come back with their parts. A part an act brings takes another's seat (a tell on the part it
  replaced moves to one that can carry it), and the board holds act 1's Integrity.
- **The pacing** (`ACT_BARS`): an act runs 15 to 20 cycles. Each holds a third of `share` of the boss's Integrity,
  times its `bar`; its hits are ×0.55 of one bar's; its rounds and its enrage (24 cycles in) count from its first
  cycle.
- **The ♛** carries the boss's signature and its own rule. Its ticks are a part's (50% and 25%), like every other
  part's: it interrupts, and crossing it starts no act. No order is forced, and no order is punished.
- **The act break** (actbreak.mjs). The act's last break quakes the picture 28 px in slow motion and the act's
  segment thumps and flashes as it goes dark; the boss's figure and bar hold at 0 through the breath (*Act goes dark*).
  Then the board's strip flares red with the act, *ACT 2 / 3 · TRAITOR*, for about 4 seconds; the parts come back with it, top to bottom, each fading in from a blur as its
  bar fills, the boss's bar and figure filling with them. The fight's clock holds for all of it. Its sound is the
  *Tritone*: a low thump, then a low G against its tritone, droning under the strip. Phones buzz twice short, once
  long; on a desktop the boss's bar thumps.
- **The entrance** (the *Act 1*). A boss comes in on the boot with the *Toll* in the channel's place (the boot's cut, the
  picture decoding to the hit's pieces, and as it lands a slam, low brass, a long boom and the boss's chord; −12.5
  LUFS), then act 1 gets the strip with the Tritone drone as the board comes up: *ACT 1 / 3 · TELNET SWEEP* (its act's
  name, else its `act1`, else its signature's: DEADBOLT's *Mutex*, ECHOLALIA's *Echo*), held 2.6 s.
- **The fall** (the *Blackout*). The winning break plays *Resolve* in the break's and the blackout clip's place (the
  hit taken apart in the slow motion, the chord's tritone resolving to the fifth, then four breakers; −12.5 LUFS). Each
  breaker takes one of the boss's things dark in held steps: its parts, its picture, its bar, then the fight's clock;
  your side stays lit, and the spoils come up in the dark picture after the last. What it held back (a set piece, its
  uniques) is a row on that card with the next kill's odds, the bar filling from the old odds to the new (*Pity fill*),
  no toast.
- **The bar** is the *Segments*: the boss's bar in one segment an act, the acts done dark, the act now draining, the
  acts to come full and dim.
- **A tell an act.** Act 1 deals the boss's first tell (its charge), act 2 its cast as well, act 3 its third.
- **The beat** repeats, always on the board. Acts 2 and 3 bring the boss's mechanics (a Resident's: Repairs, then
  Eviction).
- **Nothing is farmed twice.** A part broken again in a later act gives no research, components or .exe drop.

| Boss | The beat | Every | What answers it |
|---|---|---|---|
| Resident | **Rent**: from its ♛, 10% of your max for each part you haven't hit this act | 4, 3 in act 3 | Hurt every part, a ◆ on you, or break the ♛ |
| RELAY-KING | **Broadcast**: its Relay's attack, bigger for each fragment | 4, 3 from act 3 | Clear the fragments, cut it, or a ◆ on you |
| REPO MAN | **Collection**: its Ledger's attack, bigger for each Lien; each act calls one 3 cycles out | 5 | Few Liens, a cut, or a ◆ on you |
| HOLLOW CHOIR | **Copy**: its Mimic copies what you fire and turns it on you (a second voice from act 2) | 4 | What costs least to have copied, hold, or break a voice |
| The floor bosses | Its own part's attack: the Gavel's Surge, the Demand's Deadline, the Logger's Dump, main()'s Surge | its own | Their rules (above) |

Rent's chip (*⌂ Rent −N*, its size now) sits on the ♛'s row in the columns it falls in. The Resident's fight opens with
act 1's strip, *ACT 1 / 3 · RENT*, and wick's tip on the first.

**Loot.** A boss always drops one item at its level (`bossLoot`): a blue, or a yellow one time in ten; its first kill's
is a yellow (D2's quest kill). The Resident rolls like an elite instead (one is met on every takeover). Each boss has **two
uniques of its own**: 6% a kill, +1% for every kill without one, back to 6% when one drops (about eleven kills for the
first); one you lack comes first. A Resident drops each of its two once, then makes no unique roll. After a miss the log gives the next kill's chance.

| Boss | Unique | What it does |
|---|---|---|
| RELAY-KING | Crown Packet (exploit, 3) | +15% damage on a part whose attack lands this cycle or next |
| RELAY-KING | Hop Limit (shell, 3) | When an attack lands on you, restore 2% of your health |
| A Resident | Squatter's Rights (proxy, 4) | Start every fight with a ◆ that fades after 4 cycles |
| A Resident | Eviction Notice (exploit, 4) | When you break a part, all your cooldowns drop by 1 |
| PAGE NINE | Standing Order (script, 6) | +20% damage on even cycles |
| PAGE NINE | Beneficiary (shell, 6) | When an attack lands on you below half, restore 3% of your health, once every 3 cycles |
| REPO MAN | Lien (script, 8) | +15% crit chance on an armored part |
| REPO MAN | Repossessed Key (shell, 8) | +4 Regen behind a shield |
| HOLLOW CHOIR | Choirboy (proxy, 10) | Scrambles on you last one cycle less |
| HOLLOW CHOIR | Hollow Note (exploit, 10) | +30% damage on odd cycles |
| SHAKEDOWN | Paper Trail (exploit, 12) | Your hits count 50% more toward calling off a wind-up, such as a Deadline |
| SHAKEDOWN | Payment Plan (shell, 12) | A boss's enrage and the Ransom Clock come 2 cycles later |
| CENTRIFUGE | Governor (proxy, 14) | An attack that lands within 2 cycles of its part's last one deals 25% less |
| CENTRIFUGE | Cascade Failure (exploit, 14) | When you delay or Throttle an attack, its part takes 20 (grown with its level) |
| SHOULDER SURFER | Privacy Screen (shell, 18) | The first part each fight that plays back or copies your command misses with it |
| SHOULDER SURFER | Muscle Memory (script, 18) | A command fired exactly 2 cycles after your last deals 10% more |
| RECURSION | Tail Call (exploit, 19) | When you break a part, your burns on the other parts tick once right away |
| RECURSION | Stack Guard (proxy, 19) | The next attack on you within 2 cycles of a part breaking deals 15% less |
| NIGHT DESK | Overdraft (proxy, 24) | Once a fight, a hit that would take you under 25% of your max leaves you there, and the rest lands over the next 3 cycles |
| NIGHT DESK | Pre-Authorization (script, 24) | When you raise a shield, your next command's hits deal 10% more |
| CAMSWARM | Changed Default (proxy, 24) | A virus can't play your helpers back at you. Your helpers deal 50% more to fragments |
| CAMSWARM | Mass Reboot (script, 24) | When you break a part, every fragment takes 30 (grown with its level) |
| BYZANTINE | Majority Attack (exploit, 26) | +8% damage for each part below half, up to +32% |
| BYZANTINE | Quorum Sensor (proxy, 26) | The second attack to land on you in a cycle deals 30% less |
| GRACE PERIOD | Installment (implant, 28) | Your first hit on each part every 3 cycles deals 10% more |
| GRACE PERIOD | Late Fee (exploit, 28) | +15% damage on a part whose ◆ came back this fight |
| EXIT NODE | Hidden Service (implant, 30) | Every 8 cycles, the next attack on you deals half |
| EXIT NODE | Tail Circuit (exploit, 30) | +20% damage on even cycles |

Their set pieces: CENTRIFUGE drops Glass Ceiling's **Rotor** (as GLASSJAW's bosses and elites still do), SHOULDER SURFER
On-Call's **Pager** (floor 4's lair boss still drops it too), NIGHT DESK its **Runbook** and BYZANTINE its **Rota** (no
longer the lair bosses'), at a boss's set odds (8% a kill, +3% a miss); EXIT NODE has none. CAMSWARM and GRACE PERIOD
hold a lair, so each pays as one: the lair's single roll (the same odds and pity), with its floor's lair set pieces. Its pair comes first: while you lack
either, a roll that hits gives one of them; once both are found, your network's natives as before.
The Codex boss page groups its loot (*Grouped*): every kill, its uniques, its set pieces, each with the next kill's odds
as a bar and the odds and pity in the bar's tooltip.

**The Codex boss page** is a boss guide (WoW's dungeon journal): your fights, wins and research, its phases, parts, tells
and loot. Each phase is listed by its tick (Phase 1 from the start, then one a ♛ tick) with its name; what its abilities
do, line by line, reads only once its parts are researched to 50% on average (`BOSS_READ`; a crew boss at once). The
floor bosses' lines are their `guide`, the rest their phase lines. It shows no signature, Integrity, enrage or blurb.

### Lairs and native bosses

Every floor from 2 has a **lair** slot, found by tracing. Its two outer rooms hold its boss's family (your native
strain more often) and come back half an hour after they fall; its Core holds the floor's **lair boss**, back an hour
after it falls. The map labels a found lair with its boss, and its card's boss tag gives the rules.

**Lairs by floor** (`floors.mjs` lairBossFor): each floor draws from the built bosses that fit its band. Your
**native boss** takes the lair on its own floor; the others draw from their pool, weighted to your network's lean.

| Floor | Its pool |
|---:|---|
| 2 | DEADBOLT, BACK ORIFICE, PATCH TUESDAY, SLEEPWALKER, MIRRORSHADE |
| 3 | HASHLORD, FLOODWALL, ECHOLALIA |
| 4 | TRIPMINE, CAMSWARM (a floor boss, not a native: its pair of uniques comes first in the lair's roll) |
| 5 | GRACE PERIOD (a floor boss, as CAMSWARM) |
| 6–8 | none built yet: your native boss |
 A boss with a floor
(HASHLORD 16, MIRRORSHADE 12) moves in only once you reach that level; until then the Core stays sealed and says from
which. Every lair boss drops a boss's item and rolls for its network's **native uniques** (Networks) at the bosses'
odds, kept per network; its first fall names them all. A strain boss's hits step with level (×0.8 at 10, ×1.1 at 18,
×1.45 at 30).

| Boss | Built on | What it does |
|---|---|---|
| DEADBOLT | Ransomware, a Mutex | Its charge is Deadbolt. Act 2 **Tumblers**: a cast on the Encryptor every 8 cycles, never waiting on another tell. Compiled, it reboots a broken Mutex at half, locks the Encryptor again at full and hits you for 45% of your max; a Deadbolt that lands relocks too. Act 3 **Double lock**: a second Mutex in the Pulse Node's seat |
| TRIPMINE | Ransomware, a Tripwire (a Lockbox below 20) | Claymore on the Pulse Node. Every attack a cycle sooner at half |
| HASHLORD | The Hashrat strain (GLASSJAW's) | A Pool Lock wards its Miner against your commands (burns and helpers go through). Difficulty Bomb, and Block Reward grows each part by half of what it has left. Re-arms at 60%; at half a second Miner spins up |
| BACK ORIFICE | Worm, a C2 Node | Spam Run hatches two. Act 2 **Round robin**: one part is open, the next in turn every 3 cycles (at once if it breaks); the rest take 65%. The C2 Node casts **Roll call** every 8 cycles, never waiting on another tell; compiled, every part's attack lands at once, doubled. Act 3 **Mirror**: a Mirror in the Pulse Node's seat twins the Replicator, and each reboots the other twice |
| PATCH TUESDAY | The Patchwork strain | Rollup. Act 2 **Out of band**: a hit that takes a part across a tick has the Patcher patch it at once, and the Patcher casts **Forced restart** every 8 cycles, never waiting on another tell; compiled, the Surge lands ×5. Act 3 **Hotfix**: the act's last part, broken, comes back once at 25% |
| FLOODWALL | The Floodgate strain | Storm Surge. Re-arms at half |
| MIRRORSHADE | Ghostroot, a Mimic (NULL CHOIR's) | Glass Cut on the Scrambler. **Feedback**: while you're Scrambled its Mimic plays your hit back twice over. Act 2 **Doppelganger**: the Mimic takes the shape of the first part you broke (else the Pulse Node). Act 3 **Shatter**: each beat plays your hit back as three shards, a third each, so a ◆ on you stops one |
| SLEEPWALKER | The Sleeper strain | Night Terror. Dormant at each act's start. Act 2 **REM**: every 4 cycles a part dozes, the healthiest but never the same twice running (its attack waits), and takes double damage; a hit on it wakes it and sounds the Cell's Alarm. The Cell casts **Sleep talk** every 8 cycles, never waiting on another tell; compiled, its Alarm lands ×6. Act 3 **Night Terror**: the dozer charges instead of waiting; a hit wakes it, calls the charge off and sounds the Alarm |
| ECHOLALIA | The Echo strain | Last Word. Re-arms at 60%, sooner at 30% |

On the board: *tumblers* on the Encryptor, *open n* on the open part and ⅔ on the shut ones, *oob* on the Patcher,
*hotfix* on the ♛, *z ×2* on the dozer, *shatter* on the Mimic.

### Crew bosses (raid.mjs)

A **crew boss** is built for four, like a WoW raid boss: in every phase the tank, the healer, the damage dealers and
support each have a job, and a missed job costs the fight. Every mechanic is announced two cycles ahead on a row above
the boss's parts (*Compiling…* for a cast) and in the log (`PINK SLIP → kilo in 2.`).

- **Who it hits:** everyone in full; **aggro** (whoever draws fire with Firewall or Bulkhead, else the most damage over
  3 cycles); **marked** (a random player not holding aggro); **lowest** (by share of Integrity); **healer** (the most heals
  over 6 cycles).
- **Mechanics** are sized as a share of the target's max Integrity: Buster (tank; some leave Thermal Stress, +25% damage
  taken a stack until Purged), Pulse and Burst (healer), Corruption (healer: damage every cycle until cleansed; some
  spread if left 3 cycles), Encrypted sectors (eat the next heals), Workers (tank: adds on a marked player), Priority
  add (damage: the boss takes 75% less while it lives), Firewall phase (everyone: a shield to break in 3 cycles), Cast
  (support: SIGINT it), Enrage.
- **SIGINT** stops a crew boss's cast; some casts can't be stopped, and a stopped boss casts its next a cycle sooner. A
  crew of four has four: take turns.
- **Losing:** you going down ends the fight, and so does a **wipe** (half the crew down).
- **Smaller crews:** three meet 72% Integrity and mechanics at 80%; two, 42% and half; it enrages 3 cycles later for
  each player short of four.
- **Early levels:** mechanics are two fifths of their size to level 9, three fifths at 13, full from 17; before level 10
  a boss casts nothing SIGINT would stop, and Corruption waits for level 12.
- A crew boss is data (`raid` on its `BOSSES` entry: `FOREMAN`, `HEATSINK`, `COLDWALLET` in data.mjs).

### KESSLER-FARM-00 (the crew dungeon)

At level 7 a mining farm somebody stopped paying for turns up on floor 1. It lets you in only with a crew (a hired
runner, or `crew sim <class>` in developer mode), and keeps up with your level. Its rooms: an elite worm pack at the
intake (blocking THE FOREMAN), an elite ghostroot pack in cooling (blocking HEATSINK and an optional elite ransomware
pack), the ledger vault (`open` once the Foreman and the Heatsink are down) and COLDWALLET behind it.

- Packs are elites at 2.9× Integrity. **Attrition:** your Integrity and your crew's carry from fight to fight; after the
  Foreman and the Heatsink everyone comes back up to at least 60%. A pack comes back 30 minutes after it falls, a boss 6
  hours after; the ledger locks again when the Coldwallet is back. A farm elite that beats you
  stays put.
- **Loot:** a pack drops like an elite; each boss a yellow at its level every kill, 10% a world unique, and its two
  uniques at 30% a kill, +10% a miss. Every pack kill has 1 in 40 at Dead Pool (the nest's pack 1 in 20 at Hashboard).
- **At levels 7–9** the mechanics are two fifths of their size and the bosses cast nothing SIGINT would stop.

| Boss | Unique | What it does |
|---|---|---|
| THE FOREMAN | Foreman's Lanyard (proxy, 7) | 6% less damage taken from a fight's 6th cycle |
| THE FOREMAN | Time and a Half (script, 7) | +2% damage for every cycle the fight has lasted, up to +30% |
| HEATSINK | Thermal Paste (exploit, 8) | +30% crit chance on a Tagged part |
| HEATSINK | Fan Curve (shell, 8) | Your burns grow +2 a cycle |
| COLDWALLET | Cold Wallet (proxy, 9) | A crit against you lands as a normal hit |
| COLDWALLET | Air Gap (shell, 9) | Encryption on you stacks half as fast |
| Packs | Hashboard (script, 7) | When you break a part, that skill's cooldown comes back |
| Packs | Dead Pool (exploit, 8) | +30% damage on a part below half |

**THE FOREMAN** (ransomware; the tank and SIGINT check): ×13 Integrity, enrages at 22 (MASS LAYOFF). Its Surge goes at
whoever holds aggro. Its Encryptor casts Clock In and Layoffs: break it and neither comes again.

| Phase | Tank | Healer | Damage | Support |
|---|---|---|---|---|
| Day shift (100–50%) | Taunt and Bulkhead for **Pink Slip** (90% on aggro, every 6); pull the **Scabs** (two adds on a marked player, every 7) | Heal the tank after Pink Slip; everyone after **Shift Bell** (10%, every 5) | Break the **Payroll Lockbox** (the boss takes 75% less while it lives; it goes off for 30% on everyone every 4) and the Scabs | SIGINT **Clock In** (45% on everyone, every 5) |
| Layoffs (under 50%) | Pink Slip leaves Thermal Stress: Purge it between busters | Cleanse any Layoffs that gets through | Break the Encryptor, or burn the boss before the enrage | SIGINT **Layoffs** (every 5: it encrypts the crew, 8% a cycle) |

**HEATSINK** (worm; the healer check): ×17 Integrity, enrages at 25 (THERMAL RUNAWAY). Its Replicator sends workers.

| Phase | Tank | Healer | Damage | Support |
|---|---|---|---|---|
| Warm loop (100–40%) | Pull the **Coolant Workers** (two adds, every 7, while the Replicator lives) | Heal through **Thermal Spike** (6% on everyone every 3, growing), top up the **Overheat** target (30%, every 5), cleanse **Coolant Leak** (10% a cycle, every 4) | Break the workers, or the Replicator | SIGINT **Fan Stall** (6% a cycle on everyone for 4, every 8) |
| Meltdown (under 40%) | Take **Core Melt** (40% on aggro, every 5) | Thermal Spike every 2; Coolant Leak on two players every 6, spreading if left 3 cycles | Burn the boss before the enrage | SIGINT Fan Stall |

**COLDWALLET** (ghostroot; the damage check, and everyone's): ×8 Integrity, enrages at 18 (LIQUIDATION). Its Decoy
bends your commands on its beat.

| Phase | Tank | Healer | Damage | Support |
|---|---|---|---|---|
| Hot wallet (100–50%) | Mitigate **Margin Call** (55% on aggro, every 4) | Heal the tank, and everyone after **Gas Fee** (10%, every 4) | Break **Cold Storage** (a shield of 12% of its Integrity every 6; unbroken in 3 cycles it goes off for 35% on everyone); don't hit into the beat | SIGINT **Rug Pull** (30% on everyone, every 7) |
| Bank run (under 50%) | Margin Call | Heal through **Encrypted Sectors** (eat 30% of max Integrity of heals, every 6); top everyone up before **Withdrawal** | Break Cold Storage; beat the enrage | **Withdrawal** can't be stopped (30% on everyone, every 5): stay topped up |

## Runs: servers as rooms

Every `connect` plays a server as a graph of rooms (`netrooms.mjs` on the rooms engine, `floorplan.mjs`), kept on the
server for good: what you've cleared, seen, opened and taken stays across visits and saves. The **Run** tab shows the
strip (the server, its kind, level and rule, your Integrity, **Rooms n/N**, your keys, the hunter, your pack, **Wait** and
**Jack out**), the room map, and each room's pop-up card. On a desktop the map's view fits the rooms you've found
(the *Fit*, a phone's too: it starts close and widens as you walk; once half cleared, it takes in the whole map). `?playtest=rooms` builds a throwaway server to try (README).

### Rooms

| Room | Mark | What it is |
|---|---|---|
| Entry | door | Where you come in. Files left for you (a relay's route files) are `pull`ed here. |
| Process | ▣ | A virus of the server's author at the server's level; the same family every time, its set and mutation fresh each respawn. |
| Elite | ◆▣ | An elite (`ELITE`) with a clash, one more tell, enrages from cycle 17. |
| Guard post | ◆▣ KEY | A guard or ICE holding the vault's key, shown as an elite. Hoard, Rich and Hardened servers' are Armored. |
| Vault | ▥ | `open` with its key, or `force` it for 15% of your max Integrity. It holds the server's files: a protocol half the time (your first server's always), code, a trace record, spare credits, now and then a Zero-day (floor 2+) or a filter, a contract's planted file, and on half the servers a journal entry (*Journals*). Everything goes in your pack. |
| Core | ♛ | The Resident, **SEALED** until the vault opens. |
| Cache | ▤ | Credits (its code as credits); one in four is **bait** (10% of your max Integrity; `cat` shows it). Refills 2 hours after you take it. |
| Rest room | ☰ | `rest`: 30% of your max Integrity, once a visit. |
| Den | ☠ | The hunter's. |
| Junction | · | A crossing. |
| Socket | bus slot | Guarded by a process once, then open for good: build a program in it (Sockets and programs). |
| Puzzle room | its own | A board, not a fight (Puzzle rooms). |
| Thread room, nest, hidden room | | Threads and Quirks, below. |

A medium server is 12 rooms: the spine from the entry to the Core with the vault before it, branches of one to three
rooms, and a loop; small and large ones scale it. Rooms are named for what they are (Entry, Process 2, Elite 1, Vault,
Core), and a fight room you know with its virus up wears the virus's name.

### Room addresses

Every room has a short grid address, a column letter and a row number (**C2**, **E4**), the same for good and never
shared on a server. It sits on every chip (an unknown room's too), opens its card, leads each line of `ls` and `map`,
and `go`/`cd` take it. A room a contract points at, or whose live virus a job would count, shows its address amber with
the contract's mark.

### Objectives (objectives.mjs)

One plain fight room in two (a Process, from level 8) carries an **objective**, rolled with each respawn. It takes the
fight's lever's place: a room third that's a lever stays out of that fight. The map tags the chip with its icon (and
number), and the room card names it with its bonus.

| Objective | What wins | Missed | Board |
|---|---|---|---|
| **Priority** | Break the marked part by the end of cycle 5. The rest can stand. | The fight goes on, no bonus. | ◎ on the part with its cycles left; **Priority 2/5** on the phase strip. |
| **Uptime** | Keep your Integrity up to the end of cycle 8. The virus can't be broken (a hit leaves a part at 1); every 3 cycles its attacks come a cycle quicker. | You disconnect as usual. | **Uptime 3/8** on the phase strip. |
| **Backup** | Break the virus with the Backup still up. It has 60% of your max Integrity, and every damage attack landing on an even cycle hits it instead of you, nothing of yours soaking it. | The fight goes on, no bonus; its attacks come back to you. | Its own ivory row under yours, a segmented bar; its disk on each attack card coming for it; **Backup 47/60**. |
| **Clean run** | Break every part with no status on you at the end of any cycle (any debuff the virus puts on you). | The fight goes on, no bonus. | **Clean run** on the phase strip, struck through once a status sticks. |

**Met, it pays:** the loot rolls once more, the kill's XP half again, and 2 components. The Exfil's upload is an
objective too (it pays its archive, not the bonus).

### Walking and fog

- **Walking** between rooms and `wait` are free.
- **Fog.** The rooms next to you are **discovered** for good: kind, virus and level. One room further (an Infiltrator's
  two) you see only an **unknown** shape, a dashed ghost chip with a ? and its address, and always the Core's chip.
- **A room's look.** A discovered room's outline and hue say its kind: a process a red cut-corner chip, an elite a
  red bevel with a chevron rank tag, the Core red with a point at its foot, a socket orange with pins, a cache an amber rounded chip, the
  vault a gold square, the rest room a green chip with deeply rounded corners, the entry and the den white hexagons. A live process or elite shows its virus family (the codex's icon, and its name on the plate; a Cryptominer's icon is a fan), or a running Lure's; the exact virus is on its card. Cleared or used, it goes gray. A live fight wears its level on the chip's bottom-right plate, red when it's over yours.
- **Live viruses hold their rooms:** `engage`, or `back` out: click the room you came from.
- **Slip** (Infiltrator): twice a visit, `slip` past the hunter, or on out of a room a virus holds (not the Core or a
  surge). The virus stays; you can still engage it.
- **The key walk.** The guard post sits on another branch, three or more rooms from the vault. Beat its guard and the
  key is yours for the visit; jack out holding it and it goes back to its post, guard and all. An Archive has two
  vaults and two keys; only the one before the Core unseals it. A leaked key or a key cracker puts it in your hand as
  you connect.
- **Half the rooms cleared** draws the whole map, as unknown chips.

### The hunter

Medium and large servers from floor 2 have one. A **Patroller** (Mailhubs, name servers) walks a fixed loop, its traces
tinted red once you've discovered a room of it. A **Tracker** (Mirrors, Archives, Labs) sleeps in its den and wakes
when you walk into a room next to it (a discovered one wears **WAKES**); it follows you, loses you five rooms off, and
walks home. Either moves a room for every two of your moves (a Lab's awake Tracker every move), only when you walk or
wait. It shows its next room with a red dashed arrow and never enters the entry or the rest room. You see it in your
room, next to you (an Infiltrator two off) or in a discovered room; within two rooms but out of sight, the room at the
fog's edge wears a dashed red ring that swells once with each step it takes. Three red bars on the strip light as it
nears (one far off, two at two rooms, three next door). You hear it (the *Carrier*): its waking, each step by how far
it is (a lone low beat far off, lub-dub close, a stuck slice in sight) and losing you. A rival's steps and a hunter
pack's (three bodies) are heard the same way, a rival taking the vault as a far knock. Meet it and you fight it (two levels over the server); beat it and it is down
for the visit. An Infiltrator can `slip` past it (one of their two slips).

### Rivals (rivals.mjs)

Runners from the cast (docs/runners.md R3) racing you to a traced server's vault ([docs/rivals.md](docs/rivals.md)).

- **Who.** One of the network's runners, never your crew: one hunting you first, else one from the roll. Their faction
  sets the lineup, their temperament the counter-picks:

| Faction | Lineup |
|---|---|
| Halcyon, NULL CHOIR | Ransomware, Wiper, Cryptominer |
| Kestrel, LANTERN | Trojan, Twinned Worm, Worm |
| GLASSJAW | Ghostroot, Echo, Sleeper |

| Temperament | Counter-pick (how you won the last fight → the part they add) |
|---|---|
| Careful | Burst → Patcher · small strips → Ward · every tell read → Veil · else Mutex lock |
| Steady | Spread hits → Hot spare · burns → Deadline · helpers → Phase shift · else Flood ramp |
| Bold | Burst → Decoy mirror · spread hits → Hot spare · slow → Deadline · else Flood ramp |

- **Hunting you.** Red on the network map (their diamond out of any count), the Rail (first) and their card
  (*Rival · faction*): while racing you, and after you lose to them or they get away with a vault, until you beat them.
- **The roll.** At most one a visit: 20% at each connect to a traced server whose vault is shut and that isn't yours,
  then none for an hour (`RIVAL`). It starts as far from the vault as the entry is, never next to you.
- **The walk.** A room for each of your moves (walk or wait), by the shortest route to the vault, never through the
  Core, no key needed. At the vault it opens it and takes the files, then walks to the entry and jacks out with them
  (got away: the files are gone). Its room, its route (a red dotted trace) and the vault show through the fog; the
  vault's chip shows the race (**YOU 3 · sable 2**).
- **Aggro.** When it reaches your room, or you walk into its, it has you: no step back, no wait, no jack out. Engage.
- **The fights.** 2 on floors 1–2, 3 from floor 3, one after another, one level over you, sized like a process room.
  Your Integrity carries; each fight starts your cooldowns fresh. The board tags it **sable 2/3**.
- **Counter-pick.** Between fights it adds one part to its next virus, read from how you won the last: burst (a hit
  of a fifth of the virus's Integrity), spread (two parts hit in a quarter of your cycles), slow (14 cycles), burns or
  helpers (a third of the damage), every tell read, small strips (◆ broken six times). Shown before you engage; the
  part wears **+ sable**. The Veil veils every part of the next virus instead (a ◆ each at least).
- **Stakes.** Beat the whole lineup: its pack (a yellow one level over you) and, if it opened
  the vault, the vault's files, into your pack, and you've met them: their standing +25. Lose: they're gone with both,
  and you're disconnected as from any fight.
- **Memory.** `s.rivals.by[handle]`: meetings, your record (*meeting 3 · 1–1*), how it last ended. Their line (by
  temperament) and wick's are on each card. Older saves drop the named rivals' memory, and a mid-run one of theirs.

### Respawns and progress

- **The reboot** (traced servers; `ROOMS.reboot`): a fight room that falls stays down until every counted fight room
  on the server has fallen. Then the server reboots, and 2 minutes later they all come back at once, never the one you
  stand in until you leave. **Reboot n up** on the strip counts the fight rooms still standing, then the countdown; a
  fallen room's card says it waits on the reboot. A Cron Spawner halves the wait. On a **Mapped** server the reboot
  takes it **offline**: leaving the fight jacks you out, and it takes no connection until its rooms are back (*offline ·
  m:ss* under it on the map). The spoils card comes once the winning break's slow motion ends and its 1s and 0s are gone (and never before the last part bar has drained to its end); the board keeps its chips until the winning number lands, a burn's tick included, and that break shows its numbers only (*Cut to spoils*); what the winning hit still has in flight stays inside the board and fades with it as the log takes its pane. Any other card the win brings (Taken over, Root, a toast) waits until you leave the fight. Enter
leaves it only once its last row has landed (a click at once); after the win the keys arm nothing, and a skill typed
there counts as a plain Enter. One respawn in 25 is a **★ rare
  spawn**: two levels up, five kills' worth of XP, usually an item.
- **Depths** (traced servers; `depths.mjs`, docs/depths.md): each reboot opens one more depth, down to 3, each a map
  of its own with 5 or 6 rooms, a level higher a depth. Depth 1's **way down** stands beside the Core; each depth ends
  in the way to the next, dim until the next reboot opens it, and you walk back up through **Up**. Going through plays the floor lift's ride and its Plumb, and the first time a visit
  the depth's name settles low on its ground. Depth rooms never
  count for Rooms n/N or Mapped, no hunter goes below, and the reboot waits on them too. **Depth ▾ n/N** on the strip.
  Each deep fight pays 50% more XP and one more loot roll, blue and yellow odds 25% better a depth, and carries one
  rule, unmarked on the map (its card says only *Fights harder, pays more*) and shown in the fight (a red tag on the
  part, a Fast clock's by the cycle): **Hot** (a copy of one of its parts more), **Paired** (two parts twinned), **Back to back** (a
  second virus behind the first, each paying its kill), **Overvolted** (depth 2+: its hardest hitter +50%, +100% on
  depth 3), **Forked** (depth 2+: three copies of one part in place of its parts), **Fast clock** (depth 3: 3-second
  cycles). One depth in four holds a gold **Windfall**: five caches' credits and three items (a yellow, two blues),
  full again with each reboot.
- **A vault's unique** (the *Gold last*): after the Dial its files fly to the Pack, then a beat later the unique flies
  alone, in gold; the Pulled card waits for Enter with it on top.
- **The first win** of the game (the *On the card*): its spoils card carries the contract the kill counts toward, its
  bar filling after the XP bar's, and holds Continue until it has.
- **Drops by rarity** (the *Pillar*): the spoils card's best drop, yellow or better, lands last of its drops after a
  beat (0.38 s for a yellow, 0.56 s for a unique or a set piece), and a pillar of its colour rises behind its row and
  fades, short for a yellow and tall for a unique or a set piece. A set piece shows set green; a unique glows gold.
- **Progress** counts rooms cleared at least once and never goes down: **Rooms n/N** on the strip and the map card. At
  all of them the server is **Mapped**: an item two levels over it and one lump of XP (5 kills plus half of each fight
  room's kill, an elite's three times and the Core's four, times the deed scale: about 40 kills of your level on a
  medium server; `mappedShare`). A first clear pays no XP of its own. Caches, puzzle rooms, thread rooms and quirk
  rooms never count.
- **Wild servers** (SPRAWL-00, a lair, the farm) can't be taken over: each room is a fight, and kills pay into the
  visit, banked when you jack out. Each room fills again on its own timer (SPRAWL-00's 90 seconds, RELAY-KING's 30 minutes, a rogue
  server's 3–5 minutes). The story's named target holds its room until it falls.

### Visits

- **Integrity** (Home) walks in as it is, spent by fights, forcing a vault and bait; an invasion's chip takes it
  too, never below 1. A fight never leaves you with more than you walked into it with. You need a quarter to connect.
- **Jack out** (`jack out`, or the strip's button): from any room it banks your **pack** (cache credits, the
  vault's files, kill drops; a **Banked** card, led by the Warm cache's XP filling the XP bar over its ladder, and a
  runner's cut under Credits) and sends you home. Beside Jack out the strip shows the **stake**, the
  Warm cache, then the amber **Pack** button, which counts its rows (credits summed, each code summed, each item its
  own) and opens the list.
- **Warm cache** (`visit.mjs` `WARM`): each room you win on a visit adds a stack, up to 10. Each gives **+10% XP** and
  **+5 Scavenge** to everything after it on that visit (room fights, kills, deeds). The Scavenge pays as you go and on
  the credits a jack out banks; the extra XP is **held** and paid when you jack out.
  Every connect starts cold; a disconnect loses the stacks, the held XP and the Scavenge on what it banks. The strip's dashed **Warm** box beside Jack out: a ladder of ten bars, lit as
  rooms are won, the XP and Scavenge it adds, then the held XP. A won room's stack flies from the spoils card into the
  ladder on Continue (the *Spark*). The spoils card ends on a **Warm cache** row, its stacks before → after the room (×5→6), with what this fight held (dashed);
  a fight on a visit shows the held XP and the Pack beside **Your Integrity**. A Warm cache Deadman's Switch kept shows
  as its ladder under the server's node and on its Connect.
- **Before you act:** Mapped's XP sits beside **Rooms n/N** (its item and credits in the tooltip); a shut vault's card
  shows its files. A room's card shows the kill's XP (struck at 0, the cut for each level under you beside it) and,
  once your pace is known, the cycle a Fast kill must beat.
- **A disconnect** (Integrity 0 on a run, combat.mjs `disconnect`): home at 1 Integrity with everything the visit paid,
  the pack banked as a jack out banks it (an Install job's item back in your stash). XP, items, credits, code, contract
  steps, rooms cleared and rep all stay. The Warm cache is the one thing lost (its held XP, and its Scavenge on the
  pack's credits); the **No carrier** card strikes them through.
- **Reconnect wait.** A server you leave takes you back after 30 s (`CONFIG.relockMs`), +15 s for each disconnect on
  its run, 2 min at most (`CONFIG.deathWait`). A jack out mid-fight waits like a disconnect; any other jack out resets
  the count. Connect counts it down, with ☠ and the count. **Deadman's Switch** (a unique, every 90 minutes) turns a
  disconnect into a clean jack out: home at 1, no longer wait, and the Warm cache kept for your next
  visit to that server. Its stash tile and datasheet show a ring and the minutes until it rearms, or *armed*.
- **Home while out:** an invader at HOME chips your run's Integrity (never below 1); you can't intercept it from a
  run. The run's strip shows a red **HOME** mark with its rate, the rule and its leave clock in the tooltip.
- **Contracts ready:** a yellow ✓ by Mail on the top bar.

### Server kinds, specials and quirks

| Kind | Rule |
|---|---|
| Mailhub | Spam floods: fights on its mail queue (the Patroller's loop, or its longest branch) bring a weak, quick Spam Flood. |
| Name server | Hops: two curved links skip a room. The hunter uses them too. |
| Mirror | One cache is a mirror with an elite behind it. |
| Archive | Two vaults, each with its own key; only the one before the Core unseals it. |
| Lab | From cycle 10 of a fight the rack burns you for 2% of your max Integrity and every part for 3% of its max a cycle. Its Tracker is fast. |
| Router (floor 2 only) | Routes: two links on its loops are one-way, drawn as an arrow at the link's middle. You and its Tracker keep to them. |
| Honeypot (floor 3 only) | Bait: every cache is bait (10% of your max Integrity to take), and bait pays double. A Patroller. |
| Cold storage (floor 4 only) | Cold: every virus sleeps off the timeline (· asleep) until you hit it or cycle 6, then attacks at its own pace; the vault holds two kits (`kit.bin`, `kit2.bin`). |

A floor's signature kind takes about a third of its servers (`floors.mjs` FLOOR.signature), off the floor's own dice.

**Specials** (`specials.mjs`, docs/server-specials.md): every traced server has one from its seed, two from floor 5
down; Guarded comes 1 in 25. Each is an upside and a cost, and points at a program that leans in (⇡) and one that
fixes the cost (⇣). It shows as one filled amber tag (its glyph and name) on the card, its rule, chips and ▸ programs
on hover, and as its glyph in amber after the level in the server's map label, its rule on hover.

| Special | Upside | Cost | ⇡ | ⇣ |
|---|---|---|---|---|
| ⚡ Volatile | Sends invasions twice as often; its invaders you kill drop a daemon 50% of the time | Its invaders come 2 levels higher | Amplifier | Lockdown |
| ≈ Stable | One more rest room (beside the spine; each rests once a visit) | Sends invasions half as often | Lockdown | Amplifier |
| ⌗ Rich | Kills and its vault drop twice the code | Its guards and Resident are Armored | Code Siphon | Patch Injector |
| ↻ Hostile | Its fights pay 50% more XP | Its viruses hit 25% harder | Defrag Bay | Bulkhead |
| ★ Legacy | Rare spawns twice as often | Its Resident fights a level higher | Listening Post | Bulkhead |
| ⊞ Backbone | One more socket room | Its invasions travel twice as fast | any | Lockdown |
| ◆ Hardened | Its vault pays double (credits and code); Root climbs twice as fast | Its guards and Resident are Armored | Honeytoken | Patch Injector |
| ♜ Guarded | Its vault holds one of its floor's uniques, once | A crew elite holds its Core in the Resident's place | — | — |

**Leanings** (`leanings.mjs`, docs/leanings.md): every traced server also has one positive rule from its seed, keyed on
the virus's timeline so it favours no class. It holds in every fight on that server.

| Leaning | Rule |
|---|---|
| Venting | A part takes 50% more damage, from every hit, on the cycle after it attacks. |
| Wind-up | A part takes 25% more damage, from every hit, on the cycle its attack lands. |
| Brownout | An attack deals 30% less damage to you when your command aimed at its part that cycle (Spawn and Deploy count). |

The card shows a small table under the level: **Server** (kind, specials, quirk) beside **Leaning** (one filled amber tag
with its icon). In a fight a *Server* row under Status counts what it has paid once it pays (damage added, or Integrity kept), lit amber
on the cycle after it paid; that cycle the part it paid on carries an amber tag with the amount. Nothing shows ahead of
time.

A server's kind, specials and quirk are tags on its card, each with its rule on hover. A server a faction owns shows its owner.

### Quirks

Every traced server has its family's quirk (`QUIRKS`): one rule, a tag on its card.

| Family | Quirk | Rule |
|---|---|---|
| Ransomware | Hoard | Caches pay 50% more, but the guards are Armored. |
| Worm | Nest | An optional **nest** room holds a Crawler and its brood (two hatchlings already out), an elite-lite fight at the server's level. A kill pays the usual and **6 components**. It respawns like an elite, never as a rare spawn. |
| Ghostroot | Hidden | A **hidden room** stays off the map (no chip, no ?, no address) until you clear the room beside it, then opens for good: a stash (a cache's credits, a blue one time in ten), refilling 2 hours after you take it, never bait. |

Each quirk room hangs off a dead end of a branch, never in the way of the vault or the Core, and never counts for
Rooms n/N, Mapped or a no-rest job. Invasions carry the quirk too (Invasions).

### Run commands

| Command | What it does |
|---|---|
| `ls` | This room and its neighbours, by address: what each is, its timer, ? for unknown |
| `cd`/`go <room>` | Move (a name, a number from `ls`, or an address; `cd ..` steps back; a wild server's folder paths work too) |
| `map` (`tree`) | The rooms you've seen, ✓ on cleared ones, its links |
| `wait` | Stay a move (the hunter takes its step) |
| `engage` (`attack`), `back` | Fight what holds the room, or step back out |
| `cat`, `pull` | Read a cache, take it; `pull` in an open vault or at the entry takes what's waiting |
| `open`, `force` | The vault: with its key, or for 15% of your Integrity |
| `rest` | The rest room (or a Defrag Bay: 25%), once a visit |
| `slip` | Slip past the hunter, or out of a held room (Infiltrator, twice a visit) |
| `build [program]`, `uninstall` | In a cleared socket (Sockets and programs) |
| `install` (`plant`) | A contract's item, in its room |
| `talk` (`read`, `take`), `talk 1`/`2` | In a thread's room |
| `sweep <pid>` | Answer a temporary server's process log |
| `play …` | A puzzle room's board as text (`play tier hard`, `play wall c4`, `play ping d4`) |
| `pack`, `jack out`, `help` | What you carry; home; these commands |

### Puzzle rooms

Rooms that aren't fights (`puzzles.mjs`). Every traced server has one, or two (a quarter of small
servers, half of medium, three in four large), never two of a kind, each at the end of a branch. **Quarantine** turns up
three times as often on a Worm server, the **Terminal** from
floor 2 (half again as often as one board), the rest anywhere, on every floor. SPRAWL-00, rogue servers, lairs and the
farm have none.

- Walking in opens its board on a screen of its own in the map's place (the *Screen*; **Play** on its card brings it
  back). Its title names the puzzle; its rule is in the title's tooltip. A board stays the same until it
  refills, as you left it. Its chip shows **IN PLAY**, **SOLVED** or **FAILED** once you've started.
- **Tiers:** before its first move a board's tier is picked, Normal by default: **Easy** pays half, **Normal** the whole,
  **Hard** twice, and half its boards drop an item off an elite's table. The tier sets the board's slack (below); then it's set.
- **Its end** (the *Bar*): the result bar under the board says it (CONTAINED, DECODED…) and the spoils land in it as icon
  chips, each its line on hover; no card over the board. A win plays on the board (Quarantine's saved nodes light
  outward from your firewalls, the Cryptogram's note glows letter by letter, Log sweep's intruder card pops) with
  Bonus. On a phone the bar sticks to the bottom. A right Cryptogram letter drops into its slots.
- **One rule for all:** played to its end, won or lost, the room is done until it refills (two hours, then a new
  board). It pays once, at its end: a win counts for a Solve contract and pays a kill's XP (Intel, not scaled), half one
  on Packet routing and Cryptogram. On The Sink and Bedrock a win on the first four and the Terminal also rolls
  an elite's gold odds for one of the floor's puzzle-board uniques.

| Room | The board | What it pays | Deeper | Easy · Hard |
|---|---|---|---|---|
| Quarantine, *Wall it in* | A 7×9 grid with a worm outbreak, ★ data nodes and dead slots. Place two firewalls a turn (the *Wildfire*); the worm then copies into every open node beside it (all marked in advance). It ends when the worm can't spread. | Each node it never reached pays this server's code (a ★ three; 6 + level/2 for the whole board). Half or more saved is **Contained**. | Two outbreaks | 3 firewalls a turn · 60% to contain |
| Ping sweep, *Find the cache* | A 7×7 dark room with a buried cache. **Ping** reads the steps to it and lights that ring; **Dig** digs. A budget of 5. | A cache's credits (its code as credits), a quarter more for each unspent action. | Two caches (budget 8), or four noisy cells that read one off | Budget +2 · noisy cells |
| Packet routing, *Get it through* | 7×5 wire tiles (straight, elbow, tee, empty). Click turns one clockwise, right-click back (a phone's tap: clockwise). Join the source to the sink within the fewest turns (9–14, by search) + 2; lit wire glows. Out of turns shows the fewest route. | Half a cache's code. | — | Fewest +5 · fewest +1 |
| Cryptogram, *Read wick's note* | A note of wick's in your own substitution key (cipher letters at 13 px). Pick a cipher letter, then type or tap its letter: right fills every one, wrong is a strike (three lose). Solved letters stay in your key for every later note, won or lost; once no note has three left, wick changes the key. | The note. | — | 5 strikes · 2 |
| Terminal, *Name it* | The log sweep (the *Narrow it*): eight sessions, each four tags (user, from, service, shift), one the intruder's. Grep its trace for a tag, 3 greps: *match* or *no match*, and the sessions that disagree drop out. Then name one; a wrong name loses. | A cache's credits; counts for a Sweep contract. | Twelve sessions and 4 greps from floor 3 | A grep more · twelve sessions, 5 greps |
| Trace, *Ride the signal* | A real-time board (as are the next two): a signal runs a circuit trace, speeding up. Keep your reach (a teal ring) on it and the lock fills; off it, it drains. Fill the lock before the trace ends. | Half a cache's code. | — | Slower, a wider reach · faster, narrower |
| Juggle, *Keep them running* | Up to five processes join one by one, each draining at its own rate. Tap one while its level is in its dashed window to restart it (each restart drains a little faster); too early stalls it, empty crashes it. Keep them all running until the clock runs out. | 3 components of the server's families. | — | Four, slower, wider windows · quicker drains, narrower windows |
| Ricochet, *Bank the ping* | Drag from your launcher to aim (the aim shows the first leg only), release to fire; the ping banks off the walls and the sliding steel shields. Hit the gold node 3 times in 7 pings. | A cache's credits. | — | One shield, 9 pings · faster shields and node, 6 pings |

The real-time boards start on **Tap to start**; closing the panel or leaving the tab pauses one.

### Rogue servers

About 1 in 6 servers you trace is **rogue** (never your first two, never more than five tame ones in a row); the first
after those is always a **Nest** of the family that traced it. A rogue server is a hexagon on the map, never beside a
floor's entry or on its main road. It has 8–11 fight rooms (4–8 on one traced before they grew) at the server's grade;
its deepest rooms are at the server's level (it keeps up with you inside its floor's band), the three fight rooms nearest
the entry (and any as near) level 1, and the rooms between step up evenly. It has 2–4 **quiet rooms**: an **Empty** (nothing) or a **Stash** (4 + level/2 credits into your bank
as you walk in, 1 code one time in five). No vault, nothing to take over, no puzzle rooms, no invasions.

| Kind | Rule |
|---|---|
| Nest | One family only, and strains twice as often |
| Pit | Mixed families, 2 levels above the server, a second roll for drops. A third of its rooms hold an **elite** (Co-op); one that beats you, or that you run from, moves on and the room fills again in 30 minutes |
| Gauntlet | Mixed families; clear every fight room in one visit for a bonus cache (60 + 12×level credits and 4 + level/5 code's worth as credits, XP) |

On floor 2 a Pit's last room (its deepest fight room) is SHAKEDOWN's throne, on floor 3 a Gauntlet's is RECURSION's, and
on floor 4 a Pit's is BYZANTINE's:
the boss holds it at its level or the room's, whichever is higher, back an hour after it falls (a Gauntlet's full clear
counts it).

Each fight room fills again 3–5 minutes after it falls, a Stash 30 minutes after you take it. Clearing every fight
room in one visit is a **full clear**.

**The Exfil.** Each visit rolls once as you connect: 25% (`CONFIG.exfil`) for an **Exfil**, a process smuggling an archive
off the server (**EXFIL-####**). After one turns up, none does on any rogue server you visit for 45 minutes.
- It starts in the room farthest from you that no live virus holds: a gold archive on its chip, an amber dashed arrow
  to where it runs next, *Exfil running* on the strip. After each of your moves it steps to the neighbour farthest
  from you, never into your room or through a live virus's room. With nowhere farther to go it's **cornered**.
- **Catch it** by walking into its room: a short fight with an Uplink and an Archive, light hits. Its row counts the
  upload (its objective), **Upload 0/6**: still up at the end of cycle 6 and the archive is gone. Break it in time: **Archive
  recovered**: 10 Stashes' worth of credits as Exploits (one at level 20, at least one), one item at the server's level (the best of two trash rolls, a white if
  both miss), 5% one of the server's uniques, and a process kill's XP. Jack out and it's gone.

### Threads

Quests you stumble on in server rooms (`threads.mjs`; the content in `dist/content/threads.mjs`, the plan in
docs/threads.md). Never given, never timed, nothing missable.

- **Found.** A thread starts in a room of its own (*Ops room*, *Stalled job*, *Index*): someone waiting or something
  left. Its amber **!** shows once you've been in that room, and its server wears a small amber ! on the map. **Talk**
  (`talk`; **Read**, **Take** for a thing) starts it.
- **Where.** Each server's start is pinned the first time you connect, from its seed: at most one a server, never on
  SPRAWL-00, the farm, a lair, a rogue, a member's or a temporary server. An authored chain lands on the first servers
  of its floor you connect to once you're at its level; any other server holds a one-off 35% of the time. A distress
  call on the scanner pins a one-off on a server with none, already found.
- **A thread's rooms** hang off the deep end of a branch, on this server, one a link or two off, or a floor up (always
  one you've located). They come cleared and never count toward Rooms n/N. The step you're on marks its room with an
  amber **?** and its server on the map.
- **Steps.** **Talk** (sometimes a choice of two: `talk 1`, `talk 2`). **Goto**: stand in a room with nothing live.
  **Escort**: a file walks the graph toward its destination, a room for every 2 of your moves, never into a live room;
  every move you're not with it, each live room beside it bites it (10%, an elite 15%, the hunter 25%). At 0 it's
  corrupted and a clean copy waits where that leg began. Across servers it travels between legs on the floor map.
- **Temporary servers.** A named server (*MIRROR-17*) appears beside the thread's server, linked by a dashed line; no
  invasions, no memory. Each visit it grows a room (up to six). Its **build log** says where its kill switch is; its
  **process log** is a sweep (*Which pid built this server?*, `sweep <pid>`; a wrong answer costs nothing). Its Core is
  the **kill switch**, sealed until you know it. Beat it and the server goes **dark** for good.
- **Set aside** (`thread abandon <id>`) puts a thread down as it stood; **Pick it up** carries on.
- **Rewards.** Each step after the first pays deed XP at the thread's level (`deedXpFor`: an authored chain's steps
  2.5 each, its last 4; a one-off's 1.5 and 2.5). At the end, the **reward card**: three items, pick one (**Later**
  keeps it in Mail). One leans to your class and your subclass's stat. A chain's are blues, a yellow one time in ten; a
  one-off's blue half the time, else white. On The Sink or Bedrock one time in ten an item is one of the floor's own
  uniques. Faction rep where a faction is in it, and a line of lore.
- **The quest window** reads a thread as an intercepted *Transmission*: the sender and their mark, the title, its lines
  (the opening resolving out of noise, once) beside the speaker's portrait (a backlit ASCII silhouette, or a page for a
  file or log, scanning in once), its steps as a job (✓ done, ▸ current, the rest encrypted). The reward
  card is a signed receipt. Mail's **Threads** list holds each thread, tracked, set aside or done. `threads`,
  `thread <id>`, `thread track|abandon|resume <id>`, `thread take <n>`.

| Chain | Floor (level) | For | Steps |
|---|---|---|---|
| Restore Point | 1 (3) | M. Wren's photos | Talk to a stalled restore job; reach her archive; walk it to the restore point a link or two off; talk to it |
| The Night Operator | 2 (7) | Forty people's payroll | Talk to an idle session; fight to the payroll file on another server; carry it to her terminal two servers over; hand it over (Kestrel +12) or sell it to GLASSJAW (GLASSJAW +10, Kestrel −8, 150 + 25L credits) |
| Mirror | 3 (13) | Your ground, copied and sold | Read an index (MIRROR-nn appears, copied from your server); read its logs; talk to its builder Quill a floor up (he unseals the kill switch); beat its Core |
| Nine Days Deaf | the clue's server (any) | LANTERN's relay | Read a LANTERN repeater replaying a numbers broadcast; fight to its relay a link or two off and restart it; talk to LANTERN there. The Listening Post shows on the map |
| One-offs | any | Each its own | An escort, a talk, or a temporary server (a beacon names it) |

## Floors and tracing

### Floors

The network is a stack of eight **floors** going down (`floors.mjs`, docs/servers.md 5), each its own diagram drawn
from your network's seed, with its own level band, shape and size.

| Floor | Name | Levels | Shape | Servers | On it |
|---:|---|---|---|---:|---|
| 1 | The Sprawl | 1–8 | A star around SPRAWL-00 | 10 | SPRAWL-00 (the entry), Halcyon's and Kestrel's hubs, KESSLER-FARM-00 (from 7) |
| 2 | Backhaul | 7–14 | A trunk with spurs | 12 | LANTERN's and GLASSJAW's hubs, a lair, a holder |
| 3 | The Stacks | 13–20 | A lattice with holes | 14 | NULL CHOIR's hub, a lair, a holder |
| 4 | Coldline | 19–26 | A ring around a dead centre | 14 | a lair, a holder, two exits |
| 5 | Deep Core | 25–32 | Two halves joined by one bridge | 16 | a lair, a holder, two exits |
| 6 | Kernel Space | 31–38 | A deep tree | 16 | a lair, a holder, two exits |
| 7 | The Sink | 37–44 | A funnel | 18 | a lair, a holder, two exits |
| 8 | Bedrock | 43–50 | Scattered islands | 18 | a lair, a holder, no exit |

- **A server's level** is its place on its floor, fixed when the floor is drawn: the entry's side at the band's bottom,
  the exits' side at its top. Its kind leans by floor (Mailhubs and name servers near the top, Archives and Labs
  deeper), its family your network's way (its holder's, if the holder wrote it). Rogue servers (1 in 6) and faction servers (1 in 8) are rolled as you find
  them. Rogue servers, the farm and lairs keep up with you inside their floor's band.
- **Floor holders.** Floors 2–8 each have a holder: TOLLGATE, SWARMLINE, PALEMASK, NULL CHOIR, GLASSJAW or LANTERN,
  rolled from your network's seed, weighted to its lean, never the floor above's. It writes three in four of the
  floor's servers: their families are its own, and their rooms its families and attack sets. A faction's server stays
  its faction's. The floor panel wears its colour; its tooltip names it.
- **Your floor** is the deepest one whose band holds your level; the level-up names a floor when you reach its band.
- **Exits.** One a floor (two from floor 4; Bedrock none), a **▼** on the far side. It shows once you locate a server
  it hangs off, with the floor below's band in WoW colours; **Go down** on its card (`descend`) opens the floor below.
  No fight, no key: the band is the warning. The landing server beside the next entry is located as you arrive.
- **Back up** is always open: every floor's entry is a **▲**, and travel is free: from home you connect to any server
  you've found on any floor you've reached. Each floor you've reached is a **waypoint** (its landing server): **Start
  here** on its ▲ card.
- **The map** shows one floor at a time, home drawn just above its entry with a line to it, clear of every server slot on the floor. A server is its kind's glyph
  (its rule on hover), a bar under it filling as you clear it, a ring round one you haven't been into; its name with
  its level and its specials' glyphs beside it, shown on hover (**Aa** shows them always). **The floor panel** runs down
  the map's right side like a lift's buttons (`floors`, `floor <n>`, `floor up|down`). Changing floors is a ride: the
  map leaves the way you go, the lit row rides the shaft to the floor you picked, and the Plumb answers from it.
- **A server traced** prints its route beside its ? (the hop before it, its name, its kind, level and the ?s past it),
  then folds into the map: the name and level into its label, the kind into its glyph, each new ? out down its link.
  The first one traced while you're away from the map waits for it: a count on the Map tab, the readout when you open
  it. A server on a floor reached for the first time plays no readout: the floor lays its name low on its ground as it
  answers the lift's line.
- **A hub's first visit** settles its name low on the page in its colour, with its floor and level under it; the hub's
  menu opens once it has played (a click or a key ends it at once).
- **Layers.** Content that names a layer reads floors 1, 2, 3–4, 5–6 and 7–8 as layers 1 to 5. Each layer down adds
  25% to blue and yellow drop odds and 40% to cache credits.

### The hidden network

Every server links to its neighbours on its floor. A linked server you haven't located shows as **?** ("family ?"
until a relay pings it or it sends an invader at you).

| Trace from | Adds |
|---|---|
| A stray killed in SPRAWL-00 | +10% to one ? (the most traced first; your first, the level-1 one), falling with the level gap like XP |
| A first clear of a fight room on a server linked to it | +20% to one ? (the most traced first) |
| A vault's trace record (`signal.trc`), banked | +50% on one ? (a flagged one first) |
| Mapping the server it hangs off, or a rogue server's full clear | the rest of the way, for one ? (the most traced, then the lowest level) |
| An invader from a ? beaten by you | +40% |
| An invader from a found server, beaten | +10% to one ? linked to it |
| A trace injector (store, Kestrel, LANTERN) | +30% |
| A relay's family kill / its route file banked | +12% / +50% |

At 100% the server is **located**: an ordinary server at its slot, with its own ? neighbours; contracts aimed at it
follow it there. Its card shows the way you're tracing it now on top, with a pip for each step still needed, then the
other ways, shaded with a lock in the icon's place until you have them. Your first server is always SPRAWL-00's
neighbour nearest level 1 (`CONFIG.zone.firstLevel`); reaching level 4 with nothing traced traces it for you, and at 5 wick pages you with one you
haven't cracked.

**Relays** (Halcyon sells them; the storyline gives you one) go on a server you've taken over (`relay <server>`, or its
card). While you have none, one Halcyon takeover or recovery job at a time pays a relay too. A relay pings the ?
servers linked to its server (their family shows: on the map it prints beside each ? and folds under it as its label)
and flags the one carrying a contract's signal. Each kill of a
pinged server's family traces it 12% (at home or in SPRAWL-00), and the relay leaves a route file for each on its own
server (`ping-….trc`), worth 50% banked. Each relay also cuts hub transfer times 10% (up to 40%).

### Networks (network.mjs)

Every network has a **signature** rolled from its seed (a new game rolls one; a simulated member's comes from their
handle). docs/networks.md is the designer's review sheet.

| Part | What it does |
|---|---|
| Name | *Rust Lattice*, *Saltwire Loop*: on the Network card, the consortium map and tooltips |
| Lean | The three families weighted 3, 1.5 and 0.5: mixed rogue rooms, the ? servers your servers reveal, and the families of couriers, bounties and outbreaks lean that way |
| Native strain | One strain, five times as likely as its family's others there |
| Native boss | One of nine, in the lair of the floor whose pool holds it (Lairs and native bosses) |
| Native uniques | 3 to 5 of 27, at least one in each band (5–15, 16–28, 29–40) |
| Event bias | Two of the director's cards come up 2.5 times as often |
| Code bias | 30% of other code dropped there comes as its rich code; its rich material (components or Exploits) drops 1.5 times as often |

**Whose network:** your servers, rogue servers, home fights, events and lair are yours; a member's are theirs;
SPRAWL-00, the farm, the trunk server and the hubs are nobody's. Drops, code and strains read the network the fight
is on.

**Native uniques** come from their network's lair boss. Off it they're world drops: a kill on a network rolls for its
natives open at the kill's level at 0.0005% (an elite or boss three times), +0.00001% a kill without one; anywhere else
each native you know of drops at 0.00002% a kill. A native shows ??? until it drops or you hear it named (a darknet
listing, its lair boss falling). They follow the unique rules and are sidegrades. Other ways to someone else's native:
a Listening Post tuned to it (`listen <unique>`: on its network twice as often on that server; elsewhere ×(1 + 2 per
post)), a **darknet listing** (Events), or merging with its owner and fighting there.

| Native | Lv | Slot | What it does |
|---|---:|---|---|
| Null Byte | 5 | Exploit | +35% damage on an Open part |
| Canary Token | 6 | Shell | Tells are announced a cycle further ahead |
| Ping of Death | 7 | Script | When you call off a tell, the part you read takes 10 |
| Lockpick | 8 | Script | Your hits count double against a Mutex lock or a Lockbox ward |
| Reflector | 9 | Shell | A hit the Mimic copies (and the helpers it catches) lands on the Mimic instead of you, at 50% |
| Fork Reaper | 10 | Exploit | +60% damage on a fragment |
| Watchlist | 11 | Proxy | When a tell lands on you, restore 6% of your health |
| IRQ Line | 12 | Script | SIGINT cools down 2 cycles faster |
| Read Receipt | 13 | Shell | Parts you read stay Open a cycle longer |
| Split Brain | 14 | Exploit | A twin you break can't reboot |
| Rootless | 15 | Implant | +25% damage with a skill whose moment is on the board |
| Write Blocker | 16 | Proxy | A seal that goes through leaves your ◆ and shield, and you stay clean |
| Policy Engine | 18 | Script | Your blue and yellow rules count 35% more (−3% Crit) |
| Quiet Wire | 20 | Proxy | A Tripwire you break stays quiet |
| Static Discharge | 21 | Exploit | +35% crit chance on a part gone loud |
| Hush Money | 22 | Implant | A cast that compiles lasts 2 cycles less |
| Brood Tap | 23 | Script | When you break a fragment, heal 5 |
| Keyjam | 24 | Exploit | +40% damage on a part behind a lock or a ward |
| Metronome | 26 | Shell | +30% crit chance when you fire in a Sync Window |
| Hold Music | 28 | Proxy | Evasion counts double while a part winds up a tell |
| Kill Chain | 30 | Implant | When you break a part, the next part to attack is Open for a cycle |
| Preempt | 32 | Script | +40% crit chance on a part winding up a tell |
| Brute Force | 33 | Exploit | +25% damage on a part wearing ◆ |
| Takedown Notice | 34 | Implant | When you break a fragment, every cooldown drops by 1 |
| Sandman | 36 | Shell | A tell that lands leaves nothing behind (−10 Regen) |
| Rubber Hose | 38 | Exploit | +8 damage for every tell you read this fight, up to +40 (−3% Crit) |
| Mirror Maze | 40 | Proxy | On the Decoy's beat your commands go where you aim them, at 50%, and nothing bounces back |

**The Network card** (Server and Consortium pages) shows only what you've learned by playing there: its name always,
then its families as you fight, its native strain once you've beaten it there twice, its boss once its lair turns up,
a favoured card once it has come up twice, its rich code once it leans your way; ??? until then. No odds are shown.
`network`, `network <member>`.

## Classes

### Levels

- **Hacker level** (per class, 1–50): a long, WoW-style climb. Each class starts at level 1 and levels on its own.
  **Enemies grow 6% a level, compounding** (`CONFIG.powerPerLevel`, `power`): a virus 10 levels under you has about
  half its match's numbers. **Depth is smooth**: mobs also take +15% a floor's worth of levels, compounding, spread level by level (`CONFIG.floorStep`,
  `mobPower`: none to level 6, then about 2.4% a level; a breach's fights skip it), the same on any floor. Nothing jumps
  at a floor's edge: the last floor's best gear carries you into the next.
  **Gear carries your power** (WoW's model): your own numbers (skill damage, burns, base
  Integrity, shields, talents' Integrity) grow 6% a level to level 6, then stop (`CONFIG.ownFrom`, `ownPerLevel`, `own`;
  key 1 hits 25 at level 1, 33 from 6 on), and your gear's Damage, Crit Damage, Payload, Integrity, Regen and Leech carry
  the rest (Items): in its level's blues, three quarters of your Integrity at 20 and seven eighths at 30. Damage and
  Payload work like spell power: each hit gets them in proportion to its size (below). Heals you cast keep half of the
  4% level line and the lift (`healLevel`); Restore adds to them. Every flat number tuned on the 4% **level line**
  (`CONFIG.levelLine`; an item's stats, a unique's +6 damage, a run's Integrity costs) is that number × the **lift** at its
  level (`lift` = power ÷ line): still a flat number.
- **Your server's level is your highest class level.** It opens daemon slots (+1 at 15, 30 and 45).
- **Enemies have a level (1–60).** A server keeps the level it was found at, so old servers get easier. Enemy levels
  are coloured WoW-style: red (5+ above you), orange (3–4), yellow (about even), green (below), grey (10+ below, no XP). A room's
  map tile and card add **▲n** when its live virus is n levels above you, orange (red from 5 above).

| Level | Unlocks |
|---|---|
| 1 | Key 1 and your first core skill |
| 3, 5, 7 | Your second, third and fourth core skills |
| 5 | Your kit talent; routines (Routines) |
| 10 | Your subclass (and its edge and first skill), SIGINT, the first talent tier (Talents) |
| 16–40 | A talent tier at 16, 22, 28, 34 and 40 |
| 12–38 | Your subclass's line, a skill at 12, 14, 16, 18, 20, 22, 26, 30, 34 and 38 |
| 15, 30 | An Implant slot each |
| 22, 30 | An eighth and ninth skill key |
| 45, 50 | A capstone point each |

### XP

- **A kill** is worth 20 + 10 × the enemy's level: a home kill 1×, a guard 0.8×, a room kill 1.25×. An enemy above you
  pays up to 25% more; each level below you takes 10% off (ten below pays nothing).
- **The climb is long** (`CLIMB`): level L to L+1 takes 22 kills of your level at 1, rising in a straight line to 324
  at 14 (each level a little longer than the last), then 523 at 20, 818 at 30, 1,000 at 40, 1,137 at 49. The real-play
  table (`PACE_TARGET`, a contract worker at about 150 kills an hour) is 3 minutes for level 1 and 45 for level 14,
  0.5 hours to level 5, 2.4 to 10, about 5 to 14, 10 to 20, 23 to 30, 43 to 40 and 67 to 50; a farmer takes about half again.
- **Contracts** pay a fixed amount set when they're posted (Mail and contracts).
- **Deeds** pay shares of a kill grown with the climb (`deedScale`: `DEED.share` of how much longer your level is than a
  kill-only climb; about 4 to 8 kills on the long climb): a vault 1.5, your first run on a server 0.7, a takeover 1.5,
  each Root level ¾, a Mapped server 5 plus half its fight rooms' kills, the first trade at each hub ½. A puzzle board
  won, a decode and a log sweep pay a kill each, not scaled.
- **Fresh** (varied play pays). XP comes in kinds: **Fights**, **Break-ins** (a vault, a first run, a takeover,
  Mapped), **Intel** (decodes, boards, sweeps), **Building** (Root levels, a held server's respawned rooms) and
  **Trading**. The first XP of a kind other than fighting that you haven't earned in 20 minutes of play pays half again,
  at most a kill times the deed scale (*FRESH*). Gains under half a kill never count. Contracts count as the activity
  behind them. The Level chip's hover card shows this level's XP by kind and an amber +50% on each kind whose Fresh is
  ready.
- **The ledger:** a card's XP row is the total; under it, what it's made of: the kill (or the deed), then each bonus
  by name (Read, an objective, Orphan, Fast kill, Hot strain, Rested, a set's, Fresh, Clear table, a decode), a loot
  roll it added in amber, and a crew's split. A won fight's card also gets a row per part researched, its bar filling
  toward its next tier.
- **A crew splits a kill's XP** (`PARTY_XP`): each gets the kill over the party's size, plus a tenth for each extra
  member (55% each for a pair). The hire card shows it as a third Pay chip.
- **Rested** (WoW's rule) comes only from time logged off: 5% of a level every 8 hours, up to 1.5 levels
  (`RESTED`). Kills spend it: each pays double while it lasts (a *Rested* row). The Level chip's XP hairline shows it
  as a dim teal band past the fill with a tick where it ends (capped at the level's end). The first kill it pays lights
  its ledger line teal and wick names it. Back after half an hour or more, a **Back** card at load says what the time
  away paid: Rested, the retainer (its hours as cells, lit to the 8 it builds, *max* past them), each transfer that
  landed, and a red last row for an invader at HOME with what it has chipped so far; Continue clears it. One Comms line keeps the sum (`invasion.mjs rest`).
- **Hot strain:** every 4 hours (fixed real-time windows) one strain open at your level, and one you've met (fought or killed), runs hot: +50% XP from it, on
  the pager with the time left in its window, and as an amber timer row over the map's threat rail and over a server's
  Contracts (a phone: a chip).

### The level-up

It lists what the level brings: skills (*new ability*; the key each went on is in its tooltip), your subclass, SIGINT, a talent or capstone point,
a protocol slot, new protocol bases, a floor's band, your **Program** at level 5 (a button to the tab) and its Wait action at 8, and a daemon slot when your server rises; then the damage line (*Damage +6%*, to
level 6), your max Integrity (when it grows, or when nothing else comes) and the next level that brings something. The Subclass row names both subclasses; SIGINT's says *interrupt*, its tooltip's kind line its cooldown and key. Several levels at once are one level-up. It is a **firmware update**: a compact
panel under the top bar, an amber *Firmware update · <class>.rom* strip, the level in big teal dot-font digits beside
*v9 → v10*, then `[ OK ]` per unlock as the flash finishes. It powers on to its sound, the lift: the strip flickers on
with the breaker, the bar climbs with the hum while the old level waits dim, and the new level snaps in bright. Under a line, **Next**:
that level in the same big digits, grey, beside a row for each thing it brings, saying what it is (*new ability*,
*kit talent*, *+4*). Then **Continue**, filled amber (with a subclass to pick, **Pick subclass** beside it, to the Loadout). It closes by itself 12 seconds after the flash, never comes up during a fight or over a card that waits,
and waits for the next calm moment. `developer levelup preview` plays your next one (`preview <level>`, `preview all`),
changing nothing.

### Classes and loadout

You choose your first class after you log in, from four squares (emblem, name, roles). Picking one (a click, 1–4 or
the arrows) opens a drawer from it: its passive and sync, its first two skills, its two subclasses, each rule in a
tooltip; the others narrow to strips, and Esc or a second click closes it. Start is the command `> start --as <class>`
(Enter or a double-click). Change class on the Loadout page (`archetype <id>`). **Trying classes is
free:** until any class reaches level 5, switching to a class you haven't played takes your level with it (the one
you leave goes back to 1); its Loadout tab shows the level Use brings, the rule in the tooltip.

| Class | Role | Passive | Core skills (levels 1, 3, 5, 7) |
|---|---|---|---|
| Breaker | DPS, Burst | **Momentum**: each part you break gives +10% damage for 2 cycles, up to 3 stacks | Overload, Flood, Exploit, Crack |
| Bastion | Tank, Healer | **Hardened**: the first damaging hit on you each fight deals 25% less | Rate Limit, Firewall, Purge, Retaliate |
| Infiltrator | DPS, Damage over time | **Ghost**: your first command of every fight is a Surprise (The Sync Window), and `slip` gets you past the hunter or out of a held room twice a visit | Inject, Backdoor, Keepalive, Tag |
| Operator | Support, Summoner | **Extra thread**: +1 daemon slot | Deploy, Hook, Spawn, Botnet |

**The bar** has 11 keys, 1 to 0 and −, every one open from level 1, like WoW's: any ability goes on any key and stays
there (`combat.mjs` `placeBar`; per subclass). A bar you never changed has Spike on 1, your skills from 2 and SIGINT on
−. A desktop's fight bar shows all 11: an empty key dashed (a click opens the Toolkit), the next skill you'll unlock and
SIGINT faint on the keys they will take. A phone shows only the keys you have.
- **Spike:** the free hit, 25 damage, no cooldown; it repeats when you give no order. Each class names it: Bash
  (Breaker), Ban (Bastion), Poke (Infiltrator), Ping (Operator); `spike` works for all. **SIGINT** from level 10. Both
  move between keys but never leave the bar.
- **Skills:** at most seven on the bar from level 1, an eighth at 22, a ninth at 30. A skill you unlock goes on the
  first free key from 2 by itself (a bar that follows a shipped preset fills from it). `equip <ability> [key]`,
  `unequip <skill>`, anywhere out of a fight. On a key: one on the bar swaps with what's there; a skill off it sends
  the skill there to the shelf (a Spike or SIGINT there moves to a free key). Every key a swap brings in starts your
  next fight cooling. The **Toolkit** (key T, or its button on Skills and talents or the fight tray) does the same by
  hand: drag an ability onto a key, drag a skill off the bar to clear it, or tap an ability and then a key; its bar
  says how many skills are loaded of the most (*5/7*). In a fight it only shows: nothing moves, and the fight runs on
  under it.
- **Presets** (docs/kits.md): from level 10 a subclass has fifteen skills to choose from (its class's four core skills
  and its eleven-skill line) and two shipped presets, `rotation` and a second with a playstyle of its own. `loadout
  use|save|list|show|delete <name>` (up to six saved a subclass).
- **The tray:** each key is its icon and name; what it does is its tooltip (name, *Hit · 6 cycle cooldown*,
  the rule), its keycap in the corner on a desktop. A charge bar runs along the bottom (full amber when ready); while it
  recharges a hatched shade covers what's left of the wait (the cycles in its tooltip), and when it's ready it glows.
  Pressing a key that recharges tags it (*ready in 2*, ×N if pressed again) and logs nothing. The
  icon turns steel when the target's armor would take the hit whole. The next unlock shows as a ghost key.
- **A key's border** says what holds now, and its tooltip says it in words: amber when its moment is on the board
  (*drain charge*, *stops a cast*, *Exposed ×2*: situations.mjs), gold while lit, red when offline or wiped, teal when
  queued. A few skills only work in the cycle or two after their event (Shatter after you strip a part's last ◆,
  Retaliate after you're hit, Opening after an attack misses you or is delayed).

**The core skills** (numbers at level 1; ×1.34 from level 6 on, your own line):

| Skill | What it does | Cooldown |
|---|---|---:|
| `overload <part>` | Deals 40 damage. A critical strike resets the cooldown. With Buffer: spends it all for 15, plus 22 a point. | 3 (none with Buffer) |
| `flood <part>` | Deals 38 damage, doubled against a target with no armor. With Buffer: costs 3. | 6 (none with Buffer) |
| `exploit <part>` | Deals 15 damage and Exposes the target for 2 cycles. | 2 |
| `crack <part>` | Breaks 3 ◆ on the target. | 2 |
| `rate-limit <part>` | Deals 45 damage and Throttles the target (its next attack deals half); 15 more if its attack is due this cycle. Breaks 2 ◆ on an armored part. | 3 |
| `firewall` | Shields you from the next 16 damage; soaking a whole hit lights Retaliate. In a crew, draws every attack for 3 cycles. | 4 |
| `purge <part>` | Burns 6 a cycle for 4 cycles, each tick healing you 2. Clears your encryption and Corrupted. | 4 |
| `retaliate <part>` | Deals twice the last attack that reached you or your shield, up to 60. The cycle after you're hit. With Backpressure: spends it all for 20, plus 20 a point and the last hit. | lit (none with Backpressure) |
| `inject <part>` | Burns 20 a cycle for 4 cycles. Reapplying refreshes it (one Inject a part). | 3 |
| `backdoor <part>` | Deals 24 through armor, 12 more if the target is burning. With Payload: spends it all for 12, plus 20 a point. | 4 (none with Payload) |
| `keepalive <part>` | Every burn on the target ticks once now and lasts 2 cycles longer. | 3 |
| `tag <part>` | Deals 10 and Tags the target for 4 cycles. | 3 |
| `deploy <part>` | A helper deals 12 a cycle for 4 cycles; it moves on if the part breaks. | 4 |
| `hook <part>` | Deals 10 and Hooks the target for 4 cycles. | 3 |
| `spawn <part>` | A small helper deals 7 a cycle for 3 cycles. | 1 |
| `botnet <part>` | Three small helpers deal 4 a cycle each for 3 cycles. With Swarm: Converge instead. | 5 (none with Swarm) |

**Class meters** (data.mjs `METERS`; combat.mjs `meterGain`; off: playtested and set aside, December 2026; `?buffer` turns them on for a session, never in the demo):
5 points, empty at each fight's start, five amber pips under your bar in the class's shape. A crewmate's is its own. A
spender has no cooldown while its meter is on, and the planners hold a spend-all spender until 4 points or a finishing hit.
- **Buffer** (Breaker, cracked plates): +1 for Bash, Exploit, a part's last ◆ broken (yours, a burn's or a helper's) and a crit. Overload spends it all for 15 + 22 a point; Flood costs 3.
- **Backpressure** (Bastion, shields): +1 when an attack hits you or your shield, and +1 when Rate Limit hits a part whose attack is due this cycle. Retaliate spends it all for 20 + 20 a point, plus the last hit that reached you; it needs no hit first.
- **Payload** (Infiltrator, hex cells): +1 a cycle your burns deal damage, +2 when two or more do. Backdoor spends it all for 12 + 20 a point, through armor, +12 on a burning part.
- **Swarm** (Operator, dots): +1 a cycle your helpers land a hit, +2 with three or more out. **Converge** takes Botnet's key (`converge` or `botnet`): spends it all, and every helper moves to the target and strikes it at once, 5 more each a point. It needs a helper out. Extra Nodes and Node Pool do nothing to it, nor Hair Trigger to Overload.
- **Read fills**: a tell you read (answered by your own command once it was said) fills 2, every class (tells.mjs `read`).
- **Full release**: a spend-all spender fired on a full meter adds its class's extra as it fires (combat.mjs `fullRelease`): Breaker, every ◆ on the target breaks first; Bastion, its next attack waits 2 cycles; Infiltrator, its burns copy to every other part; Operator, your helpers last 2 cycles longer. The tooltip's answer names it when the meter is full.
- **Talents** (data.mjs `METER_TALENTS`): eight that cleared a spender's cooldown or lit Retaliate work with the meter instead. Hair Trigger: Overload leaves 1 Buffer behind (still 15% less damage). Context Switch: a cut fills 1 Buffer. Flow Control: Blowback leaves 2 Backpressure. Retransmit: a crit fills 1 Backpressure. Chain Letter: a burning part breaking fills 2 Payload. Kill Chain: a break lights Opening and fills 1 Payload. Node Pool: Converge's helpers +3 each. Rebroadcast: a hijacked hit's break fills 2 Swarm.
- **Subclasses** (data.mjs `SUB_METERS`): each adds a fill and a second spender (all of it, no cooldown); the fill is told on the spender's key.
  Demolitionist: every ◆ you break, up to 2 a cycle (in place of the last ◆); Logic Bomb goes off for 20 + 14 a point, 8 + 6 on every other part.
  Overclocker: each Overvolt strike that deals damage; Segfault 10 + 18 a point, triple under 30% of max and 5% more a point.
  Warden: Suspend on an attack due this cycle 1, a Throttled attack landing 1, Harden blocking one 2; Blowback + 12 a point.
  Sysop: a heal past your max, once a cycle; Reclaim 15 + 15 a point, healing half.
  Payload: Wormable spreading, Propagate copying; Detonate +15% a point on its +50%.
  Phantom: an attack missing you 2, your crit 1; Backstab 14 + 18 a point.
  Herder: 1 more a cycle with five or more helpers out; Kill Switch +4 each a point.
  Hijacker: each helper you spend (Jam, Barrier, Hijack, Blackhole); Replay + 12 a point.

### Subclasses

Picked at level 10 (`subclass <id>`; the first pick anywhere out of a fight, switching free at home). Until you pick, a
class past 10 plays its **core alone**: its four core skills and kit talent, no edge, presets or tree. Loadout → Skills
and talents shows both subclasses beside the class (docs/class-page.md): dimmed and marked Level 10 before it, then
each with **Choose**; once picked, yours is wide and the other a strip with **Switch**. The tree is spent there (a
click adds a rank or picks; a right-click takes a rank back). The first time you're home with no pick, the game takes
you there once. Each subclass has its own eleven-skill line, edge, presets, talent tree and capstones;
docs/subclasses/ has every skill.

| Class | Subclass | Edge (from level 10) |
|---|---|---|
| Breaker | Demolitionist | **Overkill**: when your hit breaks a part, the leftover damage spills onto the next part (up to 20) |
| Breaker | Overclocker | **Redline**: Momentum stacks to 5, but you take 10% more damage while you have any |
| Bastion | Warden | **Grudge**: the part that last hit you takes +20% from your hits |
| Bastion | Sysop | **Overprovision**: healing past full becomes a shield, up to 20 |
| Infiltrator | Payload | **Bloom**: when a part you're burning breaks, its burns jump to the next part |
| Infiltrator | Phantom | **Weak Spot**: your first damaging hit on each part crits (a hit through armor doesn't count) |
| Operator | Herder | **Last Gasp**: each helper strikes once more as it expires |
| Operator | Hijacker | **Man in the Middle**: Jammed parts take 20% more from everyone, and a part with your helper on it 20% more from you |

**The Overclocker in a crew**: its Turbo Boost (from level 18, cooldown 15) runs every crewmate hot for 3 cycles: they
deal 30% more damage and take 20% more, crew-boss mechanics included (**Turbo** on their bar), and their cooldowns drop by
1 cycle at once.

**The Sysop** is the healer, built for a crew (Multicast heals everyone; Checksum heals the lowest). Alone its hits and
burns deal 75% (`SUBS.sysop.alone`), though its heals still come from the full hit: it fights slowly and ends most fights
nearly full.

### Talents

- **The kit talent (level 5):** one of your class's first talents is part of its kit, two free ranks: Breaker
  Overclocked Core (+6% damage), Bastion Patch Notes (Patch heals +6), Infiltrator Recon (Opening +10 damage), Operator
  Thread Pool (Deploy helpers +2) (`LOADOUT.kit`).
- **The tree** (each subclass's own): six **tiers** of three, opening at levels 10, 16, 22, 28, 34 and 40 (`LOADOUT.tiers`).
  Pick one a tier; changing picks is free at home. `talent <1-6> <a|b|c>`, `talent reset`. The talents, word for word:
  docs/builds.md, *Talent tiers* (the class data files hold them). In each tier the first is plain, the second changes a
  skill, the third fires on a shared event.
- **Shared events** (`combat.mjs fireEvent`): crit, break, answer, struck, and **burn** (one of your burns ticks),
  **shielded** (you gain a shield, or your shield absorbs a hit), **Tagged** (you hit a Tagged part, whoever Tagged it)
  and **cut** (you cut a part's move). Gear can heal on any of the four new ones, shield on a burn tick or a cut, lower
  cooldowns on a cut, and add timed damage on a shield or a cut.
  An event doesn't fire again inside its own effects. *Works once per cycle* is once per fight cycle.
- **Readings:** Cook-Off counts a tick its part's armor took whole; Flashpoint's crit is your next command's hit;
  Third-Party Cookie and Web Beacon fire when you use Tag; Heat Sink's target is the part your last command hit;
  Spillover stops at 20 shield; Flow Control's Retaliate sends back as much as the Blowback that lit it; Final Run's helpers then expire, each with its Last Gasp; with Fail-Fast, Failover takes a part
  (`failover <part>`).
- **Capstones:** a row under the tree, two a subclass, picked with the capstone point at 45; the point at 50 gives the
  one you picked its second rank. `talent capstone <a|b>`.

| Subclass | Capstones (rank 1 · rank 2) |
|---|---|
| Demolitionist | Structural Failure (when you break a part, every other part loses 1 · 2 ◆) or Load-Bearing Wall (the last part standing deals 30% · 60% less to you) |
| Overclocker | Arc Flash (Thermal Throttle also deals 25% · 50% to the part attacking soonest) or Thermal Paste (each Momentum stack you spend heals 1% · 2% of your max) |
| Warden | Iron Curtain (the part that last hit you deals 15% · 30% less to you) or Eye for an Eye (each attack that hits you deals 40% · 80% back to its part) |
| Sysop | Root Cause (your heals also deal 15% · 30% of their size to the part that last hit you) or Warm Standby (start each fight shielded for 10% · 20% of your max) |
| Payload | Pandemic (burn ticks also deal 25% · 50% to every other part) or Siphon (burn ticks heal you 5% · 10% of what they deal) |
| Phantom | Ghost Step (when you break a part, the soonest attack comes 1 · 2 cycles later, unless already delayed) or Smoke and Mirrors (the first attack that hits you each fight deals 50% less · nothing) |
| Herder | Thundering Herd (helper hits also deal 15% · 30% to every other part) or Sandbox (when an attack hits you, your oldest helper takes 15% · 30% of it and ends) |
| Hijacker | Puppet Master (Takeover lasts 1 · 2 cycles longer) or Dead Air (Jammed parts deal 25% · 50% less to you) |

### Ability mastery (mastery.mjs)

**Switched off for now** (`MASTERY.on`, December 2026): every effect plays tier 1, and no tier, bar, picker, log
line or card row shows; `mastery` says it's off. Uses still count. The Mastery achievements and the Virtuoso title
are hidden and can't be earned (an earned title stays). The rules below are what it does when on.

An ability's effect evolves as you use it: three tiers, cosmetic only (never a number). Every command you fire in a
fight counts, per class and ability, once it fires (typed, from the tray, auto-repeat, your routine's); a daemon's or
crewmate's never does.

- **Thresholds** (`MASTERY.bands`, by how often it can fire): key 1 and 2-cycle skills 100 uses for tier 2 and 1,000
  for tier 3; 3–5 cycles 75 and 750; 6–8 cycles 40 and 400; 10 cycles and over, or once a fight, 20 and 200.
- **Tier 2** is richer (more particles, a spark burst); **tier 3** is its signature (a glint, and for key 1 and each
  class's iconic skills a flourish of its own: Ban's crack, Bash's quake, Poke's three needles, Ping's echo).
- The tray key's tooltip ends with *Mastery 2 · 340/1000*; the Skills page shows three pips a skill and **Effect 1 2 3**
  to pick the tier it plays at (default your highest). `mastery <skill> <1|2|3>`.
- **A tier arrives** quietly: a line in the log, and the won fight's card ends on its row (its icon, its bar filling,
  the tier in amber; New). The Toolkit's tiles show its tier and a bar to the next (the *Tier bar*).

### Routines

From class level 5, when the timer runs out and you typed nothing, your **program** moves for you
(`routines.mjs`; docs/routines.md). Below 5 the timer repeats your last hit. Each class keeps a program, each subclass
its own from 10; Loadout → **Program** edits it.

- **A routine a virus:** one for each virus you've met (a family, strain, guard or the Exfil). A strain with none of its
  own plays its lineage's (a line naming a lineage part names the strain's). A virus with none plays **my moves** (the
  rotation): your kit played well (combos, cooldowns, ◆ before the hit, the part that attacks soonest), reading no tell
  and no part's rule. Answering those is what lines are for.
- **A routine is sentences** (`routine-lang.mjs`), one a line, checked top to bottom each cycle: `[Otherwise,] <action>
  [on] [<target>]`, then `when` and conditions joined by `and` or `or` (and binds first), or `every cycle`. No `not`, no
  brackets. *Overload the Encryptor when it is on the board*; *SIGINT when a warning goes up and I'm under half*.
  - **Action:** a skill on your bar, **My moves** (under a warning condition it answers the warning, SIGINT included;
    under a replay it goes quiet on it), or from level 8 **Wait**.
  - **Target:** *the next to attack*, *the weakest part*, *the weakest unarmored part*, *any other part* (not the ones the
    conditions point at), *that part* (the one they point at), *the fuller twin*, or *the <Part>*. **it** in a condition
    is the target.
  - **Otherwise, …** plays when no line above did; with none, my moves play.
  - **The first line whose conditions hold and whose move can act plays it.** A line that can't act (its skill cooling,
    nothing to hit) passes to the next. (A handler used to aim the rotation at its part instead.)
- **Conditions** open with research, as the chips did. A part's: decoded (3) *is on the board*, *is broken*, *is under
  half*, *is under/over N%*, *has armor*, *has no armor left*, *has N+ armor*, *is exposed*; rule (15) *attacks this
  cycle*, *attacks within N cycles*, *shows a warning* and the levers (*is worth breaking first*, *would blast usefully*,
  *would break its partner*, *would seal while armored*); mastered (60) *is about to warn*, *has been read*. Yours: *I'm
  under half*, *I'm under/over N%*, *I have a shield / no shield*, *I have (N+) Momentum*, *I carry N+ encryption*. The
  fight's: *a warning goes up*, *N+ fragments are out*, *a replay lands now / within 2 cycles*, *the copy would cost a
  lot*, *the Decoy would bend my hit*, *the costliest cast can be cut*, *it's cycle N or later*, *it's before cycle N*,
  *one part is left*. *<Skill> is ready / cooling* (on your bar); *<effect> is unspent / spent* (a worn once-a-fight rule).
- **Locks:** a line whose phrase isn't open shows its lock and what opens it (*the Mutex's rule is read · research 15*)
  and never runs. An error stays on its line (a did-you-mean for a typo) and never runs.
- **RAM:** each routine has its own: class level (4 at level 1 to 10 at 50), Codex mastery of that virus (+1 for
  every 3 of its parts mastered, at most 6, +1 more with all of them), and gear's RAM stat (at most 3). A line costs
  its different conditions' RAM (1 plain, 2 a rule's, 3 a mastered fact, 1 more for a number you set: *under 30%*; at least 1); *every cycle* and *Otherwise* 1; a
  long-cooldown skill 1 more. Lines past the RAM never run; a line under one that always plays (*every cycle* or
  *Otherwise* with an action that never waits) is dead.
- **The Program page** (Loadout → Program): the routine's file is the editor. Its head: ON, the file (each virus met,
  its lines and RAM), the RAM cells (their sources in the tooltip), builds 1 2 3 with the sample fight's result, Test, and
  a drawer (the rails, the YOURS lamp, Bench and its ledger). Tab suggests the next words, the best
  one dim after the caret; clicking a word (an action, a target, a condition) offers what can take its place; Ctrl K
  finds any phrase by a word. Beside each line: its RAM and what it did in the **sample fight** (your routine alone
  against build 1, 2 or 3 of the virus at your level, 30 cycles at most, on a copy of your save, on the real engine).
  Under the editor, **Research**: each part in the build with three pips (decoded, rule, mastered), its tooltip what each
  tier lets you say of it, a click its Codex card. An empty routine shows a dim example line built from the virus's
  parts (Tab writes it); presets open from the file's menu. The first visit, wick walks the page through.
- **Writing it:** a phrase your research hasn't opened shows as still static, the part's name readable (its lock says
  what opens it); one a fight just opened decodes, left to right, the first time the list shows it. When you stop
  typing, the line you changed gets a teal read as it compiles and its RAM cells click in the head; hovering a line
  outlines its cells. The status bar reads like an editor's (*ransomware.rt · rev 7 · 5/6 RAM · saved*); the rev goes
  up with each saved change, and the build's result carries the rev it ran on. **▸ Dry run** (before Test) replays
  build 1's sample fight down your lines, a cycle each third of a second: the lines whose condition held light dim, the
  one that fires bright, the status bar naming the cycle and the move; any edit stops it.
- **Routines you find** (`routine-finds.mjs`): a runner's own routine for a virus, a file in a vault on the floor it
  names (one so far: moth's *cryptjack.rt*, the Ransomware, The Sink). Opening that floor's first vault reads it: a
  document card (*Found · routine*, its author, date and place, the file with each line's RAM, a line you can't run struck
  with what opens it, its RAM for you), **Continue** (Enter) or **Programs ›**. From then it sits under your routine on
  that virus's Program page: **‹** on a line takes it into yours, **Test it** plays hers in a practice fight, **×** folds it
  away (the file menu brings it back). No pack, no credits, no stats.
- **Presets** on each routine: *My moves*, one for each lever whose rule you've researched (*Hold on a dear copy*,
  *Quiet when bent*, *Tripwire last*, *Lockbox first*, *Trip when loud wins*, *Blast when it pays*, *Cash in*, *Twins
  together*, *Seal dear: strip it*), and a few built from the virus's parts (*Encryptor first*, *Answer the tells*,
  *SIGINT the dearer*, *Guard when low*). Each is a card of lines; picking one replaces the routine (`undo` brings yours
  back). A new routine starts empty.
- **Test** (`program <virus> test [1–3]`; not in a fight): a practice fight against a mob of the virus at your level,
  the build picked, on the real fight screen, your routine playing every cycle (type to take one yourself). It runs on
  a copy of your save: nothing it gives or takes is kept (XP, drops, research, Integrity, kills, achievements), and a
  loss ends it with no NO CARRIER. Esc or Stop leaves; its card offers Again and Back to the program, whose lines then
  say what they did in it. It reads as a sim: the panes' titles say *proc/sim*, *sim* and
  *var/log/sim*, their frames dashed, a SIM plate on the picture.
- **Benchmark** (`program <virus> bench`; not the Exfil, not in a fight): the routine alone against 50 builds of its
  virus at your level, on a copy of your save, no rails, played as it would be with you away (a part left to you waits,
  then lapses), and my moves alone the same way: the drawer's ledger, This against Rotation by wins, cycles and
  Integrity lost, the better cell teal. It runs in slices with a bar, and dims once you change the routine.
- **As written:** a line fires the skill it names, armor or not; a ◆ that takes the hit wastes it (Test shows it). *My
  moves* strips ◆ first on its own. A signature part's preset breaks its ◆ first with a line of its own.
- **What it can't do:** fire SIGINT or a once-a-fight skill unless a line names it (a long cooldown it fires when
  it's ready; a line that names one picks the moment); sync (syncing is yours); read a tell.
- **Exceptions:** only for a virus whose routine you've made yours (Confirm opens once one of its parts is at the rule
  tier; the drawer's YOURS lamp turns them off). A part you haven't decoded, a charge you haven't mastered, or a lever no line covers is yours to play: its
  row is edged amber, its tag *YOURS │ 1 hit ⟳* (the log says *YOURS · no line*), and a cue sounds once
  a fight. The program plays the rest. Hit it once and the program takes it back (*⟳ BACK* for that cycle).
  Unanswered for **2 cycles**, it **lapses**: still marked, the rotation plays it. A part to break last with nothing else
  standing is the rotation's. A Recycle Bin is a ruled part (it asks no order of kills). A part only the Sync Window hurts (the Logger) is always yours, routine or none, your hit included, and never lapses: the program can't sync. A boss, a lair boss, a Resident
  or a crew boss is wholly yours: the program holds, and the cue sounds again every 5 held cycles.
- **Attention fights:** with the program on, an elite, the hunter, a feud or a bounty waits at its start for your first
  move (any order starts it; a cue). From then the program plays any cycle you leave.
- **Away from the fight:** another page or a hidden tab doesn't pause a fight the program plays (a hidden tab runs it about
  once a second); a fight that's wholly yours pauses, as before.
- **On the board:** while it plays (it played the last cycle), the *You* row and the strip read *⟳ Program*; they read
  *You* again once you type. Its next move is a chip in *You*'s Now cell, the key's icon and the skill, its line number
  on the corner (⟳ for my moves); anything you type overrides it. Under *You*, the routine as pips: the line that fires
  lit, each other line with its reason (◌ not now, a clock and the cycles left, a lock, RAM, ◆ its part is yours); five
  pips, then a count. A phone puts ⟳, the move's icon and its line beside your bar. A program's fight pays what yours does.
- **Its press:** when the timer runs out and it plays, its key goes down by itself, softer than yours, with a dashed teal
  edge and the line that pressed it on the key's corner (⟳ for my moves).
- **PRG** (the casing's seventh lamp): off while the program is off, dim teal while it's on and you play, lit while it
  plays your fights, a flick each cycle it acts; amber and blinking fast while a part is yours to play.
- **The Door:** a walk you click that stops before danger holds the stop: the room ringed red, a bar across its door, a
  card at the door naming what holds it, with Walk in and Jack out. It stays until you act.
- **While you were away:** when the auto jack-out takes you out after fights your program played (since your last
  order), its card leads with them: fights won (the fight the jack-out took you from counts, its row marked *left*),
  Integrity lost with a bar from where it was, XP, what went into your pack, and a red row for the jack-out.
- **Rails:** **auto jack-out** (at 30% by default; off, or 10–50%; `program jackout 30`): crossing the line jacks you out
  with your pack, and in a fight so do the hits the board shows landing within the jack-out's 2 cycles, so it leaves in
  time. **Stop before danger** (on: a walk of more than one room stops next door to an elite, a boss, the Resident or a
  vault guard).
- **Cues** (on: `program cues off`): while your program plays (the last move was its), a tell landing on you, your
  Integrity crossing under 30% and a drop of yellow rarity or better each ring the *Chime*, one bell: struck twice for a
  tell, falling for Low, climbing for a drop. The elite ahead and a
  run's end have theirs already (the rails, the loss).
- `program on|off`; `program <virus> add <sentence>`, `set <n> <sentence>`, `move <n> <to>`, `remove <n>`, `clear`,
  `undo`, `preset <id>`, `confirm [off]`, `test [1–3]`, `bench`.

## Items

Everything you equip is software: code, tools and access, never hardware. Protocols you run live on the Loadout page's
**Protocols** tab (`protocols`): your rig drawn as a board, its slots around it, the **stash** beside it (each row its
glyph, name in its rarity colour, three biggest stats with ▲ ▼ against what its slot runs now), and your stat sheet.
A protocol you could load that beats what its slot runs (or fills an empty one) wears an amber **▲** before its name,
and so does the Loadout tab while one waits (`isUpgrade`, `upScore`): each stat's change over its base (Scavenge at a
quarter, Stealth, Sync and RAM at half), and a rule, a unique's effect or a Zero-day as a fifth of a good yellow at your
level. A swap that drops an effect for none needs a quarter more to show it.
Clicking a slot lists the stash items that fit, sorted **▲ Best**, **Lv** or **Rarity**. Hover a row or slot for its
**datasheet**: name, rarity, kind, level, stats one a line against the slot's (▲ gains, ▼ losses, and any effect you'd
give up), effect, set lines and flavour. Every protocol has its own ASCII **glyph** (its kind picks the shape, its main
stat the fill, its rarity the colour; uniques flicker now and then; `protocol-glyphs.mjs`).

### Slots

**Exploit** (weapon: Damage), **Proxy** (chest: Integrity + Block), **Shell** (helm: Integrity + Regen + Restore), **Script**
(ring: Damage + Integrity + Payload), and an **Implant** slot at level 15 and another at 30 (Implants drop from item level
15). `load <id>` puts an item in its slot (a full slot swaps), `unload <id|slot#>`; loadouts change at home only. Each
class loads its own. One of each unique and each Zero-day a loadout. **An item loads from 3 levels under its own**
(`CONFIG.gearReq`, `reqLevel`): below that its datasheet says *Requires Level N* in red and Load is off. One already
loaded stays on. The stash holds 40. The stash's header has **Scrap all whites** (every
white no class runs) and **Scrap all not ▲** (sparing uniques, Zero-days, what a class runs and anything above your
level), each an icon and a count with a two-click confirm (`deconstruct <id> <id>…`).

**The overflow** (`combat.mjs addItem`, `OVERFLOW_CAP`): no drop is ever scrapped on the way in. A drop that finds the
stash full (or others already waiting) waits in the **overflow**, oldest first: a tray of 10 over the stash; past 10 it
stays in your pack. Every source goes through it: kills, bosses, set pieces, the pack a jack out banks, vault files,
contracts and streaks, events, earned pieces, market transfers, the darknet, Residents, the archive. While it holds
anything, **Connect is off** for every server, SPRAWL-00 too (the run you're on, jacking out and home stay open). Each
freed stash slot (a scrap, a sale) pulls the oldest waiting drop in. **Make room** (`makeroom`, the tray's two-click button) scraps the
oldest whites no class runs, as many as wait. Its marks: the tray, an amber tray meter on the top bar, Connect held
with the count (lit again with the Ack when it empties), an OVERFLOW tag on a spoils row whose drop waits or will when
the pack banks, and an **Overflow n/10** row ending the Banked card. Buying and faction assembly still refuse on a
full stash.

### An item: a base, affixes and a rule

- **Bases** (31: seven for each main slot, three Implants) give the **primary stats**. A new base opens every few levels
  (Exploit: Proof of Concept 1, Weaponized Exploit 5, Exploit Chain 11, Zero-click 18, Wormable 26, Sandbox Escape 34,
  Hypervisor Escape 42; the Proxy, Shell and Script lines likewise, ending in Covert Channel, Firmware Shell and
  Metamorphic Engine at 42; Implant 15, Bootkit 34, Firmware Rootkit 42). **Base power follows item level on one smooth
  curve** (`ITEM_CURVE` in gear.mjs): a new base brings its name and its mix of primaries, never a step in power. Plain
  gear grows about 12% a level at level 1, 11% at 10, 9% at 30 and 8% at 50, outgrowing the enemies' hits so a
  same-level fight costs about the same share of your Integrity throughout. An item's numbers are worked out on the level
  line, then its flat stats (all but RAM and Lead), its flat rule and a unique's or set's flat effect are lifted at its
  item level (`liftItem`, `liftFx`). The ones that carry your power (Damage, Crit Damage, Integrity, Regen, Leech, and
  flat damage, heal and shield effects) are also × the **fill** at their item level (`gearFill`: `CONFIG.gearFill`, 1
  to level 6, then one smooth curve: 1.96 at 9.5, 3.14 at 21.5, 5.73 at 50). A fresh blue is a little better each
  level, never a step. Chances stay percentages.
- **Worn gear keeps up** (`wornLevel`, `CATCH_UP` in gear.mjs; combat.mjs `wornLevels`). A loaded item counts at a level
  half of the way from its own to yours (two thirds for a unique, a Zero-day or a set piece), its rolls kept
  (`statsAtLevel`, `ruleAtLevel`; a unique's `statsAt`). A story reward (wick's Old Toolkit, the LOWLIGHT Badge, the Black
  Ledger) is handed to everyone, so it stays at its own level (`given`). Its datasheet says *worn as Lv N*, and ▲ ▼ compare as worn.
  Blues ten levels old win about half of fights at your level (a unique's, about three in four); five levels old, most.
- **Power spikes are earned** (the designer's rule): base power never spikes; a new skill, a talent tier, a capstone, a
  slot, a unique, a set bonus or a tier set does, and the big jumps belong past the level cap. A spike that takes the
  friction away is a problem to fix in its kit.
- **Affixes** are small **secondary stats** (2–10%), each from a minimum item level, growing with it: prefixes
  (Weaponized +Damage, Precise Crit, Calibrated Accuracy, Loaded +Payload, Multithreaded Clock Speed, Brutal Crit
  Damage, Recursive Echo) and suffixes (of the Bunker +Integrity, of Mending +Regen, of Restoration +Restore, of the
  Scavenger Scavenge, of the Ghost Evasion, of Leeching Leech, of Silence Stealth, of the Beat Sync, of Scrubbing
  Sanitize). Names read like D2: *Precise Proof of Concept of the Bunker*.
- **Rule affixes.** Every blue carries one minor rule and every yellow one major rule (`RULES` in gear.mjs), its number
  growing with item level (the range below is item level 1 to 40). The same rule on two items counts once, at the
  better number.

| Rule | Tier | What it does |
|---|---|---|
| Interrupt Handler | minor | +15–25% damage on a part winding up a tell |
| Signature Scan | minor | +10–20% damage on the signature part |
| Null Deref | minor | +1–6 damage on a part with no ◆ left |
| Safe Mode | minor | Once a fight, a hit that lands below half restores 3–5% of your health |
| Stack Canary | minor | Each fight starts behind a shield of 1–6 |
| Exception Handler | minor | When you call off a tell, a shield of 1–6 goes up |
| Sticky Bit | minor | Bare parts patch their ◆ back 1–2 cycles later |
| Clock Skew | minor | +5–10% crit chance on odd cycles |
| Abort Handler | major | When you call off a tell, heal 4–14 |
| Double Tap | major | When you cut a part's move, the part is Open for 2 cycles |
| Fork on Break | major | When you break a part, every cooldown drops by 1 (2 from item level 21) |
| Daisy Chain | major | When you break a part, the part winding up a tell (or the next to attack) takes 6–16 |
| Read-only Mount | major | Once a fight, a hit that lands below half deals half |
| Race Window | major | When your command crits, that skill is ready again |
| Deep Inspection | major | +30–45% damage on a part winding up a tell |
| Clean Room | major | A crit against you lands as a normal hit |

### Stats

Every stat is a whole number. The stat sheet lists them all.

| Stat | What it does | Rolls on |
|---|---|---|
| Damage | Added to a skill hit in proportion to its size: all of it on a Spike-sized hit (`damageRef`), twice on one twice as big, less on a smaller one (`gearDamage`); and to every burn tick and helper hit you start: all of it on a 50 tick (`tickRef`, `gearTick`), a third on a typical 14 | Exploit, Script, Implant; Weaponized |
| Crit (%) | Chance a damaging hit crits (5% base) | Precise |
| Crit Damage | Added to every crit, on top of its +50% | Brutal |
| Accuracy (%) | Cancels the enemy's evasion | Calibrated |
| Echo (%) | Chance a skill hit repeats at half; on armor it breaks another ◆ | Recursive |
| Payload | Added to every burn tick and helper hit you start on top of Damage's share, in proportion to its size: all of it on a 28 tick, half on a typical 14 (`dotRef`, `gearPayload`) (a budget point is 60% of Damage's) | Script; Loaded |
| Integrity | Max Integrity | Proxy, Shell, Script, Implant; of the Bunker |
| Regen | Heals this much every 5 cycles in a fight, a fifth a cycle; on runs also every 5 moves; at home every 5 minutes | Shell; of Mending |
| Block | Taken off every hit (never below half) | Proxy |
| Evasion (%) | Chance an enemy attack misses (up to 20%) | of the Ghost |
| Sanitize (%) | Chance each Encrypt, Scramble or Replicate on you fails (up to 50%) | of Scrubbing |
| Restore (%) | Every heal you cast heals this much more | Shell; of Restoration |
| Leech | Heals you this much per damaging skill hit | of Leeching |
| Clock Speed (%, max 25) | Fills a meter each cycle; full, every cooldown ticks an extra cycle (a ring under your Integrity) | Multithreaded |
| Stealth (%) | Chance each part's first attack comes a cycle later | of Silence |
| Sync (%) | Added to the 25% chance of a Sync Window | of the Beat |
| Scavenge (%) | Magic find (below) | of the Scavenger |
| RAM | Every routine's RAM, up to 3 from all your gear (Routines) | of the Heap (from item level 10; 1, 2 from about 30) |

**Heals and burns grow with gear.** Heals you cast keep half of the 4% level line and the lift, and Restore makes up
the rest and more (a blue Sysop at 30 carries about 65% Restore). Heals that give back damage (Reclaim, Rollback, OOM
Kill) take Restore only. Burns and helper hits grow on your own line, and gear Damage and Payload carry the rest, in proportion
to each tick's size: a burn or helper class gains about the share of its damage from gear a skill-hit one does.

**Scavenge is magic find** with diminishing returns (+50% Scavenge = +33% better odds) and more cache credits; a visit's Warm cache adds to it. It
**costs stats**, as in D2: of the Scavenger rolls 3% at item level 1 to 10% at most, and a rolled blue or yellow
carrying it has its primaries 1% lower a point (`SCAVENGE_COST`, at most 15%). RAM costs 6% a point (`RAM_COST`),
within the same 15%. Uniques and set pieces that carry either keep their stats.

### Rarity

| Rarity | Colour | What it has |
|---|---|---|
| Stock | White | Its base |
| Tuned | Blue | Base ×1.1, 0–1 numeric affix and a minor rule |
| Custom | Yellow | Base ×1.2, 2–4 numeric affixes and a major rule, a random two-word name |
| Zero-day | Gold | A **unique**, or a found Zero-day (Rootkit, Race Condition, Buffer Overflow) |
| Indemnified | Orange | The hubs' chase protocols (Shops); each faction names its own line |

There are no grey protocols. A **Zero-day** is found ready-made: a quarter of the vaults
on floor 2 and deeper hold one (`.src`), at the server's level.

### Uniques

A unique has a fixed name, stats, flavour and usually one **effect** (a few deep ones two or three), sometimes a
downside. It is **a little stronger than a yellow**: its primaries are the best base of its slot at its item level ×1.2
(a yellow's), or its own grown from its level, whichever is higher, with **two secondary stats** sized by its level; then
its whole stat line comes up to at least a good yellow's at its level and slot (the top quarter of yellows, scored as the
upgrade arrow scores stats; gear.mjs `GOOD_YELLOW`, `floorToYellow`), and its effect comes on top. A unique you hold
comes up to it on load. A set piece keeps its own (about a good blue). Its downside never grows. On its card its effect sits on a rule in the item's colour (the *Rule*); what it is for stays in the docs (content `why`, docs/unique-roles.md). Effects are blocks (when · if · does · limits), written in the editor. No two uniques
share an effect (one trigger, condition and payoff each); a faction piece keeps up with your level, so no other unique
copies its signature. A **class unique** leans to a class or subclass: three times as likely for it, twice for the rest
of its class.

- **Class uniques:** Tracking Pixel (script 3; SPRAWL-00, layer 1 vaults; Infiltrator): +25% damage on a Tagged part;
  Slow Drip (exploit 4; SPRAWL-00, rogue servers; Infiltrator): +25% crit on a burning part; Spearphish (exploit 7;
  layer 2 vaults, rogue servers; Infiltrator): Tag cools a cycle faster; Jackhammer (exploit 5; layer 1 vaults, rogue
  servers; Breaker): Flood cools a cycle faster; Shrapnel (script 8; SPRAWL-00, rogue servers; Breaker): heal 6 when you
  break a part; Hot Patch (shell 4; SPRAWL-00; Bastion): Patch cools 2 cycles faster; Uptime SLA (proxy 6; layer 1
  vaults, rogue servers; Bastion): +2 Block below half; Worker Pool (script 5; SPRAWL-00, layer 1 vaults; Operator):
  helpers deal 20% more to a burning part; Fork Handle (shell 9; layer 2 vaults,
  rogue servers; Operator): Botnet cools 2 cycles faster.
- **World uniques, levels 18–40** (layer 3 and 4 vaults and rogue servers unless named): Rowhammer (exploit 18): bare
  parts patch their ◆ 3 cycles later; Ctrl-C (script 20; also Tracer ICE): calling off a tell makes your next damaging
  skill hit again for 30%; Slammer (script 22): burns on a part you break jump to the next; Log4Shell (exploit 24; also the Shredder): a break
  hits the part winding up a tell (or the next to attack) for 22; Spectre (shell 26): a cut leaves the part Open for 2
  cycles; Bulletproof Host (proxy 28): Block counts double while a part winds up a tell; Hot Reload (implant 30): a
  crit readies that skill again; Interrupt Vector (script 32; also the Bouncer): calling off a tell gives a ◆ for 2 cycles;
  Blue Pill (shell 34): a tell landing on you deals half; Shellshock (exploit 38): a hit on a part wearing ◆ breaks two.
- **Deep uniques, levels 39–50** (docs/loot-plan.md): sidegrades, The Sink's (floor 7) and Bedrock's (floor 8), each
  dropping only where its source names. Bedrock's are the strongest uniques and still below a full set. Bosses not
  built yet (The Sink's four, INIT, Bedrock's others, the flash ranks) drop theirs from the floor's lair boss.
  - **The Sink's lair boss** (each piece's `planned`: GOLDEN PARACHUTE Floodgate and Spillway, PAY RUN Outfall and
    Headcount, BIT BUCKET Pumphouse and Seawall, SUMP Anchor Chain and Check Valve, the Sinkhole Resident Backwash and
    Riptide): Seawall (proxy 39): each hit your Block reduces adds 1 Block for the fight, up to 5;
    Backwash (script 40): when a helper expires, your next helper skill cools a cycle faster; Floodgate (exploit 41):
    breaking a part gives +10% crit for 3 cycles, stacking twice; Riptide (proxy 42): helpers deal 15% more to Jammed
    parts; Anchor Chain (implant 43): when an attack lands on you, your next heal or shield is 10% larger; Outfall
    (exploit 43): each skill's first use in a fight deals 10% more; Pumphouse (proxy 44): +8% to a skill for each
    Momentum stack it spends; Spillway (exploit 44): crits deal 30% more to a part below half;
    Headcount (proxy 40): +1 Block for each part standing, up to 4; Check Valve (proxy 44): a part's blast as it breaks
    (a Zip Bomb's) deals you 40% less.
  - **The Sink's rare spawns:** Undertow (exploit 39): +10% to a part that attacked last cycle; Brine (script 40): burns
    deal 15% more to an armored part; Mooring (implant 41): no single attack takes more than 35% of your max;
    Deepwater (exploit 42): crits deal 10% more to armored parts; Flotsam (shell 43): +2 Regen for each part broken this
    fight, up to 8; Turbidity
    (proxy 44): after you crit, +5% Stealth for 2 cycles.
  - **The Sink's vaults:** Drain Plug (shell 39): once a fight, the first attack over 20% of your max deals half;
    Siltstone (implant 40): +2 Block for each ◆ you hold; Pressure Hull (shell 42): Block 25% stronger while you hold a
    shield; Ballast (implant 42): +10% crit at full Momentum; Cofferdam (shell 44): while a shield holds you take
    5% less; Weir (implant 44): once a fight, a helper takes the first attack on you and expires.
  - **Threads on The Sink:** Low Tide (proxy 40): Stealth counts double; Depth Gauge (shell 41): +4 Regen from a fight's
    6th cycle; Silt Map (script 42): Mapped servers pay 10% more XP; Sounding Line (implant 44): a veiled part shows its
    next attack a cycle out, and crits deal 15% more to a part winding up a tell.
  - **The Sink's puzzle boards:** Brackish (script 41): burns deal 10% more to parts below half; Ebb (script 43): your
    first helper each fight lasts 3 cycles longer.
  - **Strain kills** (the strain trophy roll, from level 39): Sump Pump (shell 41): heals on you 10% larger below half;
    Bilge (proxy 43): each burn you start lowers its part's damage to you 3%, up to 9%; Siphon Tube (script 44): Leech
    heals 50% more below half; Bitrot Ward (proxy 45): when a break leaves one part, a ◆ for 2 cycles, once a fight;
    Microcode (implant 48): +6% Clock Speed, your shortest cooldown a cycle shorter; Load Order (script 49): each helper
    hits once as it arrives.
  - **Crew bosses** (their 10% world unique): Wake (exploit 43): crits deal 5% more for each crewmate in the fight, up to 15%.
  - **Bedrock's lair boss:** Bootstrap (script 45): +25% crit on a skill's first use in a fight; Init Vector (implant
    45): +4% crit for each cycle the fight has lasted, up to 20%; Firmware (implant 46): +4% max Integrity, and a break
    gives +8% Clock Speed for 3 cycles, stacking twice; Read-Only (shell 46): once a fight, the first attack that would
    take you below half deals 40% less; Fuse Map (exploit 46): a break gives 1 more Momentum, and crits deal 15% more at
    full Momentum; Golden Image (script
    47): +10% Scavenge, caches 10% more credits; Bedrock Seal (proxy 47): shields absorb 15% more; Last Known Good
    (script 48): once a fight, falling below 20% resets your Integrity to 3 cycles earlier (up to +30% of max); Wire Wrap
    (exploit 48): a break that leaves Momentum full arms your next skill to hit every other part for 40%; Quarry
    (exploit 49): +15% to the last part standing; Keystone (implant 50): +3% damage per active set bonus; Signal Floor
    (proxy 50): +15% Evasion below 25%; Warm Reset (shell 50): start each fight shielded for 8% of max; Root of Trust
    (exploit 50): a crit gives +4% damage for 2 cycles, stacking 5 times.
  - **Bedrock's rare spawns:** POST Code (exploit 45): every hit of your first damaging skill each fight crits; Burn-In
    (proxy 46): burns you start tick once at once; Ground Plane (implant 49): each hit on you adds 2% crit for the fight, up to 10%; Undervolt (proxy
    49): Momentum no longer raises the damage you take.
  - **Bedrock's vaults:** Bedframe (shell 45): +6% max Integrity, and each tell that lands on you adds 2 Block for the
    fight, up to 6; Bus Fault (implant 47): Jams
    also push the part's next attack back a cycle; Cold Iron (shell 48): +2 Block, and Block takes its full amount off
    damage over time; Strata (shell 49): each 10% of Integrity missing cuts damage to you 2%, up to 10%.
  - **Bedrock's puzzle boards:** Watchdog Timer (script 46): every 6 cycles with no helper out, a free one joins for 2
    cycles; Bit Flip (exploit 47): every fourth crit in a fight deals double its bonus; Clock Tree (script 49): your
    Clock Speed meter starts half full.
  - **Threads on Bedrock:** Brownout (shell 47): below 25% Integrity you take 15% less; Dead Reckoning (proxy 48): your
    first hit on each part goes through its ◆.
- **Batch 2** (docs/item-builds.md *Gaps*): build pieces for the class slots the deep uniques left empty, late enablers
  and the shared events. The Sink: Breakwater (exploit 41, lair boss; Bastion): a shield gained or absorbing a hit gives
  +6% damage for 2 cycles, stacking 4 times; Riprap (shell 42, vaults; Breaker): a cut gives +8% damage for 2 cycles,
  stacking twice; Spawning Run (exploit 42, rare spawns; Operator): helpers deal 15% more; Tide Table (implant 42,
  puzzle boards): answering a tell readies the skill that answered it; Banked Fire (shell 43, threads; Infiltrator):
  burns deal 12% more. Bedrock: Rockfall (script 45, lair boss; Breaker): a break pushes the next part to attack back a
  cycle; Relief Valve (shell 45, vaults; Operator): a cut takes 1 cycle off every cooldown; Cutoff Wall (script 47, vaults; Bastion): a cut shields you
  for 16; Bench Mark (implant 48, threads; Infiltrator): crits deal 20% more to a Tagged part; Flue (proxy 48, rare spawns):
  a burn tick shields you for 2.
- **Floors 5 and 6** (docs/floor-items.md; levels 28–40), each from its floor's lair boss until its planned source is
  built (`planned`: the boss, family or server kind named). Deep Core, GRACE PERIOD's (built): Installment (implant 28): your
  first hit on each part every 3 cycles deals 10% more; Late Fee (exploit 28): +15% to a part whose ◆ came back this
  fight. EXIT NODE's (built): Hidden Service (implant 30): every 8 cycles the next attack on you deals half; Tail Circuit
  (exploit 30): +20% on even cycles. PARASITE's: Antibody (exploit 32): +40% to a part
  that healed since your last turn; Tourniquet (proxy 32): siphons deal you 50% less and heal half as much. ACTUARY's
  (level 40, so the lair boss can't drop them until it is 38): Moral Hazard (exploit): +3% for each tell that landed on
  you this fight, up to 30%; Reinsurance (proxy): the first hit each fight over 30% of your max gives the excess back as
  a shield over 2 cycles. Kernel Space, RING ZERO's: Syscall Table (script 34): +5% for each different skill fired in a
  row before this one, up to 25% (a skill already in the run starts it over); Ring Minus One (implant 34): a skill ready
  for 2 cycles or more deals 15% more. BRICKWALL's: Load Path (exploit 36): a hit a ◆ takes still deals 15% of itself to
  the part; Recovery Mode (script 36): below half, the next hit on you once every 6 cycles is capped at 15% of your max.
  BULKHEAD's: Notice Period (script 36): a part starting a tell takes a cycle off the cooldown nearest done; Pressure
  Relief (shell 36): an attack landing late from a delay deals 20% less. BLACKOUT's: Generator (implant 34): a command
  at a part out of reach (frozen, or a Flicker out of phase) hits the next part to attack instead, at full; UPS (shell
  34): hits on you deal 20% less in the first 3 cycles. Rootkit kills': DKOM (script 33): +25% on your first hit on a
  part out of reach last cycle. Domain Controller's: Golden Ticket (implant 36): +6% max Integrity, your first shield each
  fight doubled; Pass the Hash (exploit 35): a crit makes your next hit on another part a crit, once every 3 cycles.
- **Boss uniques** (two each; The Resident and bosses), **native uniques** (Networks), **invasion-only uniques**
  (Tripwire, Honeynet, Sinkhole: Captures) and **strain trophies** (1 in 10,000 kills of a strain drops its own, Keylogger
  → Logger Spool and so on; a slayer streak's reward rolls for it outright).
- **Story and contracts** can give a unique (killing claimjack gives wick's Old Toolkit).
- **Jackpots and head starts** (docs/jackpots.md; `tier` in content, combat.mjs `jackpotDrop`, rolled on every won fight, its floor from the mob's level band): two rarer tiers, each a
  pair a floor. A **head start** (floors 1–4, levels 4–24) lands at 1.5 good yellows with one small extra; a **Hall of
  Fame** jackpot (floors 1–8, levels 8–50, a real worm each) at 1.3 with a big effect any class uses, its kind line
  *Hall of Fame*, its flavour ending with its year. `floorToYellow` sets them to their multiple, up or down. They roll on
  their own (see Drops), never from another pool; the sims never roll them. The Ledger lists them under their floor,
  each line's tooltip with its own odds (a kill, an elite's, a boss's; a Hall of Fame's deeper: `tierOdds`).
- **Uniques: never more than one an hour** of real play, about one every two on average (the designer's rule). Every
  source counts toward it, set pieces included; a bigger pool makes each drop likelier to be new, never more frequent.

### Drops (Diablo 2's tables)

A kill drops an item or nothing, and the item's quality rolls by who dropped it: trash at D2's normal-monster odds, an
elite or a rare spawn at its champion odds (about ×4.6, never a white), a boss at ×12. Whites drop most,
then blues, yellows, set pieces and uniques. Quests pay what they say (`LOOT` in gear.mjs, `BOSS_LOOT` in data.mjs).
Targets from kills, at about 150 an hour (`LOOT.killsPerHour`): a blue about every 35 kills, a yellow about every 300
(two hours), a gold outside bosses under 1 in 2,500. Boss uniques are the way to gold.

| Source | One roll's odds (white · blue · yellow · gold) |
|---|---|
| **Trash**: a process, a SPRAWL-00 stray, a home invader | 6.6% · 0.28% · 0.077% · 0.018% |
| **Elites**: an elite room, a Pit elite, a guard, a mirror | 0 · 14.1% · 0.71% · 0.18% (a gold is any world unique up to its level) |
| **★ Rare spawns** | 0 · 94% · 4.8% · 1.2% |
| **Bosses** | one item every kill (a blue, a yellow one in ten; the first kill's a yellow), then its uniques |
| **The Resident** | like an elite (no sure item), then its two uniques once each |
| **Crew bosses** | a yellow every kill, its uniques at 30% +10% a miss, 10% a world unique |
| **Quests** (a contract's bonus, the storyline) | a blue, a yellow one time in ten |
| **Small rewards** (Mapped) | a white or a blue, half and half |
| **Head starts** (any kill, its floor and the next) | 1 in 1,500 for one of a floor's pair; elites ×5, bosses ×8 |
| **Hall of Fame** (any kill, its floor or deeper) | 1 in 40,000 for one of a floor's pair; elites ×10, bosses ×50; a tenth past its floor |

- **One roll each.** A guard rolls once; the story's named target twice, keeping the best. Reading every tell adds a
  roll; a Pit rolls again after the kill. Deeper layers add 25% a layer to blue and yellow odds.
- **Vaults:** half hold a protocol (`kit.bin`; your first server's always), white 88.6 · blue 11 · yellow 0.4 · gold 0.03
  (a unique that drops from vaults that deep). A second vault holds a protocol at a vault's rarity.
- **Pace:** Settings → **Dev** (with `?dev`) shows your kills an hour of active play. Odds are set a kill at a
  time, so a faster or slower player sees the same drops a kill.
- A good drop shows as a notice; whites drop quietly. **Deconstruct** (`deconstruct <id>`, `scrap`): white 1–2
  components, blue 2–3 + 1 code, yellow 5 + 2 code + 1 Exploit, gold 10 + 4 code + 3 Exploits (an Indemnified one gives
  no Exploits); +1 component per 10 item levels; the code is the family it dropped from. No card: the row comes apart into rising 1s and 0s and its components fly
  into Materials with a +N (the *Melt*).

### Sets

Uniques that add up, D2 style (`sets.mjs`, the sets in `content/sets.mjs`). A **set piece** is a unique carrying a set:
**every piece works alone** (its slot's best base at its level, plus a small bonus of its own) and has a **green line**,
a second stat that counts while two or more of its set are loaded. **Rebasing:** a set is one codebase and an item's level
is its version (*Gully v37*), so a piece loaded beside a newer piece of its set is rebased onto that version: its stats
(its roll kept), its effect and its green line run at the highest version among the set's loaded pieces. The datasheet
says *rebased onto v44* in set green, its tooltip why, and its ▲ ▼ compare as worn; alone a piece runs at its own version
(`sets.mjs` `rebaseLevel`). A set's bonuses open at 2, 3 and 4 loaded pieces.
**Only one 4-piece bonus** is active at a time: the set whose fourth piece went on first keeps it. Set Clock Speed
counts toward the 25% cap. Each set has one reason to wear it (*For*, kept off its card), and its numbers pay most
there (docs/set-roles.md, `setsim.mjs`).

**Tier sets** (one a class, the end-game gear): every piece is a **level-50** item (its slot's best base ×1.1), and
their bonuses are stronger. They drop from **KESSLER-FARM-00's crew bosses** and **Bedrock's lair boss**, on those
bosses' set rolls, from level 48: one of the sixteen pieces, three times as likely your own class's, pieces you lack
first. Each piece carries the two stats its class chases (a Breaker's crit and damage, an Operator's Payload). Anyone can wear them; each subclass line under the 4-piece works only for that subclass. Each takes four of the
five slot kinds, so a general set's 2-piece can go beside it.

| Set | For | Pieces (slot): own bonus [green line] | 2 pieces | 3 pieces | 4 pieces |
| --- | --- | --- | --- | --- | --- |
| **Wrecking Crew** (Breaker) | Chain breaks as a Breaker | Crowbar (exploit): +5% damage to parts below half [+5% crit] · Det Cord (script): a break gives a ◆ for 2 cycles [+6% max Integrity] · Hard Hat (shell): +6 Block at full Momentum [+5% damage] · Blast Map (implant): crits deal 15% more on the part with the most Integrity [+5% Clock Speed] | +8% damage while you hold Momentum | Breaking a part while you hold Momentum gives +10% damage for 2 cycles | When you break a part, your next damaging skill also hits the part beside it for 50%. *Demolitionist:* Overkill spills 40 more. *Overclocker:* You gain 2 Momentum. |
| **Strongbox** (Bastion) | Take the biggest hits as a Bastion | Drill (proxy): +3 Block behind a shield [+6% max Integrity] · Combination (script): shields you raise are 10% larger [+5% Clock Speed] · Vault Door (shell): the first hit on you each fight deals half [+2 Block] · Tumbler (implant): a shield heals 2 [+5% damage] | +8% max Integrity | Shields you raise are 15% larger | A hit for more than 15% of your max Integrity marks its part, which takes 10% more from you for 3 cycles. You heal 3% of max. *Warden:* The marked part's next attack comes a cycle later. *Sysop:* The heal is doubled. |
| **Palemask** (Infiltrator) | Finish off parts below half as an Infiltrator | Exit (exploit): +15% crit on a part below half [+5% damage] · Veil (proxy): +6% Evasion with no helper out [+5% crit] · Pillow (shell): a hit on you heals 2% of max below half [+6% max Integrity] · Mask (implant): your first hit on each part deals 12% more [+5% Clock Speed] | +10% crit. Your burns deal 10% more | Your first hit on each part deals 25% more | When a part drops below half, your next hit on it crits. *Phantom:* Weak Spot resets on that part. *Payload:* Your burns on it tick 30% harder. |
| **Load Balanced** (Operator) | Keep helpers out as an Operator | Cron (script): crits deal 15% more with a helper out [+5% Clock Speed] · Relay (proxy): 6% less damage taken with a helper out [+2 Block] · Parasite (shell): +2 Leech with a helper out [+5% damage] · Core (implant): +8% crit with a helper out [+6% max Integrity] | Your helpers deal 10% more | Your helpers last 1 cycle longer | Every third helper you call arrives as two. *Herder:* Last Gasp strikes deal 25% more. *Hijacker:* The extra helper plants a foothold. |

**General sets**, any class, by level:

| Set | For | Levels: drops from | Pieces (slot, level): own bonus [green line] | 2 pieces | 3 pieces | 4 pieces |
| --- | --- | --- | --- | --- | --- | --- |
| **LOWLIGHT Kit** | Hold wick's contracts while you level | Hold wick's contracts while you level | 1, 22: wick's storyline | Delivering a contract fills your Integrity, and your next kill pays 25% more XP |  |  |
| **Boot Disk** | Wear it on your first servers | Wear it on your first servers | 1–8: RELAY-KING, ★ rare spawns on floor 1 | +6% max Integrity |  |  |
| **Hive Mind** | Level a burn or helper build | 5–16: the floor 2 lair boss | Seed (exploit, 6): your burns deal 5% more [+5% crit] · Swarm (script, 9): your helpers deal 5% more [+5% Clock Speed] · Carapace (shell, 12): a burn tick heals 1 [+6% max Integrity] · Queen (implant, 15): +8% damage with a helper out [+5% damage] | Burns and helpers deal 8% more | Burns and helpers last 1 cycle longer | Parts under your burns or helpers take 8% more from all your damage |
| **Kestrel Clearance** | Answer tells, and survive the one big hit | 7+: the Kestrel guard posts, floor 2 and below | Kestrel Badge (proxy, 7, the Bouncer): answering a tell shields you for 10 [+5% Clock Speed] · Kestrel Token (script, 7, the Tracer): +10% damage on the signature part [+5% crit] · Kestrel Lanyard (shell, 7, the Sentinel): +10% crit on a part with no ◆ [+5% damage] | +8% max Integrity | Once a fight, a hit that would take more than 30% of your max Integrity deals 30% instead |  |
| **Night Shift** | Chain fights without resting | 7–14: threads on floors 1–2 | Timecard (script, 8): +10% Restore while you haven't rested [+6% max Integrity] · Night Light (proxy, 11): a tell landing on you deals 15% less [+5% damage] · Thermos (implant, 15): +1 Regen for each cycle while you haven't rested, up to 2 [+2 Block] | +2 Regen while you haven't rested this visit | Resting at home refills Integrity 50% faster |  |
| **Choirbook** | Jam and delay as a Hijacker or Warden | 10–20: the Hollow Choir, REPO MAN | Psalter (script, 10): +4 damage to hits on an Open part [+6% max Integrity] · Mirror (shell, 13): 8% less damage taken while a part winds up a tell [+5% Clock Speed] · Keys (exploit, 16): +10% crit on a Jammed part [+5% crit] | Answering a tell shields you for 5% of max Integrity | Jams and delays you apply last 1 cycle longer |  |
| **Patchwork** | Use every key on your bar | 10–18: strain kills | Stitch (exploit, 10, ransomware strains): +3 damage to hits on a skill's first use [+5% crit] · Darn (proxy, 12, worm strains): each hit on you adds 4% Sanitize for the fight, up to 12% [+2 Block] · Hem (shell, 14, ghostroot strains): +1 Regen for each 10% missing, up to 3 [+5% damage] · Seam (implant, 15, any strain): +2% Clock Speed for each tell answered, up to 6% [+6% max Integrity] | +3% damage, +3% max Integrity | +5% Clock Speed | Each different skill you use in a fight adds +2% damage, up to +12% |
| **Lantern Route** | Farm caches and vaults for credits | 12+: LANTERN's couriers | Shortwave (proxy, 12): vaults pay 10% more credits [+6% max Integrity] · Logbook (script, 14): caches you take pay 10% more credits [+5% damage] · Antenna (implant, 15): you see a server's rare spawn on its map card [+5% Scavenge] | +10% Scavenge | Caches and vaults pay 25% more credits |  |
| **Glass Ceiling** | Fight below half Integrity | 14–26: GLASSJAW's bosses and elites | Rotor (exploit, 14): +8% crit below half [+5% crit] · Quorum (proxy, 17): +4 Block below 25% [+5% Clock Speed] · Ledger (script, 20): +15% Restore below half [+5% damage] · Parachute (implant, 23): +6 Regen below 25% [+2 Block] | +6% damage | +10% damage while below half Integrity | +10% Clock Speed while below half. Once a fight, dropping below 25% heals 10% of max |
| **On-Call** | Heal through long fights as a Sysop | 18–30: SHOULDER SURFER and floor 4's lair boss (the Pager), NIGHT DESK (the Runbook), BYZANTINE (Failover) | Pager (proxy, 18): a tell landing on you makes your next heal or shield 25% larger [+2 Block] · Runbook (script, 22): your first heal each fight is 15% larger [+6% max Integrity] · Rota (shell, 26, floor 4): heals on you 15% larger from a fight's 6th cycle [+5% Clock Speed] | +10% Restore | Healing past full becomes a shield, up to 10% of max Integrity |  |
| **Cold Storage** | Stay above 75% Integrity | 19–26: vaults | Freezer (shell, 19): +2 Regen above 75% [+6% max Integrity] · Cold Cache (implant, 22): +8% crit above 75% [+5% damage] · Frost Line (proxy, 25): +1 Block while above 75% Integrity [+5% crit] | +2 Block above 75% Integrity | Above 75% Integrity, you take 8% less damage |  |
| **Overtime** | Outlast long fights against elites and bosses | 22–30: puzzle boards won, a piece a kind | Punch Card (script, 22, Quarantine): +6% Clock Speed from a fight's 6th cycle [+5% damage] · Time Clock (implant, 24, Juggle): +6% crit from a fight's 6th cycle [+5% Clock Speed] · Late Pass (proxy, 26, Ping sweep): +3 Block from a fight's 6th cycle [+5% crit] · Coffee Run (exploit, 28, Ricochet): crits deal 15% more from a fight's 6th cycle [+6% max Integrity] | +5% Clock Speed | From a fight's 6th cycle, +10% damage | From the 6th cycle, cooldowns tick an extra cycle every other cycle |
| **Fine Print** | Tank the tells you can't answer, as a Bastion | 26–32: the floor 5 lair boss (planned: the Underwriting desk's vaults and Core) | Rider (proxy, 26): +1 Block for each tell that landed, up to 4 [+6% max Integrity] · Copay (shell, 27): the first hit on you each fight deals 20% less [+2 Block] · Exclusion (script, 30): +8% crit behind a shield [+5% damage] · Premium (implant, 32): +2% crit for each tell that landed, up to 8% [+5% Clock Speed] | +8% max Integrity | A tell that lands on you shields you for 5% of your max Integrity | While a shield holds, your hits deal 10% more |
| **Contiguous** | Focus one part until it breaks, as a Phantom | 27–31: the floor 5 lair boss (planned: Defrag boards) | Sector (exploit, 27): +10% crit on a part that attacked last cycle [+5% crit] · Cluster (implant, 29): +8% Clock Speed while a part winds up a tell [+6% max Integrity] · Allocation Table (script, 31): crits deal 15% more on a part about to attack [+5% damage] | +5% Clock Speed | Each command in a row on the same part deals 6% more than the last, up to 18% |  |
| **Crypter** | Strip ◆, then crit, as a Phantom | 26–31: the floor 5 lair boss (planned: Polymorph kills) | Stub (exploit, 26): crits deal 15% more on a part wearing ◆ [+5% damage] · Junk Code (script, 28): +5 damage to hits on a part wearing ◆ [+5% crit] · Decryptor (shell, 31): +3% Evasion for each ◆ held, up to 9% [+6% max Integrity] | +5% crit | When you break a part's last ◆, your next hit on another part is a critical strike |  |
| **Burst Buffer** | Open every fight with crits | 25–32: ★ rare spawns | Cache Line (exploit, 25): +10% crit in the first 3 cycles [+5% damage] · Prefetch (script, 28): your first skill each fight deals 8% more [+5% crit] · Flush (implant, 31): a crit gives +6% Clock Speed for 2 cycles [+6% max Integrity] | Critical strikes deal 8% more | Your first two skills each fight deal 20% more |  |
| **Hot Spare** | Recover the first time you drop low | Recover the first time you drop low | 28–36: Resident takeovers | The first time a fight drops you below 30% Integrity, heal 25% of max and deal 15% more for 3 cycles |  |  |
| **Mesh** | Play in a crew | 31–38: crew bosses | Node (proxy, 31): +1 Block for each crewmate, up to 3 [+2 Block] · Link (script, 34): heals you cast are 5% larger [+6% max Integrity] · Hub (implant, 37): +2% Clock Speed for each crewmate, up to 6% [+5% Clock Speed] | +5% damage and healing per crewmate in the fight, up to 3 | Heals and shields you put on a crewmate also land on you at 25% |  |
| **Domain Admin** | Break parts to shorten your cooldowns as an Operator | 32–37: the floor 6 lair boss (planned: Domain Controller vaults) | Ticket (implant, 32): +10% crit on a part whose ◆ came back [+5% damage] · Group Policy (proxy, 33): +1 Block for each part broken, up to 3 [+5% Clock Speed] · Schema (shell, 35): +4 Regen for each ◆ held, up to 8 [+2 Block] · Admin Rights (exploit, 37): crits deal 25% more on a part with no ◆ [+5% crit] | +10% damage to a part with no ◆, +5% max Integrity | When you strip a part's last ◆, your shortest cooldown drops by 2 | From the second part you break in a fight, your cooldowns are 1 cycle shorter |
| **Semaphore** | Delay attacks, then punish the Open part | 33–37: Trace boards won on floor 6 | Spinlock (script, 33): crits deal 35% more the cycle after a delay lands [+5% damage] · Wait Queue (implant, 35): +10% Clock Speed the cycle after a delay lands [+5% Clock Speed] · Critical Section (shell, 37): 25% less damage taken the cycle after a delay lands [+6% max Integrity] | +10% Clock Speed | An attack you delay leaves its part Open for 2 cycles |  |
| **Hidden Process** | Burn the parts you can't hit, as a Payload | 32–36: the floor 6 lair boss (planned: Rootkit kills) | Unlink (exploit, 32): crits deal 20% more on a burning part [+5% damage] · Hollow (script, 34): burns deal 15% more on a part winding up a tell [+5% crit] · Driver (implant, 36): +6% crit with no helper out [+6% max Integrity] | Your burns deal 20% more | Your burns keep ticking on a part that can't be hit |  |
| **Watertight** | Weather the big hits of elites | 34–38: the floor 6 lair boss (planned: Kestrel ICE on floor 6) | Hatch (proxy, 34): each hit over 15% of your max adds 4% Evasion for the fight, up to 12% [+6% max Integrity] · Seal Plate (shell, 36): +2 Block for each 10% missing, up to 8 [+2 Block] · Pressure Door (implant, 38): each hit over 25% of your max adds 4% crit for the fight, up to 12% [+5% damage] | +6 Block | When a hit takes more than 15% of your max Integrity, the next hit on you within 2 cycles deals 30% less |  |
| **Catchment** | Break part after part in big viruses | 37–44: the floor 7 lair boss | Gully (exploit, 37): a break gives +3 Block for 2 cycles [+5% crit] · Storm Drain (proxy, 39): +2% Evasion for each part broken, up to 8% [+6% max Integrity] · Basin (shell, 42): +4% Restore for each part broken, up to 16% [+2 Block] · Reservoir (implant, 44): +2% Clock Speed for each part broken, up to 6% [+5% damage] | +5% damage, +5% max Integrity | Breaking a part heals you for 4% of your max Integrity | Each part you break adds 6% damage for the fight, up to 24% |
| **Smash and Grab** | Steal the shields of Buffers and Bodyguards | 38–42: the floor 7 lair boss (planned: Stealer kills) | Grabber (exploit, 38): +10% crit on a part that just healed [+5% damage] · Clipper (script, 40): a shield gives +5% crit for 2 cycles [+5% crit] · Dropzone (implant, 42): +5% Evasion behind a shield [+5% Clock Speed] | +6% damage | When your hit breaks a part's shield, a third of it shields you for 2 cycles |  |
| **Payroll** | Heal steadily without a healer's skills | 39–43: threads on floor 7 | Pay Slip (script, 39): +3% Restore for each cycle, up to 18% [+6% max Integrity] · Direct Deposit (proxy, 41): +1 Block for each tell answered, up to 4 [+2 Block] · Year End (shell, 43): +8 damage to hits from a fight's 6th cycle [+5% Clock Speed] | +8% max Integrity | Every 3rd cycle, heals you for 6% of your max Integrity |  |
| **Backbone** | Hit several parts at once | 38–44: Packet routing boards won on floor 7 | Hop (script, 38): +2% Clock Speed for each part standing, up to 8% [+5% damage] · CRC (implant, 41): a crit heals 3 [+6% max Integrity] · Broadcast Storm (exploit, 44): +2 damage to hits for each part standing, up to 8 [+5% crit] | +3% damage for each part standing, up to 12% | A hit that reaches several parts deals 12% more for each part past the first, up to 36% |  |
| **Deep Archive** | Save your biggest skill for every 4th cycle | 37–44: vaults on floors 7 and 8 | Index (script, 37): +2% crit for each tell answered, up to 8% [+5% damage] · Spine (shell, 39): +1 Block for each cycle, up to 4 [+6% max Integrity] · Folio (exploit, 41): +10% crit on the part with the most Integrity [+5% crit] · Vellum (implant, 43): a hit over 20% of your max deals 15% less [+2 Block] | +8% max Integrity | +8% damage | Every 4th cycle, your next skill repeats at 40% |
| **Long Haul** | Level fast on contracts | 10–24: earned, contracts delivered (10 · 25 · 50) | Waybill (script, 10): +2% crit for each contract held, up to 6% [+8% max Integrity] · Dray (proxy, 17): +1 Block for each contract held, up to 3 [+6% crit] · Tailgate (shell, 24): +2 Regen for each contract held, up to 6 [+5% damage] | Contracts pay 10% more XP | Kills pay 10% more XP |  |
| **Switchback** | Strike on the cycle after a delay lands | 8–14: earned, Ricochet boards won on Backhaul (5 · 10 · 15) | Dead End (proxy, 8): +3 Block the cycle after a delay lands [+5% crit] · One Way (script, 11): +10% crit the cycle after a delay lands [+6% max Integrity] · Turnout (shell, 14): +6% Evasion the cycle after a delay lands [+4% damage] | +5% Stealth | On the cycle after one of your delays lands, your hits deal 15% more |  |
| **Cold Start** | Win before the parts get going | 19–26: earned, fights on Cold storage servers won before cycle 6 (10 · 25 · 50) | Ice Pick (exploit, 19): +10% crit on a part that hasn't attacked [+5% crit] · Rime (implant, 22): +4 damage to hits in the first 3 cycles [+2 Block] · Thaw (proxy, 25): +3 Block in the first 3 cycles [+5% crit] | +8% damage to a part that hasn't attacked yet this fight | The first attack of each fight comes a cycle later |  |
| **Full Coverage** | Explore rooms you haven't cleared | 25–38: earned, servers Mapped (Plumb Line 8 on Deep Core, Field Book all of it; Hi-Vis 8 on Kernel Space, Datum all of it) | Plumb Line (exploit, 26): +10% crit in a room you haven't cleared [+6% crit] · Field Book (script, 29): +8% Clock Speed in a room you haven't cleared [+8% max Integrity] · Hi-Vis (shell, 33): +4 Block in a room you haven't cleared [+5% damage] · Datum (implant, 37): crits deal 15% more in a room you haven't cleared [+3 Block] | +2 Regen | A room's first clear pays 25% of a kill's XP | Your first fight in each room starts with a ◆, and you deal 10% more damage |
| **Bootloader** | Fire your whole bar early in a fight | 31–38: earned, respawned rooms cleared on servers you hold on Kernel Space (40 · 80 · 120) | Grub (script, 31): +20% Clock Speed in the first 3 cycles [+6% max Integrity] · Chainload (implant, 34): crits deal 30% more in the first 3 cycles [+2 Block] · POST (shell, 37): +40% Sanitize in the first 3 cycles [+4% damage] | +15% Clock Speed | Cooldowns start each fight 2 cycles shorter |  |
| **Tenure** | Fight on servers you hold | 33–48: earned, servers you hold at Root 5, any floor (1 · 3 · 5) | Freehold (implant, 33): +12% crit on a server you hold [+3 Block] · Deed (shell, 40): +6 Block on a server you hold [+5% damage] · Sitting Tenant (proxy, 48): 12% less damage taken on a server you hold [+6% crit] | +8% max Integrity on a server you hold | Kills on a server you hold roll for an item twice |  |
| **Atoll** | Close out the last part | 43–50: earned, Bedrock's four islands with a server Mapped on each (1 · 3 · 4) | Lagoon (shell, 43): +12 Block with one part left [+4% damage] · Reef (proxy, 46): +30% crit with one part left [+5% crit] · Causeway (exploit, 49): crits deal 50% more on the last part [+5% crit] | +6% max Integrity | While one part is left, you take 40% less damage |  |
| **Bedrock** | Survive the hit that would end you | 43–50: the floor 8 lair boss | Bedrock Plate (shell, 43): +6 Block while a part winds up a tell [+6% max Integrity] · Core Sample (implant, 45): +2% crit for each 10% missing, up to 10% [+5% Clock Speed] · Pick (exploit, 47): +10% crit on a part wearing ◆ [+5% crit] · Survey (proxy, 49): +2% crit for each part standing, up to 8% [+5% damage] | +5% damage, +5% max Integrity | +10% Clock Speed. +12 Block while you are below half Integrity | Once a fight, a hit that would drop you to 0 leaves you at 1 and shields you for 30% of max |

- **What the words mean** (`SET_HOOKS`): a set's *damage* is all your damage (skill hits, burns, helpers); *+X% max
  Integrity* is a share of your whole max; *your first hit on each part*, *your first skill* and *each different skill*
  count your commands; *the part beside it* is the next living part; *healing past full* counts any heal landing at
  full, Leech included; a cap like *a hit that would take more than 30%* applies before Block and shield; *a hit for
  more than 15%* is what reached your Integrity; *your shortest cooldown* is the one nearest done; *commands in a row*
  are one a cycle on the same part, a cycle without one starting it over; *a part that can't be hit* is frozen or out
  of phase; *a part's shield* is a Buffer's or a Bodyguard's; *a hit that reaches several parts* is one command,
  its extra paid on each part it hit once the command is done.
- **Where the pieces drop** (`SET_LOOT`, `setDrop`): one roll an event of a source, at its chance plus its pity for each
  event without one while you lack a piece it drops; once you've found them all, a small flat chance. Hive Mind and
  Night Shift add +1% a miss on top (`SET_PITY`); a lair boss's Codex page shows its floor's lair set bar (Hive Mind's on
  floor 2), and a found Hive Mind or Night Shift piece's Collection row its next chance. A piece you lack
  comes first, and a Listening Post listening for one lifts it. After a miss the log gives the next chance. The random
  golds (an elite's world unique, a courier's unique, a boss's own two) never give a set piece.

| Source | Chance · pity a miss · once all found | About how many events to a piece |
| --- | --- | --- |
| A Kestrel guard post's Bouncer, Tracer or Sentinel (floor 2+), its own piece | 4% · +2% · 1% | 8 kills |
| A named boss, a lair boss (by floor), a crew boss | 8% · +3% · 1.5% | 6 kills |
| A thread done (by its deepest floor) | 15% · +8% · 3% | 3 or 4 threads |
| A puzzle board won (by its kind) | 1% · +0.2% · 0.3% | 24 boards |
| A Resident takeover | 2% · +0.5% · 0.4% | 15 takeovers |
| A vault opened (by floor) | 0.5% · +0.06% · 0.1% | 44 vaults |
| A LANTERN courier intercepted | 0.6% · +0.1% · 0.2% | 35 couriers |
| A GLASSJAW boss or elite | 0.5% · +0.05% · 0.1% | 48 kills |
| A ★ rare spawn (by floor) | 0.08% · +0.003% · 0.03% | 205 kills |
| A strain kill (by its lineage) | 0.2% · +0.05% · 0.05% | 53 kills |

- **Sources not built yet** drop from their floor's lair boss, each piece naming the source it moves to (`planned`):
  Fine Print, Contiguous and Crypter from floor 5's, Domain Admin, Hidden Process and Watertight from floor 6's,
  Catchment and Smash and Grab from floor 7's, Bedrock and the tier sets from floor 8's. Their own source rows (SET_LOOT) wait on the
  planner's clock (docs/floor-items.md).
- **The LOWLIGHT Badge** comes with wick's last letter at level 22 (Mail), with wick's Old Toolkit rebuilt at your level. The Toolkit can't be deconstructed; a full stash keeps it waiting in the overflow.
- **The tooltip** reads in WoW's grammar under the piece's effect: its green line (set green once on, grey until then),
  the set's name and count (*Kestrel Clearance (2/3)*), its pieces (??? until found) and each bonus as *(2) Set: …*;
  what the set is for stays off the card (the *For* column above).
  **Loading a protocol** (the *Rack*): the old piece slides out, the new one slides in from the rig's side and clicks
  home, its two biggest gains and worst loss rising off the slot (off the row you pressed when the slot is off screen);
  Integrity it raised counts up on the top bar with **+N** rising off it.
  A unique's first time on draws its gold Rule down the slot under a sweep. A set piece's stash row reads **▲ n/4** in
  set green when loading it turns a bonus on, and its datasheet names the bonus (*▲ (2) Set: …*); loading it ticks each
  worn piece's count up in turn and slides the bonus into Set bonuses (the *Count*).
  The Loadout lists **Set bonuses**. **Set green** (`--r-set`) sits beside the rarity colours; a piece shows in set green too (its name, card, tile and glyph), whatever its rarity, and its kind line and drop line name its set where a unique's say Zero-day (*Catchment · Exploit · Lv 37*).

### Earned pieces

Pieces that come from finishing something, never a roll (`earned.mjs`; every count in one table,
`content/earned.mjs`, to tune after play): a feat each floor, a floor's own uniques and sets, and cross-floor ones. The
count starts at the piece's band (its floor's first level); when it fills, the piece arrives once, at your level,
through the usual *New in collection* row. Outside the one-an-hour rate. The sets (marked *earned* in *Sets*) have no
find-every-piece achievement, the count being the goal. Every drop set keeps its roll.

- **A floor's own** (a sidegrade, its slot's stats): the feats below; Regular, Honeycomb, Sapper and Culvert; the
  Switchback, Cold Start, Bootloader and Atoll sets.
- **Cross-floor** (a reason to build around: its slot's stats ×1.1, bigger bonuses, two effects a unique): Sampler,
  Field Guide, No Rest and Long Shot; the Full Coverage, Long Haul and Tenure sets.

| Floor feat (slot, level) | Feat | Effect |
|---|---|---|
| **Street Atlas** (script, 8) | Map every server on The Sprawl | +10% damage in a room you haven't cleared |
| **Quiet Hours** (shell, 13) | Bank 3 Router vaults on Backhaul, the Tracker never reaching you that visit | +6% Stealth; +6% Evasion in a fight's first 3 cycles |
| **Sweetener** (implant, 18) | Take 12 bait caches on Honeypots | Taking a cache heals 5% of your max Integrity |
| **Ring Main** (proxy, 24) | Hold 8 servers on Coldline | +1 Block for every 5 servers you hold, up to 4 |
| **Mixed Bag** (script, 30) | Take over Deep Core servers with 6 different specials (Guarded aside) | +3% damage for each of the server's specials |
| **Superuser** (implant, 36) | Root 3 on three servers on Kernel Space | +6% damage and max Integrity on a server you hold |
| **Bottleneck** (exploit, 42) | Clear every elite room on The Sink, every server located | +20% damage on a Jammed part |
| **Last Mile** (proxy, 48) | Map every server on Bedrock | +5% damage for each part in the fight past two |

| Unique (slot, level) | Count | Effect |
|---|---|---|
| **Regular** (script, 6) | 150 kills in SPRAWL-00 | +5% Echo; your first echo on each part hits for full damage |
| **Honeycomb** (shell, 16) | 5 Honeypots Mapped | Your Block counts double for the first 3 cycles of a fight |
| **Sampler** (script, 20; across) | A board won of each of the 8 kinds | Answering a tell gives +10% damage for 2 cycles, stacking twice; +5% crit while a part winds up a tell |
| **No Rest** (shell, 22; across) | 5 servers Mapped in a visit you don't rest | +6% max Integrity and +1 Regen while you haven't rested this visit |
| **Sapper** (exploit, 28) | 6 Cores beaten on Rich or Hardened servers on Deep Core | +8 damage to hits on an armored part |
| **Field Guide** (exploit, 28; across) | 20 different strains beaten | +8% damage and +5% crit against a strain |
| **Culvert** (implant, 40) | 12 ★ rare spawns on The Sink | Up to 60 damage left over from a break carries onto the next part to attack |
| **Long Shot** (implant, 40; across) | 10 servers on floors 5–8 located by tracing (not a Mapped server's gift) | +5% crit; +10% damage while above 75% Integrity |

- **Counted:** events from the band on (`s.earned`): kills, boards, fights, Cores, respawned rooms, rare spawns,
  contracts, bait caches, Router vaults; Mixed Bag, Sampler and Field Guide count different ones. The rest read the
  floor as it is, checked every second. A server cleared is a server Mapped; *every server* is the lair too. An elite
  room counts once, for good; a server you haven't located counts as one until you do.
- **Shown from the start:** the Ledger names it under its floor (a cross-floor one under Elsewhere, *Feats*), muted, a
  cell a count (past 8, a cell for two or more, at most 12 cells) and its goal (*Bait caches on Honeypots 4/12*); a set's datasheet keeps each missing piece's line with
  its count. The tooltip: *Sweetener: Unique implant, level 18. ▸ Take 8 more bait caches on Honeypots.*
- **Pins:** up to 3 (`pin <piece>`, `unpin`; the pin on its Ledger line or its Goals row), kept in `s.pins`. They lead
  the map's **Goals** (Mail and contracts). An earned piece drops off.

### Faction gear

Two kinds tie items to the factions (`faction-gear.mjs`): **implicits** on items a faction gives, and five **faction
pieces** that only feuds give.

**Implicits.** An item a faction gives carries one fixed extra line, its **implicit**, in the faction's colour with its
mark on the glyph. It grows with item level. **The same implicit counts once**, at its best, however many items carry it.
It rolls on a feud runner's protocol and the feud's sealed item, a faction's contract items (Halcyon's board Halcyon's,
GLASSJAW's off-the-books jobs GLASSJAW's), a hub's shelf and chase protocols, and a faction server's vault item.
Never on a unique, a set piece or a found Zero-day, and kills never roll one.

| Faction | Implicit | What it does | Lv 10 | Lv 30 | Lv 50 |
| --- | --- | --- | --- | --- | --- |
| Halcyon Mutual | **Claims** | A hit over 15% of your max is a claim: that share of it is healed back two cycles later (a striped pip past your Integrity) | 18% | 26% | 34% |
| Kestrel Underwriting | **Appraisal** | When you break a part, the next part to attack is appraised: its next hit shows, and you deal that much more to it until it breaks | 12% | 17% | 23% |
| GLASSJAW | **Glass Jaw** | Above 75% health you deal that much more; below 25% you take half that more | 10% (5%) | 14% (7%) | 18% (9%) |
| LANTERN | **Clean Signal** | Each cycle no attack lands on you, your skills deal that much more, up to three times; a hit clears it | 4% a stack | 5% | 7% |
| NULL CHOIR | **Chorus** | The same damaging skill twice in a row: the second hits again for that share | 28% | 36% | 44% |

**Faction pieces.** One faction unique each, built from **3 parts**. Winning a feud for a side, or stamping 3 receipts
for it, gives one part of its piece. At the faction's hub, **Assemble** (`hub assemble <faction>`) with 3 parts gives you the piece **at your
level**; every 3 more parts **re-tune** it to your level. The parts are yours whatever your rep. Each is a sidegrade
(its slot's best base ×1.2), with a signature effect and its faction's implicit a quarter stronger.

| Piece | Faction | Slot | Signature |
| --- | --- | --- | --- |
| **Umbrella Policy** | Halcyon | Proxy | You take 6% less damage while below half health |
| **Mews** | Kestrel | Shell | Landing a critical strike heals 2% of your max health |
| **Blank Check** | GLASSJAW | Exploit | +15% damage against the part with the most Integrity left |
| **Sideband** | LANTERN | Exploit | Answering a tell takes 1 cycle off all your cooldowns |
| **Descant** | NULL CHOIR | Script | Your burns and helpers deal 10% more |

### Collection log

A new unique, strain trophy, set piece or faction piece adds a *New in collection* row to the reward card, and counts
the moment it drops, in the overflow too.

The **collection log** is the Codex's second tab, **Collection n/N** (`collection.mjs` keeps it, `collection-log.mjs`
builds it, `collection-view.mjs` draws it: the *Ledger*). Its index: Families, Strains, Guards & ICE, Bosses, Floors and
Elsewhere (every other source), and Journals (*Journals* below), each entry its n of N and a thin bar, and a search over the entries by their names and
what you've found or named on them (never a ??? slot). Each group folds to its heading (▸/▾); the open entry's group
starts open, and a search opens every group it matches. A group's ??? entries fold into one **N unseen** line, which
shows them. The folds stay as you left them, and the **‹** over either tab folds the index to a rail, which stays too. An entry lists its slots,
one line each, in sections, the parts you haven't met as one **N unseen** line; daemons have their own log.

| Section | A slot | It fills when |
|---|---|---|
| Uniques | each unique its kills or rooms drop | you first find it |
| *a set* | each piece of the set it drops (the heading counts the whole set) | you first find it |
| Mastered | each part the Codex lists for it | its research reaches 60 |
| Beaten | a strain, a boss | you first beat one |
| Feats | its achievements (a boss's, a floor's, each set's) | you earn it |

A line shows the slot's icon, its name (**???** until it fills) and a muted hint (its level and where it drops, or its
research toward 60), and the date it first came. An earned piece is named from the start: its cells, goal and count, and
its pin (*Earned pieces*). The rest is its tooltip. The first time a slot fills, one quiet pager
line says so and opens its entry. A save keeps `s.collection = { slot: when }`: a unique by its id, `m:` a part
mastered, `b:` a strain beaten, `w:` a boss won, `full:` an entry filled. An older save stamps what it has already
done on load (as *before the log*), with one pager line.

### Journals

51 journal entries by 13 writers (`journals.mjs`, the text in `content/journals.mjs`, from docs/journals.md). Each is a
file in a vault on the floor its header names. Half the traced servers (by seed) hold their floor's earliest unfound
entry in their vault; opening it reads the entry at once. No pack, no credits, no stats. The first time, the **Reel** plays
(`jr-reel.mjs`): the screen goes black and the entry types out a paragraph at a time, held long enough to read, then
slides away for the next. Enter or a tap finishes the paragraph, then shows the next. After the last come **Continue**
(Enter) and **Ledger ›**; Esc closes it at once. With Motion off each paragraph comes up whole. It types in the
writer's medium (cues.mjs `TYPE`): Sabine on a typewriter, moth and Dace on keys, Margit's night desk on a printhead,
everyone else a tick a word, each with its own sound when the paragraph is whole.

The Ledger's **Journals** entry, n of 51 in the Collection total: a **timeline** (a column a C-year, C−13 to C+30, a
found entry an amber chip with the writer's initials, an unfound one a dashed **?**, the Cascade an ivory line through
C0), the **writers** (a row each, pips and n/N; a click lists their entries and fades the others' chips), and the
**reading view** (‹ › through that writer's found entries). The sheet takes the writer's type: Sabine typed, moth and
Dace notes, Margit's night desk amber mono. A save keeps `s.journals = { entry: when }`.

## The economy

### Credits

You start with 0. About 300 credits an hour come in to level 10 and 500–900 an hour over the climb to 20 (taking
contracts): run caches a bit over half, contracts about a third, the Halcyon retainer the rest. No credits come from
kills. `node econ.mjs` measures it.

- **Pay between fights** (paid.mjs): a supply order filled, a sale's transfer landing, a cage's pay and an achievement
  come up as a **Plate** under the top bar for five seconds (hover holds it, × dismisses it; an achievement's opens it), at the next
  calm moment, like the level-up. The pay counts in its square while the coins fly to the credits meter (Coins), or
  the components to Materials; an achievement's plate names what you did under its name; the rest are chips: each faction moved in its colour, an achievement's title and
  rewards and the house floor its points opened. The **credits meter** counts up with **+N** rising off it (one coin);
  a pay still to fly in is held off it, so it never jumps ahead. The Contract delivered card's credits row counts up
  from +0 as its coins fly into the meter (the *Flight*). A pay's Log line wears its glyph (credits, the cage's crate,
  the medal, the house), a short sentence and the Plate's chips. Selling on a market folds the ticket and the lot
  drops into **In transfer**, in view (Ack).

- **Health is the everyday sink.** Integrity rests back 20% of max a minute at home (half that while an invasion is
  contested or breaching), offline too. Or pay now: a full bar costs 8 + 1.5 × your level; less missing costs less. Click
  the meter's **+**, or `restore [n]` (`repair` and `top up` are the same). Short of credits, you get what they buy. On a run a Shop's
  Integrity patch fills it.
- **Building:** programs and codebases (Sockets and programs). **Gear:** the Shops' shelves and chase lines.

| Sink | Price |
|---|---|
| Integrity top-up (full) | 8 + 1.5L credits |
| A light / medium program (floor 1) | 140 / 280 credits, 15 / 30 of the server's code, 0 / 1 Exploit; +25% of that a floor past the first |
| A codebase, light / medium | 200 + 10L / 400 + 15L credits |
| A shelf protocol: a blue / a yellow at L | 3 / 6 hours of income at L |
| A chase protocol at the second / third / fourth tier | 8 / 12 / 20 hours of income at L |

### Code and components

**Code** comes one kind a virus family, plus rare **Exploits**: Cipher code (ransomware), Worm code (worms), Kernel code
(ghostroots), from kills, guards and vaults of that family. A kill drops 1 code at level 1 (+1 every 10 levels), a guard
half again, into your pack; every vault's `payload.bin` is a cache of 12 + half the server's level. Exploits drop from 4%
of home kills, 8% of elites' and 12% of guard posts'. Scavenge adds to all of it.

**Components** (salvage.mjs) are one currency, a count: what broken parts leave behind. Breaking a part drops them **60%
of the time in a room fight**, always from an elite's parts with **one more** at the kill, and **35% anywhere else**
(home, invasions). A mastered part drops them 25% more often, and an .exe part always one more; a Harvester adds one a kill on its server; a network rich
in them more. Deconstructing and a stopped invasion give them too. Every hub's market buys them;
none sells them. Nothing is built from them. Your count is under the top bar's Materials.

### Shops

Every hub's **Shop** has one shape (store.mjs), Halcyon's included. It opens with the contract board (Mail and
contracts). `buy <faction> <what>`; plain `buy <what>` is Halcyon's. Halcyon hands things over at once; another hub's
come by file transfer (Markets). Each rep tier above the first takes 5% off everything. Code, Exploits and components are
the markets' wares, never a Shop's.

- **Selling** (`sell <faction> <id>`, a hub's **Sell** line): any hub you've found buys any protocol no class runs,
  uniques and set pieces too (a kept one, wick's, never), at once, for a quarter of what its shelf would ask for that
  rarity at that level, 5% more a rep tier. Its window shows your stash as the Shop's tiles, each with its price.

- **The shelf:** four protocols at your level with the hub's implicit, each for a different open slot: two blues, a
  yellow at the second tier and one at the third. It rerolls every **30 minutes of play** (`s.pace.ms`; nothing turns
  over while you're away) and at each level. What you buy stays **Sold** until then. `buy <faction> shelf-<n>`.
- **The chase line:** the hub's own protocols, at the second to fourth tiers, rolled at your level when you buy one,
  with bigger stats than Custom (×1.4, two affixes), the hub's implicit and a signature rule; one of each loaded at a
  time. No re-tune: a level later, you buy one again.
- **Tools**, always in stock: relay 120 + 8L, key cracker 60 + 6L (a found server's vault key, from its map card),
  trace injector 80 + 6L, Integrity patch 30 + 3L (full Integrity).
- **Codebases:** the programs the hub teaches, once each, by tier (Sockets and programs).

Prices are hours of credits at your level (`incomeAt`: 300 an hour to level 10, +60 a level to 900 at 20, then +40 a
level), so they stay as far out of reach early as late: a shelf blue 3 hours, a yellow 6, a chase protocol 8, 12 and 20
by its tier. At level 20: 2,700, 5,400, 7,200, 10,800 and 18,000 before the tier's cut.

| Hub (line) | Second tier | Third tier | Fourth tier |
|---|---|---|---|
| Halcyon (Indemnified) | **Deductible** (Proxy): the first attack that lands on you each fight does nothing | **Subrogation** (Exploit): when a part hits you, your next skill hit on it deals double. **Actuarial Model** (Script): veils can't hide attack timers from you | **Total Loss** (Exploit): a part you break deals a quarter of its max Integrity to every other part (armor soaks it); a break it causes does it again |
| Kestrel (Bonded) | **Failover** (Proxy): once a fight, a hit that would take you under 25% leaves you at 25% | **Escrow** (Exploit): a break's damage past the part's last Integrity is held and added to your next hit | **Cold Aisle** (Implant): after you break a part, your cooldowns tick twice for 2 cycles |
| GLASSJAW (Off-book) | **Shell Company** (Proxy): the first hit each fight that would take you under 75% deals half | **Black Budget** (Exploit): above 75% health your crits deal 50% more | **Golden Parachute** (Implant): once a fight, falling under 25% heals you to 50% |
| LANTERN (Broadcast) | **Carrier Wave** (Script): Clean Signal keeps its stacks through the first hit each fight | **Numbers Station** (Exploit): at full Clean Signal your next skill hit also hits every other part, and spends the stacks | **Dead Air** (Proxy): each cycle no attack reaches you, blocked or not, your cooldowns tick once more |
| NULL CHOIR (Unsigned) | **Refrain** (Script): the same skill twice in a row, and the second cools in half the time | **Round** (Exploit): Chorus's second hit lands on another part too | **Crescendo** (Implant): each repeat of the same skill deals 15% more, up to 60%, until you use another |

### Markets

Every hub buys and sells what you farm (`market.mjs`): Cipher, Worm and Kernel code (base 14 credits), Exploits (140);
components (7) it only buys. Each ware shows what you hold, what it pays here, and ▲ ▼ against the average across
hubs.

- **Prices move on things you can't change.** Each hub has a fixed condition, and the ticker's market cards move
  prices for a while (below).

  | Hub | Condition | Effect |
  |---|---|---|
  | Halcyon | Claims backlog | Cipher ×1.35 |
  | GLASSJAW | Black budget | Exploits ×1.5 |
  | Kestrel | Overheating racks | Kernel ×1.8, components ×1.25 |
  | LANTERN | Thin bandwidth | Worm ×1.45 |
  | NULL CHOIR | Scrap economy | components ×0.6, Cipher ×1.15 |

- **The ticker** (`ticker.mjs`, docs/ticker.md): a market card every 20–40 minutes of logged-on time, from the hubs on,
  on dice of its own; three at most at once (a crew's run among them; one due while three are up waits for a slot),
  and nothing moves while you're logged off. A card moves prices for its minutes (20 unless it says) and says why in
  its owner's voice: a Log line, *Kestrel: Rack 4 will close…*. A card needs its poster's hub found. In the hub's market window it's a square with its own icon, after the hub's
  condition's (amber), those raising prices before those lowering them: green up, pink down, red for a crew's run, its bottom edge the time left; its name, what it
  does and its line on hover. Every price it touches names it in its tooltip, and the hub's map chip shows the strongest.

  | Owner | Card | Does |
  |---|---|---|
  | Halcyon | Premium review · Rent day · Small print | One code ×1.6 · Cipher ×1.4 · Cipher ×0.7, there |
  | Kestrel | Rack closure · Thermal alarm · Insured lots | Components ×1.6 · Kernel ×1.6 · one code ×1.5 (30 min), there |
  | LANTERN | Census · Beacon repair | Worm ×1.5 (25 min) · components ×1.5, there |
  | NULL CHOIR | Open mic · Rehearsal · Rollback night | Kernel ×1.5 · Cipher ×1.5, there · components ×0.7 everywhere (30 min) |
  | GLASSJAW | Report auction · Sink clearance · Early word · Claim files | Exploits ×1.8 · Kernel ×1.5, there · three prices across the hubs ×1.3 or ×0.75 · Exploits ×1.5 there (25 min) |
  | City Treasury | Tax run | Everything ×1.15 everywhere |
  | Pellucid Payroll | Wage run | Worm ×0.8 everywhere (30 min) |

  | Corvid Exchange | Two buyers | Two rival hubs ×1.4 for one ware: Halcyon and GLASSJAW, GLASSJAW and LANTERN, Kestrel and NULL CHOIR, Halcyon and NULL CHOIR |
  | A runner on the net | Corner | One code ×1.4 at their hub, 10 min; their line on #net: *buying every kernel lot at kestrel. sell me yours* |
  | A crew | TOLLGATE's run · SWARMLINE's rental · PALEMASK's harvest | The director's Outbreak of a family the crew writes: that code ×0.8 everywhere while it runs, the crew's line on #net in red (the ticker never deals it) |

  Your network's two favoured cards come up 2.5 times as often. Two cards in five carry a modifier, leaning with your
  network's style: **Rushed** (half as long, half again as far from ×1), **Lingering** (twice as long, half as far),
  **Wide** (a second hub posts it too, only on a card at one hub), **Leaked** (GLASSJAW's word is on the Log five
  minutes before it moves anything; GLASSJAW found, on another's card) or **Quiet** (no Log line, only the hub's tag);
  Early word, corners and rare cards take none. However many stack, a hub's ware stays within ×0.4 and ×2.5.
- **Bulk orders:** three price cards in ten carry one on the price they raise: 20–60 code, 40–120 components or 2–6
  Exploits. Until it's filled or the card ends, a unit sold into it takes nothing off the price. A crate and its count
  sit beside the ware's name.
- **Reacting:** while a card raises one ware's price at a hub (*wanted*), what pays that ware is dealt twice as often,
  each on its own dice. Ignoring it costs nothing.

  | Ware | What pays it, twice as often while wanted |
  |---|---|
  | A code | The director's fights and outbreaks lean to its family (Kernel: ghostroot, the Hollow Choir too; Cipher: REPO MAN too); a surge's room that family's |
  | Exploits | The Exfil's roll; the Settlement run: the sites' clock runs twice as fast and it comes next |
  | Components | The surge among run cards; the Rack pull, as Exploits' |

  A price's tooltip, named for the card moving it most, shows what pays its ware as icons (the Hollow Choir from level
  10), ×2 on each while it's wanted.
- **Rare cards:** each network holds two of five, each dealt once a playthrough (one deal in ten while one fits). A star
  on its square.

  | Owner | Card | Does |
  |---|---|---|
  | GLASSJAW | The original | Exploits ×3 there, 10 min |
  | Kestrel | Rack zero | Components ×1.5 there and Kernel ×0.6 everywhere, 30 min |
  | LANTERN | Every name | Worm ×1.5 there, 30 min |
  | NULL CHOIR | The long rollback | Components ×0.6 everywhere, 30 min |
  | Halcyon | The Guarantee, renewed | Cipher ×1.5 there, 30 min |

  Saved: `s.ticker` (its `rare`, the rare cards not yet dealt, made on first use).
  `developer ticker [card] [rushed|lingering|wide|leaked|quiet]`.
- **The order ticket:** click a ware for **Sell** or **Buy**, a slider for how many, and a live preview (the total, the
  first and last unit's price, the same order at other hubs, your credits after). `market sell|buy <faction> <ware> <n>`.
- **Spread and pressure:** a hub asks 15% over its price and pays 15% under (2% better a rep tier above the first).
  Each unit you sell takes 4% off its price there, each you buy adds 4% (between 35% and 160% of normal), easing 12% an
  hour. Each unit of a lot is priced after its own push, so no round trip profits.
- **File transfers:** a sale leaves now and pays on arrival; a purchase is paid now and arrives later. Halcyon 5 min,
  Kestrel 8, LANTERN 10, GLASSJAW 12, NULL CHOIR 15; each relay cuts 10% (up to 40%).
- **Tips.** A pirate broadcast logged on the scanner moves one ware's price at one hub for a while ("The scanner").

### Supply orders (supply.mjs)

Each faction keeps one standing order for one ware, never on a clock: Halcyon Cipher code, Kestrel Kernel, LANTERN
Worm, NULL CHOIR components, GLASSJAW Exploits. It opens with the hubs, once that hub is found. The main sink for code,
components and Exploits (docs/pays.md).

- **It asks** 10 + level/2 of its ware (Exploits 1 + level/15), at your level now.
- **It pays at once:** the hub's price for it ×1.5 in credits, and +4 rep (with its ripples).
- **The next** opens an hour of play after you deliver; nothing turns over while you're away.
- **At the hub:** the menu's **Supply order** line shows the ware and how much of it you hold (lit once you hold
  enough), or the clock to the next. Its window has **Deliver**. `deliver <faction>`.

### Sockets and programs

A traced server has **socket rooms** (docs/servers.md 6, `sockets.mjs`), and a **program** you build in one changes
that server's rules and nothing else.

- **Socket rooms:** small servers 1, medium 2, large 3, leaves off the ends of branches, each guarded on your first
  visit by a process of the server. Beat it once and the socket is **open for good**. A Backbone server has one more;
  **Root 4** adds one beside the Core, open at once; a **Grid** consortium one on every traced server. A server you hold
  has its **Core** as a socket too.
- **Codebases:** you need a program's codebase to build it, once, then anywhere. You start with the **Harvester**; the
  rest are bought once each, by tier: Halcyon (Harvester and Defrag Bay at Probation, Cache Mill at Contractor), Kestrel
  (Snare, Bulkhead, Lockdown), LANTERN (Listening Post, Tunnel), GLASSJAW (Code Siphon, Patch Injector, Honeytoken),
  NULL CHOIR (Cron Spawner, Lure, Amplifier). Lockdown is paid in Cipher; the rest in the server's own code.
- **One of each a server**, injected at once (no timer, no upkeep, nothing comes for it). **Uninstall** (in its room,
  between fights) is free and gives back half the credits and code.
- **On the map** a socket is a bus slot: red while guarded, amber once open; a program takes the chip. Walk into an open
  socket for the **Build** card (every codebase you know, its rule, its cost as chips, **Build**). A server's card shows
  *Sockets n/N* and its programs. `build`, `build <program>` (`install`), `uninstall` (`remove`).

| Program | Weight | On its server |
|---|---|---|
| Harvester | light | Every virus you kill drops 1 more component |
| Cron Spawner | light | The reboot comes twice as fast |
| Code Siphon | light | Every fight room you clear pays 3 more of its code |
| Cache Mill | light | Caches refill twice as fast and pay 50% more |
| Defrag Bay | light | Its room is a rest room: 25% of your max Integrity, once a visit (a Tracker won't walk in) |
| Tunnel | medium | Its room and the entry are one step apart; the hunter can't use the link |
| Snare | medium | A hunter that walks into its room is held 4 of your moves, once a visit |
| Listening Post | medium | Kills here roll for the unique you name (`listen <unique>`) twice as often; `listen` needs one somewhere |
| Lockdown | medium | Invasions it sends come 2 levels lower |
| Amplifier | medium | Invasions it sends come 2 levels higher |
| Bulkhead | medium | The hunter never steps into its room; fights in it and next door start behind a shield of 10% of your max Integrity |
| Patch Injector | medium | Its viruses have 1 ◆ less on every part (not the hunter) |
| Honeytoken | medium | Its fight rooms' viruses come a grade higher, 1 in 4 an elite; its kills pay 50% more XP and roll for loot once more |
| Lure | medium | Its fight rooms respawn as the family you name (`lure <family>`, or its room's buttons), one you've met |

### Root access

A server you've taken over keeps paying you back if you keep coming back (`root.mjs`; RuneScape's player-owned house).
**Root counts the respawned fight rooms you clear on a server you hold** (a first clear is progress, not Root): Root 1
at the takeover, 2 after 5, 3 after 15, 4 after 30, 5 after 50. The card shows five pips. Each Root level pays ¾ of a
kill's deed XP, and a held server's respawned rooms count as Building XP.

| Root | What it gives |
|---|---|
| 1 | Taken over |
| 2 | A **stash room** beside the Core: the server's code (4 + level/4), back every two hours |
| 3 | Its elites and guard posts roll for loot once more |
| 4 | One more socket room, beside the Core, open at once |
| 5 | Its rare spawns come twice as often |

## Mail and contracts

**The story.** Halcyon Mutual insures a large share of the servers on the net. Rival crews keep hitting its clients, so Halcyon
pays third-party crews to fight a turf war against them, and never asks how. You're an initiate of one of those crews,
**LOWLIGHT** (your handler is `wick`). The rival crews are named for the viruses they run: **TOLLGATE** (ransomware),
**SWARMLINE** (worms) and **PALEMASK** (ghostroot). **GLASSJAW** is a broker that works against Halcyon.

**The inbox.** The retainer is two chips (its credits and the time to the next), the words in their tooltips; wick's
face marks his rows, and LOWLIGHT shows once. **wick's letters** open as a Transmission (the quest window's): dated,
his bust beside his lines on an amber rule, signed with his key. A letter's arrival plays News.

### Transmissions

A **transmission** is a conversation over the map with a contact (`scenes.mjs`; its words in `content/scenes.mjs`), in
the quest window's look: **Incoming**, their portrait beside the conversation, your answers in teal, numbered choices
under it (click, or press 1–9). A question you've asked is gone from the next choices; an answer can end it somewhere
(Mail, a server on the map). Esc or × ends it. Each plays once, never mid-fight; one that comes while another plays
waits its turn and plays as it closes. After a jack out or a disconnect it waits for the map to settle and the card to
close; Halcyon Loss Prevention's waits till you're off the server. The event ones play on their event, and only for a new
character (What opens when). A runner's or a rival's speaks by their temperament.

| Scene | When |
|---|---|
| wick's welcome | Your first login, after you pick a class: who LOWLIGHT is, what Halcyon wants, where to start (your first job in Mail). |
| Your first server | Your first server located: what a server is, getting in, the vault; **Show me** opens it on the map. Only on a save that heard the welcome. |
| The runner you helped | Your first room won beside a runner: they'd join (**Run with me** opens their card). |
| wick, first jack out | The pack banked; blips. |
| wick's Old Toolkit | claimjack delivered: he hands over his own protocol, a set's first piece (**Show me** opens Loadout). |
| Halcyon Loss Prevention | Your first visit to Halcyon's hub (once the turf letter opens the board): the board, the retainer. |
| wick, a server held | Your first server mapped or taken over: invasions, receipts. |
| wick, first vault | Your first vault opened: rivals. |
| The rival | Your first rival race over, won or lost. |
| The runner's trade | Your first runner's trade mounts (**Show me** opens its server). |
| LANTERN, the schedule | *Carrier*'s schedule page delivered: INIT's table. |
| Kestrel | Kestrel's hub found: its standing order, the Rack pull. |
| GLASSJAW | GLASSJAW's hub found: the list, feuds. |
| wick, PAGE NINE | PAGE NINE falls (floor 1's Boss step): the schedule came from deeper; LANTERN. |
| LANTERN's arrival | Floor 2 reached: *Four. Nine. Nine.* |
| LANTERN, then wick | CENTRIFUGE falls (floor 2's Boss step): the schedule's signer, the Stacks below; wick's goodbye opens the demo's end card. |
| halcyon-mdm, an update | A newer build of the game is out (the hosted game checks when you come back to its tab, and every half hour while it shows). **Restart now** saves and reloads; **Later** leaves a ↻ line in the ping log until you click it. Plays again for each new build, on any save. |

**Broadcasts** (`broadcasts.mjs`): a faction's line on the Log and #net, once each, never mid-fight. LANTERN over
*Carrier*'s waits: level 9 after *Tune in* (a Harrow Street account, still owed), 11 after *A clear line* (a Brandt & Vey
account ending in Marr), 13 after *One page* with the table open (the count, read out as digits). GLASSJAW when
CENTRIFUGE falls: *Lot withdrawn: CENTRIFUGE. The bids are refunded. What it heard is still for sale.*
### What opens when

`progression.mjs OPENS`. Your kit opens by your level and the enemy's rules by the server's level, as above; the rest
opens when you first do something. A new character keeps `s.opens` (what opened, when); a save without it is older and
keeps every system it had, on its old level gates.

| System | Opens when you… |
|---|---|
| Hiring runners | win a room beside a runner (Help, or pulling one out) |
| Invasions (and so daemons) | map a server or take one over |
| Blips | jack out |
| The director's events (the board and Shops: the same letter) | get the turf letter |
| Run cards | run a traced server |
| Rivals | open a vault |
| A hub's supply order | sell at that hub's market |
| Settlement run · Rack pull · a runner's trade | take a server over · find Kestrel's hub · bring a runner to Known |
| INIT's table, its count, orphans and Orphans contracts | deliver *Carrier*'s schedule page (`sched.0412`) |
| The Rig | earn an achievement |

### Commission

You hold one **commission** (`factions.mjs`), Halcyon's to start: the faction that pays your retainer, every 30 real
minutes, offline too (up to 8 hours of it builds up), by your tier with it. Switch at any hub you've found
(**Commission** in its menu, `commission <faction>`), free, out of a fight; wick has a line each time. It is your
stance, the NET ID badge's line: *Holds with Halcyon*, *Seals with Kestrel*, *Settles with LANTERN*, *Rolls back with
NULL CHOIR*, *Sells to GLASSJAW*. L is your server level.

| Rep | Tier | Retainer every 30 min |
|---|---|---|
| 1–24 | first (Halcyon's Probation) | 5 + L |
| 25–49 | second (Contractor) | 10 + 2L |
| 50–74 | third (Trusted) | 15 + 3L |
| 75–100 | fourth (Preferred) | 20 + 4L |

Every faction's tiers also gate its Shop. Declining or dropping a contract costs nothing.

### Contracts

They track themselves once taken; you hand them in from Mail (`mail deliver <n>`), and a **Contract delivered** card
lists what it paid. Each shows the **level** of what it sends you against, in WoW colours (its server's, the named
process's, or *Lv 8+* for kills), and **Show on map** where its work is (a family's kills: your traced server of that
family nearest your level). **Contracts are the best XP an hour** (WoW's quests): each pays a fixed XP set when it's posted, on
top of what the work pays: its kind's **baseline** in kills' worth (`BASE` in mail.mjs), times its **size** (a job that
counts something is small, medium or large by how many it asks: ×1, ×2, ×3; kills up to 5 small, 6–11 medium, 12+
large; `SIZE`), times the **level curve** at the level it was posted (`MAIL.xp`: 3× at level 1, 8× at 5, 13× from 10 to
20, 11× from 30). Delivered later, it pays what it was posted for. GLASSJAW's pay 1.5× that.

| Baseline | Kinds |
|---:|---|
| 1 | Materials (a code delivery) |
| 1.5 | Kill, Grind, Decode, Interrupt |
| 2 | Strain, Bounty, Rooms, Solve, Sweep, a floor job's puzzle board |
| 2.5 | Recover a file, Hold, Break Encryptors, Catch an Exfil |
| 3 | Map, Takeover, Install, Root |
| 3.5 | Past the Tracker |
| 4 | Map without resting, a floor job's lair boss |

| Type | Done when | From level |
|---|---|---:|
| Kill | N kills of a family anywhere (one open at your level: Botnet from 8, Cryptominer 9, Logic Bomb 12, Wiper 19; or anything in SPRAWL-00), no more than 4 levels under the level it was posted at; a protocol it pays rolls at the kills' average level | — |
| Grind | Many kills of one family (12, +2 every 5 levels) | 3 |
| Bounty | Kill the virus in one room on a traced server within 3 levels of yours: an elite room, or a room holding a ★ rare spawn (one comes first when standing; 60 + 9L credits, +7 rep and an item). Nothing is spawned for it: the room is marked on the map, and a taken bounty waits through a reboot. A rare one's offer goes if the rare does. The story's (claimjack, *Page nine*) are a named process in SPRAWL-00 | — |
| Strain | N kills of one strain at your level. Every fifth strain contract in a row pays double and rolls for its trophy; dropping one resets the streak (RuneScape's Slayer); its card shows the streak as five pips, Drop the reset | 7 |
| Materials | You have the code in stock (it's handed over) | — |
| Rooms | Clear N rooms you haven't cleared before on a server | — |
| Map | Map a traced server | — |
| Takeover | Open the server's vault, then beat its Resident | — |
| Recover a file | Pull the contract's file from a server's vault and bank it (it's handed over) | — |
| Decode | Research N parts a tier (2, +1 every 15 levels) | 2 |
| Solve | Win N puzzle boards (2, 3 from 20), or one of a named kind | 4 |
| Sweep | Sweep a temporary server's process log, or two | 4 |
| Hold | Stop an invasion (once you've traced a server) | 5 |
| Root | Reach the next Root level on a server you hold | 5 |
| Interrupt | Answer N attacks (6, +1 every 10 levels): a cast stopped, a charge or a seal blocked | 10 |
| Orphans | Break N orphans (6, +1 every 10 levels; INIT's table); delivered, the table frees 2 | 6 |

**Room contracts** have no clock: one waits on the board at a time, outside the ten, each kind once, the next 8 to 20
minutes after you take it.

| Room contract | Done when | From | Pays |
|---|---|---:|---|
| Install | Carry the giver's item (a tap, a patch script, or its own: a canary, a rack meter) to a named room on a traced server (*at C2 on MERIDIAN-MX-14*) and `install` it there. It rides in your pack on that server; going home puts it back in your stash | 5 | 55 + 9L, +7, a protocol one time in three |
| Break Encryptors | Break N Encryptors (3, 4 from 20) before they land an Encrypt | 4 | 40 + 7L, +6 |
| Catch an Exfil | Recover an Exfil's archive, on any rogue server | 6 | 45 + 7L, +6 |
| Map without resting | One visit to a named small or medium server: stand in every room but the Core with nothing live in it, and never rest | 8 | 70 + 11L (×1.3 medium), +8, a protocol |
| Past the Tracker | Bank a file planted in a Tracker server's vault from a visit it never reached you (waking is fine) | 8 | 65 + 10L, +8, a protocol half the time |

A contract that points at a room marks it on that server's map (its address amber, the contract's mark), and so does any
job a room's live virus would count for. The strip shows **Contract** and its progress (its tip has each one, a row each with
its progress; the map's tracker keeps a row to one line, the rest in its tooltip, and its head counts the slots in use, *3/6*, as Mail does), the map's card each contract on that server. While you're on a server the tracker sits in its map's top-left corner
(this server's contracts lit; a done one turns in at a click, the rest stay put).

The map's left column is in buckets, each folding on its head (▾/▸, kept with your save): **Timers** (the hot strain and
the threat rail), the Path, Contracts and Goals. **Goals** (`goals.mjs`) sit under the tracker: three rows, your pins first (an earned piece's, or an achievement's),
then the goals nearest done, filled in on their own. An earned piece's row is its set's name (or *Feat*) over its name,
its cells and its goal with n/N; an achievement's, its name and its rule with n/N. A click opens its Ledger entry or
achievement; on hover, a row's pin pins or unpins it (three pins at most) and an auto row's × dismisses it: it stays out
of the auto rows and the next goal takes its place (pinning it brings it back). The auto rows pick again only at a calm
moment (the map opened off a run, a run's end): a goal that moved in the last 30 minutes of play first, then the
nearest done by share, then the fewest left; never one you can't reach yet, one under 10% done, or a class's climb.
A click on the header folds it to its count (kept on the save). On a phone, one chip.

**The finish card** (`finish.mjs`): after a big finish (a server mapped or taken over, a boss down, a floor job done, a
goal on your tracker reached), a card over the map once you're off the run and nothing else is up: what finished, what
it paid as icons, and **Next**, the goal nearest done (a click opens it). Continue (Enter) closes it; the newest finish
wins. A recovery points at a server you've found (its name in the contract's, *Show on map* on the offer);
a takeover at one, or at an **unknown server** one hop past one: you trace it to find it.

**The board** opens with the turf letter (the storyline's fourth), or once you've held the claimjack or turf job for an
hour. Up to ten offers sit on it, never two alike (the same kind naming the same family, strain, material, puzzle or server) and never one like a contract you hold; a new one arrives every 1 to 3 minutes, and an untaken offer is gone after 15. Its kind
is drawn from what your level opens. You hold six at a time (`mail accept <n>`, `mail drop <n>`). Pay at your level L:
kill 30 + 5L credits, strain and bounty 40 + 6L, materials, rooms and the activity kinds 35 + 6L, recovery 50 +
8L, map and takeover 60 + 10L, plus XP and +5 rep with whoever posted it (+6 recovery, +7 map, +8 takeover). One
engine, five givers: every faction posts every kind your level opens at the same odds (room contracts too), each in its own
words, and aims its takeovers at its rivals' servers. A fifth of offers come off the books from GLASSJAW: 2.5× the credits, 1.5× the XP and
a protocol, Tuned or better. Once the hubs are up, about half the rest is Kestrel's, LANTERN's or NULL CHOIR's, at 20%
more credits. Each hub's **Work** shows its own.
Delivered contracts move to **Completed**, greyed, newest first.

### The initiate storyline

LOWLIGHT's jobs, in order (they can't be dropped and don't count toward your six; each pays XP by its kind): kill three
processes in SPRAWL-00 (60 credits and a whole level's XP, level 1 to 2: 690); hand over two Worm code (80 and a quarter of level 2's XP: 620); kill the named process `claimjack`, an elite (one
level above you, never above 4; after two losses it's worn down to v1) (100, level 2's whole XP: 2,480, wick's Old Toolkit); take over any server
you've traced (250 and your first **relay**); recover Halcyon's stolen `claims.db` from an unknown server next to the
one you took (150, a protocol, Tuned or better). Each pays Halcyon rep (+3, +3, +3, +4, +4), so you finish at Contractor.
The board and the Shops open with the turf letter. At level 22 wick writes once more (*crew colours*): take over one
more server (400 credits, +4 Halcyon rep, the **LOWLIGHT Badge** and wick's Old Toolkit rebuilt at your level).

### Floor jobs (arcs.mjs)

Each floor has its own fixed chain of contracts (WoW's zone quests), carrying the storyline on: wick read the claims
ledger, and its trail leads down the floors. A floor's chain opens once you've reached the floor and delivered the ledger
(the initiate storyline done), so wick's *page nine* follows the ledger he read.
One step is open at a time; delivering it brings the next as a letter. Floor jobs never expire, can't be dropped and
don't count toward your six. The words are in `dist/content/contracts.mjs` (`floors`).

| Floor | Chain | From | Steps | Extra letter (after step) |
|---|---|---|---|---|
| 1 The Sprawl | Page nine | wick | named process in SPRAWL-00 · Map · Recover a file · puzzle board · Boss PAGE NINE | — |
| 2 Backhaul | Carrier | LANTERN | Install · Rooms · Past the Tracker · Map without resting · Boss CENTRIFUGE | wick (1), Halcyon Claims (3) |
| 3 The Stacks | Underwriting | Halcyon Claims | Map · Recover a file · Takeover · puzzle board · Boss SHOULDER SURFER | NULL CHOIR (2) |
| 4 Coldline | Cold storage | Kestrel | Rooms · Install · Past the Tracker · Map without resting · Boss NIGHT DESK | wick (2) |
| 5 Deep Core | Static | NULL CHOIR | puzzle board · Recover a file · Rooms · Install · Boss EXIT NODE | wick (2) |
| 6 Kernel Space | Ring zero | wick | Map · Past the Tracker · Takeover · Boss BULKHEAD | Kestrel (3) |
| 7 The Sink | Minutes | Halcyon Claims | Install · Rooms · Recover a file · Map without resting · Boss GOLDEN PARACHUTE | GLASSJAW (2) |
| 8 Bedrock | Bedrock | wick | Map · puzzle board · Past the Tracker · Install · Takeover · lair boss | — |

- **Steps** are the board's contract types with fixed targets, plus three of their own, each counted after the step
  arrived: **Win a puzzle board** on a named server, **Beat the lair boss**, and **Boss**: a named boss in a Core. Until
  each named boss is built, the floor's lair boss stands in: the letter names the boss, the title the stand-in. Its
  challenge line shows on the Core's card, its fall line when it's beaten. Floor 1's (PAGE NINE) waits for level 6 (`lv`);
  a save that got it while RELAY-KING stood in moves it to PAGE NINE's server from level 6.
  Floor 2's (*Carrier*) paces itself the same way: its steps after the Install wait for levels 8, 10, 12 and 13, so
  CENTRIFUGE (14) comes near the cap and the chain has a step every hour or so.
- **The Path** (`arcs.mjs pathOf`), over the map's Contracts: the one thing the story wants next. Its head is the
  floor's flag and the chain's name (*Initiate* for the initiate storyline); under it the steps done (✓, as
  objectives) and the one you're on (▸), which clicks like its tracker row. Steps ahead stay hidden. In turn: the
  initiate's open job, then the first floor whose chain isn't done: its step, *Reach level N* while a step waits for
  your level, or *Find the way down* (the floor's flag hollow; a click shows its exit once you've found one). Its job
  leaves Contracts. A phone shows it in the list sheet. The same flag stands on the server (or exit) its step points at
  on the map; a step on another floor, or a floor down, flags that floor in the floor list instead.
- **Extra letters** come with no job, from someone other than the chain's sender, when their step is delivered.
- **Saves:** a chain finished before it gained a step (floor 1's Boss) opens again at that step.
- **Targets** come from the floor's diagram, so a network always gives the same ones: the landing server, a server along
  the main road (never a rogue or the lair), the first main-road server with a Tracker, or the lair. A target you haven't
  located reads *the server 2 links past ORIN-CACHE-57* until you do. A Past the Tracker step on a server with no
  Tracker becomes a plain recovery.
- **Pay** at your level when the step arrives: credits (40 + 7L up to 120 + 16L by step), Halcyon rep or the
  sender's rep, and contract XP by its kind and size.
- **A pick of three** on a chain's last step and some middle steps: three protocols at your level, each a different
  slot, the first for your class and your subclass's stat: **Custom** on a last step, **Tuned** on a middle one. **Later**
  puts it off; Mail's **Pick your reward** brings it back (`mail take <n>`).
- **In Mail** floor jobs have their own list over Contracts, a row a floor (its number on an amber flag, the sender, the
  title, n/N or **Ready**). Its page is the quest window (the *Transmission*): the chain and why, its steps as a job, the
  step's letter and contract with **Deliver**.

## Factions

Five PvE factions, companies and hacker crews, each with a colour, a mark and a hub (`factions.mjs`). Halcyon is the
first.

| Faction | Kind | Colour | Hub (level) | Allies | Rivals | Chase line |
|---|---|---|---|---|---|---|
| Halcyon Mutual | company | blue | HALCYON-CLEARING-01 (1) | Kestrel | GLASSJAW, NULL CHOIR | Indemnified |
| GLASSJAW | company | magenta | GLASSJAW-ANNEX-07 (8) | — | Halcyon, LANTERN | Off-book |
| Kestrel Underwriting | company | green | KESTREL-DC-NORTH (4) | Halcyon | NULL CHOIR | Bonded |
| LANTERN | hacker crew | orange | LANTERN-RELAY-88 (6) | NULL CHOIR | GLASSJAW | Broadcast |
| NULL CHOIR | hacker crew | rose | NULLCHOIR-SQUAT-13 (12) | LANTERN | Halcyon, Kestrel | Unsigned |

- **Finding the hubs.** When the board opens only Halcyon's hub is on your map. Every other hub's trace grows when you
  locate a server that faction owns (+40%) and when you clear a guard or virus off one (+20%). At 100% it's
  located and `connect <faction>` reaches it. Until then you can't trade there or take its work.
- **Rep** runs 1 to 100 for every faction: four tiers at 1/25/50/75, shown as four pips, each faction naming its own in
  the tooltip (Kestrel's: Prospect, Client, Account, Key account). Nothing drives it under 1, so no hub shuts. It comes
  from contracts the faction posts, receipts you stamp for it, feuds you fight for it and its defence calls you answer
  (*Events*), and never moves on its own. Everyone starts at 10
  (GLASSJAW 5).
- **Ripples:** whatever rep you gain or lose with a faction, its rivals move half the other way and its allies a quarter
  the same way, never under 1, but only those you've **met** (Halcyon, a faction whose hub you've found, or one whose own
  rep you've moved; `metFaction`). A feud has no ripple: it never costs rep with anyone. An offer's pay chips show the
  ripples after the giver's chip (▲ or ▼ on a crossed tier; a faction you haven't met a grey ?); the Contract delivered card shows a row for every
  faction it moved, a crossed tier named; a supply order's Plate a chip for each. A tier up waits at the hub marked New (its tier tag, a
  dot on Shop, the column it opened) until you close its Shop; Shop prices show the list they came off, struck.
- **A hub session:** **Connect** jacks you into the hub's terminal (its banner, one line from whoever answers, changing
  with your rep, and its menu as tokens). Each choice opens a window beside it: **Market**, **Shop** (Shops), **Work**, **Commission**, **Receipts** (at your commission's hub, while you keep one), **Their
  servers**.
- **Faction servers:** about one in eight servers you trace (never your first two, never rogue) belongs to Kestrel,
  GLASSJAW, LANTERN or NULL CHOIR. Taking one over takes it from its owner, at no rep.
- **Receipts** (`receipts.mjs`): every traced server's vault holds one, the frozen trade its Resident orphaned
  (`TRD-79-4250120 · Corvid Exchange → Harrow Street Credit Union · ¤61,900 · 15 Nov 2079 · C+18`, dated in its floor's
  era; floors 1–7 name only the four institutions still trading after the Cascade, Bedrock any of the eight). The takeover
  card shows it, with what the money was for (*a month's rent*), and five stamps: File (Halcyon), Seal (Kestrel), Sell (GLASSJAW), Settle (LANTERN),
  Roll back (NULL CHOIR). A stamp pays +10 rep with its faction (the ripples too) and one receipt toward its piece; 3 make
  a part. No credits. **Later** keeps it in your files, to hand in at your commission's hub (`receipt <id> <faction>`).
  A stamp's ink lands on the receipt in its faction's colour and its next pip fills before the card closes; a full
  tally's part lifts off the stamp and flies to Loadout, its rep rising (the *Then the part*).

## Events (events.mjs)

The net isn't a storyline: things happen on it. From level 3 (a new character: from the turf letter) an **event director** deals one now and then (first 4–8
minutes of logged-on time after level 3, then every 15–30 minutes, never the same kind twice running, at most two up).
Each goes to the pager and to #net; missing one costs nothing. The director rolls its own dice. While a market card
wants a code, its family comes up twice as often (*Markets*, Reacting).

| Event | Where | Lasts | What it is | What you get |
|---|---|---|---|---|
| **Courier** (weight 3) | a traced server | 15 min | LANTERN's courier passes through: *Intercept* it, a fight. From level 10, one in twenty carries a unique you lack, and says which | A Tuned protocol (a Custom one time in four), or that unique |
| **Bounty** (2) | a traced server | 25 min | A named virus two levels above its server (from level 8, REPO MAN) | 80 + 15L credits, +2 Halcyon rep |
| **Hollow Choir** (1) | a traced server, from 10 | 25 min | The boss | Twice the bounty's credits and a Custom protocol |
| **Outbreak** (2) | the net | 30 min | One family surges; a crew's family is its run on the ticker (its code ×0.8 everywhere, *Markets*) | Its kills drop double code |
| **Leak** (1) | a server you've found, not taken | at once | Someone leaks its vault key | You hold the key as you connect |
| **Darknet listing** (0.5) | the net, from 8 | 20 min | A broker lists a native unique from another network, naming it (`event buy <id>`) | It, for 400 + 40L credits and 2 Exploits |
| **Feud** (1) | a traced server, from 8, with two rival hubs located | 20 min | A tug-of-war between two rival factions (the bar drifts 2–5% a minute, never past 20/80 alone). *Pick a side* (`event fight <id> <faction>`): fight the other side's runner (one of the net's runners who works for it, by handle: an elite of its family at your level); each win pushes your side +25% and brings a fresh runner. Your side wins at 100%, or ahead when time runs out | Each win: your side +10 rep. The feud: a **part** of your side's faction piece, one of its goods and your side +6, its allies a quarter of a win and the win (+3). No ripple: a feud never costs rep with anyone |
| **Bounty hunt** (1.5) | a traced server, from 6, two or more traced | 20 min | A named elite that hops to another of your servers every 5 minutes, 3 hops, a level each | 80 + 15L credits ×1, ×1.3, ×1.6, ×2 by hops made, +2 Kestrel rep |
| **Spotter** (1) | HOME, from 6 | 10 min | A spotter watching HOME: *Fight* it | The next invasion comes 2 levels weaker, and you know where from and what kind |
| **Defence call** (1) | a faction server you've found, from 6, at your level + 2 or under | 10 min | Its owner's rival hits it (an elite of the rival's family at the server's level). Ignoring it costs nothing. *Defend* (`event fight <id>`) answers it: beat the invader at its wall before the clock runs out | Held: +6 rep with the owner (the ripples too). Answered and rebooted: −4 with the owner, no ripple. Your commission's calls ×1.5 (+9, −6) |

**An event takes its place's level, never yours.** Your level picks the floor: a fight event lands on a traced server
on your floor at your level + 2 or under (the floor's lowest when none is), at that server's level; a spotter at your
wall takes that lowest level. Off your floor's list, any traced server. Lairs keep their slot's level.

Your network's two favoured cards come up 2.5 times as often, and couriers', bounties' and outbreaks' families follow
its lean. A server with an event wears an amber antenna on the map, drawn in once as it lands while the server throws
two amber rings, with a squelch and two pips (the *Ring*); and its card shows the event as a small panel: a strip
with its icon, name and a ring of time left, then its picture with the action built in (the card's sentence is the
strip's tooltip). An event you're fighting waits for you; losing leaves it up. `developer event [courier|bounty|choir|
outbreak|leak|darknet|feud|hunt|spotter|call]`. The Market shock is retired (the ticker took its place): an old save's
live one ticks out.

### Chains

What you do with an event can deal a **follow-up** (docs/director.md 2): at most 3 pending, one of each kind, each
waiting its delay in logged-on time and then taking a free slot; one not dealt within 3 hours goes quietly. Its card
and pager line carry a chain-link mark. Ignoring a card never starts a chain.

| Cause | Follow-up | Delay | What it is | What you get |
|---|---|---|---|---|
| A **Feud** you won a fight in | **Counter-raid** | 20–40 min | The side you fought sends a runner at a server you've been on (or home). 15 min | 40 + 7.5L credits, +2 rep with your side |
| A **Bounty hunt** that got away | **Returning bounty** | 30–60 min | Back once at the level it got away at (*last chance*). 20 min | What the hunt would have paid then, +2 rep |
| 3 **Couriers** intercepted | **LANTERN's offer** | at once | LANTERN's own courier on one of your servers. 15 min | A Custom protocol, +5 LANTERN rep |
| 15 kills of an **Outbreak**'s family while it's on | **Patient zero** | at once | The outbreak's source, an elite, on one of your servers; kill it and the outbreak ends. 15 min | Two code caches (2 × (12 + level/2)) |
| A **Spotter** killed | the next invasion | its own clock | 2 levels weaker, its kind known | — |

### Blips

Small, quick and cheap (docs/director.md 3): one about every 4–6 minutes of logged-on time from level 3 (a new character: from the first jack out), never the same
kind twice running, at most two up, beside the events (not in their slots), on dice of their own. A blip shows as a
violet spark on its server or room (its line on hover) and a quiet pager line that goes with it. Missing one costs
nothing. `developer blip [cache|flicker|rumour|sighting]`.

| Blip | Where | Lasts | What it is | What you get |
|---|---|---|---|---|
| **Stray cache** | a room you've cleared on one of your servers | 3–6 min | Walk into the room (a live virus there first) | (40 + 12L) / 2 credits and half a vault's code (12 + L/2) as credits, into your pack |
| **Price flicker** | a hub you can trade at | 5 min | One ware ±15%, on the hub's ▲/▼ chip | No fight |
| **Rumour** | a traced server | 2–4 min | Names where the next event lands. It's true: the director deals that card there while it still fits | — |
| **Sighting** | a fight room you've cleared on one of your servers | 4–8 min | Its next virus is a ★ rare spawn, up within 1–4 minutes. Not met in time, it moves on (the room's next virus is ordinary) | A rare spawn's kill |

### Run cards

When you connect to a traced server (not SPRAWL-00, a rogue server, a lair, the farm or a temporary server), the director
deals a **run card** into the run one time in four, from level 3 (a new character: from the first such run), never the same kind twice running and never beside a
rival, on dice of its own (docs/director.md 4, `runcards.mjs`). Its rooms show through the fog; the strip shows how it's
going. Jack out and it ends; missing one costs nothing. A rival's race and a hunter pack's way count as found for the
map's Fit, so the view eases out once to hold them (the *Widen*). `developer runcard [surge|escort|pack|vault]`.

| Card | On the map | What it is | What you get |
|---|---|---|---|
| **Surge room** | a fight room ringed violet, SURGE, a bar | Walk in and waves of the room's family hold it, one fight after another. After 3 kills a guardian (an elite) holds it; beat it and the surge ends. Step back between fights | Each wave: its kill's pay and (40 + 12L) / 3 credits' worth of components; the guardian an elite's |
| **Escort** | a courier at the entry, a violet dotted route, DROP on the farthest room | It walks a room each time you move or wait, never into a room something holds. In a fight in its room or the one it waits to walk into, it's a Backup (*Objectives*) with Integrity 60% of your max Integrity, carried fight to fight. At 0 it's lost | At the drop: a Custom protocol |
| **Hunter pack** | a room ringed red, PACK ×3, a red dashed way to you | An elite of the server's family and 2 runners, starting 3 rooms or more from you (somewhere it can reach you), a room toward you for each of your moves; never into the Core, the entry or a rest room. On you, the fight starts | An elite's kill |
| **Open vault** | the vault through the fog, two hatched red doors closing over it an eighth a move; OPEN VAULT 8 on the strip | Only on a server whose vault is shut. The vault opens with no key for 8 of your moves (walking or waiting), then locks as usual | Twice its files: a second copy of each (a kit rolled again) |

The history (below) lists each, ending *won*, *taken* (a surge you fought in, left), *gone* (the courier lost) or *missed*.

### Quest sites (sites.mjs)

Short-lived servers the director mounts on your floor (docs/sites.md): one up at a time, the first 20–40 minutes of
logged-on time after level 5 (a new character: each kind once its trigger has happened, What opens when), the next 50–70 minutes after one ends, on dice of their own. A site lives off your
network: no invasions, no tracing, no takeover. Gear drops on it as anywhere. Built: the Settlement run, the Rack pull
and a runner's trade, in turn. A runner's trade has no clock and stands beside the others, one at a time.

- **The Settlement run.** (The first one gets a wick tip at its card: the lock, the prize, the cost.) A crew (TOLLGATE, SWARMLINE or PALEMASK; the floor's holder when it's one) bolts a rig
  (`TOLLGATE-RIG-31`) beside a server you've located on your floor, at your level + 2 or under and among the three
  nearest your level, at that server's level. It's locking a living institution's settlement run as it passes that
  server: the Tenements Board on floor 1 (Halcyon's), Harrow Street Credit Union on 2 (LANTERN's), Corvid Exchange on 3
  (Kestrel's), the City Treasury's tax rolls from 4 (Halcyon's).
- **The clock** is the run's, 18–20 minutes of logged-on time. It waits while you fight on the rig.
- **The lock** is an elite of the crew in the rig's Core, open from the start. Break it before the run settles: 3
  Exploits and +12 rep with the institution's faction (with its ripples).
- **The lock lands** when the clock runs out: its trades orphan and the process table goes up 1. Nothing else.
- **Either way the rig unmounts.** On it, you're sent home with your pack banked, as at a jack out.
- **On the map:** threads' hexagon in red with the lock in it and a ring of the time left, a red dashed aim at its
  target; its row on the threat rail. LANTERN reads its trades out on #net. `developer site rig`.
- **The Rack pull.** Kestrel mounts one of Kessler's racks (`KESSLER-RACK-04`) beside a server you've located on your
  floor, chosen as a rig's, for one cycle before it pulls it back to cold storage: 30–35 minutes of logged-on time,
  waiting while you fight on it. Its trades froze two or three layers below the floor (a *C+n* tag on its card).
- **The cage** is its vault, keyed by its guard post as any vault. Open it (or force it): its usual files, then
  15 + level/2 components (Kessler's hardware, a NULL CHOIR supply order's worth), 3 receipts from its era kept for your
  commission, and Kestrel +6 (with its ripples). Its Core stays sealed: nothing to take over.
- **The clock runs out:** Kestrel pulls it back. Nothing lost. Either way it unmounts as a rig does.
- **On the map:** the hexagon in violet with the cold mark and a ring of the time left, a dashed link to the server
  it's mounted beside; its row on the threat rail. Kestrel's desk posts *Rack 4 is out of cold storage until the end of
  this cycle. Its contents are unclaimed.* on #net once you've found its hub. `developer site rack`.
- **A runner's trade.** A runner you've met (helped in a room, beaten as a rival, pulled out of a crash) traces the
  server their frozen trade sits on (`HARROW-LEDGER-22`, named for its payer), beside one of yours on your floor, at
  that server's level. Its card shows the trade as a receipt, an empty slot where their faction's stamp goes; the stamp
  lands once you've won it. No clock: it stays while they're on the net and comes back with them.
- **Its Resident** is open from the start, and they fight beside you in every fight there, as a runner you help
  (standing comes with the trade, not each room); out of a fight they're not in your crew. Beat it: their standing up a tier, a codebase of their faction's you
  don't know, and a lead (a **?** beside the server it's mounted by, traced the rest of the way). Then they stamp it,
  and their own *came through* line for that trade is left out of #net.
- **On the map:** the hexagon in paper white with the receipt in it, their diamond under it and a dashed link to its
  host; its row on the threat rail; their own line on #net (*found it. … could use a hand*). `developer site runner`.

### History

The director's last 20 (events, follow-ups and blips) and how each ended (*up*, *won*, *gone*, *taken*, *missed*,
*came true*) sit under **History** in Comms, a follow-up with its chain mark and cause on hover.

## INIT's table (table.mjs)

One count a save, *process table at N%*, 70 to 95, starting at 81, the schedule page's count (docs/init-table.md). Time logged on fills it, 2 an
hour; nothing moves while you're logged off. Your play empties it: an orphan broken 0.08, a server Mapped 1, an Orphans
contract delivered 2. At 95 LANTERN runs a cancel round: 8 off, a Log line. It never moves a price. A new character's
table, its header count and its orphans wait for *Carrier*'s schedule page (What opens when).

**Orphans** (◌ on the name and the room): a plain fight room's respawn on any server, 1 in 8 between the bands, toward
1 in 3 across Full and 1 in 20 across Clear. **Orphans contracts** (from level 6): break N of them.

Each band grows from its edge to its end:

| | **Full** (88 → 95) | **Clear** (80 → 70) |
|---|---|---|
| Fights | Orphans up to 1 stray in 3; elites bring an orphan add (a weak part, every other cycle) | Orphans down to 1 in 20; ★ rare spawns up to twice as often |
| XP | Orphan kills +25% | Break-ins and Intel +25% |
| Gear | Trash rolls a white or blue up to 1.5× as often | Blue and yellow odds up to ×1.4 on elites, ★ rare spawns and vaults |

The header shows it as *Process table N%*, the whole number rolling when it changes, and a tag after the count while it's in a band (FULL red, CLEAR amber, the band's effects in its tooltip; a phone's label says *Clear band*), sliding out with News on the crossing; one Log line keeps a running tally of the orphans you've broken this session (*3 orphans broken · table −0.24*), replaced in place; its tooltip draws the bar from 70% to 95% with the count's tick, the band's effects as rows, and what fills and empties it.

## The scanner

A shortwave radio (`scanner.mjs`, `scanner-view.mjs`): the calm side activity, with no risk. It lives at the
**Listening Post**, LANTERN's (apart from LANTERN's trading hub): a hub's diamond with an antenna beside HOME on every
floor, "hub · on the air" with an amber ping while a broadcast is up, "hub · quiet" otherwise. **Connect** (or
`connect post`) opens it like a hub's terminal (`ssh <you>@post-07`, instant): LANTERN's line, then **[1] tune** (the
pad in a window beside it), **[2] recordings** (the tape), **[3] log**, **[0] disconnect**.

- **Found** through a thread, **Nine Days Deaf**: the first broadcast on the air outside a fight breaks into the radio
  chatter as numbers, from a LANTERN repeater on a server of yours (traced, no thread, nearest your level; with none
  yet, a later broadcast tries again). Its ! goes on that server. Read the repeater, fight to LANTERN's relay a link or
  two off and restart it, talk to LANTERN there, and the post shows on the map (`s.scanner.found`; already true for a
  save that had the old top-bar radio).
- **On the air.** One station at a time, for 2–3 minutes, then 15–30 minutes quiet (the first 5 minutes into a new
  save). Stations not yet logged come up first, then the ones that still pay. A broadcast starts with a quiet two-tone
  ping once the post is found, never in a fight.
- **Tune** is one pad (rate × phase) under a status line: *lantern-rx* on *post-07*, the signal as 9 cells, and
  the decoder switch (**VOX** numbers, **DATA** pirates, **CW** distress calls). lantern-rx scans the band itself.
  The decoded stream trails along the pad's foot: the station's words, garbled by clarity, LANTERN's sync word
  04 09 09 as ◆◆◆ once the lock is a third full.
  1. **Search.** The pad is dark. Holding the pointer (or touch) carries your light (reach 100 px on a 900 × 562
     pad); it stays where you let go, and the arrow keys move it. The station is a swirl of 72 points, seen only in
     your light, its brightest glinting now and then. Found when its centre is within 90 px and it isn't faded.
  2. **Lock.** Keep your dot's hold ring (30 px) in the cloud: the lock fills in 5 s and drains at 1/8 a second
     outside, at half speed on the wrong decoder (and the stream stays garbled). A faded distress call pauses it.
  3. **Symbols.** The cloud syncs into 8 positions; symbols light there, each with its own time (its ring tightens
     and brightens as it runs out). Click or tap to catch one, or press its direction (an arrow, Q W E A D Z X C, or
     the number pad), held for a long one; too many misses lose the frame.
  4. **Logged** when every symbol is caught (below).
  5. **Lost** when the air window runs out before sync, or the frame is lost: the station signs off, onto the tape.
     **Play back** sits on the pad. A loss costs nothing.
- **The air window** runs along the pad's top from the search's start: the lesser of the kind's window and the
  broadcast's own time left, red in its last 10 s. Closing Tune lets go, with no loss.

| Kind | Decoder | Cloud | Symbols | Each lit | Misses allowed | Air window |
|---|---|---|---|---|---|---|
| Numbers | VOX | sways | 8, one every 0.62 s | 0.9–1.9 s | 3 | 45 s |
| Pirate | DATA | hops every 1.7 s | 9, bursts of 3 (0.16 s apart) every 1.3 s | 0.55–1.1 s | 4 | 40 s |
| Distress | CW | wanders, fades | SOS in order: click a short one, hold a long one 0.5 s; a missed one comes back | 1.5–3 s | 2 | 50 s |

- **Logged.** A catch logs it (its own log, `s.scanner`: counts by kind in Tune, **[3] log** lists each with
  ??? for those not caught) and it signs off 8 s later. A numbers station pays once; a pirate or a distress call pays
  each time it's caught, once a broadcast, and the log keeps its last payoff.
- **The tape.** The post records each broadcast, over the last one (`s.scanner.tape`). Once it's off the air, the
  **On tape** row (in Tune and in **[2] recordings**) shows its station, frequency and age, and **Play back** puts it
  back on the air as long as it ran, to catch as usual: once, and not if it was caught. The schedule keeps its time.

| Kind | Stations | Pays |
|---|---|---|
| Numbers station | 4 | LANTERN's decode, kept in the log: a hit schedule read out to the rival crews |
| Pirate broadcast | 3 | A tip for a hub you've found: one ware's price there moves (Kernel ×1.3 for 20 min, Cipher ×0.75 for 60, Worm ×1.5 for 40), shown on the hub's ▲/▼ chip. Only once you've found a hub |
| Distress call | 3 | A one-off thread on the traced server it names (one with no thread, at most 3 levels over you), its ! on the map |

- **Sound** follows Sound and the Effects volume, and plays only while Tune is open: static that thins as your light
  nears, the station under it, a two-tone when found, a lock tone that climbs with the lock, a note per symbol
  position, a thud for a miss, a chord when logged, a falling burst when lost, a tick in the last 10 s. The
  broadcast's ping plays anywhere but a fight. It runs on the game's audio, through the shared limiter; while Tune is
  open the radio chatter holds and the music dips about 10 dB.

## Home

**Integrity** is your one health bar: your server's and yours on a run. Its max is your power and gear (`maxSignal`,
`serverMax`). Runs spend it, fights at home spend it, invasions chip it, and it rests back at home, 20% of its max a
minute (half that while an invasion is at HOME), offline too. Home never takes the last point: a chip stops at 1, and
losing a home fight leaves you at 1 with the invader still at HOME, as worn as you left it. The top bar's meter (the
server tower) shows it, with a clock to full; its **+** (`restore`) pays for the rest. HOME has no page of
its own: its card on the map is its ring (Integrity inside; an amber arc while an invasion is at HOME, a red road while
one is on its way), the invasion with
**Intercept**, and **Restore**. The top bar's **Materials** button opens your Code and Components.

### Invasions

The servers you've connected to send **invasions** at HOME, **one at a time**, on logged-on time only (`invasion.mjs`;
docs/invasions.md). Nothing stops one but you. On the map it moves in from its server; its card and the top bar say what
it is and what it pays (`invasions` in the terminal).

- **When.** The first sets out 3 minutes after you first connect to a server (a new character: once a server is mapped or taken over); the next 20–30 minutes after the last is
  dealt with.
- **Who.** Half the time your strongest server sends it, otherwise any, a Volatile server counted twice and a Stable
  one half. A virus of that server's family **at its level** (Volatile and an Amplifier +2, a Lockdown −2) and floor
  grade, maybe a strain, maybe mutated (from level 4). The very first is a plain raider.
- **Travel:** 2 minutes from a floor-1 server, a minute more a floor down, times its kind's; half that from Backbone.
- **On the map** (the *Wire*): its road draws itself red from its server to HOME as it sets out, with one far beat; it
  rides the road with its time left over it, toward a red notch on HOME's halo. It docks with one knock, HOME flashing
  red once; then silence.
- **At HOME** it chips 1% of your max Integrity a minute (a run's own bar while you're out), never below 1, each chip a
  red bite off HOME's bar on the map. Left alone 15 minutes it leaves, its bounty
  unpaid, your streak ended, and the next one is scheduled. The card's At HOME bar drains toward that, and the
  map's threat rail counts it down (its bounty in the row's tooltip).
- **Quirks:** a raider, pack or champion carries its server's quirk three times in ten: from a **Hoard** it's Armored
  and pays half again; from a **Nest** it brings a brood (one more virus, two levels under; +1 bounty).

| Kind | Weight | From server lv | What it is | Bounty (points) |
|---|---|---|---|---|
| **Raider** | 30 | 1 | One virus | 2 |
| **Pack** | 16 | 3 | Three of the server's viruses, one fight each | 1 a virus |
| **Pair** | 12 | 4 (two servers) | Two viruses from two of your servers together | 3 |
| **Champion** | 12 | 8 | An elite-grade virus a level over its server, 1.5× a normal one's size, travelling half again as long. Kill it for a **capture** | 5 |

### Bounties, daemons and the streak

- **The bounty** is code of the invader's family: each point pays a **unit** at the invasion's level (4 + level/3). It
  grows by a quarter of its base every minute it sits at HOME, up to three times the base. The card shows it now and the
  most it can grow to (*13 → 34*), and the chance of a daemon.
- **Intercept** (`intercept`, or the button): fight it yourself, on its road or at HOME, a full home kill, one fight a
  virus (a champion is a ★ CHAMPION fight: elite-grade, triple XP). Not from a run. A chip never ends a home fight, and
  nothing chips while you fight.
- **Daemons** drop only from invasions, one roll per invasion stopped (`DAEMON_DROP`): **35%** your kill at HOME,
  **50%** on its road, a **capture** always; each stop without one adds 5%.
- **Streak:** invasions stopped in a row pay 10% more each, up to +50%. One that leaves HOME unpaid ends it. The
  invasion's card shows it as a row under Bounty: a pip a stop and its share.
- **Captures** (a champion you kill): a sure daemon, and 10% (+5% a capture without one) at one of the
  **invasion-only uniques** (Tripwire, Honeynet, Sinkhole), one you lack first; a Listening Post works on them.

### While you're logged off

Nothing invades, travels or chips: an invader on its road or at HOME waits where it was. Every minute away banks
**Rested**.

### Daemons (daemons.mjs)

Small programs that fight beside you; **only invasions drop them**. Forty, eight to each band (lv 1–9, 7–18, 16–28,
26–40, 38–50); each is weak alone. An invasion drops one of its level's band (an earlier band's a quarter of the time)
**at its level**: its number grows with power (Snapshot's share, 4% a level). You hold **one copy of each**: a higher one replaces yours, and the other
scraps for a unit of its family's code.

- **Slots:** 2, +1 at server level 15, 30 and 45; Operators +1. Choose them on the Loadout's **Daemons** tab: your
  **Party** (each slotted daemon with a bar of a fight's first 12 cycles lit where it acts), the **Bench**, and the
  **Roster** of all forty (unfound ones as silhouettes). `daemon list|slot|unslot|swap`.
- **How they act:** on top of your order. A cooldown daemon acts in a fight's first cycle, then every so many cycles; a
  triggered one when its moment comes. Shields and heals land at once; a hit when its step is over. **Daemons never set
  off daemons**, and none jacks you in or out.
- **On the board** each daemon wears its Roster face (still: the Roster's blink stays there): on its chip, on its
  numbers, and on a badge by your bar when it shields you (its name beside it) or acts with no chip on show. As one acts
  on a part a violet streak runs from its chip to it, and the DMN lamp blinks. A catch leads the fight card: its face,
  its level, ▲ its number over yours. A triggered daemon's Roster row says its trigger short (*below half · once*), the
  sentence on hover.

*n* at its band's first and last level:

- **Band 1:** Sweeper (every 4): *n* to the soonest attacker (6–8). Mirror (every 3): *n* to the part you last
  attacked (7–9). Spider (every 5): burns the part you last attacked *n* a cycle for 3 (3). Mender (every 5): heals *n*
  (5–7). Fuzzer (every 6): breaks 1 ◆ on the most armored part, or *n* to the soonest attacker (5–7). Stall (every 7):
  delays the soonest attack a cycle and deals *n* to its part (3–4). Canary (below half, once): shields *n* (9–12).
  Snapshot (below half, once): heals *n*% of your max (5–7%).
- **Band 2:** Cron Job (every 3): *n* to the part winding up a tell, else the soonest attacker (6–8). Watchman (a big
  attack, once): it waits a cycle and its part takes *n* (7–10). Breakpoint (on an interrupt): that part takes *n*
  (10–13). Nudge (every 4): *n* to the part closest to its next tick (7–10). Drain (every 5): *n* to the soonest attacker,
  healing half (7–10). Kindle (every 4): *n* to every burning part (5–7). Airbag (fight start): shields *n* (12–17).
  Crowbar (a part's last ◆ breaks): it takes *n* (10–13).
- **Band 3:** Flare (every 6): Exposes the soonest attacker 2 cycles and deals *n* (8–10). Wiretap (an answered tell):
  shields *n* (16–21). Capacitor (every 5): shields *n* (8–10). Backscatter (your shield takes a hit, once a cycle): the
  attacker takes *n* (6–8). Drill (every 5): *n* through ◆ to the most armored part (10–12). Afterburn (a burn of yours
  ends): its part takes *n* (10–12). Lookout (a tell winds up): its part takes *n* (11–15). Checkpoint (below a quarter,
  once): heals *n* (22–29).
- **Band 4:** Leash (every 2, Exfils): the upload takes a cycle longer and it takes *n* (16–20). Sieve (every 3): *n* to
  every fragment (10–13). Ricochet (your crit, once a cycle): another part takes *n* (10–13). Spite (below half, once):
  the part that hit you takes *n* (32–41). Domino (a break): the soonest attacker takes *n* (18–23). Lightning Rod (a
  charge winds up): shields *n* (20–26). Overseer (every 2): *n* to the soonest attacker (6–8). Reaper (a part below a
  quarter): it takes *n* (16–20).
- **Band 5:** Broadcast (every 4): *n* to every part (7–9). Void (every 8): pushes the soonest attack back a full
  interval and deals *n* (15–18). Pendulum (you fire in a Sync Window): your target takes *n* (17–21). Sledge (every 6):
  breaks 1 ◆ on every armored part, *n* to the rest (10–12). Hot Spare (every 5): heals *n*, or shields at full (12–15).
  Lifeline (a killing blow, once): leaves you at 1 and heals *n* (25–30). Tandem (every 3): *n* to the soonest attacker
  and *n* to your last target (10–12). Guillotine (on an interrupt): every other part takes *n* (12–15).

**Testing** (`?dev`): `developer invade [raider|pack|pair|champion|hoard|nest] [road]`,
`developer integrity <n>`, `developer daemon <id|all> [level]`,
`developer reboot`.

**Switched off:** server memory (`MEMORY.on` false in memory.mjs): every server you find is on your network at once, with
no attaching, detaching or memory pips.

## Social

### People and #net

- **Runners** (runners.mjs, docs/runners.md R1): 8 on a network at once, drawn from its seed out of 60 handles, so each
  new game has its own. They rotate on logged-on time: each stays 2–4 hours, then the next in their slot's queue takes
  over, and they come back later as the same person, standing kept (`castOf`, `leavesAt`). A hire stays while they're
  with you. Known runners who are away drop off the Rail until they're back. Each has a handle, a class
  (and subclass from 10), a level 2 below to 2 above yours, a faction, a temperament (Careful, Steady, Bold), one to
  four traits (shown on their cards; only Known face and Haggler in play yet, and the demo rolls only those) and a trade: a payment frozen on a floor
  one to three below where they work. Rivals, and the runners feuds, defence calls and counter-raids send, are runners
  by handle (R3); one hunting you is the one red (see Rivals).
- **Their loop**, on logged-on time only (nothing moves while you're away): a 6–14 minute cycle on the floor of their
  level: their faction's hub (else the floor's entry), out along the links to a server near their level, work it, and
  back to be paid. A job's outcome is rolled from their level against the server's (Careful +8%, Bold −8%), never
  fought; a crash pulls them out until the next cycle. Every cycle climbs them toward their trade's floor (300–900
  cycles); reaching it, they start on another. They never touch your servers or move a faction. Saved: `s.runners`
  (the logged-on clock, who you know, standing, fee paid, a hire's Integrity, their last two jobs).
- **Their job** (`chooseJob`), picked at the hub from the six servers nearest their level: the code its family writes,
  at what their own hub pays for it now (its condition, a ticker card, a flicker; never your selling or a
  tip you logged), 8% more a level above them, times their odds to a power by temperament (Careful 3, Steady 1, Bold
  0.3), ±10% noise. A cycle first seen on the road keeps the old roll. They read the market and never move it. The
  runner card's Now row shows the code as its amber glyph, why in its tooltip (*Census: LANTERN pays 1.5× for
  it.*); the map tooltip says *for its Worm code*; arriving, their #net line says why.
- **Meeting**: a runner at work on the server you're on fights in one of its live process or elite rooms: a paper-white
  tab with their handle and their Integrity on its chip. Walk in and the card shows their row and line, the standing a win
  pays (+25), and **Help** (`assist`) in place of Engage. They fight beside you at the Integrity they had, take none of the
  XP, and a win raises their standing; the room's card then shows it. Once a job; they never clear your rooms or take
  anything. Helping isn't a solo win.
- **Dead runner rooms** (R3): a runner who crashes on a server on your map marks it (`s.runners.down`, the newest a
  server; gone when they move on). On your next visit one of its live process or elite rooms (never the room a runner
  is fighting in) wears a paper-white tab, a dark skull and their handle. Win it as usual and you pull them out: their
  standing +25, as for Help. The room fights and pays as it would.
- **Standing**: 0–100 in four tiers: Stranger, Known (25), Friend (50), Close (75), each a smaller fee. Drawn as the
  Tier bar, its number and how you met in the tooltip. Known face: half again a raise, and three quarters of the fee.
  On a room won beside them, the bar climbs from where it was: it fills, a crossed tier's name rolls over, and it fills
  again from empty.
- **The runner card**: a diamond on a road, a row of a counted one's list or a Rail row opens it beside them
  (where it last was when the map doesn't draw them). Its head (the *Badge*): their ASCII bust (from the handle), faction,
  handle, class and level, and the Tier bar; hovering a diamond shows the Badge alone. Then Traits (temperament first), Now (→ a server and its time, or
  Busy with when they're free), After (their trade), **Leaves** (a ring of their stay draining, the minutes left and
  about when they're back: runners take turns on the net, on logged-on time); their latest #net line; **Hire**, off with the reason (or the
  clock) until you can, the fee on it (a bar along its foot filling to what you have while you're short).
- **Hiring** (`hire <runner> [preset]`, anyone on your net, three at most; a new character once a runner you helped has offered, an older save from level 5): the crew card shows Pay as two
  icons, a fee once (20 credits a level, a quarter more a trait and a ★; a Stranger ×2, Known ×1.5, Friend ×1, Close
  ×0.75) and a cut of the credits each run banks (10%; Haggler
  half, ★ a quarter), and their bar as preset tiles (their subclass's shipped presets). Hired, they're crew (violet),
  level with you, and come on every run; `crew kick <name>` (or the × on their card in the crew column) lets them go, and hiring again costs no fee.
- **A hire's Integrity** carries from fight to fight and run to run (a share of their max, refilling over 10 minutes of
  logged-on time). At 0 they disconnect (*Integrity's going. I'm out.*) and are Busy until full. If you drop to 0 you both
  jack out, the hire at whatever Integrity they had. On a server's rooms map a hire is a paper-white tab beside YOU,
  their Integrity under it, and a **With you** row on the card of the room you're in.
- **On the map**: no mark under a place: you meet the runners there in its rooms (a rival, hunting you, keeps a red
  diamond under it). A runner on the road between two places you've revealed is a hollow diamond of their own,
  gliding along it (runners bunched on one road share one hollow diamond with their count, which opens the list) (`mapmotion.mjs` `runRunners`, `runners-view.mjs` `roadLeft`). A mark never sits on a node or a
  name: under its place if that's clear, else the nearest clear spot round it (`clearSpot`), and a road's stops short
  of the places at its ends (`roadSpot`); your crew isn't drawn. A lone diamond's tooltip says who and what they're
  doing, and a click opens their card. A counted one on a road names who's there, and a click opens the list beside it
  (handle, class and level; again, or ×, shuts it); a row opens that runner's card. The picked runner has their own mark and leaves the count.
- **Revealed** (`runners.mjs` `revealed`, `inSight`): a located server, SPRAWL-00 or an up-link, a hub you've found, an
  exit on your map. A `?` isn't. A runner under a `?`, at a server or hub off your map, or on a road with an unrevealed
  end isn't drawn; they appear once you locate the server.
- **The Rail** (a phone's sheet only; the desktop map has none, the diamonds do its job): the runners you know (heard on #net, or met), last heard first, six at most:
  handle, class and level, where (`→` a server on the road; a server you haven't located is only its floor, `F1`, and
  *a server on floor 1* in the tooltip and on the card). Its head folds the section away (kept per browser). Click
  one (or a diamond) to pick it: its handle, a dotted route through the servers passed (back to the first unrevealed
  one), a dashed ring where it's heading (a revealed place only), and its card. Again to drop it. A picked runner out
  of sight has no mark; their card sits where it last was.
- **People**: the people button on the top bar (how many are on; violet when a friend is) opens **Friends** and
  **Online**: handle, class and level, where. On a network that's your friends, your consortium's members and your crew
  (the other runners are on the map);
  a save with no network seed keeps the old simulated pool behind `?dev` `online sim`. `friend add|remove <handle>`,
  `friends`, `who`. SPRAWL-00 is shared: `ls` and arriving in a room say who else is there. A runner between jobs there
  (`sprawlSpot`) takes one stray room a cycle (never the Core) and fights its stray while it's live, never to the end:
  their tab and Integrity on its chip and **Help**, as on a server. With the stray down, once you've helped them that
  cycle, or crashed or on the road, they stand at the entry: a paper-white tab with their handle (*+1* for more);
  walking in, you've met them (no standing).
- **#net** (channel.mjs), the net talking to itself like WoW's General chat. Its latest line sits over the prompt; click
  it for the drawer. `say <text>` (or `'text`) posts, up to 120 characters; `channel off|on` mutes it. Every line comes
  from real game state: the director's events and how they end, faction contacts speaking for their side after a feud
  (never at you), your feats (a unique found, a title, every tenth level), and runners telling their real turns (a server
  cleared, a crash, pay, a trade reached), chatting from what they're doing and reacting to you. A line every 20–90 seconds of logged-on time; the last 80 stay on the save. It never
  touches the pager and rolls its own dice.
  - **A chat room.** A reply sits under the line it answers (the *Threads*: ↳, when that line is one of the last 8).
    A runner coming on or going off gets a quiet line (*kesh is on · Bastion 14*), and a hello or goodbye under it; one
    at Known greets you by name. After a crash someone asks what happened and they say (the server and its level); a
    trade reached gets its congratulations. A world event (an outbreak, a feud, a bounty, a hunt, the choir) brings up
    to 3 runners in a few seconds and the next line soon after. A runner you won a room with thanks you.
  - **Talking to them** (`TALK`). A line you say may get an answer under it, from the runner you named (most times) or
    from someone online it suits, always from real state: *where* (their real place), a ware and *sell* or *buy* (the
    best price at the hubs you've found), a unique's name (its source and level, from a runner at that level), a boss
    (its tip, from a runner at its level), *lfg* or *need a ‹class›* (one of that class, free and where, or busy and
    where), *level*, *what are you after* (their trade), *news* (a live event, else quiet), thanks, gg, hello, bye, lol,
    and rudeness (a cold shoulder). The first topic that matches answers; anything else, a question gets a shrug now
    and then.
  - **Calls.** A runner stuck on a stray in SPRAWL-00 asks for a class, half the time yours. While you fit and they're
    still fighting it, the line carries **Help ›** (`channel help <handle>`): you post *omw*, they answer with the room,
    and their stray holds until you walk in, as on the map.
  - **The drawer:** online and talking (spoke in the last 5 minutes) in its head, a NEW rule where you stopped reading,
    *‹handle› is typing...* for a line due within 4 seconds. Runners' handles are paper white, yours teal.

### Profile: finger (profile.mjs)

`finger` (or your handle on the top bar) shows your card; `finger <handle>` theirs. The card is a **NET ID badge**: an
amber NET ID strip; the **banner** (4 rows of 24) framed as its photo, the **handle** in teal, the **title** in amber and
the **plan** as a quiet quote; then **Classes**, **Gear** (your best pieces as glyphs), **Marks** (each faction you've
met, its tier as pips), **Stickers** and **Achievements** (your points and three pinned or latest); a bar code drawn
from the handle and when you've been on since. Explanations are tooltips.

- **Your editor:** **Banner** (12 presets, 6 more from achievements, or draw your own in plain characters; `banner
  <name>`), **Title** (one you've earned; `title <name>`, `title off`), **Plan** (60 characters; `plan <text>`).
- **Titles and stickers** are achievements' rewards (below), kept for good. Up to four stickers go on the monitor's
  casing.

### Achievements (achievements.mjs)

What you've done, kept for good, WoW style: **105 achievements, 1,920 points** (5, 10, 25 or 50 each) in eight
categories. Every cosmetic reward comes from one: titles, stickers, banners, monitor colors, window districts, desk
props, boots, prompts, cursors and the house's furniture. None changes a number.

- **Checked cheaply:** every second, only the ones not yet earned, each a look at state the game already keeps; what
  only a fight knows is noted as the fight ends. A loss counts for nothing. Nothing is time-limited or missable.
- **Earning one** is a quiet pager line and a #net line naming it (and the title it brings), and a sound that grows
  with its points. The line shows what it brought as chips, which fly to the Rig tab: Rig counts them **New**, and
  each of its tabs its own, until you open that tab.
- **The page:** Rig → **Achievements** (`achievements`): the categories down the left with their bars, *Summary*
  first; each achievement's points on a medal, its bar while under way, what it brings shown as itself, and once earned
  the date and **Pin** (up to three on your card; `achieve pin|unpin <name>`). Its rule shows under its name. Four are
  **hidden** (*???* and a hint).
- An older save gets what it has already done on load, quietly, in one pager line.

| Category | Achievements (points): deed → reward |
|---|---|
| Combat (19) | Process Killer (10): win 100 fights → casing Beige box, Car on blocks. Long Uptime (10): win a fight of 20+ cycles → title *the Patient*, boot POST, desk prop Coffee mug. Big Game (10): beat 25 elites. Uncrowned (10): beat RELAY-KING → *Uncrowner*, Relay throne. Repossessed (10): beat REPO MAN → *Repossessor*, Repossessed armchair. Heat Death (10): beat HEATSINK → Hashboard heater. Hot Wallet (10): beat COLDWALLET → Cold-safe planter. Dead Air (25, hidden): silence the HOLLOW CHOIR → *of the Last Note*. Every Crown (25): beat RELAY-KING, REPO MAN and the farm's three → banner Crown, window Tar Beach. **Lairs:** Lair-born (10): beat a lair boss → *Lair-born*; then 10 each for each of the nine lair bosses → its sticker |
| Exploration (17) | Cartographer (5): Map a server → cursor Underline, Milk-crate desk. Bloodhound (25): trace 100 servers → Mystery toilet. Squatter's Rights (25): play for 100 hours → the cat. **Boards:** Plate Spinner (10), Contained (10): win Juggle / Quarantine 25 times → CRT aquarium / Quarantine lamp. Mapper (25): Map 20 → *Mapper*, window The Stacks. Change of Hands (10), Landlord (25): take over 1 / 10 servers → Mailbox / TO LET sign. Five Points (10): find every hub → desk prop Keycard. Loose Ends (10): finish 5 threads → Washing line. **Floors:** reach floors 2 to 8 → stickers F2–F8 (Down the Line also window Backhaul; Core Sample, floor 5, *Deepwalker*; Rock Bottom, floor 8, 50 points and casing Matte black) |
| Collection (26) | Full Page (10): fill an entry in the collection log → *the Thorough*. Family Album (25): Ransomware's, Worm's or Ghostroot's → sticker. Floor Plan (25): a floor's → sticker. Gold Star (5): find a unique. Collector (25): find 25 → *Collector*, desk prop Floppy stack. Curator (50): find 100 → banner Vault door. Assembled (10): assemble a faction piece → *the Assembler*. Five of a Kind (50): all five. Matched (10): complete a set → *the Matched*, prompt Titled. **Sets:** complete each general set → its sticker (10; Mesh, Deep Archive and Bedrock 25) |
| Factions (10) | Reach each faction's top tier (25 each) → *of Halcyon* (and so on), its sticker, its monitor color, its boot and the Root prompt (On the Integrity also window Coldline; Preferred Customer also Claims cabinet, Cantor Choir pew). Clocked In (5): finish a LOWLIGHT job → Crew couch. Courier's Bane (10): intercept 10 couriers → Courier's bike. Tracker (10): collect 5 bounty hunts. Feudbreaker (25): win 5 feuds. On Retainer (10): deliver 25 contracts |
| Classes (14) | Specialist (5): pick a subclass → prompt Two-line. Polyglot (25): all four classes to 10. Each class to 50 (50 each) → *the Hammer*, *the Wall*, *the Quiet*, *the Conductor*. **Mastery:** Second Nature (10): an ability at Mastery 3 → sticker Mastery 3; Muscle Memory (25): five → *the Virtuoso*; First Principles (25): Bash, Ban, Poke and Ping → banner Key one; Full Repertoire (50): key 1, the core and a whole subclass line → sticker Repertoire. **Tier sets:** complete each (25) → its sticker |
| Daemons (5) | Daemon Farm (10): find 10 → cursor Beam. Pandemonium (50): find all → banner Pandemonium. Full House (10): slot 4 at once. Background Process (10): daemons act 500 times. Unattended (10): win a fight in which they act 10 times |
| Co-op (5) | Party Line (5), Full Stack (10): win with a crewmate / a crew of 3 beside you (Party Line → Oil-drum grill). Drop-in (10): win a fight a consortium member dropped into. Farmhand (25): beat the farm's three → *Farmhand*. On the Grid (25): a consortium of 12 servers → banner The grid |
| Feats (9) | Untouchable (10): win 8+ cycles without damage → casing Smoked, desk prop Cactus. Short Circuit (10): interrupt 3 moves in a fight → prompt Arrow. Open Book (25): read every tell in a fight of 4+. Chain Reaction (25, hidden): break every part of a 3+ part virus in one cycle → sticker Chain. Zero Exceptions (25): win with a routine of yours that never threw → sticker 0 exceptions, prompt Lambda, desk prop Rubber duck. Lone Wolf (25): beat an elite with no crew beside you → sticker Solo. No Rest (25): Map a server on a visit you never rest → boot Minimal. By a Thread (10, hidden): win under 5% Integrity → sticker <5%, boot Corrupted, desk prop Lucky die. Hang In There (25, hidden): win on 1 Integrity → HANG IN THERE |

`developer achieve <id|all|reset>` (developer mode).

### Your house (house.mjs)

Rig → **House** (`house`): a cutaway of a tenement, floors stacked, a lot beside it, and ASCII furniture to put in
it. Cosmetic only (docs/house.md).

- **Floors** open with achievement points: the street floor and the roof from the start, then the Loft (50), the
  Cellar (200), the Shack on the roof, its right part a terrace (450), the Bunker (800) and the Subnet (1,200). The next
  floor is a dotted box where it will go, filling from the floor up as your points come, the count in its corner; its tooltip says the points. A floor opened since the House last showed draws itself in, a line at a time. A floor opening is one quiet pager line.
- **The lot:** 32 columns of gravel west of the street floor, fenced, open from the start; east is the pavement, where
  nothing goes. Yard pieces stand only in the lot; a floor piece can go out too, a wall piece can't.
- **Furniture:** 20 pieces (6 for the yard), each from an achievement (the bare mattress is yours from the start, already out). The
  picker shows a tile a piece with the count; one not yet yours is the real piece, faint, *???* and what brings it.
- **Placing:** drag a tile or a placed piece onto a spot (onto the picker puts it away), or click it, then a spot: the piece stands on that floor under the pointer, a wall piece hangs on its back
  wall (never on the terrace). Nothing overlaps another piece, a window or the ladder. Click a placed piece to pick it
  up; Esc puts it back; its tile clicked again puts it away. `house place <piece> <floor> <x>`, `house store <piece>`.

### Consortium (consortium.mjs)

Hackers who merged their servers (simulated members for now). Everyone keeps their own home server; merging runs a
**trunk line** between them, so every member can reach every member's servers.

- **Joining.** `consortium create <name>`, `consortium invite <handle>`; while you're in none someone now and then
  invites you (`consortium accept|decline`; invites lapse after 10 minutes). Only the founder kicks. `consortium leave`
  cuts the line; you lose nothing of your own.
- **The map** gets a consortium view: your home in the middle, a trunk line to each member's home, their servers
  branching off. Each member's network has its own signature and lair.
- **Members' servers:** connect like your own; fights, files and drops are yours. A member's vault doesn't take the
  server over. Their caches come back 20 minutes after your last run there.
- **Shared ground:** members online spend time on shared servers and join a fight in a room they're in (up to three
  alongside you, counting your crew), each with their own loot. **A drop-in's XP is by damage:** a member takes the
  share of the kill's XP matching the share of its health they took off.
- **The Consortium page** (a top tab while you're in one): **Needs you** (a card per alert, one button each), the
  members and the size ladder.
- Raids on members' walls stay off until real players share a network.

| Servers merged | Tier | Bonus |
|---|---|---|
| 3 | Linked | +10% components on members' servers |
| 5 | Mesh | Invasion bounties doubled |
| 8 | Backbone | A trunk rogue server (a Pit at your level) opens |
| 12 | Grid | +1 socket room on every server |

### Co-op, simulated (crew.mjs)

Crews of up to three are hired runners (Social, above; `crew kick <name>`), or, in developer mode, `crew sim
<classes>` adds bot crewmates from level 5 (`crew`, `crew off`). Home fights stay solo.

- **A crewmate** plays its class at its own level with its own Integrity (a runner in Tuned gear with their talents; a sim bot in Stock), carried fight to fight through a run; one that
  went down comes back at 25% for the next fight. The same planner the balance scripts use plays it.
- **On a run** crewmates start **linked** (they follow you). The crew column (its ▾ folds it to a strip) shows each one's Integrity, how it moves
  (*with you*, *leading*, *solo*) and its controls: **Unlink** (`split <name|all>`: it wanders rooms nothing holds),
  **Go to** (`goto`), **Link** (`link`: you follow it), **Regroup**. Only crewmates in the fight's room fight it.
- **Each cycle** everyone acts (you, then the crew), then the virus. Commands go by what they do: armor strippers
  first, then debuffs, then damage (ties: you first); `last` sends yours to the back. Turns play out one at a time on
  screen. Statuses are shared.
- **A damage attack lands on everyone**, each in full (its chip says → all); encryption, scrambles and fragments stay
  on you. **Threat:** a Bastion's Firewall in a crew draws every attack for 3 cycles (→ nyx). **Healer:** `patch <name>`
  heals a crewmate.
- **MMO, not ARPG:** a normal virus gets +20% Integrity a player (`CREW.hpPer`), a boss +80%, an elite +5%; its hits
  stay their solo size. **Kill XP is split**, plus 10% a player (`PARTY_XP`: a pair 55% each, a four 32.5%). Drops
  stay personal; rewards are yours.
- **Elites** (tagged ELITE in a fight; a third of a Pit's rooms, and the trunk server, and every elite room): ×1.65 Integrity, ×0.62
  damage, one more ◆ and a clash (`ELITE`; Fights), only +5% a player. A champion, a feud and the farm's packs size
  their own Integrity, keep ×1.3 damage and roll no clash. Three times the XP, three drop rolls, never less than a blue, 8% a
  unique. Never in the way of anything you need.
- A crewmate at 0 Integrity is down for the fight (a hired runner disconnects after it); you going down ends it (in co-op, only once every player is down). Their abilities sound at half your level, two a batch at most, and never on your beat.

### Co-op, peer to peer (coop.mjs)

Two players, two saves, no server; developer mode while it's a prototype (docs/coop.md).

- **Starting:** `coop` (or *Open Co-op* on Settings → **Dev**, with `?dev`). *Host* shows a room code for a tab in the
  same browser; for another machine, invite and reply codes are pasted across. `coop host`, `coop join <code>`, `coop leave`.
- **Who runs what:** the host's game runs the world (their network, run and fights); the guest's sends its character
  (class, level, bar, talents, gear, daemons, routines, research) and commands. Nothing else crosses; the handle is the
  only name. The guest fights as the host's crewmate, so the crew rules hold. The guest's own home and mail stay theirs.
- **Cycles** turn when everyone has a command in, or the timer runs out. Only the host can jack out, pause or change
  speed. **Rooms:** the host leads; a cache the host takes pays the guest a share rolled on the guest's dice.
- **Go to <guest>'s network** (`coop swap`, out of a run) hands hosting over on the same link.
- **Rewards:** each player's game pays them on their own save. A guest who drops is played by the planner to the end of
  that fight; a host who drops sends the guest home.
- **Down:** no battle rez. A player at 0 sits out the rest of the fight and comes back at 25% for the next, the host too.
  The fight and the run end only when every player is down: a disconnect for everyone, each player home at 1 with what
  their visit paid.
- **The visit:** the host's jack out ends everyone's; a host who drops counts as a jack out for the guest. Each player
  brings their own Integrity and writes it back to their own server on jack out. **Warm cache:** one count for the
  crew; each player gets its bonus on their own XP and drop rolls with its extra XP held for everyone until the host's visit ends: paid on a jack out (a guest leaving counts as one,
  out of a fight), lost when every player goes down or a guest leaves mid-fight. The Pack is personal.

## The screen

How it looks is docs/ui.md; these are the rules the player meets.

### No explanations on screen

Screens carry names, numbers and state, never how-to text. Rules live in **hovers** (every stat, tag, skill, talent,
mutation and wall band shows its rule, in WoW's tooltip grammar) and in **first-time tips**: the first time something
is on screen, a small tip points at it and says how it works, once, one at a time. **wick** narrates every tip in his
own lowercase, in a small Transmission: his face, *INCOMING · LOWLIGHT*, his line. The
opening map has one tip: click SPRAWL-00, then Connect. Connecting reads it, shown or not. So does any tip once you do what it teaches (a class tab, Toolkit, Load, Restore, Mail, the pager, a hub's line: tips.mjs `seenBy`). A tip never covers what it
points at or the button it names (app.js `placeTip`: under or over its thing, beside it, then a corner; a tip's `clear`
lists the buttons), nor a phone's tab bar; on a phone it drops wick's face, says tap for click, and swaps a line that names keys for its `touch` line (tips.mjs). A transmission there drops its key hints, and a tapped card on the board (a part, a tell) shuts on the next tap or when the spoils, a tip or the level-up come up. Your server's tip waits for the first intrusion, a ?'s for the first trace on one.

**Pacing** (tips.mjs `paceOf`). A map, room or menu tip shows at most once a screen visit, and 2 minutes after the last
one closed, and none while a room's virus card is up. A tip only opens with no card up (a transmission, No carrier, a
journal, the finish, an offer), and a transmission that arrives closes it. In a live fight only fight tips show. A fight tip about what the fight opened with shows only while it's paused (a room fight opens paused until
your first order), one a fight; your first fight's is one tip you step through (the timeline, your skills, the
interrupt's ticks, armor, the Sync Window if one is up); the steps you saw stay seen when the fight ends. It docks flat and wide in the board's empty floor under the parts (the *Dock*), clear of the keys, the picture and
the log, so it can stay up as you fight. What lands mid-fight (the first Sync Window, a spent tick or an effect on you from
your second fight on, a patch, a miss) pauses it. Mail's and the Codex's tips wait till you're home; the Codex's comes first, home from the run that decoded your first part. The level tip skips the pacing (it comes as your first level-up closes), and so do Restore's, your Integrity running low on a run, your first protocol's steps (Loadout, its tab, Load), and a hub's market, taught in two stepped tips as your clicks open its parts (rows, ▲/▼, the news; then a ware's slider, preview and Go). A part's, a virus's, a mutation's or a quirk's own rule gets no tip: its tag's hover teaches it.
The rooms tour skips the pacing. **Turn tips off** on any tip or the Settings page; **Replay tips** shows
them again.

Your first server's room map gets a short **rooms tour**, a step at a time (walk, engage or Help, jack out after the
first win whatever came before, counted 1/3 to 3/3; a cache, the hunter and the rest room as you meet them, uncounted). Until it's done no
runner fights in a room beside SPRAWL-00's entry (runners.mjs `SPRAWL_RING1`), so its first room has an Engage. Later tips meet the vault, the Core, an elite room, a thread, a
rival, your Integrity running low, a boss's ♛, an elite's clash, a fight's lever (from level 6), an objective and your
program (level 5).
The log and terminal still say what happened, in a line; they don't teach.

### The pager

World events land as pings (`pager.mjs`, `pings.mjs`). A **page** is a line you can act on (a
threat, a world event, a contract ready, an offer, a letter, a thread, wick's lead, an invite); everything else is
**news** (pay, the retainer, rep, restocks, finds, a blocked invasion, titles), gone 10 minutes after it came in.
A page stays while it's true, an hour at most; the same news again replaces the old line.

- **The ping log** (desktop): frameless lines, an icon and one short sentence each, newest at the bottom, five at most,
  the older fading in steps; names amber, red on a threat, yours teal. In the map's left column under Contracts; on a
  server's rooms map over its lower-left corner; on other pages above the prompt (in a fight, threats only). A plain line fades after 30 s; a threat, a contract to turn
  in, an unread letter and an invite stay until dealt with. Its tooltip: the name, the line, ▸ what a click does.
  A threat sweeps once for each new fact (an invasion sets out, is halfway, lands; its time left on the line, changing
  in place) and wears a red dot until you look; nothing nags on a clock. **One click** does the page's thing (**Deliver**, **Read**, **Jack in**, **Show**…); mid-fight or on a run, anything that would start a
  fight shows you where it is instead. A page that takes on a task (an offer, a world event's fight) shows its quest
  first, in the quest window's look, with **Take** (or **Intercept**, **Hunt**…) and **Cancel**.
  A page with a place on the map whose click does something else (an offer, a courier) has an **eye** after it: **Show on map**.
- **On a phone, the lamp** (in the strip, with the count): dark with nothing to do, lit while pages wait, flashing once with each new fact, red for a threat; click it for
  **Comms** (the pages, then the news folded under **News**, then the director's **History**).
- **Sound:** a new page chirps (an invasion's are heard as its far beat and knock instead); a letter and a contract ready
  play News (a contract ready even mid-fight), an offer News a step quieter. A breach marks the Integrity meter BREACH.

### Settings

On the **Settings** page, a slider for a setting with steps and a checkbox for one that is on or off: **Sound** (one
card, a slider a bus: Master over a hairline, then Music, Radio, Ambience, Places, Effects, each with a mute key, a
speaker struck through when off; Master's is Sound. Master moves everything at once; Radio carries the stray chatter,
LANTERN's broadcasts and Tune's station), **Options** (speed: relaxed 12 s, normal 8 s, fast 5 s a cycle; UI scale;
**Cues**, the ways a program's cue reaches you while it plays: Sound, Flash (the screen's edge glints once, red for a
tell or low Integrity, amber for a drop), Buzz; the cues run while any key is on; vibration on touch screens that have it (one pattern at a time, the biggest moment's: an act break, a boss down, a win, a break, a crit, a hit; the cycle's tick only alone), tips,
#net) and **Graphics**. Nothing plays before your first
click or key. With `?dev` a **Dev** tab adds co-op, pace, a sound
test, the wire, fight reports and the log (`logs` opens it).

**Fullscreen:** the corners at the top bar's right end fill the screen with the game, the browser hidden; Esc leaves. A
desktop only, where the browser allows it (not an iPhone).

- **Sound** is recorded CC0 samples and a little synthesis in an old-hardware palette (`dist/sfx/CREDITS.md`), with a
  quiet room tone under it. **Abilities:** each ability has a sound of its own, timed to its effect: it starts as it
  leaves the key and lands with the number, in place of the hit's shared voice (the flash and the buzz stay). With
  Screen effects off or Motion off it plays on the number's beat. A mastered ability adds a layer a tier; the break
  that wins a fight adds your class's flourish over the break's sound. Burn ticks and breaks are as they were.
  **The virus's attacks:** each has a sound of its own too, from its chip's strike (a part with no theme: the lash):
  it starts as the chip goes off and lands with the strike and the number, which waits for it. A charge and a boss's
  beat add a layer; a blocked or evaded one glances or passes; Encrypt, Scramble, Replicate, Patch, a seal and a cast
  have theirs. One sound an attack a batch, the biggest hit loudest. Each chip strikes at its own hit, a step before
  the board turns for all but the last. **Places:** each floor and hub has its own quiet bed, and each virus family a sound under
  its fights, adding its attack and break sounds. A bed never repeats: it plays as 5 to 9 s crossfaded grains from
  anywhere in its loop, cut on its own beat where it has one.
- **A beat apart:** two voices on one moment take turns, the later a beat (250 ms, cues.mjs `BEAT`) behind: a threat's
  step behind yours, the pager behind a world event's ring, a win or a payout's Coins, Pack behind a Banked jack out's
  Hang-up; Mapped's voices a beat apart in their order; what a boss's entrance says after its Toll lands; YOURS after
  the opening Sweep; a first launch's home track once the Trailer has rung out.
- **One sound per meaning** (docs/sound-map.md): your change took, you learned something, it went into your pack, act
  now, a little extra, you're whole again, something opened up, long work finished. A drop sounds by its rarity, a
  payout as coins when the money lands, an achievement by its points. An announced tell beats as it locks on, quickens
  to its cycle, and lands or lets go when you call it off; other warnings keep the beep. A floor change on the map
  sounds its depth; a step into a room is the lift's line in small, in the floor's material. Enter catches a relay. What
  BLACKBOX reads onto the map (a relay's ping, the Core unsealing, a server read in) is heard quietly, under the
  fights. NO CARRIER has its static, the Reboot its own sound, the card one soft knock. A first launch's power-up is heard.
- **Music:** a track on your server and another on a run; one that comes back picks up where it left off, and the
  home track loops on a crossfade. On the Sprawl, at home and on a run, a piece of its own plays instead, synthesized live: a slow arpeggio over a pad and a deep
  bass, as if through a wall. Deeper, the run track plays through its floor's room: a duct's echo on Backhaul, a
  cistern in the Sink, thin and dry on Kernel Space, Coldline's and Bedrock's old hardware. Each virus family's fights
  have their own theme (dark, gritty industrial synthwave, synthesized live), and floors 1 to 4's bosses theirs, built
  on the boss's motif and developed act by act. On the Sprawl's servers a Ransomware, Worm or Ghostroot fight plays Far
  away woken instead: it starts as Far away and, as the virus breaks, its wall lifts and the virus's layers come in. The boot takes the track down as the theme swells in, its bar 1
  landing with the board (a boss's after act 1's opening strip, which it holds through). A theme builds as the virus breaks and plays in a 32-bar form (A, A revoiced, B on its bars
  reordered, half time when hot, a break and a turn) with fills from its own drums, so it never comes back whole. A
  boss's act break cuts the groove under the strip; each act starts on bar 1, a semitone higher. On the win the drums
  stop, the last chord hangs over the spoils, and the track comes back under it from where it was. The losing hit
  cuts the music; it stays silent through NO CARRIER's static. Under a quarter of your bar the theme thins (its top
  closes, a little quieter) until you're back over. Themes play a little under the track, on the Music slider. A fight
  with no theme (Exfil, Crawler, ICE) keeps the track that was playing. Each faction's hub plays its own piece in place
  of the track, its bed under it: Halcyon's *Actuary*, GLASSJAW's *Sealed bid*, Kestrel's *Rent roll*, LANTERN's *Every
  name*, NULL CHOIR's *Next floor*.
- **Radio:** the band carries where you are: LANTERN's numbers at home, the server's handshakes on a run, a rival
  crew's chatter and callsign while it races you (more often, and nearer, as it gains), a signal breaking up two rooms
  from the boss, a jamming burst at its door, nothing through the boss fight, LANTERN counting again after it falls.
  Other fights keep a transmission now and then. Halcyon's first transmission opens a line under the pager, a data
  warble climbing with the decode bar, and locks on Halcyon's logo.
- **Graphics** (graphics.mjs): a preset (`graphics auto|quality|balanced|performance`) over the rows that cost looks,
  and the screen's own (Motion, CRT effects, Casing, Window, Grain, the Screen effects' parts). **Auto** reads
  the device on every load: a desktop plays Quality, a phone Balanced. Changing a row by hand (`graphics virus
  full|slow|still`, `graphics dissolve all|fewer|fade`, `graphics ambient|chips|tether on|off`, `screen fx <level>`)
  makes it Custom. Motion off and reduced motion still everything, whatever the rows say.

  | Row | Quality | Balanced | Performance |
  |---|---|---|---|
  | Virus picture (frames a second) | Full (25) | Slow (8) | Still |
  | Part dissolve | All bits | Fewer (a third) | Fade |
  | Screen effects | Medium | Medium | Subtle |
  | Ambient motion (the maps, the backdrop's drift, the CRT's roll) | on | on | off |
  | Effects a cycle early | on | on | off (Now only) |
  | Tether glow pulses | on | off (steady) | off |
  | Brews (an armed key plays its skill's brew; off, it just lights) | on | off | off |
- **UI scale** (Settings, `ui scale <auto|80–160>`, 100% by default) draws the whole screen larger or smaller. Past
  where the screen stays 1700px wide in its own pixels (the slider's dashes) it takes a narrower layout to grow, as in
  a smaller window: the top bar can run to two rows. **Auto** sizes it to 1800px, no further than fits.
- **Flashing** (beside Motion): off, NO CARRIER fades in and holds its word steady, the window's lightning rises and
  falls once, and a big hit's tear fades once. Motion is untouched.
- **On a phone** (up to 600 px wide, or 500 px tall on a touch screen) the top bar is one strip (the pager's lamp and
  its count, Integrity, the process table, credits, Materials as a crate; under 360 px credits as a coin; none in a fight) and the pages are a tab bar at the bottom: Map (a fight, run
  or breach in its place while there is one, a red dot while you're away), Mail, Loadout, Server, **More** (your Net
  ID card, Codex, Rig, Settings, the command line). The prompt shows only from More's **>_**; in a fight it never takes
  the focus. A tap on anything with a rule shows its card in a sheet; a long press on a button shows its card without
  firing it. Under 480 px the board shows Now, +1 and +2 and the tray is three wide: tap a skill to pick it, tap again
  to fire.
- **The maps on a phone.** The map fills the screen between the strip and the tab bar; pinch to zoom, a double tap
  on the ground zooms in there or back out, one finger pans. The floors are one row. Under them a row of chips: red for
  what's coming (its count and the soonest timer), amber for contracts under way, a green ✓ for the ones to turn in. A
  tap opens the list. A tap on a server brings up its name, level and main button; ▴ opens its whole card. On a server,
  the header is one line (its name, Integrity, rooms cleared, the hunter's countdown; a tap on the name shows the rest),
  one tap walks, and a room's choice comes up with both buttons by your thumb. Wait and Jack out float at the map's
  bottom right, the stake at their left, and rise over the log's line while it shows (one line; a tap shows it whole).
  After a win the spoils card takes the whole screen. With no strip there, the pager is in More.
- **Pop-ups on a phone** all come up as one sheet from the bottom: a server's card, a room's, Comms, a daemon's panel, an item's datasheet, a journal, a quest's dialogue and its reward, the level-up.
  Drag it down or tap outside it to close.
- **A fight on a phone** fits one screen: the HUD is one line, your bar and its number on the left (a crewmate as a
  thin violet line under it), the virus's with its ◆ on the right, its window at the end. A tap on a bar shows its card:
  the virus's name, level, family, writer, Integrity, ◆ and rules; your Integrity, statuses and gear. Under it the
  board in the height left (no You row: the key you've picked is outlined amber), the log's latest line over the tray
  (a tap opens the log), and the tray in two rows of four. The column at the row's end is the menu key (the pager's lamp on it): the pages,
  the pager and the command line. Past eight keys, **+n** under it opens the rest. In its half the virus's window steps
  out over the board where no chip sits, and goes home after. On its side the board takes the left with +3.

### The command line

Off a fight (prompt.mjs, prompt-view.mjs):
- **Ghost and column.** The rest of the best completion sits dim after the caret; Tab or → takes it, a tap on it too.
  `connect`, `relay`, `detach` and `attach` complete the servers on your map, `go` the rooms beside yours you know. With
  more than one, they stand in a column at the caret, each with what it is (*lv 11 · Public mirror*); Tab and ↑ ↓ walk
  it. A typo shows its nearest word (*mial → mail*) before Enter.
- **Callouts.** Your line echoes in teal over the prompt and its answer types in under it, in mono; the exchange before
  it dims, and the reply fades after 12 s. A typo's fix is a button (Tab takes it on an empty line). `ls` on a server
  puts a tag under each room it names, saying only what the tile doesn't: *you*, who holds a fight room, when a downed
  one is back, the step's cost (or *walked*), who else is in there.
- **help** is a key card: what you can type here, each key's line in its tooltip, and the fight's four keys.

Enter on `connect`, `mail` or an order runs a teal read along the line (the *Exec*) over the Latch. In a fight, ↑
recalling a command whose key is cooling greys the line with its cooldown in cycles after it, and its key doesn't read
armed. A swap that takes a worn set piece out shows the set's pips, the leaving one hollow, the count it drops to, and
the bonus that goes struck through.

### Calm at speed

The fight keeps a budget of what moves at once (calm.mjs): two ability effects in flight (a third shows as its number;
yours and a crew's counted apart; a command you typed always plays its own, however small); a burn's tick, and the
program's or a crew's hit under 10% of its part (as tough as it would be solo, in a crew fight), show only their number;
a helper's hit plays a small jab (its helper lunging into the part) and Hooked's one summed hit a cycle a pull (its own number, the
hook's icon); two numbers of one kind on one part within 0.65 s sum into one; a ◆ break throws 5 shards; one shake, strike, lash and Recoil at a time unless it's heavy (35% or more, a crit, a
charge); at Fast a heavy lash queues behind the one in flight, two waiting at most. While your program plays, its own small moves play quieter: tier 1 and calm effects, a small pop, no Recoil,
punch or sparks, 3 shards; crits, breaks, hits of 35% or more, blows on you and anything you type keep full weight. At
Fast the board's own motion plays 1.36× quicker, ability effects (but big ones) play calm, shakes are a quarter smaller
and shorter, and a strike's pieces, shards and ghosts fade once they land; numbers keep their full rise.

### Screen effects

Light on the glass around the game, never on it: effects live in the backdrop behind the panels, on the screen's edge,
in the casing's lamps or across the virus picture; text, numbers, bars and the board never move, and nothing covers a
control. One setting, **off / subtle / medium (default) / bold** (`screen fx`), with each effect switchable on its own
(`screen fx <signal|hits|crits|floor|lamps> on|off`).

| Effect | Subtle | Medium | Bold |
|---|---|---|---|
| Low Integrity (under a quarter) | a thin red edge burning into grey haze, still | the same, breathing, light static | stronger static, a quicker breath |
| Under half your health | — | a faint warm line at the edge | a stronger one |
| A big hit on you | a short tear across the backdrop | a brief tear | a longer, doubled tear |
| Your crit on a part | a short tear across the virus picture | a little longer | longer |
| Floor colour | the floor's palette and a still texture | the palette tinting the panels, the texture moving | tinted more |
| The fight board | numbers, bars and the strike | the same | impact bursts, sparks and flashes too |

Each floor has its own palette and texture (The Sprawl warm amber and neon haze, Backhaul sodium orange, The Stacks
dusty green, Coldline ice, Deep Core magenta, Kernel Space white on black, The Sink deep red, Bedrock near-monochrome);
the job colours never change. **Off** shows numbers and bars only. Motion off or reduced motion: no tears, nothing
moves.

**The stage.** In a fight on a server, the render window shows the floor's place behind the virus, in characters and in
the floor's colour (Floor colour on): the Sprawl's street, Backhaul's rail yards, an aisle of the Stacks' racks,
Coldline's harbour, Deep Core's furnace floor, Kernel Space's bare plane, the bottom of the Sink's drain, and the
stone and ledger figures of Bedrock. The place acts on the virus without touching the board:

- **Light:** its light source shades the virus (brightness only). The Sprawl's sign rims its left side and flickers
  with it; Coldline's lighthouse beam flares across it once a sweep; Bedrock lights it from below on its old clock's
  1.25 s tick; Backhaul's passing train, the Stacks' racks, the furnace, the drain's surface and Kernel Space's flat
  light do the rest.
- **Camera:** eye level and in the water on Coldline (what's under the waterline is hidden, its reflection below), from
  below on Bedrock, looking down into the Sink, down the aisle in the Stacks, almost flat in Kernel Space.
- **Entrance:** a new virus comes in the floor's way: it flickers on like a tube (the Sprawl), rolls in along the
  rails (Backhaul), is scanned in (the Stacks), surfaces (Coldline), forms out of the heat (Deep Core), is plotted
  point by point (Kernel Space), sinks into view (the Sink), or is dug out of the rock (Bedrock).
- **Breaking:** a broken part's bits rise (most floors), freeze and sink at the waterline (Coldline), sink into the
  pool (the Sink), or fall to rubble (Bedrock).
- **The board:** on Backhaul and Coldline a new chip's letters spin in and settle, and a chip moving up a column flaps
  once; on the Sink and Bedrock a new chip types itself in. Chips, colours and telegraphs never change.
- **The theme:** on Coldline the fight theme plays through 2071 hardware (fewer bits, a narrower speaker, a light tape
  wobble), on Bedrock through 2041's (6-bit, a small speaker's band, more wobble, hiss and hum).

- **The visit's sky:** where a place has one (the Sprawl, Backhaul, Coldline), each fight takes the window's hour
  and weather when the virus enters: fog drifts over the far side and mutes the scene, dawn and dusk bring a low sun
  and light the virus from the front, the rest is night. Rain never shows.
- **The virus** wears the floor's colour, but on Deep Core and the Sink (whose colours sit near an elite's magenta and a
  strike's red); a part about to strike stays red.
- **Winning:** the place stays up behind the spoils card, which arrives the floor's way: flickering on (the Sprawl),
  flipping in (Backhaul), surfacing (Coldline) or typed in (Bedrock).
- **The rooms map** has the floor's material under it, faint and clear of every room and link: window dots, sleepers,
  racks, swell, grating, the plane's dots, sediment, stone grain. The floor's light pools round the room you're in, its
  material lit inside the pool, each floor's pool its own shape; step and it fades up where you arrive.
  The map draws to the panel's edges; the Fit only sets its scale. A room's card sits beside its room on a side that
  hides no room, else in an open corner of the map.
- **BLACKBOX reads a server onto the map.** The first time in, the Carrier's circle opens on the server as text: its
  tree printed at your room (rooms you haven't seen as ?), each branch swinging out to its room (if a fight or a
  transmission takes the connect, the first time the room map is up). Every room you find as you go swings out from
  the room it's found from; half cleared, the view eases out to take the whole map in and the new rooms swing out the same way. A hidden room
  is typed as its dot-folder where it will stand, drops its dot and comes up. Mapped, the map's own listing reads back
  beside it over a darkened screen, each room stamped as its line ticks, then folds into MAPPED.

Motion off: the place stands still, no entrance, a steady light. Home and Floor colour off: the picture as before.

**The fight log** shows its newest line, with **▴ N** (the lines above it) to open it whole; it stays as you leave it.
A finished fight shows it whole.

**On a desktop** the virus's picture sits left of the board, its bar over it, and your Integrity over the board.

**The board's frame** carries the floor (Floor colour on); chips and telegraphs never change. The Sprawl's playhead
glows like a neon tube; Backhaul's carries a lamp on each row, its rows dashed like sleepers; on Coldline the Now cell
fills like a tide as the cycle runs; Bedrock's board takes the ledger's double column rules and typewriter headings.
The Stacks' playhead is a column of status lights over dotted rack rows; Deep Core's Now cell is a grating over the
heat; Kernel Space drops every rule but the Now column's; on the Sink a drop forms at the playhead's foot.

**A new fight boots in.** The first time you see a fight, the screen goes dark and the virus comes up first, alone
at the centre, before dropping into its panel; a boot console checks your system and your panels come up. About two
seconds; any key or click ends it (and still acts). Leaving a won fight, the page folds to a teal line like a tube
switching channel and the map opens back out of it, your room ringing.
Connecting to a server, a teal line runs from HOME to its node, the node pings and the rooms open in a circle from
there (under two seconds; a first run's XP waits for it). **Jacking out** plays it backwards: your room locks teal, the
rooms close in a circle onto the server's node, the node pings and the line runs back to HOME, which rings (under two
seconds; the Banked card waits for it). None of them flashes or blinks: a panel only brightens or only dims, and your
chrome dims rather than going out. Screen effects off or Motion off:
straight in and out.

### The monitor casing

With the immersive shell on a desktop-sized window, the screen sits in a dark monitor (BLACKBOX · MODEL 7) whose bottom
bezel has two knobs (sound, speed) and lamps that show real state: **PWR**, **GATE** (an invader
at the gate), **HOME** (an invasion on its way, dim; at HOME, red), **NET** (teal on a run; amber while a world event is up), **INST** (a
market transfer on its way), **DMN** (a daemon slotted; bright when one fires). Settings → Casing turns it off;
phones never show it.

**Grain.** Film grain moves over the immersive shell's screen. Settings → Grain (`grain on|off`) turns it off; until
it's set, it's off in the phone layout.

**The window behind it** (window.mjs; Settings → Window, on by default, at 1700px and wider): the strips beside
and above the monitor (the side ones running in under its rounded corners, so no square edge shows by them) look out through grimy glass onto the city, its sky following your clock and its weather turning
every five minutes (`weather <…>` holds one). **Districts:** The Sprawl (always yours), Backhaul (*Down the Line*), The
Stacks (*Mapper*), Coldline (*On the Integrity*) and Tar Beach (*Every Crown*), picked on Rig → **Casing** or with `district <name>`.
Each is heard while it shows (windowsound.mjs): the street further off, the yard's couplings, the towers' cooling and
steam, the water, the rooftop's fan and chaser bulbs; the train as it crosses, the lighthouse's horn and a ship's. Wind
gusts by how hard it blows; fog hushes the street and a foghorn sounds far off. **Leaning back:** when you earn a
district (4.5 s, on it), or sit a minute idle on HOME's map, the monitor eases back to 80% and the whole window shows,
painted once and still, the district's name small and low under it; the monitor stays solid. Any key or click brings
it forward.

**Casing cosmetics** (Rig → **Casing**), each an achievement's reward, only ever the casing: a **monitor color** (Stock
and eight more; `casing color <name>`), **stickers** and **props**. Every sticker you own can go on, anywhere on the plastic: the top, either
side or the chin. They may overlap each other, never the screen, the knobs, the plate or the lamps. Props stand on the
desk or, when the window leaves room over it, on top of the monitor. A click on Rig → Casing puts one on or takes it
off, and while that page is open you drag them into place on the casing itself (`casing sticker <sticker>
[top|left|right|chin]|off`, `casing prop <prop> [desk|top]|off`). An older save's four chin slots and two desk spots
keep their places.

### The terminal

How the screen boots, what the prompt says and how the cursor looks (terminal.mjs; Rig → **Terminal**). Cosmetic, each
an achievement's reward; the stock look is the default and nothing changes how the command line takes what you type.

- **Boot** (after the power-up, skippable): **Stock** (your server read back to you, then the login), **POST** (a BIOS
  memory count and devices answering `[ OK ]`), a **faction's** (its ASCII mark and a line in its voice), **Corrupted**
  (lines arriving garbled and settling once), **Minimal** (*<handle>@blackbox ready*). `terminal preview [boot]` plays
  yours.
- **Prompt** (home only, always one line high): Stock `dana@blackbox:~$`, **Root** `root@glassjaw#` (your best faction
  at its top tier), **Titled** `dana@matched:~$`, **Arrow** `>`, **Lambda** `λ`, **Two-line** (`.-[dana]-[breaker
  12]-[~]` over `'-$`).
- **Cursor:** **Block**, **Underline** or **Beam**, and **Blink** on or off for everyone. `terminal boot|prompt|cursor
  <look>`, `terminal blink on|off`.

## Developer tools

Developer commands work only in tests, playtest pages, a test bench and with `?dev` in the address, never in the demo.

- **The demo build** (`node scripts/build.mjs build --demo`, `demo.mjs`; docs/demo-plan.md): floors 1–2. XP stops at
  level 14 (the bar stays full, its tooltip says *XP stops at 14 in the demo.*) and level 13's floor line names the
  full game; 14's Firmware update has no Next. At 14 a kill burns no Rested and the Warm cache holds no XP. Loadout's
  subclass skills past 14 sit behind a *Full game* mark, and the map's floor list shows floors 3–8 dark, the first
  marked *Full game*. Floor 2's exit card has **The full game** in place of Go down. Contracts, events, sites, runners,
  members' servers and home fights are dealt on floor 2 at most (`dealFloor`). Goals and the Rig's *Nearly there*
  leave out what lies past floor 2 or level 14 (achievements.mjs `needOf`: a deeper floor, hub or lair, a faction's hub
  for its top tier and the five faction pieces, a set's top piece, level 50, the last daemon band, 4 daemon slots (15),
  a subclass's whole kit (38)), co-op's *Drop-in*, or past what a run reaches by the end card (`demoReach`: the median
  run at the pace table's 7 hours to 14; boards are the median boards a run has, won again every two-hour refill: 6
  Ricochets on floor 2, Juggles and Quarantines; 10 contracts, the most an earned piece at or under the cap
  asks; 99 uniques at or under 14; 22 servers to trace; 2 classes to 10). So *One Way*, *Turnout*, *Dray*, *Tailgate*,
  *On Retainer*, *Curator*, *Rack Down*, Quarantine's 25, *Bloodhound*, *Squatter's Rights*, *Full House*, *Five of a
  Kind*, *Cantor*, *Polyglot*, *Full Repertoire* and *Drop-in* are out; an earned piece past its level is too
  (`pieceInBuild`). Their achievement rows and Ledger lines say *Full game*, a pin on one is refused and an old pin sits
  out. Its own save (`blackbox-demo`); `?dev`, `?bench` and `?playtest` do
  nothing, and the bench, the Arena and the effects playtest stay out of its bundle. *demo 0.1* sits on Settings' Save card and in
  every report, *demo 0.1 · early build* in the power-up's corner, and the AI note adds *This is an early demo, so
  anything here may change before release.* Delivering floor 2's chain (*Carrier*), with CENTRIFUGE's transmissions heard, opens the **end card**
  (top to bottom: *End of the demo* large; time played, level, bosses down, uniques found, journals found of floors 1
  and 2's 14; wick's sticky note once moth's entry about it is found; CENTRIFUGE's drop as found items marked *→ full
  game* with their datasheets on hover; *In the full game*, spelled out with an icon each: floors 3–8, levels to 50,
  Implants from level 15, subclass skills to 38 (`demo-view.mjs aheadOf`); *Your save carries over.*; Follow on
  itch.io filled amber first, then the Discord, Feedback and Export save). It waits until the delivery's card, its
  pick, the finish card and any transmission are done (`demo.mjs endReady`), then ends play: no keys, no sound, and
  nothing runs behind it. wick's goodbye opens Mail on *Carrier* while it waits to be delivered. `?practice` does
  nothing in the demo.
- **Telemetry** (the demo only, `telemetry.mjs`; off while `LINKS.telemetry` is empty: no question, no toggle): asked once after your first jack out, off until yes, a toggle on
  Settings' Save card. A random install id, never the handle. Sessions (start, length, the last screen), levels
  reached, bosses fought (won or lost, cycles, Integrity left), disconnects (where, by what) and the demo finished go
  to the designer's Cloudflare Worker (`tools/telemetry/`), whose page reads them back.

- **Test bench** (`bench.mjs`): `/?bench=<name>` is a save of its own (`blackbox-bench-<name>`) that never touches the
  real one. `bench <subclass|class> <level>` makes a ready character (talents, blue gear with its subclass's stats, its
  rotation, floors reached); `bench list`, `bench delete <name>`. A **BENCH** tag sits on the top bar, and a **Dev**
  drawer over the prompt holds buttons that type the common developer commands. `&curve=<percent>` sets the level
  curve's rate on that page only (`benchCurve`; gear rolled after it, as by `bench <class> <level>`, is on it).
- **The Arena** (`arena.mjs`, the Dev drawer; `?bench=arena` opens on it): every fightable thing, read from the data
  tables and grouped by kind (families, strains by wave and mutated, ICE, parts and .exe builds, elites by clash,
  Residents, solo, lair and crew bosses, floor holders, rivals' fights, invaders), with its level. Fight types
  `developer fight <kind>:<id> [level] [seed] [leaning=…] [objective=…]`: a home fight, at the level it opens if
  empty (never under yours; a part's at its own, a rival's one over you). A rival's later fights bring its counter, read
  from your win in the one before. **Again** (`developer fight again`) restarts the last pick; ♥ refills first.
- **Playtest pages:** `?playtest=rooms` (a throwaway server of rooms, its clocks ten times as fast), `?playtest=<strain
  or fixture>`, `?playtest=part:<id>` (`part:<id>.exe` for its .exe build), `?playtest=fx` (every ability effect and tier, fired from its key, by result, status and ticks left; every virus attack on your bar, by result, with its sound).
- `developer scene <id>` plays a transmission again. `developer levelup preview`, `developer thread preview`, `developer pager fill`, `developer parts`, `developer
  event`, `developer exfil`, and the rest under each section.

## Balance targets

Checked by `node balance.mjs` (docs/BALANCE.md, `balance.test.mjs`), `farmsim.mjs` and the pacing bot (`pacing.mjs`,
`loop.test.mjs`). These are scripted policies; only people can tell whether it's fun and readable in five seconds.

- **Friction:** a fight at your level costs a good player 35–50% of their Integrity, and one two levels up can beat you.
  On a run enemies have ×1.4 Integrity and ×2.1 damage (`CONFIG.runHp`, `runDamage`), with an early step
  by enemy level (`runEarly`) and a late one from level 10 (`runLate`, `runLateHp`); bosses, elites and encryption skip
  the steps. Targets by gear (friction.mjs): nothing equipped 60–75% lost, whites 40–50%, blues 35–45%, yellows 20–30%.
- **Classes:** every class wins at least 85% of fights at its level and loses less than plain Spiking; every subclass
  at 10, 18 and 30 wins at least 85% (the Sysop 70%) and loses 25–50%, all eight within 30 points; the hard slice is
  beatable (55%, the Sysop 45%) but risky. A target band of 35–45% lost at 10, 18 and 30 is a `todo` test.
- **Tells:** a bot that ignores them loses 15–22 points more Integrity a fight, at least 8 at each level.
- **Crews:** at 18 a full crew of four wins at least 95% of the farm's boss tries; without its tank the Foreman wins at
  least half the tries, without its healer the Heatsink 40%, without SIGINT the Foreman 70%, with one damage dealer the
  Coldwallet 70%.
- **Pacing** (`todo` until the designer has played contract XP): real hours to levels 5, 10, 20, 30 within 15% of the
  table; grey fights under 20% from 10 to 20; strains and ICE at least 15% of fights from 12; XP by source: kills 25–45%,
  deeds 7% or more, contracts 45–70%; playing only SPRAWL-00 is the slow road (1.25× to level 8).
- **Loot:** a blue about every 85 kills, a yellow every 500, uniques under one an hour (`node lootsim.mjs`).

## Fair play

- **A paused fight holds no clock.** Timers on invasions wait while you fight them, but only while the fight runs; a
  paused fight, or one left open over a reload (it comes back paused), holds nothing.
- **A disconnect keeps what you won.** It costs the visit's Warm cache, the XP it held, and a longer reconnect wait (Visits).
- **Nothing happens while you're away** but Rested. Programs make nothing on their own, so nothing raids them.
- **No shop-to-market loop.** Code, Exploits and components are only market wares; a round trip at one hub never
  profits.
- **The game saves when the tab closes**, and every roll comes from the save's seed: reloading replays the same result.

## Saves

The save is `SAVE_VERSION` 69 (combat.mjs). An older save is migrated on load, each step keyed on the field it converts,
so it is safe to run twice; nothing a save held is lost.

- **Settings → Save** is a strip across the top of Settings (its version, Export save, Import save, Feedback, Unstick;
  Reset game at its far end), so it shows on any screen.
- **Unstick** (Settings → Save, or `stuck`; `stuck.mjs`): saves with the known stuck states cleared (a network server
  left in the rooms playtest's slot, a room screen left open at home), reloads onto the map, and puts one Log line up
  naming what it cleared. Nothing a fight, a pack or a reward gave is undone.
- **Backup** (Settings → Save, `backup.mjs`): **Export save** downloads `blackbox-<handle>-<date>.json`; **Import save**
  reads one through `restore`, asks (*Replace this game with …?*) and reloads onto it. A save from a newer
  `SAVE_VERSION` is refused. It is how a demo save reaches the full game. After the class pick the game asks the
  browser once to keep its storage (`navigator.storage.persist()`). The game saves once the login is done; a reload
  before Start resumes at the class pick (`s.picking`). A reloaded room or breach fight waits paused for an order.
- **A save at risk** (`backup.mjs`): a save that won't load is copied aside as `<key>-broken-<date>` before anything
  saves over it (`keepBroken`), and a line says so with *Export it*. A browser that refuses to store the save (itch's
  frame with third-party storage blocked, a private window) gets one standing line: *This browser isn't keeping your
  save. Export it, or allow site storage.*
- **Feedback** (Settings → Save, the page-error card, the demo's end card) downloads a report (the build, the browser,
  the screen, your level and floor, the play timeline, the last 100 log lines and the save) and opens the Discord
  (`demo.mjs LINKS`). The timeline is minutes of logged-on play to each level, each boss's first kill, each floor, each
  floor job step delivered and the end card, every disconnect, the last thing done and when, and the class and
  subclass (`timeline.mjs`, `s.timeline`, kept as play happens; nothing is sent).

- **The wall goes** (no version of its own): the firewall's tiers come back as what they cost at your base now (an
  older climbed wall, its climb), held and carried filters as the components they scrapped for, and an invasion of a
  kind that's gone (a scout, a thief) is a raider at HOME (`firewall.mjs wallRestore`, `invasion.mjs wallgoneRestore`,
  keyed on the fields).
- **Renamed uniques** (no version of its own): a held Hive Mind, Palemask, Overtime, Carrier Wave, Escrow or Thread Pool
  unique, or a Failover or Semaphore set piece, takes its new name (`sets.mjs renamedRestore`, keyed on the old name).
- **v68** smooth depth: every protocol's filling stats and flat rule × the smooth fill over the tiers' one it was filled
  with, once (`curveRestore`, keyed on `s.curve` 4).
- **v69** the overflow: an older save gets an empty `s.overflow` (`overflowRestore`, keyed on the field).
- **v67** a disconnect keeps the visit: a run's connect snap (`s.run.snap`) goes (`visit.mjs snapRestore`, keyed on the
  field).
- **v66** nothing invades while you're logged off: the away clock (`s.net.awayNext`) and an invader's away helper go;
  an invader left at HOME stays and chips only on logged-on time (`invasion.mjs awayRestore`, keyed on the fields).
- **v65** one bar: `s.signal` (null: full) becomes `s.server.integrity`, its max your power
  and gear's; `s.degraded` and an occupied home (`s.occupation`) go (`combat.mjs healthRestore`, keyed on the fields).
- **Earned pieces** (no version of their own): `s.earned` (each count) and `s.pins`, made on first use (`earned.mjs`). A
  piece you had found stays found.
- **v64** a board recovery (held or offered) aimed at an unknown server moves to a server you've found, its letter
  rewritten; with none found, an offer goes (`mail.mjs itemRestore`, keyed on `hidden` with no `loc`).
- **v63** the Graphics settings, `s.settings.graphics` (`graphics.mjs migrateGraphics`, keyed on the field).
- **v62** runners: `s.runners` (the logged-on clock, who you know), made on first use (`runners.mjs`).
- **v61** every hub's Shop has one shape: the agency stock, the premium shelves and the hubs' stock counts go
  (`store.mjs shopRestore`, keyed on the fields).
- **v60** payloads, hub capture and swarms are cut: a held hub pays out once (its bank and a day of its income, each
  payload at cost), with wick's letter (`store.mjs hubsRestore`, keyed on the fields).
- **v59** journals: `s.journals`, made on first use (`journals.mjs`).
- **v58** one rep scale: rep under 1 (Hostile, Halcyon's Suspended) comes back as 1 (`repRestore`, keyed on the value);
  `s.commission` and `s.receipts` are new (absent: Halcyon's commission, no receipts); a held Side contract is dropped.
- **v57** the talent tiers: a subclass's old ranks and two-way picks become tier picks where the same talent survives (Polymorphic is Long Fuse, the Hijacker's Kill Chain is Handoff); the rest of its tiers wait (`tiersRestore`, keyed on `loadout.ranks` and `loadout.picks`).
- **v56** floors as tiers: every protocol's filling stats and flat rule × its new fill over the one it was filled with, once (`curveRestore`, keyed on `s.curve` 3).
- **v55** gear carries your power: every protocol's filling stats (Damage, Crit Damage, Integrity, Regen, Leech) and flat damage, heal or shield rule × the fill at its item level, once (`curveRestore`, keyed on `s.curve` 2).
- **v54** the compounding curve: every protocol's flat stats and flat rule,
  lifted once at its item level (`curveRestore`, keyed on `s.curve`).
- **v53** the cryptogram's key, `s.cipher`, made on first use (`cipherOf`).
- **v52** rivals' memory, `s.rivals`, made on first use (`rivalsRestore`).
- **v51** the scanner's log, `s.scanner`, made on first use (`scannerOf`).
- **v50** site traits become specials: Rich, Legacy, Backbone, Hostile and Hardened keep their names, a traced server
  with none rolls its own, a Stable server gets its rest room and a Backbone one its socket (`specialsRestore`).
- **v49** crafting goes: recipes, plans and their files become credits (a letter from wick lists them), banked Zero-day
  source the Zero-day (`craftRestore`).
- **v48** unspent Indemnity becomes credits once, with a letter from Halcyon (`indemnityRestore`).
- **v47** a pile of named salvage becomes the components count (`componentsRestore`).
- **v46** a class past level 10 with no subclass picked plays its core, the pick waiting (`subRestore`).
- **v45** sets: loaded protocols stamped, the Badge's beat armed (`setsRestore`). **v44** whole-number stats
  (`statsRestore`). **v43** threads. **v42** the long climb keeps your share of a level (`climbRestore`). **v41** layers
  become floors (`floorsRestore`). **v40** outposts, buildings, services and plans pay back, plans become codebases
  (`retireOutposts`). **v39** every server becomes a room graph (`roomsRestore`).
- Older steps (networks, presets, the nine-key bar, daemons' levels, signatures, harden.sh) turn what they retired into
  credits, code or their replacement. Integrity boosters you still carry work with `boost`.
- Fields added without a version (`s.profile`, `s.channel`, `s.achievements`, `s.mastery`, `s.cosmetics`, `s.research`,
  `s.dex`) start empty with defaults; an older save earns the achievements it already did.

