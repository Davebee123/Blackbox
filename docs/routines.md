# Routines: programs you write to fight for you

**Status.** The plan for programs that play your moves when you look away. Built: R1, programs from level 5 with a
routine per virus, presets, exceptions, RAM from class level and the rails; R2, RAM from mastery and gear, the
benchmark and sound cues (GAME_RULES.md *Routines*); the safety batch (December 2026, *Decisions* 14–19); the
programs build (December 2026, *Decisions* 23–30): the routine in sentences, the Program page as a terminal, Test, the
program in a fight, calm at speed, the Door and the Card (the Sweep was cut). Left from R3: share codes, the run queue; from R2: RAM on uniques and sets,
the browser notification.

You should be able to start something and look away, the way you can in RuneScape or World of Warcraft, without the game losing its nuance. Attention is a dial, not a switch. Looking away never costs you the run or your rewards. Paying attention earns more.

## Principles

- **The nuance moves into preparation.** A program is a build decision, like a rotation. Understanding a virus in the Codex and writing a good program for it, for your subclass and gear, is a skill.
- **Easy to write.** Sentences with heavy autocomplete, never code (round 23's script was rejected as too much of a
  programming language).
- **Attention still pays.** The best play needs you there. A program is good enough for ordinary fights; bosses and anything new need you.
- **Looking away is never fatal.** Safety rails stop a run before it goes wrong.
- **You know when to look back.** Sound, the pager and an optional browser notification tell you.

## 1. Programs and routines

A **program** is your subclass's default rotation plus a **routine for each virus** you've met: sentences, one a line
(*Overload the Encryptor when it is on the board*), or a ready-made preset. GAME_RULES *Routines* has the language.
Still to build is what makes a program worth studying:

### RAM: the program's budget

Each virus's routine has its own RAM, never a shared total. Each line costs RAM by what it reads (a plain condition 1, a rule's 2, a mastered fact 3). (Not "memory": that's the network's server slots.)

