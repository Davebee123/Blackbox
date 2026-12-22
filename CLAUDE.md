# Working on BLACKBOX

A browser hacking game: `dist/` is the game (plain ES modules, no build), `*.test.mjs` the tests, GAME_RULES.md the
rules as built, README.md the code map, `docs/` the design docs (docs/style-guide.md and docs/ui.md for the look).

## Workflow

- **Tests.** `npm test` before every commit. It runs every fast test file, and a slow balance simulation only when
  something it loads changed (scripts/test.mjs; `npm run test:plan` says what runs and why). It takes about a minute.
  The Tests workflow on GitHub runs `npm run test:full` on every push to main and to a `claude/` branch (a branch
  merged with main first). Check it when a session starts: a red main is the first thing to fix. A cloud session
  takes about two hours over the full suite, so leave it to the workflow. Commit or land only on `# fail 0`. The `todo`
  tests in the full suite are expected. When reading a test log, grep for its totals and its `not ok`
  lines; never read the whole log. Run `npm ci` once a session (esbuild, for the build and its test).
- **The hosted build** (scripts/build.mjs): Pages serves `dist/` bundled into one script and one stylesheet. A new
  stylesheet goes in index.html's links; a file fetched by URL is page-relative, or `new URL(x, import.meta.url)` from
  a module at `dist/`'s root (the bundle sits there).
- **Landing.** Every session lands its own work: commit on its branch, then `node scripts/land.mjs`. It merges
  origin/main in, tests the merged tree, pushes it to main, and starts over if main moved meanwhile. Resolve its
  conflicts yourself, keeping both sides' intent. Where two changes collide in design (one removes what the other
  reworks), stop and ask the designer. A session never leaves its branch for a later merge.
- **Parallel sessions.** A session that writes prompts for others gives each one a lane (the system and files it
  owns), what it must not touch, and a landing order. Two sessions that change the same system (economy, XP and
  pacing, the save, combat rules) run one after the other, never side by side.
- **Saves.** Key a save migration on the field it converts, so it is safe to run twice (like `hardenRestore`). Raise
  `SAVE_VERSION` only when landing, after main is merged in: one more than main's. land.mjs stops if both sides
  raised it.
- **Branches.** Start from a fresh main and land before the session ends. Work that can't land yet (an experiment the
  designer hasn't kept) goes on a `wip/` branch, so it isn't mistaken for outstanding work.
- **Docs.** Keep GAME_RULES.md and README.md in sync with the code and with each other, in the same commit. Write
  docs lean too: no preamble, no restating, no walls of text. Cut a wall whenever you touch it.
- **Agents.** Use worktree agents for big features only; do small fixes directly. Tell an agent to read narrowly
  (grep for the function, read that part of a file), to run `npm test -- --base main` in its worktree, and to merge
  main before its final test run. Merge agents' branches into main one at a time. Never cd into an agent's worktree.
- **Lean first.** A new or reworked mechanic ships lean: the rule, its board mark and tooltip, a unit test, and the
  docs. Teach the planner only enough to keep the balance tests green. Routine chips and presets, the no-fixed-rule
  tuning and screenshot sets wait until the designer has played it and kept it. Batch many mechanics per session, use
  one agent at most, and run the full suite once at the end. The designer's play is the bar; never tune against the
  bots to pass it.
- **Sessions.** Start a fresh session for each batch of work, after the last one is pushed. A long session re-reads
  its whole context on every step, and that is most of the token cost.
- **Performance** (docs/performance-plan.md). Phones are the bar. New code costs nothing while idle: no loop, timer or
  infinite animation runs when its thing isn't on screen. Animate `transform` and `opacity` only; never `box-shadow`,
  `filter`, colours or SVG attributes in a loop. Update the DOM in place rather than rebuilding it, never read layout
  (`getBoundingClientRect`, `offsetWidth`, `scrollHeight`) right after writing it, and build per-sample or per-pixel
  work once, not per frame. A change to a fight, a map or anything that animates gets a before and after from
  `tools/perf/phone-audit.mjs` (phone, and `DEVICE=desk`), and it lands only if it doesn't get slower. What nobody can
  see ships for everyone; what costs looks goes behind a Graphics setting, full by default on a desktop. Keep the
  plan's table current.
- **Screenshots.** One good set per feature, looked at before showing. Scripts and screenshots go in the session's
  scratchpad, never in the repo. Chromium is preinstalled for Playwright; never run `playwright install`.
- **Processes.** Never `pkill -f`; kill by PID.
- **Commits.** No pull requests unless asked. No model names in code, comments, commits or PR text.

## The designer's standing rules

- **Show, don't tell. Always reduce verbiage.** Numbers, tags, bars and icons on the screen; the rule behind them goes in
  a tooltip, never a paragraph. Cut every word the screen can do without, in new UI and whenever you touch old UI.
  Assume the player knows the basics; what needs teaching goes in the tutorial, everything else is left out. Rewards
  and costs are icons, in tooltips too.
- **Suggestions in plain English.** When you suggest a change or ask the designer to choose, say what the player will
  notice, what it costs, and the one thing you need decided, in everyday words. No code names, config keys or option
  letters, few numbers, rounded, and a table only when asked. Lead with your recommendation.
