# BLACKBOX

A hacking game in the browser, played on a terminal. You fight viruses part by part, walk servers room by room down
eight floors of a network, and climb one of four hacker classes to level 50.

**Play:** [davebee123.github.io/Blackbox](https://davebee123.github.io/Blackbox/) (GitHub Pages deploys the build of
`dist/` on every push to main). The game saves in your browser.

**Website:** [`site/`](site/) is the game's website (static, no build step), deployed by Cloudflare Pages on every push
to main (build command: none; build output directory: `site`).

## Run locally

Needs Node.js. No packages, no build step.

```sh
node serve.mjs
```

Open http://127.0.0.1:4173. The content editor is at `/editor.html`.

**The hosted build.** `npm ci && node scripts/build.mjs` writes `build/`: `dist/` as one minified script
(`app-<hash>.js`, esbuild, its dynamic imports made static) and one stylesheet (`index.html`'s sheets in order), every
other file copied but the editor. The Pages workflow (`.github/workflows/pages.yml`) builds it and deploys `build/`.

**The demo** (docs/demo-plan.md). `node scripts/build.mjs build --demo` builds floors 1–2, capped at 14 (`dist/demo.mjs`).
The `demo` branch and `demo-*` tags deploy it to itch.io with butler (`.github/workflows/demo.yml`; a tag's number is
the build's). A release is a tag (`demo-0.1`), a hotfix the next one (`demo-0.1.1`), cherry-picked from main. The
designer's links (the Discord, the telemetry Worker, the itch page) live in `LINKS` in `dist/demo.mjs`.

**Telemetry** (`tools/telemetry/`): a Cloudflare Worker (free tier) with a D1 database. Once: `cd tools/telemetry`,
`npx wrangler login`, `npx wrangler d1 create blackbox-telemetry` (its id into `wrangler.toml`), `npx wrangler d1 execute
blackbox-telemetry --remote --file schema.sql`, `npx wrangler deploy`; optionally `npx wrangler secret put STATS_KEY`.
The Worker's URL goes in `LINKS.telemetry` (empty: the demo never asks); the same URL (with `?key=`) is the page that reads the numbers back.

## How a session goes

- **SPRAWL-00** is where you start: a starter server laid out as a plus (netrooms.mjs `sprawlGraph`): twelve
  rooms with a stray in each, a level a ring (1, 2, 3; the outer ring's strays three parts, `CONFIG.zone.fullFrom`), RELAY-KING's Core at the top arm's tip. Kill them to trace the servers linked to it. A room fills again 90 seconds after its stray falls. Its
  Core (RELAY-KING) opens from level 3.
- **Floors.** The network is a stack of eight floors. Each server you trace sits on one, at a fixed level; each floor
  has an exit down.
- **Rooms.** `connect` to a server and walk its rooms: fight what holds them, take the vault's key from its elite, beat
  the Resident in the Core to take it over. `jack out` banks your pack.
- **Contracts.** Mail brings jobs from your crew and from Halcyon Mutual, a floor's job chain, and threads you stumble
  on in rooms.
- **Invasions.** Servers on your network send invasions home. Each chips your Integrity until you intercept it, and
  they're the only source of daemons.

[`GAME_RULES.md`](GAME_RULES.md) holds every rule as built. It is the single source of truth.

## Developer URLs

Every playtest URL runs on a fresh state that is never saved. The real save is never read or written.

| URL | What it opens |
|---|---|
| `/?dev` | The real game with developer commands on (and `window.__bb`, the live state, for tests). |
| `/?bench=<name>` | A test bench: its own save (`blackbox-bench-<name>`), developer mode on, a BENCH tag. Add `&as=<subclass\|class>&level=<n>` to start as that character, `&curve=8` for an 8% level curve. |
| `/?bench=arena` | A bench with the Dev drawer open on the **Arena**: every fight, searchable. `&as=<subclass>&level=<n>` builds that character (again whenever they change). |
| `/?flow` | Continuous time on the fight board (data.mjs `FLOW`): the virus on 2.5 s cycles, your skills off the beat (a press fires at once, combat.mjs `actNow`; cooldowns in seconds, 0.6 of their cycles, key 1 its own 2 s (data.mjs `flowCd`); 1 s of recovery after a skill), the board one track looking 15 s ahead, its chips sliding into Now (app.js `setBand`). Set aside after playtesting; never in the demo. |
| `/?buffer` | The class meters on for the session (data.mjs `metersOn`), set aside after playtesting; not in the demo. Goes with any other flag. |
| `/?playtest=cryptjack` | A paused fight against a fixture or strain (`splinter`, `ghostroot`…); `random` for a wild one. `&level=`, `&cls=`, `&sub=`, `&family=`, `&seed=`. Type `resume`. |
| `/?playtest=boss:<id>` | A paused boss fight (`resident`, `repoman`, `choir`…), geared for `&level=` (10 by default). `&family=worm\|ransomware` for the Resident, `&cls=`, `&sub=`, `&seed=`. |
| `/?playtest=part:<id>` | A fight with that part, at the level it opens (or `&level=`); `part:<id>.exe` its .exe build. |
| `/?playtest=fx` | The ability effects playtest: a panel that fires every ability's effect (a helper's jab and Hooked's pull among them), at each Screen effects level and mastery tier, as a hit, crit, hit on ◆ or miss, with a status for it to cash in, and a burn's tick by how far it has run down. `&cls=`, `&crew=<class>`. Virus attacks: every chip theme's strike on your bar, the lash, and what isn't a hit on you (Scramble, Replicate, Patch, a cast, a seal), as a hit, crit, blocked, evaded, a charge or a boss's beat, with today's sound or their own in a style. |
| `/?playtest=run` | Connected to a fresh server. `&family=worm\|ghostroot`, `&template=mailhub\|mirror\|archive\|lab` (its rooms' kind), `&depth=<floor>`. |
| `/?playtest=rooms` | One server as rooms, clocks ten times as fast. `&class=`, `&level=`, `&kind=`, `&size=small\|medium\|large`, `&floor=`, `&boss=a\|b\|c`, `&hunter=patrol\|track`, `&card=surge\|escort\|pack` (a run card), `&seed=`, `&puzzle=<board>` (its room, and you in it), `&seen` (every room discovered). |
| `/?playtest=story&beat=<id>` | A test save at a story beat (the editor's *Play from here*). |
| `/?playtest=scene&id=<id>` | A transmission on a test save, over the map (the editor's *Transmissions*, *Play from here*). |
| `/?shell=plain`, `/?tod=night\|dawn\|day\|dusk` | No CRT shell; another time of day outside the window. |
| Co-op | Two benches in two tabs, then `coop host` and `coop join <code>`: [`docs/coop.md`](docs/coop.md). |

Common developer commands (with `?dev` or on a bench; the **Dev** drawer above the prompt has buttons for most):

| Command | Does |
|---|---|
| `bench <subclass\|class> <level>` | Starts this bench over as a ready character. `bench list`, `bench delete <name>`. |
| `developer level <n>`, `developer server <n>` | Sets your class's level; sets a floor under your server's level. |
| `developer location <family>` | Traces a new server of that family on the map. |
| `developer fight <kind>:<id> [level] [seed] [leaning=…] [objective=…]` | Starts a fight at home: kinds `family`, `strain`, `ice`, `part` (`part:<id>.exe`), `elite`, `boss`, `holder`, `rival` (`rival:kudzu.2`), `invader`. `developer fight again [refill]` the last one again. |
| `developer parts` | The parts roll's numbers and mix. |
| `developer event [card]`, `developer runcard [kind]`, `developer invade [kind]` | Deals an event card; a run card (this run, or the next connect); sends an invasion. |
| `developer levelup preview`, `developer thread preview`, `developer scene <id>`, `terminal preview` | Plays the level-up, a thread's windows, a transmission, a boot look. |
| `crew sim <class…>`, `online sim` | Bot crewmates in your fights; the old simulated pool on a save with no network. |
| `reset game` (twice) | Starts over from level 1. Settings stay. |
| `stuck` | Saves with known stuck states cleared and reloads onto the map (`stuck.mjs`). |

## Tests and landing

```sh
npm test               # before a commit: every fast file, and the slow simulations the changes reach (about a minute)
npm run test:full      # everything (the Tests workflow runs it on every push to main and claude/ branches)
npm run test:plan      # what npm test would run, and why
node scripts/land.mjs  # land a branch: merge origin/main, test the merged tree, push it to main
```

[`CLAUDE.md`](CLAUDE.md) has the workflow: testing, landing, saves, parallel sessions and the designer's standing rules.

## Code map

Plain ES modules, no build. `dist/` is the game; the root holds the tests and the simulations. Every file opens with a
comment saying what it does.

### Engine and rules

| File | What it does |
|---|---|
| `dist/combat.mjs` | The engine: pure and deterministic, commands in, events out. Fights, XP and levels, the save and its migrations. Every drop goes through `addItem`: the stash, else the overflow (`drainOverflow`, `makeRoom`; Connect off while it holds any). |
| `dist/data.mjs` | Every tunable number: abilities, classes, families, strains, guards, bosses, floors, and `createVirus`; the level curve (`power` compounding for enemies, your slow `own` line, the 4% `line`, the `lift` between, gear's `gearFill`, smooth depth (`CONFIG.floorStep`: `mobPower`'s step), the coefficients' `damageRef`, `tickRef` and `dotRef`); fight length (`CONFIG.length`: Integrity up and hits down by level, a solo boss's own `long` size and enrage); boss rounds (`ROUNDS`: combat.mjs `roundOf`); the level gap above you (`CONFIG.gap`, misses, `resist`: combat.mjs `gapDealt`, `gapTaken`, `resistChance`). |
| `dist/classes/` | Each class's subclasses: `<class>.data.mjs` their skills and talent tiers, `<class>.mjs` what they do in a fight (talents on the shared events: the `event` hook); `kit.mjs` talent helpers. |
| `dist/talents.mjs` | The talent tiers' save migration (old ranks and picks to tiers) and the bots' picks (`botTiers`). |
| `dist/parts.mjs` | What a wild virus is made of: its basic, signature and third parts, rolled by named constants (`PARTS`), the strains' spread (`PARTS.spread`), and an elite's clash. |
| `dist/exe.mjs` | The .exe builds: a part's rule harder or bent (`EXE`), and their roll from floor 4 (`EXE_ROLL`; echoes are `PARTS.echo`). |
| `dist/genes.mjs` | The gene library: every family, strain, third part, mutation, tell and guard rule in one shape, and the elites' clashes (`CLASHES`). Data only. |
| `dist/authors.mjs` | The crews that write viruses, each with signature genes, builds and bosses. Data only. |
| `dist/genome.mjs` | A virus's genes in play: `scan`, `inspect` and the rules' chips. |
| `dist/families.mjs` | Attack sets, the room bodies (the Trojan, Adware, Scareware: `openOn` by level and floor), the Cryptominer's, Wiper's, Botnet's and Logic Bomb's rules (any fight), and the rules every room fight shares. |
| `dist/tells.mjs` | Solo tells: the big moves a part announces ahead (charges, casts, seals), Scareware's bluffs (`bluffed`), and an elite's two clocks (`twoClocks`). |
| `dist/interrupt.mjs` | The interrupt: crossing a part's 50% or 25% tick on its due cycle cancels its move. |
| `dist/order.mjs` | The order levers: parts whose right moment to break depends on the board. |
| `dist/acts.mjs` | Boss acts: a boss's three acts as act bars (each a fresh board from act 1's board, rules and tells), their pacing (`ACT_BARS`: Integrity, hits, rounds and enrage an act), and its beat (the Resident's Rent: `RENT`, `rentLand`; a Mimic, a Decoy). |
| `dist/actbreak.mjs` | Presentation only: the act break as a boss starts its next act (the strip, the board's parts coming back with it; *Act goes dark*, `ACT_END`: the boss's figure held at 0 through the breath, `figureAt`, and the done segment's flare). |
| `dist/landlord.mjs` | The Residents, in every Core in place of the Resident in acts: the Collector ♛ and two parts from the pool (`RESIDENT_POOL`, drawn by `residentPair` in data.mjs from the server's seed), each part's move landing by landing (`residentMove`), what a move that isn't a hit does (`residentLand`), what a cut on each does (`landlordCut`), the Bouncer's, Shuffler's and DDoser's hooks on your hits and keys, and the planner's read (`landlordFirst`). |
| `dist/floorbosses.mjs` | The floor 1 to 5 bosses' rules (PAGE NINE's Premium Paid, CENTRIFUGE's Bidding, SHAKEDOWN's Ransom Clock, SHOULDER SURFER's Replay, RECURSION's Call, NIGHT DESK's No Timeout, BYZANTINE's Vote, CAMSWARM's Telnet Sweep, GRACE PERIOD's Grace, EXIT NODE's Rollback), their phase verbs, and their uniques' hooks. |
| `dist/nativeacts.mjs` | Floor 2's lair bosses' act rules (DEADBOLT's Tumblers, BACK ORIFICE's Round robin, PATCH TUESDAY's Out of band and Hotfix, SLEEPWALKER's REM and Night Terror, MIRRORSHADE's Shatter), their board numbers, and each act 2's own cast (`ruleCast`: a tell on its own rhythm that never waits for a slot; the planner keeps SIGINT for it). |
| `dist/mechanics.mjs` | The mechanics list: twenty third parts built lean, each rule's hooks in one place. Eleven strains and the eleven mutated ones are built from them (`STRAINS`). |
| `dist/situations.mjs` | The moment on the board each situational skill is built for; the tray lights it. |
| `dist/raid.mjs` | Crew bosses: phases and mechanics for KESSLER-FARM-00's three. |
| `dist/planner.mjs` | The scripted fight player for every class, used by the simulations and bot crewmates. |
| `dist/research.mjs` | Part research: what you know of a part grows with what you do to it; a won fight's rows (`researchRows`). |
| `dist/finish.mjs` | The finish card after a big finish: what finished, what it paid, the next goal. |
| `dist/goals.mjs` | The map's Goals: pins, then the earned pieces and achievements nearest done (the demo's own only: achievements.mjs `inBuild`); picked at calm moments, folded or pinned from the tracker. |
| `dist/progression.mjs` | What each level brings on every track, what opens when (`OPENS`: a new character's event triggers; `opens.test.mjs`), the play clock, and old saves' progression migrations. |
| `dist/mastery.mjs` | Ability mastery: use evolves an ability's effect through three tiers. Cosmetic only. Switched off for now (`MASTERY.on`). |

### Gear, loot and daemons

| File | What it does |
|---|---|
| `dist/gear.mjs` | Protocols: slots, rarities, item levels, stats and rule affixes; flat numbers lifted at their level, and the ones that carry your power filled (`liftItem`, `liftFx`, `FILLS`, `curveRestore`); worn gear keeping up (`wornLevel`, `statsAtLevel`). Pure data and functions. |
| `dist/sets.mjs` | Sets: piece counts and their bonuses in a fight; rebasing (a worn piece runs at its set's newest worn version); each source's odds (`SET_LOOT`) and a slow set's extra pity (`SET_PITY`). |
| `dist/earned.mjs`, `dist/content/earned.mjs` | Earned pieces (a floor feat's unique): their counts in one table, each from its band, the piece once it fills, and the map's pins. |
| `dist/faction-gear.mjs` | Faction gear: implicit lines on a faction's items, and the five faction uniques assembled from parts (feuds, receipts). |
| `dist/salvage.mjs` | Components, one currency every broken part drops. |
| `dist/store.mjs` | Every hub's Shop, one shape: tools, the shelf (rerolls every 30 minutes of play), the chase line, codebases; `buy`; selling a protocol (`sellAt`, a hub's Sell window). |
| `dist/chase.mjs` | The other hubs' chase protocols' rules (Failover to Crescendo), on the class hooks. |
| `dist/daemons.mjs` | Daemons: programs that fight beside you, dropped only by invasions. |
| `dist/daemons-view.mjs`, `dist/daemons.css` | The Loadout's Daemons tab: the party with each one's 12-cycle bar. |
| `dist/daemon-sprites.mjs` | A mirrored ASCII sprite for each daemon, drawn from its id. |
| `dist/protocol-glyphs.mjs` | Each protocol's own ASCII picture, from its kind, name, main stat and rarity. |
| `dist/ascii3d.mjs` | Spinning ASCII wireframes for item tooltips. |
| `dist/glyphs.mjs` | The game's line-drawn 16×16 icon set. |
| `dist/part-status.mjs` | A part's statuses as chips on its board row: each one's glyph, cycles left and tooltip. |
| `dist/view.mjs` `statusPanel` | The statuses on you as squares in the HUD's Status column: each one's glyph, number and tooltip (`statusChip`). |
| `dist/view.mjs` `classMeter` | A class meter (combat.mjs `meterGain`, `meterCost`, `meterHolds`; data.mjs `METERS`): five amber pips under your bar in the class's shape, the spender's damage now in its tooltip. |
| `dist/data.mjs` `METER_TALENTS` | The eight talents' rules with the meters on (`metersOn` swaps them into the trees; each one's code checks `hasMeter`). |
| `dist/data.mjs` `SUB_METERS` | A subclass's hooks into its class meter: its fill (in the skill's own code, behind combat.mjs `subMeter`) and its second spender (`meterOf` merges them; `meterExtra` for a spender with its own damage); the fill's sentence on the spender's key tooltip. |
| `dist/meterfx.mjs` | A class meter's fills and spends: keeps the pip row across re-renders and plays a change once, each class its own way. |
| `dist/view.mjs` `gearSquare` | Your conditional gear as one amber square leading Status: the count that holds, red for a cost, every rule in its tooltip. |
| `dist/content/items.mjs`, `dist/content/sets.mjs` | The uniques and the sets, as data. |

### Servers, rooms and the network

| File | What it does |
|---|---|
| `dist/run.mjs` | Runs: connecting, the pack, banking at jack out, the run commands on rooms. |
| `dist/visit.mjs` | A visit's Warm cache (all a disconnect loses), its ladder's markup, and the migration that drops an old run's snap. |
| `dist/floorplan.mjs` | A server as a graph of rooms: moving, fights, caches, the hunter, the vault and the Core; the server kinds, a Router's one-way links among them; the reboot (a traced server's fight rooms come back together once all have fallen; a Mapped one goes offline for it: offlineLeft), which opens a depth (`deepen`). |
| `dist/depths.mjs` | A traced server's depths (docs/depths.md): a reboot opens one more small map under it, past the Core; its rooms' rules (Hot, Paired, Back to back, Overvolted, Forked, Fast clock) and the Windfall. |
| `dist/objectives.mjs` | A room fight's objective (`e.objective`): Priority, Uptime, Backup, Clean run and the Exfil's upload, their roll, rules, board text and bonus. |
| `dist/netrooms.mjs` | Every server on the real save as a room graph, kept on its location; takeover and Root rooms. |
| `dist/floorplan-view.mjs`, `dist/floorplan.css` | The rooms page: the server strip and the room map with its pop-up card and the contract tracker (view.mjs `serverTracker`). |
| `dist/floors.mjs` | The eight floors: each one's diagram of server slots, generated from your network's seed; each floor's lair boss (`lairBossFor`), holder (`holdersOf`) and signature kind (`FLOOR.signature`). |
| `dist/hidden.mjs` | Unknown servers along your floors' links, and tracing them. |
| `dist/address.mjs` | Every room's grid address (C2). |
| `dist/zone.mjs` | SPRAWL-00, the starting zone. |
| `dist/rogue.mjs` | Rogue servers, where viruses gather (a floor-2 Pit's, a floor-3 Gauntlet's and a floor-4 Pit's last room hold SHAKEDOWN, RECURSION and BYZANTINE), and the KESSLER-FARM-00 crew dungeon. |
| `dist/root.mjs` | Root access: perks on a server you hold, by respawned rooms cleared. |
| `dist/sockets.mjs` | Sockets: build a program in a cleared socket room; it changes its own server. |
| `dist/specials.mjs` | Server specials: each traced server's rule (an upside and a cost) from its seed, its pull on invasions, and its leaning's id (`leaningOf`). |
| `dist/leanings.mjs` | Leanings: a server's one positive rule (Venting, Wind-up, Brownout), its multipliers in the fight and what it has paid. |
| `dist/rivals.mjs` | Rivals: runners from the cast who race you to a server's vault and fight you two or three in a row; lineup by faction, counter-picks by temperament; `huntsYou` (runners.mjs) marks one red. |
| `dist/runcards.mjs` | Run cards: the director's Surge room, Escort, Hunter pack and Open vault inside a run. |
| `dist/sites.mjs`, `dist/sites-view.mjs` | Quest sites the director mounts on your floor, in turn: the Settlement run (a crew's rig: its lock, pay and the lock landing) the Rack pull (Kestrel's rack: its cage's components and receipts) and a runner's trade (a runner you've met: their Resident, a tier, a codebase, a lead, their stamp); their map nodes, cards and threat-rail rows. |
| `dist/puzzles.mjs`, `dist/puzzle-view.mjs`, `dist/dexgame.mjs` | Puzzle rooms: eight boards that aren't fights, five logic and three real-time (`DEX`: Trace, Juggle, Ricochet, played by dexgame.mjs, the board told `start` and `end`); every board's tier (`TIERS`: Easy, Normal, Hard); the cryptogram's key (`s.cipher`); the Terminal room's *Narrow it* (`nGreps`); the board's own screen in the map's place (`puzzlePanel`, `.pz-screen`). |
| `dist/forensics.mjs`, `dist/logsweep.mjs` | Log sweep: a short detective puzzle in an incident file (logsweep.mjs builds the logs: a thread's process log). |
| `dist/traffic.mjs`, `dist/travelfx.mjs` | Ambient packets on the room map; the step between rooms as a train of code (into a live virus's room, the *Split*). |
| `dist/roomfx.mjs` | A room's verb played over its chip: the vault's *Dial*, a cache's *Lid*, a rest's *Breathe*, files, a key, a socket's program. |
| `dist/flowfx.mjs`, `dist/mapmotion.mjs` | Map motion the graphics card runs: flowing dashes (clipped pieces slid by a transform), the files moving on the Map, runners gliding along its roads. `.no-ambient` on a container stills them. |
| `dist/network.mjs` | Your network's signature, rolled from its seed. |
| `dist/memory.mjs` | Server memory: how many servers your network holds. Switched off (`MEMORY.on`). |

### Home, threats and the world

| File | What it does |
|---|---|
| `dist/invasion.mjs` | Invasions: servers on your network send kinds of invader home while you play, none while you're logged off; their chip stops at 1 (`chipped`, the Back card's red row). Rested banks on time away, and the line back says what it banked (and the invader at HOME). |
| `dist/firewall.mjs` | The firewall is gone: an old save's refunds (tiers, filters), and `developer integrity`. |
| `dist/events.mjs`, `dist/event-cards.mjs` | The event director's deck, chains, blips and history; each card's panel, the blips' sparks and the history list. |
| `dist/factions.mjs` | Factions: hubs, rep (1 to 100, four tiers), friends and enemies, and your commission. |
| `dist/receipts.mjs` | Receipts: each traced server's vault receipt, stamped for a faction at the takeover or handed in at your commission's hub. |
| `dist/market.mjs` | Hub markets: prices that move with conditions, the ticker's cards and sales. |
| `dist/supply.mjs` | Supply orders: each faction's standing order for one ware, its pay and the clock to the next. |
| `dist/ticker-icons.mjs` | The ticker's icons: one per market card and hub condition, drawn as the market window's squares. |
| `dist/pays.mjs` | What pays what (docs/pays.md): the wares' worth in credits, for moving an activity's pay between them at its value. |
| `dist/ticker.mjs` | The ticker: market cards on logged-on time that move hub prices in their owners' voices; seeded per network (favoured cards, a modifier style, two rare cards), bulk orders, two buyers, runners' corners, crews' runs off the Outbreak; clamped, on dice of its own; `wanted` (the wares a card raises), which the director, run cards, the Exfil and sites read to deal what pays them twice as often. |
| `dist/table.mjs` | INIT's table: the count (`s.table`), what fills and empties it, the two bands' multipliers, the orphans' share, the header meter's tooltip (its rows; view.mjs `tableMore` draws the bar and chips). |
| `dist/consortium.mjs` | Consortium: simulated members who merged servers with yours. |

### Mail, story and quests

| File | What it does |
|---|---|
| `dist/mail.mjs` | Letters, contracts (one engine, five givers; a recovery only on a server you've found, `itemRestore` for older saves) and your commission's retainer. |
| `dist/content.mjs` | Fills and checks the written content's blanks. |
| `dist/content/story.mjs`, `dist/content/contracts.mjs` | The story beats and contract templates (a letter set per giver), written in the editor. |
| `dist/arcs.mjs`, `dist/arcs-view.mjs` | Floor jobs: each floor's fixed chain of contracts (its Boss step, its built boss in a road server's Core, and extra letters), its page in Mail, and the Path (`pathOf`: the story's next step, drawn over the map's Contracts by view.mjs `pathTracker`). |
| `dist/threads.mjs`, `dist/threads-view.mjs`, `dist/content/threads.mjs` | Threads: quests found in rooms, their marks and dialogue, and their data. |
| `dist/scanner.mjs`, `dist/scanner-view.mjs`, `dist/scanner.css` | The scanner: the Listening Post (its map node, card and hub terminal), the stations, Tune's pad (search, lock, symbols; pure rules in scanner.mjs, the SVG pad, patched in place each frame, and its sound on the game's audio in scanner-view.mjs), the tape and what each pays. |
| `dist/quest-view.mjs`, `dist/quest.css` | The quest window: a thread as an intercepted transmission. |
| `dist/portraits.mjs` | Backlit ASCII busts: the quest window's speaker (the cast's own or one from their name) and a runner's on their card (from the handle alone). |
| `dist/ainote.mjs` | First launch: the AI note before the power-up, once per browser (`bb-ai-note`); in the demo, its early-demo line. |
| `dist/coldopen.mjs` | First launch: the cold open (KESSLER's clearing house crashing), its own sound mix through `feel.scene()`. |
| `dist/intro.mjs` | First launch: the login (a handle; the password types itself), then Halcyon's transmission. |
| `dist/update.mjs` | A newer build: reads the build's `version.json` (scripts/build.mjs stamps it) and starts halcyon-mdm's transmission and the log's ↻ line. |
| `dist/scenes.mjs`, `dist/scenes-view.mjs`, `dist/scenes.css`, `dist/content/scenes.mjs` | Transmissions: conversations with a contact over the map, their window and their words; the event ones play on their event. |
| `dist/tips.mjs` | First-time tips, the game's only tutorial text; `clickedTips` marks one seen when you do what it teaches (app.js, every click and page). |
| `dist/tutorial.mjs` | Guided practice on an isolated training virus, offered after the class pick (app.js `practice`; `?practice` until `PRACTICE.offer`). |
| `dist/lore.mjs` | Skill descriptions and flavour lines for the library. |
| `dist/editor.html`, `dist/editor.mjs`, `dist/editor.css` | The content editor; saves into `dist/content/` through `serve.mjs`. |

### Your character and pages

| File | What it does |
|---|---|
| `dist/view.mjs` | Markup builders for every page and the fight board. Pure functions of state. |
| `dist/fightread.mjs` | Reading a fight: what a tell does, live gear rules, decoded parts. |
| `dist/ruletext.mjs` | Picks out a rule's key facts (numbers, ◆, statuses) for highlighting. |
| `dist/skills-view.mjs` | Loadout → Skills and talents (the class page, where you choose your subclass) and the Toolkit (key T). |
| `dist/routines.mjs` | Routines: a program per virus that plays your moves when you don't; its lines played each cycle, RAM, exceptions and their lapse, the rails (the forecast jack-out, the attention fights' wait), the sample fight, Test's practice fight, the sliced benchmark and cues. |
| `dist/routine-lang.mjs` | A routine's sentences: the phrases, parsing, RAM, locks, dead lines, the did-you-mean, old handlers said as lines, and what the page suggests. |
| `dist/routines-view.mjs`, `dist/routines-ui.mjs`, `dist/routines.css` | The Program page (round 24's terminal: the editor, its suggestions and Find with redacted and decoding phrases, the dry run, compile's read, the status line), Test's card, and the program in a fight (who plays, the next move and the pips, YOURS, its press on your key), Test's sim frame. |
| `dist/levelup-view.mjs`, `dist/levelup-ui.mjs`, `dist/levelup.css` | The level-up: a firmware update under the top bar. |
| `dist/codex.mjs`, `dist/codex-view.mjs`, `dist/codex.css` | The Codex: every virus you can meet, and what you know of it. |
| `dist/collection.mjs`, `dist/collection-log.mjs`, `dist/collection-view.mjs` | The collection log: its slots and save, the log built from the Codex, and the Codex's Collection tab (the Ledger; a Hall of Fame's or head start's odds, `tierOdds`), and `foldGroup`, both indexes' folding groups. |
| `dist/journals.mjs`, `dist/journals-view.mjs`, `dist/jr-reel.mjs`, `dist/content/journals.mjs` | Journals: the 51 entries, the vault's find and its save, the Ledger's Journals entry, and the first find's Reel (typed out a paragraph at a time). |
| `dist/routine-finds.mjs` | Routines you find: runners' routines in vaults (moth's `cryptjack.rt`), their find and save; the card and the file under yours are in `routines-view.mjs`. |
| `dist/achievements.mjs`, `dist/achievements-view.mjs`, `dist/achievements.css` | Achievements and their cosmetic rewards; the **Rig** page (Achievements, Casing, Terminal; `rigMarkup` in view.mjs). What the demo can pay (`inBuild`, `pieceInBuild`, `demoReach`). |
| `dist/profile.mjs`, `dist/profile-view.mjs` | Your profile card (`finger`), and #net's markup. |
| `dist/channel.mjs`, `dist/presence.mjs` | #net, the public channel (threads, who comes and goes, calls: `callOpen`, `answerCall`, what runners answer: `TALK`); who's online and your friends. |
| `dist/broadcasts.mjs` | Broadcasts: a faction's line on the Log and #net on a story beat (LANTERN over *Carrier*, GLASSJAW when CENTRIFUGE falls). |
| `dist/runners.mjs`, `dist/runners-view.mjs` | Runners: the cast from the network seed (the demo rolls only `LIVE_TRAITS`), their loop on logged-on time; jobs picked from the market (`chooseJob`); SPRAWL-00's stray fights (`sprawlSpot`); meeting, standing and hiring; dead runner rooms (`deadOf`, `pulledOut`); the map's road diamonds and lists (none under a place; only where you've revealed: `revealed`, `inSight`; clear of nodes and names: `clearSpot`, `roadSpot`), the Rail (a phone's sheet), the runner and crew cards. |
| `dist/comms.mjs`, `dist/pager.mjs`, `dist/pings.mjs`, `dist/pings.css`, `dist/pager-view.mjs`, `dist/pager.css` | The pager: world events as entries, which ones ask something of you; the ping log (desktop: the map's left column, over a server's rooms map, above the prompt elsewhere); a phone's lamp and Comms. |
| `dist/casing.mjs`, `dist/casing-view.mjs`, `dist/casing.css` | Casing cosmetics: the monitor color and plate, stickers anywhere on its plastic, props on the desk or on top. Rig → Casing is a rail of sections beside the open one's pane. |
| `dist/terminal.mjs`, `dist/terminal-view.mjs`, `dist/terminal.css`, `dist/boots.mjs` | Terminal cosmetics on Rig → **Terminal**: boot looks (POST, Corrupted…), prompts, cursors. |
| `dist/house.mjs`, `dist/house-view.mjs`, `dist/house.css`, `dist/content/furniture.mjs` | Your house on Rig → **House**: floors opened by achievement points, furniture from achievements, placed by click. |
| `dist/recap.mjs` | The No carrier card's struck Warm cache, its reconnect clock's tooltip, and the death recap folded under it. |
| `dist/uiscale.mjs` | UI scale: the whole screen drawn larger or smaller. |
| `dist/form.mjs`, `dist/phone-shell.mjs`, `dist/sheet.mjs`, `dist/phone.css` | The phone: the one "is this a phone" answer (`<html data-form>`), its tab bar and More, the one bottom sheet (every pop-up on a phone: app.js `phPops` lifts each into it), every phone rule, the fight on one screen, the maps full bleed (docs/phone-plan.md). |

### Co-op

| File | What it does |
|---|---|
| `dist/crew.mjs` | Crewmates in your fights (hired runners, `crew sim` bots, a runner you help), played by the planner. |
| `dist/coop.mjs` | Peer-to-peer co-op sessions: the host runs the world, a guest sends commands; the run's end settles each player's visit on their own save. |
| `dist/coop-net.mjs` | Co-op transports: in memory, BroadcastChannel, WebRTC. |
| `dist/coop-char.mjs` | The character a guest sends the host. |
| `dist/coop-ui.mjs`, `dist/coop.css` | The Co-op panel. Developer mode only. |

### Shell, look and sound

| File | What it does |
|---|---|
| `dist/index.html`, `dist/app.js` | The page and its shell: modules, command line, clock, save, rendering, URL parameters. |
| `dist/prompt.mjs`, `dist/prompt-view.mjs`, `dist/pages.css` | The command line off a fight: completions (the *Ghost and column*), the reply over the prompt and ls's room tags (the *Callouts*), Enter's *Exec*, help's *Key card*. pages.css carries build 6's looks. |
| `dist/style.css` | Tokens and every shared component (docs/ui.md). Each page has its own stylesheet beside its view. |
| `dist/shell.mjs`, `dist/poweron.mjs` | The CRT shell, boot lines and status line; the power-up. Its grain (`settings.grain`, off by default on a phone) is style.css `#crt::after`. |
| `dist/warm.mjs` | The loading screen's warm-ups (docs/performance-plan.md batch 6), run under the power-up's Trace: the samples (`sound.mjs` warmBank), the hall, noises and fight music's reverb (warmTextures), the chip effects' defs. |
| `dist/screenfx.mjs`, `dist/screenfx.css` | Screen effects: light on the glass around the game, never on it; the casing's lamps (`lampsOf`, PRG among them). |
| `dist/graphics.mjs` | The Graphics settings: presets (Auto by device), the rows that cost looks, `settings.graphics` and its migration. |
| `dist/bootfx.mjs`, `dist/bootfx.css` | A new fight: the screen boots into it, the virus first; leaving a won one, a channel cut; connecting to a server, the carrier; jacking out, the carrier backwards; a disconnect, your server rebooting on the map. |
| `dist/worldfx.mjs` | The map between fights, moving: the floor lift's ride. |
| `dist/textspace.mjs` | BLACKBOX reading text into space: a new trace's readout, a relay's ping and the Core unsealing printed beside the map, then folded into it; a floor's and a hub's name on their first arrival; on the rooms map a first entry's Unfold, half cleared, a hidden room's Dotfile and Mapped's Listing. |
| `dist/window.mjs`, `dist/districts.mjs` | The slum outside the window behind the monitor, and its weather (loaded only on a desktop), drawn off the page and copied on only where it shows; its sounds play only then; its districts as data. |
| `dist/abilityfx.mjs`, `dist/abilityfx-table.mjs`, `dist/abilityfx-playtest.mjs` | Ability effects on the board, the table of every ability's effect, and its playtest. |
| `dist/away.mjs` | While you look away (round 13): the Door where a walk stopped before danger (`rooms.stop`), and the tally of the fights your program played since your last order, which leads the auto jack-out's card (*While you were away*; the fight it took you from counts, marked left). |
| `dist/calm.mjs` | Calm at speed (round 14's *Fit the cycle*): the fight's effects budget, the program's quieter moves, and at Fast the board's motion fitted to the cycle (a heavy lash queued behind the one in flight); asked at each effect's call site. |
| `dist/brews.mjs`, `dist/brews.css` | Brews: what an armed skill plays on its key until you fire it, one an ability (Spike by its class's word), in eight batches; classes bw-*, animations named by batch. |
| `dist/abilitylight.mjs` | What an ability effect does where it lands, drawn in light: flashes, shock rings, cracks, sparks, flames, the comet, a status cashing in. |
| `dist/hitfx.mjs`, `dist/dissolvefx.mjs`, `dist/dmgfx.mjs`, `dist/lash.mjs` | Hits landing on a part (a MISS or RESISTED stamped on it; a broken one's row and name breaking into 1s and 0s, drawn on one canvas over the part while it lasts), damage numbers one per source, a virus lashing at the screen (and its shake, on the picture's frame only, along the strike's line: the board, the HUD and the tray stay still; `hurtPower`, a blow's size by its share of your bar; a soak stops short). |
| `dist/chipfx.mjs` | Themed timeline chips: a part's theme (docs/chip-themes.md) played faint inside its chips at +1 and in Now, and its strike into your bar when it goes off (STRIKE_PLAN: when a strike does what, for its sound). |
| `dist/virus-art.mjs` | Each virus as animated 3D ASCII art: each body's core and limbs attack their own ways out of its window (`STRIKE_OF`, `STRIKES`), a broken part dissolves into 1s and 0s; your hit's Recoil (`recoilPx`) and hit-stop on contact, the aimed part's Flinch (`FLINCH`), a told charge's Draw back (`windAt`, `drawBack`). |
| `dist/stage.mjs` | The floor's place in the render window behind the virus: its scene, light, camera, a new virus's entrance, a broken part's physics, its reflection. |
| `dist/boardfx.mjs` | The board's floor motion: a new chip's name typed in or flipped in, a moving chip flapping once; the spoils card arriving the floor's way. |
| `dist/ground.mjs` | The floor's material under the rooms map: a texture in the map's SVG, clear of rooms and links; the floor's light pooled round your room (`poolSvg`). |
| `dist/boss-art.mjs` | Each boss's own body for it (`BOSS_SHAPE`, the Resident's by family): its parts are the model's regions, the ones that join mid-fight modelled from the start. A boss faces you (`BOSS_SWING`) and is fitted to the window. |
| `dist/nocarrier.mjs`, `dist/nocarrier.css` | Losing a fight: the Tear (`tearScreen`), static and NO CARRIER, then the reboot and the No carrier card. |
| `dist/legible.css` | Round 8's legibility: the XP ledger, the Warm cache's held XP and Spark, the fight's stake, rep rows and ripples, the Level chip's card, a kill's worth (`legible.test.mjs`). |
| `dist/class-emblems.mjs` | The class picker's ASCII emblems. |
| `dist/pickfx.mjs` | The class picker's border lights (Infiltrator's, Operator's) run round the picked square as transform keyframes, rebuilt when it changes size. |
| `dist/app.js` `snapOut` | Jacking out mid-fight: the *Snap* (`SNAP`), then the Jacked out card (`jackedOutCard`). |
| `dist/paid.mjs`, `dist/paid.css` | Pay between fights: the *Plate* (`payOf`: a pay's plate and Log line; `createPaid`: the queue at calm moments), the credits meter's *Count up*, the contract card's *Flight*, a sale's lot into In transfer. |
| `dist/view.mjs` `freshOn`, `seeOne`; `dist/app.js` `markFresh` | One mark for what's new, the *Dot*: what's new on a tab (`NEW_TABS`: protocols, daemons, skills, Codex entries; the Rig's rewards by tile, achievements.mjs `getsOf` `sel` and `rigFresh`), its dot on each thing, cleared on pointing (paid.css). |
| `dist/app.js` `stampFx`, `vaultUnique`, `showSpoils` | A receipt stamped (the *Then the part*), a vault's unique (the *Gold last*, roomfx.mjs `VAULT.uq`), the first win's contract row (the *On the card*, `spoilsHold`). |
| `dist/app.js` `gearFx`, `meltFx`; `dist/view.mjs` `setRead`, `seatChips` | Handling gear: the *Rack* (and a unique's first time on), the set's *Read* and *Count*, the scrap's *Melt*; their voices in cues.mjs (`seat`, `seat-unique`, `set-click`, `melt`). |
| `dist/view.mjs` `pillarOrder` | Drops by rarity, the *Pillar*: the spoils card's best drop last after its beat (`PILLAR`), its pillar and wash (style.css). |
| `dist/app.js` `partTrail` | A part's bar, hit: the *Trail* (`trailOf`), its lost chunk draining into the bar's new end. |
| `dist/keysfx.mjs` | The keys' answer in a fight: a press, the order's kick and its teal outline, the program's softer press with its line's tag (`GHOST`), a nope, the cooldown's drain and a key's pop back (`drainOf`), where the playhead runs in a Now cell (`bandAt`), the pace of presses (`PACE`: when the next turn may go, `turnReadyAt`; a card's input grace, `tooSoon`). |
| `dist/feel.mjs` | The feedback language: each kind of event's one signature in motion, sound and buzz (one vibration at a time, by rank: `buzzer`), its look put up in one batch a frame (a turn's render, the frame after). Voices on one moment take turns a `BEAT` apart: `wait` on an effect, `hold(ms)` (a boss's Toll first), `space(ms)` (Mapped: each voice its own slot). |
| `dist/daemonfx.mjs` | Daemons in violet on the board: a face on each chip and number, a badge by your bar, a streak to what one hits. |
| `dist/callouts.mjs` | A research tier on the row (the breaking part's name holds and its tag punches in), and a fight's opening read (the playhead's sweep). |
| `dist/cues.mjs`, `dist/voicekit.mjs` | The picked voices (docs/sound-map.md): one sound per meaning, drops by rarity, the payout, an achievement, the tell's heartbeat, the floor lift and the step, Enter, the Horizon, First light (the class commit, the flight to the Level chip, its seat, SPRAWL-00's ping), the loss's static, Reboot and card, the program's Chime, the threat outside fights (THREAT_OUT: an invasion's beat and knock, steps by distance, the pack, the Open vault, the radio). `BEAT` (250 ms): how long the later of two voices on one moment waits. `sound.mjs` plays them through the chain on B13's buses at their fitted trims. |
| `dist/windowsound.mjs` | The window's sound: each district's bed over the street, the train, the lighthouse's horn and a ship's, the wind, the fog. `soundtrack.mjs` runs it while the window shows. |
| `dist/restart.mjs` | Restarts a one-shot animation class with a style pass only (no layout), and none when the class isn't on. |
| `dist/sound.mjs`, `dist/sfx/` | Sound effects from recorded CC0 samples (CREDITS.md). A fight won, a boss down and a level gained are whole clips (`sfx/wins`, rendered by `tools/sound-preview/clips4.js`). The audio context runs at the output's own rate up to 48 kHz (`openContext`): over that the game renders at 48 kHz and the browser resamples. A one-shot sent while the context is paused (before the first click or key, or with the tab hidden) is dropped (`canPlay`), so nothing piles up into a burst on the first click. A test keeps a log of what plays when by setting `globalThis.__cues = []`. |
| `dist/abilitysound.mjs` | Ability sounds timed to their effects (docs/ability-sounds-plan.md): the kit, the style round and each class's key 1. `app.js` strikes() plays the picked style in a fight (abilitySound, abilityVoices); `?playtest=fx` plays any. |
| `dist/abilitysound-all.mjs` | Every other ability's sound in the picked style, built from its row in the effects table, with the mastery tiers' layers and the winning break's flourishes; `abilitysound-levels.mjs` holds their measured levels. |
| `dist/virussound.mjs` | Virus attack sounds (docs/ability-sounds-plan.md, "Virus attacks"): the list of attacks (ATTACKS), the style round's four in three styles (Corrupt picked, Latch for its Encrypt), timed to their chips' strikes. A fight plays the pick (`virusvoice.mjs`); `?playtest=fx` plays any. |
| `dist/virussound-all.mjs` | Every other attack's sound in the picked style: each other chip theme's strike, the lash, Scramble, Replicate, Patch, a cast and a seal, and the layers over a hit for a charge and a boss's beat; `virussound-levels.mjs` holds their measured levels. |
| `dist/virusvoice.mjs` | Virus attack sounds in a fight: which of a batch's events play which attack's sound (one an attack a batch, the biggest hit leading), and how long the numbers wait for a strike's impact. `app.js` attackVoices() plays them and holds each chip's strike for its number. |
| `dist/soundtrack.mjs`, `dist/music/` | Music and radio chatter (CC0 tracks, CREDITS.md). A track's elements are kept to resume; `SEAM` crossfades a file's loop; a run's track plays through its floor's room (`ROOMS`); Carry takes the track under a theme and back (`CARRY_TRACK`), a loss cuts it (`LOSS_HOLD`). The radio follows where you are (`RADIO_AT`, from app.js radioPlace); Halcyon's first transmission (`halcyonCarrier`). |
| `dist/mixout.mjs` | The one way out to the speakers: every bus meets there, and a limiter keeps their sum from clipping. |
| `dist/sprawlfight.mjs` | The Sprawl's fight themes (`SPRAWL_THEMES`, `ransomware@1` and the like): Far away woken by heat, on fightmusic.mjs's clean bus and plain form; `themeFor` (soundtrack.mjs) picks them on floor 1. |
| `dist/fightmusic.mjs` | Each virus family's fight theme and floors 1–4's bosses' (`BOSS_THEMES`), synthesized live; heat brings its layers in; on Coldline and Bedrock it plays through the floor's old hardware (`ERAS`). The router sorts every voice into a layer; `createForm` lays a theme's 32-bar form bar by bar; `playTheme` boots it (`CARRY`), holds it through a boss's act break, hangs its chord on the win, cuts it on a loss and thins it (`THIN`). |
| `dist/floormusic.mjs` | A floor's own piece in place of the home and run tracks (`FLOOR_PIECES`; the Sprawl's *Far away*), played by `playPiece` while you're on its floor or walk its rooms; a fight with no theme keeps it. |
| `dist/hubmusic.mjs` | Each faction hub's own piece (`HUB_PIECES`), synthesized live on the fight music's voices, a seeded hall; `playHub` plays it while its hub shows (soundtrack.mjs); `playPiece` plays any piece of that shape. |
| `dist/places.mjs` | A sound bed for each floor and hub, and the virus you're fighting, each played as shuffled grains (`grains`, on a bed's beat from `PULSES`); `BED_RATE` retunes a bed to its floor's music. |
| `dist/ui/` | Icons, textures and the favicon. Some of the set is unused. |

### Developer tools

| File | What it does |
|---|---|
| `dist/legends.mjs` | The 27 legends (docs/legends.md), bench only: none drops, and none changes a fight until `registerLegends` runs (only the legends simulation calls it). |
| `dist/bench.mjs`, `dist/bench-key.mjs` | The test bench and the Dev drawer (loaded only on a bench or with `?dev`); `build()` is shared with the simulations. The save keys. |
| `dist/arena.mjs` | The Arena: every fightable thing from the data tables, and `developer fight`. |
| `dist/demo.mjs` | The demo switch (`DEMO`, null in the game), its caps, the designer's links, the play-data tooltip (`PLAY_DATA_TIP`) and when the end card may open (`endReady`). |
| `dist/stuck.mjs` | Unstick: the stuck states a save can carry, cleared before the reload (`unstick`), and its Log line. |
| `dist/backup.mjs` | Export and import of the save, the feedback report, and a save at risk: a broken one kept aside (`keepBroken`), the warning line. |
| `dist/timeline.mjs` | The report's play timeline (`s.timeline`): minutes of play to each level, first boss kill, floor, chain step and the end card; disconnects; the last thing done. |
| `dist/telemetry.mjs` | The demo's opt-in telemetry: the queue and what's tracked (app.js sends it). |
| `dist/demo-view.mjs` | The demo's cards: the telemetry question and the end card (with journals found, wick's sticky note and CENTRIFUGE's drop, `endDrops`; what the full game holds, `aheadOf`). |
| `tools/telemetry/` | The telemetry Worker (`worker.js`), its numbers (`stats.js`), D1 schema and `wrangler.toml`. |

### Root: server, scripts and simulations

| File | What it does |
|---|---|
| `serve.mjs` | The local server, and the editor's save endpoint. Listens on 127.0.0.1 only. |
| `scripts/test.mjs` | The test runner: fast files, plus slow simulations whose imports changed. |
| `scripts/land.mjs` | Lands a branch on main, tested against the main it lands on. |
| `scripts/build.mjs` | The hosted game: `dist/` bundled into one minified script and stylesheet, in `build/`; `--demo` for the demo. |
| `balance.mjs` | Class balance by level → [`docs/BALANCE.md`](docs/BALANCE.md). |
| `bot.mjs` | A scripted player from a fresh save to a level, through the real commands. |
| `pacing.mjs` | Hours of real play to each level, against the targets. |
| `lootsim.mjs` | Kills per drop of each rarity, against the loot targets. |
| `econ.mjs` | What the bot earns and spends, resting or topping up. |
| `farmsim.mjs` | Crews against KESSLER-FARM-00's bosses. |
| `friction.mjs` | Health a same-level fight costs, by gear. |
| `genesim.mjs` | The genome harness: boss bands, the worst three cycles, per-gene checks. |
| `unisim.mjs` | What each unique is for, measured: each one against a yellow in its slot, every subclass on the generic fights and its own in its situation (docs/unique-roles.md). |
| `setsim.mjs` | What each set is for, measured: every set worn whole, each subclass on the generic fights and its own subclasses in its situation (docs/set-roles.md). |
| `solved.mjs` | How solved fights are: eight kinds of player by class and tier. |
| `roomsim.mjs` | A bot playing a server's rooms. |
| `playtest.mjs` | Kill-order strategies against the fixtures; prints its tables. |
| `golden-virus.mjs` | The virus builder before genes, frozen for `golden.test.mjs`. |
| `tools/sound-preview/` | Renders sound preview clips to MP3 for the designer to hear. |
| `tools/perf/phone-audit.mjs` | What a screen costs on an emulated phone or desktop: frames, the main thread by kind of work and by script, long blocks, animations, layers (docs/performance-plan.md). |

### Tests

`x.test.mjs` tests `dist/x.mjs` (or `x.mjs` at the root); every other test file's first comment names what it holds.
The nine slow simulations (`SLOW` in scripts/test.mjs) are `balance`, `loop`, `natives`, `genesim`, `sets-balance`,
`kits-crew`, `kits-balance`, `presses` and `farm`; `npm test` runs one only when something it loads changed. Targets
not met yet are `todo` tests. `testrunner.test.mjs` holds the runner's rules, `land.test.mjs` the landing script's,
and `style.test.mjs` the tooltip grammar.

## Docs

| Doc | What it is |
|---|---|
| [`GAME_RULES.md`](GAME_RULES.md) | The rules as built. |
| [`docs/ui.md`](docs/ui.md), [`docs/style-guide.md`](docs/style-guide.md) | The look (colours, tokens, components); how every line is written. |
| [`docs/phone-plan.md`](docs/phone-plan.md) | Plan: a phone UI of its own. P1 (shell), P2 (fight) and P3 (maps and sheets) built; P4 (pages) next. |
| [`docs/demo-plan.md`](docs/demo-plan.md) | Plan: the floors 1–2 demo in nine phases, a session each (signed off; Phase 1 next). |
| [`docs/performance-plan.md`](docs/performance-plan.md) | Plan: performance, phones first. The audit's numbers, what ships for everyone and what becomes a Graphics setting, the loading screen, the batches. |
| [`docs/lore.md`](docs/lore.md) | The world and the story: the machine, the factions' answers, wick (decided, not built). [`docs/story-script.md`](docs/story-script.md): its letters and dialogue, drafted. [`docs/receipts.md`](docs/receipts.md): the vault receipt stamped for a faction at each takeover (built lean; its payoffs wait). [`docs/factions-plan.md`](docs/factions-plan.md): commissions, every hub's board, rep from contracts, receipts, feuds and defence calls, faction sets, the payload cut (1–4 built lean; 5 and 7–10 wait). |
| [`docs/journals.md`](docs/journals.md) | Journals: dated entries from people across the city, either side of the Cascade, found in vaults. |
| [`docs/servers.md`](docs/servers.md) | Servers as rooms, floors, sockets and puzzle rooms. |
| [`docs/puzzle-rooms-plan.md`](docs/puzzle-rooms-plan.md) | Plan: three new puzzle rooms (Packet routing, Deadlock, Cryptogram). Built; Deadlock cut in December 2026. |
| [`docs/genome.md`](docs/genome.md), [`docs/parts-plan.md`](docs/parts-plan.md), [`docs/mechanics-list.md`](docs/mechanics-list.md) | How viruses are built, their parts, and the mechanics to play. |
| [`docs/puzzle-fights.md`](docs/puzzle-fights.md), [`docs/puzzle-levers.md`](docs/puzzle-levers.md) | Fights you read or prepare for, and their levers. |
| [`docs/kits.md`](docs/kits.md), [`docs/subclasses/`](docs/subclasses/) | Class kits and the eight subclasses. |
| [`docs/guides/`](docs/guides/) | Player guides for each class: skills, rotations, answers to tells, talent builds, gear, a starter program. |
| [`docs/tell-audit.md`](docs/tell-audit.md) | Tells answered by interrupts only: every skill and talent that answered one, as built. |
| [`docs/fantasy-pass.md`](docs/fantasy-pass.md) | Demolitionist and Herder: proposed statuses and procs for a fantasy of their own (not decided). |
| [`docs/priority-grid.md`](docs/priority-grid.md) | What each virus family leans on (armor, bulk, width, spikes, ramp, regrowth, statuses, kind rules) and which skill climbs in each kit. |
| [`docs/class-page.md`](docs/class-page.md) | Loadout → Skills and talents and the Toolkit: the design and its states. |
| [`docs/routines.md`](docs/routines.md) | Routines. |
| [`docs/progression.md`](docs/progression.md), [`docs/economy.md`](docs/economy.md), [`docs/content.md`](docs/content.md), [`docs/variety-plan.md`](docs/variety-plan.md) | Pacing, the economy, activities and variety. |
| [`docs/rivals.md`](docs/rivals.md) | Rivals: the roster, the rules and the picked look. |
| [`docs/loot-plan.md`](docs/loot-plan.md) | Sets and uniques. |
| [`docs/legends.md`](docs/legends.md) | Legends (very rare, very strong endgame uniques) and Epoch items from the flash ranks (decided, not built). |
| [`docs/floor-items.md`](docs/floor-items.md) | Floors 2–8's sets and uniques, boss by boss (designed). |
| [`docs/builds.md`](docs/builds.md) | Builds: skill affixes on gear and combos (design, not built). |
| [`docs/item-builds.md`](docs/item-builds.md) | Item builds: combos the uniques and sets already make, what doesn't stack, loops to watch. |
| [`docs/unique-roles.md`](docs/unique-roles.md) | What each unique is for, measured against a yellow, and what the bots can't show. |
| [`docs/item-fantasies.md`](docs/item-fantasies.md) | The power fantasy or purpose each set and unique serves, with Diablo 2 and WoW touchstones and wearable combos. |
| [`docs/jackpots.md`](docs/jackpots.md) | Two rarer unique tiers, built: head starts (early, ×1.5 stats) and the Hall of Fame jackpots (very rare, big effects; `JACKPOT` in gear.mjs, `jackpotDrop` in combat.mjs). |
| [`docs/set-roles.md`](docs/set-roles.md) | What each set is for, its niche measured against the rest, and what the bots can't show. |
| [`docs/house.md`](docs/house.md) | Your house and its furniture (built: GAME_RULES.md "Your house"). |
| [`docs/leanings.md`](docs/leanings.md) | Leanings: a server's one positive rule (built: GAME_RULES.md "Server kinds, specials and quirks"). |
| [`docs/server-specials.md`](docs/server-specials.md) | Server specials: an upside, a cost and the programs for each (picked, not built). |
| [`docs/threads.md`](docs/threads.md), [`docs/director.md`](docs/director.md), [`docs/sites.md`](docs/sites.md) | Threads, the event director, and its quest sites (picked, not built). |
| [`docs/invasions.md`](docs/invasions.md), [`docs/networks.md`](docs/networks.md), [`docs/bosses.md`](docs/bosses.md), [`docs/solo-bosses.md`](docs/solo-bosses.md), [`docs/boss-guide.md`](docs/boss-guide.md) | Review sheets: invasions, network signatures, crew bosses, solo bosses; how each floor 2–8 boss plays. |
| [`docs/coop.md`](docs/coop.md) | Co-op, peer to peer. |
| [`docs/runners.md`](docs/runners.md) | Runners: the people on the net, solo-first multiplayer, the picked looks (decided, not built). |
| [`docs/pays.md`](docs/pays.md) | What pays what: gear general, each activity's own thing on top, and what each currency is spent on (designed). |
| [`docs/market.md`](docs/market.md) | The market: the ticker's cards and what each activity pays (the rest shelved; proposed). |
| [`docs/sound-map.md`](docs/sound-map.md) | Every moment and its picked voice, with its level. |
| [`docs/ticker.md`](docs/ticker.md) | The ticker: market cards that move hub prices, in their owners' voices (built; looks B and C mocked up). |
| [`docs/exchange.md`](docs/exchange.md) | The exchange: one central market in place of the hubs', moved by the ticker and by what you do (tabled). |
| [`docs/outposts.md`](docs/outposts.md) | Outposts: faction markets on every floor, their qualities, events and five balances (tabled). |
| [`docs/init-table.md`](docs/init-table.md) | INIT's table: one count you fill by playing time and empty by breaking orphans; its bands change fights, drops, XP and events (proposed). |
| [`docs/BALANCE.md`](docs/BALANCE.md) | Generated by `node balance.mjs`. |
| [`docs/scaling.md`](docs/scaling.md) | Scaling: how power grows by level, floor and gear, measured, and the WoW-style plan. |

`design/` holds the specs and reviews of the previous UI pass: history, not instructions.

`press/` holds the Steam capsules (header 920×430, main 1232×706, small 462×174, vertical 748×896, library
600×900), the Discord art (server icon 512, banner 960×540, invite splash 1920×1080, welcome header 1200×400), the logo
(the box and the name on transparent ground, 1280×720) and their generator: `capsules.html` draws them,
`node press/render.mjs` saves them.