| Source | What it gives | What it rewards |
|---|---|---|
| Class level (built) | A small, steady base: 4 at level 1, 10 at 50 | Playing |
| Codex mastery | That virus's routine: +1 for every 3 of its parts mastered, a bonus for a fully mastered family | Preparation: the main growth |
| Gear | A RAM stat on some protocols, paid for like Scavenge (it costs the item's other stats); a few uniques and set bonuses add RAM or make one kind of handler cheaper | A build choice: a stronger character or a smarter program |

At level 30, roughly 8 from level, 4–6 from mastery and 0–3 from gear: a player who studies has nearly twice the program of one who doesn't.

### Theorycrafting

A program only has a "best" worth arguing about if its result depends on more than which skill it presses. Four things make it so:

- **Gear and talents that care about sequence.** Chorus wants the same skill twice in a row; Appraisal wants a break first; Glass Jaw wants Signal kept high; Clean Signal wants attacks cut, not tanked; uniques like refund-on-crit and chain-on-break; talents like Kill Chain. With different gear, a different program is best.
- **Rarer chips as loot and Codex rewards:** Predict (act a cycle before a tell), Chain (two actions as one handler), Hold (skip a cycle to line up a combo), Watch (react to a crewmate). Your program's vocabulary grows like a skill tree.
- **RAM as a budget,** so the question is always the best program that fits.
- **A sandbox benchmark:** pick a virus build from your Codex and run your program against it 50 times (the balance harness's fight engine): average cycles to kill, Signal lost, win rate. "The most efficient program for an Encryptor with a Mutex" gets a real, comparable answer. Later: per-virus leaderboards and a weekly featured strain everyone benchmarks.
- **Sharing:** a program exports as a short code to paste. An imported program only runs as well as your own Codex research and RAM allow, so a shared program is a starting point, not a shortcut.

The parts plan's variety (about 46 part kinds, mutations, strains, two new families, fights of 2–4 parts) times four classes, eight subclasses, talents and gear is what keeps any single program from winning everywhere.

## 2. What attention still earns

| You, watching | Your program |
|---|---|
| The sync window: +10% on the move | Never |
| Tells answered the best way (the exact cycle, holding through a Mimic beat) | The simple answer only |
| Big cooldowns saved for the right moment | Fired when ready; saved only if a handler names them |
| The fights worth the most: elites, lairs, Residents, feuds and crew bosses are complex enough that you need to be watching to win them | Ordinary fights, at normal rewards; nothing taken away |

Elites, lair bosses, Residents, feuds and crew bosses have tells built to need you. A program can survive them badly; it can't farm them.

## 3. Knowing when to look back

- **Sound cues**, each distinct: a tell landing on you, Signal under 30%, an elite in the room, a rare drop, a director event, a run ending.
- **Browser notification** (an option, off by default) when the tab is in the background and something needs you: a run stopped, an elite ahead, a feud or bounty hunt dealt.
- **The pager** keeps the rest, as now.

## 4. Safety rails

- **Auto jack-out** and **stop before danger**: built (R1).
- **Run queue:** you can queue a run's next rooms (clear these, open that), and the run walks them with your program, stopping at the rails above.

## 5. Attention by activity

| Low attention (program-friendly) | High attention (built for you) |
|---|---|
| SPRAWL-00 and mapped servers | Elites, lairs, Residents |
| Invasions your wall and daemons handle | Feuds, bounty hunts, crew bosses |
| Markets, the channel | New parts you haven't mastered |

The director already tells you when something in the right column appears.

## 6. Botting

Parked, by the designer's call (October 20, 2026). Revisit with real multiplayer.

## Build phases

1. **R1:** built.
2. **R2:** built: RAM from Codex mastery (capped at 6, +1 for all parts) and the RAM stat (of the Heap, at most 3), the
   benchmark (50 builds at your level, no picked build yet), cues for a tell landing, Signal under 30% and a rare drop,
   on voices the game already has. Parked: the browser notification (now that a hidden tab plays on, it has something
   to report), the director-event cue, RAM on uniques and sets.
3. **R3:** the rarer chips (Predict, Chain, Hold, Watch) as loot and Codex rewards, share codes, the run queue, and the
   bigger variety bonus.
4. **Later:** per-virus leaderboards and a weekly featured strain.

## Decisions

October 20, 2026, from the designer.

1. **Reward attention, never penalize its absence.** No reduced XP or loot for routine-played fights, and no streak or bonus for watching. Attention pays because the most complex and rewarding fights need you to look: their tells and mechanics are beyond what a routine can handle.
2. **Routines are available from the start,** to see how it feels. (Changed October 21: from level 5.)
3. **No diminishing returns.** Farming one place is never paid below normal; varied play earns a bigger variety bonus on top.
4. **Handlers are written with drag and drop** (dropdowns as a fallback), never typed code. (Replaced by 23.)
5. **Encounters need some skill, and prep is rewarded,** like RuneScape: ordinary fights can run on a program; bosses can't.
6. **Sharing will happen,** so it's designed in: share codes, limited by your own Codex and RAM.
7. **RAM** comes from class level (a small base), Codex mastery (the main growth) and gear (a trade-off).

October 21, 2026, from the designer's playtest.

8. **Routines open at class level 5,** not from the start: below it the Program tab is greyed and the old fallback plays.
9. **RAM is per virus,** never a shared total: each routine has its own budget, and Codex mastery will grow the virus you mastered.
10. **Virus first.** You pick a virus, then a routine for it: ready-made presets from its parts, or your own stack.
11. **Auto jack-out stays** (the emergency escape mid-fight).
12. **Exceptions, streamlined:** a colour that isn't red, labelled *EXCEPTION · no available handler*, handing over only the part (the program plays the rest), with no key to hand back and one cue a fight.
13. **Only a routine you made or confirmed throws.** A virus you haven't set up is the rotation's, start to finish.

December 2, 2026, from the designer (the programs audit, round 12).

14. **An exception lapses.** Unanswered for 2 cycles, the rotation plays its part; the amber row and the cue stay. A lone
    part to break last is the rotation's. Looking away never stalls a fight.
15. **A held fight calls you back** every 5 held cycles (it was once a fight, 12).
16. **Auto jack-out is on at 30% by default,** and trips on the hits the board shows landing within its 2 cycles.
17. **Attention fights wait for you:** an elite, the hunter, a feud or a bounty waits at its start for your first move.
18. **Another page or a hidden tab plays on** while the program plays the fight; a fight that's wholly yours pauses.
19. **A strain borrows its lineage's routine** until it has its own.
20. **A sync-only part is yours:** the program never syncs, so the Logger is always an exception and never lapses.
21. **The rotation fires long cooldowns when ready** (SIGINT and once-a-fight skills stay a handler's); syncing stays
    yours.
22. **A tell chip is the reading:** the Rotation it fires answers the tell, SIGINT included (the Sysop's gap was its
    tells: its fights run longest, so the most land).

December 3, 2026, from the designer's picks (rounds 13, 14, 22–24; the programs build).

23. **A routine is sentences** typed with autocomplete (round 24, *A · Editor*), no `not` and no brackets. The words are
    round 24's plain labels: *warning* for a tell, *replay* for a beat, *my moves* for the rotation, *Wait* for Hold.
24. **A line that can't act passes to the next line** (its skill cooling, nothing to hit). A handler used to aim the
    rotation at its part.
25. **A new routine starts empty.** *My moves on the next to attack every cycle* (the old + Handler default) plays worse
    than no line on the real engine: on the 9 sample fights at Lv 15 it ties on the Ransomware's three, and is worse on
    five (Worm 1: 11 cycles −6% against 10 −4%; Worm 2: 11 −16% against 10 −10%; Ghostroot 1: 12 −21% against 8 −7%).
26. **Test is a real fight** (the designer, after round 24): a practice fight on the real screen, on a copy of the save.
27. **The sample fight** is the routine alone against build 1, 2 or 3 (seeds 3, 11, 7) at your level, 30 cycles at
    most, on the real engine; each line shows what it did there.
28. **The program in a fight** (round 13): *The row* (⟳ Program on the You row and the strip while it plays), *Pips*
    (the next move named on one chip; the script as pips, each line's reason; `stackNow`), *Hand back* (YOURS │ 1 hit ⟳,
    then ⟳ BACK; a sync-only part stays yours after a hit, since the program can't sync), the *Chime* (one FM bell for
    the three cues). YOURS, *no line*, is the word on the board, the page and the log (the designer, December 3).
29. **Calm at speed** (round 14, *Fit the cycle*; GAME_RULES *Calm at speed*): the effects' budget and the program's
    quieter moves, and the board fitted at Fast. The program's LOCKED CRYPTJACK, 30 s hands off, sampled 20 times a
    second, main → branch: 7 or more things moving at once, Normal 10–11% → 9%, Fast 18–19% → 16%, a crew of three with
    Fork Bomb at Fast 37–38% → 30% (effects in flight at most 3 → 2); per-frame change p95 (1280×800, 25 fps): the
    screen at Fast 1.0% → 0.8%, the picture at Fast 3.7–4.8% → 2.7–2.9%, with the crew 4.2–4.4% → 3.5–3.6%.
30. **Away** (round 13): *Card* (*While you were away*, leading the auto jack-out's card; from the visit's tally since
    your last order) and *Door* (a walk's held stop, `rooms.stop`, a card at the door). The *Sweep* (the program walking
    the rooms) was built and cut (the designer, December 3): you navigate the rooms yourself.
31. **A number you set costs 1 more RAM** (*under {n}%*, *{n}+ armor*) than the fixed reading (*under half*), unless
    it's a chip's own number (*2+ fragments*).
32. **A line fires as written** (the designer, December 3: "It should not protect you. That's why test mode exists"):
    Break ◆ first is cut. *My moves* strips ◆ on its own; the signature preset has its own breaker line.
33. **The program you can see** (round 25): the PRG lamp *Calls you* (dim on, lit playing, a flick a cycle, amber while
    a part is yours), its press the *Line tag* (its key down softer than yours, a dashed edge, the line on the corner),
    Test the *Dashed* (sim panes, dashed frames, a SIM plate). *Typed* (the order typing into the prompt) and the grey
    *Wire* virus were not picked. The Test fight's keys had dropped their icons: its Stop key made twelve, and the
    sized-down tray now drops an icon at 71 px (its icon sits under the keycap), not 79.
34. **Writing it like code** (round 25): redaction *Decodes* (unopened phrases as still static, a phrase just opened
    decoding once; the save's `opened`, `ref@tier` keys a fight's research adds), the dry run *Lines light* (build 1's
    sample fight replayed down the lines, 330 ms a cycle), the *Compile* (a teal read on the line, its cells click) and
    the *Status line* (`<virus>.rt`, a routine's `rev`, RAM, saved; the result's rev). *Blocks*, the *Dot*, the *Tape*
    and *Deploy* were not picked.
35. **Routines you find** (round 25, *Under yours*): a runner's routine is a file in a vault, placed and kept the way a
    journal is (docs/journals.md): the first vault taken on its floor holds the first unfound one (`routine-finds.mjs`,
    `s.foundRt`, the card while `s.foundCard`). One ships: moth's *cryptjack.rt* for the Ransomware, on The Sink. Its
    card, then her file under yours (‹ takes a line, Test it plays hers, × folds it away). *Card* (Copy all) and
    *Read-only file* were not picked. More wait for the dead runner cache room (docs/activities.md *Dead runner*):
    a few a floor, found there (the designer, December 4). Open: whether they join the Ledger beside the journals.

## Looked away, before and after (December 2026)

Every subclass at Lv 15 (floor 3) and 30 (floor 5), every family open, 4 seeds a case, crits and misses on; no input
after the first press (an elite's wait pressed once). *Hand* is *any tell → Rotation → that*, each lever's preset,
SIGINT the dearer and Guard when low, fitted to RAM. Cells: won · died · still running at 120 cycles · Integrity lost.

| Fights | Setup | Before | After |
|---|---|---|---|
| Lv 15 | Rotation | 93% · ☠7% · 0% · −50% | 93% · ☠7% · 0% · −46% |
| Lv 15 | Best preset | 59% · ☠17% · 24% · −54% | 96% · ☠4% · 0% · −45% |
| Lv 15 | Hand | 76% · ☠7% · 18% · −43% | 93% · ☠7% · 0% · −46% |
| Lv 15 elite | Rotation | 76% · ☠24% · 0% · −64% | 79% · ☠21% · 0% · −60% |
| Lv 15 elite | Best preset | 42% · ☠38% · 20% · −66% | 84% · ☠16% · 0% · −56% |
| Lv 15 elite | Hand | 69% · ☠27% · 4% · −64% | 77% · ☠23% · 0% · −62% |
| Lv 30 | Rotation | 93% · ☠6% · 0% · −42% | 95% · ☠4% · 0% · −36% |
| Lv 30 | Best preset | 50% · ☠31% · 19% · −54% | 96% · ☠4% · 0% · −35% |
| Lv 30 | Hand | 85% · ☠6% · 9% · −38% | 94% · ☠5% · 0% · −37% |
| Lv 30 elite | Rotation | 82% · ☠17% · 0% · −53% | 85% · ☠15% · 0% · −47% |
| Lv 30 elite | Best preset | 45% · ☠27% · 29% · −48% | 88% · ☠13% · 0% · −42% |
| Lv 30 elite | Hand | 75% · ☠18% · 7% · −49% | 87% · ☠13% · 0% · −43% |

After includes the rotation firing long cooldowns when ready. An elite's wait is pressed once, then looked away.

A run (a server on the level's floor, rails at their defaults, a clicker walking to the nearest fight, up to 10; 24
runs each): before, 89 of 96 ended in NO CARRIER; after, 1 did: 77 jacked out with the pack and 18 stopped at an elite
waiting for you.
