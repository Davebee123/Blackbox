# The sound map

Every moment and its voice, as picked in the feel pass (rounds 2 to 6). Voices are `dist/cues.mjs`; where each plays is
`app.js` (react, pagerReact, the tick) and `feel.mjs` SIGNS. Levels are momentary max (LUFS) through the chain. Ack, Pack and Opening are trimmed to theirs as they play once the
chain has settled; the prototypes measured on a fresh chain, which read them 2 to 5 dB low.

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
| Credits land, supply filled, the retainer, an outpost held | Coins, short | −20 |
| A boss's entrance | A Toll, on the boot's beats, in the channel's place | −12.5 |
| A boss's fall | A Resolve on the winning break (your class's flourish over it), in the break's and the blackout clip's place | −12.5 |
| A fight's opening read | B Sweep: a lock-on on each tell's chip, a tick on each other chip | lock-on about Opening's level |
| An announced tell | C Carrier: a beat at IN 3, more to NOW, the race over its last 1.5 s, lands or lets go | a beat about 12 dB under Bash |
| A floor change on the map | B Plumb | −25 (floor 2) to −30 (floor 8) |
| A step into a room | C Line, the floor's material | −36 |
| Enter | Latch | −31 |
| The power-up, a first launch | A Trailer | the box −13, a side −25 |
| NO CARRIER | A Snow | −31 |
| The Reboot | A Trace, ending on Mend | −29 |
| The No carrier card | A Quiet | −42 |
| EXCEPTION | B Over to you | −31 |
| A crewmate hit | A Their line | −26.5 |
| LANTERN's cancel round | A Numbers | −30 |
| A runner drops out | the hang-up, 8 dB down, aside | |
| Low cue (the program's) | A Crossing | −32 |
| Cryptogram, log sweep: right, wrong | a pip; the backspace | |
| The window | districts A, movers A, wind A, fog B (windowsound.mjs) | |

Left to the music session: the loss music (A Cut) and Low Integrity (B Thin).

The map's system fixes, built: Tune holds the chatter and ducks the music; Tune's station plays on the game's context
through the limiter, on the Radio slider; one Sound card (Master on the output, a switch on its slider's row, Radio its
own slider); the street and rain follow the window showing.
