# The demo: floors 1–2

**Status.** Signed off by the designer (21 November 2026): every decision below is settled (amended 23 November: D9, D10 and the notes under the table). Nothing is built yet;
Phase 1 is next. The transmissions' words are approved (docs/story-script.md, *The demo's transmissions*).

## The demo

Floors 1–2, levels 1 to 14, ending when CENTRIFUGE (14) falls at the end of floor 2's job chain, *Carrier*. About 5
hours on the pacing table, likely 8–10 in real play.

- **Floors 1–4 is a full game's length**: 17–19 hours on paper to level 26 for a contract worker, 26–28 for a farmer,
  and likely 30–45 in real play (the table assumes 150 kills an hour; fights run about 15 cycles).
- **Floor 2 is the most finished floor**: five lair bosses reworked into three acts, CENTRIFUGE and SHAKEDOWN with their
  loot, three new families (Botnet, Cryptominer, Logic Bomb) and a chain that ends on a real boss.
- **Floors 3–4 aren't ready**: floor 3 has no new family, lair bosses on old acts and no lair loot; TRIPMINE and
  FLOODWALL have two acts; floor 4 has no thread (Later, below).
- The subclass at 10 and two of its skills (12, 14) fall inside it.

## Decisions (signed off)

| # | Decision | The designer (21 Nov) | Settled |
|---:|---|---|---|
| D1 | The demo's scope | Floors 1–2 | Capped at level 14, ending on CENTRIFUGE |
| D2 | Where it lives | itch.io or Steam; not $100 before knowing people play it; approved | itch.io first (free; a Restricted page for the closed test, Public after). Steam's $100 fee (recouped after $1,000 of sales) waits for the itch numbers in Phase 9 |
| D3 | The first disconnect | SPRAWL-00 reboots like every server; then (23 Nov) no revert at all | Superseded by D9 |
| D4 | The guided practice | Could work; to be tested | Phase 2 wires it in behind an offer after the class pick; it lands once the designer has played it, else stays off |
| D5 | Floor 1's chain boss | PAGE NINE early is fine, but beatable when it comes; approved | PAGE NINE closes floor 1's chain; its step waits for level 6 and it fights at your level (6–8), so it's never above you. CENTRIFUGE (14) stays the demo's last boss |
| D6 | Hearing from players | Asked for a recommendation; approved | A Feedback button that downloads a report and opens a free Discord server (testers attach the file; itch's comments take the public); opt-in telemetry to a Cloudflare Worker (free tier), the only way to measure real play time and where players stop |
| D7 | What opens when | A hybrid: your kit by level, everything else as you find it or do something; hiring early; more transmissions, event-driven | *What opens when* below; Phase 7 builds it |
| D9 | The disconnect (23 Nov) | No revert: you keep everything and lose only the Warm cache | Phase 6. No loss at all, only a bonus that a jack out keeps |
| D10 | Currencies (23 Nov) | Keep them as they are | Credits, code, Exploits and components stay; markets, the ticker and supply orders stay |
| D8 | The end card | The demo freezes there | The card ends play (XP stopped, the exit shut), with the itch follow and the Discord; a Steam wishlist once a store page exists |

**The designer's notes (23 Nov), from the loops analysis:**

- About 24 seconds a fight is right; fights go faster as a player learns a virus. Pacing stays on that baseline.
- A normal fight that a blind player wins is fine (WoW's mobs, Slay the Spire's): it chips Integrity and makes gear
  matter. Tension comes from some viruses' patterns being harder, never from every fight, so players don't burn out.
- Board offers that turn over are fine as long as similar ones keep coming (Starsector's bar).
- A session ends on a big finish: a server mapped, a boss, a quest, an achievement. The long achievements that pay set
  pieces and uniques should be easy to see.
- The XP curve should rise smoothly; whites drop more often (6–7%), and blues a little more often, like WoW's greens.

**The demo's bosses, in order:** RELAY-KING (SPRAWL-00's Core, from 3) → PAGE NINE (floor 1's chain, 6–8) → the floor 2
lair and SHAKEDOWN's Pit (7–14) → CENTRIFUGE (*Carrier*'s end, 14). Diablo III's Starter Edition ends the same way, on
an act's last boss.

### What opens when (D7)

Your kit opens by level; enemies by the level of the server you're on, shown in WoW's colours before you connect;
everything else when you do something. An older save keeps everything it has; a new character meets these triggers.

**By your level (your kit):** core skills at 1, 3, 5 and 7; the kit talent and routines at 5; the subclass, SIGINT and
talents at 10; subclass skills at 12 and 14.

**By the enemy's level:** mutations from a server level of 4; levers from 6, tells and elites' clashes from 7, objectives from 8 (staggered 28 Nov: one new rule a level); champions from 8, a
part's second tell from 17. RELAY-KING's Core is always open, its level on its card. Floor 2, KESSLER-FARM-00 and
GLASSJAW's hub open as you trace your way to them. The director deals REPO MAN and the Hollow Choir on a traced server
near their level.

**By what you do:**

| System | Opens when you… | Now |
|---|---|---|
| Hiring runners | help a runner in SPRAWL-00 the first time: they offer to join (about level 2–3) | level 5 |
| Invasions and daemons | map your first server or take one over | 3 min after the first connect |
| Blips | jack out the first time | level 3 |
| The board, Shops, events | get the turf letter | level 3 (events) |
| Run cards | run a traced server other than SPRAWL-00 | level 3 |
| A hub's market and ticker; its faction's rep | find that hub | as now |
| A hub's supply order | first sell at that hub | with the hub |
| Receipts, Root, sockets | take a server over; walk into a socket room | as now |
| Rivals | open your first vault | from the start |
| Quest sites | each when its owner shows up: the Rack pull at Kestrel's hub found, the Settlement run after your first takeover, a runner's trade when a runner reaches Known | level 5 |
| INIT's table, Orphans contracts | read *Carrier*'s schedule page (*process table at 81%*); orphans go unmarked until then | minute one; contracts at 6 |
| The Rig | earn your first achievement | always |

### Transmissions

Event-driven, in the quest window's *Transmission*: each plays once, on the event, never mid-fight, at least 10
minutes of play after the last, waiting its turn if another is up. Each brings in what its event opens, so that
system's tip can shrink. Two or three exchanges and a choice or two (floor 5's format). Phase 5 drafts every one's
words for the designer; the designer approves each line.

