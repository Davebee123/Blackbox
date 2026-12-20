# Performance plan: phones first, settings for what costs looks

Measured 2026-11-15 on main with `tools/perf/phone-audit.mjs`: an emulated phone (412 × 839, touch, CPU slowed 4×).
The graphics are software there, so the main thread's numbers are the ones to trust.

## Where it stands

Phone, main thread busy (frames a second), the first audit (2026-11-15) against after batches 1–9 (2026-11-16):

| Screen | First audit | After batch 9 |
|---|---|---|
| Settings, Mail, Loadout, Server, Codex, Rig, House, More, a hub, the campaign (idle) | 22–29% (60) | 2–3% (1) |
| The same, scrolling | 26–29% (60) | 14–16% (60) |
| Power-on; the class pick | 27–49% (60) | 2% (1) |
| Map (idle; scrolling) | 55% (60) | 3% (1); 32% (60) |
| Run on a server; rooms map (idle) | 91–96% (51–53) | 6% (1–2) |
| Fight, waiting for the first order | 73% (59) | 22% (60); 13% (12) after batch 16 |
| Regular fight, playing | 75% (30) | 70% (37) |
| Boss fight, playing | 98% (12) | 92% (28) |

Desktop (1920 × 1080 at 2×, after batch 9): idle pages 37% (the window's city, a canvas), a boss fight 68% (15).
After the feel-pass fixes (2026-11-30) the Map idles at 37% (23) with the window copied on in pieces.
Build 6 (2026-12-02: the command line, Settings, the Rig, runners, the window's Lean back, puzzles, losing, letters, First
light), main against the branch, idle: phone rooms map 17% → 13%, Map 8% → 7%, Settings 6% → 4%; desktop rooms map
48–50% both, Map 37–38%, Settings 42% both (within run-to-run noise). Nothing new runs while idle; the Lean back paints
the window once and holds it still.
A cold load reached the first screen in about 2.7 s on a phone's CPU (no network), plain files or bundled (bundled, 0.7–1.2 s since Next 12);
bundled it is 109 requests and 6.3 MB (a 3.1 MB script, a 0.6 MB stylesheet) against 334 and 9 MB.

**Why, biggest first:**

1. **Fights: effects.** Motion off triples the boss fight's frame rate. A part breaking makes about 230 elements, each
   with its own timer and a colour fade the graphics card can't run (`hitfx.mjs` dissolve): one style pass of 97 ms on a
   desktop, a third of a second frozen. Landed (batch 4): one canvas a part, for the length of the effect.
2. **Fights: the screen is rebuilt whole** on every event (`app.js` render: board, HUD, tray). About 48 ms a rebuild on
   a desktop, three a second. Landed (batch 2): the board and tray keep the rows that didn't change.
3. **Fights: the virus picture.** On a phone it is a 32 px icon, drawn from the whole model 25 times a second: 23% of
   the main thread.
4. **Fights: the tether's glow** (a `box-shadow` animation) and the backdrop repaint every frame: another 23% in a
   waiting fight.
5. **Rooms map, runs, Map: SVG animations.** The flowing links (a dash-offset animation), the rooms' traffic and the
   Map's moving files (script every frame) cost style, layout and paint of the map every frame; the rings, the blink
   and the bits already ran on the graphics card. Landed (batch 3).
6. **Every screen: the game's tick** (`app.js` frame) ran 60 times a second with nothing to do. Landed (batch 1): it
   rests, and an idle phone screen's main thread went from 117–141 ms/s to 20–30 (the Map 313 → 28), 60 frames a second
   to 1 (the status line's clock).
7. **Six full-screen layers** on every screen (the CRT's sweep and roll, the backdrop's texture, static and edge):
   about 57 MB of textures on a phone. Landed (batch 9): a phone's Settings 66 → 27 MB, the Map 73 → 45 MB.

## Next (found 2026-11-16, after batch 9)

| # | What | Helps | Look |
|---|---|---|---|
| 12 | **The start.** The first build of the page (`app.js` go, about 1.4 s on a phone's CPU) ran before the first screen went up, under it. Now the AI note and login, or the power-up, go up first; the page builds once that has painted, after the tube's 0.9 s (it animates height). Bundled, cold, no network, the first screen, main → branch, ms: phone first launch 1997, 1974 → 1168, 1048; phone returning 2754, 1998 → 1057, 698; desk first launch 808, 562 → 407, 409; desk returning 553, 600 → 308, 292. The power-up's prompt comes about 1 s sooner; its outline holds about 0.2 s longer from its own start (the warm-up shares the build's time). Still open: about 0.9 s compiling the 3.1 MB script and its modules' top level before any of it; the Horizon drawn in HTML and CSS would show before that. | phones most | landed |
| 13 | **Scrolling.** The audit's phone scroll never scrolled: a synthesized touch scroll drags in headless Chromium (the Map's numbers were its pan, Settings' a slider's drag); `SCROLL_SRC=mouse` scrolls by wheel. What it found: an input's wake kept the tick asking for every frame mid-scroll (`app.js` wakeTick), and each of those frames steps the page's CSS animations on the main thread. Now a scroll asks the tick for nothing, and an input mid-scroll (150 ms) only extends its wake; the datasheet's placement is once a frame, the scroll listeners passive. Main → branch, main thread ms/s: phone Loadout 454, 477 → 338, 343 (the tick 59 → 11 a second); phone Settings 491, 375, 423, 399 → 427, 414, 443, 394; phone Map pan 828, 868 → 775, 733; desk Loadout 371, 576, 597, 548 → 345, 619, 575, 505; desk Settings 370, 599 → 364, 578. Left: the Map's pan (its viewBox each frame; the ring's pulse a layout) and the animations' style pass a scrolled frame. | both | landed |
| 14 | **The strike layer** (`virus-art.mjs` `art-out`) stays a full-screen canvas (3840 × 2160 on a desktop, about 33 MB) between strikes: emptied to 0 × 0 a second after its last use (freed every frame it was empty, it was sized again mid-strike: script up 35 ms/s). A playing fight (`?playtest=random&level=20`, keys and targets sent every 300 ms), main → branch, frames a second (canvas ms/s): phone 14.7, 13.7 → 17.6, 15.4 (65, 56 → 44, 51); desk 9.0, 9.3 → 10.6, 11.6, main thread 594, 636 → 668, 624 ms/s. Still open: the desktop's virus picture, 11 ms a draw in a boss fight. | desktops most | landed |
| 15 | **A queued effect** (`feel.mjs` play) costs 3.4–3.8 ms on a phone, six or seven a second in a fight: profile which. | both | landed |
| 17 | **What still forced a layout each fight frame**: a new chip's effect now starts the frame after its ResizeObserver's first measure (`chipfx.mjs` tick: phone 17.5 + 17.4 ms/s forced → none), and the prompt's caret reads `scrollLeft` once its line, caret, focus or width changes, not every frame while focused (`shell.mjs` caret). The picture's draw keeps its read (`virus-art.mjs`: on a phone the icon is scaled by a transform, which a ResizeObserver doesn't see). Whichever reads first still pays the frame's one layout. A playing fight, main → branch, frames a second (main thread ms/s): phone 12.3, 13.5 → 13.1, 18.0 (903, 748 → 845, 807); desk 9.9, 8.9 → 10.0, 9.4 (669, 653 → 636, 623) | both | landed |

## The rules (the designer, November 2026)

- **What nobody can see or hear ships for everyone**, with no setting.
- **What costs looks is a setting**, like any game's graphics options. A desktop defaults to the full look; a phone may
  default lower. The setting says it costs looks.
- **Every item below says who it helps**: phones only, or phones and desktops.
- **A loading screen** with a boot animation before *tap to start* is welcome where it buys time later.

## The list

**No visible change (always on):**

| What | Helps | State |
|---|---|---|
| Audio renders at 48 kHz on outputs set higher (`sound.mjs` openContext) | both | landed |
| The stage's reflection, glows and light (`stage.mjs`); the virus's projection (`virus-art.mjs`) | both | landed |
| Three loops rest: rooms traffic, glyph flicker, the virus pictures | both | landed |
| The game's tick rests when nothing needs it (`app.js` frame) | both | landed |
| A paused fight lets the tick rest (`app.js` tickBusy) | both, phones most | landed |
| The fight screen rebuilds only what changed (`app.js` putRows) | both | landed |
| A click on a room swaps its card, not the rooms map (`app.js` putRooms); virus names and room outlines kept between draws. Click to frame, median: desktop 76 → 55 ms, phone 158 → 89 ms | both | landed |
| Samples, audio textures and the chip effects' defs warmed on the loading screen (`warm.mjs`) | both | landed |
| One bundled, minified script and stylesheet for the hosted game (`scripts/build.mjs`) | both, phones most | landed |
| The class pick's border effects on the compositor (`pickfx.mjs`); no flex-basis transitions in its phone layout | both, phones most | landed |
| The fight's render reads no layout (`app.js`): the board's overflow, the log's scroll, the top bar's fit and the UI scale measured after layout | both | landed |
| A fight's effects put on the page in one batch a frame, with no forced layout to restart a flash (`feel.mjs` show, `restart.mjs`) | both | landed |
| The Codex picture stands still: drawn once a virus and size (`virus-art.mjs` still). Phone, a family's page: 317, 328 → 136, 148 ms/s | phones most | landed |
| Tune's pad updated in place (`scanner-view.mjs` patchSvg: its markup read straight onto the live SVG, no parse, no rebuild). Phone 496, 513 → 409, 427 ms/s; desktop 458, 425 → 387, 403 | both | landed |
| The window drawn off the page, only what shows beside the monitor copied on (`window.mjs` pieces), its desk once. Desktop Map at 1920 × 1080: 424, 407 → 368, 376 ms/s, 18 → 23 frames/s (commit 280 → 27 ms/s, the drawing now script); a boss fight four runs each 515 → 534 ms/s at 15 → 17 frames/s | desktops | landed |
| A Quarantine move and NO CARRIER's clear on transform and opacity (no filter, fill or stroke animated; one-shot, not measurable) | both | landed |

**The same look, by other means (the designer's eye before it lands):**

| What | Helps | State |
|---|---|---|
| A fight's flashes on a part's row, its name block and the HUD bars, and the hit's edge: the first frame on a layer under the text, faded by opacity (`style.css`). The designer's pick, *under the text*, over *over the text* (it turned your teal bar red) | both | landed |
| A synthesized voice (hit, crit, chit, break, patch, interrupt: `sound.mjs`) builds 30–100 audio nodes each time, about half of a delayed effect's 1.1–1.3 ms left on a phone. Rendered once into a few variants each, they'd cost a sample's play, but every hit would no longer be its own | both | for the designer (to hear) |
| Map and rooms animations the graphics card can run | both | landed |
| A part's dissolve drawn on a canvas | both | landed |
| The screen's layers merged: the backdrop only while it shows, one glass over the UI (`screenfx.css`, `#crt`) | both, phones most | landed |
| Audio textures as they sounded at 192 kHz (commit d38e785, held by 034b166) | both | waiting on the A/B pick |
| Every loop on transform and opacity (batch 18): glows a layer faded by opacity, a sliding gradient a wider layer slid, dashes `flowfx.mjs` pieces, a brightness a dark or light layer; the act break's Strip sampled into keyframes. The protocol board's live trace (`silk-flow`) runs four times, then rests | both | landed |

**Settings (each costs looks):**

| Setting | Helps | Desktop default | Phone default |
|---|---|---|---|
| Virus picture: full motion, slow, or still | phones (an icon there) | full | slow |
| Ambient motion: the map's pulses, the rooms' bits and links, the backdrop's drift, the CRT's roll | both | on | on |
| Part dissolve: all its bits, fewer, or a fade | both | all | fewer |
| Chip effects: Now and +1, or Now only (about 4%) | both | both columns | both columns |
| Tether glow: breathing or steady (breathing: a layer's opacity since batch 18) | both | breathing | steady |
| Brews: an armed key plays its skill's brew, or just lights (a brew adds 4–10% main thread on a 4×-slowed phone while armed, 40% of it its paused layers; off, none) | phones | on | off |
| Fight effects level (today's Screen effects: off, subtle, medium, bold) | both | medium | medium |

## The settings screen (batch 5)

Landed. The designer's pick: one screen, a checkbox for what is on or off, a slider for what has steps (the whole page,
Options too). Graphics is the right column: the preset over a *Looks that cost speed* heading (Virus picture, Part dissolve and
Screen effects as sliders; Ambient motion, Effects a cycle early, Tether glow pulses, Brews as checkboxes), then *Screen* (Motion,
the shell, Casing, Window, Grain, the Screen effects' parts). Auto: a desktop Quality, a phone Balanced (the phone
column above). Performance is still virus, no ambient, a fade, Now only, steady, no brews, subtle. `graphics.mjs`; GAME_RULES.md
"Settings".

## The loading screen (batch 6)

Landed. The designer's pick: the *Trace* (poweron.mjs). The Horizon plays as picked; the box's outline draws itself
round, clockwise from its top left, as the warm-ups report (not before the box shows); once it closes the box's light
leaks out (not before its old 1.5 s) and the prompt follows a second later. A key while it comes on lands the picture;
the prompt still waits for the outline, never past 6 s from power-on (`WAIT_MAX`). Motion off: no drawing, the same
wait. Warmed (`warm.mjs`, one step a task): the sample bank (`sound.mjs` warmBank: the context is made, not started,
and fed), the textures (warmTextures: the abilities' hall, every noise colour, the fight music's reverb, now built once
a context, where every theme built its own), the chip effects' defs. Not warmed: fonts (none ship), the stage's still
layer (1–7 ms, rebuilt every fight).

## Batches

One session each, started fresh. Measure before and after with `tools/perf/phone-audit.mjs` (phone and
`DEVICE=desk`), the same day; land only what moves the numbers.

| Batch | What | Owns | Order |
|---|---|---|---|
| 1 | The tick rests when idle | `app.js` frame and what it calls every frame | landed |
| 2 | Partial rebuild of the fight screen | `app.js` render and `put`, the board's post-render steps | landed |
| 3 | Composited map and rooms animations | the map's and floorplan's markup and CSS | landed |
| 4 | The dissolve on a canvas | `hitfx.mjs`, `dissolvefx.mjs` | landed |
| 5 | The Graphics settings: prototypes, the pick, then the build | the Settings page, `settings` in the save | landed |
| 6 | The loading screen: prototypes, the pick, then the build and the warm-ups | `poweron.mjs`, `shell.mjs` boot, `sound.mjs` loadBank | landed |
| 7 | A build step for the hosted game (approved 2026-11-15); `dist/` stays runnable as plain files for development | `scripts/build.mjs`, the Pages workflow | landed |
| 8 | The class pick: measure it, fix what costs | the class pick (`app.js` near `classPickMarkup`, `view.mjs` classPickMarkup, its CSS) | landed |
| 9 | The CRT and the backdrop's textures merged into fewer layers: prototypes, the pick, then the build | `screenfx.css`/`.mjs`, `#crt`, `#fx-back`, `#fx-edge` | landed |
| 10 | The fight's render reads no layout | `app.js` render, `fitTopbar`, `uiScale`, `casingLookUi`, the board's `.dense` | landed |
| 11 | The virus picture asks for a frame only when a draw is due | `virus-art.mjs` draw loop | landed |
| 16 | A paused fight lets the tick rest | `app.js` tickBusy, `wakeTick` | landed |
| 18 | Loops on transform and opacity; the act break's Strip | the sheets' infinite keyframes, `actbreak.mjs` | landed |
| 19 | The feel pass's sounds: audio-thread work only, the window's beds only while it shows (before → after: boss fight phone 16.1–17.5 → 17.0 fps, desk 13.8–16.6 → 15.7; map idle phone 73 → 68 ms/s, desk 293 → 278 ms/s) | `cues.mjs`, `windowsound.mjs`, `soundtrack.mjs` | landed |
| 20 | The feel pass's fights and bosses: every new effect a short-lived layer animating transform and opacity, removed when done; the daemons' faces still on the board; nothing runs idle (main against branch, same day, two runs each, frames a second: phone regular 19.5, 18.8 → 19.7, 19.3; phone boss 15.9, 17.4 → 19.0, 18.7; desk regular 26.3, 23.7 → 24.9, 24.8; desk boss 16.0, 14.3 → 15.5, 14.7) | `callouts.mjs`, `daemonfx.mjs`, `virus-art.mjs`, `feel.mjs` | landed |
| 21 | The feel pass's music: audio-thread work only; a bed's beat found offline (places.mjs PULSES), not on a phone; a floor room's LFOs stopped while its track waits (main against branch, same day, frames a second: phone regular 18.4, 19.1, 18.0, 19.3 → 14.3, 19.0, 19.2, 18.4; phone boss 19.5, 15.1 → 22.0, 13.9; desk regular 36.6, 34.7 → 36.8, 35.4; desk boss 20.4, 18.9 → 19.6, 19.4) | `fightmusic.mjs`, `soundtrack.mjs`, `places.mjs` | landed |
| 22 | The hubs' music: synthesized while its hub shows, stopped on leaving and while hidden; Next floor makes no hi-hat while its wall muffles them (28 short-lived nodes a second, from 40–44). NULL CHOIR's hub idle, main (home.ogg) against branch: phone 4.9, 5.4 → 5.4, 6.0 fps, main thread 36, 41 → 52, 52 ms/s; desk 58.1, 58.2 → 58.8, 57.3 fps | `hubmusic.mjs` | landed |
| 23 | Legibility round 8 (legible.css): static markup redrawn with its page; one-shot WAAPI flights (the Spark, an achievement's rewards) and CSS rings; the room card's kill-worth measures a spawn's virus once (cached). Base against branch, same run, frames a second (main thread ms/s): phone fight (`?playtest=random&level=20`) 18.5 → 19.6 (218 → 230), phone rooms map idle (`?playtest=run`) 7 → 6 (221 → 214); desk fight 25.9 → 32.1 (564 → 472), desk rooms map 21.5 → 25.1 (470 → 313). Within noise on a phone. | everyone | landed |
| 24 | The combat feel's batch 4: a press paints first (the prompt cleared, its key lit) and its turn runs a frame later; a turn's at-once effects show the frame after its render; a hit's shake on the picture's frame, not `#app`; the fight's flashes on opacity layers (no colour, box-shadow or filter keyframes); a bar's trail read after layout. A press to its first frame on a phone (4× slower): 104–122 → 7–11 ms; the turn's own frame unchanged (110–180 ms: layout and the virus picture). The audit's fight mode taps Bash twice, which never fired on main (its fight sat paused), so main and branch were driven alike by a typed Bash every 1.5 s, alternated, two runs each, frames a second (main thread ms/s): phone regular 42.4, 41.8 → 38.3, 37.1 (718, 701 → 616, 621); phone boss 34.7, 35.3, 36.4, 36.9 → 32.0, 33.6, 36.2, 32.0 (`frame` 3.5–3.9 → 4.0–4.7 ms, main's own spread 3.3–4.8 over the day); desk regular 26.9, 22.5 → 27.7, 28.4; desk boss 16.5, 15.4 → 16.5, 16.7 | `app.js` run, frame, stepBars, `feel.mjs`, `style.css` | landed |
| 25 | The world between fights (worldfx.mjs, ground.mjs, textspace.mjs): the lift's ride, a one-shot on a floor change (transform and opacity, its layers removed after); the Carried pool painted with the rooms map, its fade a CSS one-shot on a step; text into space (the readouts, labels, Unfolds, Dotfile, Listing) as one-shot DOM layers on transform and opacity, a decode's frame loop only while a line decodes, sampled paths built once; nothing runs idle. Rooms map idle with all of it, base against branch: phone 5.8 → 5.4 fps (133 → 137 ms/s), desk 30.2 → 26.8 (283 → 280 ms/s), within the run-to-run spread below. Base against branch, same day, alternating, frames a second (main thread ms/s): phone rooms map idle (`?playtest=run`) 5.8, 5.3 → 6.4, 6.0 (194, 179 → 195, 199); desk rooms map 22.5, 20.0 → 20.0, 21.2 (421, 403 → 421, 411); desk map 24.2, 22.0 → 22.7, 22.9 (383, 408 → 380, 397). Within noise. | `worldfx.mjs`, `ground.mjs` | landed |
| 26 | The feel build (round 10): the Recoil (one transform animation on the canvas a hit), the Heavy, the Slam and the Back (transform keyframes; the bars by transform from their own write, no width transition), the keys' press, kick and outline, the shades drained by one transform a frame while a key cools, the Flinch and the Draw back inside the picture's draw, the Gate and the Pulse in CSS. Main → branch, a typed Bash every 1.5 s, alternated, frames a second (main thread ms/s): phone regular 33.8, 31.0 → 33.8, 30.9 (643, 680 → 641, 700); phone Repo Man 30.4, 33.4 → 33.0, 36.2 (924, 924 → 925, 872); desk regular 25.2, 23.7, 22.5, 24.2, 26.3 → 21.5, 21.0, 24.2, 23.0, 22.5 (500, 532, 532, 508, 526 → 526, 521, 545, 555, 569); desk Repo Man 20.4, 22.4 → 23.1, 21.8. A sixth desk pair by entry point, 546 → 509 ms/s: the picture's `draw` 2.99 → 2.63 ms, the fight's `frame` 1.72 → 1.81 ms, the rest alike (the window's city, `window.mjs` frame, is most of it and drifts 195–207 ms/s run to run). The phone holds; the desktop's spread is the window's, not the fight's | `app.js`, `keysfx.mjs`, `virus-art.mjs`, `actbreak.mjs`, `style.css` | landed |
| 27 | The Trail (a part's bar, hit; `app.js` partTrail): one fixed overlay a hit, scaled by transform for 0.4 to 1 s, its box read before the bar's write. Main → branch, a typed Bash every 1.5 s, alternated, frames a second (main thread ms/s): phone 34.3, 33.9 → 35.3, 34.4 (648, 668 → 660, 631); desk 26.5, 23.6 → 27.7, 23.9 (521, 532 → 499, 502) | `app.js`, `style.css` | landed |
| 28 | The Snap (a mid-fight jack out; `app.js` snapOut): one clone of the fight and the page's own transform for 160–340 ms, a ring, all gone by 700 ms; nothing while idle. A playing fight, main → branch, a typed Bash every 1.5 s, alternated, frames a second (main thread ms/s): phone 27.4, 27.3 → 27.9, 26.8 (751, 756 → 754, 744); desk 17.5, 15.2 → 16.7, 17.1 (510, 505 → 488, 512) | `app.js`, `sound.mjs`, `style.css`, `phone.css` | landed |
| 29 | The program in a fight (round 13): the You row's name and pips, the ghost as one chip, YOURS and ⟳ BACK, a phone's HUD mark; markup only, the pips read `stackNow` (one `decide` a cycle, cached on preview's key). A fight the program plays (a cycle every 3 s, 12 s idle), main → branch, alternated, frames a second (main thread ms/s): phone 19.4, 16.6, 18.5 → 16.9, 17.1 (551, 591, 557 → 595, 546); desk 21.4, 20.2 → 22.3, 21.4 (545, 534 → 543, 540). Within noise | `routines.mjs`, `routines-view.mjs`, `routines.css` | landed |
| 30 | Calm at speed (calm.mjs, round 14 *Fit the cycle*): fewer effects at once (two ability effects in flight, small hits and burns as numbers only, one shake, strike, lash and Recoil at a time, 5 shards, the program's own small moves calm), at Fast the board's animations at 1.36× by playbackRate as each starts and strike pieces faded once they land; only a short in-flight list, nothing between effects. A fight the program plays (a cycle every 3 s, 12 s idle), main → branch, alternated, frames a second (main thread ms/s): phone 17.5, 18.3 → 18.5, 19.6 (600, 567 → 574, 571); desk 18.3, 19.5 → 20.1, 22.6 (571, 551 → 545, 517) | `calm.mjs`, `app.js`, `feel.mjs`, `chipfx.mjs` | landed |
| 31 | The Door and the Card (away.mjs, round 13): static SVG in the map's own render while a walk's stop is held, a card on a jack out; nothing while idle. (Built with the Sweep, since cut.) Rooms map idle (`?playtest=run`), main → branch, alternated, frames a second (main thread ms/s): phone 6.0, 5.5, 5.3, 6.0 → 6.1, 6.1, 6.1, 5.9 (175, 184, 173, 190 → 176, 209, 204, 191); desk 22.1, 20.1 → 21.5, 21.1 (313, 347 → 309, 304). Within the run-to-run spread | `away.mjs`, `floorplan-view.mjs`, `floorplan.css` | landed |
| 32 | The threat outside fights (build 7): the Wire (an invasion's road and rider in the map's markup at 2% steps, its draw, HOME's flash, the dock's two rings and a chip's bite as one-shot CSS timed from when they happened, a fixed delay once run so the markup holds still); the Ring (two amber rings once, the antenna drawn in once); On news (no sweep, buzz or tick on a clock; the halfway sweep one WAAPI run on the line's ::after); the hunter's ring swelling once a step; the Widen's ease one FLIP transform; the Shutters one 0.5 s transform a move. Gone while idle: the breach's meter flash and badge blink, the pager lamp's blink, the hot link's flow, the invader's pulse, the unseen line's 4 s sweep, the fog edge's pulse, the antenna's pulse. Main → branch, alternated, an invader at HOME on the map (`?playtest=story&dev`, `developer invade`), frames a second (main thread ms/s): phone 11.2, 11.3 → 5.6, 5.8 (137, 152 → 98, 99); desk 23.6, 24.0 → 23.6, 22.8 (400, 375 → 384, 395). The rooms map with a rival's race (`?playtest=rooms&seed=21&rival=zer0`): phone 6.1 → 6.1 (174 → 157); desk 41.9 → 41.8 (412 → 379) | `view.mjs`, `app.js`, `floorplan-view.mjs`, `style.css`, `floorplan.css`, `pings.css`, `pager.css` | landed |
| 33 | Rewards (build 5): the Pillar (a row's pillar and wash, once on landing), the Plate (one plate at a calm moment, six coins, the meter's six text writes), the Count up, the Dot (marks applied after a render, memoized on the log and the page, none in a fight), the stamp, Gold last, the Rack and the Melt (ghosts and bits, each once). Fight (`?playtest=random&level=12&seed=2`) and map idle (`?playtest=story`), today's main → branch, alternated. The un-memoized Dot already on main cost the phone fight 4 fps; the memo takes it back | phone fight 26.5 → 32.6 fps (blocks 3880 → 3479 ms), again 25.8 → 29.7; desk fight 17.7 → 18.6 fps, 580 → 543 ms/s; phone map idle 92 → 76 ms/s (5.3 → 5.0 fps) | Kept |
| 34 | The program you can see (round 25): PRG a seventh lamp set in the casing's own apply (a flick a one-shot 450 ms class); the program's press a WAAPI press on its key, an edge and a tag inside the key for 0.9 and 1.3 s, carried onto a redrawn key; Test's sim frame CSS on a body class. Nothing while idle. Test's practice fight, the program playing (12 s idle), main → branch, frames a second (main thread ms/s): phone 55.5 (775) → 53.5 (689), desk 17.5 (531) → 20.4 (516). | `screenfx.mjs`, `keysfx.mjs`, `routines.css` | landed |
| 35 | The whole-game pass (2026-12-04): the loop measured with every feel-pass build in. Idle, nothing new runs (the picture's rest poll at 4 a second, as before). Phone (desk), frames a second (main thread ms/s): Map idle (`?playtest=story`) 5.2 (69) and 24.6 (353); rooms map idle (`?playtest=run`) 6.2 (160) and 26.2 (369); Halcyon's hub idle 5.4 (43) and 53.1 (380); the Program page idle 6.6 (53) and 56.5 (360); a fight (`?playtest=random&level=12&seed=2`) 30.3 (914) and 19.1 (590); a boss (`?playtest=boss:resident&level=20`) 21.4 (926) and 13.7 (667). The pass's fixes (CSS and placement), the main before it → branch, alternated: desk boss 13.4, 15.0 → 14.2, 13.3 (627, 601 → 621, 606); phone fight 32.6, 29.4 → 31.7, 34.3 (911, 929 → 915, 914). The desk boss sits under batch 21's 19.4 on both sides: the machine, not the pass | everyone | landed |
| 36 | The whole-game pass's picks: the column's Fit (CSS padding on the maps, the chart under it by `overflow-clip-margin`), the winning hit clipped (a clip and a 0.32 s opacity fade on the strike layer, the parts' bits and the floats, once), lashes queued at Fast (a timer a queued lash), the emote over the HUD (absolute, no reflow), colours, cards, the hub label's hold (a class), sounds a beat apart (a slot list only inside a moment). Nothing while idle. Main → branch, alternated, frames a second (main thread ms/s): phone fight (`?playtest=random&level=12&seed=2`) 21.4, 22.4 → 21.2, 20.4 (950, 948 → 947, 958); phone boss (`boss:resident&level=20`) 16.6, 19.0 → 17.8, 18.2 (952, 954 → 942, 966); phone rooms map idle (`?playtest=run`) 5.8, 6.2, 5.3, 10.4, 6.2 → 10.5, 10.0, 6.2, 5.6, 6.2 (both builds fall into a 10 fps mode at times); phone Map idle 4.9, 5.3 → 5.0, 5.6 (77, 74 → 69, 69); desk fight 15.8, 18.8, 15.4, 14.2 → 14.3, 16.6, 15.5, 13.9 (576–645 → 589–650); desk boss 10.6, 10.5 → 11.2, 9.3 (700, 676 → 683, 689); desk rooms map 21.0, 20.3 → 20.3, 19.9 (402, 431 → 420, 426); desk Map 22.3, 21.5, 21.5, 21.8 → 21.0, 18.9, 20.5, 23.2 (402–439 → 407–437). Within the run-to-run spread | `app.js`, `calm.mjs`, `feel.mjs`, `actbreak.mjs`, `style.css`, `floorplan.css`, `phone.css` | landed |
| 37 | The Sprawl's music (*Far away*): synthesized on the audio thread while you walk floor 1's rooms, stopped in a themed fight and while hidden (about 6 short-lived nodes a step, 4 steps a second). Rooms map idle (`?playtest=run`), main against branch, alternated: phone 5.6, 6.1 → 6.1, 6.0 fps, main thread 150, 144 → 147, 141 ms/s (audio thread 2.5 → 19% of a core); desk 23.1, 23.0, 19.9 → 20.3, 19.3, 23.3 fps (noise both ways) | `floormusic.mjs` | landed |
| 38 | Far away at home on floor 1 too, in place of the home track. Map idle (`?playtest=story`), main against branch, alternated: phone 5.8, 5.2 → 5.3, 5.5 fps, main thread 65, 54 → 62, 66 ms/s (audio thread 2–3 → 17% of a core); desk 28.2, 29.9 → 27.9, 27.6 fps, main thread 302, 310 → 310, 315 ms/s (within the run-to-run swing) | `floormusic.mjs`, `soundtrack.mjs` | landed |
| 39 | The Sprawl's fight themes (sprawlfight.mjs): a bar laid down on its first step, on a clean bus (no drive, crush, hiss or rumble). A floor-1 Ransomware fight (`?playtest=rooms&floor=1&level=6&author=glassjaw&seed=4`, walked in and engaged), main against branch, alternated, frames a second (main thread ms/s): phone 16.5, 28.1 → 26.3, 28.6 (964, 922 → 937, 905); desk 12.5, 10.4 → 11.4, 10.8 (727, 709 → 742, 728); audio thread 30–35 → 36% | `sprawlfight.mjs`, `fightmusic.mjs` | landed |
| 40 | Status icons keep their nodes across a redraw (app.js keepChips): the HUD and a board row still rebuild, but an unchanged status square or part chip is moved over and a changed one patched in place. Fresh chip nodes over 16 s of a boss fight 35 → 6. Boss fight (`?playtest=boss:resident&level=20`), phone 24.4 → 26.1 fps, main thread 927 → 904 ms/s. |
| 41 | The class meters (`?buffer`; meterfx.mjs): the pip row kept across HUD redraws (no fresh nodes), a fill or spend played once with transform and opacity, nothing running between. Off without `?buffer` (one query a HUD redraw). Breaker fight (`?buffer&playtest=cryptjack&cls=breaker&level=8`), main against branch, alternated, with the test suite running: phone 9.2, 16.3 → 11.4, 12.2 fps, main thread 976, 962 → 975, 978 ms/s; desk 5.4, 8.0 → 7.2, 6.1 fps, main thread 899, 851 → 854, 842 ms/s: within the noise. |
| 42 | Chains (`?buffer`): a class and a count on the key that's a chain's next step, nothing animating. Breaker fight (`?buffer&playtest=cryptjack&cls=breaker&level=8`), main against branch, alternated: phone 16.5, 24.8 → 19.3, 16.0 fps, main thread 968, 954 → 959, 960 ms/s; desk 18.6, 15.0 → 13.7, 18.3 fps, main thread 658, 717 → 717, 694 ms/s: within the noise. |
| 43 | Flow (`?flow`, a test): 1.5 s cycles, six board columns, each row's cells sliding by a `--slide` set on the row each frame (transform only). Off: one column count read a redraw. Breaker fight (`?playtest=cryptjack&cls=breaker&level=8`), main against branch, alternated: phone 28.4, 30.4 → 29.5, 32.4 fps, main thread 929, 926 → 924, 912 ms/s; desk 26.1, 23.0 → 24.2, 22.6 fps, 624, 633 → 635, 651 ms/s; with `?flow` phone 29.6 fps, 916 ms/s, desk 22.1 fps, 651 ms/s: within the noise. |

**Batch 1 (landed).** `frame` runs every frame while `tickBusy` holds: a fight, `dirty`, a queued effect, strike or
level-up, the Tune window, files moving on the map, co-op, or the second after an input. Otherwise a timer runs it when
something is due (the once-a-second work, the radio's schedule, the next tip check), a quarter second at most, and
nothing while the tab is hidden. `markDirty()`, input, `feel.add`, `lu.push` and the tab coming back wake it at once.
The three earlier loops look on their timers without asking for a frame. Phone, idle, main thread ms/s before → after
(same day): Settings 117 → 21, Mail 137 → 22, Loadout 141 → 30, Server 125 → 22, Codex 126 → 21, Rig 129 → 20, Map 313
→ 28 (the tick's per-frame layout and paint; its animations still play), Rooms 729 → 702 (its own animations, batch 3).
Fights unchanged (the tick runs). Desktop idle 347–374 → 331–341. A fight from the prompt, a timer's render, a level-up,
notices, tips, the caret and the clock measured the same as before.

**Batch 2 (landed).** `putRows` replaces only the board's and tray's top-level rows whose markup changed; a kept row
keeps its node and what effects put in it, and the steps after a render re-apply theirs (spent chips now clear both
ways). A forced render, or anything else put in the panel, rebuilds it whole. The HUD stays whole (two blocks, cheap).
About two thirds of the board's rows are kept between renders in a boss fight. Looping animations on kept rows no longer
restart on every render, and one-shot flashes and typed or flipped chip names play to the end: shown to the designer as a
side-by-side recording, kept. Same day, two runs each, before → after: phone boss 12.9 → 14.3 frames/s, `frame` 21.3 →
17.3 ms; desk boss `frame` 9.7 → 8.4 ms; regular fights and a fight waiting for its first order unchanged (phone regular
22 → 23 frames/s, `frame` 9.9 → 9.6 ms). A fight from the prompt, bars stepping hit by hit, a part's dissolve, chips
moving between cycles, the act break's Strip, the phone's HUD cards: as before, no page errors; the board's DOM matches a
whole rebuild of it.

**Batch 3 (landed).** Flowing dashes (live links, the hunter's and Exfil's arrows, the Map's hot links, trunks and
hunts) are clipped pieces, each a period longer than its stretch and slid along it by a transform; a curve is eight
pieces in phase (`flowfx.mjs`). The rooms' traffic and the Map's moving files are transform and opacity animations
(`traffic.mjs`, `mapmotion.mjs`); a file in transit is a CSS animation, not SMIL. Nothing in them runs every frame,
and the Map no longer keeps the tick awake while hubs trade. An animation started on a map not yet laid out runs on
the main thread for good, so the files restart two frames after a redraw (`settle`). `.no-ambient` on a container
stills it all (for batch 5). Same day, phone, idle, two runs each, main thread ms/s before → after: rooms map 848, 873
→ 94, 65; a run (`?playtest=run`) 907, 827 → 95, 93; the Map with two hubs trading 656, 787 → 36, 29; the Map
without them 30 → 30. Desktop unchanged at 350–475 (its cost is elsewhere). Shown to the designer as side-by-side
recordings (rooms map, Map, a run), kept. Walking, rooms resolving, the hunter's arrow, zoom, the phone's map, files
after a redraw: as before, no page errors.

**Batch 4 (landed).** A broken part's dissolve is one canvas over the part for the length of the effect
(`dissolvefx.mjs`), removed when it ends, in place of a span, an animation and a timer for each of its 1s and 0s and
its letters. Each glyph runs the old keyframes (opacity, colour, drift, eased out) and flickers on the old timers; it is
drawn from a sprite of that character in that colour with its glow baked in, the sprites packed on small atlas pages
made before a frame draws (a canvas each, or one big atlas drawn into after being drawn from, cost more than the
drawing). One loop draws every dissolve under way; its clock is an animation on the canvas, so the winning hit's slow
motion slows it too. `createHitFx`'s `dissolveMode` (for batch 5): `all`, `fewer` (a third of the bits) or `fade` (no
canvas: the row's letters fade with it, `.dissolve-fade`). Shown to the designer as side-by-side recordings (a regular
part, a boss's, three close together; desktop and phone) with a cheaper option (one glow over the whole canvas); the
designer kept the glow on each digit, matching main. Same day, before → after. The break alone (a fresh effects layer
on the boss's board, two runs each): phone, three parts at once, the call (the freeze) 375, 311 → 64, 80 ms, the longest
gap between frames 395, 347 → 157, 178 ms, style 358, 295 → 54, 66 ms over the effect, the main thread over its 1.8 s
2011, 1953 → 1612, 1687 ms (1100–1200 without a break), 513 elements → 3 canvases; phone, one part, the call 59, 70 →
39, 26 ms, style 290, 301 → 79, 79 ms;
desktop, three parts, the call 48–70 → 17 ms, style 103–123 → 11 ms. Its loop costs about 0.4 ms a frame on a desktop
for three parts and 3–4 ms a part on the slowed phone. A boss fight (phone): paints 346, 336 → 153, 159 a second,
style 178, 177 → 155, 155 ms/s, the break's own task 28, 31 → 18 ms, frames 15.9, 16.8 → 15.8, 18.7 a second, blocks
over 50 ms 74, 68 → 72, 57; (desktop): paints 403, 472 → 148, 154, raster tasks 737, 798 → 490, 531, main thread 664,
606 → 610, 583 ms/s. Regular fights broke no part in the audit's 12 s: unchanged. Boss fights to their act break (the
Strip plays), Motion off (no canvas), the phone's layout, several parts at once: as before, no canvas left behind, no
page errors.

**Batch 5 (landed).** Each preset against main, same day, two runs each, frames a second (main thread ms/s). Phone:
boss fight main 18.4, 21.7 (977, 972); Quality 21.4, 20.5 (957, 971); Balanced 26.3, 26.0 (945, 944); Performance
32.3, 31.8 (910, 926), long blocks 71, 65 → 44, 41. Regular fight main 36.1, 35.4 (911, 921); Quality 29.5, 34.6;
Balanced 30.3, 34.9; Performance 44.2, 40.4 (820, 854). Rooms map idle main 67, 70 ms/s; Quality 83, 58; Balanced 78,
77; Performance 53, 50. Map idle 25–30 ms/s under every preset. Desktop: boss main 11.4, 11.3 (574, 640); Quality
12.1, 10.6; Balanced 11.0, 11.3 (504, 532); Performance 11.3, 12.8 (538, 500); rooms map main 26, 24 frames/s,
Performance 33, 36; the Map and regular fights within the noise (the window's canvas is most of a desktop's cost).
Quality runs main's code paths. Every row takes effect at once and survives a reload; Motion off and reduced motion
still win; no page errors in a boss fight under each preset, desktop and phone.

**Batch 6 (landed).** Same day, two runs each, branch against main. The prompt from a cold load (a fresh player):
phone 4.67, 4.80 s → 4.70, 4.76 s; desktop 3.31, 3.40 → 3.66, 3.82 s (the outline's minimum); blocks over 50 ms
before it, phone 4, 5 → 6, 7 (the textures, 74–84 ms each). What each buys. *Samples:* on a normal network main
already decodes the bank under the Horizon (the soundtrack makes the context at boot): 99 of 116 files in by the tap
both ways, the first sample 110 ms after it. With each sample 4.5 s away main's prompt comes at 4.3, 4.5 s with none
of the 96 in (the first sounds after the key play without them for 5 s); the branch's at 7.6, 8.0 s with all 96.
*Textures:* the first real fight (Horizon, boot lines, then a fight; phone, JS profile) spent 68–71 ms in the
abilities' hall and 11–16 ms in noise on main, 0 on the branch; the music's reverb cost a phone about 180 ms at a
theme's first start and 35–50 ms at each one after, every fight, and is now built once. *Chip defs:* 1.3–2.1 ms
(phone), 0.4–0.7 ms (desktop) off the first fight's first render. The first real fight's first 1.5 s, main thread
busy (worst block): phone 1590, 1433 (238, 184) → 1438, 1449 ms (216, 178); desktop 1363, 1359 (179, 198) → 1428,
1386 (219, 131): within the noise. Playtest fights (no Horizon) unchanged: phone boss 18.1, 20.7 → 21.1, 19.1
frames/s and regular 30.6, 30.8 → 31.8, 32.0 (both on port 4173: one port read 2–4 frames/s lower than the other for
the same code); desktop boss 11.0, 10.9 → 10.4, 11.0, regular 13.7, 13.8 → 13.5, 13.1. The Horizon as picked, a key
or tap starting it, an early tap, samples 9 s away (the prompt at 8.3, 8.6 s), Motion off and a fresh player's cold
open: as before, no page errors.

**Batch 7 (landed).** `node scripts/build.mjs` (esbuild, pinned) writes `build/`, which the Pages workflow deploys:
`app.js` and its imports as one minified `app-<hash>.js` at the root (`import.meta.url` still finds `sfx/`), index.html's
24 sheets as one minified `style-<hash>.css`, everything else copied but the editor. `dist/` is unchanged and runs as
before. The three dynamic imports (the window, the bench, the effects playtest) are made static in the bundle: left
dynamic, esbuild wraps the 104 modules they reach in lazy closures, and split into chunks they load as six more
requests. The one dev-visible difference: `developer fight` under `?dev` finds the Arena without `?bench`. Samples stay
files (96 small WAVs, 1.8 MB; packing them into one file would save requests but delay the first sound to the whole
pack). Same day, both served the way Pages serves (gzip, `max-age=600`) from one server, ports swapped between the two
rounds, dist → build. A cold load to the prompt (a fresh player): 334 → 110 requests, 4.2 → 3.3 MB over the wire
(scripts 1.9 → 1.1 MB, styles 181 → 112 KB). Unslowed network, phone: prompt 5.24, 5.13 → 5.26, 5.21 s, main thread
3.36, 2.80 → 3.53, 3.02 s; desktop: prompt 4.25, 3.74 → 4.14, 4.23 s, main thread 2.69, 2.68 → 2.70, 2.97 s. A phone on a
slow network (1.6 Mb/s, 150 ms a request): the Horizon 14.6, 14.3 → 8.7, 8.8 s, the prompt 21.6, 21.7 → 16.2, 16.2 s
(a local HTTP/1.1 server; Pages speaks HTTP/2, where 300 requests cost less, so read this as the most it buys). Warm
loads (cached) level: phone prompt 3.76–4.20 → 3.69–4.09 s. The bundle counts more as script (phone 0.8–1.0 → 1.6–1.8
s), unminified too, and less as everything else: 200 module loads gone. Fights level: phone boss 17.8, 19.3 → 18.0,
18.9 frames/s, regular 24.7, 25.7 → 27.4, 28.6; desktop boss 10.6, 9.7 → 10.0, 9.9, regular 12.0, 12.3 → 12.2, 11.1.
The Horizon and its prompt (desktop and phone), a fresh player's cold open with its samples, both playtest fights, the
desktop window, `?dev`, `?playtest=fx` and `?bench=arena`: as on dist, no page errors, no new 404s.

**Batch 8 (landed).** Reached from a fresh save (`phone-audit.mjs` step `fresh:`; mode `click` for the drawer and
switching). With none picked the pick was already cheap (phone 28–31 ms/s, 1 frame a second). The picked square's
border effect ran on the main thread every frame while you read its drawer: Breaker's flash (a `box-shadow`
animation), Bastion's ward (`border-color`), Infiltrator's and Operator's lights (`offset-path`). Now the flash is a
shadow layer fading by opacity (at its peak the same; as it fades it stays wide where the old one shrank), the ward a
bright border fading in over the dim one (the same colours), and the lights transform keyframes along the same rounded
border at the same speed (`pickfx.mjs`, rebuilt by a ResizeObserver as the drawer opens; within 0.3 px of the old
path at 81 points, desktop and phone). The phone layout's cards no longer transition `flex-basis` (a grid there: it
did nothing but lay the page out every frame). Same day, two runs each, ports alternated, before → after, main thread
ms/s (frames a second). Phone, a drawer open: Breaker 415, 351 (60) → 40, 34 (1); Bastion 325, 349 (60) → 36, 33 (1);
Infiltrator 446, 485 (60) → 31, 27 (1); Operator 438, 466 (60) → 28, 30 (1). Phone, a drawer opened and closed every
1.2 s: 516, 539 → 396, 435 (layouts 28 → 4 a second, paints 131 → 38); switching classes every 1.2 s: 689, 703 → 464,
489 (layouts 32 → 12). None picked: 29, 28 → 31, 28. Desktop: the window's canvas (184–302 ms/s, swinging run to
run) is most of it and holds it near 17 frames/s; the rest of the main thread level or lower: a drawer open 49–56 →
39–54, a drawer opening 109, 109 → 96, 99, switching 92, 96 → 94, 110. Each class's border, Start, keys 1–4 and Esc,
reduced motion (the lights held still at the top left, as before), the phone's rows: as before, no page errors.

**Batch 9 (landed).** One layer at the bottom (the texture's `will-change`, set even with no texture up) forced the
whole UI, the edge flash and the CRT's glass above it into layers of their own; a phone gives every fixed element one
too. Now the backdrop (`#fx-back`) draws only while a floor's texture, Low Signal or a tear shows (the page's own
background is the screen's; in the casing the backdrop still carries it); its static, vignette and tear only while
they show. Everything over the UI is `#crt`, clipped to the screen: the hit's edge flash (`#fx-edge`, moved inside it
from z-index 40 to the tube's 70), the sweep (drawn only while it sweeps), the bezel and the scanlines, with the roll
and grain on top (z-index 1) so nothing above them needs a layer. The haze layer is 118% of the screen, not 140% (its
geometry and drift kept); the grain's one tile bigger than the screen, not 130% (it jumps within the tile). Shown to
the designer against main as three prototypes (A: nothing idle keeps a layer; B: and one glass; C: and the page draws
the backdrop's base); all three matched main within 0.2% of pixels stilled, scrolled pages and the hit flash included;
the designer picked C. Texture memory drawn (layers): phone Map 73 → 45 MB (16 → 14), Settings 66 → 27 (14 → 9), a
regular fight at home 56 → 21, a boss 69 → 42; desktop (cased) Map 324 → 280 MB (32 → 31), Settings 262 → 230 (20 →
17), fights 280 → 248 and 317 → 273 (the window and casing are most of the rest). Same day, two runs each, ports
swapped between them, main → branch, frames a second (main thread ms/s): phone Map idle 34, 35 → 34, 31 ms/s;
Settings 38, 23 → 26, 25; regular fight 19.0, 31.5 (958, 947) → 26.5, 27.6 (949, 946); boss 13.2, 19.4 (974, 965) →
15.5, 18.3 (968, 963). Desktop Map 17.3, 20.5 (426, 400) → 22.0, 21.7 (397, 399); Settings 29.4, 28.6 (338, 363) →
42.4, 45.6 (408, 393: more frames drawn); regular 10.9, 12.6 → 13.3, 15.2; boss 9.2, 9.9 → 9.8, 10.6. No page errors.

**Batch 10 (landed).** The fight's render forced a layout two or three times a render: `fitTopbar` read the bar's
size, `uiScale` the body's and `casingLookUi` the window's (`innerWidth`, a style pass) on every render; the board's
overflow check read `scrollHeight` after the rows went in; the log read it to scroll to its newest line. Now the top bar
refits on a key read without layout (tabs, the integrity note, People, the pager) and on a ResizeObserver for its size;
the UI scale's room comes from one on the body (measured at once when the casing changes); the window's size is kept
from its resizes; the board tightens (`.dense`) from one on the board and each row; the log scrolls from one that fires
on observing. Each runs after the frame's layout, before paint. What measures the board in the same render (a turn's
FLIP, the strikes, the phone's stage) tightens it first, as before. `turnTimeline`, `cycleChanged` and `phStage` already
measured once a cycle, not a render: kept. Forced layout and style from render (profiled, phone, regular fight): about
47 ms/s → 19 (only at a turn, a strike or the stage), but the next reader in the frame now pays it (17). Dense board, the log's end,
the top bar's fit steps (640–1920 px) and the scale: as on main, no page errors. Same day, two runs each, ports
alternated, main → branch, frames a second (main thread ms/s; the game's tick ms/s): phone boss 17.4, 19.0 (958, 958;
292, 258) → 17.3, 24.9 (966, 939; 268, 213); regular 28.0, 29.8 (949, 940; 247, 251) → 31.8, 33.5 (921, 934; 217, 228).
Desktop boss 10.7, 10.8 (639, 667; 73, 78) → 12.3, 10.8 (639, 649; 64, 66); regular 15.9, 13.7 (589, 603; 66, 74) →
16.9, 12.6 (579, 648; 63, 78).

**Batch 11 (landed).** The picture's loop (`virus-art.mjs` draw) asked for every frame to check the clock. Now a
timer runs until half a frame before the Graphics setting's step is up (graphics.mjs frameMs), then frames until it
is: the same draws at the same times. Resting with nothing to draw, `attach` and `wake` as before. Phone, a fight
waiting for its first order (`?playtest=random&level=20`, idle): the picture's callbacks 60 → 11 a second, its time
42 → 35 ms/s, the main thread 235 → 239 ms/s (noise); the frames don't drop yet, as the tick asks for every one (Next, 16). With the tick
knocked out (`DROP_RAF='^frame$'`), main → branch: phone 60 → 7.7 frames a second, 186 → 95 ms/s; desktop 34 → 36
frames, 295 → 301 ms/s (within the noise; a desktop at full draws 20–25 a second anyway). Boss fights within the noise: phone
22.2 → 20.7, 21.3 frames a second (the picture 147 → 135, 127 ms/s), desktop 10.6 → 11.0, 11.6. The first frame of a
fight and the Codex art come within a frame or two, as before; no page errors.

**Batch 15 (landed).** Profiled on a phone (a JS profile under `play`, boss fight, 25 s): two thirds of a delayed effect
was forced layout, a third Web Audio. Each flash restarted its class with `void el.offsetWidth` (a layout of the screen,
even when the class wasn't on), then each number read its element's box after those writes; `juice` (shatter, punch),
`lash.mjs` and `screenfx.mjs` restarted theirs the same way. Now `feel.mjs` puts the effects' look up in one batch a
frame (`show`), in a ResizeObserver's turn, after the frame's layout and before its paint, as batch 10 measures: every
box is read there for free, the classes it restarts come off (one style pass), then everything goes on. It lands in the
same frame as before: what the tick flushes shows that frame, what a timer writes shows no sooner than the next. A
delayed effect's sound and buzz still go off on its timer. The others restart through `restart.mjs` (a style pass only,
none when the class isn't on). An echo loop released at 5 s rather than its voice's 20 (`sound.mjs`) left the audio
thread level (24–26% both ways), so it was dropped. The same stream of numbers and flashes on main and the branch: the
same 24 numbers, text, class and position to the pixel, the same flashes, a re-fired one restarting, a flush inside a
frame on the page before the next. Same day, after batches 10 and 11, main → branch, the delayed effect: phone regular
4.78, 3.60, 4.15 → 1.54, 1.69 ms each; phone boss 3.60, 3.87, 3.63 → 1.07, 1.12, 1.26 ms; the batch 1.2 ms at about 2 a
second; the effects together, phone boss 25–27 → 10–11 ms/s. Desktop regular 1.18 → 0.53 ms, boss 1.14, 1.25 → 0.48
ms. Frames and the main thread level or a little better: phone boss 21.2, 21.1, 19.2 → 24.4, 23.4, 22.0 frames/s (954,
958, 958 → 934, 938, 938 ms/s); regular 24.2, 23.0, 26.1 → 23.3, 23.3; desktop boss 10.0, 12.3 → 12.0, regular 18.8 →
18.5. No page errors.

**Batch 16 (landed).** `tickBusy` held for any live fight, paused or not, so a fight waiting for its first order ran
`frame` 60 times a second with nothing moving: its bar and countdown (`II`) stand still, the closing and prewarn
checks are off while paused, and the chips' effects get no time. Now only a running fight keeps every frame; a paused
one rests on the tick's timer like an idle page. Whatever resumes it wakes the tick at once: an order (input, and
`run`'s `markDirty`), the empty Enter's `now`, a tip closing (`hideTip`), the Fight page coming back (`go`), the tab
shown; a co-op guest stays awake on `coop.busy()`. `wakeTick` restarts the chips' clock with the fight's, so the
first frame after a rest doesn't step them 100 ms. Same day, two runs each, main → branch, frames a second (main thread
ms/s): phone, waiting (`?playtest=random&level=20`, idle) 60, 60 (270, 277) → 12, 12 (137, 134), `frame` 69–75 ms/s →
gone (the picture's 11 draws a second keep it alive); desktop waiting 28, 25 (492, 519) → 28, 27 (508, 509), the
picture at full fills the frames. Boss fights level: phone 22.5, 18.2 → 21.3, 22.4 (943, 954 → 953, 938); desktop,
ports swapped, 10.4, 9.4 → 10.2, 9.6 (686, 672 → 661, 643). The paused board, the first order (the countdown moves
within a frame of it, as on main), leaving the Fight page and coming back, the tab hidden and shown, the first fight's
tour over a paused fight, phone and desktop: as before, no page errors. A paused fight's chips no longer flicker the
few themes that drew random noise with no time passing (zap, byte, thorn, in a fight paused in its last 1.5 s).

**The flashes under the text (landed, after batch 16).** A flash on a part's row (`.brow`), its name block
(`.part-top`) or a HUD bar animated `background` and `box-shadow`; the hit's edge (`#fx-edge`) an inset shadow over the
screen. Shown to the designer as frozen frames (today, a layer over the text, a layer under it); the designer picked
under. Now the hosts are positioned and isolated for good, each with a `::before` under its text at opacity 0; a flash
puts its first frame there and fades it by opacity, and the edge holds its glow and fades. Tints match today to the
computed value (a hit at 30%: alpha 0.153 → 0.155); the row's 1px top border is no longer tinted; shadows fade where
they shrank. A dying row's dissolve still wins. At rest the fight screen is pixel-identical (desktop and phone, a
waiting fight and a boss) and nothing positioned in the hosts moves. A layer made and dropped with each flash cost a
layout as big as the paint it saved (18 → 31 ms/s), so the layer stays. Same day, main → branch: a fixed stream of
effects over a boss fight (phone, sound off), paint 25, 26, 28 → 17, 14, 17 ms/s, layout and style level; fights,
phone boss paint 144, 146 → 135, 141 ms/s (157 → 131, 135 paints a second), regular level; desktop boss 185 → 155
paints a second. Frames, the main thread, layers and texture memory level. No page errors.

**Batch 18 (landed).** Every infinite animation now animates transform and opacity only (`loops.test.mjs` scans the
sheets). A glow (the aim preview, a breach, the event cards' dots, the duel bar's edge, a
fuse chip, a lit skill, a contract's job mark, a part's next pip, an exposed mark, the tether, a lock's loss) is its
shadows on pseudo-elements cross-faded by opacity; a lit skill lets them past its clip (`overflow: clip` with a margin)
except while its just-ready sweep runs. A colour or background pulse (the memory pips, a charge about to blow, a waiting
file) is a copy over it faded by opacity. A sliding gradient (the duel bar's stripes, the hunt's dashes, the pager tile's
and a ping's sweep) is a layer a period wider slid by a transform inside a clip; NO CARRIER's snow jumps by a transform
to the same patches. Dashes (the puzzles' next mark, wires and deadlock ring, HOME's road) are `flowfx.mjs` pieces. A
brightness is a layer: the casing's lamps a dark one over the lamp and their glow a layer (`--glow`, saturate dropped),
frost and heat the texture at 0.75 with half its light added over it (`plus-lighter`) or two copies cross-faded, at
brightness 1 when held still; the Breaker pick's crack flash a brighter crack faded out over it. The pager's tray sweep
and chirp (one-shots) are as they were. Settings: the tether's breathing layer is gone with Tether glow off, Motion off
or minimal effects; the backdrop's layers hold still with Ambient motion off or subtle Screen effects. The protocol board's live trace (Loadout,
`silk-flow`) runs four times and rests: its dashes are screen pixels on a board stretched to any shape, so markup
alone can't place pieces (the designer's pick). **The act break:** every look is sampled once into
keyframes on one clock (a redraw's new node picks up where it was): the card's red, top line and glow (three sizes)
are layers' opacities; each word is four copies of its letters (sharp to 6 px blurred by text-shadow, added with
`plus-lighter`, mixed by variance), each letter spread by a transform; the refill's rows cross-fade their cells with two
blurred copies (drawn once, `.ab-ghost`), their bars sharp as they fill; the boss's bar thumps by `scaleY` with a
colour-dodge layer for its brightness; the bits fly by a transform. Matched against main frame by frame (frozen clock):
the strip within a few levels, the rows' wait and refill close (their bars' track and ticks now sharp while they wait).
Same day, ports alternated, the cleaner of two rounds, main → branch, main thread ms/s (frames a second): phone Map idle
75 → 73, rooms map idle 184 → 177, boss 958 (18.0) → 928 (18.6); the act break (byzantine, 7 s) 517 → 463, paint 112 → 48,
layout 48 → 2, style 66 → 110. Desktop Map 339 → 348 (noise), rooms map 466 → 439, boss 676 (8.6) → 670 (7.9), the act
break 510 → 466, paint 19 → 11. No page errors.

Not yet measured: breach and campaign, hubs and shops, co-op, the tutorial, the More sheet, a phone on its side.