- **Prose** (letters, journals, lore): a science fiction writer's, concrete and plain. Never the contrast pattern
  (*not X, but Y*; *you don't X, you Y*; *it isn't X, it's Y*), in any form, and no stacked triplets or closing
  aphorisms.
- **Tooltips use WoW's grammar:** a name, its kind, what it does, then the answer, muted. Use sentence case and good
  grammar: whole sentences, never cryptic labels. Audit every tooltip you add or change before committing: read it
  as the player sees it (live numbers, the name as its title) against docs/style-guide.md §2 and rewrite it until it
  reads like a WoW tooltip: a verb first, plain numbers, the effect before its condition, sentences of 25 words or
  fewer, no semicolons or colon chains, a ▸ answer of 10 words or fewer, and 40 words in all where the rules allow.
  Flag one that can't get under 40 without losing a rule. docs/tooltip-audit.md is the last full audit.
- **Colours keep one meaning each:** teal is only ever the player, red is threat, amber is loot and what you use,
  violet is daemons, steel is armor.
- **Friction, not spikes.** No loss aversion; reward attention, never punish its absence. A risk the player is shown
  and chooses (an uninsured transfer) may cost what they staked; that isn't loss aversion.
- **No intrusion metaphors** (keyhole, way in, backdoor).
- **No canvas or PixiJS for new UI.** Screen effects never cover or interfere with the UI, and there is no rain on
  the screen.
- **No slogans on a class**, anywhere (its `idea`, `solo` and `crew` lines stay off the screen).
- **Busy designs get rejected.** Improve by aligning and spacing, not by adding decoration. Keep the original map.
- **Sounds:** the designer hears a sound before it is added.
- **Design choices:** for a look with real alternatives, show two or three options as screenshots and let the
  designer pick.
- **Prototype first.** A new activity or feature is built as standalone applets (pages in the scratchpad) and shown as
  screenshots before any of it is implemented. docs/activities.md lists what's wanted and what was cut.

## Decisions so far (don't undo these without asking)

- **Picked looks:**
  - the power-up: the *Horizon* (a line of light across the screen, the black box standing on it with its light
    leaking round the edges, the name small and low; poweron.mjs), its loading phase the *Trace* (the box's outline
    draws itself round while the game warms up, then the light leaks out); and the same box on a short line as the small mark
    (the top bar, the class pick, the favicon); the top bar's tabs as the *Rail* (cells in one frame split by hairlines, the open one lit; links with a `/` between them were the old look); the player tag as the *Level chip* (the level in a teal square, handle over class, XP a hairline under them; *Prompt* and *Badge* were the alternatives); the top bar's right side in icons, each word in its tooltip; the bar's layout the *Two ends* (the pages left, the Level chip leading the meters right, one gap between; *Centred rail* and *Wide rail* were the alternatives);
  - quest window: the *Transmission*;
  - a hub's market head: *Squares* (the condition and each ticker card an icon in a 30px square, everything else on
    hover; up green, down pink, a crew's run red, the time left on its bottom edge; a rare card's star top-left, a bulk
    order beside its ware's name; docs/ticker.md 4); text tags, the strip and the wire were the alternatives;
  - level-up: the *Firmware update*;
  - wick's tips (tips.mjs; the `.tip.wick` box in index.html): the *Transmission* (his face, the kicker, his lowercase line);
  - pager: the *Log* on a desktop (ping lines in the map's left column under Contracts, above the prompt elsewhere;
    pings.mjs), which replaced the *Tray*; a phone keeps its lamp and Comms;
  - player card: the *NET ID badge*;
  - collection log: the *Ledger*;
  - the overflow: the *Tray* (drops that find the stash full wait in a tray of 10 over it, a meter on the top bar,
    Connect held with the count; *Over 40* and *Pack* were the alternatives);
  - selling protocols: the *Counter* (a hub menu's Sell line opens your unloaded stash as the Shop's tiles, a price and
    Sell each, paid at once; *On the stash tile* and *Shop rows with buyback* were the alternatives);
  - an item's effect on its card and tooltip: the *Rule* (a 2px rule down it in the item's colour, its text a step
    brighter; *Frame* and *Type* were the alternatives); a unique's or set's reason (`why`) stays off the card;
  - journals: one Ledger entry, a timeline over the writers (docs/journals.md); the first find the *Reel* (the screen
    black, a paragraph at a time typed out large in the writer's type, then slid away; *Terminal* and *Title card* were
    the alternatives; jr-reel.mjs), its sound *By the medium* (Sabine a typewriter, moth and Dace keys, Margit's night
    desk a printhead, everyone else a tick a word; cues.mjs TYPE);
  - runners on the map: the *Diamonds* (a hollow one each on the road; none under a place since December 2026, you meet
    them in its rooms, a rival's red one aside; none on a road to a ? or anywhere else you haven't revealed; a diamond
    opens their card to hire them, a counted one on a road the list of who's there; the runner you pick
    gets their route and where they're heading, as far as you've revealed); the *Rail* (a Runners list) is off the
    desktop map (the designer reads the map instead) and stays only in a phone's sheet; runners stay off the Online
    list (docs/runners.md);
  - meeting and hiring runners: a paper-white tab on the room, Help / Step back on its card; cards with rows split by
    hairlines; traits as named chips, temperament first; standing as the *Tier bar* (the tier, a bar to the next); a
    hired runner's bar picked from their *Presets* (a tile each: name and how it plays, keys in its tooltip);
  - a boss's loot page: *Grouped* (every kill, its uniques, its set piece, each with the next kill's odds as a bar);
  - a boss's act break: the *Strip* (after a breath the board's strip flares in with the act's name, holds about 4 s
    and fades out blurred (the boss's emote was cut, December 2026); the parts come back in with it, top to bottom, the
    boss's bar and figure filling with them; the clock holds; the *Tritone*: a low thump (its glass cut, December 2026), then a low G against its
    tritone droning under the strip), led in by *Act goes dark* (round 10: the act's last break quakes the picture 28 px
    in slow motion, the act's segment thumps and flashes dark, the figure holds at 0 through the breath);
  - the winning break: *Cut to spoils* (round 10: its numbers only; the card once the slow motion ends and the last part's 1s and 0s are gone, the
    Husks still going behind it); a phone's hit the *Weighted* (round 10: the flash by the hit's share, the whole row
    from a third of the part, a big number held at its peak);
  - weight in a fight (round 10): your hit the *Recoil* (the picture knocked away from the board by the hit's share,
    springing back, held through the hit-stop); a blow on you the *Heavy* (its tear, a shake along the strike's line and
    its contact sound go up with its number; 35% of your bar or more prints 2.3, shakes 1.5 times as far, holds 1.5 s; a
    soak stops the lash at a teal ring); a damage number the *Slam* (popped by the part's share, 45% or more dropped onto
    the part; the breaking hit at least 2.1; no BROKEN word, the dissolve says it (December 2026); the ◆ jelly); contact timing stays as it was;
    a part's bar, hit, the *Trail* (round 11: its lost chunk holds white, then drains into the bar's new end, by the
    hit's size; an overlay scaled by transform, the bar's value at once); all of these under *Fit the cycle*;
  - away (round 13): the auto jack-out's card the *Card* (*While you were away*: fights the program won, Integrity with
    its bar, XP, the pack, a red last row, then the jack-out's own rows); a walk's stop the *Door* (the room ringed red, a
    bar across its door, a card at the door with Walk in and Jack out, held until you act); the *Sweep* (the program
    walking the rooms) was cut: you walk the rooms yourself;
  - calm at speed (round 14): *Fit the cycle* (calm.mjs; the *Budget*: two ability effects in flight, burns and hits
    under 10% of a part only their number, two numbers on one part within 0.65 s summed, a ◆ break 5 shards, one shake,
    strike, lash and Recoil at a time unless heavy; *Program quieter*: the program's own small moves play tier 1 and
    calm, a small pop, no Recoil, punch or sparks, 3 shards, crits, breaks, hits of 35% or more, blows on you and what you
    type at full weight; at Fast the board's own motion 1.36× quicker, every ability effect but a big one calm, shakes a
    quarter smaller and shorter, a strike's pieces, shards and ghosts fading once they land, numbers at full rise);
  - keys in a fight (round 10): a press the *Recoil* (the key sinks, its order kicks it past 1.04 with a teal outline
    rising off it; 8 and 12 ms buzzes; a cooling key's firm nope and 4 px shake); a cooldown the *Charge* (the shade
    drains with the playhead; back, the key pops after the numbers with the Glint 3 dB down); aiming the *Flinch* (the
    aimed part pulls back, the camera steps 2 px as the order leaves; a phone's picked key teal); the Sync Window the
    *Gate* (its edges down the board under the window's own, the playhead gold and 3 px inside);
  - rhythm in a fight (round 10): a charge the *Draw back* (the part sits back in the picture a step a turn, further the
    bigger its price; its 1.5 s race follows its NOW turn, cut by your next order); the arc the *Pulse* (your bar
    breathes under a quarter; near the kill the playhead steps brighter and wider); easing the *Back* (bars, numbers,
    chips and spoils rows overshoot and settle; a figure never does); the turn's beat stays as it was;
  - a fight's words: the *Home* (each word rises off the thing it names: CRACKED off the ◆, a tell's word off its chip,
    OFFLINE off its key; feel.mjs floatHome); *Stack* and *One word* were the alternatives;
  - the statuses on you: the *Squares* (a glyph centred in a 26px square, the cycles left or its size on the corner, like a
    part's chips; name and rule in the tooltip; view.mjs statusChip); *Icon + name* and *Icon + number* were the alternatives;
  - a fight's opening read: the *Sweep* (after the boot the playhead runs once from Now to +3, each chip ringing, a tell
    red with a lock-on and its name; callouts.mjs playSweep); *Hold* and *Lock-on* were the alternatives;
  - the winning break: the *Husks* (a broken part leaves its bits dim where it stood; the winning break takes the whole
    virus at once; virus-art.mjs);
  - wick's first fight tip: the *Dock* (flat and wide in the board's floor under the parts; app.js placeTip); *Fold* was
    the alternative;
  - an ability's mastery tier: *On the card* (the fight stays quiet; the tier is the won fight's card's last row, its bar
    filling; Toolkit tiles get the Tier bar); *On the key* was the alternative;
  - daemons on the board: the *Faces* (chips, numbers and a badge by your bar wear the daemon's Roster face, still; a violet
    streak to what it hits; a catch leads the card, ▲15→19; triggers short, "below half · once"; daemonfx.mjs); the
    *Party row* was the alternative;
  - research in a fight: *On the row* (the breaking part's name holds a beat and its tag punches in: DECODED as the ?
    drops, RULE flying to the Codex tab, ★ MASTERED in amber; callouts.mjs); *After the break* was the alternative;
  - a boss's entrance: the *Act 1* (the boot with the *Toll*, cues.mjs, then act 1's Strip and Tritone drone: ACT 1 / 3,
    TELNET SWEEP); *Name* was the alternative;
  - a boss's fall: the *Blackout* (*Resolve*'s four breakers take the boss's parts, picture, bar and clock dark in steps;
    your side stays lit; the spoils come up in the dark); *Felled* was the alternative;
  - what a boss held back: the *Pity fill* (a row on the spoils card, the next kill's odds filling from old to new);
  - a boss's bar: the *Segments* (one segment an act, the acts done dark, the act now draining);
  - the Backlash on the board: the *Return chip* (hatched red, pointing back at you, *↩ −12 if hit*); the beat column
    and a warning on your row were the alternatives;
  - room verbs on the map (roomfx.mjs, each with its sound): a vault the *Dial* (its dial clicks three times, the doors
    part, the files fly to your Pack a note higher; *Seal* and *Count* were the alternatives); a cache the *Lid* (the
    lid tips up, kept inside the chip; *Spill* was the alternative); a rest *Breathe* (*Power-nap* was the alternative);
    bait, entry files, a key and a socket's program as first shown;
  - a step into a live virus's room: the *Split* (two red copies of your room jump out either side and snap back in
    200 ms as the scan line starts; travelfx.mjs) over the *Hum* (the virus's low buzz on the Line's touch-down; cues.mjs
    step); *Tear*, *Roll*, *Snag* and *Drop-out* were the alternatives;
  - a mid-fight jack out: the *Snap* (round 11: the fight torn up and off toward you, up 18% to 1.14 in 160 ms, as the
    map lurches up, overshoots 4 px and settles; HOME rings teal; a relay over a whoosh, a plate thud as it lands, the
    Latch; then the Jacked out card: the Warm cache's bar, what banked as chips, a red row for the virus that holds the
    room, Reconnect with its clock; wick waits for it);
  - connecting to a server: the *Carrier* (a teal line from HOME to its node, the rooms open in a circle from there;
    eased, no black screen, no readout), and jacking out plays it backwards (your room locks teal, the rooms close in
    a circle onto the node, the line runs home);
  - a disconnect: the *Tear* before NO CARRIER (December 2026: the screen's own bands slip sideways in steps, red and
    cyan seams, transform only; *Roll* and *Collapse* were the alternatives), the *Reboot* after it (the line runs home, HOME's outline draws itself round, HOME lights
    with its bar at your Integrity), then the No carrier card (the Warm cache struck through, the death recap folded
    behind one red row; nothing reverts since D9); a Resident that beats you no longer grows;
  - network map servers: the *Glyph* (each server its kind's glyph, a bar of what's cleared, a ring round a new one);
  - INIT's count: *Plain* in the header (*PROCESS TABLE N%* between Signal and Credits, the band's effects in its
    tooltip; docs/init-table.md); the map's *Readout* was too small to notice;
  - changing floors on the map: the *Sounding* (the ride: the map leaves the way you go, the lit row's frame rides the
    shaft to the floor you picked; the Plumb answers, later and darker the deeper; worldfx.mjs playLift);
  - one floor, one palette: the *Pale rose* (ambient packets in the floor's small-print tint, the puzzle board and its
    glow in the floor's tokens, the Sink's structure colour a pale rose `#ecc4bb` so a cache never reads as threat);
  - the rooms map's ground: the *Carried* (the floor's light pools round your room and lights its material there, each
    floor's pool its own shape, fading up where you arrive on a step; ground.mjs poolSvg);
  - read into space: a relay's ping the *Ping: Readout* (the ping runs down the link, its reply prints beside each ?, the
    family folds under it as its label and stays), the Core the *Core: Readout* (after the Dial, `mount /core` decodes to
    `open · resident` beside it, folds into the chip and SEALED drops over a dark release; textspace.mjs);
  - a new trace: the *Readout* (a traceroute prints beside the ?; the name and level fly into the label, the kind into
    the glyph, three ? fly out down the new links; Tone); the first trace away from the map the *Trace: Held* (a count
    on the Map tab, the Readout when it opens); a hub's first visit the *Hub: Label* (its name low on the page in its
    colour); a floor's first arrival the *Label* (its name low on its ground like the Horizon's word, higher where a
    node would sit under it; the Plumb answered by a boom and a low brass fifth by depth; a trace onto a new floor plays
    the Label alone, no Readout; textspace.mjs);
  - text into space on the rooms map (textspace.mjs, the *Tone* sounds, quiet under the Bash): a first entry the *Unfold*
    (the Carrier's circle opens on the server's tree printed at your room, unseen rooms as ?; each branch swings out to
    its room carrying its folders, the threads becoming links; 2.75 s, a click or a key skips it); half cleared the
    *Unfold* (the view eases out to take in the whole map, which changes the *Fit*: once half cleared it fits every
    room drawn; the new rooms swing out from the rooms they hang off); a hidden room the *Dotfile* (`.name/` typed where
    it stands, the dot falls away, the name folds into the address plate; the *Rewind* sound); Mapped the *Listing* (the
    `map` listing reads back beside the map, each room stamped, then folds into MAPPED; the *Dark*: black at 80% while it
    runs);
  - network map ground: the *Chart* (faint crosshairs and hairlines that pan and zoom with the map);
  - fights by floor: the *Place* (the floor's scene in characters inside the render, its light and camera on the virus,
    the floor's entrance and break physics; stage.mjs), the fight log on its newest line (▴ opens it), chips typed or
    flipped in on some floors (their look never changes), the theme's *era* on Coldline and Bedrock; the picture's
    *Era* and board skins that change the chips were rejected; then the visit's sky (fog, a low sun), the virus in the
    floor's colour (not Deep Core or the Sink), the spoils arriving the floor's way, the rooms map's floor as a
    *material* (a picture under the map was rejected: its landmarks fell under rooms); the *Swap* (the picture left of
    the board, the virus's bar over it, yours over the board); the board's *frame* by floor (playhead form, rules,
    headings; never chips); strikes throwing the floor's material were rejected;
  - rooms map: each room kind its own outline and hue (the *Hues*: orange socket, green rest, gold vault, white
    entry and den), thick borders. The one place a colour means a kind. An elite is red like any threat, with its bevel
    and a chevron rank tag (magenta was dropped); a fight room's icon is its virus family's. Its view is the *Fit* on a desktop and a
    phone (fits the rooms you've found; *Pan*, the whole grid at a bigger scale, was the phone's alternative); once half cleared it fits every room drawn (the designer's pick with the *Unfold*).
  - class picker: the *Drawer* (four squares; the picked one slides its traits, starting skills and subclasses out of
    its side, the rest narrow to strips) with a class border each (Breaker *Fracture*, Bastion *Deflect*, Infiltrator
    *Trace*, Operator *Threads*) and Start as a lit command, `> start --as <class>` (docs/ui.md);
  - phone shell (docs/phone-plan.md): four tabs at the bottom (Map, Mail, Loadout, More; the Server tab went with the wall); in a fight no top
    strip, the HUD as one line (*C*: your bar left, the virus's right with its ◆, its window at the end; the rest in
    the bars' cards; it slides out beside the board in its half, covering no chip),
    two rows of four keys with the menu key at the row's end; on its side, the same shell with a wider board.
  - hub colours (December 2026): Kestrel *moss* `#7fa05a`, NULL CHOIR *plum* `#b56b8f`, so the market's price-up green and
    price-down pink stay the market's; the casing lamp for invasions on HOME is **HOME** (red at HOME); the Terminal
    room's board heads *Terminal · log sweep*.
  - sounds (docs/sound-map.md, cues.mjs): the palette, one voice per meaning (*Relay* Ack, your change took; *Ticker*
    News, you learned something; *Slot* Pack, into your pack; *Glint* Opening, act now; *Tally* Bonus, a little extra;
    *Breath* Mend, whole again; *Gate* New, something opened; *Relay bank* Earned, long work finished); drops by rarity
    the *Signal* (a glass slice climbing into FM bells, the set piece in A); an achievement the *Signal*, growing with its
    points; a payout the *Coins* (a drawer, a counter wheel, coins piling, the drawer's bell); an announced tell the
    *Carrier* (the virus's hum swelling a beat, quickening to NOW, landing or letting go); a floor change the *Plumb* (a
    line paid out, its weight answering later and darker the deeper); a step the *Line* (the Plumb in miniature, in the
    floor's material); Enter the *Latch* (a relay catching under the key); a first launch's power-up the *Trailer*
    (a swell into a metal slam, the sides latching, a brass chord as the light leaks); NO CARRIER the *Snow*; the Reboot
    the *Trace*, ending on Mend; the No carrier card *Quiet* (one soft knock); YOURS (a part left to you) *Over to you*; a crewmate hit
    *Their line*; LANTERN's cancel round *Numbers*; the window's districts (*Yard*, *Cooling*, *Water*, *Up top*; the
    Sprawl keeps its street), movers (*Rails*, *Horn*, *Vent*), wind *Gusts* and fog *B* (a hush and a far foghorn).
  - music (docs/sound-map.md Music): into a fight and out the *Carry* (the theme swells in under the run track, bar 1 on
    the board, a boss's after its opening strip; on the win the drums stop, the last chord hangs over the spoils and the track comes back from where it
    was); a boss's acts *A step up* (the strip cuts the groove, each act from bar 1 a semitone higher); a theme's *Form*
    (32 bars: A, A revoiced, B reordered at half time, a break, a turn); floors 1–4's bosses their *Own theme* (RELAY,
    DEMAND, FRAMES, COUNCIL); the borrowers their own (MIRAINET, TIMEBOMB, POPUPZ, FAKEAV); a floor's run the *Room*
    (the track through the floor: a duct, a cistern, thin and dry, Coldline's and Bedrock's old hardware), but the
    Sprawl's its own *Far away* (December 2026: a slow A minor arpeggio, pad and bass through a wall, at home on floor 1 and
    on its runs, level with the hubs; floormusic.mjs;
    Long haul, Night shift and Far signal were the alternatives), and its fights Far away woken (*Waking up*: the wall
    lifts and the layers come in with heat; Ransomware *Lockdown*, Worm *Spread*, Ghostroot *Whisper*; sprawlfight.mjs;
    Awake, Pressure, Burrow, Tunnel and Swarm were the alternatives); the beds
    *Shuffle* (5–9 s grains from anywhere in the loop, on its beat); the radio *The world* (LANTERN's numbers, handshakes,
    a racing crew's callsign, broken up two rooms out, a jam at the boss's door, silent through the boss); Halcyon's
    transmission the *Carrier* (a line under the pager, a warble with the bar, the logo on the lock); a loss the *Cut*
    (the music cuts on the losing hit, silent through the static); low Integrity *Thin* (under a quarter of your bar the
    theme's top closes); the hubs each their own piece in place of the home track, the bed under it: Halcyon *Actuary* (an
    F minor pattern on a cold FM piano, rewritten a note at a time), GLASSJAW *Sealed bid* (5/4, a glass offer climbing a
    semitone a bar until sold), Kestrel *Rent roll* (a D minor lament procession in 3/4), LANTERN *Every name* (a toll for
    each name read), NULL CHOIR *Next floor* (a techno party through the wall, a door opening onto it).
  - legibility (round 8, legible.css): a won room's Warm stack the *Spark* (a rung flies off the spoils card into the
    ladder, the numbers count up, the box flares; the held number reads *N XP*); the fight's stake *In the bar's head*
    (the held XP dashed and the Pack beside Your Integrity); the spoils card's *Held row* (Mapped's XP and credits lead,
    Warm cache ×N ends it, dashed); the visit's end *Bar and chips* (Banked opens on the XP bar filling over the ladder;
    No carrier keeps the pack as chips under the struck cache); *On the screen* (Mapped's XP beside Rooms, a vault's
    files on its card, a kept cache's ladder on the node and Connect); the XP row's *Ledger* (the kill, then each bonus
    by name down a hairline, a loot roll in amber; deed cards too); crew cost *Shares* (an XP Pay chip, a split line,
    the cut under Credits); a kill's worth *On the card* (its XP, struck at 0, and the Fast kill's cycle); the Level
    chip's *Chip card* (this level's XP by kind, Fresh ready in amber); research *On the card* (a row a part, its bar
    filling); rep paid as *Rows* (a row a faction moved, a crossed tier named, its pip turning); a new tier *At the hub*
    and the *Struck list* (New on the tier tag, Shop and column; list prices struck); *Ripple chips* and the *Streak row*
    before you take; INIT's band as the *Header word*; the invasion's *Streak row*; back from away the *Card* (Rested,
    the retainer's hours as cells to its 8 h max, each transfer); Rested *At the kill* (its first ledger line teal, wick
    names it); the hot strain *On the rail* (an amber timer row over the threats and a server's Contracts, a phone
    chip); clocks *On the thing* (a ring and minutes on Deadman's Switch, a Leaves row on the runner card); unlocks
    *Delivered* (an achievement's rewards fly from its line to Rig, which counts them New); the first Settlement run's
    *wick*;
  - the Program page: *A · Editor* (round 24: the routine's file is the editor, one sentence a line, coloured by kind,
    each line's RAM and what it did in the sample fight beside it; suggestions walk the sentence, Ctrl K finds any
    phrase, the best one a ghost after the caret; a click on a word offers what can take its place; a status bar under it,
    no log; a drawer for the rails and the bench; routine-lang.mjs, routines-ui.mjs;
    *B · Shell* lives on only as the `program` commands); Test a practice fight on the real fight screen, on a copy of
    the save, ending on a card in the spoils card's grammar (Again, Back to the program);
  - the program you can see (round 25): the PRG lamp *Calls you* (the casing's seventh lamp: dim while the program is
    on, lit while it plays, a flick each cycle, amber blinking while a part is yours); its press the *Line tag* (its key
    down softer than yours, a dashed teal edge, the line that pressed it on the corner); Test the *Dashed* (sim panes,
    dashed frames, a SIM plate);
  - writing a program (round 25): redaction *Decodes* (a phrase your research hasn't opened as still static, the part's
    name readable; one just opened decodes once, teal); the dry run *Lines light* (build 1's sample fight down your
    lines, the held lines dim, the firing one bright); the *Compile* (a teal read along the changed line, its RAM cells
    click) and the *Status line* (`ransomware.rt · rev 7 · 5/6 RAM · saved`); *Deploy* was not picked;
  - found routines *Under yours* (round 25: a runner's routine from a vault, its card in the journal card's grammar, then
    her file under yours on the Program page, ‹ on each line to take it across, Test it, ×);
  - the program in a fight (round 13): who plays *The row* (the You row and the strip read ⟳ Program while it plays, a
    phone's HUD line ⟳ and the move's icon); its next move *Pips* (the key's icon and the skill on one chip, its line a
    teal corner tag; the script as pips under You, each line's reason marked); an exception *Hand back* (YOURS │ 1 hit ⟳
    in amber, ⟳ BACK in teal for the cycle after your hit); its cues the *Chime* (one FM bell on D6: struck twice, falling,
    climbing);
  - the command line off a fight (build 6; prompt.mjs, prompt-view.mjs): a reply the *Callouts* (your line echoed in teal
    over the prompt, the answer in mono under it, the last exchange dimmed; ls's tags under the rooms it names);
    completion the *Ghost and column* (the rest of the best completion dim after the caret, the others in a column at
    the caret, each with what it is); Enter the *Exec* (a teal read along the line, over the Latch); help the *Key card*;
    ↑ recall the *Dim* (a cooling command greys, its cooldown after it); a set swap the *Pips* (the set's pips, the
    leaving one hollow, the lost bonus struck through);
  - Settings: the *One card* (Master over a hairline and a mute key on each bus's row; Cues as Sound, Flash and Buzz keys,
    Flash glinting the screen's edge; Flashing beside Motion; the UI scale to 160%, a narrower layout drawn larger past
    the dashes);
  - INIT's table in the header: the *Tag* (a FULL or CLEAR tag after the count, the number rolling when it changes, one
    Log line keeping a running tally of orphans broken);
  - the Rig: the *Preview* (a casing tile is the plastic, locked ones under a dark wash; the next floor's box fills with
    points and the floor draws itself in when it opens; locked furniture the real piece, faint);
  - runners: the *Count* (runners bunched on a road share one hollow diamond with their count, opening the list; Hire
    with its fee and a bar of what you have; the Tier bar fills, the tier's name rolls, it fills again; a hire a
    paper-white named tab beside YOU and a With you row on the room's card);
  - the window: the *Lean back* (on an earned district or a minute idle on HOME, the monitor eases back to 80%, solid,
    over the whole window painted once, the district's name low; any key brings it back);
  - Wall it in: the *Wildfire* (December 2026: two firewalls a turn, then the worm copies into every open node beside it;
    *Crawl* and *Budget* were the alternatives);
  - Log sweep: the *Narrow it* (December 2026: sessions as tag cards, three greps answering match or no match, then name
    one; *Replay*, a guess-the-commands board, was the alternative);
  - puzzle rooms (December 2026): the Hunter chase, Cascade and Deadlock cut; three real-time boards in their place,
    *Trace*, *Juggle* and *Ricochet* (dexgame.mjs, drawn in the rooms map's parts; Handshake, Filter and Tune were too
    easy, Fork and Patience too slow to grasp); every board has a tier, *Easy* half pay, *Normal*, *Hard* twice and an
    even chance at an item, Hard only a little harder than Normal;
  - a puzzle's panel: the *Screen* (December 2026: the board on a screen of its own in the map's place, centred, mono
    title, the rule in its tooltip; *Beside the room*, sliding the map, glitched the view and was dropped);
  - a puzzle's end: the *Bar* (the spoils land as icon chips in the result bar, no card over the board; the win plays on
    the board with Bonus; on a phone the bar sticks to the bottom; Log sweep's highlights amber, paper-white and
    hatched amber; cipher letters 13 px);
  - losing's seams: the *Drop* (the hold has no word and NET stutters out; when the server opens, NET blinks amber, a
    ping line, Connect sweeps, New plays);
  - wick's letter: the *Transmission* (dated, his bust beside his lines on the amber rule, signed with his key; the
    retainer as icons; his face on his rows, LOWLIGHT once);
  - the cold open's frame: *Lights down* (the room goes dark over the bezel before it, and comes back up before the login);
  - First light: the *Badge* (Start in the class's own rhythm over a boom; the class's square flies into the top bar and
    becomes the Level chip, then the map comes up, SPRAWL-00 rings, then wick);
  - the threat outside fights (build 7; cues.mjs THREAT_OUT): an invasion the *Wire* (a red road drawn from its server
    to HOME, the invader riding it with its time left, a red notch on HOME's halo; one far beat as it sets out, one
    knock as it lands, then silence, each chip a red bite off HOME's bar); the hunter *Carrier* (its waking, each step by
    distance, losing you; three red bars on the strip lit as it nears; the fog's edge a dashed ring swelling once a
    step); a rival's race and a hunter pack's way the *Widen* (the Fit takes them in, eased once; Carrier steps, the
    pack's three ragged lubs, a far knock as a rival takes the vault); a world event the *Ring* (two amber rings once,
    the antenna amber and still; a squelch and two pips); an unseen page *On news* (one sweep a new fact, the time left
    in place, a red dot until seen; nothing on a clock); the Open vault run card the *Shutters* (hatched red doors closing
    an eighth a move; a bulkhead's clunk in the last three, then the seal);
  - drops by rarity: the *Pillar* (the best drop, yellow and up, lands last after a beat, and a pillar of its colour
    rises behind its row and fades: tall for a unique or a set piece; a set piece set green, a unique's glow gold);
  - pay between fights: the *Plate* (round 1 and 6: a plate under the top bar for 5 s at a calm moment, the pay
    counting in its square as its coins fly to the meter, the rest as chips: rep, a title, the house floor opened; a
    supply order, a sale landing, a cage, an achievement); the credits meter the *Count up* (+N rising, the Log's pay
    lines a glyph each, a short sentence and the Plate's chips); the contract payout the *Flight* (its credits row
    counts up, the coins fly into the meter);
  - what's new: the *Dot* (one amber dot on the tab, on the page's own tab and on each new thing; pointing at the thing
    clears it, the tabs with the last one; on the Rig down to the section and the reward's tile; amber, since teal is only
    ever you); a Counter sale keeps the meter's Count up, no Plate (the designer, December 2026);
  - a receipt stamped: the *Then the part* (the ink in the faction's colour, Ack, the pip filling, the card closing a
    beat later; a full tally's part flying to Loadout with Pack, the rep rising);
  - a vault's unique: the *Gold last* (it flies last, alone, in gold, Pack; the card waits for Enter, the unique on top);
  - the first win: *On the card* (the contract's row on the spoils card fills after the XP bar, Ack; Enter held till done);
  - handling gear: the *Rack* (the old piece slides out, the new slides in from the rig's side and clicks home, its gains
    rising, Integrity counting up with +N; a unique's first time on its gold Rule and a sweep, Trailer's weight under it), the *Melt* (a scrapped row
    comes apart into rising 1s and 0s, its components into Materials with +N; no card), a set's *Read* (▲ 2/4 on the row,
    the bonus on the datasheet) and *Count* (each piece's count ticks up with a note, the bonus slides into Set bonuses);
  - the whole-game pass (December 2026): the left column's *Fit* (the rooms map and the network map fit right of the hot
    strain, the threat rail and Contracts, their ground running on under it); the winning hit *Clipped* (its Slam
    and the Husks' bits held to the board's box, fading with it as the log takes the pane); lashes at Fast *Queued* (a
    heavy one waits behind the one in flight, two at most); your Integrity teal until it turns red, MAPPED paper-white; the auto
    jack-out's card counts the fight it left (*left*); the Back card's red last row for an invader at HOME, its chip so
    far; a hub's label *Before the menu*; sounds on one moment *A beat apart* (the later waits 250 ms, cues.mjs `BEAT`:
    a threat's step after your Line, the pager after a world event, a win or Coins, Pack after Hang-up, Mapped's voices
    in turn, a boss's entrance after its Toll, YOURS after the Sweep, the home track after the Trailer). Kept as they
    are: gain toasts over Wait / Jack out, Mapped's stacking, the Door card's place, a boss's spoils card on a desktop, a
    heavy blow's number on a phone, the phone strip's rival and Open vault counts;
- **Rejected looks:**
  - the *View* background behind the monitor; keep the original city, with more detail at the same size;
  - card-first clicks on the rooms map; one click walks;
  - Roomy, the extra monitor size;
  - a diamond for every runner, side by side under a server (one diamond and a count instead); runners listed in the
    Online panel;
  - runner standing as pips or as the steps each tier opens; a runner's bar set in their Toolkit or key by key; traits
    as bare icons.
- **The monitor** takes up most of the screen. UI scale is a setting, 100% by default.
- **Ability effects:**
  - short, and drawn over the part's name;
  - played at 1.5× speed;
  - each starts from its ability key, or from the bar when the key isn't visible;
  - a crewmate's starts from their own bar;
  - Firewall plays on your bar.
- **The market moves** (November 2026): prices move on logged-on time, run by the director, each mover with a reason
  in the lore. *No entropy* and no loss aversion guard the time you're away; the market moves both ways while you play.
  What's next is the ticker (docs/ticker.md): lore-voiced cards that move hub prices. Sway is shelved. INIT's count is kept
  as INIT's table (docs/init-table.md): play moves it, and it moves no prices. Outposts (docs/outposts.md) and a central exchange (docs/exchange.md) are tabled as too complicated for now.
- **HOME is lean** (November 2026): it is its Integrity, nothing more. Invasions chip it until you intercept them; the
  firewall, its tiers, filters and the Server page are gone. The designer will decide what makes servers dynamic next.
- **Rested XP** comes only from time logged off. There is no catch-up XP.
- **Item power** (November 2026): a unique is a little stronger than a yellow: its stats at least a good yellow's at
  its level and slot (gear.mjs `floorToYellow`), its effect on top. A set piece is about a good blue, a full set the payoff. Every unique and set has
  one reason to wear it (its `why`, kept off the card; docs/unique-roles.md, docs/set-roles.md), and serves one power
  fantasy or purpose, with Diablo 2 and WoW as the North Star (docs/item-fantasies.md).
- **Unlocks:** cosmetic unlocks (districts, boots, prompts, desk props, mastery looks) come from achievements, not
  from server floors.
- **Phones:** combat on a phone never opens the keyboard.
- **Fights** (docs/puzzle-fights.md): every fight is a little tricky, elites and bosses harder, and the game challenging.
  Puzzles, never walls: hard and rewarding to learn, like Elden Ring. A blind player loses; watching or a correct
  routine wins. Hard means several threats at once, each choice a lesser evil (docs/puzzle-fights.md decision 15);
  about 30% Signal a same-level fight, and gear matters. A boss's signature changes the fight and ties to its lore; shutting a skill off is a side rule at
  most.
- **Act bars:** every solo boss fights in three acts, each a fresh bar: every part back at full, with the act's rules
  on top. An act ends when its last part breaks. Acts run about even, with no hard ratio: a boss can carry a bit more
  health, and bosses needn't be perfectly balanced. Uneven acts get behaviour or mechanics changed, never the split
  (acts.mjs `ACT_BARS`). An act runs 15 to 20 cycles
  and starts from act 1's board and rules, with one rule of its own. The ♛ carries the boss's signature, and its ticks
  are a part's. Parts come back mid-act only where a boss's system fits it.

## Backlog

- **Enhance, don't add** (the designer, November 2026). In order: the fights (the main loop); then every floor's
  content, its bosses finished (floors 5–8 have none of their own); then itemization on the deeper floors. Every floor
  should have content. Flow (continuous time on the fight board: the virus on 2.5 s cycles, your skills firing as you press them with cooldowns in
  seconds and a second's recovery, the board one track sliding into Now, no columns) was
  playtested and set aside (December 2026): back to turn-based cycles, flow only behind `?flow`, never in the demo. Class meters (and their subclass hooks, Full release, Read fills and talent rules) were playtested and set aside
  (December 2026): back to cooldowns, the meters only behind `?buffer`, never in the demo. Stances and a stagger bar
  were offered as alternatives and rejected; chains (combos of three
  skills on back-to-back cycles) were built and tabled as overengineering (December 2026; the build is on `wip/chains`).
  Runners go on slice by slice (R2 built; R3 next, then R4: docs/runners.md). Other new
  systems (off-map servers, co-op, crises) wait.