| Event | From | What it carries |
|---|---|---|
| First login (built) | wick | LOWLIGHT, Halcyon, the first job |
| First server located (built) | wick | servers, the vault, **Show me** |
| First runner helped | that runner (their bust) | who they are; they'd run with you: hiring |
| First jack out | wick | the pack banked; the net keeps moving: blips |
| The turf letter | Halcyon Loss Prevention | the board, the retainer, the work no one asks about |
| First server mapped or taken over | wick | it's yours now; things come for what you hold: invasions, receipts |
| First vault opened | wick | someone else wanted that file: rivals |
| First rival met | the rival | why they want your vault |
| Kestrel's hub found | Kestrel | the racks, a standing order: the Rack pull, supply orders |
| GLASSJAW's hub found | GLASSJAW | the broker's terms: listings, feuds |
| A runner reaches Known | that runner | a trade they'd make: a runner's trade |
| PAGE NINE falls | wick | the dead account closed; the ledger points at floor 2 |
| Floor 2 reached | LANTERN | *Four. Nine. Nine.* (drafted) |
| *Carrier*'s schedule page read | LANTERN | the count: INIT's table |
| CENTRIFUGE falls | LANTERN, then wick | the schedule's signer; what's under floor 2; the demo's end |

## Evidence from the games it resembles

