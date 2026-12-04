# Tooltip audit (2026-12-03)

Every tooltip the game draws (`title` / `data-tt`, shown by app.js `ttShow`), checked against docs/style-guide.md §2–3.

**How it was gathered.** A browser pass over 14 playtest pages (all four classes at levels 12–40, the rooms map, fights
in three families, three bosses, story, every top-bar page and its sub-tabs), plus the tooltip text in the data tables
(`help`, `tip`, `does`, `answer`) and the literal text at every `title=` / `data-tt` site in `dist/`. Repeats of one
tooltip on several screens count once. **1,054 unique tooltips.** Median 15 words, 90th percentile 32.

**Thresholds.** The tooltip box is 300px of 13px text, about 44 characters a line.

- **Long:** over 40 words (about 6+ lines). **Very long:** over 70.
- **Sentence over 25 words** (style guide §2.4).
- **Answer line (▸) over 10 words** (§2.7).
- **Semicolons** and **colon chains** (§2.4, §3).
- **Lower case after the name** ("Name: when broken…"): the style guide wants a whole sentence.

## Summary

| Check | Count |
|---|---:|
| Long (>40 words) | 42 (1 very long) |
| Sentence over 25 words | 12 |
| Answer line over 10 words | 19 |
| Semicolon or colon chain | 15 |
| Lower case after the name | 101 |
| Cryptic labels (hand-checked) | 12 |
| Errors and mismatches (hand-checked) | 5 |
| **Grammar errors** | **82** (35 errors, 47 lower-case starts) |

## Grammar

Each tooltip was proofread for grammar only. That means agreement, missing or wrong words, typos, punctuation, capitalization and fragments, but not length or style. **82 findings.** They are flags only, and nothing has been changed. The IDs are internal to this audit.

### Grammar errors (35)

| Phrase | Problem | Suggested | Shown on |
|---|---|---|---|
| 8 cycle cooldown. | compound modifier needs hyphen | 8-cycle cooldown. | Loadout › Routines |
| their cooldowns tick 1 cycle | missing word; meaning unclear | their cooldowns tick down 1 extra cycle | Loadout › Skills card |
| when broken while the others stand, they go loud | dangling modifier: "when broken" attaches to "they" (the others), not the Tripwire | When it is broken while the others stand, they go loud | Fight › part rule tag |
| your commands' in Contact | stray possessive apostrophe with no noun; garbled list | your commands in Contact | dist/genes.mjs |
| Pointing at itself, half of a hit bounces back at you. | dangling modifier: "Pointing at itself" attaches to "half of a hit" | When it points at itself, half of a hit bounces back at you. | dist/genes.mjs |
| pays 585 XP, an item of level 3, 35 credits. | missing "and" before last list item | pays 585 XP, an item of level 3 and 35 credits. | Server map |
| heals you for 4 Integrity, or 4 Integrity at home. | redundant/duplicated phrasing (both values identical) | heals you for 4 Integrity. | Loadout › Skills card |
| Rm -rf: | command name wrongly capitalized (elsewhere "rm -rf") | rm -rf: | Loadout › Routines |
| drawn at 25 frames a second (Full), 8 (Slow) or Still. | faulty parallelism: "drawn at ... or Still" | drawn at 25 frames a second (Full) or 8 (Slow), or held still (Still). | Settings |
| Each 3 of this virus's parts you master add 1 | subject-verb agreement ("Each ... add") | Every 3 of this virus's parts you master adds 1 | div.rt-top > div.rt-ram > span.rt-srcs > span.rt-src |
| Rotation plays with them out of its sight. | missing article (elsewhere "the rotation") | The rotation plays with them out of its sight. | Loadout › Routines |
| Root at a faction you stand highest with. | indefinite article with superlative | Root at the faction you stand highest with. | Rig › Terminal |
| Rotation plays with them out of its sight. | missing article (elsewhere "the rotation") | The rotation plays with them out of its sight. | dist/routines.mjs |
| Nohup: | command name wrongly capitalized (elsewhere "nohup") | nohup: | Loadout › Routines |
| no routine, the rotation plays. | lower case after "Name:"; fragment joined by comma | No routine; the rotation plays. | section.cls-col > div.cls-tree > div.cls-row > button.cls-tn |
| no routine, the rotation plays. | lower case after "Name:"; fragment joined by comma | No routine; the rotation plays. | li.rt-vg > ul > li > button.rt-v |
| no routine, the rotation plays. | lower case after "Name:"; fragment joined by comma | No routine; the rotation plays. | li.rt-vg > ul > li > button.rt-v |
| falls under a half | stray article | falls below half | div > section.card > div.set-checks > label.set-check |
| Switch at any hub you've found. | no object after "Switch" | Switch it at any hub you've found. | dist/view.mjs:2067 |
| Switch at any hub you've found. | no object after "Switch" | Switch it at any hub you've found. | dist/view.mjs:2067 |
| Asleep, off the timeline, until you carry any debuff. | fragment presented as a sentence | It sleeps, off the timeline, until you carry any debuff. | dist/genes.mjs |
| costs 10% of your max or more | missing noun after "max" | costs 10% of your max Integrity or more | dist/routines.mjs |
| 4 at level 1 to 10 at 50 | missing "from" | from 4 at level 1 to 10 at 50 | div.rt-top > div.rt-ram > span.rt-srcs > span.rt-src |
| hides its timers while it wears ◆. | lower case after "Name:"; missing subject | It hides its timers while it wears ◆. | Fight › part rule tag |
| gains 1 ◆ at the end of this cycle | lower case after "Name:"; missing subject | It gains 1 ◆ at the end of this cycle | dist/view.mjs:730 |
| how DEADBOLT's ticks work. | lower case after "Name:"; fragment | How DEADBOLT's ticks work. | Server map |
| 1700px wide and more | wrong conjunction | 1700px wide or wider | #page-view > section.card > nav.cs-rail > button |
| each enemy damage attack | wrong word form | each damaging enemy attack | Stat sheet |
| Your handle at the title you show. | wrong preposition | Your handle with the title you show. | Rig › Terminal |
| The parts numbers | missing possessive apostrophe | The parts' numbers | dist/bench.mjs |
| join your run fights and follow you on runs | redundant phrasing (run … runs) | join your fights and follow you on runs | dist/view.mjs:2113 |
| components, code and Exploits | inconsistent capitalization within list | Components, Code and Exploits | dist/view.mjs:1553 |
| clear the rack within these. | sentence starts lower case after "Name: "; "these" has no clear referent | Clear the rack within this many taps. | dist/puzzle-view.mjs:287 |
| next attack is 50% stronger | lower-case start, missing article and end period | Your next attack is 50% stronger. | dist/view.mjs:216 |
| rolls once more | lower-case start and missing end period after "Name: " | Rolls once more. | dist/floorplan-view.mjs:223 |

