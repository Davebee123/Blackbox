# The sound map

Every moment and its voice, as picked in the feel pass (rounds 2 to 6). Voices are `dist/cues.mjs`; where each plays is
`app.js` (react, pagerReact, the tick) and `feel.mjs` SIGNS. Levels are momentary max (LUFS) through the chain. Ack, Pack and Opening are trimmed to theirs as they play once the
chain has settled; the prototypes measured on a fresh chain, which read them 2 to 5 dB low.

Two voices on one moment take turns: the later waits a beat (250 ms, `cues.mjs BEAT`; `feel.mjs` `wait`, `hold`,
`space`). A threat's step after your Line, the pager after a world event's ring, a win or a payout's Coins, Pack after a
Banked jack out's Hang-up, Mapped's voices a beat apart in order, a boss's entrance's other voices after the Toll lands,
YOURS after the opening Sweep, and a first launch's home track after the Trailer rings out.

## The palette

| Voice | Take | Meaning | LUFS | Plays on |
|---|---|---|---|---|
| Ack | A Relay | your change took | −38 | loadout, gear in a slot, contract taken, service, config, a contract's progress, a daemon slotted, a piece set down, a runner's standing, an order sent, a routing turn, a lock given |
| News | B Ticker | you learned something | −34 | a lead, a thread line, a Transmission, wick's tip, a letter, a contract ready, a title, Decoded, a research tier, a journal page, a ticker card, a site mounting |
| Pack | B Slot | into your pack | −32 | code, vault files, harvest, bought, deconstructed, compiled, a thread's or a floor job's reward, goods landing, a site settled; a daemon caught in its own voice |
| Opening | A Glint | act now | −30 | scan (WEAK), read (READY, OPEN), a reactive key lit |
| Bonus | A Tally | a little extra | −29 | Fresh, a fast kill, tells read |
| Mend | A Breath | whole again | −28 | a heal on you, a boost, decrypted, rebooted, a reconnect possible |
| New | A Gate | something opened | −25 | a secret room, located, a thread starts, the class picked, the subclass due, an upgrade, a talent, mastery tier 2, a house floor, a runner hired, a standing tier |
| Earned | A Relay bank | long work finished | −19 | MASTERED, root, installed, a thread or floor job done, a subclass chosen, mastery tier 3, a board solved |

## The rest