| Here | What a shipped game did | Phase |
|---|---|---|
| Nothing stops a player at floor 4, and the story runs out | WoW's free trial has stopped at level 20 since 2011 ([Blizzard](https://support.blizzard.com/en/article/3226)); Diablo III's Starter Edition ends at the Skeleton King, capped at 13 ([Blizzard](https://support.blizzard.com/en/article/2730)). Both cap a level and end on a boss | 1, 5 |
| Most players see only the first hour | Across 130 Steam demos the median play was 14 minutes, and the best performers' medians were 38–65 ([Zukowski](https://howtomarketagame.com/2022/10/26/what-is-a-good-median-play-time-for-a-demo-benchmark/)) | 2 first |
| The first disconnect takes the kill, the XP and the contract step, unannounced (D9: no revert now) | Elden Ring keeps the runes you carry on screen and lets you walk back once for them; WoW dropped EverQuest's XP loss for a ghost's run back and 10% durability ([wiki](https://warcraft.wiki.gg/wiki/Death_(gameplay))); Path of Exile charges no XP for dying before Act 5's Kitava ([wiki](https://www.poewiki.net/wiki/Experience)); Starsector recovers your lost ships with D-mods ([Fractal Softworks](https://fractalsoftworks.com/2017/01/20/ship-recovery)) | 6 (D9) |
| A cost framed as a penalty | WoW's beta halved XP after a few hours of play; testers hated it, so Blizzard kept the numbers and called the full rate *rested* (Rob Pardo, GDC 2010, [Game Developer](https://www.gamedeveloper.com/game-platforms/gdc-blizzard-s-core-game-design-concepts)) | 2, 6 |
| Levels 2, 9, 11, 13 bring nothing | WoW cut 120 levels to 60 so every level would mean something, dropping the ones with no new spell or talent ([Blizzard](https://worldofwarcraft.blizzard.com/en-us/news/23187291)); Diablo II gives 5 attribute points and a skill point every level; Diablo III unlocked a skill or rune every level to 60 | 8 |
| 35 systems by level 10; the practice unreachable | Exile's Reach brings in WoW's features one at a time from 1 to 10 ([Blizzard](https://support.blizzard.com/en/article/296577)); Starsector's new campaign offers a skippable *Start with tutorial!*; Diablo III keeps Elective Mode off until you want it | 2 (D4), 7 (D7) |
| The Shop undercuts drops | Diablo III closed both auction houses in 2014 because "it ultimately undermines Diablo's core game play: kill monsters to get cool loot" (John Hight, [GamesBeat](https://gamesbeat.com/blizzard-to-close-the-diablo-iii-auction-house)) | 8 |
| No gear is a wall | Diablo III's Inferno launched gear-gated; patch 1.0.3 cut its damage and health and raised drops ([Tom's Hardware](https://www.tomshardware.com/news/Diablo-3-1.0.3-Patch-download-update,16085.html)). On consoles a green arrow marks an upgrade | 8 |
| No way to hear from players | Mega Crit collected data on every Slay the Spire run and changed cards and enemies by it through early access ([Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)); Hades shipped a big update every couple of months, built with its players ([PC Gamer](https://www.pcgamer.com/uk/a-journey-through-early-access-helped-make-hades-a-masterpiece/)) | 1, 9 |
| Every push to main reaches players, saves and all | Starsector ships numbered builds, each hotfix a new number (0.97a reached RC11 in two weeks), and every release post says whether old saves load ([Fractal Softworks](https://fractalsoftworks.com/tag/release)) | 1 |
| Sessions run on with no end | A goal in sight pulls people toward it: they speed up as it nears (Kivetz, Urminsky and Zheng, *Journal of Marketing Research*, 2006); WoW tracks the achievements you pick in its objective list | 8 |
| Who tests it | Five users find most usability problems ([Nielsen](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)); a Steam demo has had its own page and reviews since July 2024, and wishlist buttons belong in its menus ([Zukowski](https://howtomarketagame.com/2021/06/21/neat-ideas-for-your-games-demo/)) | 9 (D8) |

## Phases

Every phase: start from a fresh main, read only what its lane needs, `npm test` before each commit, docs (GAME_RULES.md,
README.md) in the same commit, land with `node scripts/land.mjs`, and add a line to the Log below. A phase that changes
a fight or a map brings a before and after from `tools/perf/phone-audit.mjs`. Screenshots and scripts stay in the
session's scratchpad.

**Session prompt** (the same for each; paste with the phase's number):

> Do Phase N of docs/demo-plan.md (signed off). Its Lane is what you own; leave its Hands off alone. Lean first
> (CLAUDE.md). Where a step names a choice of look, show the designer two or three screenshots before building it. Land
> with node scripts/land.mjs and log what landed in the plan.

### Phase 1 · The demo build

The frame every later phase is checked inside: a capped build at its own address, a save that can be backed up, and a
way to hear from players. No gameplay changes.

- **Lane:** scripts/build.mjs, a new `dist/demo.mjs`, app.js (boot, save, Settings), bench-key.mjs, floors.mjs (the
  exit's card), the level-up's floor line, soundtrack.mjs and coldopen.mjs loading, `.github/workflows/`, GAME_RULES.md
  *Saves* and *Developer tools*, README.md, a new `tools/telemetry/` (the Worker and its page).
- **Hands off:** fights, tips, the XP curve's numbers, content.

1. **The switch.** `dist/demo.mjs` exports `DEMO`: `null` in the game, `{ floor: 2, level: 14, version: '0.1' }` in a
   build made with `node scripts/build.mjs build --demo`. Every rule below reads it; with `null` the game is unchanged.
2. **The cap** (WoW's Starter Edition). XP stops at 14: the bar stays full and its tooltip says the demo ends here.
   Floor 2's exit ▼ shows its card with *The full game* in place of **Go down** (`canDescend`, floors.mjs:358). Nothing
   deals content below floor 2: contracts, events, sites, invasions, runners' trades. At 13 the level-up names the full
   game in place of floor 3.
3. **Its own save.** Key `blackbox-demo` (bench-key.mjs `pageSave`), so a demo and a dev build never share one.
   `?dev`, `?bench` and `?playtest` do nothing; bench.mjs, arena.mjs and the editor stay out of the bundle.
4. **Save backup.** Settings → **Export save** downloads `blackbox-<handle>-<date>.json`; **Import save** reads one
   through `restore`, asks, and reloads; it refuses a save from a newer `SAVE_VERSION`. After the class pick the game
   asks the browser to keep its storage (`navigator.storage.persist()`), once.
5. **Feedback** (D6). A **Feedback** row in Settings and a button on the page-error card (app.js:2173). It downloads a
   report (version, browser, screen size, level, floor, the last 100 log lines, the save) and opens the Discord's
   feedback channel (D6).
6. **Telemetry** (D6). Asked once, after your first jack out, off until yes; a toggle in Settings. A random install id, never the handle. Events: a session's start and length, a
   level reached, a boss fought (its id, won or lost, cycles, Integrity left), a disconnect (where, by what), the demo
   finished, the last screen before closing. Sent to a Cloudflare Worker that stores them (the designer's account, free
   tier), with a page that reads them back: median play time, hours to 5, 10 and 14, where players stop, which bosses
   win.
7. **A version** (Starsector's numbered builds): *demo 0.1* small on the power-up's corner, in Settings and in every
   report.
8. **Deploy** (D2). A `demo` branch whose workflow builds with `--demo` and pushes to itch.io with butler (an
   `ITCH_API_KEY` secret the designer adds; the itch page, Restricted, the designer makes). main keeps deploying the
   dev build to Pages. A release is a tag (`demo-0.1`), a hotfix `demo-0.1.1`, cherry-picked from main. The Pages
   workflow retries once on the artifact lookup that fails now and then (4 of the last 30).
9. **itch's frame.** itch runs a browser game in an iframe on its own domain, so: the embed launches full screen (the
   monitor needs most of the screen); the save survives a reload and a new upload in Chrome, Firefox and Safari on
   itch's page (export is the fallback, and the way a demo save reaches the full game); the save's size is measured
   against the 5 MB a domain gets.
10. **The end-of-demo card**, as a frame: it opens when the *Carrier* chain's Boss step is delivered, with your time
    played, level, bosses down and uniques found, **Feedback** and the call to action (D8). Its words come in Phase 5.
11. **Loading.** The cold open's crowd (`sfx/coldopen/crowd.mp3`, 1.5 MB) loads after the first key; soundtrack.mjs
    stops asking for the four files that don't exist (`music/home.mp3`, `run.mp3`, `fight.ogg`, `fight.mp3`); a sample
    is fetched once (the keys' `key-*.wav` and `relay-*.wav` come twice).
12. **Docs drift.** GAME_RULES.md's loop still sends invasions past a firewall; *Levels* still gives a talent point
    every other level. Fix both.

**Done when:** tests on `DEMO` (the cap, the exit, nothing dealt below floor 2) and on export → import round-tripping a
save pass, the game with `DEMO = null` passes as before, and the designer has opened the demo's address.

### Phase 2 · The first hour

A stranger reaches the first kill in about 4 minutes, then loses it without knowing why. This phase makes the first
hour teach what it costs.

- **Lane:** tips.mjs, app.js (the part click, the loss card, where a tip sits), view.mjs (the class pick), runners.mjs
  `sprawlSpot`, the run's strip (floorplan-view.mjs, reading visit.mjs's snap), floorplan.css (the rooms map's
  labels), phone.css, tutorial.mjs (D4).
- **Hands off:** fight numbers, the XP curve, bosses, the demo switch.

1. **The stake on screen** (D3). Every server reboots as now, SPRAWL-00 included. The run's strip shows what's
   unbanked since you connected (XP, files, contract steps) as icons beside **Jack out**, and the No carrier card lists
   the same as what went: a risk shown and chosen (the standing rules). GAME_RULES's *A kill pays at once* in SPRAWL-00
   is corrected to match.
2. **The tour teaches banking.** `tour-jackout` follows the first win whatever came before it (drop its
   `after: ['tour-engage']`, tips.mjs:44); `tour-engage` counts **Help** too. SPRAWL-00's first ring holds no runner
   until the tour's done (runners.mjs `sprawlSpot`): the playtest's first room offered only Help, and the tour stopped.
3. **A click fires.** With a skill picked, a click or tap on a part fires it (app.js:3256 only fills the prompt now, and
   the fight waits for Enter); a part picked first, then a skill, fires too. The `fight-keys` tip says what's true.
4. **Tips clear their target.** A tip never covers what it points at or the button it names: wick's map tip sits on
   SPRAWL-00's **Connect** now, the rooms tip on your room and three of its four neighbours, a phone's first fight tip on
   the whole board. Checked at 1440×900 and 390×664 with `elementFromPoint` on the target's centre.
5. **Text that's wrong.** The class pick lists Flood under *Starts with* (view.mjs:3522; it opens at 3). The level tip
   says 4% a level (tips.mjs:64; it's 6%, your own numbers stop at 6 and gear carries the rest). The elite tip promises
   a blue or better (tips.mjs:76; elites roll 0.5%). The first server's tip talks about memory (tips.mjs:88), which is
   off. The low-Integrity tip (tips.mjs:78) names a rest room on SPRAWL-00, which has none.
6. **The first move isn't scolded.** `fight-wasted` (tips.mjs:127) waits for your second fight: Overload on the
   unarmored part is the obvious first play.
7. **No carrier's clock** counts down live, and rounds up (app.js `lossCard`: computed once; 59.5 s reads 0:00).
8. **The rooms map reads on a desktop.** Its names, costs and YOU tag render about 6 px tall; the plus fills a quarter
   of its panel. Two layouts as screenshots for the designer.
9. **Phone.** After a win the spoils card is off-screen (its stage panel collapses to 8 px; the only way out is ··· →
   Run). The Wait / Jack out pill sits under the log line, MATERIALS is clipped in the top bar, and the class pick's
   Start is below the fold with the drawer open.
10. **The guided practice** (D4): offered once after the class pick, skippable, on its training virus. The designer
    plays it in this session; it lands on, or stays off.

**Done when:** a scripted fresh-save pass (desktop 1440×900, iPhone SE, iPhone 13) reaches the first kill, a jack out,
level 2 and the first traced server's Connect with no tip over its target and no reverted kill, in under 15 minutes of
play; its timeline beside the audit's; one screenshot set shown to the designer.

### Phase 3 · Floor 1's bosses

RELAY-KING opens at level 3 in SPRAWL-00's Core and stands in for floor 1's chain boss; the planner wins it 3 times in
48 at level 10 (solo-bosses.md). It's the first boss most players try.

- **Lane:** data.mjs `BOSSES` (relayking, pagenine), acts.mjs `ACT_BARS`, floorbosses.mjs, boss-art.mjs, the boss tests,
  GAME_RULES.md *Solo bosses* and *Floor jobs*.
- **Hands off:** the Resident, floor 2's bosses, items' tables.

1. **RELAY-KING, retuned** for its level: a blind player loses, one who reads *Broadcast* wins (puzzle-fights.md). The
   designer plays it at 3 and at 5, on two classes, before it lands.
2. **PAGE NINE** (D5), floor 1's chain boss as written (story-script.md): an elite at 8, *Premium Paid* (one part
   Insured a cycle, shown a cycle ahead, in a fixed order) and *Filed Early* (its tells a cycle sooner), in three acts,
   with its art and its challenge and fall lines. The Boss step finds it by name (arcs.mjs `namedBoss`) and RELAY-KING
   stops standing in. Its letter waits for level 6, and it fights at your level from 6 to 8 (as lairs keep up inside
   their band), so it's never above you when it comes. Its loot is the chain's Custom pick of three; its own uniques
   wait.

**Done when:** the designer has played both; each act runs 15–20 cycles; the boss tests pass.

### Phase 4 · The Resident, and floor 2 in band

The Resident is the boss players fight most. Only the worm's and the ransomware's play in three acts (data.mjs
`resident.acts`); every other family keeps the old two-phase fight with no beat.

- **Lane:** data.mjs `BOSSES.resident` (`acts`, `actPhases`), acts.mjs, boss-art.mjs (the Resident by family),
  genesim.mjs's floor 2 bands.
- **Hands off:** RELAY-KING and PAGE NINE, floors 3–8.

1. **The Resident in three acts** for every family a floor 1–2 server can have: ghostroot, botnet, cryptominer and logic
   bomb. Each act 3 takes its family's nature, as the worm's Outbreak and the ransomware's Lockdown do.
2. **Floor 2's bosses in band** at their levels: CENTRIFUGE (the demo's last), SHAKEDOWN and the five lair natives
   (genesim.test.mjs's floor 2–4 todo, its floor 2 rows).

**Done when:** the designer has fought each new Resident once; genesim's floor 2 rows pass; the full suite is green on
the workflow.

### Phase 5 · The story's spine and its end

**Done** (24 November 2026): every line approved and wired, each playable from the editor (the Log).

Only two transmissions exist (the welcome and the first server), and the twist is on floor 5. The demo needs a middle
and an end.

- **Lane:** content/scenes.mjs and its triggers (scenes.mjs), content/contracts.mjs (floors 1–2), content/story.mjs, the
  end card's words.
- **Hands off:** rules and numbers.

1. **LANTERN's arrival** on reaching floor 2 (story-script.md, drafted: *Four. Nine. Nine.*), and the *Carrier* chain's
   two extra letters (wick after step 1, Halcyon Claims after step 3; drafted).
2. **A closing transmission** as CENTRIFUGE falls (new; drafted for the designer first, by the prose rules). It picks
   up the chain's closing line (the schedule is signed by a pricing model; the count says 81%) and points below floor 2.
3. **The end card's words** (Phase 1's frame): the demo stops here (D8), with the itch follow and the Discord.
4. **Every transmission's words** in the *Transmissions* table, drafted for the designer. The ones on events that need
   no new trigger (PAGE NINE and CENTRIFUGE falling, floor 2 reached, a hub found, the subclass) are wired here; the
   rest go in with Phase 7's triggers.

**Done when:** the designer has approved every line; each plays from the editor's *Play from here*.

### Phase 6 · The disconnect keeps what you won

*Logged off is safe* (the old Phase 6) landed from another session (`SAVE_VERSION` 66: nothing invades while you're
away, and every minute away banks Rested). This phase takes its place (D9).

- **Lane:** visit.mjs (the snap and the revert), run.mjs, combat.mjs `disconnect`, the stake beside Jack out and the No
  carrier card (Phase 2's), recap.mjs, coop.mjs (each player's visit), the save migration, GAME_RULES.md *Visits*.
- **Hands off:** fights, bosses, the triggers, prices.

1. **Nothing reverts.** At 0 Integrity you go home with everything the visit paid: XP, levels, the Pack, items, code,
   credits, contract steps, rooms cleared, rep. The Warm cache's stacks are the only thing lost. The reconnect wait
   stays.
2. **The stake shows the Warm cache only**: its stacks and their bonus beside Jack out (Phase 2's icons), struck
   through on the No carrier card. The card's restore line and the visit's snap go; the *Reboot* plays as picked.
3. **Co-op:** a guest keeps their own visit the same way.
4. **The save:** a run saved with a snap (`s.run.snap`) drops it on load, keyed on the field. `SAVE_VERSION` +1 when
   landing.

**Done when:** a disconnect mid-visit keeps the XP, Pack and contract steps and clears the Warm cache (a test); the
designer has died once on purpose and seen the card.

### Phase 7 · What opens when

- **Lane:** a trigger table in progression.mjs (each system's level or event, read by the level-up, the tips and the
  system), the gates in data.mjs, tips.mjs, table.mjs (the header), the rivals' roll (netrooms.mjs), invasion.mjs's
  start, runners.mjs (the offer to join), sites.mjs, scenes.mjs (the event transmissions).
- **Hands off:** bosses, prices, the demo switch.

1. **The triggers** in *What opens when*, in one table; a system's first appearance plays its transmission or tip.
2. **The event transmissions** Phase 5 wrote, wired to their triggers, with the 10-minute spacing.
3. **Older saves** keep what they have (a test on a level-20 save: nothing hides).

**Done when:** a scripted fresh save meets each system on its trigger and none before; the designer has played to
level 7; the tests pass.

### Phase 8 · Levels 1–14: what it pays

**Gate:** the designer plays the demo build from level 1 to 14 on one class first, with notes in the Log. This phase
tunes to that play, never to pass the bots.

- **Lane:** data.mjs `CLIMB` and the drop odds (gear.mjs `LOOT`), progression.mjs `levelGains`, store.mjs prices, the
  stash view, the map's left column (the goals tracker), earned.mjs and achievements.mjs (read only), docs/BALANCE.md.
- **Hands off:** bosses, story, the triggers, the demo switch.

1. **A smooth XP curve.** Kills to the next level jump sevenfold from 1 to 4 (23 → 160), sit flat from 5 to 10
   (170–172), then climb (data.mjs `CLIMB`). Each level should take a little longer than the last, about 12–15%: near 3
   minutes for level 1, near 45 for level 14, about 5 hours to 14, on the designer's 24-second fight.
2. **Drops.** Whites from 4% to 6–7% a roll; blues about every 40–50 kills (every 85 now), the regular upgrade WoW's
   greens are; yellows as they are.
3. **Goals in sight.** A goals tracker under Contracts on the map: the two or three earned pieces and achievements
   nearest done, each its reward's icon and a bar, filled in on its own (WoW's tracked achievements); and a card after
   a big finish (a server mapped, a boss, a chain, a goal) with what you banked and what's nearest next. People speed
   up as a goal they can see nears (Kivetz, Urminsky and Zheng 2006).
4. **No empty stretch** from 2 to 14. With the world opening by events, check where play still feels flat (8–9, 11, 13).
   Candidates: the second
   core skill at 2 (it's Flood for a Breaker, which the class pick already promises), presets at 9, a bases tier at 13.
   The designer picks.
5. **Upgrades show**: a protocol in the stash better than what's loaded wears an amber ▲, and so
   does the Loadout tab. With nothing equipped, a level-10 fight wins 17–58% of the time; a player who never opens
   Protocols hits a wall.
6. **Credits on a real clock.** One bot run made 7.8k credits by level 10 in 1.9 real hours, about 14 times `incomeAt`
   (store.mjs:43), so a shelf blue costs 13 minutes and undercuts drops. Measure the designer's credits an hour (`s.pace`)
   and set `incomeAt` to it, so the shelf costs the hours it was meant to (store.mjs:9). Components get a buyer before
   level 12 or stay banked (the designer's call).
7. **Difficulty**, from the designer's notes. Phase 2's pass found a level-1 fight costs about 60% of Integrity, with 4
   of 15 lost: too steep for the first hour. A normal fight may be won blind and should chip, not drain; some viruses'
   patterns carry the tension. Also the Breaker at 10 (37–40% lost, 58% of solo bosses won) and the Herder (16% lost).
8. **docs/BALANCE.md** regenerated (`node balance.mjs`): it still says 4% a level and *Signal*.

**Done when:** the designer's second pass; hours to 5, 10 and 14 measured on the designer's clock; the full suite green.

### Phase 9 · Closed test, then the demo

1. **Freeze.** Tag `demo-0.1` on the demo branch; it goes to the Restricted itch page.
2. **Five strangers**, each sent the Restricted page, watched over a screen share with no help for their first hour,
   then five questions: where they stopped, what confused them, what they'd do next, which class, would they keep
   playing.
3. **One fix session** for what they hit, landed on main and cherry-picked as `demo-0.1.x`.
4. **Open it**: the itch page Public, the Discord linked from the end card.
5. **The Steam call** (D2), after two weeks public, from telemetry and itch's own numbers: the median play time against
   Zukowski's benchmark (14 minutes across 130 Steam demos, 38–65 for the best), the share who finish, the follows. A
   Steam page then gets the demo as its own store page, a wishlist button in Settings, and opens ahead of a Next Fest,
   never first during one (Zukowski).

## Order and landing

| Phase | After | Beside it, if speed matters |
|---|---|---|
| 1 The demo build | sign-off | 3 (combat rules; shares no files) |
| 2 The first hour | 1 | — |
| 3 Floor 1's bosses | 1 | 1 |
| 4 The Resident, floor 2 in band | 3 (both change combat rules) | 5 |
| 5 Story and its end | 1 (the card) | 4 |
| 6 The disconnect keeps what you won | 2 (the stake's icons) | 3, 5 |
| 7 What opens when | 5 (its words) and 6 | — |
| 8 What it pays | 7, and the designer's play | — |
| 9 Closed test | 8 | — |

Side by side, the earlier phase lands first and the later one merges main before its last test run.

## Later: floors 3–4 (if D1 grows)

- The lair natives in three acts: TRIPMINE and FLOODWALL have two; HASHLORD and ECHOLALIA use generic acts
  (solo-bosses.md build step 4). Their own uniques (floor-items.md); floor 3's lair drops no lair items, floor 4's only
  Pager.
- The Resident's acts for wiper and the floor 3–4 families.
- RAT (floor 3) and Fileless (floor 4); floor 4's thread (Cold Start, Frostbite: threads.md); moth's transmission and the
  Claims letter; NULL CHOIR's transmission.
- Levels 17 and 21–25 bring nothing; 22 to 26 is about 5 hours with one skill.
- Tells pay 3–4 points of Integrity a fight against the 15–22 target (BALANCE.md).

## Log

*One line per phase as it lands: what landed, the commit, and what the designer said.*

- **Phase 1** (22 Nov): the switch (`dist/demo.mjs`, `build.mjs --demo`), the cap at 14 and floor 2's exit to *The full
  game*, content dealt on floor 2 at most (`dealFloor`), the `blackbox-demo` save with dev pages off and out of the
  bundle, Export/Import save and Feedback (Settings' Save card, the page-error card), opt-in telemetry and its Worker
  and page (`tools/telemetry/`), *demo 0.1* on the power-up, the demo workflow (butler) and the Pages retry, the end
  card's frame, the cold open's samples from the shared bank (fetched once) and the soundtrack's missing files gone, the
  loop's firewall and *Levels*' talents fixed. A level-14 bot save is 374 KB against itch's 5 MB. Waiting on the
  designer: the itch page (Restricted, full-screen embed), `ITCH_API_KEY` and `ITCH_TARGET`, the Discord invite, the
  Worker deployed; then the save across a reload and a new upload on itch in Chrome, Firefox and Safari.
- **Phase 1, deploy** (22 Nov): the itch page is up (matzahboy.itch.io/blackbox, Restricted, html5 channel; the `demo`
  branch pushes it with butler, its target written into the workflow), and the designer has played it there. The
  Discord is made (#announcements and #patch-notes read-only); its invite and the telemetry Worker are still to come.
- **Telemetry deferred** (22 Nov): the designer skips Cloudflare for now; with `LINKS.telemetry` empty the demo never
  asks and Settings shows no toggle (`telemetry.offered`). The Worker stays in `tools/telemetry/` for later. The
  Discord's channel link isn't an invite; the Feedback button waits for one.
- **Phase 2** (22 Nov): the stake beside Jack out (the visit's XP, contract steps and Pack; the No carrier card strikes
  the same through, steps included) and SPRAWL-00's *pays at once* corrected; the tour's jack-out step after the first
  win whatever came before, Help counting as engage, and no runner in SPRAWL-00's first ring until the tour's done; a
  click fires (a skill then a part, or a part then a skill), `fight-keys` says so; tips placed clear of their target,
  the buttons they name (`clear`) and a phone's tab bar, with no face on a phone; the text fixes (*Starts with* is the
  basic hit and the first core skill, 6% to level 6, no elite blue, no memory, a rest room only where there is one);
  `fight-wasted` from the second fight; No carrier's clock live and rounded up; the rooms map on a desktop the *Fit*
  (the designer's pick over *Tags*); on a phone the spoils card full screen (the stage's transform held it), Start
  sticky on the class pick, the capsule over the log line, the top bar fitted (Materials a crate, credits a coin under
  360 px); the practice wired behind an offer after the class pick, **off** until the designer has played it
  (`?practice`; tutorial.mjs `PRACTICE.offer`). Perf before and after (rooms idle, a boss fight; phone and desk): no
  change. The scripted pass (1440×900, iPhone SE, iPhone 13) reaches the first kill and a jack out in about a minute,
  every tip clear of its target. The full pass (desktop, a bot that hits the part attacking soonest and banks every
  win, as the tour teaches): first kill 71 s, first jack out 76 s, level 2 at 7.4 min (from wick's first contract), the
  first traced server's Connect at 23.6 min after 11 kills, 17 tips, none over its target, no errors. It misses the
  15-minute mark: each level-1 fight costs about 60% of Integrity (a minute's rest at home after each) and 4 of 15 were
  lost. That's fight numbers and pacing (Phase 8), left alone here.
- **Phase 3, RELAY-KING** (22 Nov): retuned for its level 5 and for gear (`bar` 0.7, `dmg` 1.1; below 6 its Replicator
  wears one ◆ and hatches every 6); the planner breaks the Relay under Flood (act 3's endless fragments). The reader in
  blues wins 25% at 4 and 73% at 5, yellows 22% at 3; the blind bot 0–19% in whites and blues. Its sheet in
  docs/boss-guide.md. The designer: "this should be good". PAGE NINE is built on `claude/demo-phase3-bosses` and lands
  after the designer plays it.
- **Logged off is safe** (from another session, `SAVE_VERSION` 66): nothing invades while you're away; Rested banks
  every minute away. The old Phase 6 is done.
- **Decisions, 23 Nov** (the loops analysis): D9, no revert on a disconnect, only the Warm cache lost (the new Phase
  6); D10, currencies stay; the XP curve, drops and goals tracker into Phase 8.
- **Phase 6** (23 Nov, `SAVE_VERSION` 67): a disconnect banks the pack and keeps XP, items, contract steps, rooms and
  rep; it comes home at 1 Integrity, and the Warm cache is all it loses. The snap, the revert and the card's restore
  line are gone (an old run's `s.run.snap` drops on load); the *Reboot* plays as picked, HOME's bar at your Integrity.
  The stake beside Jack out is the Warm box and the Pack; No carrier strikes the Warm cache through. A co-op guest keeps
  their visit the same way. Waits on the designer dying once on purpose.
- **Phase 6, after** (23 Nov, the designer): the No carrier card has a **Restore** button with its credits (the word for buying Integrity, `restore`) while you're
  short of a connect (its clock drops as you pay); Deadman's Switch reworked: a clean jack out that keeps the Warm
  cache for your next visit to that server, every 90 minutes.
- **Phase 7** (23 Nov): one trigger table, `progression.mjs OPENS`, kept as `s.opens` on a new character only (no save
  bump: a save without it is older and keeps every system on its old level gates; `opens.test.mjs` loads a level-20
  save and finds nothing hidden). Hiring opens on the first room won beside a runner; invasions on a server mapped or
  taken over; blips on the first jack out; the director's events on the turf letter; run cards on a traced run; rivals
  on the first vault; a hub's supply order on a first sale there; the Settlement run, the Rack pull and a runner's trade
  on a takeover, Kestrel's hub and Known; INIT's table (its header, orphans, Orphans contracts) on *Carrier*'s
  `sched.0412`; the Rig tab on the first achievement. The kit and enemy levels already matched D7. Eight approved
  transmissions wired, verbatim (runner helped, first jack out, turf, a server held, first vault, rival met, a
  runner's trade, the schedule page), each as soon as the one before it closes (`scenes.mjs` queues them; no gap), a
  runner's and a rival's by temperament. **Waiting on Phase 5** (its own wiring, no new trigger): Kestrel's and GLASSJAW's hub found (the Rack
  pull and supply orders open meanwhile with no transmission), PAGE NINE falls, floor 2 reached, CENTRIFUGE falls.
  No new look (the *Transmission* as picked; the Rig and the table's count just appear). Waits on the designer playing
  a new character to level 7.
- **Phase 8, before the designer's play** (23 Nov; only the steps the plan already numbers): `CLIMB` 1–14 a straight
  line (on the pacing table 3 minutes at level 1 to 45 at 14, about 5 hours to 14 as before; 20 and up unchanged;
  `PACE_TARGET` 0.5 h to 5, 2.4 to 10); whites 6.5% a trash roll, a blue about every 45 kills (`LOOT`; the loot sim
  finds 1 in 36 at levels 1–10, quests and bosses included); the amber **▲** on a stash protocol that beats its slot
  and on the Loadout tab (`isUpgrade`); `goals.mjs` lists the goals nearest done, pins first. Its look waits on the
  designer: *Rows*, *Bars* or *Compact*, shown as screenshots. The finish card waits behind it. BALANCE.md regenerated with its
  prose fixed (6% a level, Integrity). kits-crew's crew claim went `todo`: the new odds re-deal the sim's dice
  (Herder 69% to the Demolitionist's 92%). Steps 4, 6 and 7 wait on the designer's notes.
- **Phase 8, Goals** (24 Nov, the designer: Rows, collapsible, pinned and auto): the map's **Goals** under Contracts
  replace Pinned. Three rows: pins first (an earned piece's or an achievement's), then the nearest done. A goal that
  moved in the last 30 minutes of play leads, picked again only at a calm moment. A class's climb and anything under
  10% are left out. A click on the header folds it; on hover a row's pin pins it and an auto row's × dismisses it
  (the next takes its place; `goals.mjs`). The finish card (`finish.mjs`): a server mapped or taken over, a boss, a
  floor job or a tracked goal brings a card once you're off the run, with what it paid and the next goal.
- **Phase 5** (24 Nov): the five waiting transmissions wired verbatim through Phase 7's path, no new trigger system:
  Kestrel's hub (`OPENS.rack`), GLASSJAW's hub (`hubTrace`), floor 2 reached (`descend`: LANTERN's arrival), and a floor
  job's Boss step falling (`progression.mjs FALLS`: PAGE NINE brings wick's; CENTRIFUGE brings LANTERN's, then wick's at
  once, no gap). wick's goodbye opens the end card: the demo ends once *Carrier* is delivered and both are heard. The
  designer approved *Carrier*'s two extra letters (wick after step 1, Halcyon Claims after step 3; built) and the end
  card's line, *Floor 3 and below are in the full game.* The editor lists every transmission with **Play from here**
  (`?playtest=scene&id=`). Only the bosses' fall is hooked; their content waits on Phase 3. The designer kept the letters' subjects (*lantern*, *Coverage notice*). Done.
- **Phase 3, PAGE NINE** (24 Nov): floor 1's chain boss in the Boss step's road server's Core, its letter at level 6, at
  your level from 6 to 8. *Premium Paid* (one part Insured a cycle in board order, the next shown; it can't break and
  gets back what it took), *Filed Early* (its charge lands a cycle before its attack), act 2 *Claim* (what comes back
  hits you), act 3 *Double indemnity* (two Insured); its ledger art; its uniques, Standing Order and Beneficiary (6), came on 28 Nov as the mid-point chase. Sized for whites and
  blues a level behind (`long.dmg` 0.3, `bar` 0.9): the reader wins 59% at 6 and 19–38% at 7, where gear steps up at
  item level 7. A save holding the step from RELAY-KING's stand-in moves to PAGE NINE's server from level 6. The
  designer: "assume greens and whites a level behind, land pagenine". Filed Early's reading and acts 2 and 3 are my
  calls, unplayed.
- **Discord linked** (24 Nov): `LINKS.discord` is the invite (discord.gg/KyBUKuDRF); the Feedback button and the end
  card open it.
- **Phase 4, floor 2's bosses** (28 Nov; blues at their level, 12 seeds, read / misread / blind): each lair boss's act 2
  brings a cast of its own on an 8-cycle rhythm (SIGINT's cooldown; `nativeacts.mjs ruleCast`), and the planner keeps
  SIGINT for it. DEADBOLT *Tumblers* (a broken Mutex reboots, the lock comes back, 45% of your max) 68/59/30; BACK
  ORIFICE *Roll call* (every part strikes at once, ×2; shut ports take 65%) 65/56/32; PATCH TUESDAY *Forced restart* (the
  Surge ×5) 70/60/30; SLEEPWALKER *Sleep talk* (the Alarm ×6) 73/70/25. SHAKEDOWN's *Leverage* holds with the Demands
  broken (30% of the Collector a cycle; breaking a Demand rushed it before): 82/70/27. MIRRORSHADE 73/38/10 and
  CENTRIFUGE (14) 66/33/23 untouched. A floor 2 row in genesim.test.mjs; their sheets in docs/boss-guide.md. The audit's
  `nb-patchtuesday` is `nb-patchday`. Per subclass (of 12): the Warden and the Sysop 0–1 on the worms and MIRRORSHADE,
  the Sysop 0 on SLEEPWALKER, the Herder 3 and the Hijacker 0 on DEADBOLT, the Phantom 2–3 on SHAKEDOWN and CENTRIFUGE;
  flagged, not tuned. My calls, unplayed: each cast, its size, and SHAKEDOWN's cap. **The Resident is next** (not
  started): at 12 the blind bot matches or beats the reader for every family (worm 75/75/78, ransomware 47/44/38,
  ghostroot 75/72/84, botnet 81/84/91; cryptominer and logic bomb 100 for all), solved.mjs not yet checked.
- **Phase 4, the Resident** (28 Nov; blues, 12 seeds, read / misread / blind at 12): every floor 1–2 family in three acts,
  act 3 its nature on each lash: ghostroot **Haunt** (Scrambles you), botnet **Horde** (the C&C's Volley), cryptominer
  **Overclock** (the Hash lands and climbs), logic bomb **Short Fuse** (2 off the fuse), beside the worm's Outbreak and
  the ransomware's Lockdown (`acts.mjs LASH_VERBS`). Why the Backlash never separated: the planner dodged it even blind
  (read under `ignores`, not `answers()`), and the lash cost less than the dodge. It now lands at least 20% of your max
  (`ACTS.max`), read under `answers()`, through a Decoy's bend. Worm 75/68/47, ransomware 60/60/34, ghostroot 66/49/27,
  botnet 69/29/6, cryptominer 81/45/13, logic bomb 79/45/14; acts 13–20 cycles (`bar` per family). Off band: ransomware
  90 at 8 and 52 at 5, worm 96 at 5 (below 10 it's the four classes). solved.mjs's incoherence was the same dodge, plus
  the 80-cycle cap: at 14 the Bastion's planner still loses on time (uncapped, the Warden wins the ransomware's in 74–85
  cycles); at 10 the planner now beats the kit and blind players in every class. Per subclass (of 12): the Warden and the
  Sysop 0–1 on the worm, ransomware and ghostroot (fragments kill them in act 1; the rest is the cap), the Sysop 0 on the
  botnet and cryptominer, the Hijacker 0–3 on the botnet and ransomware; flagged, not tuned. A genesim row at 12; the
  sheet in docs/boss-guide.md. The botnet's Resident wears the cobra, the cryptominer's and logic bomb's the strongbox
  (their art). My calls, unplayed: the four act 3s and the lash's size. Waits on the designer fighting each family once.
- **The first 30 minutes** (28 Nov; the pacing bot, 4 classes × 3 seeds, fresh saves to level 6). Before: every
  floor-1 family by level 3 in all 12 runs (the Ghostroot is veiled below 3, by design), but about one fight in ten has
  three parts, the first at level 2 to 4 (12% of wild fights at 1–5); a mutation first at 3–5 (2 runs met none by 5);
  thirds met: the Mirror in all, the Lockbox, Decoy, Zip Bomb and Hotspot in some. Why: SPRAWL-00 deals most fights to
  5 (its rings are levels 1–3), and its level-3 ring rolls the plan's 70% three-part share less the one-stranger rule.
  After: a stray in the outer ring brings three parts when its family has a third open (`CONFIG.zone.fullFrom`): the
  first three-part fight at level 2 in 11 of 12 runs (3 in the other), 15 a run to level 5 (10 before), the Lockbox
  met in 11 runs (10). No new rule. Mutations are unchanged.
- **Adware and Scareware** (28 Nov), from the kept roster, as room bodies (families.mjs: only a room rolls them, by
  author, level and floor). Adware (TOLLGATE, floors 1–2, from 3): the Ad Spawner's Ads, 3 alive at most, none after
  cycle 12; each live Ad lifts the Popup's Pop 30% (*+N ▸ POP* on its row); the first 4 broken pay 4 credits each.
  Scareware (PALEMASK, floor 2, from 8): the Alert's False Alarm is a bluff half the time, never the first; a bluff lands
  plain and an answer on it is spent (*BLUFF*); the beat lamp by the cycle, a real chip pulsing with it, a bluff
  flickering off it (opacity only, while the fight is on screen). Their sounds and themes are the Trojan's and the
  Ghostroot's until the designer hears their own. Phone audit (a level-12 fight, three runs each): 25–31 frames a
  second before and after, desk 17 both. My calls, unplayed: the 30% lift, the 4-credit pay, the bluff share, the
  lamp's 1-second beat.
- **Elites' two clocks** (28 Nov; `solved.mjs` elites, 12 a cell, the four classes' average, planner against a first
  try, learner 30): before 87/94 at 7, 88/88 at 10, 86/80 at 14. Once a fight an elite with a clash times a one-off
  Overcharge on another attacker onto its seal's or cast's cycle (tells.mjs `twoClocks`; it comes in 30 of 31 clash
  fights), a red clock on both chips. After 89/92 at 7, 92/84 at 10, 92/81 at 14: a gap of 8 to 11 points at 10 and
  14, none at 7, where the kit player (no tells read) wins every elite: the elites at 7 are too soft for any read to
  matter. Not yet clear, because the planner answers both clocks in only about one fight in five: the seal's part wears
  4–5 ◆ with 3 cycles' warning, and cutting the Overcharge needs its part brought to a tick ahead. Teaching it that is
  tuning against the bot, so it waits on the designer's play. Ordinary fights untouched. **PAGE NINE now** (read /
  misread / blind, 6 seeds × 8 subclasses): 63/54/79% at 6, 75/67/50% at 7, 83/92/75% at 8. Level 7 is no longer a wall
  (19–38% in the Phase 3 log), but at 6 blind play beats reading.
- **PAGE NINE, blind loses** (29 Nov; blues at your level, read / misread / blind, 8 subclasses). Why blind won at 6:
  the planner never read Insured (its aim checked it, then a class plan or proc retargeted onto it), so reader and
  blind both fed it and ate the same ~110 a fight from act 2's Claim, and act 1's refund only slowed anyone. Now the
  planner never hits the Insured part (`heedFloor`), and in act 1 a direct hit on it bills you a quarter of what it dealt
  (*PREMIUM DUE*; a burn's tick pays nothing; `FB.prem.paid`); `bar` 0.9 → 1.2 so the acts run 15–20 cycles (13/13/20
  before, 11/13/16 once the reader stopped wasting hits). Before (6 seeds) 63/54/79 at 6, 75/67/50 at 7, 83/92/75 at 8;
  after (12 seeds) 92/42/0, 100/63/4, 94/50/2. The Infiltrators win 8–9 of 12 at 6 and 8 (their burns tick on the
  Insured part); a level behind, blues 75/17/0, 67/17/0, 75/25/0 and whites the same but 29% read at 8 (before 29); the
  Infiltrators 0–3 of 6 there at 7–8. Phone audit (level
  6, fight): 23.8 → 24.4 frames a second, desk 10.6 → 10.8. My calls, unplayed: the quarter and the bar.
- **Motivation fixes** (29 Nov, from the demo audit; the designer's picks): (1) the Feedback report carries a **play
  timeline** (`timeline.mjs`): minutes of logged-on play to each level, each boss's first kill, floor, chain step and
  the end card, every disconnect, the last thing done and when, the class and subclass; nothing is sent. (2) **Rested**
  on the Level chip as *Ghost + tick* (picked over *Ghost* and *Dashes*), its rule in the tooltip, and one line back
  from half an hour away (*Back after 14 h: Rested +N XP, Halcyon retainer +N credits.*). Numbers unchanged. A phone
  hides the Level chip, so it shows no band. (3) The **end card** in the designer's order: *End of the demo* large,
  the stats, CENTRIFUGE's drop, *In the full game* spelled out (floors 3–8, levels to 50, Implants from 15, subclass
  skills to 38; the designer: words over icons here), *Your save carries over.*, Follow on itch.io filled first.
  Crew bosses at 18 was dropped: KESSLER-FARM-00's open at 7 in the demo. *Floor 3 and below…* is gone (the list says
  it). Whether the drop stays on the card is still the designer's call. (4) **Goals the demo can't finish** are *Full
  game* (`achievements.mjs demoReach`, the median run at the pace table's 7 hours to 14): One Way and Turnout (a run
  has about 2 Hunter chase boards on floor 2, 6 wins with refills), Dray and Tailgate (past the cap; 10 contracts),
  On Retainer, Curator (99 uniques at or under 14), Rack Down and Quarantine's 25 (12 and 16 wins), Bloodhound (22
  servers on floors 1–2), Squatter's Rights. Street Atlas, Dead End, Waybill and Regular stay in reach. Out of Goals,
  Nearly there and pins; their Ledger lines say *Full game*.
- **Audit batch B, copy** (2 Dec): the contract letter's limits (ten offers, six held), wick's first-server lines on
  the D9 disconnect, demo runners roll only live traits, a part's card names the class's hit, ELITE in place of ◆ CREW,
  caches pay credits, the tooltip walls cut to name, kind, line and answer, LANTERN's call sign, subclass tips their
  Edge rule, the end card's floors and Implant slots, Settings, the top bar, achievements and the back-from-away line.
- **Audit batch A, tips and tour** (2 Dec): the tour no longer finishes itself (`settleTips` skips tour steps; 1/3 on a fresh save, engage and jack out show, no runner in SPRAWL-00's first ring); tips wait for cards and close for a transmission; no general tip in a live fight; the first-fight tip keeps its seen steps; the tip above the fight's words; wick's copy fixed (the ♛, six contracts, ticks, elites, caches, talents).
- **Audit batch C** (2 Dec): the end card waits for *Carrier*'s delivery card, its pick and the finish card (the
  finish card now waits for the pick), then stops the game; played in the demo build from a bot save at the Boss step:
  delivered, picked, finish card, end card, still up after a reload. Full House, Five of a Kind, Cantor, Polyglot, Full
  Repertoire and Drop-in are *Full game*; 14 has no Next, Loadout marks subclass skills past 14, the floor list marks
  floors 3–8. A save that won't load is kept aside, a blocked one says so; the login is saved and a reload resumes at
  the class pick. No Rested or Warm XP at the cap; home fights dealt on floor 2.