### Lower case after the name (47)

The sentence after "Name: " starts lower case. The style guide wants a whole sentence.

- Jack out: you leave the fight in 2 cycles. — Fight › key tray
- Tripwire: when broken while the others stand, they go loud — Fight › part rule tag
- Trace: how loud this break-in has been. — Run page
- Free to try: until a class reaches level 5, — Loadout › class tabs
- Ratchet: from cycle 5, deals damage to you every cycle — Fight › part rule tag
- Integrity: your health, carried from fight to fight — Server map
- Cues: while your program plays, — div.page-grid > div > section.card > div.set-cues
- Tick at 50%: take the Cipher Block across it — Fight › part rule tag
- Tick at 25%: take the Cipher Block across it — Fight › part rule tag
- Hot: when your command hits it, — Fight › part rule tag
- Sync Window: fire your command while the bar is here — div.brow > div.bcell > div.cyclebar > #sync-win
- Keys: each opens its vault, this visit only. — dist/floorplan-view.mjs:694
- an elite, built for a party. — dist/view.mjs:1897
- a cue glints the screen's edge — section.card > div.set-cues > span.keys > button.set-key
- before a big hit would be absorbed by armor — Settings
- fragments deal 100% more damage — Fight › part rule tag
- while it stands, every part hides its timers — dist/view.mjs:747
- each floor's and hub's own sound — div.page-grid > div > section.card > div.vol-row
- rain, thunder, the street — div.page-grid > div > section.card > div.vol-row
- the hunter and any file you escort take a step. — Server map
- Blink: the cursor blinks while it waits. — Rig › Terminal
- ◆: each hit that lands breaks one — dist/codex-view.mjs:82
- Strikes: a wrong letter costs one. — dist/puzzle-view.mjs:299
- Crashed: their server is on the map — dist/view.mjs:3102
- None: the handler waits. — Loadout › Routines
- Radio: stray transmissions — div.page-grid > div > section.card > div.vol-row
- Effects: hits, keys, alerts — div.page-grid > div > section.card > div.vol-row
- None: the handler waits. — dist/routines.mjs
- ICE: its rule shows as a tag in the fight — dist/codex-view.mjs:121
- New: opened by your rep tier — dist/view.mjs:3753
- Buzz: a cue vibrates the phone. — section.card > div.set-cues > span.keys > button.set-key
- Turns: join the source to the sink — dist/puzzle-view.mjs:293
- Reset: takes back every pick. — div.lo-main > div.cls > header.cls-top > button.btn
- Developer panel: each button types — dist/app.js:5386
- Seed: the same seed is the same fight — dist/bench.mjs:251
- Uninstall: half its components and code come back. — dist/floorplan-view.mjs:970
- Wait (space): stay put; — dist/puzzle-view.mjs:285
- Merge: reach their servers — dist/view.mjs:2148
- Music: the soundtrack — div.page-grid > div > section.card > div.vol-row
- free to cross again. — dist/prompt-view.mjs:97
- keeps this bar under a name. — dist/skills-view.mjs:220
- a cue plays its voice. — section.card > div.set-cues > span.keys > button.set-key
- shows every line. — #workspace > #combat-view > section.log > #log-more
- just out of sight. — Server map
- everything the game plays. — div.page-grid > div > section.card > div.vol-row
- just out of sight. — Server map
- inject it now. — dist/floorplan-view.mjs:983

## 1. Errors and mismatches (fix first)

1. **Operator's routine presets name the wrong skill.** "No ◆ first: Spike the lowest part with no armor… ▸ Its handler:
   Every cycle → Ping → no ◆." The description uses `ABILITIES[hit].name` (Spike) while the handler shows the class's
   name for it (Ping). Same for *Guard when low* and *Focus the lowest*. `dist/routines.mjs` 401–405.
2. **Skim repeats itself:** "…heals you for 4 Integrity, or 4 Integrity at home." `dist/classes/infiltrator.data.mjs` 26.
3. **One skill, two descriptions.** 42 of 155 skills read differently on the Skills card (`SKILL_TEXT`) and on the key
   tray and Routines (`help`), and some differ in rules, not only voice: Backstab's card adds "The hit counts as your
   answer to the tell"; Logic Bomb's adds "If the target breaks first, the bomb goes off on the next part"; Shaped
   Charge's tray text drops "so use it while that attack is still far off". A player can't tell which is right.