| Moment | Voice | LUFS |
|---|---|---|
| A drop, on the spoils card | B Signal: white, blue, yellow, unique, set piece (A) | −30, −26, −21, −15, −16 |
| An achievement | B Signal, by points | −24 (5) to −16 (50) |
| Contract delivered | C Coins | −17.5 |
| A journal typing out (the Reel) | *By the medium*: Sabine a typewriter, moth and Dace keys, Margit's night desk a printhead, the rest a tick a word; each its own end (cues.mjs `TYPE`) | fitted to one level, a step under the prompt's keys |
| Credits land, supply filled, the retainer, an outpost held | Coins, short | −20 |
| A boss's entrance | A Toll, on the boot's beats, in the channel's place | −12.5 |
| A boss's fall | A Resolve on the winning break (your class's flourish over it), in the break's and the blackout clip's place | −12.5 |
| A fight's opening read | B Sweep: a lock-on on each tell's chip, a tick on each other chip | lock-on about Opening's level |
| An announced tell | C Carrier: a beat at IN 3, more to NOW, the race over its last 1.5 s, lands or lets go | a beat about 12 dB under Bash |
| An invasion sets out, lands on HOME | Wire: one far beat; the knock (chips are silent) | −29; −19.5 |
| A Tracker wakes, a hunter's or a rival's step, it loses you | B Carrier: by distance, a lone low beat far off, lub-dub close, a stuck slice in sight | −24; −34 far to −23 in sight; −30 |
| A hunter pack's step | Carrier's lub three times, ragged | about a step's |
| A rival takes the vault | Wire's knock, far off through the walls | −30 |
| An Open vault's last three moves, its seal | a bulkhead's clunk, nearer each time; plates meeting, the carrier cut | −31 to −28; −23 |
| A world event lands | A Ring: a squelch and two pips, across the room (the numbers station no longer plays) | −31 |
| A floor change on the map | B Plumb | −25 (floor 2) to −30 (floor 8) |
| A step into a room | C Line, the floor's material | −36 |
| A step into a live virus's room | the Line, then the *Hum* on its touch-down: the virus's low buzz swells half a second | the Line's, the Hum −8 |
| Enter | Latch | −31 |
| A completion taken (Tab, →) | a key's top without its bottom (the tick) | under a key |
| Start on the class pick (First light) | B Badge: the commit in the class's rhythm over the weight; the flight to the Level chip, its seat, SPRAWL-00's ping | commit −10, flight and seat −6 |
| A relay's ping, its readout on the map | P1 Readout: a sonar out, its answer a fourth lower, the family's line printing | −32 |
| The Core unsealing, after the Dial | C1 Readout: the reads, then a dark release, no clicks | −24 |
| A server traced, on the map (its readout) | C Tone: glass climbing as it reads, low FM pips on A major as the node and its ?s land | −29 |
| The first trace, away from the map | the ping as a ring, on the Map tab's count | −32 |
| A floor reached for the first time | the Plumb, answered by the floor: a long boom and a low brass fifth by depth | −17.5 |
| A hub's first visit | a soft boom and a low fifth over the hub's own bed | −24 |
| A first entry, the Unfold | C Tone: a low sine up under the line, glass climbing as the tree prints, a pip on A major as each room lands | −27.5 |
| Half cleared, the Unfold | C Tone, the same grammar | −28 |
| A hidden room, the Dotfile | F Rewind: Relay's body, the bell backwards into the dot falling away, then forwards | −27.5 |
| Mapped, the Listing | C Tone: glass as it prints, a pip a room up the pentatonic, a short chord of FM bells as MAPPED lands | −27 |
| The power-up, a first launch | A Trailer | the box −13, a side −25 |
| NO CARRIER | A Snow | −31 |
| The Reboot | A Trace, ending on Mend | −29 |
| The No carrier card | A Quiet | −42 |
| YOURS (a part left to you) | B Over to you | −31 |
| A crewmate hit | A Their line | −26.5 |
| LANTERN's cancel round | A Numbers | −30 |
| A runner drops out | the hang-up, 8 dB down, aside | |
| Look back (the program's cues: a tell, Low, a rare drop) | C Chime: one FM bell (ratio 1.4) on D6, struck twice, falling, climbing | the prototype's level |
| Cryptogram, log sweep: right, wrong | a pip; the backspace | |
| The window | districts A, movers A, wind A, fog B (windowsound.mjs) | |

The map's system fixes, built: Tune holds the chatter and ducks the music; Tune's station plays on the game's context
through the limiter, on the Radio slider; one Sound card (Master on the output, a switch on its slider's row, Radio its
own slider); the street and rain follow the window showing.

## Music

| Moment | Take | Where |
|---|---|---|
| Into a fight and out | B Carry: the theme swells in under the track; on the win the drums stop, the chord hangs, the track comes back | soundtrack.mjs, fightmusic.mjs |
| A boss's act break | B A step up: the groove cuts under the strip, each act a semitone higher from bar 1 | fightmusic.mjs |
| A theme over a long fight | B Form: 32 bars, 28% heard before | fightmusic.mjs createForm |
| Floors 1–4's bosses | B Own theme (RELAY, DEMAND, FRAMES, COUNCIL) | fightmusic.mjs BOSS_THEMES |
| Botnet, Logic Bomb, Adware, Scareware | Their own: MIRAINET, TIMEBOMB, POPUPZ, FAKEAV | fightmusic.mjs |
| Ransomware, Worm, Ghostroot on the Sprawl | Far away woken, 120 bpm on a clean bus, by heat: LOCKDOWN (four on the floor, driven bass, a cell door), SPREAD (the arp's copies joining), WHISPER (a heartbeat, bells, whispers; the wall half open). Hot, each at its family theme's level; cold, at Far away's | sprawlfight.mjs |
| On the Sprawl (at home on floor 1, or walking its rooms) | *Far away*: a slow A minor arpeggio, a pad and a deep bass through a wall (top off at 2.4 kHz, a dip at 1.8 kHz), level with the hubs | floormusic.mjs |
| Walking a deeper floor's rooms | A Room | soundtrack.mjs ROOMS |
| A floor's, hub's or virus's bed | A Shuffle; the Sprawl's a semitone down (its hum D, F, A, in Far away's key) and 3 dB under | places.mjs grains, BED_RATE |
| The radio | R2 The world | soundtrack.mjs RADIO_AT |
| Halcyon's first transmission; every later power-up's prompt (its key where audio waits for one) | H1 Carrier, arriving at −28 | soundtrack.mjs halcyonCarrier |
| The losing hit | A Cut: the music cuts in 60 ms, silent through the static | soundtrack.mjs fightEnd |
| Under a quarter of your bar | B Thin: the theme's top closes to 1.4 kHz, −1.5 dB | fightmusic.mjs THIN |
| A hub | Halcyon B Actuary, GLASSJAW B Sealed bid, Kestrel B Rent roll, LANTERN A Every name, NULL CHOIR A Next floor, its bed under it | hubmusic.mjs |