4. **Every Routines skill chip ends on the same two-sentence answer** ("▸ The rotation fires it when it's ready. A
   handler that names it picks the moment.", 14 words). It repeats the chip's own state and breaks the 10-word rule.
   Cut it, or show it once on the Routines card.
5. **Level meter:** "Each class levels on its own; each level to 6 adds 6% power." "Each level to 6" is unclear
   (up to level 6? 6 levels?). Top bar, app.js.

## 2. Cryptic labels (style guide: "whole sentences, never cryptic labels")

| Tooltip | Where | Problem |
|---|---|---|
| `you: ⟳ overload hotspot` | Fight › aim pips (view.mjs) | Code-speak; say "You will Overload the Hotspot next." |
| `0 new` | Loadout tab count | Says nothing when it's 0; hide it or name what's new. |
| `1 RAM` | Routines preset cost (routines-view.mjs) | What RAM is and what it limits. |
| `PWR: power`, `NET: the network`, `GATE: fighting Resident` | Casing lamps (index.html, screenfx.mjs) | Restates the label. Say what the lamp being lit means. |
| `Speed: relaxed` | Casing knob | What it speeds and how to change it. |
| `Traffic` | Status line spark (shell.mjs) | One word; what the spark shows. |
| `your level` | Bar header (lower-case fragment) | "Your level." or drop it. |
| `Its viruses' names`, `What it hits` | Codex family tags | Fragments; read as headings. |
| `In use` | Loadout class tab | Fine as a badge, but the tab's own tooltip should carry it. |
| `Unknown room` | Server map `?` room | Say how it gets revealed. |
| `Screen effects` answer: "Off: numbers and bars. Subtle, Medium: who did what. Bold: bursts…" | Settings | Colon chain of labels; one sentence per level. |
| `That part: The part the WHEN chip names (a tell: its part; fragments: the lowest).` | Routines | Parenthesised colon-and-semicolon chain. |

## 3. Long tooltips (over 40 words)

"Lines" is the estimated height in the 300px box. Mastery readouts are left out of the count.

| Words | Lines | Tooltip | Shown on | Also |
|---:|---:|---|---|---|
| 79 | ~10 | Hijack: Pulls one of your helpers off the target to take over what it is winding up. A stolen charge lands on another part at its full charged size, ignoring armor, and a part on its own hits itself. A stolen cast compiles for you instead, and your hits deal 35% more damage for 4 cycles. With no tell on the target, its next hit lands on its own side at half damage. The target stays Jammed until then. | Loadout › Skills card |  |
| 68 | ~9 | Cache Poison: Poisons the target's cache, dealing 24 damage and 11 damage every cycle for 5 cycles. While poisoned, its attacks deal 20% less damage. An armor patch it is due deals 20 damage to it instead of restoring a ◆. A heal it casts on its own side deals that much damage instead. A seal it starts reads back poison, failing and damaging it for twice the patch. | Loadout › Skills card |  |
| 65 | ~9 | SIGINT: Interrupts a cast that is compiling on a virus part or a crew boss, or cuts a virus part's charge on the cycle it lands. With both in their windows, it stops the cast. Some casts can't be interrupted, and a crew boss you interrupt casts its next one sooner. 8 cycle cooldown. ⏎ ▸ The rotation never fires it. A handler that names it can. | Loadout › Routines; Fight › key tray |  |
| 65 | ~8 | Wormable: Releases a burn that finds its own way through the virus. Every cycle the original ticks, it copies itself onto a part with no Wormable on it yet, with the time it has left. It carries your Inject on the target along with it. An Inject it carries onto a part that already has one refreshes it. The copies burn but do not spread. | Loadout › Skills card |  |
| 60 | ~7 | Logic Bomb: Plants a logic bomb in the target. 2 cycles later it detonates, dealing 67 damage to the target and 27 damage to every other part. A part the blast breaks stays down. A twin cannot reboot it, and a Tripwire caught in it stays quiet. If the target breaks first, the bomb goes off on the next part. | Loadout › Skills card; Fight › key tray; Loadout › Routines |  |
| 57 | ~7 | IRQ Storm: Floods the virus with interrupts. Every burn you have running ticks once immediately, on every part at once, and none of them runs out any sooner. Each part the storm reaches counts it as a hit from you. It calls off a charge winding up on a burning part, or counts toward interrupting a cast. | Loadout › Skills card |  |
| 52 | ~7 | Polymorph: Releases a burn that rewrites itself every cycle, so armor never learns to stop it. Its ticks ignore ◆. Detonate and Keepalive reach it only on a part with an ordinary burn as well, and Propagate and Backdoor do not count it. Tag, Thrash, IRQ Storm and Bloom all work on it. | Loadout › Skills card |  |
| 52 | ~7 | Jack out: you leave the fight in 2 cycles. Until then the virus keeps attacking and only shields, heals, delays and buffs fire. The server makes you wait as if you had lost. ⏎ ▸ You keep your pack and the Warm cache: its held XP and its Scavenge on the credits you bank. | Fight › key tray; Server map | answer line 18 words |
| 51 | ~7 | Chain Reaction: Wires the target to blow, dealing 54 damage, or breaking 2 ◆ if it is armored. If the target breaks within 3 cycles, it explodes for 40 damage to every other part. A part the explosion breaks explodes as well, so a swarm of fragments goes up in one chain. | Loadout › Skills card |  |
| 51 | ~6 | Bit Rot: Rots the target, dealing 33 damage, or breaking 2 ◆ if it is armored. For 4 cycles, it takes 20% more damage from you, loses 1 ◆ at the end of each of your turns and cannot patch its armor. A seal it lands while rotting fails and leaves it open. | Loadout › Skills card |  |
| 51 | ~7 | Heartbeat: Keeps the session alive. Heals you or a crewmate for 12 every cycle for 4 cycles, starting this cycle. While it lasts, charged attacks against them deal 25% less damage, so put it up when a charge is winding up. A second Heartbeat on the same player replaces the first. | Loadout › Skills card |  |
| 51 | ~7 | Unmask: Pulls the mask off the target, dealing 35 damage and ignoring armor. For 4 cycles, your hits against it have a 25% higher chance to critically strike, and its timer shows through a veil. A Decoy or Mimic you unmask has nothing of you to copy on its next beat. | Loadout › Skills card; Fight › key tray; Loadout › Routines |  |
| 50 | ~7 | Turbo Boost: Runs past the safe clock, granting 2 Momentum for 3 cycles. Costs 8 Integrity. Below half Integrity, costs nothing and grants 3. It runs your crew hot too: for those 3 cycles every crewmate deals 30% more damage and takes 20% more, and their cooldowns tick 1 cycle. | Loadout › Skills card | 26-word sentence |
| 47 | ~6 | Tripwire: when broken while the others stand, they go loud, both ways: they deal 25% more damage and attack a cycle sooner, and they take 40% more damage and drop their ◆. ⏎ ▸ Break it last, or first when you can finish the rest before their attacks add up. | Fight › part rule tag; #hud > div.hud-bar > p.gene-line > span.gchip; Codex › Collection log; #combat-view > #board > button.brow > div.bcell | 30-word sentence, answer line 15 words |
| 47 | ~6 | Trace: how loud this break-in has been. Moves, pulls, wrong passwords and fights raise it, and Spoof lowers it. At 100 a hunter comes and you can't jack out until it's down. Under 40% with the vault open, it is a clean job worth 25% more credits. | Run page |  |
| 46 | ~7 | Eye for an Eye: Each attack that hits you deals 40% of its damage back to the part that made it. ⏎ At rank 2 (level 50): Each attack that hits you deals 80% of its damage back to the part that made it. ⏎ Or Iron Curtain. | section.cls-col > div.cls-tree > div.cls-row > button.cls-tn |  |
| 46 | ~6 | Log Wipe: Clears every trace of you from the virus's logs. It forgets you have hit anything, so your next hit on each part is a critical strike again, and the next attack against you deals half damage. The Mimic's next beat has nothing to copy. | Loadout › Skills card | 27-word sentence |
| 45 | ~6 | Shaped Charge: Blows the casing off the target, breaking all its ◆ at once. The target lashes out, and its next attack comes 1 cycle sooner, so use it while that attack is still far off. Against a target with no armor, deals 40 damage instead. | Loadout › Skills card; Fight › key tray; Loadout › Routines |  |
| 45 | ~6 | Rollback: Restores the last good state. Undoes the last attack that hurt you or a crewmate, healing all the damage it dealt or deleting the fragment it spawned, and removes Corrupted. When alone, also rolls back a cast the virus just compiled, ending its buff. | Loadout › Skills card |  |
| 45 | ~6 | Revoke: Revokes the target's certificate, dealing 29 damage. For 4 cycles, its attacks deal 25% less damage and nothing it signs goes through. An armor patch fails, a Self-Update it is compiling stops, and a heal it casts on its own side heals you instead. | Loadout › Skills card |  |
| 45 | ~6 | Zip bomb: When broken, lights a 2-cycle fuse. The blast deals 20% of your max health to you. It also takes 20% of each virus part's own max and a ◆ from each. A shield or ◆ absorbs your share. Ending the fight puts the fuse out. | `dist/genes.mjs` |  |
| 45 | ~6 | …  rotation. It plays your kit well and reads the timers, but nothing of the virus: no tell and no part's rule. It fires a long cooldown when it's ready, and never SIGINT or a once-a-fight skill.` : 'Never reached: a handler above it fires every cycle.')} | dist/routines-view.mjs:141 | colon chain |
| 44 | ~6 | DMZ: Opens a demilitarized zone around the crew. For 2 cycles, attacks deal 30% less damage to you and everyone fighting beside you. Fragment bites and hits below 10% of your max deal no damage, and a Replicate that lands inside it spawns nothing. | Loadout › Skills card |  |
| 44 | ~6 | Backstab: Strikes while the target is looking the other way, dealing 43 damage. Always critically strikes a part busy with a tell, whether it is winding up a charge, compiling a cast, sealing or recording. The hit counts as your answer to the tell. | Loadout › Skills card; Fight › key tray; Loadout › Routines |  |
| 44 | ~6 | Shadow Copy: Leaves a copy of your session where the virus expects you. The next attack aimed at you, or at the crewmate you name, hits the copy instead and deals no damage. While the virus is busy with the copy, Opening becomes usable. | Loadout › Skills card; Fight › key tray; Loadout › Routines |  |
| 44 | ~6 | Fuzz: Throws malformed input at the target until something breaks, dealing 16 damage and burning it for 283 every cycle for 3 cycles. The garbage counts as two hits against a tell, so one Fuzz interrupts a cast or calls off an elite's charge. | Loadout › Skills card |  |
| 44 | ~8 | Lien ⏎ Boss rule ⏎ Each of your commands that a ◆ absorbs puts a Lien on the Ledger. Each Lien adds 4 damage to its Collection. A Collection that lands or is cut clears them. ⏎ ▸ Take ◆ off with strips, burns or helpers, and cut the Collection. | Fight › part rule tag |  |
| 44 | ~5 | Payload: Its fuse burns down with hits on it, your commands' in Contact and every hit in Timed, which winds back up a cycle. Its ticks burn 2 more. At 0 it detonates for 35% of your max Integrity, and its loot is gone. | `dist/genes.mjs` |  |
| 44 | ~7 | …  cycles. Until then the virus keeps attacking and only shields, heals, delays and buffs fire. The server makes you wait as if you had lost. ⏎ ▸ You keep your pack and the Warm cache: its held XP and its Scavenge on the credits you bank.`)} | dist/view.mjs:1345 | answer line 18 words |
| 43 | ~6 | Confirm: Makes this routine yours as it stands. Until you do (or pick a preset, or change a handler), the rotation plays the Ransomware and nothing is left to you. ⏎ ▸ Research one of its parts to the rule tier (15) in fights first. | Loadout › Routines | answer line 12 words |
| 43 | ~6 | Blowback: Sends it all back. Deals damage to the target equal to every attack that has hit you since your last Blowback, counting what your shields and cuts absorbed, up to 94. Makes Retaliate usable next cycle. Breaks 2 ◆ on an armored target. | Loadout › Skills card; Fight › key tray; Loadout › Routines | 27-word sentence |
| 43 | ~6 | Backlash, in 2 cycles. A beat: hit this part with a command then and it lashes back for 50, with its Replicate. A hit that breaks it doesn't. ⏎ ▸ Hit a part with no attack, break one, or fire a shield or buff then. | Fight › board chip | answer line 14 words |
| 42 | ~5 | rm -rf: Deletes recursively, and by force. For 2 cycles, each of your hits also deals half its damage to every other part. Line it up with Shatter and Flood on a part with no armor, and the whole virus comes down. | Loadout › Skills card; Fight › key tray |  |
| 42 | ~6 | When no handler fits: your Demolitionist rotation. It plays your kit well and reads the timers, but nothing of the virus: no tell and no part's rule. It fires a long cooldown when it's ready, and never SIGINT or a once-a-fight skill. | Loadout › Routines |  |
| 42 | ~7 | Speed: How long a fight's cycle lasts. ⏎ A fight's rules count cycles, so it plays the same at any speed. The world's clocks (invasions, sites, the market, the retainer) run in real time. ⏎ ▸ Faster fights fit more of them into each clock. | Settings; Top bar; Casing knobs/lamps; dist/index.html:164 |  |
| 42 | ~6 | Bulkhead: For 2 cycles, attacks against you deal half damage, and charged attacks deal a quarter. In a crew, draws all attacks to you for the duration. ⏎ ▸ The rotation fires it when it's ready. A handler that names it picks the moment. | Loadout › Routines; Loadout › Skills card; Fight › key tray | answer line 14 words |
| 42 | ~6 | Crontab: Schedules a job that never stops. Starts a helper that deals 27 damage to the target every other cycle until the fight ends, moving to the next part when its part breaks. It takes no helper slot. Usable once per fight. | Loadout › Skills card | 26-word sentence |
| 41 | ~5 | Thrash: Forces the target to page its own memory in and out until it chokes. For 3 cycles, every burn on it ticks twice per cycle, yours and your crew's alike, and the extra tick does not use up the burn. | Loadout › Skills card | 26-word sentence |
| 41 | ~6 | Outbreak: Lets it loose. Applies Inject to every part at once, refreshing an Inject already there, and for 4 cycles nothing the virus does can remove your burns. A Leech cannot feed them away, and a Patchwork cannot patch them out. | Loadout › Skills card |  |
| 41 | ~5 | Replay: Records the target's attack and plays it back at it, dealing its own attack's damage, at least 33 and at most 54, ignoring armor. If the target is winding up a charge, records the charged hit instead, up to 80. | Loadout › Skills card |  |
| 41 | ~6 | Circuit Breaker: For 3 cycles, no single attack can deal more than 10% of your max Integrity. The damage prevented is added to your next Blowback. ⏎ ▸ The rotation fires it when it's ready. A handler that names it picks the moment. | Loadout › Routines; Loadout › Skills card; Fight › key tray | answer line 14 words |
| 41 | ~5 | Decoy mirror: Every 4 cycles, bends your command at one part onto the part it points at, and the pointer moves each beat. Pointing at itself, half of a hit bounces back at you. Hides where it points while it wears ◆. | `dist/genes.mjs` |  |

## 4. Other grammar flags (40 words or fewer)

| Issue | Tooltip | Shown on |
|---|---|---|
| 26-word sentence | Rotate Keys: Rotates every key you hold, removing encryption, Scrambled and Corrupted from you. The next 2 hits against you deal 30% less damage while the virus works out who you are now, and each of them makes Opening usable. | Loadout › Skills card |
| 28-word sentence | Echo Cancel: Feeds the target its own signal, phase-flipped, dealing 32 damage. An Echo stops repeating the hits it lands on you, and a Mimic or Decoy you cancel plays its next beat back into itself instead of at you. | Loadout › Skills card |
| answer line 14 words | Quarantine: Delays the target's next attack by 3 cycles, and the target takes 25% more damage until it attacks. Interrupts a cast it is compiling. ⏎ ▸ The rotation fires it when it's ready. A handler that names it picks the moment. | Loadout › Routines; Loadout › Skills card; Fight › key tray |
| answer line 20 words | Research 0/60. Break it +1, cut its move with a tick +1, answer a tell it rides +2. ⏎ ▸ At 3, its numbers; at 15, its rule, its answer and its tells; at 60, its drop chance and its mastery. | Codex |
| colon chain | VANTA-SINK-36: a TOLLGATE Mailhub, level 1, medium. ⏎ Spam floods: Fights on its mail queue bring a Spam Flood. ⏎ ≈ Stable: Has one more rest room. Sends invasions half as often. ⏎ Hoard: Caches pay 50% more, but the guards are Armored. | Server map |
| answer line 12 words | Benchmark: Plays this routine against 50 builds of the Ransomware at your level, on a copy of your save, as it would with you away. ⏎ ▸ A part left to you waits 2 cycles, then the rotation plays it. | Loadout › Routines |
| 28-word sentence | Free to try: until a class reaches level 5, Use on a class you haven't played brings your level and XP, and the class you leave goes back to level 1. ⏎ ▸ Use brings level 1. | Loadout › class tabs |
| 27-word sentence | Skim: Skims a little off the top. Burns the target for 319 damage every cycle for 4 cycles, and each tick that deals damage heals you for 4 Integrity, or 4 Integrity at home. | Loadout › Skills card |
| semicolon | Heals this much every 5 cycles in a fight. On your rig, it also heals this much every 5 moves on a run; on your server, this much every 5 minutes between fights. | Stat sheet |
| answer line 14 words | Rm -rf: For 2 cycles, each of your hits also deals half its damage to every other part. ⏎ ▸ The rotation fires it when it's ready. A handler that names it picks the moment. | Loadout › Routines |
| answer line 17 words | UI scale: The screen drawn larger or smaller. Auto sizes it to your screen. ⏎ ▸ Past the dashes the screen takes a narrower layout to grow, as it would in a smaller window. | Settings |
| answer line 13 words | Virus picture: The virus in a fight, drawn at 25 frames a second (Full), 8 (Slow) or Still. ⏎ ▸ On a phone it is a small icon, and Slow looks the same there. | Settings |
| 26-word sentence | Logic Trap: Booby-traps your own session. The next hit against you deals half damage, and the part that landed it catches a copy of every burn you have running on your target. | Loadout › Skills card |
| answer line 14 words | Flood: Deals 38 damage to the target. Deals double damage to a target with no armor. ⏎ ▸ The rotation fires it when it's ready. A handler that names it picks the moment. | Loadout › Routines; Loadout › Skills card; Fight › key tray |
| answer line 14 words | Null Route: The next attack against you misses, and your next skill is a critical strike. ⏎ ▸ The rotation fires it when it's ready. A handler that names it picks the moment. | Loadout › Routines; Loadout › Skills card; Fight › key tray |
| semicolon | Surge room: Walk in and waves keep coming, one fight after another. Each kill fills the bar and pays components. At 100% a guardian spawns; beat it and the surge ends. | `dist/runcards.mjs` |
| answer line 22 words | ???: A Hall of Fame Exploit, level 8. ⏎ ▸ 1 in 80,000 a kill on floor 1, 1 in 8,000 an elite, 1 in 1,600 a boss; a tenth as often deeper. | Codex › Collection log; div.hs-page > section.card > div.hs-tiles > span.hs-tile; section.card > div.hs-scroll > div.hs-house > div.hs-next |
| semicolon | Walk in and waves keep coming, one fight after another. Each kill fills the bar and pays components. At 100% a guardian spawns; beat it and the surge ends. | dist/runcards.mjs:29 |
| semicolon | Program: On. When the timer runs out, your program moves. It plays on while you're on another page or tab; a fight that's yours (a boss) pauses. | Settings |
| answer line 14 words | Harden: Grants you 1 ◆. The next attack against you deals no damage. ⏎ ▸ The rotation fires it when it's ready. A handler that names it picks the moment. | Loadout › Routines; Loadout › Skills card; Fight › key tray |
| 26-word sentence | nohup: Starts a process that ignores the hangup, dealing 27 damage and leaving a helper that deals 11 damage to the target every cycle for 2 cycles. | Loadout › Skills card; Fight › key tray |
| answer line 12 words | Reset game: Wipes your save and starts a new game. Your settings stay. ⏎ ▸ Press it twice within 10 seconds. Export your save first to keep it. | Settings |
| answer line 13 words | Screen effects: Light round the game and motion in a fight. ⏎ ▸ Off: numbers and bars. Subtle, Medium: who did what. Bold: bursts, sparks and flashes. | Settings |
| semicolon | Level: Breaker level 30 of 50 · 0/261760 XP to level 31. Each class levels on its own; each level to 6 adds 6% power. | Top bar |
| colon chain | Other parts: Any part but the ones the WHEN chip names: Rotation plays with them out of its sight. None left: the handler waits. | Loadout › Routines |
| semicolon | No ◆ first: Rate Limit the lowest part with no armor; the rotation does the rest. ⏎ ▸ Its handler: Every cycle → Rate Limit → no ◆. | Loadout › Routines |
| colon chain | Located: KESSLER-FARM-00 is on your map: a crew dungeon. Bring a crew: hire a runner from the map. ⏎ ▸ Show | Ping log |
| semicolon | 0 of 6 contract slots in use; story and floor jobs don’t take a slot. | Server map |
| semicolon, colon chain | That part: The part the WHEN chip names (a tell: its part; fragments: the lowest). | Loadout › Routines |
| semicolon | The part the WHEN chip names (a tell: its part; fragments: the lowest). | `dist/routines.mjs` |
| semicolon | Wait (space): stay put; the Tracker still steps. | dist/puzzle-view.mjs:285 |
| semicolon | Can't be taken over; never sends invasions | dist/view.mjs:3162 |

## 5. Lower case after the name

Each should open with a capital and read as a sentence ("Tripwire: When broken…" or rewrite as "Tripwire: Its partners deal…"). Biggest groups: fight part rule tags (view.mjs), the server card (floorplan-view.mjs), Settings rows, Daemons.

- Jack out: you leave the fight in 2 cycles. Until then the virus keeps attacking and only shields, heals, delay… — Fight › key tray; Server map
- Tripwire: when broken while the others stand, they go loud, both ways: they deal 25% more damage and attack a … — Fight › part rule tag; #hud > div.hud-bar > p.gene-line > span.gchip; Codex › Collection log; #combat-view > #board > button.brow > div.bcell
- Trace: how loud this break-in has been. Moves, pulls, wrong passwords and fights raise it, and Spoof lowers it… — Run page
- Backlash, in 2 cycles. A beat: hit this part with a command then and it lashes back for 50, with its Replicate… — Fight › board chip
- When no handler fits: your Demolitionist rotation. It plays your kit well and reads the timers, but nothing of… — Loadout › Routines
- VANTA-SINK-36: a TOLLGATE Mailhub, level 1, medium. ⏎ Spam floods: Fights on its mail queue bring a Spam Flood… — Server map
- Free to try: until a class reaches level 5, Use on a class you haven't played brings your level and XP, and th… — Loadout › class tabs
- Ratchet: from cycle 5, deals damage to you every cycle, 49 more every 5 cycles while the Cipher Block.exe stan… — Fight › part rule tag
- Integrity: your health, carried from fight to fight and rested back at home. ⏎ A room's first step each visit … — Server map; Run page
- Cues: while your program plays, a tell landing, Integrity under its line or a rare drop asks you to look back.… — div.page-grid > div > section.card > div.set-cues; div.rt-side > section.card > div.rt-rail > span.rt-label
- Tick at 50%: take the Cipher Block across it on a cycle its move is due and that move is cancelled. Each tick … — Fight › part rule tag
- Tick at 25%: take the Cipher Block across it on a cycle its move is due and that move is cancelled. Each tick … — Fight › part rule tag
- Hot: when your command hits it, the virus's next attack 2 or more cycles away becomes a charge. Burns and help… — Fight › part rule tag
- Sync Window: fire your command while the bar is here for +10% damage. Breaks 1 more ◆ on the part you hit. — div.brow > div.bcell > div.cyclebar > #sync-win
- Keys: each opens its vault, this visit only. Jack out and it goes back to the elite that held it. — dist/floorplan-view.mjs:694
- Ransomware: no routine, the rotation plays. RAM 0 of 5. Research its parts in fights to open their chips. — li.rt-vg > ul > li > button.rt-v
- Worm: no routine, the rotation plays. RAM 0 of 8. Research its parts in fights to open their chips. — li.rt-vg > ul > li > button.rt-v
- Ghostroot: no routine, the rotation plays. RAM 0 of 9. Research its parts in fights to open their chips. — li.rt-vg > ul > li > button.rt-v
- Crew room: an elite, built for a party. It is very hard to beat alone, and drops better loot. — dist/view.mjs:1897
- Flash: a cue glints the screen's edge, red for a tell or low Integrity, amber for a drop. — section.card > div.set-cues > span.keys > button.set-key
- Up on the roofs: water tanks close by, bulkheads and a sign's bulbs, the skyline across the way. — dist/districts.mjs:14
- Break ◆ first: before a big hit would be absorbed by armor, your program cracks the armor first. — Settings
- Rail yards: floodlight masts, signal gantries and catenary, and now and then a slow train's lit windows. — dist/districts.mjs:11
- C2 Node.exe: fragments deal 100% more damage while it stands. When it breaks, every fragment drops. — Fight › part rule tag; #combat-view > #board > button.brow > div.bcell
- Veiled: hides its timers while it wears ◆. ⏎ ▸ Strip its ◆, or Tag it to see its timer. — Fight › part rule tag
- Your key: every letter you've solved, in every note. The dim ones are from earlier notes. — dist/puzzle-view.mjs:300
- Set it aside. Nothing is lost: pick it up again here, or where you found it. — dist/threads-view.mjs:129
- Smoke: while it stands, every part hides its timers, even with no ◆. Tag still reveals one. — dist/view.mjs:747
- Places: each floor's and hub's own sound, and a virus family's hum under a fight. — div.page-grid > div > section.card > div.vol-row; div > section.card > div.vol-row > button.vol-mute
- Adapting: gains 1 ◆ at the end of this cycle if your commands hit it again — dist/view.mjs:730
- Only one 4-piece bonus at a time: the set that reached four first keeps it. — dist/view.mjs:1468
- Merge servers with other hackers: reach each other's servers, and a bigger network pays everyone — dist/view.mjs:2150
- Boss rule: how DEADBOLT's ticks work. It applies to your next fight with it. — Server map
- The harbour: cranes, container stacks, black water, fog, and a lighthouse sweeping far off. — dist/districts.mjs:13
- Ambience: rain, thunder, the street and the window's sounds, and the room tone. — div.page-grid > div > section.card > div.vol-row; div > section.card > div.vol-row > button.vol-mute
- Server towers: rack-faced blocks with tiny blinking status lights, cooling stacks venting steam. — dist/districts.mjs:12
- Listen for it: twice as often on a server running a Listening Post — dist/view.mjs:639; dist/view.mjs:1857
- The Antenna shows it: a rare spawn waits there until you kill it — dist/view.mjs:3203
- Wait: the hunter and any file you escort take a step. Free. — Server map
- Blink: the cursor blinks while it waits. Motion off keeps it steady. — Rig › Terminal
- …  ◆: each hit that lands breaks one before it does damage` : 'No armor'} — dist/codex-view.mjs:82
- Strikes: a wrong letter costs one. Three and the note is lost. — dist/puzzle-view.mjs:299; dist/puzzle-view.mjs:295
- Your own stack: a preset replaces it, and Undo brings it back — dist/routines-view.mjs:114
- A side offer: take this one or its rival. It never expires. — dist/view.mjs:2060
- Crashed: their server is on the map below them, open to clear. — dist/view.mjs:3102
- Radio: stray transmissions in the static, LANTERN's broadcasts and Tune's station. — div.page-grid > div > section.card > div.vol-row; div > section.card > div.vol-row > button.vol-mute
- Threads start in rooms: an amber ! once you've been in one. — #page-view > div.page-grid > section.card > h2
- Back once: if it gets away again, it's gone for good — dist/event-cards.mjs:173
- Effects: hits, keys, alerts and everything else the game plays. — div.page-grid > div > section.card > div.vol-row; div > section.card > div.vol-row > button.vol-mute
- Tips: wick's tips the first time you meet something new. — div > section.card > div.set-checks > label.set-check
- ICE: its rule shows as a tag in the fight — dist/codex-view.mjs:121
- The vault's password: it opens without a fight for it — dist/event-cards.mjs:138
- New: opened by your rep tier since your last visit. — dist/view.mjs:3753; dist/view.mjs:3702
- Buzz: a cue vibrates the phone. ⏎ ▸ Android phones only. — section.card > div.set-cues > span.keys > button.set-key
- Research 15: its rule, its answer and its tells — Codex
- Your commission's call: it pays and costs half again — dist/event-cards.mjs:163
- Turns: join the source to the sink within these. — dist/puzzle-view.mjs:293
- A room contract: it waits until you take it. — dist/view.mjs:2060
- Price a unit: where it's cheap → where it pays — dist/view.mjs:2672
- Reset: takes back every pick. Free at home. — div.lo-main > div.cls > header.cls-top > button.btn
- Research 60: its drop chance and its mastery — Codex
- Developer panel: each button types a developer command — dist/app.js:5386
- Seed: the same seed is the same fight — dist/bench.mjs:251
- Uninstall: half its components and code come back. — dist/floorplan-view.mjs:970
- Wait (space): stay put; the Tracker still steps. — dist/puzzle-view.mjs:285
- A job from LOWLIGHT, your crew: the storyline — dist/view.mjs:2063
- Merge: reach their servers, keep everything of yours — dist/view.mjs:2148
- Music: the soundtrack and the fight themes. — div.page-grid > div > section.card > div.vol-row; div > section.card > div.vol-row > button.vol-mute
- Walked this visit: free to cross again. — dist/prompt-view.mjs:97
- Save: keeps this bar under a name. — dist/skills-view.mjs:220
- GATE: intrusions at your gate (clear) — Casing knobs/lamps
- Sound: a cue plays its voice. — section.card > div.set-cues > span.keys > button.set-key; Casing knobs/lamps
- Your program's next move: inject pulse. — Fight › board chip
- Taps: clear the rack within these. — dist/puzzle-view.mjs:287
- Reactive: next attack is 50% stronger — dist/view.mjs:216
- Fight log: shows every line. — #workspace > #combat-view > section.log > #log-more
- Patroller: just out of sight. — Server map
- HOME: invasions on HOME (quiet) — Casing knobs/lamps
- INST: installs and transfers (idle) — Casing knobs/lamps
- Master: everything the game plays. — div.page-grid > div > section.card > div.vol-row; div > section.card > div.vol-row > button.vol-mute
- Tracker: just out of sight. — Server map
- DMN: daemons (0 slotted) — Casing knobs/lamps
- Cycle 1: your command — Daemons
- Cycle 2: your command — Daemons
- Cycle 3: your command — Daemons
- Cycle 4: your command — Daemons
- Cycle 5: your command — Daemons
- Cycle 6: your command — Daemons
- Cycle 7: your command — Daemons
- Cycle 8: your command — Daemons
- Cycle 9: your command — Daemons
- Cycle 10: your command — Daemons
- Cycle 11: your command — Daemons
- Cycle 12: your command — Daemons
- Research 3: its numbers — Codex
- Save (Ctrl+S): writes dist/content/ — dist/editor.html:16
- Loot: rolls once more — dist/floorplan-view.mjs:223
- Build: inject it now. — dist/floorplan-view.mjs:983
- NET: the network — Casing knobs/lamps
- Title: the Hammer — Rig › Achievements
- PWR: power — Casing knobs/lamps
