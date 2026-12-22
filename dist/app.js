// BLACKBOX browser shell: modules, command line, clock, save, sound.
import { metersOn, flowOn, FLOW, CONFIG, ABILITIES, LOADOUT, FAMILIES, BOSSES, xpToNext, spikeOf, SUBS, SUBCLASS, defaultSub, partGenesFor } from './data.mjs';
const FAMILY_NAMES = Object.fromEntries(Object.entries(FAMILIES).map(([k, f]) => [k, f.name]));
import { actNow, overflowHeld, selectEncounter, partKey, parse, validate, toIntent, hooks, stepCycle, keyMap, hackerOf, classOf, cycleLength, fresh, restore, command, advance, active, alive, part, intents, suggestions, idleRegen, tickServices, topUpCost, defender, maxSignal, inSync, packed, emit } from './combat.mjs';
import { unstick, stuckLine, STUCK_KEY } from './stuck.mjs';
import * as V from './view.mjs';
import { subPrompted, levelUpPreview, barKeys, hackerLevel as heroLevel, virusIntegrity, readyIn, spikeWord, wordAbility, BAR_KEYS } from './combat.mjs';
import { luCalm } from './levelup-view.mjs';
import { createLevelUpUi } from './levelup-ui.mjs';
import { createPaid, payOf, payLine, countSteps } from './paid.mjs';
import { STAMPS, RECEIPT, tallyOf } from './receipts.mjs';
import { PIECES } from './faction-gear.mjs';
import { SHAPES, render as ascii3d } from './ascii3d.mjs';
import { glyphMotion } from './protocol-glyphs.mjs';
import { glyph } from './glyphs.mjs';
import { createArt } from './virus-art.mjs';
import { createKeysFx, HEAVY, READY, bandAt, PACE, turnReadyAt, tooSoon as graceOn } from './keysfx.mjs';
import { createStage } from './stage.mjs';
import * as BFX from './boardfx.mjs';
import { syncMeter } from './meterfx.mjs';
import { codexPageMarkup, codexEntry } from './codex-view.mjs';
import { collectionPageMarkup, finds as findsLog } from './collection-view.mjs';
import { createFeel } from './feel.mjs';
import { DROP, dropRarity, TELL_KINDS, RESOLVE, BEAT, TOLL, TRAILER_RING } from './cues.mjs';
import { tellIntents } from './tells.mjs';
import { restartClass } from './restart.mjs';
import { createActBreak, actBreakMs, ACT_BREAK, ACT_END } from './actbreak.mjs';
import { actsOf, actInfo } from './acts.mjs';
import { placeOf, familyCues, runFloor } from './places.mjs';
import { THIN } from './fightmusic.mjs';
import { createShell } from './shell.mjs';
import { createScreenFx, screenState, screenFxCommand, SFX, boardFxOf, migrateEffects, levelOf } from './screenfx.mjs';
import { play, runSuggestions, nextActions, currentLocation, signalNow, crewWander } from './run.mjs';
import { tickNetwork, awayText } from './invasion.mjs';
import { consortiumOf, alertsOf } from './consortium.mjs';
import { nextPayIn, boardOpen, storyAt, openContracts, ready, title as titleOf } from './mail.mjs';
import { hubsOf, hubFound, hubTraceOf, FACTIONS } from './factions.mjs';
import { WARES } from './market.mjs';
import { logComms, commsOf, seeAll, markDone, pruneComms } from './comms.mjs';
import { nextTip, markSeen, settleTips, clickedTips, tourCount, skipTour, paceOf, CALM_MS, seenOf as tipSeen } from './tips.mjs';
import { createIntro } from './intro.mjs';
import { coldOpen } from './coldopen.mjs';
import * as SC from './scenes.mjs';
import { sceneMarkup } from './scenes-view.mjs';
import { portraitMarkup } from './portraits.mjs';
import { journalCardMarkup } from './journals-view.mjs';
import { playReel } from './jr-reel.mjs';
import { FOUND_BY } from './routine-finds.mjs';
import { JOURNAL_BY } from './journals.mjs';
import { powerOn, poweringOn } from './poweron.mjs';
import { aiNote, noteSeen } from './ainote.mjs';
import { warmGame } from './warm.mjs';
import { relockLeft } from './rogue.mjs';
import { createHitFx } from './hitfx.mjs';
import { flourishKey, FIN_LAND } from './abilitysound-all.mjs';
import { PICKED as SOUND_STYLE, hasSound } from './abilitysound.mjs';
import { createAbilityFx, keyFor, tickKey, recipeOf, originOf, idOfName, winningBreak, slowAt, SLOW, levelOf as afxLevel } from './abilityfx.mjs';
import { tierOf as masteryTier, masteryList, earnedTier, MASTERY } from './mastery.mjs';
import { plan as dmgPlan, queueAfter, absorbOf, armorFloat, missFloat } from './dmgfx.mjs';
import { warmLostMarkup, keptMarkup, foldMarkup, reconnectTip } from './recap.mjs';
import { WARM, warmOf, heldOf } from './visit.mjs';
import { researchRows } from './research.mjs';
import { createLash, shakeOf, SHAKE, hurtPower } from './lash.mjs';
import { createCalm } from './calm.mjs';
import { createChipFx, chipStrike, chipTheme, STRIKES, STRIKE_PLAN, flyHooks } from './chipfx.mjs';
import { ATTACKS, OWN_PLAN } from './virussound.mjs';
import { voices as voicesOf, todayOf } from './virusvoice.mjs';
import { online, listed, peopleOn } from './presence.mjs';
import { runnerFloor, runnerBadge } from './runners-view.mjs';
import { matesOf } from './crew.mjs';
import { tickPlay, newCharacter, isOpen, onEvent } from './progression.mjs';
import * as GO from './goals.mjs';
import * as FN from './finish.mjs';
import * as FP from './floorplan.mjs';
import * as AW from './away.mjs';
import { spawnRival, rivalOf, raceOf } from './rivals.mjs';
import { RUN_CARDS, dealCard } from './runcards.mjs';
import { roomsMarkup, roomsView, POP_MARK, fillClocks, popOf, pickRoom, closePop, stepPath, traceHop, packUi } from './floorplan-view.mjs';
import { createPuzzleFx, panelRoom, closePanel, openPanel, pzUi } from './puzzle-view.mjs';
import { PUZZLES } from './puzzles.mjs';
import { threadPanel, thUi, offerMarkup as thOfferMarkup } from './threads-view.mjs';
import { arcOfferMarkup } from './arcs-view.mjs';
import { PREVIEW, previewMarkup } from './quest-view.mjs';
import * as PV from './profile-view.mjs';
import { channelOf, muted as chanMuted, say as chanSay } from './channel.mjs';
import { setBanner, setPlan, handleOf } from './profile.mjs';
import { achById, rigNew, sawRig, sawRigOne, rigFresh } from './achievements.mjs';
import { districtOpen } from './casing.mjs';
import { DISTRICTS, DISTRICT_IDS } from './districts.mjs';
import { casingLook, decalMarkup, districtOf, propsLook, propMarkup, stickerSpot, stickerAt, propSpot, propAt, placeSticker, placeProp } from './casing.mjs';
import { promptLabel, cursorOf, bootOf, bootIds, BOOT_LOOKS, lookOpen } from './terminal.mjs';
import * as HOUSE from './house.mjs';
import * as BK from './bench-key.mjs';
import { DEMO, LINKS, endReady } from './demo.mjs';
import * as BU from './backup.mjs';
import * as TM from './telemetry.mjs';
import { markOnce } from './timeline.mjs';
import { askMarkup as tmAskMarkup, endMarkup as demoEndMarkup } from './demo-view.mjs';
import * as F from './form.mjs';
import * as PH from './phone-shell.mjs';
import { openSheet, closeSheet, sheetKey, sheetBody } from './sheet.mjs';
import { PARTS } from './parts.mjs';
import { installPrograms, programsOf, exceptionsOf, noteExceptions, rails as R_rails, cuesOf, live as programLive, wholeFight, benchRun as programBench, benching, benchable, BENCH_BUSY, routineOf as routineFor, focusBody, isBody, bodyName, startTest, testTrace, TEST_BUSY } from './routines.mjs';
import { testCardMarkup, foundCardMarkup } from './routines-view.mjs';
import { wireRoutines } from './routines-ui.mjs';
import { createCoop } from './coop-ui.mjs';
import { humansReady } from './coop.mjs';
import * as PG from './pager.mjs';
import { shownCount, tableTip, tableKind, bandOf, countOf, tableRows, TABLE } from './table.mjs';
import * as PGV from './pager-view.mjs';
import * as PI from './pings.mjs';
import { watchUpdate } from './update.mjs';
import { noCarrier, NC } from './nocarrier.mjs';
import * as UI from './uiscale.mjs';
import { playTravel } from './travelfx.mjs';
import { playRoomFx, VAULT } from './roomfx.mjs';
import { liftHold, playLift, depthHold, playDepth, stopWorld } from './worldfx.mjs';
import { depthOf as deepOf } from './depths.mjs';
import * as TS from './textspace.mjs';
import { hiddenNear } from './floors.mjs';
import { CUT, playBoot, stopBoot, capture as bootHold, bootLines, playCut, stopCut, leaving, playConnect, stopConnect, connecting, whenConnected, playHangup, stopHangup, hangingUp, whenHome, playReboot, rebootingNow, REBOOT, BOOT, BOOT_LOCK } from './bootfx.mjs';
// The hover tip's state (ttHide and the tips below). Declared up here: the first render, at boot, reads it
// (holdPopTip on a save that reloads inside a run), and a const below that is still uninitialised then.
const tt = { el: null, at: null, timer: 0, text: null, out: 0 };
let bootFor = null; // the fight the screen last booted into (go)
import { startTraffic } from './traffic.mjs';
import { watchPackets, shipOf } from './mapmotion.mjs';
import { postFound } from './scanner.mjs';
import { createScanner, postBanner, postOptions, postTerminalMarkup, POST } from './scanner-view.mjs';
import * as GX from './graphics.mjs';
import { runBorder } from './pickfx.mjs';
import { beginTutorial, submitTutorial, tickTutorial, continueTutorial, LESSONS, PRACTICE, PRACTICE_KEYS } from './tutorial.mjs';
import { researchTag, playResearchTag, RT, playSweep, SWEEP } from './callouts.mjs';
import * as DFX from './daemonfx.mjs';
import * as PROMPT from './prompt.mjs';
import * as LINE from './prompt-view.mjs';
import * as RUN from './runners.mjs';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
// The demo build (demo.mjs): its own save, and ?dev, ?bench and ?playtest do nothing.
const playtest = DEMO ? null : params.get('playtest');
// A test bench (bench.mjs, ?bench=<name>): its own save under blackbox-bench-<name>, developer mode on. The real save
// is never read, written or reset from a bench.
const { key: KEY, bench: BENCH } = BK.pageSave(location.search, DEMO);
if (!DEMO && params.has('flow')) { flowOn(); document.body.classList.add('flow'); } // continuous time on the fight board (data.mjs FLOW): set aside, only behind ?flow, never in the demo
if (!DEMO && params.has('buffer')) metersOn(); // ?buffer: the class meters (data.mjs METERS), on for this session; playtested and set aside (December 2026)
const DEV = !DEMO && (params.has('dev') || !!BENCH); // developer commands (and window.__bb, for tests)
// The bench itself (bench.mjs) loads only on a bench or with ?dev.
const BN = BENCH || DEV ? await import('./bench.mjs') : null;
if (BENCH) { const c = BK.benchCurve(location.search); if (c != null) CONFIG.powerPerLevel = c; } // ?curve=8: the level curve at 8% on this bench (bench.mjs)

// ---------- state ----------
let broken = null, warned = null; // a save that wouldn't load ({ text, at }), and the save warning up (saveWarn)
let campaign = load();
if (active(campaign) && (campaign.encounter.rooms || campaign.encounter.mode === 'breach')) campaign.encounter.autoPaused = false; // a room or breach fight reloaded waits for your first order, as it opened (restore pauses it)
migrateEffects(campaign); // the old Effects setting becomes its Screen effects level (screenfx.mjs)
GX.migrateGraphics(campaign); GX.applyAuto(campaign, F.isPhone()); // the Graphics settings; Auto reads the device (graphics.mjs)
{ let f = null; try { f = JSON.parse(sessionStorage.getItem(STUCK_KEY)); sessionStorage.removeItem(STUCK_KEY); } catch {} if (Array.isArray(f)) emit(campaign, 'info', stuckLine(f)); } // after Unstick's reload (stuck.mjs)
if (DEV) Object.defineProperty(window, '__bb', { get: () => campaign }); // dev only: the live state, for tests
// The scanner (scanner.mjs): its own clock, saved as it changes; the radio sits in the Listening Post's Tune window
// (render mounts it).
const scanner = createScanner({ state: () => campaign, changed: () => { save(); markDirty(); }, busy: () => active(campaign), sound: () => !!campaign.settings.sound, volume: () => V.volumesOf(campaign).radio, played: () => { if (hubSel === POST.id && hubShown()) { hubWin = 'tune'; markDirty(); } }, found: (loc) => { feel.numbers(); notice(`A numbers broadcast cuts through the radio chatter. It's coming from a LANTERN repeater on ${loc.name}.`); } });
if (DEV && scanner) window.__scan = scanner; // dev only: the needle and the strip, for tests
let module = playtest === 'story' ? 'mail' : playtest === 'rooms' ? 'rooms' : 'map';
let selected = null;
let mapSel = 'server';
let halfOf = null; // the invasion whose halfway the pager has told
let wasCooling = new Set(); // abilities on cooldown at the last render (the tray flashes the ones that come back)
const readyAt = new Map(); // when each one's flash plays (performance.now()), kept through a redraw
let readyVoiced = -1e9; // when the last key back's Glint was set to play: one a turn
let mapView = 'mine'; // the Map: 'mine' (your network) or 'consortium' (the merged servers)
let mailSel = null; // the open item on the Mail page: 'l<id>' a letter, 'j<id>' a contract
let logJr = { writer: null, read: null }; // the Ledger's Journals entry: the writer open, the entry being read (journals-view.mjs)
let codexSel = null, codexIdx = false, codexTab = 'codex', logSel = null, logFind = '', codexShut = false; // and its tab ('codex' or 'log', the Collection: collection-view.mjs) and the log's entry open; // the Codex tab: the entry open ('family:worm'), and the phone's index unfolded
let history = [];
let historyIndex = -1;
// The skill the prompt holds armed: its key plays its brew (view.mjs trayMarkup, brews.mjs).
let armedShown = null;
const armedNow = () => { const id = module === 'combat' ? armedSkill($('command-input').value) : null; return id && !readyIn(campaign, id) ? id : null; }; // a cooling key never reads armed
let suggestionList = [];
let suggestionIndex = -1;
// The Ghost off a fight (prompt.mjs complete): the completions, the column's pick, and the column Tab is walking.
let ghost = { list: [] }, ghostSel = 0, ghostCyc = null;
// The *Callouts*: the line a reply answers (run's own, off a fight); its notices go over the prompt as its answer.
let replyTo = null;
let noticeTimer = 0;
const roomsLater = {}; // half cleared and Mapped, waiting for the room map (textspace.mjs)
function roomsMoments() {
  const d = roomsLater.drawn, mp = roomsLater.mapped;
  delete roomsLater.drawn; delete roomsLater.mapped;
  if (d) afterDraw.push(() => { const x = TS.playDrawn(campaign, d.ids, d.vb); if (x) feel.say('ts-drawn', x.beats); });
  if (mp) afterDraw.push(() => setTimeout(() => { if (module !== 'rooms') return; const x = TS.playMapped(campaign); if (x) feel.say('ts-mapped', x.beats); }, d ? 2600 : 0));
}
let hiddenLater = null; // a hidden room that opened mid-fight: its Dotfile plays when you're back on the room map
// A hidden room's Dotfile, on the map about to be drawn: the room's card closes so it shows.
function hiddenFx(id) {
  if (!id || !canMove() || fxLevel() === 'minimal') return false;
  closePop(campaign);
  afterDraw.push(() => { const h = TS.playHidden(campaign, id); feel.say(h ? 'ts-hidden' : 'fresh', h?.beats || {}); });
  markDirty();
  return true;
}
let revealNote = null; // a hidden room that opened mid-fight: its line goes up when you're back on the room map
let dirty = true;
// The tick (frame) rests when nothing needs it every frame (tickBusy): a slow timer runs it instead, and markDirty(),
// input, a queued effect or the tab coming back wake it at once. loop: 0 running, 1 a frame asked for, 2 resting on
// the timer, 3 resting with the tab hidden (nothing runs, as a hidden tab's frames never did).
let loop = 0, restTimer = 0, awakeUntil = 0, scrolledAt = -1e9;
const AWAKE_MS = 1000; // after an input, the tick keeps every frame this long (the caret, the pop-ups, the page's answer)
// A scroll asks the tick for nothing, and while the page scrolls (and this long after) an input's wake keeps no frames:
// each frame the tick asks for steps the page's CSS animations on the main thread (style, layout, paint) under a
// scroll the compositor runs on its own.
const SCROLL_QUIET = 150;
function wakeTick(input = false) {
  if (input) { const t = performance.now(); awakeUntil = t + AWAKE_MS; if (t - scrolledAt < SCROLL_QUIET) return; } // mid-scroll (a wheel's steps): no frame
  if (loop < 2) return;
  clearTimeout(restTimer);
  loop = 1; last = chipLast = performance.now(); // the clocks count from the wake, as a running tick's would
  requestAnimationFrame(frame);
}
const afterDraw = []; // moments that play on the page just drawn (textspace.mjs): each fn() runs once after the next render
let liftRide = null; // a floor change waiting for its floor to be drawn: { held, from, to } (worldfx.mjs playLift)
function markDirty() { dirty = true; wakeTick(); return true; }
let archView = null; // archetype shown on the Loadout page (defaults to the equipped one)
let tk = null; // the Toolkit while it's open: { arch, pick: { id, from } } (skills-view.mjs toolkitMarkup)
let tkDrag = null; // what's being dragged in it: { id, from: a key's index or null, dropped }
let loadoutTab = 'skills'; // Loadout page: 'skills' (skills and talents, first), 'protocols', 'daemons' or 'program'
let systemTab = 'settings'; // Settings page (nav id 'system'): 'settings', or 'dev' with ?dev
let rigTab = 'achievements'; // Rig page: a view.mjs RIG_TABS key
let houseUi = { held: null, hover: null }; // Rig → House (house-view.mjs): the piece in hand, and where it would go
// A floor opened since the House last showed draws itself in once (the *Preview*). The save keeps the floors seen; an
// older save starts with every open floor seen.
function houseFresh() {
  const h = HOUSE.houseOf(campaign), open = HOUSE.floorsOpen(campaign).map((f) => f.id);
  if (!h.seenFloors) { h.seenFloors = open; save(); return; }
  const fresh = open.filter((id) => !h.seenFloors.includes(id));
  if (!fresh.length) return;
  h.seenFloors = open; save();
  if (!canMove()) return;
  houseUi.fresh = new Set(fresh);
  setTimeout(() => { delete houseUi.fresh; }, 2500); // drawn once: the next render is still
}
let casingSec = 'color'; // Rig → Casing's open section (casing-view.mjs CASING_SECS)
let achUi = { cat: 'summary', focus: null }; // the Achievements page (achievements-view.mjs): the category shown, an achievement to light
const pd = { id: null, anchor: null, el: null, scrim: null, tap: false, html: '', mine: false, timer: 0 }; // the Loadout's item datasheet popover (pdShow)
let pdTouch = 0; // when a touch last came down: the click after it is a tap

function load() {
  if (playtest === 'run') {
    const s = fresh();
    command(s, `developer location ${['ransomware', 'worm', 'ghostroot'].includes(params.get('family')) ? params.get('family') : 'ransomware'}`);
    if (params.get('template')) s.locations[0].template = params.get('template');
    if (params.get('depth')) s.locations[0].depth = Number(params.get('depth')) || 1;
    play(s, 'connect ' + s.locations[0].id);
    return s;
  }
  // From the content editor: a transmission on a test save (editor.html, "Play from here"), over the map.
  if (playtest === 'scene') {
    const s = fresh();
    s.tutorialCompleted = true;
    s.profile = { handle: params.get('handle') || 'tester', pwLen: 6, since: Date.now() };
    newCharacter(s);
    SC.replay(s, params.get('id'));
    return s;
  }
  // From the content editor: a test save at a story beat (editor.html, "Play from here").
  if (playtest === 'story') {
    const s = fresh();
    s.tutorialCompleted = true;
    s.profile = { handle: params.get('handle') || 'tester', pwLen: 6, since: Date.now() };
    storyAt(s, params.get('beat'));
    return s;
  }
  // The rooms playtest (floorplan.mjs, GAME_RULES.md "Developer tools"): one server as a room graph, on a fresh character that is
  // never saved. ?playtest=rooms&class=…&level=…&kind=Mailhub|Relay|Mirror|Archive|Lab&seed=…&size=small|medium|large
  // &boss=a|b|c&hunter=patrol|track&author=…&sub=…&rival=…. The clocks run ten times as fast.
  if (playtest === 'rooms') {
    const s = fresh();
    s.rng = newRng();
    s.tutorialCompleted = true;
    s.profile = { handle: params.get('handle') || 'tester', pwLen: 6, since: Date.now() };
    const cls = ['breaker', 'bastion', 'infiltrator', 'operator'].includes(params.get('class') || params.get('cls')) ? params.get('class') || params.get('cls') : 'breaker';
    const lv = Math.max(1, Math.min(50, Number(params.get('level')) || 10));
    const kind = FP.KIND_IDS.find((k) => k.toLowerCase() === String(params.get('kind') || '').toLowerCase()) || 'Mailhub';
    const size = ['small', 'medium', 'large'].includes(params.get('size')) ? params.get('size') : 'medium';
    const seed = Number(params.get('seed')) || (newRng() % 100000) + 1;
    FP.outfit(s, { cls, level: lv, sub: params.get('sub') || params.get('subclass'), gearSeed: seed });
    FP.startRooms(s, { seed, size, kind, level: lv, floor: Math.max(1, Number(params.get('floor')) || 2), author: params.get('author') || null, hunter: ['patrol', 'track'].includes(params.get('hunter')) ? params.get('hunter') : null, boss: params.get('boss') || 'a', speed: 10 });
    const pz = FP.isPuzzle(params.get('puzzle')) ? FP.addPuzzles(s.rooms.graph, [params.get('puzzle')], seed)[0] : null; // &puzzle=<kind>: its room, and you in it
    FP.connect(s);
    if (pz) { s.rooms.at = FP.neighbours(s.rooms.graph, pz.id)[0]; s.rooms.visit.walked[s.rooms.at] = true; FP.go(s, pz.id); }
    if (params.has('seen')) for (const id of Object.keys(s.rooms.graph.rooms)) s.rooms.seen[id] = 'kind'; // &seen: every room discovered
    if (params.has('rival')) spawnRival(s, seed, params.get('rival')); // &rival=<handle> (or any): a rival this visit (rivals.mjs)
    if (RUN_CARDS[params.get('card')]) dealCard(s, params.get('card'), seed); // &card=surge|escort|pack|vault: a run card this visit (runcards.mjs)
    return s;
  }
  if (playtest) {
    const s = fresh();
    if (['breaker', 'bastion', 'infiltrator', 'operator'].includes(params.get('cls'))) s.loadout.archetype = params.get('cls'); // ?playtest=cryptjack&cls=infiltrator
    const lv = Number(params.get('level')); // ?playtest=random&level=12: that level, and the virus at it (tells scale with it)
    if (lv >= 1 && lv <= 50) s.hackers = { [s.loadout.archetype]: { level: lv, xp: 0 } };
    if (lv >= SUBCLASS.from) { const sub = params.get('sub'); s.loadout.sub = { [s.loadout.archetype]: SUBS[sub]?.cls === s.loadout.archetype ? sub : defaultSub(s.loadout.archetype) }; } // a playtest picks its subclass (&sub=, else the class's default)
    // ?playtest=random&level=12&family=ransomware&seed=2: that family, that seed (a Mutex, a Lockbox, a Mirror on the board)
    const fam = params.get('family'), seed = Number(params.get('seed')) >>> 0;
    s.metAll = true; // a playtest plays a veteran: the parts roll (parts.mjs) brings its whole mix, as the measurement does
    // ?playtest=part:<id> (docs/parts-plan.md): a fight with that basic or third part, at the level it opens (or &level=).
    // part:<id>.exe: its .exe build (exe.mjs).
    const exeOn = /\.exe$/.test(playtest), pid = playtest.startsWith('part:') ? playtest.slice(5).replace(/\.exe$/, '') : null, home = pid && Object.entries(FAMILIES).find(([, f]) => f.parts.some((x) => x.id === pid));
    if (home) { const spec = home[1].parts.find((x) => x.id === pid), L = lv >= 1 && lv <= 50 ? lv : Math.max(spec.from || 1, 3); s.hackers = { [s.loadout.archetype]: { level: L, xp: 0 } }; selectEncounter(s, 'random', seed || 1, { level: L, family: home[0], mutation: null, ...(exeOn ? { exe: [pid] } : {}), ...(spec.pool === 'third' ? { genes: partGenesFor(home[0], spec, L), basic: 'pulse' } : { basic: pid }) }); }
    // ?playtest=fx (abilityfx-playtest.mjs): the ability effects playtest, on a three-part fight (&family=, &seed=, &level=).
    else if (playtest === 'fx') { const L = lv >= 1 && lv <= 50 ? lv : 12; s.hackers = { [s.loadout.archetype]: { level: L, xp: 0 } }; if (/^[a-z ]+$/.test(params.get('crew') || '')) play(s, `crew sim ${params.get('crew')}`); selectEncounter(s, 'random', seed || 8, { level: L, family: /^[a-z]+$/.test(fam || '') ? fam : 'ransomware', mutation: null }); } // &crew=<class>: a crewmate in the crew window, to fire theirs
    // ?playtest=boss:<id> (BOSSES: resident, repoman, choir…): that boss at &level= (10 by default), &family= for the Resident,
    // geared for it (&cls=, &sub=). The event bosses fight at home, the rest on your Integrity in a Core, as in the game.
    else if (playtest.startsWith('boss:') && BOSSES[playtest.slice(5)]) {
      const id = playtest.slice(5), B = BOSSES[id], L = lv >= 1 && lv <= 50 ? lv : Math.max(10, B.floor || 0), family = /^[a-z]+$/.test(fam || '') ? fam : B.family || 'worm';
      FP.outfit(s, { cls: s.loadout.archetype, level: L, sub: params.get('sub'), gearSeed: seed || 1 }); // geared for its level, as the measurement plays it
      if (['repoman', 'choir'].includes(id)) selectEncounter(s, 'random', seed || 1, { level: L, family, name: B.name, boss: id, mutation: null, quiet: true });
      else { command(s, `developer location ${family}`); s.run = { loc: s.locations?.at(-1)?.id || 'sim', cwd: '/core', integrity: maxSignal(s), max: maxSignal(s), pack: [], visited: ['/'] }; selectEncounter(s, 'random', seed || 1, { mode: 'run', room: '/core', level: L, zone: true, wild: 'lair', family, boss: id, strain: B.strain || null, mutation: null, name: B.name }); }
    }
    else if (playtest === 'random' && (fam || seed)) selectEncounter(s, 'random', seed || 1, { ...(lv >= 1 && lv <= 50 ? { level: lv } : {}), ...(/^[a-z]+$/.test(fam || '') ? { family: fam } : {}), mutation: null });
    else command(s, `encounter ${/^[a-z]+$/.test(playtest) ? playtest : 'cryptjack'}`); // any fixture or strain
    if (!s.encounter) command(s, 'encounter cryptjack');
    command(s, 'engage');
    s.encounter.paused = true;
    return s;
  }
  let text = null;
  try {
    text = localStorage.getItem(KEY);
    const raw = JSON.parse(text);
    const s = restore(raw);
    if (!raw) { s.rng = newRng(); s.netSeed = newRng() || 1; if (!BENCH) newCharacter(s); } // what opens when (progression.mjs); crits and drops differ from game to game, and every network has its own signature (network.mjs)
    // A bench with no save yet, opened as ?bench=<name>&as=<subclass|class>&level=<n>: that character, ready (bench.mjs).
    // ?bench=arena: the Arena's bench, built as &as at &level (a subclass at 10 if none), again whenever they change (bench.mjs arenaBuild).
    const as = BENCH === 'arena' ? BN.arenaBuild(s, raw, params.get('as'), params.get('level')) : params.get('as');
    if (as && (!raw || BENCH === 'arena') && BENCH) BN.benchCommand(s, `bench ${as} ${Number(params.get('level')) || 10}`, { bench: BENCH });
    return s;
  } catch {
    const s = fresh();
    s.rng = newRng();
    s.netSeed = newRng() || 1;
    if (text == null) { if (!BENCH) newCharacter(s); } // no save (or no storage): a new character
    else { broken = { text, at: BU.keepBroken(localStorage, KEY, text) }; saveWarn('broken'); } // kept aside before anything saves over it
    return s;
  }
}
// A save at risk, said once and left standing (backup.mjs saveWarnMarkup): a save that wouldn't load, or a browser
// that won't keep one (itch's frame under blocked third-party storage, a private window).
function saveWarn(kind) {
  if (warned === kind || playtest) return;
  warned = kind;
  const el = document.getElementById('save-warn') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'save-warn', className: 'notice bad save-warn' }));
  el.setAttribute('role', 'status');
  el.innerHTML = BU.saveWarnMarkup(kind);
  el.hidden = false;
}
function store(text) {
  try { localStorage.setItem(KEY, text); return true; } catch { saveWarn('blocked'); return false; } // storage unavailable: play continues unsaved, and says so
}
function newRng() { return (Math.random() * 2 ** 32) >>> 0; }
// A co-op guest (coop.mjs, docs/coop.md): while the host is on a run, the page shows the guest's view of the host's world
// (campaign) and keeps the guest's own save here. Saving always writes the real save, never the view.
let realSave = null;
const own = () => realSave || testHold || campaign;
// A practice fight (Test on the Program page): the real save waits here while a copy plays (startTestFight).
let testHold = null;
let programUi = null; // the Program page (routines-ui.mjs), kept alive across redraws
let coop = null; // the Co-op panel and session (coop-ui.mjs), with ?dev: set up below, once the page's functions exist
let saveTimer = 0, swapping = false; // swapping: an imported save is going in, and the page reloads onto it
function save() {
  if (playtest || swapping) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    store(JSON.stringify(own()));
  }, 250);
}

// Closing the tab saves at once: nothing in flight is lost (or undone) with the page.
addEventListener('pagehide', () => { tmClose(); if (playtest || swapping) return; clearTimeout(saveTimer); store(JSON.stringify(own())); });

// ---------- the save as a file, feedback, the demo (backup.mjs, telemetry.mjs, demo-view.mjs) ----------
let importing = null; // a save read from a file, waiting for Load it on the Settings page
function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function pickSave() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.addEventListener('change', () => {
    const f = input.files?.[0];
    if (!f) return;
    f.text().then((text) => {
      const r = BU.readSave(text);
      if (!r.ok) { importing = null; notice(r.why, true); } else importing = r;
      go('system');
    });
  });
  input.click();
}
function feedback() {
  download(BU.reportName(own()), JSON.stringify(BU.reportOf(own(), { browser: navigator.userAgent, screen: `${screen.width}×${screen.height} @${devicePixelRatio}x, window ${innerWidth}×${innerHeight}` })));
  if (LINKS.discord) open(LINKS.discord, '_blank', 'noopener'); else notice('Report downloaded. The Discord isn\'t linked yet.');
}
function backupClick(what) {
  feel.key('click');
  if (what === 'export') return download(BU.exportName(own()), BU.exportText(own()));
  if (what === 'broken' && broken) return download(BU.brokenName(), broken.text);
  if (what === 'warn-x') { const el = document.getElementById('save-warn'); if (el) el.hidden = true; return; }
  if (what === 'import') return pickSave();
  if (what === 'feedback') return feedback();
  if (what === 'cancel') { importing = null; return markDirty(); }
  if (what === 'load' && importing) {
    swapping = true; clearTimeout(saveTimer);
    try { localStorage.setItem(KEY, JSON.stringify(importing.raw)); } catch { swapping = false; return notice('The browser refused the save (its storage is full or blocked).', true); }
    return location.reload();
  }
  if (what === 'telemetry') { TM.setTelemetry(campaign, !TM.isOn(campaign)); if (TM.isOn(campaign)) TM.track(campaign, 'start'); save(); return markDirty(); }
}
// Telemetry's sends: when the queue fills, and as the page hides (a beacon survives the page closing).
const tmStart = campaign.pace?.ms || 0;
function tmSend() {
  const b = TM.drain(campaign);
  if (!b || !LINKS.telemetry) return;
  const body = new Blob([JSON.stringify(b)], { type: 'text/plain' }); // plain text: no preflight
  try { if (navigator.sendBeacon?.(LINKS.telemetry, body)) return; } catch { /* fall through */ }
  fetch(LINKS.telemetry, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {});
}
function tmClose() { if (!TM.isOn(campaign)) return; TM.track(campaign, 'close', { len: Math.round((campaign.pace?.ms || 0) - tmStart), screen: module }); tmSend(); }
addEventListener('visibilitychange', () => { if (document.hidden) tmSend(); });
hooks.fightOver = (s, e, result, hp) => { if (s === campaign) TM.bossOver(s, e, result, hp); };
if (TM.isOn(campaign)) TM.track(campaign, 'start');
// The demo's question (after your first jack out, once the screen is calm) and its end card (ends play).
let tmAskDue = false;
function demoCard(cls, html) {
  document.querySelector(`.${cls}-wrap`)?.remove();
  const el = document.createElement('div');
  el.className = `demo-wrap ${cls}-wrap`;
  el.innerHTML = html;
  document.body.append(el);
  return el;
}
function tmAsk() {
  if (!tmAskDue || !TM.askable(campaign) || active(campaign) || ended || introOn || connecting() || !$('tip').hidden || document.querySelector('.tm-ask-wrap')) return;
  tmAskDue = false;
  const el = demoCard('tm-ask', tmAskMarkup());
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tm]');
    if (!b) return;
    TM.setTelemetry(campaign, b.dataset.tm === 'yes');
    if (TM.isOn(campaign)) TM.track(campaign, 'start');
    el.remove(); feel.key('click'); save(); markDirty();
  });
}
// The end card (D8) waits until the last delivery's gain card, its pick, the finish card and any transmission are
// done (demo.mjs endReady), then a breath; a reload with the demo done opens on it at once. Once it is up the game
// stops: no frames (so no pings, invasions or retainer), no sound, no keys.
let demoUp = false, demoDue = 0;
function demoEnd(now = false) {
  if (demoUp || !endReady(campaign, { gain: gainOpen() }) || introOn || active(campaign)) return;
  if (now) return demoOpen();
  if (!demoDue) demoDue = setTimeout(() => { demoDue = 0; if (!demoUp && endReady(campaign, { gain: gainOpen() }) && !introOn && !active(campaign)) demoOpen(); else markDirty(); }, 1500);
}
function demoOpen() {
  demoUp = true;
  const el = demoCard('demo-end', demoEndMarkup(campaign));
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-backup]'); if (b) backupClick(b.dataset.backup); });
  $('tip').hidden = true;
  feel.ambience(false); feel.soundtrack({ on: false }); feel.places({ on: false }); feel.volumes({ master: 0 });
}
// The demo ends (D8) once the last floor's chain is delivered and CENTRIFUGE's transmissions are heard (wick's goodbye
// goes to the end card; scenes.mjs).
function demoFinish() {
  if (!DEMO || campaign.demoDone || !campaign.arcs?.[DEMO.floor]?.done) return;
  const sc = campaign.scenes;
  if ([sc?.now, ...(sc?.queue || [])].some((q) => q?.id?.startsWith('centrifuge'))) return; // still to play
  campaign.demoDone = Date.now(); markOnce(campaign, 'end'); TM.track(campaign, 'done'); tmSend(); save(); markDirty(); // the end card follows on render (demoEnd)
}
// While the end card is up, the game takes no keys.
addEventListener('keydown', (e) => { if (demoUp && !e.target.closest?.('.demo-end')) { e.preventDefault(); e.stopPropagation(); } }, true);

const shown = () => campaign;

// ---------- art ----------
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const canMove = () => campaign.settings.motion && !reducedMotion.matches;
// How much moves on the fight board (System: Screen effects, which sets it). One visual per event, on the thing it's
// about, and nothing on the board ever shifts or shakes:
//   calm (subtle, medium): the number and the bar say how much, the shooter's avatar lunge says who, the
//     part's name flashes; crew hits are quieter than yours. Breaks, wins and big hurts stay big.
//   full (bold): also the impact burst in the Now cell, sparks, the whole row flashing, a punch on the virus.
//   minimal (off): numbers and bars only.
const fxLevel = () => boardFxOf(campaign); // one setting: Screen effects off is minimal, subtle and medium calm, bold full
// Hit effects (hitfx.mjs): when a command lands, it lands on the part's own cell in the shooter's
// colour (flash, slash, a bright jolt that never moves it); a crit slashes twice; a miss dims it; a broken chit flashes it white.
const gfx = () => GX.graphicsOf(campaign); // the Graphics settings (graphics.mjs)
const hitfx = createHitFx(document.getElementById('board'), { canMove: () => canMove(), dissolveMode: () => gfx().dissolve });
const partRow = (id) => document.querySelector(`#board .bpart[data-target="${CSS.escape(id)}"]`);
const initials = (h) => (h || '').replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || 'YO'; // as on the board (view.mjs)
// Only commands: burns, helpers and other ticks ("Inject: …") don't strike. Crack's chits do.
const ticked = (e) => !e.absorbed && /^[A-Z][\w-]*( [A-Z][\w-]*)*: /.test(e.message) && !e.message.startsWith('Crack: '); // absorbed: your command's own hit on a ◆ (it names the skill)
// Ability effects (abilityfx.mjs): every ability you fire plays its own effect (Ban's hammer, Inject's burn, Ping's
// waves, Crack shattering a ◆, Firewall's bricks on your bar), from its key in the tray however it was fired (from your
// bar when that key isn't on screen; a crewmate's from their bar in the crew window, in their violet), landing as its
// number does; it takes the strike's place on that part. Screen
// effects subtle or medium: lighter; off or Motion off: none (the strike's own rules).
const abilityfx = createAbilityFx(document.getElementById('board'), { canMove: () => canMove(), level: () => fxLevel() });
startTraffic(() => (module === 'rooms' && campaign.rooms && canMove() && fxLevel() !== 'minimal' ? campaign : null)); // the server's own traffic on the room map (traffic.mjs)
// The class a shooter plays: yours, or a crewmate's (crew.mjs), for key 1's name (Bash, Ban, Poke, Ping).
const shooterClass = (who) => { if (!who) return classOf(campaign); const m = matesOf(campaign).find((x) => x.who === who); return m ? classOf(m) : null; }; // matesOf: the crewmates' own states
// The plain strike on a part (hitfx.mjs), for a hit no ability effect took.
// Its mastery tier (mastery.mjs): yours plays at the tier you chose for it (default the highest you've reached); a
// crewmate's at tier 1.
const afxTier = (e, id) => (e.who || !id ? 1 : masteryTier(campaign, classOf(campaign), id));
const plainStrike = (e, result) => () => calmFx.strike({ result }) && hitfx.strike(partRow(e.target), { who: e.who || 'you', initials: initials(e.who || campaign.profile?.handle || 'you'), kind: e.who ? 'crew' : 'you', result, word: e.resisted ? 'RESISTED' : 'MISS' });
// Every command fired in a batch (combat.mjs resolved) with an effect to play: what it set off follows it, up to the
// next one (its hits, its marks, its interrupt). How it went is its result: a miss plays its effect going on through (and
// the strike's MISS still says it); a crit, a hit spent on ◆, or a hit. marks: the statuses it cashed in (combat.mjs
// damage marks; Hooked: its +6 landing). A crewmate's heal or shield is on their bar, not yours.
const afxResults = (after) => {
  const out = {}, rank = { miss: 0, hit: 1, chit: 2, crit: 3 };
  for (const x of after) {
    const r = x.type === 'miss' ? 'miss' : x.type === 'damage' ? (x.crit ? 'crit' : 'hit') : x.type === 'armor' ? (x.absorbed ? 'chit' : 'hit') : null;
    if (r && x.target && !(rank[out[x.target]] >= rank[r])) out[x.target] = r;
  }
  return out;
};
const allResult = (rs) => { const v = Object.values(rs); return v.every((r) => r === 'miss') ? 'miss' : v.includes('crit') ? 'crit' : v.every((r) => r === 'chit' || r === 'miss') ? 'chit' : 'hit'; };
function afxCommands(events) {
  const out = [];
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    if (e.type !== 'resolved' || !e.ability) continue;
    const after = [];
    for (let j = i + 1; j < events.length && events[j].type !== 'resolved'; j++) if ((events[j].who || '') === (e.who || '')) after.push(events[j]);
    const missed = after.some((x) => x.type === 'miss');
    const key = keyFor(e.ability, shooterClass(e.who)), R = recipeOf(key);
    if (!R || (R.on === 'you' && e.who)) continue;
    const tgt = e.target || after.find((x) => x.target && ['damage', 'armor', 'interrupt', 'cut', 'status', 'blocked', 'miss'].includes(x.type))?.target || null;
    if (R.on !== 'you' && !tgt && R.motion !== 'all') continue;
    const mine = after.filter((x) => x.target === tgt && (x.type === 'damage' || x.type === 'armor'));
    const result = missed ? 'miss' : mine.some((x) => x.crit) ? 'crit' : mine.some((x) => x.type === 'armor' && x.absorbed) ? 'chit' : 'hit';
    const marks = [...new Set(mine.flatMap((x) => x.marks || []))];
    // On every part (Fork Bomb, Failover…): how it went on each; it missed only if it missed them all.
    const results = R.motion === 'all' ? afxResults(after) : null;
    const brokeOn = R.motion === 'all' && after.some((x) => x.broke != null) ? after.reduce((m, x) => (x.broke ? { ...m, [x.target]: (m[x.target] || 0) + x.broke } : m), {}) : null; // ◆ each part lost (Fork Bomb)
    const broke = mine.some((x) => x.broke != null) ? mine.reduce((n, x) => n + (x.broke || 0), 0) : null; // ◆ it broke (Crack)
    if (tgt && after.some((x) => x.type === 'damage' && x.via === 'Hook' && x.target === tgt)) marks.push('hooked');
    const pm = (tgt && part(campaign, tgt)?.max) || 50, dealt = mine.reduce((n, x) => n + (x.type === 'damage' ? x.amount || 0 : 0), 0);
    const origin = originOf(e); // its key in the tray, however it was fired (your bar when the key isn't on screen); a crewmate's: their bar
    // What its own sound speaks for (abilitysound.mjs): its hits, its miss, what it puts on, cuts or heals. Never a tick's.
    const covers = after.filter((x) => !ticked(x) && (mine.includes(x) || x.type === 'miss' || (x.type === 'status' && x.mark) || ((x.type === 'interrupt' || x.type === 'cut') && x.target === tgt) || (x.type === 'heal' && !x.target && R.on === 'you') || (R.motion === 'all' && (x.type === 'damage' || x.type === 'armor'))));
    out.push({ e, key, R, tgt, mine, covers, result: results && Object.keys(results).length ? allResult(results) : result, results, brokeOn, marks, broke, origin, landEvt: mine[0] || after.find((x) => x.target === tgt) || e, power: dealt ? Math.min(1, (dealt * (campaign.encounter?.crewK || 1)) / pm) : 0.3 }); // a crew's tougher parts don't make your hits read smaller (crew.mjs crewK)
  }
  return out;
}
const afxRow = (c) => (c.R.on === 'you' ? null : c.tgt ? partRow(c.tgt) : document.querySelector('#board .bpart'));
// How long a batch's numbers wait for its first command's effect to travel from its key and land (ms): its numbers,
// its bars and its strikes start then, so the effect is seen all the way from the tray and still lands with its number.
function afxLead(events) {
  if (module !== 'combat' || fxLevel() === 'minimal' || !afxLevel({ level: fxLevel(), motion: canMove() })) return 0;
  const c = afxCommands(events)[0];
  if (!c) return 0;
  const plan = abilityfx.plan(c.key, afxRow(c), { origin: c.origin, ability: c.e.ability, who: c.e.who || null, kind: c.e.who ? 'crew' : 'you', tier: afxTier(c.e, c.e.ability), power: c.power, crit: c.result === 'crit', result: c.result, results: c.results, brokeOn: c.brokeOn, marks: c.marks, broke: c.broke }); // a crit's swing draws back first: its numbers wait for that too
  return plan ? Math.min(600, Math.round(plan.impact)) : 0;
}
// An ability's own sound (abilitysound.mjs), timed to its effect (p: its plan as played, else none: contact on the
// number's beat, in `land` ms). A crewmate's is quieter and at tier 1. With none to play, its result's voice.
function abilitySound(c, p, land) {
  const shift = p ? land - p.impact : land, cut = Math.min(0, shift); // when its effect starts; cut: already under way
  const plan = p ? { travel: Math.max(0, p.travel + cut), hold: p.hold, impact: Math.max(0, p.impact + cut), stop: p.stop } : null;
  if (feel.ability(c.key, plan, { result: c.result, power: c.power, tier: afxTier(c.e, c.e.ability), gain: c.e.who ? CREW_GAIN : 1 }, Math.max(0, shift))) return;
  feel.say(c.result === 'miss' ? 'miss' : c.result === 'chit' ? 'chit' : c.result === 'crit' ? 'crit' : c.mine.length ? 'hit' : c.R.on === 'you' ? 'buff' : 'mark', { amount: c.mine.reduce((n, x) => n + (x.amount || 0), 0) || 12, share: c.power }, land);
}
const CREW_GAIN = 0.5, CREW_VOICES = 2, SAME_BEAT = 120; // a crewmate's: half as loud, two a batch, none on your beat (ms)
// The commands in a batch that play their own sound, and the events those speak for (their voices stay quiet). Yours
// always; a crewmate's unless it lands on your beat or two of theirs already sound.
function abilityVoices(cmds, delayOf) {
  const voiced = new Set();
  if (module !== 'combat' || !feel.abilityOn()) return voiced;
  const yours = cmds.filter((c) => !c.e.who).map((c) => delayOf(c.landEvt));
  let crew = 0;
  for (const c of cmds) {
    const land = delayOf(c.landEvt);
    c.sounds = hasSound(SOUND_STYLE, c.key) && (!c.e.who || (crew < CREW_VOICES && !yours.some((t) => Math.abs(t - land) < SAME_BEAT) && !!++crew));
    if (c.sounds) for (const x of c.covers) voiced.add(x);
  }
  return voiced;
}
const PULSES = new Set(['deploy:tick', 'hook:tick']);
function strikes(events, delayOf = () => 0) {
  const cmds = module === 'combat' ? afxCommands(events) : [], voiced = abilityVoices(cmds, delayOf);
  if (module !== 'combat') return voiced;
  if (fxLevel() === 'minimal') { for (const c of cmds) if (c.sounds) pendingStrikes.push(() => abilitySound(c, null, delayOf(c.landEvt))); return voiced; } // no effect to time it: on the number's beat
  const hits = new Map(); // who>part → the strongest result this batch
  const rank = { miss: 0, hit: 1, crit: 2, chit: 3 };
  const afxOn = !!afxLevel({ level: fxLevel(), motion: canMove() });
  const taken = new Map(); // who>part → its ability effect's fallback (the strike, if the effect can't play)
  const ticks = new Set();
  // A burn's tick: a small flicker where it burns (no travel). A helper's hit and Hooked's extra hit: a pulse there.
  for (const e of afxOn ? events : []) {
    const tk = tickKey(e);
    if (!tk || !e.target || ticks.has(tk + '>' + e.target)) continue;
    ticks.add(tk + '>' + e.target);
    const land = delayOf(e);
    pendingStrikes.push(() => { const r = partRow(e.target), o = calmFx.afx(r, { origin: 'here', pulse: PULSES.has(tk), kind: e.who ? 'crew' : 'you', landIn: land, tier: afxTier(e, idOfName(e.via)), marks: e.marks || [], left: e.left ?? null }); if (o) calmFx.played(abilityfx.play(tk, r, o), o); }); // calm.mjs: a burn's flicker shows only its number
  }
  for (const c of cmds) {
    const { e, key, tgt, mine, result, marks } = c, land = delayOf(c.landEvt);
    if (!afxOn) { if (c.sounds) pendingStrikes.push(() => abilitySound(c, null, land)); continue; }
    const strike = mine.length && tgt ? plainStrike(mine[0], result) : null;
    if (tgt) taken.set((e.who || 'you') + '>' + tgt, strike);
    pendingStrikes.push(() => {
      const row = afxRow(c);
      // calm.mjs: a small hit, or a third effect in flight, shows only its number; the program's small ones play calm.
      const o = calmFx.afx(row, { power: c.power, crit: result === 'crit', result, results: c.results, brokeOn: c.brokeOn, marks, broke: c.broke, kind: e.who ? 'crew' : 'you', origin: c.origin, ability: e.ability, who: e.who || null, landIn: land, tier: afxTier(e, e.ability), onImpact: row ? () => { hitfx.jolt(row, result); if (!e.who && tgt && (result === 'hit' || result === 'crit') && calmFx.recoil(tgt, result, { share: c.power, stop: played?.stop || 0 })) art.hit(tgt, result, { share: c.power, stop: played?.stop || 0, contact: true }); } : null }); // the picture's Recoil on contact
      if (!o) { if (c.sounds) abilitySound(c, null, land); return; }
      const played = abilityfx.play(key, row, o);
      calmFx.played(played, o);
      if (!played && strike) later(land, strike); // no room for it: the strike, on the number's beat
      if (c.sounds) abilitySound(c, played || null, land);
    });
  }
  for (const e of events) {
    const result = e.type === 'damage' ? (e.crit ? 'crit' : 'hit') : e.type === 'miss' ? 'miss' : e.type === 'armor' ? 'chit' : null;
    if (!result || !e.target || ticked(e)) continue;
    const key = (e.who || 'you') + '>' + e.target, was = hits.get(key);
    if (!was || rank[result] > rank[was.result]) hits.set(key, { e, result });
  }
  // Played once the board has redrawn (rows can shift as commands change), from render().
  // Each lands with its own number (dmgfx.mjs: a cycle's hits come one after another).
  for (const [key, { e, result }] of hits) {
    if (result !== 'miss' && taken.has(key)) continue; // its ability effect plays there instead
    pendingStrikes.push(() => later(delayOf(e), plainStrike(e, result)));
  }
  return voiced;
}
const later = (ms, f) => (ms > 0 ? setTimeout(f, ms) : f());
// The break that wins the fight sounds your class's flourish (its subclass's, once you've picked one) over the break's own
// voice, as it slows (abilitysound-all.mjs flourishes).
const winSound = () => { const cls = classOf(campaign), sub = heroLevel(campaign, cls) >= SUBCLASS.from ? campaign.loadout?.sub?.[cls] : null; feel.ability(flourishKey(cls, sub), { travel: 0, impact: FIN_LAND[cls] || 0 }, {}); };
let pendingStrikes = [];
const DISSOLVE_MS = 1000; // a broken part's last moment on the board
// The spoils card waits for the last broken part to finish dissolving (the winning break's slow motion stretches it).
let dyingUntil = 0;
let winLands = 0; // when a won fight's winning number lands (performance.now ms): the board holds as it was until then
const SLOW_LOST = 350; // about what slowmo (abilityfx.mjs SLOW) adds to the dissolve under it
function whenStill(fn) { const left = dyingUntil - Date.now(); if (left > 0) setTimeout(() => whenStill(fn), left + 100); else fn(); }
const cutTo = (fn, cut) => (cut ? fn() : whenStill(fn)); // cut: a boss's spoils come up in its Blackout without waiting for the dissolve

// The floor's stage in the render (stage.mjs): the fight's floor, as its palette is up (screenFx sets stageFloor).
let stageFloor = null;
const stage = createStage({ getFloor: () => (active(shown()) || document.body.classList.contains('fight-over') ? stageFloor : null), canMove: () => canMove() });
const art = createArt({
  stage,
  getState: shown,
  canMove: () => canMove(),
  rate: () => gfx().virus, // full, slow or still (graphics.mjs)
  breakout: () => fxLevel() !== 'minimal', // an attack strikes out of the render's window (Screen effects on)
  getSelected: () => selected,
  getNowSources: () => {
    const s = shown();
    return new Set(active(s) ? intents(s, 1).filter((i) => !i.hidden).map((i) => i.source) : []);
  },
});
art.attach($('virus-canvas'));
// The Codex tab's art: the fight board's renderer on a sample virus of the entry (codex.mjs sampleOf), standing still.
let codexArtVirus = null;
const codexArt = createArt({
  getState: () => (codexArtVirus ? { encounter: { virus: codexArtVirus, phase: 'idle', paused: true, cycle: 2 } } : null),
  canMove: () => false,
  still: true,
  getSelected: () => null,
  getNowSources: () => new Set(),
});
// After the Codex page draws: its art on the new canvas, and focus back on the row (or the fold) that had it.
function codexDrawn(focusKey) {
  const c = $('cx-canvas');
  if (c) { codexArtVirus = codexEntry(campaign, c.closest('[data-entry]')?.dataset.entry)?.art || null; codexArt.attach(c); }
  if (focusKey && !document.activeElement?.closest?.('[data-codex], [data-log], [data-codex-fold]')) {
    const sel = focusKey.startsWith('log=') ? `.cx-index [data-log="${CSS.escape(focusKey.slice(4))}"]` : `.cx-index [data-codex="${CSS.escape(focusKey)}"]`;
    const el = focusKey === 'fold' ? document.querySelector('[data-codex-fold]') : [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length);
    el?.focus({ preventScroll: true });
  }
}
document.addEventListener('click', (e) => {
  const row = e.target.closest?.('[data-codex]');
  if (row) { codexSel = row.dataset.codex; openFold('codex', codexSel.split(':')[0]); codexTab = 'codex'; codexIdx = false; if (module !== 'codex') go('codex'); else { markDirty(); $('page-view').scrollTop = 0; } return; }
  const lrow = e.target.closest?.('[data-log]'), tab = e.target.closest?.('[data-codex-tab]');
  if (lrow) { logSel = lrow.dataset.log; openFold('log', logSel.split(':')[0]); codexIdx = false; markDirty(); $('page-view').scrollTop = 0; return; }
  const fgrp = e.target.closest?.('[data-grp]'), fmore = e.target.closest?.('[data-grp-unseen]');
  if (fgrp) { // an index group's heading folds it (open: null until the first fold, the open entry's group)
    const [tab, id] = fgrp.dataset.grp.split(':'), f = folds[tab];
    f.open ||= new Set([...fgrp.closest('.cx-groups').querySelectorAll('.lg-grp.open [data-grp]')].map((b) => b.dataset.grp.split(':')[1]));
    if (f.open.has(id)) f.open.delete(id); else f.open.add(id); saveFolds(); markDirty(); return;
  }
  if (fmore) { const [tab, id] = fmore.dataset.grpUnseen.split(':'), u = folds[tab].unseen; if (u.has(id)) u.delete(id); else u.add(id); saveFolds(); markDirty(); return; } // its ??? rows
  const jw = e.target.closest?.('[data-jr-writer]'), jread = e.target.closest?.('.lg-entry [data-jr-read]');
  if (jw) { logJr = { writer: logJr.writer === jw.dataset.jrWriter ? null : jw.dataset.jrWriter, read: null }; markDirty(); return; }
  if (jread) { logJr = { writer: null, read: jread.dataset.jrRead }; markDirty(); return; }
  if (e.target.closest?.('.lg-entry [data-jr-back]')) { logJr = { writer: JOURNAL_BY[logJr.read]?.writer || null, read: null }; markDirty(); return; }
  if (tab) { codexTab = tab.dataset.codexTab === 'log' ? 'log' : 'codex'; markDirty(); return; }
  if (e.target.closest?.('[data-codex-side]')) { codexShut = !codexShut; try { localStorage.setItem('bb-codex-side', codexShut ? 'shut' : 'open'); } catch { /* storage unavailable */ } markDirty(); return; }
  if (e.target.closest?.('[data-codex-fold]')) { codexIdx = !codexIdx; markDirty(); }
});
try { codexShut = localStorage.getItem('bb-codex-side') === 'shut'; } catch { /* storage unavailable */ } // the Codex's index as you left it
// The indexes' folds as you left them (collection-view.mjs foldGroup), the Codex's and the Collection's: the groups open
// (null: the entry's own) and the groups showing their ???.
const folds = { codex: { open: null, unseen: new Set() }, log: { open: null, unseen: new Set() } };
function saveFolds() { try { localStorage.setItem('bb-index-folds', JSON.stringify(Object.fromEntries(Object.entries(folds).map(([k, f]) => [k, { open: f.open && [...f.open], unseen: [...f.unseen] }])))); } catch { /* storage unavailable */ } }
function openFold(tab, id) { if (folds[tab].open && !folds[tab].open.has(id)) { folds[tab].open.add(id); saveFolds(); } } // an entry opened from elsewhere opens its group
try {
  const old = JSON.parse(localStorage.getItem('bb-log-folds') || 'null'), f = JSON.parse(localStorage.getItem('bb-index-folds') || 'null') || (old && { log: old }) || {}; // bb-log-folds: the Collection's alone, before
  for (const k of Object.keys(folds)) { if (Array.isArray(f[k]?.open)) folds[k].open = new Set(f[k].open); if (Array.isArray(f[k]?.unseen)) folds[k].unseen = new Set(f[k].unseen); }
} catch { /* storage unavailable, or unreadable */ }
// The fight log shows its newest line until opened (style.css body.log-open), as you left it.
const setLogOpen = (open) => { document.body.classList.toggle('log-open', open); $('log-more').setAttribute('aria-expanded', String(open)); $('log-more').title = open ? 'Fight log: Shows the newest line only.' : 'Fight log: Shows every line.'; };
try { setLogOpen(localStorage.getItem('bb-fight-log') === 'open'); } catch { setLogOpen(false); }
$('log-more').addEventListener('click', () => { const open = !document.body.classList.contains('log-open'); setLogOpen(open); try { localStorage.setItem('bb-fight-log', open ? 'open' : 'line'); } catch { /* storage unavailable */ } $('log').scrollTop = $('log').scrollHeight; });
// The collection log's search: it hides the index rows it doesn't match as you type, with no redraw (the next one draws
// the same from logFind).
document.addEventListener('input', (e) => {
  if (e.target.id !== 'lg-find') return;
  logFind = e.target.value;
  const idx = e.target.closest('.cx-index');
  for (const li of idx.querySelectorAll('li[data-find]')) li.hidden = !findsLog(li.dataset.find, logFind);
  for (const g of idx.querySelectorAll('.cx-grp')) g.hidden = !g.querySelector('li[data-find]:not([hidden])');
  idx.querySelector('.cx-groups').classList.toggle('finding', !!logFind.trim()); // a search opens every group it matches in
  idx.querySelector('.lg-none').hidden = !!idx.querySelector('li[data-find]:not([hidden])');
});
// The index by keyboard: ↑ and ↓ walk its rows (Tab reaches them too), Enter or Space opens one.
document.addEventListener('keydown', (e) => {
  const row = e.target.closest?.('.cx-index [data-codex], .cx-index [data-log]');
  if (!row || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
  const rows = [...document.querySelectorAll('.cx-index [data-codex], .cx-index [data-log]')].filter((x) => x.getClientRects().length), i = rows.indexOf(row);
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
  e.preventDefault();
  rows[to]?.focus();
});

// ---------- events → feedback ----------
// A breach: a ring fires out of the pager's lamp (twice, a beat apart), so you notice it.
function ledRing() {
  const led = F.isPhone() ? document.querySelector('#pager .led') : [...document.querySelectorAll('.ping.threat .pi-ico')].find((x) => x.offsetParent);
  if (!led || campaign.settings.motion === false) return;
  const r = led.getBoundingClientRect();
  for (const delay of [0, 280]) setTimeout(() => { const d = document.createElement('div'); d.className = 'led-ring'; d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height / 2 + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 950); }, delay);
}
function flash(text) {
  const el = $('stage-flash');
  el.textContent = text;
  clearTimeout(flash.t);
  flash.t = setTimeout(() => (el.textContent = ''), 1600);
}
// Calm at speed (calm.mjs, r14-calm C): the effects' budget, the program's quieter moves, the board fitted at Fast.
const calmFx = createCalm({ getState: () => campaign, cycleMs: () => cycleLength(campaign), normalMs: CONFIG.speeds.normal, part: (id) => part(campaign, id) });
const feel = createFeel({ settings: () => campaign.settings, reducedMotion: () => !campaign.settings.motion || reducedMotion.matches, queued: () => wakeTick(), calm: calmFx });
feel.holdWhile(() => poweringOn()); // the game is asleep behind the power-on screen: no sound till its key
addEventListener('poweredon', () => markDirty()); // its key: the room tone, music and places come on
flyHooks.land = calmFx.land;
// The keys' answer (keysfx.mjs, the *Recoil* and the *Charge*): a press, the order leaving, a nope, the drain.
const kfx = createKeysFx({ canMove: () => canMove(), effects: () => fxLevel() !== 'minimal', buzz: (kind, p) => feel.buzz(kind, p), say: (name) => feel.say(name), fighting: () => module === 'combat' && active(campaign) });
// A boss's act break (actbreak.mjs): the fight's clock holds while it plays (frame: actHold).
let actHold = 0;
const actBreak = createActBreak({ motion: () => canMove(), say: (name, detail) => feel.say(name, detail) });
// A puzzle room's board: what a move did, played over it once it renders (puzzle-view.mjs), its sounds on their beats.
// The level-up (levelup-ui.mjs): a firmware update under the top bar. It waits for a calm moment: no fight, no card
// that waits for you, no Toolkit over the screen; after a won fight, once you have left it.
const lu = createLevelUpUi({
  feel, keys: () => barKeys(campaign), motion: () => canMove(), queued: () => wakeTick(),
  fighting: () => active(campaign),
  calm: () => luCalm({ fighting: active(campaign), ended: !!ended || ending, spoils: !$('spoils').hidden, gainModal: gainOpen(), booting: !!shell.booting || introOn || !!tk || connecting() || !$('tip').hidden }),
});
// Pay between fights (paid.mjs): the *Plate* under the top bar at the level-up's calm moments, the credits meter's
// *Count up*, and the contract card's *Flight*.
const paid = createPaid({
  meterEl: () => $('vault-value'), matEl: () => $('meter-stores'), motion: () => canMove(), go: (w) => { goTo(w); markDirty(); },
  say: (n, d, ms = 0) => feel.say(n, d, ms),
  calm: () => !lu.showing() && lu.pending() === 0 && luCalm({ fighting: active(campaign), ended: !!ended || ending, spoils: !$('spoils').hidden, gainModal: gainOpen(), booting: !!shell.booting || introOn || !!tk || connecting() || !$('tip').hidden }),
});
const pzFx = createPuzzleFx({ canMove: () => canMove(), sound: (sign, ms) => { feel.beat(ms); feel.add(sign, null); feel.beat(0); }, play: (arg) => { if (module === 'rooms' && campaign.rooms) roomsClick('play', arg); }, redraw: () => { feel.key('click'); markDirty(); }, board: () => { const r = campaign.rooms && panelRoom(campaign); return r ? campaign.rooms.puzzles?.[r.id]?.board || null : null; } });
// The immersive shell (CRT, boot, status line). `?shell=plain` or `shell plain` turns it off.
const shellParam = params.get('shell');
const shellOn = () => (shellParam || campaign.settings.shell || 'immersive') !== 'plain';
// The window behind the monitor (casing on, Window setting on): the slum outside, and its weather. The sky follows the
// clock's hour; `?tod=night|dawn|day|dusk` shows another.
// window.mjs loads only on a desktop (a phone never asks for it): until it has, the last call of each kind waits.
const outside = (() => {
  let w = null, loading = false;
  const wait = new Map();
  const load = () => {
    if (loading || F.isPhone()) return;
    loading = true;
    import('./window.mjs').then(({ createWindow }) => {
      w = createWindow({ canMove: () => canMove(), onThunder: (d) => { if (outsideSeen) feel.thunder(d); }, onWeather: (_, x) => { outsideRain = x.rain; if (outsideSeen) feel.rain(outsideRain); feel.weather({ fog: x.fog, wind: x.wind }); }, onMover: (kind, o) => feel.mover(kind, o), onShown: (v) => { outsideSeen = v; markDirty(); } });
      for (const m of ['district', 'hour', 'force', 'set', 'remeasure', 'flashing']) if (wait.has(m)) w[m](...wait.get(m));
      wait.clear();
    });
  };
  const call = (m) => (...a) => { if (w) return w[m](...a); wait.set(m, a); load(); };
  load();
  return { district: call('district'), hour: call('hour'), force: call('force'), set: call('set'), remeasure: call('remeasure'), flashing: call('flashing'), lean: (go) => (w ? w.lean(go) : false) };
})();
if (params.get('tod')) outside.hour(params.get('tod'));
// The *Lean back* (desktop, the window showing): when you earn a district, or sit a minute idle on HOME's map, the
// monitor eases back to 80% over the whole window, painted once and still, the district's name small and low under
// it. The monitor stays solid. Any key or click brings it forward; an earned district's lean ends on its own.
const LEAN = { idleMs: 60000, earnedMs: 4500, ease: 1100 };
let leaning = null, leanT = 0, idleSince = Date.now(), districtsSeen = null;
const leanable = () => document.body.classList.contains('window-on') && canMove() && !F.isPhone() && !coldOn;
function leanBack(id = districtOf(campaign), ms = 0) {
  if (leaning || !leanable()) return;
  const was = districtOf(campaign);
  if (id !== was) outside.district(id);
  if (!outside.lean(true)) { if (id !== was) outside.district(was); return; }
  leaning = { was };
  let nm = document.querySelector('.lean-name');
  if (!nm) { nm = Object.assign(document.createElement('div'), { className: 'lean-name' }); nm.setAttribute('aria-hidden', 'true'); document.documentElement.append(nm); }
  nm.textContent = DISTRICTS[id]?.name || '';
  requestAnimationFrame(() => document.documentElement.classList.add('leaning'));
  clearTimeout(leanT); if (ms) leanT = setTimeout(leanForward, ms);
}
function leanForward() {
  if (!leaning) return;
  const { was } = leaning; leaning = null; clearTimeout(leanT);
  document.documentElement.classList.remove('leaning');
  setTimeout(() => { if (leaning) return; outside.lean(false); outside.district(was); }, LEAN.ease); // the strips again once the monitor is home
}
function leanCheck(now) {
  const open = DISTRICT_IDS.filter((k) => districtOpen(campaign, k));
  if (districtsSeen == null) districtsSeen = open;
  const won = open.find((k) => !districtsSeen.includes(k));
  districtsSeen = open;
  if (won) return leanBack(won, LEAN.earnedMs);
  if (now - idleSince > LEAN.idleMs && module === 'map' && !campaign.run && !active(campaign) && !hubShown() && !tip && !mapPop) leanBack();
}
for (const ev of ['keydown', 'pointerdown', 'wheel']) addEventListener(ev, () => { idleSince = Date.now(); leanForward(); }, { capture: true, passive: true });
if (DEV) window.__lean = (id) => leanBack(id || undefined, 0); // dev: lean back now
let outsideRain = 0, outsideShown = false, outsideSeen = false, lastVols = ''; // outsideSeen: some of the city shows (window.mjs onShown), so its sounds play
// First launch (or after Reset game): the AI note (ainote.mjs, once per browser), the power-up, the cold open (coldopen.mjs), log in, then Halcyon's transmission.
const intro = createIntro({ key: (k) => feel.key(k), sound: (v) => { feel.add(v, null); feel.flush(); if (v === 'pager') feel.halcyon(); }, reducedMotion: () => !canMove() }); // under the pager, Halcyon's line opens (Carrier)
let introOn = false, coldOn = false;
// A first launch's Trailer (the Horizon heard): the home track waits until it has rung out.
let trailerUntil = 0, trailerTimer = 0;
function trailerHold(ms) { const t = performance.now() + ms; if (t <= trailerUntil) return; trailerUntil = t; clearTimeout(trailerTimer); trailerTimer = setTimeout(markDirty, ms + 20); markDirty(); }
// The game's own room tone, music and places hold off while the cold open plays its mix.
// On a desktop with the casing, *Lights down*: the room goes dark over the bezel before the cold open (it is someone
// else's machine, off the monitor) and comes back up before the login.
function playColdOpen() {
  coldOn = true;
  feel.ambience(false); feel.soundtrack({ on: false }); feel.places({ on: false });
  const lights = document.body.classList.contains('cased') && canMove();
  const veil = lights ? document.body.appendChild(Object.assign(document.createElement('div'), { className: 'co-veil' })) : null;
  const run = () => coldOpen({ audio: () => feel.scene() });
  const go = veil ? new Promise((ok) => { veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(() => { const p = run(); document.querySelector('.coldopen')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 300, easing: 'ease-in-out', fill: 'backwards' }); ok(p); }, 700); }) : run();
  return go.then(() => {
    coldOn = false; markDirty();
    if (veil) veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => veil.remove(), () => veil.remove());
  });
}
// A black cover under the first launch's screens, so the map never shows through their fades between them.
function coverUp() {
  const el = document.createElement('div');
  el.className = 'first-cover';
  document.body.append(el);
  return () => el.remove();
}
// First light (the *Badge*): from Start to the first map. The class's square flies into the top bar and becomes the
// Level chip, then the map comes up under it, SPRAWL-00 rings, and wick's transmission follows. Desktop only: a phone has
// no Level chip on its map, so its map comes up and the transmission follows.
let firstLight = null, flPlaying = false; // flPlaying: no tip opens until wick's transmission is up
function playFirstLight(uncover, then0) {
  const fl = firstLight; firstLight = null;
  flPlaying = true;
  const then = () => { flPlaying = false; then0(); };
  const later = (ms, f) => setTimeout(f, ms);
  const chip = $('whoami');
  if (!fl || !canMove() || !chip?.offsetParent) { fl?.el.remove(); uncover(); setTimeout(then); return; } // after this draw: a dirty mark inside it went unseen (a phone's welcome never came up)
  const to = chip.getBoundingClientRect(), k = to.height / fl.r.height;
  chip.style.opacity = '0';
  feel.say('firstlight', { part: 'fly', dur: 0.68 }, 150);
  fl.el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${to.left - fl.r.left}px, ${to.top - fl.r.top}px) scale(${k})`, opacity: 1, offset: 0.92 }, { transform: `translate(${to.left - fl.r.left}px, ${to.top - fl.r.top}px) scale(${k})`, opacity: 0 }], { duration: 680, delay: 150, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'forwards' }).finished.then(() => fl.el.remove(), () => fl.el.remove());
  later(760, () => { chip.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'forwards' }).finished.then(() => { chip.style.opacity = ''; }); });
  feel.say('firstlight', { part: 'seat' }, 770);
  const cover = document.querySelector('.first-cover');
  later(820, () => { if (cover) cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }).finished.then(uncover, uncover); else uncover(); });
  later(1650, () => { // SPRAWL-00 answers, the ring on its hex (the node's hit circle: the whole node's box takes in its label)
    const n = [...document.querySelectorAll(`.mnode[data-select="${CONFIG.zone.id}"]`)].find((x) => x.getBoundingClientRect().width > 0);
    if (!n) return;
    const r = (n.querySelector('.mhit') || n).getBoundingClientRect(), ring = document.body.appendChild(Object.assign(document.createElement('i'), { className: 'fl-ring' }));
    ring.style.cssText = `left:${r.left + r.width / 2 - 20}px;top:${r.top + r.height / 2 - 20}px`;
    ring.animate([{ opacity: 0.95, transform: 'scale(0.4)' }, { opacity: 0, transform: 'scale(3)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => ring.remove(), () => ring.remove());
    feel.say('firstlight', { part: 'ping' });
  });
  later(2700, then);
}
// The login is saved as it's done (campaign.picking): a reload before Start resumes at the class pick (resume).
function firstLogin(resume = false) {
  introOn = true;
  const uncover = coverUp();
  const first = !resume && !noteSeen(); // a first launch: the note's click wakes the audio, so the Horizon is heard (its bank loads under the note)
  if (first && campaign.settings.sound) feel.warmBank();
  (resume ? Promise.resolve() : aiNote({ reducedMotion: () => !canMove() }).then(() => powerOn({ sound: (v) => { feel.add(v, null); feel.flush(); }, heard: first ? (part, opts, ms) => { feel.say('horizon', { part, ...opts }, ms); trailerHold(ms + (TRAILER_RING[part] || TRAILER_RING.other) * 1000); } : null, reducedMotion: () => !canMove(), warm: (progress) => warmGame({ audio: !!campaign.settings.sound, progress }), version: DEMO ? `demo ${DEMO.version} · early build` : '' })).then(playColdOpen).then(() => intro.run()).then(({ handle, pwLen }) => {
    campaign.profile = { ...campaign.profile, handle, pwLen, since: Date.now() };
    campaign.picking = true;
    save();
  })).then(() => pickClass()).then(() => (PRACTICE.offer || (!DEMO && params.has('practice')) ? practice() : null)).then(() => {
    delete campaign.picking;
    introOn = false;
    if (!campaign.settings.persisted) { campaign.settings.persisted = true; navigator.storage?.persist?.().catch(() => {}); } // ask the browser to keep the save's storage, once
    save();
    markDirty();
    cache.clear();
    go('map', true);
    afterDraw.push(() => playFirstLight(uncover, () => { SC.queueScene(campaign, 'welcome'); markDirty(); feel.add('pager', pingTarget()); })); markDirty(); // wick's transmission once the map is up (scenes.mjs)
    save();
  });
}
// Your first class: four squares (view.mjs classPickMarkup). A click (or 1–4, the arrows) opens one as a drawer and
// narrows the rest; a click on the open one, or Esc, closes it. The Start command (or Enter, or a double-click) takes it.
// Switching stays free for a while (see LOADOUT.trialUntil).
function pickClass() {
  return new Promise((done) => {
    const el = document.createElement('div');
    el.className = 'class-pick';
    el.innerHTML = V.classPickMarkup(campaign);
    document.body.append(el);
    const deck = el.querySelector('.pk-deck'), cards = [...el.querySelectorAll('[data-pick-class]')], go = el.querySelector('.pk-go');
    let pick = null, typing = 0, unrun = () => {};
    const choose = (k) => {
      pick = k === pick ? null : k;
      for (const c of cards) c.setAttribute('aria-checked', String(c.dataset.pickClass === pick));
      unrun();
      unrun = runBorder(cards.find((c) => c.dataset.pickClass === pick)?.querySelector('.pk-fx'), pick); // its border's lights, on the compositor (pickfx.mjs)
      deck.classList.toggle('picked', !!pick);
      go.disabled = !pick;
      go.innerHTML = V.pkGoMarkup();
      clearInterval(typing);
      const card = cards.find((c) => c.dataset.pickClass === pick), word = card ? card.querySelector('.pk-name').textContent.toLowerCase() : '', name = go.querySelector('b');
      let n = 0;
      if (word) typing = setInterval(() => { name.textContent = word.slice(0, ++n); if (n >= word.length) clearInterval(typing); }, 32); // the class types itself into the command
      card?.focus();
      feel.key('char');
    };
    const start = () => {
      if (!pick) return;
      clearInterval(typing);
      unrun();
      removeEventListener('keydown', keys, true);
      command(campaign, `archetype ${pick}`);
      // First light (the *Badge*): the commit in the class's own rhythm; on a desktop its square lifts out of the pick
      // to fly into the top bar's Level chip as the pick fades (firstLogin plays the rest).
      feel.say('firstlight', { part: 'commit', cls: pick });
      const sq = el.querySelector(`[data-pick-class="${pick}"] .pk-sq`);
      if (sq && canMove() && !F.isPhone()) { const r = sq.getBoundingClientRect(), cs = getComputedStyle(sq.parentElement); sq.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:90;transform-origin:0 0;border:${cs.border};background:${cs.backgroundColor};pointer-events:none`; sq.classList.add('fl-fly'); document.body.append(sq); firstLight = { el: sq, r }; }
      if (canMove()) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'forwards' }).finished.then(() => el.remove(), () => el.remove()); else el.remove();
      done();
    };
    const keys = (e) => {
      const i = cards.findIndex((c) => c.dataset.pickClass === pick), at = (j) => cards[(j + cards.length) % cards.length].dataset.pickClass;
      if (/^[1-4]$/.test(e.key)) choose(cards[+e.key - 1].dataset.pickClass);
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') choose(at(i + 1));
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') choose(at(i < 0 ? -1 : i - 1));
      else if (e.key === 'Escape' && pick) choose(pick);
      else if (e.key === 'Enter' && pick) start();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    addEventListener('keydown', keys, true);
    el.addEventListener('click', (e) => { if (e.target.closest('.pk-go')) return start(); if (e.target.closest('.pk-drawer')) return; const c = e.target.closest('[data-pick-class]'); if (c) choose(c.dataset.pickClass); });
    el.addEventListener('dblclick', (e) => { const c = e.target.closest('.pk-sq')?.parentElement; if (!c) return; if (pick !== c.dataset.pickClass) choose(c.dataset.pickClass); start(); }); // its two clicks opened and closed it
  });
}
// The guided practice (tutorial.mjs, docs/demo-plan.md D4): offered once after the class pick, skippable. A training
// virus on its own state, never the save: four lessons, each a command (typed, or a key then a part), then a review.
function practice() {
  return new Promise((done) => {
    const el = document.createElement('div');
    el.className = 'class-pick pr-root';
    el.innerHTML = `<div class="pk-scene pr-offer" role="dialog" aria-label="Practice"><header class="pk-head"><span class="bb-logo pk-logo" aria-hidden="true"></span><h2>Practice</h2><p title="A training virus on its own server: nothing you do there counts.">${LESSONS.length} steps · a training virus</p></header>
      <footer class="pk-foot pr-acts"><button type="button" class="btn primary pk-go" data-practice="go"><span class="pk-cmd"><span class="pk-dim">&gt;</span> practice<i class="pk-cur"></i></span></button><button type="button" class="btn" data-practice="skip">Skip</button></footer></div>`;
    document.body.append(el);
    let t = null, pick = null, raf = 0, last = 0, drawn = '', stepped = hooks.stepped;
    const end = () => { hooks.stepped = stepped; cancelAnimationFrame(raf); removeEventListener('keydown', keys, true); el.remove(); done(); };
    const draw = () => {
      const L = LESSONS[t.index], text = t.error || (t.phase === 'review' || t.phase === 'complete' ? t.result : L.explain);
      const html = `<div class="pr-scene" role="dialog" aria-label="Practice"><header class="pr-head"><span class="pk-k">Practice · ${t.index + 1}/${LESSONS.length}</span><b>${V.esc(L.title)}</b><button type="button" class="tip-off" data-practice="skip">Skip</button></header>
        <div class="hud pr-hud">${V.hudMarkup(t.state, { party: false })}</div>
        <section class="board panel pr-board">${V.boardMarkup(t.state, null)}</section>
        <p class="pr-text${t.error ? ' bad' : ''}">${V.esc(text)}</p>
        <div class="pr-row">${t.phase === 'review' ? '<button type="button" class="btn primary" data-practice="next">Continue <kbd>Enter</kbd></button>' : t.phase === 'complete' ? '<button type="button" class="btn primary" data-practice="done">Done <kbd>Enter</kbd></button>' : PRACTICE_KEYS.map((k) => `<button type="button" class="btn${pick === k ? ' primary' : ''}" data-pr-key="${k}">${k}</button>`).join('') + `<input class="pr-in" aria-label="Command" placeholder="${V.esc(L.command)}" autocomplete="off" spellcheck="false">`}</div></div>`;
      if (html === drawn) return;
      const typed = el.querySelector('.pr-in')?.value || '', focus = document.activeElement?.classList.contains('pr-in');
      el.innerHTML = drawn = html;
      const inp = el.querySelector('.pr-in');
      if (inp) { inp.value = typed; if (focus || !F.isPhone()) inp.focus(); }
    };
    const send = (cmd) => { submitTutorial(t, cmd); pick = null; feel.key('char'); draw(); tick(); };
    const tick = () => {
      cancelAnimationFrame(raf);
      if (!['running', 'live'].includes(t.phase)) return;
      raf = requestAnimationFrame((now) => { tickTutorial(t, last ? Math.min(250, now - last) : 16); last = now; draw(); tick(); }); // runs only while the training virus is live
    };
    const keys = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); return end(); }
      if (e.key !== 'Enter' || !t) return;
      e.preventDefault(); e.stopPropagation();
      if (t.phase === 'review') { continueTutorial(t); draw(); return; }
      if (t.phase === 'complete') return end();
      const inp = el.querySelector('.pr-in');
      if (inp?.value.trim()) send(inp.value);
    };
    addEventListener('keydown', keys, true);
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-practice]')?.dataset.practice;
      if (a === 'skip' || a === 'done') return end();
      if (a === 'go') { t = beginTutorial(campaign.settings); stepped = hooks.stepped; hooks.stepped = false; el.classList.add('on'); last = 0; return draw(); } // its cycles resolve whole (no staged strikes here)
      if (a === 'next') { continueTutorial(t); return draw(); }
      const k = e.target.closest('[data-pr-key]')?.dataset.prKey;
      if (k) { pick = pick === k ? null : k; feel.key('click'); return draw(); }
      const part = e.target.closest('[data-target]')?.dataset.target;
      if (part && t && pick) send(`${pick} ${part}`); // a key, then a part: it fires
    });
  });
}
// Screen effects (screenfx.mjs): light on the glass around the game (the backdrop, the tube's edge, the lamps, the
// virus picture), never on it. The plain shell has none.
const sfx = createScreenFx(document, { canMove: () => canMove() && shellOn() });
const shell = createShell({ getState: () => campaign, isOn: shellOn, canMove: () => canMove(), tick: () => feel.key('char'), sound: (v) => { feel.add(v, null); feel.flush(); }, tear: (big) => sfx.hit(big ? 1 : SFX.big.medium, true), chime: () => feel.halcyon() }); // chime: Halcyon's line on every power-up's prompt
shell.mount();
const row = (id) => `.board [data-target="${id}"]`;
const MINE = '.hud-bar.mine';
const BAR = MINE + ' .bigbar'; // where a number on you rises: off your bar, clear of the Integrity figure

// What runs after the next frame's layout and before its paint (a ResizeObserver's turn): a box read there forces nothing.
const postLayout = (() => {
  let q = [];
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { ro.disconnect(); const run = q; q = []; for (const f of run) f(); }) : null;
  return (fn) => {
    if (!ro || document.hidden) { fn(); return; }
    q.push(fn);
    if (q.length === 1) { ro.observe(document.body); requestAnimationFrame(() => {}); }
  };
})();
// ---------- juice: how hits, broken shields and hurts land ----------
// All fixed on the page (the board re-renders every cycle and would cut them short). Motion off: none.
const juice = {
  // A chunk of a health bar that lingers white, then drains: you see exactly how much went.
  trail(sel, from, to) { if (from > to) postLayout(() => juice.trailNow(sel, from, to)); }, // its box read after the frame's layout, for free
  trailNow(sel, from, to) {
    const bar = document.querySelector(sel + ' .bigbar');
    if (!bar) return;
    const r = bar.getBoundingClientRect();
    const t = document.createElement('i');
    t.className = 'fx-trail' + (sel === MINE ? ' mine' : '');
    t.style.left = r.left + 1 + (r.width - 2) * to + 'px';
    t.style.top = r.top + 1 + 'px';
    t.style.height = r.height - 2 + 'px';
    t.style.width = Math.max(2, (r.width - 2) * (from - to)) + 'px';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1000);
  },
  // A punch on the virus picture: a quick squash and a white frame, harder for bigger hits.
  punch(power) {
    if (!calmFx.punch(power)) return; // calm.mjs: none for the program's small hits
    const st = document.querySelector('.virus-stage');
    if (!st) return;
    st.style.setProperty('--punch', power.toFixed(2));
    restartClass(st, 'fx-punch');
  },
  // Sparks off the hit part's row, flying away from the impact.
  sparks(id, n, cls = '') {
    if (!calmFx.sparks(id, cls)) return;
    const cell = document.querySelector(row(id))?.children[0];
    if (!cell) return;
    const r = cell.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const sp = document.createElement('i');
      const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 60;
      sp.className = 'fx-spark ' + cls;
      sp.style.left = r.left + r.width / 2 + 'px';
      sp.style.top = r.top + r.height / 2 + 'px';
      sp.style.setProperty('--tx', Math.cos(a) * d + 'px');
      sp.style.setProperty('--ty', Math.sin(a) * d * 0.6 + 'px');
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 700);
    }
  },
  // A shield chit shatters: the diamond that just went hollow throws shards, and a crack flashes across the row.
  shatter(id, n = calmFx.shards(id)) { // calm.mjs: 5 shards, the program's own 3
    const rowEl = document.querySelector(row(id));
    const chits = rowEl?.querySelector('.chits');
    const p = part(campaign, id);
    if (!chits || !p) return;
    const r = chits.getBoundingClientRect(), w = r.width / Math.max(1, p.maxArmor);
    const x = r.left + w * (p.armor + 0.5), y = r.top + r.height / 2;
    const glyphs = ['◆', '◇', '▴', '▾', '·', '◆'];
    for (let i = 0; i < n; i++) {
      const sh = document.createElement('i');
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.6, d = 26 + Math.random() * 46;
      sh.className = 'fx-shard';
      sh.textContent = glyphs[i % glyphs.length];
      sh.style.left = x + 'px'; sh.style.top = y + 'px';
      sh.style.setProperty('--tx', Math.cos(a) * d + 'px');
      sh.style.setProperty('--ty', Math.sin(a) * d + 40 * Math.random() + 'px');
      sh.style.setProperty('--rot', (Math.random() - 0.5) * 540 + 'deg');
      document.body.appendChild(sh); calmFx.land(sh);
      setTimeout(() => sh.remove(), 800);
    }
    const ring = document.createElement('i');
    ring.className = 'fx-crackring'; ring.style.left = x + 'px'; ring.style.top = y + 'px';
    document.body.appendChild(ring); calmFx.land(ring); setTimeout(() => ring.remove(), 500);
    restartClass(rowEl, 'fx-crack');
    setTimeout(() => rowEl.classList.remove('fx-crack'), 500);
  },
  // A Mutex's lock took a hit (view.mjs guardMarks): the slice it lost lingers on the part's bar and drains (a..b: where
  // on the bar, 0-1). Broken whole: the segment shatters into steel shards instead.
  lockDrain(id, a, b, broke) {
    const bar = document.querySelector(row(id) + ' .part-bar');
    if (!bar || b <= a) return;
    const r = bar.getBoundingClientRect();
    if (!r.width) return;
    const t = document.createElement('i');
    t.className = 'fx-trail lock';
    t.style.left = r.left + r.width * a + 'px'; t.style.top = r.top - 1 + 'px'; t.style.height = r.height + 2 + 'px';
    t.style.width = Math.max(2, r.width * (b - a)) + 'px';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1000);
    if (!broke) return;
    const y = r.top + r.height / 2, glyphs = ['▰', '▱', '/', '◆', '▪', '\\'];
    for (let i = 0; i < 10; i++) {
      const sh = document.createElement('i');
      const x = r.left + r.width * (a + (b - a) * Math.random()), ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.7, d = 18 + Math.random() * 40;
      sh.className = 'fx-shard steel';
      sh.textContent = glyphs[i % glyphs.length];
      sh.style.left = x + 'px'; sh.style.top = y + 'px';
      sh.style.setProperty('--tx', Math.cos(ang) * d + 'px');
      sh.style.setProperty('--ty', Math.sin(ang) * d + 30 * Math.random() + 'px');
      sh.style.setProperty('--rot', (Math.random() - 0.5) * 540 + 'deg');
      document.body.appendChild(sh); calmFx.land(sh);
      setTimeout(() => sh.remove(), 800);
    }
    const ring = document.createElement('i');
    ring.className = 'fx-crackring steel'; ring.style.left = r.left + r.width * a + 'px'; ring.style.top = y + 'px';
    document.body.appendChild(ring); calmFx.land(ring); setTimeout(() => ring.remove(), 500);
  },
};
// A virus attack on you lashes at the screen (lash.mjs): from the part on the render (or its row on the
// board) into your Integrity bar. Effects minimal or Motion off: none, a soft edge instead.
const lash = createLash();
const chipfx = createChipFx(); // themed telegraph chips (chipTick)
function lashFrom(id) {
  const a = id ? art.anchor(id) : null;
  if (a) return a;
  const r = id ? partRow(id)?.querySelector('.bname')?.getBoundingClientRect() : null;
  return r?.width ? { x: r.left + r.width * 0.5, y: r.top + r.height / 2, chars: (part(campaign, id)?.name || '').replace(/\W/g, '') + '#%*+=' } : null;
}
function lashAt(e, mode, frac = 0, heavy = false) {
  if (mode !== 'tick' && STRIKES.has(chipTheme(part(campaign, e.source)?.name)) && !packed(campaign, campaign.encounter?.virus, part(campaign, e.source))) return; // its chip strikes instead (chipfx.mjs)
  const full = fxLevel() === 'full', power = Math.min(1, frac * 5);
  const go = calmFx.lash({ power, heavy }); // calm.mjs: one at a time, unless it's heavy (queued at Fast)
  if (!go) return;
  const play = () => lash.lash({ from: mode === 'tick' ? null : lashFrom(e.source), bar: document.querySelector(MINE + ' .bigbar'), power, heavy, mode, full });
  if (go === true) play(); else setTimeout(() => { if (campaign.encounter) play(); }, go);
}
// An attack that hurts you shakes the picture's frame as its number lands (lash.mjs shakeOf): harder for a bigger hit, a
// crit or a charge; half on Screen effects subtle and medium, none off or with Motion off. The board, the HUD and the
// tray you read from stay still. aim (the Heavy): every swing runs along the strike's line, from the part toward your
// bar, a little off it; more: a blow of 35% or more shakes 1.5 times as far and longer.
function shake(power, heavy, aim = null, more = 1) {
  const lvl = fxLevel(), app = document.querySelector('#combat-view .virus-stage');
  if (!app?.animate || lvl === 'minimal' || !canMove()) return;
  let { px, ms } = shakeOf({ power, heavy, full: lvl === 'full' });
  px *= more; ms = Math.round(ms * (more > 1 ? 1 + (more - 1) * 0.8 : 1));
  const c = calmFx.shake(px, ms, heavy, more); // calm.mjs: one at a time unless heavy; at Fast a quarter smaller and shorter
  if (!c) return;
  ({ px, ms } = c);
  const at = (f, i) => (aim ? `translate(${(f * px * aim.x + (i % 2 ? 0.15 : -0.15) * f * px * -aim.y).toFixed(1)}px, ${(f * px * aim.y + (i % 2 ? 0.15 : -0.15) * f * px * aim.x).toFixed(1)}px)` : `translate(${(f * px).toFixed(1)}px, ${((i % 2 ? 0.5 : -0.6) * f * px).toFixed(1)}px)`);
  try { app.animate([{ transform: 'none' }, ...SHAKE.map((f, i) => ({ transform: at(f, i) })), { transform: 'none' }], { duration: ms, easing: 'ease-out' }); } catch { /* no shake */ }
}
// The strike's line: a unit vector from the part (on the picture, else its row) toward your bar.
function aimOf(id) {
  const a = lashFrom(id), b = document.querySelector(BAR)?.getBoundingClientRect();
  if (!a || !b?.width) return null;
  const dx = b.left + b.width / 2 - a.x, dy = b.top + b.height / 2 - a.y, n = Math.hypot(dx, dy) || 1;
  return { x: dx / n, y: dy / n };
}
// A part's ◆ wobble once when one breaks (out fast, elastic back) and a patched ◆ pops in with a back ease: the Slam's
// jelly, 1.6 times as hard as the plain wobble.
function jelly(id, how) {
  const el = document.querySelector(`${row(id)} .chits`);
  if (!el?.animate || !canMove() || fxLevel() === 'minimal') return;
  const k = 1.6;
  const frames = how === 'patch'
    ? [{ transform: `scale(${1 - 0.3 * k})`, easing: 'cubic-bezier(.34,1.8,.5,1)' }, { transform: 'scale(1)' }]
    : [{ transform: 'none', easing: 'ease-out' }, { transform: `scale(${1 + 0.22 * k}, ${1 - 0.2 * k})`, offset: 0.08, easing: 'linear' }, { transform: `scale(${1 - 0.12 * k}, ${1 + 0.12 * k})`, offset: 0.25 }, { transform: `scale(${1 + 0.06 * k}, ${1 - 0.06 * k})`, offset: 0.45 }, { transform: `scale(${1 - 0.025 * k}, ${1 + 0.025 * k})`, offset: 0.68 }, { transform: 'none' }];
  el.style.transformOrigin = 'left center';
  try { el.animate(frames, { duration: how === 'patch' ? 380 : 650 }); } catch { /* no wobble */ }
}
// A phone's hit (the Weighted): the part's name line flashes 0.14 to 0.56 bright for 260 to 680 ms by the hit's share k
// (a crit a quarter more); a third of the part or more flashes the whole row. One fixed layer, opacity only.
function phoneHit(sel, k) {
  k = calmFx.phoneHit(k); // calm.mjs: the program's small hit at half
  const rowEl = document.querySelector(sel);
  if (!rowEl) return;
  const el = k >= 0.35 ? rowEl : rowEl.querySelector('.part-top') || rowEl, r = el.getBoundingClientRect();
  const f = document.createElement('i');
  f.className = 'ph-flash';
  Object.assign(f.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  document.body.appendChild(f);
  const peak = 0.14 + 0.42 * k;
  try { f.animate([{ opacity: peak }, { opacity: peak * 0.55, offset: 0.25 }, { opacity: 0 }], { duration: 260 + 420 * k, easing: 'ease-out' }).finished.then(() => f.remove(), () => f.remove()); } catch { f.remove(); }
}
// A soak: the lash stops short at a small teal ring on your bar (transform and opacity only).
function soakRing(pt) {
  if (!pt || !canMove()) return;
  const r = document.createElement('i');
  r.className = 'fx-soak';
  r.style.left = pt.x + 'px'; r.style.top = pt.y + 'px';
  document.body.appendChild(r); setTimeout(() => r.remove(), 600);
}
// The hit that wins the fight plays in slow motion (abilityfx.mjs slowAt): everything animating, and the effects' light,
// drops to a quarter speed and eases back to full in about half a second.
function slowmo() {
  if (!canMove() || fxLevel() === 'minimal') return;
  const t0 = performance.now();
  const tick = () => { const t = performance.now() - t0, r = slowAt(t); for (const an of document.getAnimations()) if (an.id !== 'actbreak') an.playbackRate = r; /* (an act break keeps its own clock) */ abilityfx.timeScale(r); art.timeScale(r); if (t < SLOW.dur) requestAnimationFrame(tick); };
  tick();
}
const LASH_TRAVEL = OWN_PLAN.lash.impact; // ms: a hit's number shows as the lash lands, not as it leaves the part
// ---------- virus attack sounds in a fight (virusvoice.mjs; docs/ability-sounds-plan.md "Virus attacks", round 4) ----------
// A batch's voices wait here for the frame's numbers to be let go (attackGo, after feel.flush): a number's beat counts
// from there, so theirs do too. A chip going off takes its own: its strike is held so it lands with its number, and its
// sound flies with it. The virus's attacks land a step apart (stepCycle) and the board turns only after the last, so a
// part's chip strikes at its own step, from where it stands (spentChips: it has gone off, and doesn't again as the
// board turns); the last one's goes as the board turns (fire). What no chip takes plays on its beat.
const attackQueue = [], attackHeld = [], spentChips = new Set();
const ATTACK_CHIP = '.intent.now[data-k]:not(.patch):not(.t-cast):not(.t-seal):not(.t-lock):not(.spent)';
const chipOf = (el) => { const c = el.cloneNode(true); c.querySelector('.fxin')?.remove(); return { k: el.dataset.k, at: el.dataset.at || '', rect: el.getBoundingClientRect(), html: c.outerHTML, cls: el.className, th: el.closest('.brow')?.dataset.th || '', src: el.closest('.bpart')?.dataset.target || '' }; }; // a chip as it stands (a resolved chip's ghost leaves its theme behind)
const spend = (k) => { spentChips.add(k); $('board')?.querySelector(`[data-k="${CSS.escape(k)}"]`)?.classList.add('spent'); };
function attackVoices(events, delayOf, lashing) {
  const board = $('board'), live = (id) => board?.querySelector(`.bpart[data-target="${CSS.escape(id)}"] ${ATTACK_CHIP}`);
  const V = voicesOf(events, {
    delay: delayOf, lashing, lashTravel: LASH_TRAVEL, sound: feel.abilityOn(), max: defender(campaign).max || 100,
    partOf: (id) => part(campaign, id), packed: (p) => packed(campaign, campaign.encounter?.virus, p),
    chipNow: (id) => !!live(id),
  });
  for (const x of V.list) { const el = x.mode === 'chip' ? live(x.src) : null; attackQueue.push({ ...x, chip: el ? chipOf(el) : null, sounds: V.voiced.has(x.e) && x.gain > 0 }); }
  if (V.list.length) setTimeout(attackGo, 250); // (no frame let them go: now)
  return V;
}
// The strike a chip of that part's throws this batch, once.
function takeStrike(src) {
  const x = src ? attackQueue.find((q) => q.mode === 'chip' && q.src === src && !q.taken) : null;
  if (x) x.taken = true;
  return x || null;
}
// Its sound, starting in startIn ms (drawn: its strike or the lash flies; else contact and tail). With none to play
// (the samples aren't in, the voices are capped): today's voice, on its number.
function attackSound(x, drawn, startIn, now = false) {
  x.played = true;
  if (!x.sounds || feel.attack(x.key, x.plan, { result: x.result, power: x.power, gain: x.gain }, drawn, Math.max(0, startIn))) return;
  feel.say(todayOf(x.e, x), { frac: (x.e.amount || 0) / (defender(campaign).max || 100) }, now ? 0 : x.land);
}
// A hit on you lands as one blow: its attack's contact sound goes up with its number, the tear and the shake (the
// number's onShow, below). Its flight is drawn as ever, silent.
function blowSound(x) {
  x.played = true;
  if (x.e._blown) attackSound(x, false, 0, true);
  else x.e._blowSnd = () => attackSound(x, false, 0, true);
}
const oneBeat = (x) => x.e.type === 'server-hit' && !x.e.who;
// The frame's numbers are let go: the strikes held for theirs start counting, and what no chip took plays on its beat.
function attackGo() {
  for (const go of attackHeld.splice(0)) go();
  for (const x of attackQueue.splice(0)) {
    if (x.played) continue;
    if (x.mode === 'chip' && x.chip && !x.taken && cutChip(x.chip)) { x.taken = true; spend(x.chip.k); fireNow(x.chip, false, false, null); continue; } // cut: it fizzles in place, silent
    if (x.mode === 'chip' && x.chip && !x.taken) { // the board hasn't turned: its chip strikes from where it stands
      const b = x.chip, wait = Math.max(0, x.land - x.plan.impact), replicate = /\breplicate\b/.test(b.cls), stays = !!$('board')?.querySelector(`[data-k="${CSS.escape(b.k)}"]`);
      const hold = stays ? null : ghostOf(b); // (the board dropped it already: it holds as a ghost)
      if (oneBeat(x)) blowSound(x); else attackSound(x, true, wait);
      later(wait, () => { hold?.remove(); spend(b.k); fireNow(b, true, replicate, replicate ? x.e.target : null); });
      continue;
    }
    if (oneBeat(x)) { blowSound(x); continue; }
    const flies = x.mode === 'lash' || (x.mode === 'beat' && x.kind === 'other' && !!OWN_PLAN[x.key] && x.land >= x.plan.impact); // the lash; a patch, a seal or a cast with room for its wind-up
    attackSound(x, flies, flies ? x.land - x.plan.impact : x.land);
  }
}
let cueAt = 0; // when the last damage number queued lands (performance.now() ms)
// One entry a turn: once an order goes in, the next waits (bufferPress) until its turn has played out on screen: the
// order gone, the virus's answer stepped through, the numbers landed and a beat after, and the turn's effects done (its
// ability effects, lashes, strikes and shakes: calm.mjs until). At least PACE.gap after the turn, at most PACE.cap.
// An empty Enter turns the cycle only then too, so mashing can't run cycles ahead of what the screen shows, and a
// turn's effects never land on the next one's (where the budget would drop them and sum their numbers).
let turnedAt = -Infinity, landedBy = 0, mine = null; // landedBy: the last numbers landed, and a beat (capped); mine: your order, waiting for its turn
const lockedUntil = () => turnReadyAt(turnedAt, landedBy, calmFx.until()); // (keysfx.mjs PACE)
// Flow: a press waits out the recovery after your last skill (and a cycle's quick play-out), then goes.
let flowAt = 0;
const flowLocked = () => performance.now() < flowAt || !!campaign.encounter?.steps;
function turnLocked(own = true) {
  const e = campaign.encounter;
  if (!active(campaign) || e.paused) return false;
  return !!acking || !!e.steps || (own && !!mine && e.queue === mine) || performance.now() < lockedUntil();
}
function turnNow(own) {
  if (turnLocked(own)) return [];
  turnedAt = performance.now();
  return command(campaign, 'now');
}
// A press made while the turn plays out waits, the last one kept, and fires the moment the lock lifts (its key lit as
// queued, teal). raw: the order as typed; '' for an empty Enter (turn the cycle).
let buffered = null, acking = null;
// An order paints its acknowledgement first (the prompt cleared, its key lit teal), and its turn runs once that frame is
// up: the turn's render takes a phone 70–170 ms, and the press waited behind it.
function ackOrder(raw, ability) {
  acking = { raw, ability };
  $('command-input').value = ''; $('suggestions').hidden = true;
  markBuffered();
  requestAnimationFrame(() => setTimeout(() => { const a = acking; acking = null; if (a) run(a.raw, true); }, 0));
}
function bufferPress(raw, ability = null) {
  buffered = { raw, ability };
  markBuffered();
  if (bufferPress.t) return;
  const check = () => {
    bufferPress.t = 0;
    const b = buffered;
    if (!b) return;
    if (!active(campaign) || campaign.encounter.paused || module !== 'combat') { buffered = null; markDirty(); return; }
    if (FLOW.on ? flowLocked() : turnLocked()) { bufferPress.t = setTimeout(check, Math.max(16, Math.min(120, lockedUntil() - performance.now()))); return; }
    buffered = null;
    if (b.raw) run(b.raw); else { react(turnNow(true)); save(); }
    markDirty();
  };
  bufferPress.t = setTimeout(check, Math.max(16, Math.min(120, lockedUntil() - performance.now())));
}
bufferPress.t = 0;
function markBuffered() {
  for (const id of [buffered?.ability, acking?.ability]) if (id) $('tray').querySelector(`:scope > .ability[data-ability="${CSS.escape(id)}"]`)?.classList.add('queued');
}
// A fight order (a key or a plan), as against a setting, a page or cancel.
const isOrder = (text) => !/^(cancel|pause|resume|speed |jack out)/.test(text) && !toIntent(campaign, text.split(';')[0].trim(), false).error;
// A part's bar steps down hit by hit (the designer: "each instance of damage tick separately on the enemy component bar"):
// while a batch's numbers play out, each damaged part's bar and HP read what it had before that hit, and drop as its
// number lands. held: part id → the HP shown now; every render re-applies it until the batch has played out.
const held = new Map();
let heldMine = null, mineLeft = 0; // your Integrity shown while hits on you play out (their beats), else null: the real figure
// The Back: a bar slides to its new value a touch past it and settles back (transform only, from the bar's own write);
// its figure is exact the whole time.
const BACK = { ms: 420, easing: 'cubic-bezier(.34,1.56,.64,1)', chip: 'cubic-bezier(.34,1.45,.64,1)', chipMs: 460 };
function slideBar(el, pct, snap = false) { // snap: write it unanimated (a render rebuilt it at its real value under a held one)
  const was = parseFloat(el.style.width), w = `${pct}%`;
  if (el.style.width === w) return;
  el.style.width = w;
  if (snap || !(was >= 0) || Math.abs(was - pct) < 0.3 || pct <= 0.5 || !canMove() || !el.animate) return;
  try { el.animate([{ transform: `scaleX(${(was / pct).toFixed(4)})` }, { transform: 'none' }], { duration: BACK.ms, easing: BACK.easing }); } catch { /* none */ }
}
function applyMine(hp, snap = false) {
  const d = defender(campaign), max = d.max || 1;
  const bar = document.querySelector(BAR + ' > span'), num = document.querySelector(MINE + ' .bar-top > span');
  if (bar) slideBar(bar, Math.max(0, Math.min(100, (hp / max) * 100)), snap);
  if (num) num.innerHTML = `${hp}<small>/${d.max}</small>`;
  const top = campaign.run ? campaign.run.max : maxSignal(campaign); // the top bar's readout (renderMeters)
  $('integrity-fill').style.height = (top ? Math.max(0, Math.min(100, (hp / top) * 100)) : 0) + '%';
  $('integrity-value').textContent = hp;
}
function applyHeld(snap = false) {
  if (heldMine != null) applyMine(heldMine, snap);
  if (!campaign.encounter?.virus) { held.clear(); return; }
  const parts = campaign.encounter.virus.parts;
  for (const p of parts) {
    const row = document.querySelector(`#board .bpart[data-target="${CSS.escape(p.id)}"]`);
    if (!row) continue;
    const hp = held.has(p.id) ? held.get(p.id) : p.integrity;
    const bar = row.querySelector('.part-bar > span'), txt = row.querySelector('.part-hp');
    if (bar) slideBar(bar, Math.max(0, Math.min(100, (hp / (p.max || 1)) * 100)), snap);
    if (txt) txt.textContent = `${hp}/${p.max}`;
  }
  // The virus's total in the HUD follows its parts.
  const now = parts.reduce((n, p) => n + (held.has(p.id) ? held.get(p.id) : p.integrity), 0), max = parts.reduce((n, p) => n + p.max, 0) || 1;
  const big = document.querySelector('#hud .hud-bar.enemy .bigbar > span'), num = document.querySelector('#hud .hud-bar.enemy .bar-top > span:last-child');
  if (big) slideBar(big, Math.max(0, Math.min(100, (now / max) * 100)), snap);
  if (num) num.innerHTML = `${now}<small>/${max}</small>`;
  actBreak.rehold(); // (an act's end holds the boss's figure)
}
// The Trail (a part's bar, hit): the chunk the hit took holds white, then drains into the bar's new end; bigger for a
// bigger share of the part (a crit 1.3 times, a break a little more). An overlay scaled by transform; the bar's own
// value is written at once. A burn's tick is dimmer.
export const trailOf = (lost, crit = false, broke = false) => Math.min(1, Math.pow(Math.min(1, lost / 0.6), 0.7) * (crit ? 1.3 : 1) + (broke ? 0.15 : 0));
const TRAIL_MAX = 90 + 260 + 320 + 360 + 60; // a trail's longest hold and drain (trailOf tops out at 1), and a beat
function partTrail(e, was) {
  const p = part(campaign, e.target), max = p?.max || 1, now = Math.max(0, e.hp);
  if (!(was > now) || !canMove() || fxLevel() === 'minimal') return;
  const bar = document.querySelector(`#board .bpart[data-target="${CSS.escape(e.target)}"] .part-bar`), r = bar?.getBoundingClientRect();
  if (!r?.width) return;
  const c = Math.min(1, now / max), u = Math.min(1, was / max) - c, f = trailOf(u, !!e.crit, now <= 0), y = Math.round(f * 2);
  const t = document.createElement('i');
  t.className = 'part-trail' + (e.src === 'burn' || e.left != null ? ' tick' : '');
  Object.assign(t.style, { left: `${r.left + r.width * c}px`, top: `${r.top - y}px`, width: `${Math.max(2, r.width * u)}px`, height: `${r.height + y * 2}px` });
  document.body.appendChild(t);
  const hold = 90 + 260 * f, drain = 320 + 360 * f; // at most TRAIL_MAX together
  try { t.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: hold / (hold + drain) }, { transform: 'scaleX(0)', opacity: 0.5 }], { duration: hold + drain, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => t.remove(); } catch { t.remove(); }
}
// Hold the bars of every part this batch damages at their HP before it, then step each one at its hit's beat.
// What takes your Integrity, each with its number on your bar (react): a hit, a Scramble, encryption eating you.
const HURTS_ME = new Set(['server-hit', 'scrambled', 'encrypted']);
function stepBars(events, delayOf, mineAt = delayOf) { // mineAt: when a hit's number lands on your bar (after its lash)
  // Your bar and the top bar's readout: back up by what this batch took, down hit by hit as each number lands.
  const mine = events.filter((e) => HURTS_ME.has(e.type) && !e.who && e.amount > 0);
  if (mine.length && active(campaign)) {
    const d = defender(campaign);
    if (heldMine == null) heldMine = Math.min(d.max, d.integrity + mine.reduce((n, e) => n + e.amount, 0)); // (a batch still playing: its figure goes on from where it is)
    mineLeft += mine.length;
    for (const e of mine) setTimeout(() => requestAnimationFrame(() => { // in the frame its number shows (feel.mjs showSoon)
      if (heldMine == null) return;
      heldMine -= e.amount;
      if (--mineLeft <= 0) { heldMine = null; mineLeft = 0; applyMine(defender(campaign).integrity); } else applyHeld();
    }), mineAt(e));
    applyHeld();
  }
  const hits = events.filter((e) => e.type === 'damage' && e.target && e.hp != null && campaign.encounter?.virus?.parts.some((p) => p.id === e.target));
  if (!hits.length) return;
  const seen = new Set();
  for (const e of hits) if (!seen.has(e.target)) { seen.add(e.target); if (!held.has(e.target)) held.set(e.target, e.hp + (e.amount || 0)); }
  const last = new Map(hits.map((e) => [e.target, e]));
  for (const e of hits) setTimeout(() => requestAnimationFrame(() => {
    partTrail(e, held.has(e.target) ? held.get(e.target) : e.hp + (e.amount || 0)); // read before the bar's write
    held.set(e.target, e.hp);
    if (last.get(e.target) === e) held.delete(e.target); // its last hit this batch: the bar is the real one again
    applyHeld();
  }), delayOf(e));
  applyHeld();
}
// Health bars as they were before this batch (so a trail can show what went).
const barWas = () => {
  const e = campaign.encounter;
  if (!e) return null;
  const all = e.virus.parts, max = all.reduce((n, p) => n + p.max, 0), d = defender(campaign);
  return { enemy: max ? all.reduce((n, p) => n + p.integrity, 0) / max : 0, mine: d.max ? d.integrity / d.max : 0 };
};
let barsBefore = null;

// Events → one consistent signature each (see feel.mjs). Effects fire after the next render.
// The spoils card: what a won fight gave you, in front of the dead virus.
let fightFrom = 0; // log serial when the fight started
let spoilsWarmed = false; // the won room grew the Warm cache
let spoilsHeld = 0; // the won fight's held XP (the Spark: warmSpark)
let stakeShown = null; // the fight whose stake (view.mjs stakeIn) has had its arrival
function showSpoils(events) {
  if (ended === 'test') return testCard(); // a practice fight: its own card, no rewards
  const el = $('spoils');
  const rows = V.spoilsOf(events);
  const e = campaign.encounter || wonEnc; // (a command after the win may have cleared the board away: floorplan.mjs settle)
  if (!rows.length || !e) return hideSpoils();
  { const at = rows.findIndex((r) => r.kind === 'held'); rows.splice(at < 0 ? rows.length : at, 0, ...researchRows(e.research)); }
  // The first win of the game (the picked *On the card*): the card carries the contract the kill counts toward, its row
  // filling (Ack, after the XP bar's Bonus), and holds Enter till its beats are done.
  const first = campaign.pace?.kills === 1 && ended !== 'test' ? openContracts(campaign).find((c) => (c.type === 'kill' || c.type === 'strain') && c.got >= 1 && c.count) : null;
  if (first) rows.push({ kind: 'contract', sico: 'lead', label: titleOf(campaign, first), qty: `${first.got}/${first.count}`, from: Math.round(((first.got - 1) / first.count) * 1000) / 10, pct: Math.round((first.got / first.count) * 1000) / 10, text: `${first.got}/${first.count} ${titleOf(campaign, first)}` }); // each part researched, its bar filling (the picked *On the card*); the Warm cache's row stays last
  const gained = events.filter((x) => x.type === 'xp').reduce((n, x) => n + x.amount, 0);
  const leveled = events.some((x) => x.type === 'level-up');
  const h = hackerOf(campaign), need = xpToNext(h.level);
  const to = need && h.level < LOADOUT.maxLevel ? Math.min(1, h.xp / need) : 1; // at the cap the bar stays full
  const xp = { level: h.level, from: leveled ? 0 : Math.max(0, (h.xp - gained) / (need || 1)), to };
  const head = { name: e.virus.name, level: e.virus.level, family: FAMILY_NAMES[e.virus.family] || '', cycles: e.cycle, damage: e.metrics.attackDamage, clean: !e.metrics.attackDamage };
  spoilsHeld = rows.find((r) => r.kind === 'held')?.held || 0; // the Spark counts the strip's held XP up from before it
  spoilsWarmed = !!e?.warmed; // the room grew the Warm cache (floorplan.mjs roomEnd): the Spark flies on Continue
  { const h = rows.find((r) => r.kind === 'held'); if (h && spoilsWarmed && h.n < WARM.max) h.to = h.n + 1; } // the Warm cache row: the stacks before → after this room (×5→6), none past the max
  el.innerHTML = V.spoilsMarkup(head, rows, xp, ended === 'rooms' ? (FP.goesOffline(campaign) ? 'Jack out' : 'Back to the server') : ended === 'run' && campaign.run ? 'Back to the run' : 'Back to the map');
  if (!tipSeen(campaign, 'rested')) el.querySelector('.x-li.k-rested')?.classList.add('first'); // the first kill Rested pays: its line lit teal, wick names it (tips.mjs rested)
  el.hidden = false;
  // Each line lands with a small tick; names decode from noise first. Enter waits for the last one (spoilsLanded).
  const motion = campaign.settings.motion !== false;
  spoilsLanded = 0;
  if (canMove()) BFX.spoilsIn(el, stageFloor); // on some floors the card arrives the floor's way (boardfx.mjs)
  el.querySelectorAll('[style*="--i"]').forEach((node) => {
    const i = Number(node.style.getPropertyValue('--i')) || 0;
    const at = 260 + i * 110 + (parseFloat(node.style.getPropertyValue('--hold')) || 0); // the Pillar's beat before the best drop
    rowVoice(el, node, at, /sp-level/.test(node.className) ? 'unlock' : 'cycle');
    spoilsLanded = Math.max(spoilsLanded, performance.now() + at + 150);
    if (motion) setTimeout(() => { if (!el.hidden) node.querySelectorAll('[data-decode]').forEach((n) => decode(n, node.classList.contains('best') ? (node.classList.contains('r-custom') ? 34 : 46) : 28)); }, at);
  });
  if (motion) decode(el.querySelector('.sp-name'));
  if (first) { // the XP bar's Bonus, then the contract's Ack as its bar fills; Continue lights when they're done
    const go = el.querySelector('.sp-go'), i = Number(el.querySelector('.sp-row.k-contract')?.style.getPropertyValue('--i')) || rows.length;
    feel.say('bonus', null, 600); feel.say('ack', null, Math.max(900, i * 110 + 400));
    spoilsHold = performance.now() + Math.max(1500, i * 110 + 1000); go?.classList.add('held'); setTimeout(() => go?.classList.remove('held'), spoilsHold - performance.now());
  }
}
let spoilsHold = 0; // performance.now() until the first win's card takes Enter
let wonEnc = null; // the fight just won, for its card
let spoilsLanded = 0; // performance.now() when the card's last row has landed: Enter leaves only then (a click at once)
// Scramble a label, then let it settle left to right.
function decode(node, ms = 28) {
  if (!node) return;
  const final = node.dataset.decode, glyphs = '#%&*+=/<>?01ABCDEFX';
  let t = 0;
  const step = () => {
    t++;
    node.textContent = [...final].map((c, j) => (c === ' ' || j < t * 1.6 ? c : glyphs[(j * 7 + t * 13) % glyphs.length])).join('');
    if (t * 1.6 < final.length) setTimeout(step, ms);
    else node.textContent = final;
  };
  step();
}
// After a won fight: back where you came from (the run, or the map).
// Back from a won fight's kill screen. The page folds to a teal line and the next one opens out of it (bootfx.mjs,
// Channel cut); Screen effects off or Motion off: straight there. A second press mid-cut finishes it.
function leaveFight() {
  if (testHold) return endTest();
  if (leaving()) return stopCut();
  const to = ended === 'rooms' || campaign.rooms ? 'rooms' : ended === 'run' && campaign.run ? 'net' : 'map';
  // Mapped with every fight room down: the server goes offline to reboot, and you're jacked out (floorplan.mjs offlineLeft).
  const out = to === 'rooms' && FP.goesOffline(campaign);
  // The *Spark* (r8-warm-stack): a won room's new Warm stack lifts off the card's head and flies into the strip's ladder.
  const head = $('spoils')?.querySelector('.sp-head')?.getBoundingClientRect();
  const cut = module === 'combat' && canMove() && fxLevel() !== 'minimal';
  const spark = to === 'rooms' && !out && spoilsWarmed && head?.width ? { from: head, n: warmOf(campaign), held: heldOf(campaign), add: spoilsHeld } : null;
  const swap = () => { ended = null; go(to); if (spark && canMove()) warmSpark(spark, cut ? CUT.open + CUT.openFor - CUT.swap : 40); if (out) setTimeout(() => { if (FP.goesOffline(campaign) && !active(campaign)) { roomsDone(FP.jackOut(campaign, `${campaign.rooms.name} goes offline to reboot.`)); } }, dialFx() ? 600 : 0); };
  if (module !== 'combat' || !canMove() || fxLevel() === 'minimal') return swap();
  const at = campaign.rooms?.at;
  playCut($('app'), [$('workspace'), document.querySelector('.command-dock')], swap, () => (at && to === 'rooms' ? [...$('page-view').querySelectorAll(`[data-room="${CSS.escape(at)}"]`)].find((c) => c.getBoundingClientRect().width) : null));
}
// The Warm cache's XP a jack out paid (floorplan.mjs jackOut: warmPaid), as Banked's lead: the bar filling, the ladder.
function warmPaid(events) {
  const x = events.find((e) => e.type === 'xp' && e.warmPaid != null);
  if (!x) return '';
  const h = hackerOf(campaign), need = xpToNext(h.level), up = events.some((e) => e.type === 'level-up');
  const to = need && h.level < LOADOUT.maxLevel ? Math.min(1, h.xp / need) : 1;
  return V.warmPaidLead({ level: h.level, from: up ? 0 : Math.max(0, (h.xp - x.amount) / (need || 1)), to, up }, x.warmPaid, x.amount);
}
// What an achievement brought (the picked *Delivered*): each reward chip on its Log line flies to the Rig tab, which counts
// it in (New); New plays once they're in. Without the line on screen (a phone, Comms shut): the count, no flight.
let getsFlying = 0;
function deliverGets(e) {
  const tab = document.querySelector('.modules [data-module="rig"]');
  const chips = [...document.querySelectorAll('.pings .ul-get')].slice(-e.gets.length);
  if (!tab || !chips.length || !canMove() || !chips[0].getBoundingClientRect().width) { rigCount(); return; }
  const t = tab.getBoundingClientRect(), base = rigNew(campaign) - chips.length;
  getsFlying++; setTimeout(() => { getsFlying--; }, chips.length * 220 + 760);
  chips.forEach((c, i) => setTimeout(() => {
    const r = c.getBoundingClientRect(), f = document.createElement('div'); f.className = 'ul-fly'; f.innerHTML = c.outerHTML;
    f.style.transform = `translate(${r.left}px, ${r.top}px)`; document.body.append(f);
    const dx = t.left + t.width / 2 - r.left - r.width / 2, dy = t.top + t.height / 2 - r.top - r.height / 2;
    const a = f.animate([{ transform: `translate(${r.left}px, ${r.top}px)`, opacity: 1 }, { transform: `translate(${r.left + dx * 0.4}px, ${r.top + dy * 0.4 - 30}px) scale(1.1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${r.left + dx}px, ${r.top + dy}px) scale(.4)`, opacity: 0 }], { duration: 700, easing: 'ease-in-out', fill: 'both' });
    a.finished.then(() => { f.remove(); rigCount(base + i + 1); }, () => f.remove());
  }, i * 220));
  setTimeout(() => feel.say('fresh'), chips.length * 220 + 600);
}
// One mark for what's new (the picked *Dot*, view.mjs freshOn): an amber dot on the tab, on the page's own tab and on
// each new thing. Pointing at the thing clears it; the tabs clear with the last one under them.
const FRESH = [
  { tab: 'skills', sel: (k) => `[data-mark="${CSS.escape(k)}"]` },
  { tab: 'daemons', sel: (k) => `[data-dmn-sel="${CSS.escape(k.split(':')[0])}"]` },
  { tab: 'codex', sel: (k) => `.cx-row[data-codex="${CSS.escape(k.split('@')[0])}"]` },
];
let freshKey = '';
// A folded index group's heading carries the dot of a new row inside it (collection-view.mjs foldGroup).
function foldNew() { for (const g of document.querySelectorAll('#page-view .lg-grp')) g.querySelector('.lg-grp-b')?.classList.toggle('has-new', !!g.querySelector('.is-new')); }
function markFresh() {
  if (module === 'combat') return; // nothing new is marked mid-fight
  const key = `${campaign.serial}|${module}|${loadoutTab}|${codexTab}|${rigTab}|${casingSec}|${rigFresh(campaign).length}|${$('page-view')?.childElementCount}`;
  if (key === freshKey && !document.querySelector('#page-view .was-new')) return foldNew(); // nothing changed since the last pass (the log, the page)
  freshKey = key;
  const view = $('page-view');
  for (const f of FRESH) for (const k of V.freshOn(campaign, f.tab)) view?.querySelectorAll(f.sel(k)).forEach((el) => { if (!el.classList.contains('is-new')) { el.classList.add('is-new'); el.dataset.fresh = `${f.tab}|${k}`; } });
  if (module === 'rig') for (const x of rigFresh(campaign)) { // a reward's tile on the Rig, and its section (Casing's rail)
    view?.querySelectorAll(x.sel).forEach((el) => { if (!el.classList.contains('is-new')) { el.classList.add('is-new'); el.dataset.fresh = `rig|${x.sel}`; } });
    if (x.sec) view?.querySelector(`[data-cs-sec="${x.sec}"]`)?.classList.add('has-new');
  }
  foldNew();
  const codex = V.freshOn(campaign, 'codex').length > 0;
  document.querySelectorAll('.modules [data-module="codex"], .ph-row[data-module="codex"], [data-codex-tab="codex"]').forEach((el) => el.classList.toggle('has-new', codex));
  const ph = $('ph-tabs'); if (ph) { const lo = !$('new-loadout').hidden; ph.querySelector('[data-module="loadout"]')?.classList.toggle('has-new', lo); ph.querySelector('[data-phone="more"]')?.classList.toggle('has-new', codex || rigNew(campaign) > 0); }
  document.querySelector('.ph-row[data-module="rig"]')?.classList.toggle('has-new', rigNew(campaign) > 0);
}
document.addEventListener('pointerover', (e) => {
  const el = e.target.closest?.('.is-new[data-fresh]');
  if (!el) return;
  const [tab, key] = el.dataset.fresh.split('|');
  if (tab === 'rig') { const x = rigFresh(campaign).find((u) => u.sel === key); sawRigOne(campaign, key); if (x?.sec && !rigFresh(campaign).some((u) => u.sec === x.sec)) document.querySelector(`#page-view [data-cs-sec="${x.sec}"]`)?.classList.remove('has-new'); rigCount(); } else V.seeOne(campaign, tab, key);
  el.classList.replace('is-new', 'was-new'); delete el.dataset.fresh;
  foldNew();
  save(); markDirty();
});
// The Rig tab's New count (achievements.mjs rigNew): up to n of what just landed counted in, as each arrives.
function rigCount(n = Infinity) {
  const tab = document.querySelector('.modules [data-module="rig"]');
  if (!tab) return;
  const all = rigNew(campaign), k = Math.min(all, n);
  let c = tab.querySelector('.rig-new'); if (!c) { c = document.createElement('span'); c.className = 'count new rig-new'; tab.append(c); }
  c.hidden = !k; c.textContent = k; c.title = `${k} new`;
}
// The Spark's flight: the strip shows the numbers from before the room until the rung lands (640 ms), then the rung grows
// in, the numbers count up, the box flares once and Bonus plays. Transform and opacity only; nothing runs once it lands.
function warmSpark(sp, wait) {
  const box = $('page-view')?.querySelector('.fp-warm');
  if (!box) return;
  const pct = (n) => Math.round(WARM.xp * 100 * n), lad = box.querySelector('.fp-ladder'), rung = lad?.children[sp.n - 1];
  const put = (sel, v) => { const e = box.querySelector(sel); if (e) e.textContent = v.toLocaleString('en-US'); };
  const before = Math.max(0, sp.held - sp.add);
  rung?.classList.remove('on'); put('.w-pn', pct(sp.n - 1)); put('.w-sn', WARM.scavenge * (sp.n - 1)); put('.w-hn', before);
  setTimeout(() => {
    if (!box.isConnected) return;
    const to = (rung?.getBoundingClientRect().width ? rung : box).getBoundingClientRect(), a = sp.from;
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
    const at = (x, y, k) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})`;
    const f = document.createElement('i'); f.className = 'x-spark'; document.body.append(f);
    const fl = f.animate([{ transform: at(x0, y0, 0.9), opacity: 0 }, { transform: at(x0 + (x1 - x0) * 0.2, Math.min(y0, y1) - 60, 1.05), opacity: 1, offset: 0.3 }, { transform: at(x1, y1, 0.85), opacity: 1, offset: 0.9 }, { transform: at(x1, y1, 0.5), opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' });
    fl.finished.then(() => f.remove(), () => f.remove());
    setTimeout(() => {
      if (!box.isConnected) return;
      if (rung) { rung.classList.add('on'); rung.animate([{ transform: 'scaleY(0)', opacity: 0.3 }, { transform: 'scaleY(1.25)', opacity: 1, offset: 0.7 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
      const count = (sel, a, b, ms, steps) => { for (let i = 1; i <= steps; i++) setTimeout(() => put(sel, Math.round(a + ((b - a) * i) / steps)), (ms * i) / steps); };
      count('.w-pn', pct(sp.n - 1), pct(sp.n), 200, 1); count('.w-sn', WARM.scavenge * (sp.n - 1), WARM.scavenge * sp.n, 200, 1); count('.w-hn', before, sp.held, 520, 8);
      box.classList.add('x-flare'); setTimeout(() => box.classList.remove('x-flare'), 800); // the designer's flare: the box rings as it lands
      feel.say('bonus');
    }, 640);
  }, wait);
}
// Losing's seams (the *Drop*): the hold before NO CARRIER has no word, NET stutters out and stays dark while the server
// holds you off. When it opens, NET blinks amber, a ping line says so under Contracts, its Connect sweeps and New plays.
let dropOf = null; // { id, name, until }: the server that holds you off
function dropNet(now = Date.now()) {
  const loc = currentLocation(campaign) || campaign.locations?.find((l) => (l.lockUntil || 0) > now);
  const until = Math.max(now + SFX.stutterMs, loc?.lockUntil || 0);
  sfx.until.drop = now; sfx.until.lost = until; markDirty();
  dropOf = loc && loc.lockUntil > now ? { id: loc.id, name: loc.name, until } : null;
}
function dropCheck(now) {
  if (!dropOf || now < dropOf.until) return;
  const d = dropOf; dropOf = null;
  sfx.until.open = now + SFX.blinkMs;
  const list = commsOf(campaign);
  list.unshift({ id: (campaign.commsSeq = (campaign.commsSeq || 0) + 1), t: now, seen: true, kind: 'net', label: 'Open', from: d.name, text: `${d.name} stopped tracing you.`, go: `map:${d.id}`, beep: false });
  feel.say('new');
  connSweep = d.id;
  markDirty();
}
let connSweep = null; // a Connect to sweep once it's drawn
function sweepConnect() {
  if (!connSweep) return;
  const b = [...document.querySelectorAll(`[data-command="connect ${CSS.escape(connSweep)}"], [data-mem-ask="${CSS.escape(connSweep)}"]`)].find((x) => x.offsetParent);
  if (!b) return;
  connSweep = null;
  b.classList.remove('conn-sweep'); void b.offsetWidth; b.classList.add('conn-sweep');
  setTimeout(() => b.classList.remove('conn-sweep'), 2000);
}
// A program's cue (routines.mjs CUES), the ways Settings' Cues keys allow: its voice, the screen's edge glinting in its
// colour (red for a tell or low Integrity, amber for a drop), a buzz.
// Its voice is the Chime (cues.mjs, r13-fight-cues C): one bell, its contour the meaning.
const CUE_OUT = { tell: ['chime-tell', {}, [6, 30, 6], 'var(--hot)'], low: ['chime-low', {}, [20, 40, 20], 'var(--hot)'], drop: ['chime-drop', {}, 12, 'var(--amber)'] };
function cueOut(c) {
  const [voice, opts, buzz, color] = CUE_OUT[c] || [], on = V.cuesOf(campaign);
  if (!voice) return;
  if (on.sound) feel.say(voice, opts);
  if (on.buzz && campaign.settings.haptics) feel.buzz('cue', buzz);
  if (on.flash) {
    const g = document.querySelector('.cue-glint') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cue-glint' }));
    g.style.setProperty('--c', color); g.classList.remove('go'); void g.offsetWidth; g.classList.add('go');
  }
}
// ---------- while you look away (away.mjs) ----------
// The tally of what your program played on this visit, copied each batch: a jack out takes the visit, and the
// auto jack-out's card leads with it (*While you were away*).
let awaySnap = null, autoOut = false;
function awayRows() {
  if (!autoOut) return null;
  autoOut = false;
  const A = AW.awayOf(campaign) || awaySnap?.A, rows = AW.recapRows(A, campaign.run?.integrity ?? A?.now ?? 0, R_rails(campaign).jackOut);
  awaySnap = null;
  return rows;
}

// ---------- the rooms playtest (floorplan.mjs) ----------
// A button on the rooms page: a move on the map, or the room's verb. A fight starts paused on the Fight page.
function roomsClick(verb, arg) {
  AW.clearStop(campaign); // the held stop goes once you act (r13-away-stop B · Door)
  LINE.clearCallouts(); // ls's tags go with your next move
  if (verb !== 'go') feel.key('click'); // a step has its own sound as you arrive (render: the Line)
  if (realSave && coop?.intercept(`${verb} ${arg || ''}`.trim(), campaign)) return; // a co-op guest follows: the host moves the party
  if ($('notice').classList.contains('sticky')) notice(''); // a long one (ls, map) goes with your next move
  roomsDone(FP.act(campaign, verb, arg, { pause: true }));
}
function roomsDone(events) {
  if (campaign.encounter?.rooms && active(campaign) && !campaign.encounter.paused && events.some((e) => e.type === 'engage')) campaign.encounter.paused = true;
  react(events);
  const warning = events.findLast((e) => e.type === 'warning');
  if (warning) notice(warning.message, true);
  if (events.some((e) => e.type === 'engage') && active(campaign)) { go('combat'); notice('Fight paused. Any order starts it.'); }
  else if (events.some((e) => e.type === 'jacked-out') && !campaign.roomsPlay) hangUp(events); // the network: home is the map
  // (a disconnect: NO CARRIER, in react, takes you to the map under its static: nocarrier.mjs)
  else if (module !== 'rooms' && !active(campaign) && !events.some((e) => e.type === 'disconnected')) go('rooms', true);
  save(); // the network's rooms are on your save (the playtest's never are: save skips it)
  markDirty();
}
// What happens on the server goes up as a notice (there's no tty on the page): the last few lines of a batch (a move, a
// respawn, a fight's end), ls and map in full. A step or a fight starting says nothing: the map and the pop-up show it.
const ROOMS_SAY = ['rooms', 'rooms-good', 'rooms-bad', 'rooms-out', 'jacked-out', 'thread', 'thread-temp', 'thread-dark', 'thread-done']; // a thread's lines too (threads.mjs; what's said goes in its own panel)
function roomsSay(events) {
  const said = events.filter((e) => ROOMS_SAY.includes(e.type));
  if (!said.length) return;
  const out = said.findLast((e) => e.type === 'rooms-out');
  const ls = out && replyTo === 'ls' && module === 'rooms' ? PROMPT.lsCallouts(campaign) : null;
  if (ls && LINE.callouts(ls, { motion: canMove() })) return notice(`${ls.length} rooms`); // the *Callouts*: ls's tags go to the rooms
  if (out) return notice(out.message, false, null, true);
  notice(said.slice(-3).map((e) => e.message).join(' '), said.some((e) => e.type === 'rooms-bad'));
}
// The pop-up (floorplan-view.mjs): a room you've seen opens it; ×, Esc or the map's background closes it.
document.addEventListener('click', (e) => {
  if (campaign.rooms && e.target.closest?.('#notice.sticky') && !e.target.closest('button')) { notice(''); return; }
  if (module !== 'rooms' || !campaign.rooms) return;
  // A puzzle room's board (puzzle-view.mjs): × or Close puts it away, Play on the room's card brings it back, the
  // sweep's Ping and Dig switch what a click on a cell does.
  if (e.target.closest?.('[data-pz-close]')) { closePanel(campaign); feel.key('click'); markDirty(); return; }
  if (e.target.closest?.('[data-th-close]')) { thUi.closed = campaign.threads?.said?.n ?? null; feel.key('click'); markDirty(); return; } // a thread's dialogue (threads-view.mjs)
  if (e.target.closest?.('[data-pz-open]')) { openPanel(); closePop(campaign); feel.key('click'); markDirty(); return; }
  const mode = e.target.closest?.('[data-pz-mode]');
  if (mode && !mode.disabled) { pzUi.mode = mode.dataset.pzMode; feel.key('click'); markDirty(); return; }
  const t = e.target.closest?.('[data-fp-sel]');
  if (t) { pickRoom(campaign, t.dataset.fpSel); feel.key('click'); markDirty(); return; }
  const bg = e.target.closest?.('.fp-map') && !e.target.closest('.fp-pop, .pz-panel, [data-rooms], [data-fp-sel], [data-fp-zoom]');
  if ((e.target.closest?.('[data-fp-pop-close]') || bg) && popOf(campaign)) { closePop(campaign); markDirty(); }
});
// The chase's keys: the arrows move, space waits (not while you type).
document.addEventListener('keydown', (e) => {
  // SCAN on a room's chip (floorplan-view.mjs): Enter or space scans; the chip around it walks.
  const sb = e.target.closest?.('.fp-scanbtn');
  if (sb && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (sb.dataset.command) run(sb.dataset.command); return; }
  const g = e.target.closest?.('[data-rooms]');
  if (g && (e.key === 'Enter' || e.key === ' ') && g.tagName !== 'BUTTON') { e.preventDefault(); roomsClick(g.dataset.rooms, g.dataset.arg); return; }
  const t = e.target.closest?.('[data-fp-sel]');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickRoom(campaign, t.dataset.fpSel); markDirty(); }
  if (e.key === 'Escape' && module === 'rooms' && campaign.rooms && panelRoom(campaign) && !gainOpen()) { closePanel(campaign); markDirty(); return; }
  if (e.key === 'Escape' && module === 'rooms' && campaign.rooms && document.getElementById('th-panel') && !gainOpen()) { thUi.closed = campaign.threads?.said?.n ?? null; markDirty(); return; } // a thread's dialogue (threads-view.mjs)
  if (e.key === 'Escape' && module === 'rooms' && campaign.rooms && popOf(campaign)) { closePop(campaign); markDirty(); }
});
// Put the pop-up beside its room: right, left, below or above, the first side where it fits whole on screen without
// covering the room (on a phone it spans the map, so below or above). Measured again only when the room, the map's
// size or the card's size changes, so a scroll or a redraw never moves it.
let fpPopAt = null;
let widenFrom = null; // the view as it stood before a race or a pack widened the Fit
// The *Widen*: the room map eases from the view it showed to the wider one, transform only (the new view starts drawn as
// the old and settles); a phone, whose map sits in the page's flow, cross-fades. Not while you've zoomed in.
function easeRooms({ vb: [x0, y0, w0, h0], W, H }) {
  const svg = [...$('page-view').querySelectorAll('.fp-svg')].find((x) => getComputedStyle(x).display !== 'none');
  if (!svg || svg.classList.contains('zoomed')) return;
  const [x1, y1, w1, h1] = (svg.getAttribute('viewBox') || '').split(' ').map(Number);
  if (!(w1 > 0) || (Math.abs(x1 - x0) < 0.5 && Math.abs(y1 - y0) < 0.5 && Math.abs(w1 - w0) < 0.5 && Math.abs(h1 - h0) < 0.5)) return;
  if (svg.classList.contains('tall')) { svg.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }); return; }
  const z = 1.3, s0 = Math.min(W / w0, H / h0, z), s1 = Math.min(W / w1, H / h1, z), k = s0 / s1;
  const dx = ((x1 + w1 / 2) - (x0 + w0 / 2)) * s0, dy = ((y1 + h1 / 2) - (y0 + h0 / 2)) * s0;
  svg.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
const swells = []; // the rings of what just stepped (the hunter at your fog's edge, a rival, a pack): each swells once
let fpWas = {}; // where you and the hunter stood at the last redraw, on which visit: a step plays its travel (travelfx.mjs)
let fpFresh = []; // rooms seen or discovered since the last redraw of the rooms page: they resolve on it
function placeRoomsPop() {
  if (F.isPhone()) return; // a phone: the room's card is in the sheet (phPops)
  const pop = $('fp-pop');
  if (!pop) { fpPopAt = null; return; }
  const box = pop.parentElement, id = pop.dataset.pop;
  const tile = [...box.querySelectorAll(`.fp-room[data-room="${CSS.escape(id)}"] .fp-body`)].map((t) => zr(t.getBoundingClientRect())).find((r) => r.width > 0); // the chip itself: its pulsing ring and badges move
  if (!tile) { pop.style.visibility = 'hidden'; return; }
  const c = zr(box.getBoundingClientRect()), t = { l: tile.left - c.left, t: tile.top - c.top, r: tile.right - c.left, b: tile.bottom - c.top };
  pop.style.maxHeight = '';
  const w = pop.offsetWidth, h = pop.offsetHeight;
  // Every room drawn (a ? too) and the map's own furniture (Contracts, ⤢): the card keeps off them all.
  const rel = (r) => ({ l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top });
  const tiles = [...box.querySelectorAll('.fp-room .fp-body')].map((x) => zr(x.getBoundingClientRect())).filter((r) => r.width > 0).map(rel);
  const furniture = [...box.querySelectorAll(':scope > .fp-ctrack, :scope > .fp-zoom')].map((x) => zr(x.getBoundingClientRect())).filter((r) => r.width > 0).map(rel);
  const key = [id, Math.round(c.width), Math.round(c.height), Math.round(t.l), Math.round(t.t), w, h, tiles.length].join('|');
  if (fpPopAt?.key === key) { pop.style.left = fpPopAt.left; pop.style.top = fpPopAt.top; pop.style.maxHeight = fpPopAt.maxHeight; pop.style.visibility = 'visible'; return; }
  const m = 8, gap = 12, W = c.width, H = c.height;
  // What you can see of the map: on a phone the strip sticks over its top and the prompt over its bottom.
  const hudEl = box.parentElement.querySelector('.fp-hud'), hud = hudEl && zr(hudEl.getBoundingClientRect()), formEl = $('command-form'), form = formEl && zr(formEl.getBoundingClientRect()), vh = innerHeight / Z();
  const seeTop = Math.max(m, (hud && getComputedStyle(box.parentElement.querySelector('.fp-hud')).position === 'sticky' ? hud.bottom : 0) - c.top + m);
  const seeBot = Math.min(H - m, Math.min(vh, form && form.top > 0 ? form.top : vh) - c.top - m);
  const clampX = (x) => Math.max(m, Math.min(W - w - m, x)), clampY = (y, lo, hi) => Math.max(lo, Math.min(hi - h, y));
  const sides = (lo, hi) => [
    { left: t.r + gap, top: clampY(t.t - 10, lo, hi), ok: t.r + gap + w <= W - m && h <= hi - lo },
    { left: t.l - gap - w, top: clampY(t.t - 10, lo, hi), ok: t.l - gap - w >= m && h <= hi - lo },
    { left: clampX((t.l + t.r) / 2 - w / 2), top: t.b + gap, ok: t.b + gap + h <= hi },
    { left: clampX((t.l + t.r) / 2 - w / 2), top: t.t - gap - h, ok: t.t - gap - h >= lo },
    // Failing those, the map's corners: the card docks in open ground, away from the room (right first).
    ...[[W - w - m, Math.max(lo, ...furniture.filter((r) => r.l > W / 2 && r.t < H / 2).map((r) => r.b + gap))], [W - w - m, hi - h], [m, hi - h], [m, lo]].map(([left, top]) => ({ left, top, ok: top >= lo && top + h <= hi })),
  ];
  // Of the places that fit, the one that hides the fewest rooms (ties: right, left, below, above, then the corners).
  const over = (x, r) => !(x.left + w <= r.l || x.left >= r.r || x.top + h <= r.t || x.top >= r.b);
  const hides = (x) => tiles.filter((r) => over(x, r)).length + 9 * furniture.filter((r) => over(x, r)).length;
  const best = (list) => list.filter((x) => x.ok).map((x) => ({ ...x, n: hides(x) })).sort((p, q) => p.n - q.n)[0];
  let at = best(sides(seeTop, seeBot)) || best(sides(m, H - m));
  if (!at) { // no side holds it whole: the roomiest of below and above, and the card scrolls
    const below = H - m - (t.b + gap), above = t.t - gap - m;
    const room = Math.max(120, Math.max(below, above));
    pop.style.maxHeight = room + 'px';
    at = { left: clampX((t.l + t.r) / 2 - w / 2), top: below >= above ? t.b + gap : Math.max(m, t.t - gap - Math.min(h, room)) };
  }
  pop.style.left = Math.round(at.left) + 'px'; pop.style.top = Math.round(at.top) + 'px'; pop.style.visibility = 'visible';
  const fresh = fpPopAt?.id !== id;
  fpPopAt = { key, id, left: pop.style.left, top: pop.style.top, maxHeight: pop.style.maxHeight };
  if (fresh) { const r = pop.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) pop.scrollIntoView({ block: 'nearest' }); }
}
addEventListener('resize', () => { if (module === 'rooms') { applyFpZoom(); placeRoomsPop(); } });
// The room map zooms and pans like the network map: the wheel zooms around the cursor (up to 4×), a drag pans, a
// double-click on the map's background (or ⤢) fits the server again. One zoom for each way the map stands (wide and
// tall); kept here, not on the save, and put back after every redraw. A new visit (another server, or this one again)
// opens on the Fit.
const fpZoom = { wide: { k: 1, cx: 0, cy: 0 }, tall: { k: 1, cx: 0, cy: 0 }, visit: null };
const fpZoomOf = (svg) => fpZoom[svg.classList.contains('tall') ? 'tall' : 'wide'];
function applyFpZoom() {
  const R = campaign.rooms, visit = R ? `${R.id}:${R.visits}` : null;
  if (visit !== fpZoom.visit) { fpZoom.visit = visit; fpZoom.wide.k = 1; fpZoom.tall.k = 1; }
  for (const svg of $('page-view')?.querySelectorAll('.fp-svg') || []) {
    const z = fpZoomOf(svg), [x, y, w, h] = baseVb(svg);
    if (z.k <= 1) { z.k = 1; svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); svg.classList.remove('zoomed'); continue; }
    const zw = w / z.k, zh = h / z.k;
    z.cx = Math.max(x + zw / 2, Math.min(x + w - zw / 2, z.cx));
    z.cy = Math.max(y + zh / 2, Math.min(y + h - zh / 2, z.cy));
    svg.setAttribute('viewBox', `${z.cx - zw / 2} ${z.cy - zh / 2} ${zw} ${zh}`);
    svg.classList.add('zoomed');
  }
}
function fpZoomReset() { fpZoom.wide.k = 1; fpZoom.tall.k = 1; applyFpZoom(); placeRoomsPop(); }
document.addEventListener('wheel', (e) => {
  const svg = e.target.closest?.('.fp-svg');
  if (!svg) return;
  e.preventDefault();
  const z = fpZoomOf(svg), [x, y, w, h] = baseVb(svg);
  if (z.k <= 1) { z.cx = x + w / 2; z.cy = y + h / 2; }
  const p = svgPoint(svg, e), k0 = z.k, k = Math.max(1, Math.min(4, k0 * (e.deltaY < 0 ? 1.25 : 1 / 1.25)));
  z.cx = p.x + (z.cx - p.x) * (k0 / k);
  z.cy = p.y + (z.cy - p.y) * (k0 / k);
  z.k = k;
  applyFpZoom(); placeRoomsPop();
}, { passive: false });
let fpDrag = null;
document.addEventListener('pointerdown', (e) => {
  const svg = e.target.closest?.('.fp-svg');
  if (svg && fpZoomOf(svg).k > 1 && e.button === 0) { const z = fpZoomOf(svg); fpDrag = { z, x: e.clientX, y: e.clientY, cx: z.cx, cy: z.cy, moved: false, scale: svg.getScreenCTM().a }; }
});
document.addEventListener('pointermove', (e) => {
  if (!fpDrag) return;
  const dx = e.clientX - fpDrag.x, dy = e.clientY - fpDrag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) fpDrag.moved = true;
  if (!fpDrag.moved) return;
  fpDrag.z.cx = fpDrag.cx - dx / fpDrag.scale;
  fpDrag.z.cy = fpDrag.cy - dy / fpDrag.scale;
  applyFpZoom(); placeRoomsPop();
});
document.addEventListener('pointerup', () => { if (fpDrag?.moved) { const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 0); } fpDrag = null; });
document.addEventListener('dblclick', (e) => { if (!F.isPhone() && e.target.closest?.('.fp-svg') && !e.target.closest('[data-rooms], [data-fp-sel]')) fpZoomReset(); });
document.addEventListener('click', (e) => { if (e.target.closest?.('[data-fp-zoom]')) fpZoomReset(); });
// The Pack's popover (floorplan-view.mjs): its button opens and closes it; a click outside it or Esc closes it.
document.addEventListener('click', (e) => {
  if (e.target.closest?.('[data-fp-pack]')) { packUi.open = !packUi.open; feel.key('click'); markDirty(); return; }
  if (packUi.open && !e.target.closest?.('.fp-packpop')) { packUi.open = false; markDirty(); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && packUi.open) { packUi.open = false; e.stopImmediatePropagation(); markDirty(); } }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lu.showing()) lu.dismiss(); }); // the level-up (levelup-ui.mjs)
// The gain card: a pull pops a one-row card that fades on its own; a jack-out shows everything
// banked and waits for Enter (or a click, or the next command).
let gainTimer = 0;
// A reward card's row as it lands: an item by its rarity (cues.mjs drop), a daemon into your pack in its voice, a
// blueprint into your pack; anything else `plain` (a tick).
// at: when the row lands (ms); a rare item's swell starts before it, so its hit lands with the row.
function rowVoice(el, node, at, plain) {
  const k = node.className, r = dropRarity(/ r-(\w+)/.exec(k)?.[1]), item = /k-item/.test(k);
  setTimeout(() => {
    if (el.hidden) return;
    if (item) feel.add('drop', null, null, { rarity: r });
    else feel.add(/k-daemon/.test(k) ? 'caught' : /k-blueprint/.test(k) ? 'pack' : /k-mastery/.test(k) ? 'fresh' : /k-held/.test(k) ? 'bonus' : plain, null); // an ability's next tier: New; the Warm cache's held XP: Bonus
  }, Math.max(0, at - (item ? DROP[r].lead * 1000 : 0)));
}
// Rewards land in one place: a centred card (a toast for small things). A card already up queues the next.
let gainQueue = [];
// A won fight plays out first: a card that came with its batch (Taken over, Contract delivered, a toast) waits until you
// leave the fight, so the kill, a boss's Blackout and the spoils card are never covered (go() lets them out).
let winHold = false, afterFight = [];
function whenFightLeft(fn) { if (winHold) afterFight.push(fn); else fn(); }
function fightLeft() { winHold = false; const q = afterFight; afterFight = []; if (q.length) setTimeout(() => q.forEach((f) => f()), 450); }
function showGain(kicker, name, rows, toast, lead = '', go = !toast) {
  const el = $('gain');
  if (!el) return;
  if (winHold) return whenFightLeft(() => showGain(kicker, name, rows, toast, lead, go));
  if (gainOpen()) { gainQueue.push([kicker, name, rows, toast, lead, go]); return; } // never over a card that waits for Enter
  if (connecting()) return whenConnected(() => showGain(kicker, name, rows, toast, lead, go)); // never over the connect
  clearTimeout(gainTimer);
  el.className = `gain${toast ? ' toast' : ''}`;
  el.innerHTML = V.gainMarkup(kicker, name, rows, go, lead);
  el.hidden = false;
  const motion = campaign.settings.motion !== false;
  const lost = kicker === 'No carrier'; // the loss card: no tick a row, one soft knock as the last settles (cues.mjs loss-card)
  if (lost) feel.say('loss-card', { rows: el.querySelectorAll('.sp-row').length || 1 });
  el.querySelectorAll('.sp-row').forEach((node, i) => {
    if (!toast && !lost) rowVoice(el, node, 260 + i * 110, 'cycle');
    if (motion) setTimeout(() => { if (!el.hidden) node.querySelectorAll('[data-decode]').forEach((n) => decode(n)); }, 260 + i * 110);
  });
  if (kicker === 'Contract delivered') { const r = rows.find((x) => x.kind === 'credits'); paid.cardFlight(el, Number(String(r?.qty || '').replace(/\D/g, '')) || 0); } // the *Flight* (paid.mjs)
  if (toast) gainTimer = setTimeout(() => { el.classList.add('out'); gainTimer = setTimeout(hideGain, 400); }, 2600);
}
// A reward outside a fight: the event's own line, plus whatever XP and Fresh came with it in the same batch.
function rewardCard(kicker, e, events, toast = false) {
  const name = e.location ? campaign.locations?.find((l) => l.id === e.location)?.name || '' : '';
  const rows = [{ label: String(e.message || '').replace(/^[A-Z ]+: /, '').replace(/\.$/, ''), qty: '', kind: 'found', text: e.message || '' }, ...V.spoilsOf(events.filter((x) => ['xp', 'fresh', 'code'].includes(x.type) && x.id > e.id - 6))];
  showGain(kicker, name, rows, toast);
}
// The takeover with its vault's receipt (receipts.mjs): the receipt and five stamps; a stamp or Later closes it.
function receiptCard(e, events) {
  const name = campaign.locations?.find((l) => l.id === e.location)?.name || '';
  showGain(`${name} · Taken over`, '', V.spoilsOf(events.filter((x) => ['xp', 'fresh', 'code'].includes(x.type) && x.id > e.id - 6)), false, V.receiptLead(campaign, e.receipt), false);
}
// A receipt stamped (the picked *Then the part*): the ink lands on the receipt in the faction's colour (Ack), the next pip
// fills on its stamp, and the card closes a beat later. A full tally pays: the pips flash, the part lifts off the stamp
// and flies to Loadout (Pack), the rep rises in the faction's colour. Transform and opacity only.
function stampFx(btn) {
  const card = btn.closest('.sp-card'), f = btn.dataset.gainCmd.split(' ')[2], S = STAMPS[f], color = FACTIONS[f]?.color || 'var(--amber)';
  const before = tallyOf(campaign, f), piece = PIECES[f]?.name;
  run(btn.dataset.gainCmd);
  const full = !!piece && tallyOf(campaign, f) < before + 1; // the tally paid a part and started over
  card?.classList.add('stamped'); // the other stamps and Later wait for the card to go
  const motion = canMove(), A = (el, kf, o) => el.animate(kf, { fill: 'both', ...o });
  const block = card?.querySelector('.rc-block');
  if (block && motion) {
    const ink = document.createElement('span'); ink.className = 'rc-ink'; ink.style.setProperty('--fc', color); ink.innerHTML = `<b>${V.esc(S.done.toUpperCase())}</b><small>${V.esc(FACTIONS[f].short)}</small>`; block.append(ink);
    A(ink, [{ opacity: 0, transform: 'rotate(-8deg) scale(1.9)' }, { opacity: 1, transform: 'rotate(-8deg) scale(.95)', offset: 0.55 }, { opacity: 0.92, transform: 'rotate(-8deg) scale(1)' }], { duration: 320, delay: 120, easing: 'cubic-bezier(.3,.9,.3,1.15)' });
  }
  feel.say('ack', null, 240);
  const pips = [...btn.querySelectorAll('.rc-pips i')], pip = pips[Math.min(before, pips.length - 1)];
  if (pip) setTimeout(() => { pip.classList.add('on'); if (motion) A(pip, [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, fill: 'none' }); }, 450);
  let close = 1400;
  if (full) {
    const tab = document.querySelector('.modules [data-module="loadout"]:not([hidden])') || document.querySelector('#ph-tabs [data-module="loadout"]');
    setTimeout(() => { if (motion) A(btn.querySelector('.rc-pips'), [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 500, fill: 'none' }); }, 800);
    setTimeout(() => {
      const r = btn.getBoundingClientRect(), from = [r.left + r.width / 2, r.top + r.height / 2], t = tab?.getBoundingClientRect();
      if (motion && t) flyChip(`<span class="rw">${glyph('part')}<b>${V.esc(piece)}</b></span>`, from, [t.left + t.width / 2, t.top + t.height / 2], 900, 70);
      if (motion) { const rep = document.createElement('div'); rep.className = 'pay-fly'; rep.innerHTML = `<span class="rw rep" style="--fc:${color}">${glyph('f-' + f)}<b>+${RECEIPT.rep}</b></span>`; document.body.append(rep); const at = (y) => `translate(${from[0]}px, ${y}px) translate(-50%, -50%)`; A(rep, [{ transform: at(from[1] - 10), opacity: 0 }, { transform: at(from[1] - 46), opacity: 1, offset: 0.3 }, { transform: at(from[1] - 56), opacity: 0 }], { duration: 1500 }).finished.then(() => rep.remove(), () => rep.remove()); }
    }, 950);
    setTimeout(() => feel.say('pack'), 1800);
    close = 2400;
  }
  setTimeout(() => { card?.classList.remove('stamped'); hideGain(); }, close);
}
// A chip or a glyph flying from one point to another: lifts, carries in an arc, settles and goes (paid.css .pay-fly).
function flyChip(html, from, to, dur = 620, lift = 60) {
  const f = document.createElement('div'); f.className = 'pay-fly lot'; f.innerHTML = html; document.body.append(f);
  const at = (x, y, k) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})`;
  f.animate([{ transform: at(from[0], from[1], 0.5), opacity: 0 }, { transform: at(from[0] + (to[0] - from[0]) * 0.25, from[1] - lift, 1.15), opacity: 1, offset: 0.35 }, { transform: at(to[0], to[1], 0.8), opacity: 0.95, offset: 0.92 }, { transform: at(to[0], to[1], 0.3), opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }).finished.then(() => f.remove(), () => f.remove());
}
// Handling gear (round 3). Each runs off the page as it was (react comes before the redraw), then plays on the new one.
//   Seat, the *Rack*: the old piece slides out, the new one slides in from the rig's side and clicks home; its gains rise
//   off the slot (off the row you pressed when the slot is off screen). A unique's first time on: its gold Rule draws
//   down the slot and a sweep crosses it, Trailer's weight under the sound.
//   A set bonus turning on, the *Count*: each worn piece's count ticks up in turn, a note each, and the bonus slides
//   into Set bonuses with a sweep.
//   Scrap, the *Melt*: the row comes apart into rising 1s and 0s and its components fly into Materials with a +N.
const SET_BEAT = 0.14, SET_START = 0.22;
function gearFx(e, events) {
  const pv = $('page-view'), motion = canMove();
  if (e.gains?.length) return meltFx(e, events);
  if (!/ loaded in slot /.test(e.message || '')) { if (!events.some((x) => x.type === 'gear' && / loaded in slot /.test(x.message || ''))) feel.add('ack', null); return; } // unloads; a swap's 'back in the stash' rides the load
  const it = (campaign.stash || []).find((x) => x.id === e.item); if (!it) return feel.add('ack', null);
  const swapEv = events.find((x) => x.type === 'gear' && / back in the stash\./.test(x.message || '')), out = swapEv && campaign.stash.find((x) => x.id === swapEv.item);
  const row = pv?.querySelector(`.silk-tile[data-pdetail="${CSS.escape(it.id)}"]`), kind = row?.dataset.kind;
  const read = row?.querySelector('.set-chip'), n = read ? Number(/▲ (\d+)\//.exec(read.textContent)?.[1]) || 0 : 0;
  const seen = (campaign.uniqOn ||= Object.fromEntries(loadedNow().filter((x) => x.unique && x.id !== it.id).map((x) => [x.unique, 1])));
  const first = !!it.unique && !seen[it.unique] && !n; if (it.unique) seen[it.unique] = 1;
  if (n) feel.say('set-click', { beats: Array.from({ length: n }, (_, i) => SET_START + i * SET_BEAT), at: SET_START + n * SET_BEAT, n });
  else feel.say(first ? 'seat-unique' : 'seat', { rarity: V.shownRarityOf(it), swap: !!out, at: 0.2 });
  if (!motion || !pv) return;
  const ghost = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); if (!r.width) return null; const g = el.cloneNode(true); g.classList.add('gfx-ghost'); Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); return { g, r }; };
  const oldFp = kind ? ghost(pv.querySelector(`.silk-fp[data-kind="${CSS.escape(kind)}"] .silk-pick`)) : null, rowG = ghost(row), rowR = row?.getBoundingClientRect();
  const chips = V.seatChips(campaign, it, out), hp0 = Number($('integrity-value')?.textContent) || 0;
  afterDraw.push(() => {
    const fp = pv.querySelector(`.silk-fp[data-pdetail="${CSS.escape(it.id)}"]`), pick = fp?.querySelector('.silk-pick'), fR = fp?.getBoundingClientRect();
    const slotSeen = fR && fR.width && fR.bottom > 0 && fR.top < innerHeight, left = /\bat-l\b/.test(fp?.className || '');
    const A = (el, kf, o) => el.animate(kf, { fill: 'both', ...o });
    if (oldFp && slotSeen && out) { document.body.append(oldFp.g); Object.assign(oldFp.g.style, { left: fR.left + (oldFp.r.left - oldFp.r.left) + 'px', top: pick.getBoundingClientRect().top + 'px' }); A(oldFp.g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${left ? -26 : 26}px)` }], { duration: 200, easing: 'cubic-bezier(.5,0,.9,.4)' }).finished.then(() => oldFp.g.remove(), () => oldFp.g.remove()); }
    if (rowG) { document.body.append(rowG.g); A(rowG.g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-14px)' }], { duration: 180, easing: 'ease-in' }).finished.then(() => rowG.g.remove(), () => rowG.g.remove()); }
    if (pick && !n) A(pick, [{ opacity: 0, transform: `translateX(${left ? 30 : -30}px)` }, { opacity: 1, transform: 'translateX(-2px)', offset: 0.82 }, { opacity: 1, transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.3,.6,.4,1)' });
    else if (pick) A(pick, [{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'scale(1.02)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' });
    const fx = (cls, r, css = {}) => { const d = document.createElement('div'); d.className = 'gfx-fx ' + cls; Object.assign(d.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }, css); document.body.append(d); return d; };
    if (first && slotSeen) { // its gold Rule down the slot, a sweep across it
      const rule = fx('gfx-rule', { left: fR.left + 1, top: fR.top + 6, width: 2, height: fR.height - 12 });
      A(rule, [{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.35 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.8 }, { transform: 'scaleY(1)', opacity: 0 }], { duration: 1500, delay: 200, easing: 'ease-out' }).finished.then(() => rule.remove(), () => rule.remove());
      const box = fx('gfx-sweepbox', fR), sw = document.createElement('i'); box.append(sw);
      A(sw, [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }], { duration: 640, delay: 200, easing: 'ease-in-out' }).finished.then(() => box.remove(), () => box.remove());
    }
    if (n) { // the *Count*: each worn piece's count back one, then ticking up in turn; the bonus slides into Set bonuses
      const counts = [...pv.querySelectorAll('.silk-fp .silk-set')].filter((c) => c.textContent.includes(`(${n}/`));
      counts.forEach((c) => { c.textContent = c.textContent.replace(`(${n}/`, `(${n - 1}/`); });
      counts.forEach((c, i) => setTimeout(() => { c.textContent = c.textContent.replace(`(${n - 1}/`, `(${n}/`); c.classList.add('gfx-pop'); A(c, [{ transform: 'scale(1.3)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); }, (SET_START + i * SET_BEAT) * 1000));
      const bonus = [...pv.querySelectorAll('.set-bonus-card .sb.on')].find((x) => x.textContent.trim().startsWith(`(${n})`));
      if (bonus) { bonus.style.opacity = '0'; setTimeout(() => { bonus.style.opacity = ''; A(bonus, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out', fill: 'none' }); const br = bonus.getBoundingClientRect(), box = fx('gfx-sweepbox set', { left: br.left - 4, top: br.top - 2, width: br.width + 8, height: br.height + 4 }), sw = document.createElement('i'); box.append(sw); A(sw, [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }], { duration: 700, easing: 'ease-in-out' }).finished.then(() => box.remove(), () => box.remove()); }, (SET_START + Math.max(1, counts.length) * SET_BEAT) * 1000); }
      return;
    }
    // Integrity, if the load raised it, counts up on the top bar with +N rising off it
    const hp1 = Number($('integrity-value')?.textContent) || 0;
    if (hp1 > hp0) {
      hpHold = { v: hp0 }; $('integrity-value').textContent = hp0;
      const m = $('meter-integrity'), p = document.createElement('span'); p.className = 'cr-plus hp-plus'; p.textContent = `+${hp1 - hp0}`; m?.append(p);
      p.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, transform: 'translateY(-2px)', offset: 0.75 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 1400, delay: 200, fill: 'both' }).finished.then(() => p.remove(), () => p.remove());
      const v = $('integrity-value');
      for (const { t, n: k } of countSteps(hp1 - hp0)) setTimeout(() => { const x = hp0 + k; if (hpHold) hpHold.v = x; v.textContent = x; v.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); if (x >= hp1) hpHold = null; }, 200 + t);
    }
    // its gains rise off the slot, or where the row was when the slot is off screen (a phone)
    const at = slotSeen ? [fR.left + fR.width / 2, fR.top + 6] : rowR ? [rowR.left + rowR.width / 2, rowR.top + 4] : null;
    if (at && chips.length) setTimeout(() => {
      const c = document.createElement('div'); c.className = 'gfx-chips'; c.innerHTML = chips.map(([t, k]) => `<span class="gfx-chip ${k}">${V.esc(t)}</span>`).join('');
      Object.assign(c.style, { left: at[0] + 'px', top: at[1] + 'px' }); document.body.append(c);
      A(c, [{ opacity: 0, transform: 'translate(-50%, -40%)' }, { opacity: 1, transform: 'translate(-50%, -100%)', offset: 0.18 }, { opacity: 1, transform: 'translate(-50%, -120%)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%, -140%)' }], { duration: 1700, delay: 40, easing: 'ease-out' }).finished.then(() => c.remove(), () => c.remove());
    }, 200);
  });
}
const loadedNow = () => V.loadedItems(campaign);
let hpHold = null; // { v }: the Integrity the top bar shows while a load counts it up
// Scrap, the *Melt*: every row that went (react runs on the old page) comes apart into rising 1s and 0s; its
// components fly into Materials, which takes a +N. No card.
function meltFx(e) {
  const pv = $('page-view'), have = new Set((campaign.stash || []).map((x) => x.id));
  const rows = [...(pv?.querySelectorAll('.silk-tile[data-pdetail]') || [])].filter((r) => !have.has(r.dataset.pdetail) && r.getBoundingClientRect().width).slice(0, 8);
  const comp = e.gains.reduce((n, r) => n + (r.label === 'Components' ? parseInt(r.qty, 10) || 0 : 0), 0) || parseInt(e.gains[0]?.qty, 10) || 0;
  const crush = rows.slice(0, 4).map((_, i) => i * 0.06), parts = [0.45, 0.52, 0.59].map((t) => t + (crush.at(-1) || 0));
  feel.say('melt', { crush: crush.length ? crush : [0], parts });
  if (!canMove()) return;
  const mat = $('meter-stores')?.getBoundingClientRect(), to = mat && mat.width ? [mat.left + mat.width / 2, mat.top + mat.height / 2] : null;
  rows.forEach((row, i) => {
    const r = row.getBoundingClientRect(), g = row.cloneNode(true); g.classList.add('gfx-ghost'); Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(g);
    const d0 = crush[Math.min(i, crush.length - 1)] * 1000;
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: d0, fill: 'both', easing: 'ease-in' }).finished.then(() => g.remove(), () => g.remove());
    for (let k = 0; k < 12; k++) { // the bits: 1s and 0s rising off the row, the way a broken part does
      const b = document.createElement('span'); b.className = 'gfx-bit'; b.textContent = (k * 7 + i) % 3 ? '1' : '0';
      const x = r.left + ((k + 0.5) / 12) * r.width, y = r.top + r.height * (0.3 + ((k * 5) % 7) / 10);
      Object.assign(b.style, { left: x + 'px', top: y + 'px' }); document.body.append(b);
      b.animate([{ opacity: 0, transform: 'translateY(0)' }, { opacity: 0.9, transform: 'translateY(-6px)', offset: 0.2 }, { opacity: 0, transform: `translateY(-${26 + (k % 4) * 8}px)` }], { duration: 700 + (k % 3) * 120, delay: d0 + (k % 4) * 30, fill: 'both', easing: 'ease-out' }).finished.then(() => b.remove(), () => b.remove());
    }
    if (to && i === 0) parts.forEach((t) => setTimeout(() => flyChip(glyph('materials'), [r.left + r.width / 2, r.top + r.height / 2], to, 520, 36), t * 1000 - 520));
  });
  if (to && comp) setTimeout(() => { const p = document.createElement('span'); p.className = 'gfx-plus'; p.textContent = `+${comp}`; Object.assign(p.style, { left: to[0] + 'px', top: mat.bottom + 2 + 'px' }); document.body.append(p); p.animate([{ opacity: 0, transform: 'translate(-50%, 4px)' }, { opacity: 1, transform: 'translate(-50%, 0)', offset: 0.2 }, { opacity: 1, transform: 'translate(-50%, -2px)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%, -6px)' }], { duration: 1400, fill: 'both' }).finished.then(() => p.remove(), () => p.remove()); }, parts.at(-1) * 1000);
}
// Losing a run, folded (recap.mjs): the Warm cache struck through (visit.mjs: all a disconnect loses); what took you out
// as one row that opens on the death recap; and when you can go back.
function lossCard(e) {
  const clock = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }; // rounded up: 59.5 s reads 1:00
  const max = maxSignal(campaign), need = Math.ceil(max * CONFIG.zone.minSignal), t0 = Date.now();
  // One clock: you can go back once both the reconnect wait and your Integrity allow it, so the later of the two. A
  // restore (the card's button) cuts the second at once.
  const waits = () => { const sig = signalNow(campaign); return [Math.max(0, (e.relockMs || 0) - (Date.now() - t0)), sig < need ? ((need - sig) / (CONFIG.signalRest * max)) * 60000 : 0]; };
  const waitNow = () => Math.max(...waits());
  // Its tooltip names the wait that holds you (recap.mjs reconnectTip).
  const tipNow = () => { const [server, rest] = waits(); return reconnectTip(server, rest, need, clock); };
  const fold = foldMarkup(e.recap, e.by);
  const rows = fold ? [] : [{ kind: 'lost', label: e.by ? `Taken out by ${e.by}` : (e.reason || 'Integrity lost'), qty: '', text: 'Integrity lost' }];
  const wait = waitNow();
  if (wait > 0) rows.push({ kind: 'time', label: 'Reconnect in', qty: clock(wait), text: `Reconnect in ${clock(wait)}`, title: tipNow() });
  // Restore: credits for Integrity now (combat.mjs topUp), while you're short of what a connect needs.
  const cost = () => topUpCost(campaign), short = () => signalNow(campaign) < need && cost() > 0 && campaign.server.credits > 0;
  const buy = short() ? `<button type="button" class="btn sp-topup" data-command="restore" title="Restore: Rebuilds your server's Integrity now, for credits. Resting rebuilds it for free.">Restore ${glyph('credits')}<b>${cost()}</b></button>` : '';
  showGain('No carrier', e.where || '', rows, false, warmLostMarkup(e) + keptMarkup(e.banked) + fold + buy); // lost above, kept below (the picked *Bar and chips*)
  $('gain').classList.add('loss');
  // The clock counts down while the card is up, and stops with it; a restore redraws it and the button.
  const cell = $('gain').querySelector('.sp-row.k-time .sp-qty'), btn = $('gain').querySelector('.sp-topup'), row = cell?.closest('.sp-row');
  if (!cell && !btn) return;
  const tick = setInterval(() => {
    if ($('gain').hidden || !(row || btn).isConnected) return clearInterval(tick);
    if (cell?.isConnected && waitNow() <= 0) reconnectOpen(row, e.out, e.where);
    else if (cell?.isConnected) { cell.textContent = clock(waitNow()); const row = cell.closest('.sp-row'), tip = tipNow(); if (row.dataset.tt != null) row.dataset.tt = tip; else if (row.title !== tip) row.title = tip; } // the hover moves a title to data-tt
    if (btn) { btn.hidden = !short(); btn.querySelector('b').textContent = cost(); }
  }, 250);
}
// A card's wait row once its clock runs out: the clock gives way to a lit Connect, swept once, so the card says the server
// has you back (the *Drop*'s seam, on the card).
function reconnectOpen(row, id, name) {
  if (!row || row.classList.contains('open')) return;
  row.classList.add('open');
  const t = row.querySelector('.sp-t'), q = row.querySelector('.sp-qty'), tip = `${name || 'The server'}\nServer\nIt has stopped tracing you. Connect to go back in.\n▸ Open now.`;
  if (t) t.textContent = 'Server open';
  if (row.dataset.tt != null) row.dataset.tt = tip; else row.title = tip;
  if (!q || !id) return q?.remove();
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'btn primary small sp-reconnect conn-sweep', textContent: 'Connect' });
  b.dataset.gainCmd = `connect ${id}`;
  q.replaceWith(b);
  setTimeout(() => b.classList.remove('conn-sweep'), 2000);
}
function hideGain() { clearTimeout(gainTimer); const el = $('gain'); if (el && !el.hidden) { el.hidden = true; el.innerHTML = ''; } const next = gainQueue.shift(); if (next) setTimeout(() => showGain(...next), 120); }
const gainOpen = () => { const el = $('gain'); return el && !el.hidden && !el.classList.contains('toast'); };
// A boss's fall (the picked *Blackout*): on the winning number's beat its four breakers (cues.mjs RESOLVE, the Resolve
// sound's clunks) take its parts, its picture, its bar and the fight's clock dark, one each; the spoils come up in the dark
// picture after the last.
const BLACKOUT = { lead: 90, card: 260 };
let blackTimers = [];
function blackout() {
  blackTimers.forEach(clearTimeout);
  blackTimers = RESOLVE.breakers.map((x, i) => setTimeout(() => document.body.classList.add(`bd-${i + 1}`), x * 1000 - BLACKOUT.lead));
}
const blackoutMs = () => RESOLVE.breakers.at(-1) * 1000 + BLACKOUT.card;
function blackoutOff() { blackTimers.forEach(clearTimeout); blackTimers = []; document.body.classList.remove('bd-1', 'bd-2', 'bd-3', 'bd-4', 'bd-card'); }
// Cut to spoils: what the winning hit still has in flight (its Slam, the strike layer's bits) is clipped to the
// board's last box and fades with it as the log takes the pane (the parts' bits on #hitfx by CSS) (CUT_FADE ms; the log comes in over the same time).
const CUT_FADE = 320;
function cutHitFx() {
  const b = $('board'), r = b?.getBoundingClientRect();
  if (!r?.width) return;
  const floats = [...document.querySelectorAll('body > .fx-float')], boxes = floats.map((f) => f.getBoundingClientRect()); // reads first
  floats.forEach((f, i) => { const q = boxes[i]; f.style.clipPath = `inset(${r.top - q.top}px ${q.right - r.right}px ${q.bottom - r.bottom}px ${r.left - q.left}px)`; f.animate({ opacity: [1, 0] }, { duration: CUT_FADE, fill: 'forwards' }); });
  document.body.style.setProperty('--cut-clip', `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`);
  document.body.classList.add('cut-fx');
}
function hideSpoils() {
  blackoutOff();
  document.body.classList.remove('fight-over', 'cut-fx'); const el = $('spoils'); if (el) { el.hidden = true; el.innerHTML = ''; } }

// A skill's effect landing: the word on the part (or on you), its own flash and sound.
const MARK_WORD = { exposed: 'EXPOSED', tagged: 'TAGGED', hooked: 'HOOKED', throttled: 'THROTTLED', quarantined: 'QUARANTINED', burn: 'BURNING', helper: 'HELPER', shield: 'SHIELD' };
function markFx(e, mate) {
  const sign = ['burn', 'helper', 'shield', 'buff'].includes(e.mark) ? e.mark : 'mark';
  const word = MARK_WORD[e.mark] || (ABILITIES[e.ability]?.name || 'BUFF').toUpperCase();
  const lvl = fxLevel();
  if (e.target) feel.add(sign, `${row(e.target)} .part-top`, word, { noFlash: lvl === 'minimal', quiet: mate, silent: mate, floatAt: [`${row(e.target)} .pmark.m-${e.mark}`, `${row(e.target)} > .bcell:nth-child(2)`], home: 'tag' }); // off its tag
  else feel.add(sign, MINE, word, { noFlash: lvl === 'minimal', floatAt: ['#hud .hud-status .st-list', BAR], home: 'status' }); // off the Status column
}

// A room's verb (roomfx.mjs, floorplan.mjs tags it): its sound and buzz, and on the rooms map its motion. One won in a
// fight (a guard's key) waits for the map to come back.
let roomFxLater = [];
const ROOM_VOICE = { vault: 'vault', cache: 'cache', bait: 'bait', rest: 'rest', entry: 'files', key: 'key', socket: 'socket' };
// A vault's unique among its files (the *Gold last*): its row, or null.
const vaultUnique = (e) => (e.gains || []).find((r) => r.kind === 'item' && (r.rarity === 'zeroday' || r.rarity === 'set')) || null;
function roomFxOf(fx) {
  if (module !== 'rooms') { roomFxLater.push(fx); return; }
  feel.add(ROOM_VOICE[fx.kind], null, null, { n: fx.n });
  if (canMove() && fxLevel() !== 'minimal') feel.add(() => playRoomFx(fx));
  if (fx.kind === 'vault') unsealAfter(fx, TS.holdSeal());
}
// A server traced (*Readout*): the trace prints beside its ?, then folds into the map. On a floor reached for the first
// time the floor's name settles on its ground first (*Label*), the lift's line answered by the floor. The first
// server traced away from the map waits for it (*Trace: Held*): a count on the Map tab, the Readout when you open it.
let heldTrace = null;
function traceArgs(id) {
  const l = campaign.locations.find((x) => x.id === id);
  return l && { loc: { id: l.id, name: l.name, level: l.level, template: l.template }, hid: (campaign.hidden || []).filter((h) => h.via === l.id).map((h) => h.id) };
}
function readoutNow(a, delay = 0) {
  const r = TS.playTrace($('app'), a.loc, a.hid, { times: !F.isPhone(), delay });
  if (r) feel.say('ts-trace', r.beats, delay);
  return !!r;
}
function locatedFx(e) {
  const a = e.location && !e.hub && traceArgs(e.location);
  if (!a || !canMove()) return false;
  const l = campaign.locations.find((x) => x.id === e.location);
  const newFloor = e.floor > 1 && !campaign.locations.some((x) => x !== l && x.slot && (x.depth || 1) === e.floor);
  if (module === 'map') {
    const from = mapFloor;
    afterDraw.push(() => {
      if (!newFloor) { if (!readoutNow(a)) feel.say('fresh'); return; }
      if (TS.playArrival($('app'), e.floor, { from, to: e.floor })) feel.say('arrive', { from, to: e.floor }); else feel.say('fresh'); // a new floor: its Label alone (the designer), no Readout
    });
    return true;
  }
  if (!l?.starter) return false;
  heldTrace = a; mapCount(1); feel.say('ts-ring');
  return true;
}
function mapCount(n) { const c = $('map-count'); if (!c) return; c.hidden = !n; c.textContent = n ? String(n) : ''; if (n && canMove()) c.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.3,1.3)' }); }
function heldBack() {
  if (!heldTrace || module !== 'map') return;
  const a = heldTrace; heldTrace = null; mapCount(0);
  mapSel = a.loc.id; const fl = V.floorOfSel(campaign, a.loc.id); if (fl) mapFloor = fl;
  afterDraw.push(() => readoutNow(a, 400)); markDirty();
}
// The Core unsealing (*Core: Readout*), once the vault's Dial has played: mount /core resolves beside it, SEALED drops.
const UNSEAL_AFTER = VAULT.files + 3 * VAULT.gap + VAULT.fly; // ms: the Dial's last file landing
function unsealAfter(fx, held) {
  const core = campaign.rooms?.graph?.rooms && Object.values(campaign.rooms.graph.rooms).find((r) => r.kind === 'core');
  if (!core || !held || !canMove()) { held?.done(); return; } // only the vault that unseals it (its tag was there)
  setTimeout(() => { if (module === 'rooms' && TS.playUnseal(core.id, held)) feel.say('ts-unseal'); else held?.done(); }, UNSEAL_AFTER);
}
function roomFxBack() {
  if (module !== 'rooms' || !roomFxLater.length || active(campaign)) return;
  const list = roomFxLater.splice(0);
  setTimeout(() => { if (module === 'rooms') for (const fx of list) { feel.say(ROOM_VOICE[fx.kind], { n: fx.n }); if (canMove() && fxLevel() !== 'minimal') playRoomFx(fx); } }, 450);
}
// A boss's entrance (the picked *Act 1*): the Toll on the boot's beats (cues.mjs TOLL; the brackets put them later), and
// as the board comes up act 1's Strip with the Tritone drone: ACT 1 / 3 and its name (the act's, else the boss's
// signature). Shorter than an act break's: no breath before it, a 2.6 s hold.
const ENTRANCE = { strip: 1750, gap: 0, hold: 2600, fade: 700 };
let entranceAct = null; // the opening's act-open, played here instead (react)
function bossEntrance(boot, held) {
  const v = campaign.encounter?.virus, lock = held ? BOOT_LOCK : 0;
  feel.say('boss-toll', {}, lock); feel.hold(lock + TOLL.land * 1000 + BEAT); // its batch's other voices (Fresh, Yours) wait for the Toll
  const info = actInfo(v), named = entranceAct?.act?.name || actsOf(v)?.name || BOSSES[v?.boss]?.act1 || BOSSES[v?.boss]?.signature?.name || null; // act1: a boss's act 1 name where its rule has no other
  entranceAct = null;
  if (!info || !boot) return;
  setTimeout(() => {
    if (module !== 'combat' || campaign.encounter?.virus !== v) return;
    const keep = { gap: ACT_BREAK.gap, hold: ACT_BREAK.hold, fade: ACT_BREAK.fade };
    Object.assign(ACT_BREAK, { gap: ENTRANCE.gap, hold: ENTRANCE.hold, fade: ENTRANCE.fade });
    actHold = Date.now() + ENTRANCE.hold + ENTRANCE.fade;
    actBreak.play({ n: 1, of: info.of, name: named, part: null, at: null, refill: false }, v.name);
    feel.actBreak(ENTRANCE.hold + ENTRANCE.fade, { open: true, tail: ENTRANCE.fade / 1000 }); // the theme holds through it, then bar 1
    setTimeout(() => Object.assign(ACT_BREAK, keep), ENTRANCE.hold + ENTRANCE.fade + 300);
  }, ENTRANCE.strip + lock);
}
// The opening read (callouts.mjs, the picked *Sweep*): a fight's opening tells and the statuses it puts on you wait for
// the boot, then the playhead sweeps the board once. Kept here between react and go.
let openRead = null;
const MAPPED_SPACE = 1600; // ms of Mapped's moment whose voices take turns (feel.space)
function openingRead(boot, held) {
  const o = openRead; openRead = null;
  if (!o) return;
  const words = () => { for (const e of o.marks) markFx(e, false); if (o.yours) feel.say('yours'); feel.flush(); }; // YOURS' Over to you waits for the Sweep
  if (!boot) { for (const e of o.tells) feel.add('prewarn', row(e.source), e.name || null, { ...heartOf(e), floatAt: [`${row(e.source)} .intent.tell`, row(e.source)], home: 'chip' }); words(); return; }
  setTimeout(() => { if (module !== 'combat' || !active(campaign)) return; playSweep({ board: $('board'), tells: o.tells, say: (n, ms) => feel.say(n, {}, ms), done: words }); }, (held ? BOOT.done : BOOT.done - BOOT_LOCK) + SWEEP.lead);
}
function react(events) {
  calmFx.batch(events); // calm.mjs: who played this cycle
  if (events.some((e) => e.type === 'rooms-good' && /^MAPPED\./.test(e.message || ''))) feel.space(MAPPED_SPACE); // Mapped's voices (its pay, the cache, the drop, the cycle, its tone) a beat apart
  const packWait = events.some((e) => e.type === 'jacked-out') ? BEAT : 0; // a Banked jack out: the Hang-up first, then Pack
  AW.noteAway(campaign, events); if (AW.awayOf(campaign)) awaySnap = { A: structuredClone(AW.awayOf(campaign)) }; // away.mjs: what the program played
  if (events.some((e) => /^AUTO JACK OUT/.test(e.message || ''))) autoOut = true; // its card leads with that tally
  // A fight opening behind the boot: its words wait for the sweep (openingRead, from go).
  const opening = events.some((e) => e.type === 'engage') && canMove() && fxLevel() !== 'minimal' && bootFor !== campaign.encounter && active(campaign);
  openRead = opening ? { tells: [], marks: [] } : null;
  if (events.some((e) => e.type === 'resolved')) turnedAt = performance.now(); // a turn on the timer counts too (turnLocked)
  TM.observe(campaign, events);
  if (events.some((e) => e.type === 'jacked-out') && TM.askable(campaign)) tmAskDue = true;
  if (events.some((e) => e.type === 'disconnected')) holdScenes(3000); // NO CARRIER's swap to the map, until the Reboot holds them (sceneHeld)
  if (DEMO && events.some((e) => e.type === 'arc-done' && e.chain === DEMO.floor)) demoFinish(); // the last floor's chain delivered: the demo ends (D8)
  if (TM.due()) tmSend();
  const won = events.find((e) => e.type === 'victory');
  const last = module === 'combat' ? winningBreak(events) : null; // the break that wins the fight: slow motion
  // The break that ends a boss's act (Act goes dark): a 28 px quake in slow motion, its segment going dark; the figure
  // and the bar hold at 0 from this batch until they fill with the parts.
  const actEnd = module === 'combat' && events.some((x) => x.type === 'phase' && x.act?.refill && !x.enrage) ? events.filter((x) => x.type === 'broken').at(-1) || null : null;
  if (actEnd) actBreak.prime();
  if (last) feel.wordless(true); // Cut to spoils: numbers only
  const bossFall = !!(won && last && BOSSES[campaign.encounter?.virus?.boss] && !last.who); // a boss going down: Resolve and the Blackout
  if (won && module === 'combat' && won.mode !== 'test') winHold = true; // the batch's cards wait for the fight to be left (whenFightLeft)
  // The wall stopping a weak invasion is quiet: a log line and a pager entry, no sound or float (invasion.mjs).
  const hush = !active(campaign) && events.some((e) => e.type === 'invasion-cleared' && e.quiet);
  const fx = canMove();
  if (events.some((e) => e.type === 'engage')) { if (winHold) fightLeft(); barsBefore = null; wonEnc = null; hideSpoils(); fightFrom = events.find((e) => e.type === 'engage').id; masteryWas = masteryNow(); }
  if (won) { const batch = [...campaign.logs.filter((e) => e.id >= fightFrom && e.id < events[0].id && (e.type === 'loot' || e.type === 'xp' || e.type === 'fresh' || e.type === 'mastery')), ...V.wonBatch(events, won)]; dyingUntil = 0; wonBatch = batch; wonEnc = campaign.encounter; }
  // Every damage instance gets its own number, with an icon for its source, one after another in the order
  // they resolved (dmgfx.mjs). Effects minimal or Motion off: all at once, stacked.
  const lvl0 = fxLevel(), stack = !fx || lvl0 === 'minimal', lashing = fx && lvl0 !== 'minimal';
  const split = dmgPlan(events, {
    partName: (id) => part(campaign, id)?.name,
    attackName: (id) => part(campaign, id)?.attack?.name,
    skillName: (id) => (id === 'spike' ? spikeOf(classOf(campaign)).name : ABILITIES[id]?.name),
  }, { stagger: !stack, start: Math.max(queueAfter(cueAt - performance.now()), stack ? 0 : afxLead(events)) }); // an ability's effect travels from its key first (afxLead)
  // The virus's attacks in this batch (virusvoice.mjs): which play their own sound, and how long the numbers wait so
  // each lands on its strike's impact. Every beat below reads delay().
  const lost = events.some((e) => e.type === 'disconnected'); // the blow that takes you out still strikes before NO CARRIER
  const incoming = module === 'combat' && (active(campaign) || lost) ? attackVoices(events, split.delay, lashing) : { voiced: new Set(), shift: 0, delay: split.delay }, delay = incoming.delay;
  if (split.count && !stack) { cueAt = performance.now() + split.total + incoming.shift; landedBy = Math.min(cueAt + PACE.beat, performance.now() + PACE.cap); }
  if (!stack) stepBars(events, delay, (e) => delay(e) + (lashing && e.type !== 'encrypted' ? LASH_TRAVEL : 0)); // the bars drop with the numbers, one hit at a time
  if (won && !stack && module === 'combat') { const at = delay(won); winLands = performance.now() + at; if (at > 0) setTimeout(markDirty, at + 20); } // the board holds till the winning number lands (render: frozen)
  // The fight's end (the board folds away, the spoils card) waits for the batch's last number: a burn tick that wins
  // lands first.
  // A boss's spoils come up in the dark after its last breaker, the board still up beside them (a phone folds it as ever).
  // ...and for the last part bar's Trail to drain to its end (partTrail: up to TRAIL_MAX after its number).
  const drained = Math.max(0, ...events.filter((e) => e.type === 'damage' && e.target && e.hp != null).map((e) => delay(e) + TRAIL_MAX));
  if (won) { const batch = wonBatch; setTimeout(() => cutTo(() => { if (ended) { if (!bossFall || F.isPhone()) { cutHitFx(); document.body.classList.add('fight-over'); } if (bossFall) document.body.classList.add('bd-card'); showSpoils(batch); } }, bossFall), bossFall ? Math.max(delay(won), delay(last) + blackoutMs(), drained) : Math.max(Math.max(delay(won), split.total) + SLOW.dur, drained)); } // Cut to spoils: the card once the slow motion ends and the last part's 1s and 0s are gone, so the board's fold never moves them mid-flight
  const artHit = (id, kind, o) => feel.add(() => calmFx.recoil(id, kind, o) && art.hit(id, kind, o)); // the render reacts on the event's beat (calm.mjs: the program's small hit leaves it still)
  // Crewmates' events (crew.mjs). Their turns play a beat apart, so their hits sound like yours.
  // When the virus hits everyone at once, the hits show on each row, and only one of them sounds.
  const voiced = strikes(events, delay); // the events an ability's own sound speaks for
  let hurtVoiced = events.some((e) => e.type === 'server-hit' && !e.who);
  // A part's attack: its row lunges and the attack's name comes off it, once per part per batch.
  const lunged = new Set();
  for (const e of events) {
    if (!e.source || lunged.has(e.source) || !['server-hit', 'evaded', 'blocked', 'encrypt', 'blind'].includes(e.type) || !active(campaign)) continue;
    lunged.add(e.source);
    const p = part(campaign, e.source);
    feel.beat(delay(e));
    if (p && fxLevel() !== 'minimal') feel.add('strike', row(e.source), p.attack?.name ? p.attack.name.toUpperCase() : null, { floatAt: `${row(e.source)} > .bcell:nth-child(2)` });
  }
  for (const c of cuesOf(campaign, events)) cueOut(c); // routines.mjs: while your program plays, when to look back
  const famCue = familyCues(campaign, events); // a virus family's attack and break one-shots, layered on the hurt and the break
  const roomFx = events.filter((e) => e.fx); // a room's verb (roomfx.mjs): its sound and its motion on the map, in place of the pickup
  for (const e of events) {
    feel.beat(delay(e));
    if (e.fx) { if (e.fx.kind === 'vault' && vaultUnique(e)) e.fx.uq = true; roomFxOf(e.fx); } // a vault's unique flies last, in gold (*Gold last*)
    feel.mute(voiced.has(e) || incoming.voiced.has(e));
    const fc = famCue.get(e);
    if (fc) feel.add(() => feel.familyShot(fc.family, fc.kind));
    const f = split.of(e), src = f ? { kind: f.kind + (f.at === 'you' ? ' at-you' : '') + (f.hostile ? ' hostile' : ''), icon: f.icon, label: f.label } : null;
    const dmn = DFX.daemonOf(e); // a daemon's hit or heal wears its face (daemonfx.mjs)
    if (src && dmn) src.face = DFX.faceOf(dmn, 3);
    if (e.who) {
      const mate = `.pmate[data-mate="${e.who}"]`; // their line under your Integrity (HUD)
      if (e.type === 'server-hit') {
        artHit(e.source, 'attack');
        feel.add(e.crit ? 'hurtcrit' : 'hurt', mate, f?.text || `−${e.amount}`, { amount: e.amount, silent: hurtVoiced, noEdge: true, src, stack, voice: 'crew-hit' }); // heard on their line, not as your hurt
        hurtVoiced = true;
        continue;
      }
      if (e.type === 'evaded' || e.type === 'blocked') { feel.add('evade', mate, e.type === 'evaded' ? 'EVADED' : 'BLOCKED', { silent: true }); continue; }
      if (e.type === 'status' && e.mark && e.target) { markFx(e, true); continue; } // what they put on a part shows, quietly
      if (!['damage', 'broken', 'miss'].includes(e.type)) continue; // the rest is theirs: the log has it
    }
    switch (e.type) {
      case 'damage': {
        const lvl = fxLevel(), full = lvl === 'full', mate = !!e.who;
        const pm = part(campaign, e.target)?.max || 50, big = Math.min(1, e.amount / pm);
        artHit(e.target, e.crit ? 'crit' : 'hit', { share: big }); // the Recoil (played on contact when your effect makes one)
        // The Slam: the hit that breaks a part prints at least 2.1 (it often deals less than the overkill beside it).
        const breaking = !mate && events.some((x) => x.type === 'broken' && x.target === e.target && x.id > e.id && !events.some((y) => y.type === 'damage' && y.target === e.target && y.id > e.id && y.id < x.id));
        let size = (1 + big * 0.9 + (e.crit ? 0.35 : 0)) * (mate ? 0.8 : 1);
        if (breaking) size = Math.max(size, 2.1);
        // On the part itself: calm flashes its name line; full, its whole cell (with the strike). The number rises off
        // it, with its source's icon (a burn's flame, a helper's, Spike's, a crit's star).
        const at = full ? `${row(e.target)} > .bcell:first-child` : `${row(e.target)} .part-top`;
        const ph = F.isPhone() && !mate; // a phone's Weighted hit: its own flash by the share (phoneHit), its number held on a big one
        const look = { amount: e.amount, size, noFlash: lvl === 'minimal' || (mate && !full) || ph, quiet: mate && !full, floatAt: `${row(e.target)} > .bcell:first-child`, src, stack, share: breaking ? Math.max(big, 0.8) : big, pop: !mate, phone: ph }; // share: its pop and its voice by the part's share
        feel.add(e.crit ? 'crit' : 'hit', at, f?.text || `−${e.amount}`, look);
        if (ph && lvl !== 'minimal') feel.add(() => phoneHit(row(e.target), Math.min(1, big + (e.crit ? 0.25 : 0))));
        // A Mutex's lock took some of it (combat.mjs hit: e.shield): the lock's number beside what got through (all of
        // it: the number above is the lock's), and the slice it lost drains off its bar, or the segment shatters.
        const ab = e.shield && e.amount ? absorbOf(e, { partName: (id) => part(campaign, id)?.name }) : null;
        if (ab) feel.add('absorb', at, ab.text, { ...look, noFlash: true, silent: mate, size: size * 0.85, src: { kind: 'shield', icon: ab.icon, label: ab.label } });
        if (e.shield && fx && lvl !== 'minimal') {
          const pm2 = part(campaign, e.target)?.max || 1, before = (e.hp ?? 0) + e.amount, a = Math.max(0, before - e.lockWas) / pm2;
          feel.add(() => juice.lockDrain(e.target, a, Math.min(1, a + e.shield / pm2), e.shield >= e.lockWas));
        }
        if (fx && full) feel.add(() => { juice.punch(0.4 + big + (e.crit ? 0.6 : 0)); juice.sparks(e.target, e.crit ? 10 : 4 + Math.round(big * 6), e.crit ? 'crit' : ''); });
        if (!mate && e.crit) feel.add(() => sfx.crit()); // a crit tears across the virus picture (screenfx.mjs); nothing shakes
        if (!mate) { sideFx('.brow.byou', row(e.target), 'you'); holdYou(); }
        break;
      }
      case 'broken': {
        // It stays on the board a moment and dissolves into bits before it joins the broken list.
        const bp = part(campaign, e.target);
        // (It waits for the number of the hit that broke it.)
        const wait = delay(e);
        // A research tier on it (callouts.mjs): its row keeps its place, dark, until its held name has gone (view.mjs
        // _heldUntil), so nothing moves up under the name.
        if (bp && canMove() && events.some((x) => x.target === e.target && researchTag(x))) Object.defineProperty(bp, '_heldUntil', { value: Date.now() + wait + RT.tag + RT.holdGone, writable: true, configurable: true, enumerable: false });
        if (bp && canMove()) { Object.defineProperty(bp, '_dyingUntil', { value: Date.now() + wait + DISSOLVE_MS, writable: true, configurable: true, enumerable: false }); dyingUntil = Math.max(dyingUntil, bp._dyingUntil + (e === last ? SLOW_LOST : 0)); setTimeout(() => { markDirty(); }, Math.max(wait + DISSOLVE_MS, (bp._heldUntil || 0) - Date.now()) + 50); pendingStrikes.push(() => later(wait, () => { bp._dyingUntil = Date.now() + DISSOLVE_MS; dyingUntil = Math.max(dyingUntil, bp._dyingUntil + (e === last ? SLOW_LOST : 0)); markDirty(); hitfx.dissolve(partRow(e.target)); if (e === last) slowmo(); else if (e === actEnd) { slowmo(); actBreak.flare(); } setTimeout(() => { markDirty(); }, DISSOLVE_MS + 50); })); }
        if (e === last) pendingStrikes.push(() => later(wait, winSound)); // your class's flourish over the break's voice
      }
        // The winning break takes the whole virus (virus-art.mjs Husks); a boss's plays Resolve and its blackout.
        artHit(e.target, e === last ? 'win' : 'break', e === actEnd ? { quake: ACT_END.quake, quakeMs: ACT_END.quakeMs } : undefined);
        // The break's flash and voice, no word: the part dissolving into bits says it.
        if (e === last && bossFall) { feel.add('break', '.hud-bar.enemy', null, { voice: 'boss-fall' }); feel.add(() => blackout()); }
        else feel.add('break', '.hud-bar.enemy', null);
        if (selected === e.target) selected = null; break;
      case 'server-hit': {
        artHit(e.source, 'attack');
        // The Heavy: its size runs on to half your bar ((share / 0.5)^0.6); a blow of 35% or more prints up to 2.3,
        // shakes 1.5 times as far and longer, and holds its number 1.5 s.
        const dm = defender(campaign).max || 100, frac = e.amount / dm, P = hurtPower(frac), top = frac >= 0.35, size = 1 + P * 1.3;
        const heavy = !!(e.crit || e.tell); // a crit or a charge whips harder and shakes the screen harder
        let aim = null;
        // Effects full or calm: the part lashes at your screen, and the number shows as it lands. Else a soft edge.
        if (lashing) { feel.add(() => { aim = aimOf(e.source); lashAt(e, 'hit', P / 5, heavy); }); feel.beat(delay(e) + LASH_TRAVEL); }
        else feel.add(() => { aim = canMove() ? aimOf(e.source) : null; });
        if (e.crit) feel.add(() => flash('CRITICAL HIT'));
        // One beat: the tear (screenfx.mjs), the shake along the strike's line and the attack's contact sound go up with
        // its number.
        const blow = () => { e._blown = true; sfx.hit(P / 5, !!e.crit); shake(P, heavy, aim, top ? 1.5 : 1); e._blowSnd?.(); };
        feel.add(e.crit ? 'hurtcrit' : 'hurt', MINE, f?.text || `−${e.amount}`, { amount: e.amount, frac: P / 5, size: size + (e.crit ? 0.3 : 0), src, stack, noEdge: lashing, softEdge: !lashing, noFlash: lashing, floatAt: BAR, x: 0.5, onShow: blow, hold: top });
        holdThem(); sideFx(row(e.source), MINE, 'them');
        break;
      }
      case 'drop': if (!won) { if (e.daemon) feel.add('caught', null); else feel.add('drop', null, null, { rarity: e.set ? 'set' : e.rarity || e.item?.rarity }); } if (['tuned', 'custom', 'zeroday'].includes(e.rarity) && !active(campaign) && !won && !ended) rewardCard('Found', e, [e], true); break; // a breach shows its own pack
      case 'miss': { const mf = missFloat(e); feel.add(mf.sign, e.target ? row(e.target) : '.bnow', mf.text); break; }
      case 'evaded': feel.add('evade', MINE, 'EVADED', { floatAt: BAR, home: 'bar' }); break;
      case 'overflow-clear': feel.add('ack', null); break; // the block lifts: Connect lights (overflowMeter)
      case 'gear': gearFx(e, events); break; // handling gear (gearFx): the *Rack*, a unique's first time on, the set's *Count*, the *Melt*
      case 'code': if (!won && !hush) feel.add('pack', null, null, { wait: packWait }); break;
      case 'service': feel.add('ack', null); break;
      case 'service-done': feel.add('earned', null); rewardCard('Installed', e, events, true); break;
      // Invasions: one line each, and only when something changes.
      case 'invader': if (!e.quiet) { notice(e.message); feel.add('channel', null, null, { voice: 'threat', what: 'depart' }); } break; // the *Wire*: one far beat as it sets out
      case 'sabotage': feel.add('hurt', '#meter-integrity', 'SABOTAGE'); notice(e.message, true); break;
      case 'jack-in': feel.add('jackin', null); shell.glitch?.(); break;
      case 'run-start': if (!firstEntry(e)) feel.add('jackin', null); if (!dialFx()) shell.glitch?.(); break; // (the connect's own effect stands in for the glitch; a first entry's Unfold has its own sound)
      case 'jacked-out': { if (events.some((x) => x.type === 'fled')) { snapOut(e, events); break; } holdScenes(2000); feel.add('hangup', null); const lead = warmPaid(events); const over = V.overflowRows(campaign); const away = awayRows(); if (away || e.gains?.length || lead || over.length) { const name = e.message.match(/JACKED OUT of (.+?)\. Banked/)?.[1] || ''; setTimeout(() => whenHome(() => { showGain(away ? 'While you were away' : 'Banked', name, [...(away || []), ...(e.gains || []), ...over], false, lead); if (lead) feel.say('earned', null, 250); }), 350); } break; } // the Warm cache's pay leads it (view.mjs warmPaidLead), Earned once
      case 'rooms-good': if (e.runner && e.standing != null) feel.add(e.tier ? 'fresh' : 'ack', null); if (e.gains?.length) { if (!roomFx.length) feel.add('pack', null, null, { wait: packWait }); const uq = e.fx?.uq && vaultUnique(e); if (uq) { const at = canMove() && fxLevel() !== 'minimal' ? VAULT.files + (Math.max(1, Math.min(4, e.fx.n || 1)) - 1) * VAULT.gap + VAULT.uq + VAULT.uqFly : 0; if (at) feel.say('pack', null, at); setTimeout(() => showGain('Pulled', '', [uq, ...e.gains.filter((r) => r !== uq)], false), at); } else showGain('Pulled', '', e.gains, true); } break; // a vault's files into your pack (netrooms.mjs); its unique last and in gold, the card waiting for Enter with it on top (*Gold last*)
      case 'puzzle': feel.add(() => pzFx.move(e)); break; // a move on a puzzle room's board: it plays over the board once drawn
      case 'puzzle-end': { // how a puzzle room's board went: a card like a reward's, once the move has played (a lost chase is a fight instead)
        if (e.fight) { flash('CAUGHT'); break; }
        // The *Bar*: the spoils land as icon chips in the result bar under the board (puzzle-view.mjs), never a card
        // over it; the board plays the win (pzFx.won), and the win plays Bonus.
        const rows = [...e.rows, ...V.spoilsOf(events.filter((x) => ['xp', 'fresh', 'level-up'].includes(x.type) && x.id < e.id))];
        pzUi.spoils = null; feel.beat(canMove() ? 700 : 0); feel.add(e.won ? 'bonus' : 'pzfail', null); feel.beat(0);
        setTimeout(() => { pzUi.spoils = { room: e.room, rows }; markDirty(); if (e.won) afterDraw.push(() => pzFx.won?.(e)); }, canMove() ? 800 : 0);
        break;
      }
      case 'world-event': lampBlink('net'); feel.add('channel', null, null, { voice: 'threat', what: 'radio' }); break; // the *Ring*: a squelch and two pips across the room as its server throws its rings (the pager carries the text)
      case 'wall-breach': feel.add('channel', null, null, { voice: 'threat', what: 'arrive' }); notice(e.message, true); ledRing(); break; // the knock as it lands on HOME, then silence
      case 'invasion-cleared': if (!won && !e.quiet && !e.lost) { feel.add(e.blocked ? 'good' : 'win', MINE); notice(e.message); } break;
      case 'rebooted': feel.add('mend', MINE); notice(e.message); break;
      // The Encryptor's attack: a tendril of hex, and locks over your bar; each tick of it after: the locks only.
      case 'encrypt': artHit(e.source, 'attack'); flash('ENCRYPTED'); if (lashing) { feel.add(() => lashAt(e, 'encrypt')); feel.beat(delay(e) + LASH_TRAVEL); } feel.add('encrypt', MINE, f?.text || `+${e.amount}/cycle`, { src, stack, noEdge: lashing, softEdge: !lashing, noFlash: lashing, floatAt: BAR, x: 0.5 }); break;
      case 'encrypted': if (lashing) feel.add(() => lashAt(e, 'tick')); feel.add('drain', MINE, f?.text || `−${e.amount}`, { src, stack, noFlash: lashing, floatAt: BAR, x: 0.5 }); break;
      case 'decrypted': flash('DECRYPTED'); feel.add('mend', MINE, 'KEY'); break;
      case 'blind': flash('SCRAMBLED'); feel.add('blind', '.board .brow.bpart', null); break;
      case 'scrambled': { const frac = e.amount / (defender(campaign).max || 100); flash('SCRAMBLED'); if (lashing) { feel.add(() => lashAt(e, 'hit', frac)); feel.beat(delay(e) + LASH_TRAVEL); } feel.add('hurt', MINE, f?.text || `−${e.amount}`, { amount: e.amount, frac, size: 1.3, src, stack, noEdge: lashing, softEdge: !lashing, noFlash: lashing, floatAt: BAR, x: 0.5 }); break; }
      case 'armor': { const lvl = fxLevel(), af = armorFloat(e); if (!af) break; artHit(e.target, 'chit'); if (e.lock === 'broke') { feel.add(af.sign, `${row(e.target)} .part-top`, af.text, { size: 1.1, floatAt: `${row(e.target)} > .bcell:first-child` }); break; } /* a Mutex's lock: its segment shatters (lockDrain, with the hit) */ feel.add(af.sign, `${row(e.target)} .part-top`, af.text, { size: 1.1, noFlash: lvl === 'minimal', floatAt: [`${row(e.target)} .chits`, `${row(e.target)} > .bcell:first-child`], home: 'pips' }); if (fx && lvl !== 'minimal') feel.add(() => { juice.shatter(e.target); if (lvl === 'full') juice.punch(0.35); jelly(e.target, 'break'); }); break; } // ◆ ABSORBED: your command's whole hit went into the ◆ (dmgfx.mjs armorFloat), never a MISS
      case 'patch': feel.add('patch', row(e.target), e.adapt ? 'ADAPTS +◆' : '+◆', { floatAt: [`${row(e.target)} .chits`, row(e.target)], home: 'pips' }); feel.add(() => jelly(e.target, 'patch')); break;
      case 'reroute': feel.add('patch', row(e.target), `+${e.amount} REROUTED`, { src }); if (e.from) artHit(e.target, 'attack'); break;
      case 'xp': if (!hush) feel.add('cycle', null, `+${e.amount} XP`); break;
      case 'status': if (e.mark && e.auto === 'daemon' && dmn && !e.target) { feel.add('shield', null); lampBlink('dmn'); if (canMove() && fxLevel() !== 'minimal') feel.add(() => DFX.onYou(dmn, document.querySelector(MINE))); } else if (e.mark && openRead && !e.target) openRead.marks.push(e); else if (e.mark) markFx(e, false); else if (e.runner && / I'm out\.$/.test(e.message)) feel.add('hangup', null, null, { voice: 'hangup-far' }); break; // a runner drops out: their line closes
      case 'fast-kill': feel.add('bonus', null); break;
      case 'fresh': feel.add('bonus', null, `FRESH +${e.amount}`); break; // stepping away from fighting paid half again
      // Part research reaching a tier (research.mjs), the picked *On the row* (callouts.mjs): the part's name holds a beat
      // and its tag punches in on it, with News (DECODED, RULE) or Earned (★ MASTERED).
      case 'codex': case 'research': case 'mastered': { const tag = researchTag(e); if (!tag) break; feel.beat(delay(e) + RT.tag); feel.add(tag.voice, null); feel.add(() => playResearchTag({ nameEl: document.querySelector(`${row(e.target)} .part-name`), tag, name: part(campaign, e.target)?.name || '', breaking: events.some((x) => x.type === 'broken' && x.target === e.target), codexTab: F.isPhone() ? null : document.querySelector('.modules [data-module="codex"]'), reduced: !canMove(), dissolve: canMove() ? (el) => hitfx.dissolve(el) : null })); break; }
      // What the level brings on every track, and the next level that brings something (levelup-ui.mjs): it waits for
      // the fight's end, and its own sound plays when it comes up.
      case 'level-up': lu.push(e); break;
      case 'heal': if (e.target) feel.add('patch', row(e.target), f?.text, { src, stack }); else feel.add('mend', MINE, f?.text || null, { src, stack, floatAt: BAR, x: 0.5 }); break; // a part patched: on it
      case 'blocked': if (e.shield) { if (lashing && e.source) { feel.add(() => calmFx.lash({ power: 0.2 }) && lash.lash({ from: lashFrom(e.source), bar: document.querySelector(BAR), power: 0.2, mode: 'soak', onImpact: soakRing })); feel.beat(delay(e) + 150); } feel.add('shield', MINE, f?.text || null, { src, stack, noFlash: true, floatAt: BAR, x: 0.5 }); break; } feel.add('interrupt', e.tell && e.source ? row(e.source) : MINE, e.tell && e.answered ? 'CALLED OFF' : 'BLOCKED', e.tell && e.source ? { floatAt: [`${row(e.source)} .intent.tell`, row(e.source)], home: 'chip' } : { floatAt: BAR, home: 'bar' }); break;
      case 'trap': flash('CANARY TRIPPED'); feel.add('hurt', null, `−${e.amount}`); break;
      case 'interrupt': feel.add('interrupt', row(e.target), f?.text || (e.tell ? 'STOPPED' : 'DELAYED'), { src, ...(f ? {} : { floatAt: [`${row(e.target)} .intent.tell`, `${row(e.target)} .intent.now`, row(e.target)], home: 'chip' }) }); break;
      case 'telegraph': if (openRead && e.source) { openRead.tells.push(e); break; } if (e.source) feel.add('prewarn', row(e.source), e.name || (e.message.match(/ ([A-Z][A-Z' -]{2,})[. ]/) || [])[1] || null, { ...heartOf(e), floatAt: [`${row(e.source)} .intent.tell`, row(e.source)], home: 'chip' }); break; // a tell (tells.mjs) or a crew boss's mechanic, announced: a tell's first beat
      case 'warning': feel.add('nope', '#command-form'); break;
      // A boss changes phase (combat.mjs bossPhases): across its ♛'s act tick, the act break (actbreak.mjs), once the hit
      // has played; the clock holds for it. Its enrage, or a phase of a boss with no act ticks: the flash.
      // A boss's act 1 named as the fight opens (combat.mjs act-open): the same strip, no tick to burst.
      case 'act-open': if (openRead) { entranceAct = e; break; } feel.add(() => { actHold = Date.now() + actBreakMs(e.act); actBreak.play(e.act, campaign.encounter?.virus?.name); feel.actBreak(actBreakMs(e.act), { open: true }); }); break;
      case 'phase': if (e.act && !e.enrage) { feel.add(() => { actHold = Date.now() + actBreakMs(e.act); actBreak.play(e.act, campaign.encounter?.virus?.name); feel.actBreak(actBreakMs(e.act)); }); feel.add('act', null); } else { flash(e.enrage ? 'ENRAGED' : e.message.split('.')[0]); feel.add('hurt', null); } break;
      case 'scan': art.hit(e.target); flash(e.message.split('.')[0].toUpperCase()); feel.add('opening', row(e.target), 'WEAK'); break;
      case 'proc': feel.add('opening', null); break;
      // Tells (tells.mjs): a read pays (the part Open, or a skill ready again); one that lands bites back.
      case 'read': flash(e.open ? 'READ · OPEN' : 'READ'); feel.add('opening', e.target ? row(e.target) : MINE, e.open ? 'OPEN +50%' : 'READY'); break;
      case 'read-xp': feel.add('bonus', null, `READ +${e.amount} XP`); break;
      case 'locked': feel.add('nope', MINE, 'OFFLINE', e.ability ? { floatAt: [`#tray .ability[data-ability="${CSS.escape(e.ability)}"]`, BAR], home: 'key' } : { floatAt: BAR, home: 'bar' }); break; // off its key
      case 'hung': flash('HUNG'); feel.add('nope', MINE, 'HUNG', { floatAt: BAR, home: 'bar' }); break;
      case 'resolved': {
        feel.add(e.auto === 'daemon' ? 'daemon' : 'cycle', e.auto === 'daemon' ? '.byou' : '.bnow'); if (e.auto === 'daemon') lampBlink('dmn');
        // The program pressed your key (round 25's *Line tag*): its key goes down by itself on the order's beat, the line that
        // pressed it on its corner; PRG flicks.
        if (e.auto === 'program' && !e.who) feel.add(() => { kfx.program(e.ability, e.line || 0, calmFx.tempo()); prgFlick(); });
        // A daemon acting on a part (daemonfx.mjs): from its chip (or a badge by your bar) a violet streak to the part, a
        // beat before its number lands.
        const hitE = dmn && e.auto === 'daemon' && canMove() && fxLevel() !== 'minimal' ? events.slice(events.indexOf(e) + 1).find((x) => x.target && ['damage', 'armor', 'miss'].includes(x.type)) : null;
        if (hitE) { const chip = document.querySelector(`#board .intent.daemon[data-k="daemon:${dmn}@${e.cycle}"]`), at = chip?.getBoundingClientRect(); feel.beat(Math.max(0, delay(hitE) - 380)); feel.add(() => DFX.strike(dmn, { chip, at, bar: document.querySelector(MINE), target: document.querySelector(`${row(hitE.target)} > .bcell:first-child`) })); feel.beat(delay(e)); }
        break;
      }
      case 'hold': feel.add('cycle', '.bnow'); break;
      case 'exception': if (e.cue) { flash('YOURS'); if (openRead) { feel.add('escalate', '.board .m-exc', null, { silent: true }); openRead.yours = true; } else feel.add('escalate', '.board .m-exc', null, { voice: 'yours' }); } break; // routines.mjs: a part with no available handler is yours to play (the cue once a fight)
      case 'rail': feel.add('prewarn', null); if (!e.door) notice(e.message, true); break; // a walk stopped before danger, or the auto jack-out
      case 'loot': break; // the break already said it
      case 'net-good': feel.add(/unlocked|forced/.test(e.message) ? 'unlock' : /^pulled/.test(e.message) ? 'pickup' : 'good', null); if (e.gain) showGain('Pulled', '', [e.gain], true); break;
      case 'located': if (!locatedFx(e)) feel.add('fresh', null); break;
      case 'upgrade': feel.add('fresh', null); break;
      case 'lead': feel.add('news', null); break;
      case 'loadout': feel.add(/^Subclass: /.test(e.message) ? 'earned' : / (tier \d|capstone): /.test(e.message) ? 'fresh' : 'ack', null); break; // the class's biggest choice; a talent: a power opened up; your change took
      case 'intrusion': feel.add('hurt', null); break;
      // Mail: contracts and the Halcyon retainer.
      // Mail, the board, contracts ready, the retainer and flags go to the pager (see pagerReact).
      case 'contract-done': feel.add('coins', null); if (e.credits) paid.hold(e.credits); { const reps = V.repRows(events.filter((x) => x.id > e.id)); showGain('Contract delivered', e.name || '', reps.length ? [...(e.gains || []).filter((r) => r.kind !== 'rep'), ...reps] : e.gains || [], false); if (reps.some((r) => r.repMove.cross && r.repMove.up)) feel.say('fresh', null, 900); break; } // every faction it moved (the picked *Rows*); a tier up: New The *Flight*: its credits held off the meter till they fly in (showGain).
      case 'supply': { const p = payOf(campaign, e, events); paid.plate(p.plate); break; } // the *Plate* (paid.mjs): the pay counts in its square, the coins fly to the meter, each faction it moved a chip
      // Threads (threads.mjs): found, a step on, a temporary server raised or dark, the end, the reward taken.
      case 'thread-talk': feel.add('news', null); break;
      case 'thread-start': feel.add('fresh', null); break;
      case 'thread': feel.add('news', null); if (module !== 'rooms') notice(e.message); break;
      case 'rooms-reveal': { // floorplan.mjs revealSecret: the hidden room opens as a dot-folder (*Dotfile*)
        const id = campaign.rooms?.visit?.revealed?.at(-1);
        if (module === 'rooms' && !active(campaign)) { notice(e.message); if (!hiddenFx(id)) feel.add('fresh', null); } else { revealNote = e.message; hiddenLater = id; }
        break;
      }
      case 'thread-temp': feel.add('jackin', null); break;
      case 'thread-dark': feel.add('break', null); break;
      case 'thread-done': feel.add('earned', null); thOffer.later = null; break;
      case 'thread-reward': feel.add('pack', null); if (e.name) showGain('Thread reward', '', [{ kind: 'item', label: e.name, qty: '', text: e.name }], true); break;
      case 'arc-reward': feel.add('pack', null); if (e.name) showGain('Floor job reward', '', [{ kind: 'item', label: e.name, qty: '', text: e.name }], true); break; // arcs.mjs
      case 'arc-offer': thOffer.later = null; break;
      case 'arc-done': feel.add('earned', null); notice(e.message); break;
      case 'standing-down': feel.add('nope', null); break;
      case 'contract-taken': feel.add('ack', null); notice(e.message); break;
      // The rest of the sound map (docs/sound-map.md): what was silent, in its meaning's voice.
      case 'achievement': if (e.gets?.length) setTimeout(() => deliverGets(e), 700); { const p = payOf(campaign, e, events); if (p?.plate) paid.plate(p.plate); } break; // the *Plate* (paid.mjs): medal and points, the name, its title, rewards and the house floor it opened as chips; its Signal when it shows
      case 'journal': feel.add('news', null); break;
      case 'found-routine': feel.add('news', null); break; // a runner's routine in a vault (routine-finds.mjs): its card follows
      case 'house': feel.add('fresh', null); break;
      case 'info': if (e.house && !/put away/.test(e.message)) feel.add('ack', null); else if (e.runner && 'fee' in e) feel.add('fresh', null); break; // a piece set down; a runner hired
      case 'daemon-set': feel.add('ack', null); break;
      case 'transfer-out': if (/^Sending /.test(e.message) && mkSent && Date.now() - mkSent.at < 2000) { const m = mkSent; mkSent = null; setMkOrder(null); setTimeout(() => paid.lot(m.from, [...document.querySelectorAll('.mk-xfers .mk-tr')].at(-1), m.html), 60); } else feel.add('ack', null); break; // the order took (a sale: the ticket folds and the lot drops into In transfer, paid.mjs lot); what it buys comes when it lands
      case 'back': { const rows = V.backRows(e, events.filter((x) => x.type === 'transfer-in')); if (rows.length) { showGain(`Back · ${awayText(e.away || 0)}`, '', rows, false); if (e.credits) feel.say('coins', null, 260 + 110); } break; } // back from away (the picked *Card*): Continue clears it
      case 'transfer-in': { const p = payOf(campaign, e, events); if (p?.plate) paid.plate(p.plate); else feel.add('pack', null); break; } // a sale's credits land on the *Plate*, or the goods
      case 'retainer': feel.add('paid', null); break;
      case 'sold': feel.add('paid', null); break; // a protocol sold at a hub (store.mjs sellAt)
      case 'ticker': feel.add('news', null); break;
      case 'table-cancel': feel.add('hangup', null, null, { voice: 'cancel-round' }); break;
      case 'site': if (e.phase === 'up') feel.add('news', null); else if (e.phase === 'won') { const p = payOf(campaign, e, events); if (p?.plate) paid.plate(p.plate); else { if (won) feel.beat(delay(e) + 1200); feel.add('pack', null); } } break; // a site settles a beat after the win; a cage's pay on the *Plate*
      case 'bought': feel.add('pack', null); rewardCard('Bought', e, events, true); break;
      case 'relay': { // a relay's ping (*Ping: Readout*): its readout beside each ? it reaches, on the map
        notice(e.message);
        const loc = campaign.locations.find((l) => l.id === e.location), pinged = loc ? hiddenNear(campaign, loc, { junction: false }).filter((h) => h.pinged).map((h) => ({ id: h.id, family: h.family })) : [];
        if (module === 'map' && canMove() && pinged.length) afterDraw.push(() => { if (TS.playPing($('app'), e.location, pinged)) feel.say('ts-ping'); else feel.say('jackin'); });
        else feel.add('jackin', null);
        break;
      }

      case 'synced': feel.add(e.surprise ? 'surprise' : 'sync', row(e.target) || '.bnow', `${e.surprise ? 'SURPRISE' : 'SYNCED'}${e.bonus ? ' · ' + e.bonus.toUpperCase() : ''}`, { floatAt: ['#sync-win', e.target ? row(e.target) : '.bnow'], home: 'sync' }); if (fx) feel.add(() => juice.punch(0.5)); break; // SYNCED off the Sync Window
      case 'boost': feel.add('mend', '.net-signal', `+${e.amount}`); break;
      case 'infest': feel.add('prewarn', null); break;
      case 'config': feel.add('ack', null); notice(e.message); break;
      case 'program': if (!e.fx) feel.add(e.off ? 'click' : 'unlock', null); if (!e.off) flash('INJECTED'); break;
      case 'harvester': feel.add('pack', null); rewardCard('Compiled', e, events, true); break;
      case 'harvest': feel.add('pack', null); break;
      case 'consortium-siege': case 'consortium-raid': case 'consortium-roam': feel.add('prewarn', null); break;
      case 'outpost-held': feel.add('paid', null); notice(e.message); break;
      case 'takeover': { const take = (now) => { flash('TAKEN OVER'); if (now) feel.add('bosswin', null); else feel.say('bosswin', null); if (e.receipt) receiptCard(e, events); else rewardCard('Taken over', e, events); }; if (winHold) whenFightLeft(() => take(false)); else take(true); break; } // off a won fight its word, sound and card come once you leave it
      case 'root': feel.add('earned', null); rewardCard(`Root ${e.root}`, e, events); break;
      case 'streak': feel.add('win', null); rewardCard('Streak', e, events); break;
      case 'rotation': feel.add(e.rare ? 'prewarn' : 'good', null); break;
      case 'victory':
        { const word = campaign.encounter?.rooms?.as === 'exfil' ? 'ARCHIVE RECOVERED' : 'NEUTRALIZED'; feel.fightOver('win'); feel.add(() => { flash(word); feel.fightEnd('win'); }); } // on the win's beat, after the hit that won it; the theme's last chord hangs (Carry)
        if (bossFall) feel.mute(true); // its Resolve plays on the winning break (the blackout clip's place)
        feel.add(campaign.encounter?.virus?.boss ? 'bosswin' : 'win', '.hud .hud-bar');
        // Let the last break land, then show what the fight gave you.
        ending = true; fightTipOff(); ended = e.mode || 'home'; endedAt = performance.now();
        setTimeout(() => { ending = false; }, delay(e) + 900);
        break;
      case 'crashed': if (e.mode === 'test') { feel.fightOver('loss'); feel.add('lose', MINE); feel.add(() => feel.fightEnd('loss')); fightTipOff(); ended = 'test'; setTimeout(() => { if (testHold && ended === 'test') testCard(); }, 1600); break; } if (e.mode === 'run' || e.mode === 'rooms') dropNet(); else flash('HELD AT 1'); // a disconnect's hold has no word: NET stutters out (the *Drop*) feel.fightOver('loss'); feel.add('lose', MINE); feel.add(() => feel.fightEnd('loss')); if (e.invader && !active(campaign)) notice(e.message, true); if (e.mode === 'breach') { fightTipOff(); setTimeout(() => go('breach'), 1600); } if (e.mode === 'rooms') { fightTipOff(); setTimeout(() => { if (!active(campaign) && !lossHold && !document.querySelector('.nocarrier')) go('rooms'); }, 1600); } break;
      case 'cut': feel.add('cut', e.target ? `#board .bpart[data-target="${CSS.escape(e.target)}"]` : null, f?.text || (e.phase ? 'PHASE' : e.vent ? 'VENTED' : e.delay ? 'DELAYED' : 'INTERRUPTED'), { src }); break;
      case 'escaped': flash('UPLOAD COMPLETE'); feel.add('nope', null); fightTipOff(); setTimeout(() => { if (!active(campaign) && campaign.rooms) go('rooms', true); }, 1600); break; // a runner got away (the Exfil's upload completed): back to the rooms
      case 'floor': flash(`FLOOR ${e.floor}`); notice(e.message); break; // floors.mjs: you took an exit
      case 'tick-wasted': feel.add('chip', e.target ? `#board .bpart[data-target="${CSS.escape(e.target)}"]` : null, '−tick'); break;
      case 'disconnected': // the board holds on the hit, the screen drops to NO CARRIER, the map comes up under it, your server reboots, then the card (no tip over it)
      { // NO CARRIER waits for the batch's last blow to land (its strike, lash and number), then holds on it
        const landed = Math.max(0, ...events.map((x) => delay(x) + (lashing && x.type !== 'encrypted' ? LASH_TRAVEL : 0)));
        feel.fightOver('loss'); feel.add('lose', null); feel.add(() => feel.fightEnd('loss')); snow(landed); relockAt = e.relockMs ? Date.now() + e.relockMs : 0; fightTipOff(); tipWait = performance.now() + landed + NC.done + REBOOT.done + 3400;
        lossHold = true; holdScenes(landed + 3000);
        later(landed, () => noCarrier($('app'), { where: e.where || '', motion: campaign.settings.motion !== false, onSwap: () => { lossHold = false; go('map'); }, onDone: () => reboot(e) }));
      }
        e.banked ||= events.find((x) => x.type === 'info' && x.gains?.length && /^Banked: /.test(x.message || ''))?.gains || null; // what the pack banked: No carrier's kept line
        break;
    }
    if (e.type === 'located') { notice(e.message); mapSel = e.location; }
    if (typeof e.floor === 'number' && ['floor', 'info', 'located'].includes(e.type)) { mapFloor = e.floor; mapZoom.k = 1; } // floors.mjs: the floor you went to, or asked the map for
    // A conditional rule of your gear that fired (combat.mjs: e.gear): its chip on the HUD flashes, and its name floats
    // off what it touched, the part it hit or your bar, on the event's own beat.
    if (e.gear?.length && !e.who) e.gear.forEach((g) => feel.add('gear', `#hud .st.gear[data-fx~="${CSS.escape(g.id)}"]`, null)); // the gear's chips light: that is the word
  }
  feel.beat(0);
  const after = barWas();
  if (fx && barsBefore && after) { // each bar's trail as its last hit lands, with the bar's own drop
    const b = barsBefore, lastAt = (f) => events.filter(f).reduce((n, e) => Math.max(n, delay(e)), 0);
    feel.beat(lastAt((e) => e.type === 'damage' && e.target && e.hp != null)); feel.add(() => juice.trail('.hud-bar.enemy', b.enemy, after.enemy));
    feel.beat(events.filter((e) => HURTS_ME.has(e.type) && !e.who).reduce((n, e) => Math.max(n, delay(e) + (lashing && e.type !== 'encrypted' ? LASH_TRAVEL : 0)), 0)); feel.add(() => juice.trail(MINE, b.mine, after.mine));
    feel.beat(0);
  }
  barsBefore = after;
  tellBeats(events, delay);
  contractTick(events);
  if (won) masteryTick();
  pagerReact(events);
  shell.react(events);
  // XP earned away from a fight (a vault, a sweep, a dead drop, a decode): a quick card.
  const carded = events.some((e) => ['takeover', 'root', 'streak', 'contract-done', 'bought', 'harvester', 'service-done', 'jacked-out', 'puzzle-end'].includes(e.type)); // a jack out's Warm cache XP leads Banked, no toast; a puzzle's XP is a chip in its bar (the *Bar*)
  const xpOut = !won && !ended && !active(campaign) && !carded && events.filter((e) => e.type === 'xp');
  if (campaign.rooms) roomsSay(events); // the rooms playtest has no tty: what happens on the server goes up as a notice
  if (xpOut?.length) {
    const why = String(xpOut[0].message.split('·')[1] || '').trim().replace(/\.$/, ''), show = () => showGain(why ? why[0].toUpperCase() + why.slice(1) : 'XP', '', V.spoilsOf(events.filter((x) => ['xp', 'fresh', 'code', 'level-up'].includes(x.type))), true); // a toast: the level-up carries a level itself
    if (events.some((e) => e.type === 'run-start') && dialFx()) setTimeout(() => whenConnected(show), 0); else show(); // a first run's XP waits for the connect to play
  }
  if (events.length) markDirty();
}

// ---------- after a fight ----------
// No Victory screen: the log carries what the fight gave you. Enter on an empty line (or any
// page button) moves on: back to the run, or the map.
let ended = null; // 'home' | 'run' once a fight is over and you're still looking at it
let endedAt = 0; // when it ended: an Enter typed in the moment after a win doesn't skip its spoils card
let ending = false; // the last break is landing
let wonBatch = []; // a won fight's spoils, shown once its last number lands (react)

// ---------- notices ----------
// developer levelup preview [<level>|all]: play the level-up now (levelup-ui.mjs). It changes nothing on the save: it is
// your class's level-up at that level (your next one by default; all: every kind of unlock at once).
function levelUpCommand(arg) {
  const m = arg.match(/^preview(?: (\d+|all))?$/);
  if (!m) return notice('developer levelup preview [level|all]', true);
  const L = heroLevel(campaign), at = m[1] === 'all' ? [3, 5, 7, 10, 15, 30, 45, 50] : [Math.max(2, Math.min(50, Number(m[1]) || Math.min(50, L + 1)))];
  lu.reset(); at.forEach((n) => lu.push(levelUpPreview(campaign, n)));
  if (active(campaign)) notice('The level-up waits for the fight\'s end.');
}
function notice(text, bad = false, suggest = null, sticky = false) {
  const el = $('notice');
  el.classList.remove('kcard');
  if (replyTo && text) { LINE.reply(replyTo, LINE.replyLines(text, suggest), { bad, motion: canMove() }); if (!el.hidden) noticeUp(false); return; }
  el.textContent = text;
  // A typo's best guess: click it to run it (or, ending in a space, to fill the prompt).
  if (suggest) { const b = document.createElement('button'); b.type = 'button'; b.className = 'tok act suggest'; b.dataset.prefill = suggest; b.textContent = suggest.trim(); el.append(' ', b); }
  el.classList.toggle('bad', bad);
  el.classList.toggle('sticky', !!sticky);
  noticeUp(!!text);
  clearTimeout(noticeTimer);
  if (text && !sticky) noticeTimer = setTimeout(() => noticeUp(false), 4000); // sticky (help): stays until the next notice or command
}

// help off a fight: the *Key card* (prompt.mjs helpCard), sticky like the notice, each key's line in its tooltip.
function keyCard() {
  replyTo = null;
  LINE.clearReply();
  noticeCard(LINE.keyCardHtml(PROMPT.helpCard(campaign)));
  $('notice').classList.add('kcard');
}
// A card as the notice (a scan on a server's rooms): sticky, so it stays until the next command or a click.
function noticeCard(html) {
  const el = $('notice');
  el.innerHTML = html;
  el.classList.remove('bad', 'kcard');
  el.classList.add('sticky');
  noticeUp(true);
  clearTimeout(noticeTimer);
}
// The notice up or down; the body says which (a phone's Wait / Jack out capsule rises over it: phone.css).
function noticeUp(on) { $('notice').hidden = !on; document.body.classList.toggle('noticed', on); }

// ---------- commands ----------
const NAV = ['map', 'combat', 'net', 'loadout', 'daemons', 'codex', 'rig', 'system'];
const ALIAS = { vault: 'loadout', gear: 'loadout', protocols: 'loadout', stash: 'loadout', inventory: 'loadout', services: 'map', ports: 'map', wall: 'map', server: 'map', talents: 'loadout', skills: 'loadout', archetypes: 'loadout', home: 'map', trace: 'map', leads: 'map', logs: 'system', settings: 'system', achievements: 'rig', casing: 'rig', terminal: 'rig', bestiary: 'codex', fight: 'combat', run: 'net' };

// A command off a fight answers over the prompt (the *Callouts*): its notices become the reply to your line.
function run(raw, acked = false, typed = false) { // typed: from the prompt (a click's command has no line to answer)
  LINE.clearCallouts();
  const off = typed && !!raw.trim() && !active(shown()) && !hubShown();
  replyTo = off ? raw.trim().replace(/\s+/g, ' ') : null;
  try { return runLine(raw, acked); } finally { replyTo = null; }
}
function runLine(raw, acked = false) { // acked: an order whose acknowledgement frame has painted (ackOrder)
  let text = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  aimPreview = null; // the command is going in: the board shows the real aim again
  if (!text) return;
  if (!$('notice').hidden) notice(''); // a sticky notice (help) goes with the next command
  history = [text, ...history.filter((h) => h !== text)].slice(0, 40);
  historyIndex = -1;
  // Co-op (coop-ui.mjs, docs/coop.md): a developer prototype for now. In a session nothing may swap the save out.
  if (/^coop( |$)/.test(text)) return coop ? coop.command(text) : notice('Co-op is a developer prototype for now. Open the game with ?dev.', true);
  if (coop?.live() && /^(reset game|new game|bench( |$))/.test(text)) return notice('Leave the co-op session first (coop leave).', true);
  if (/^bench( |$)/.test(text)) return benchRun(text); // the test bench (bench.mjs)
  { const m = text.match(/^program(?: (\S+))? bench$/); if (m && (!m[1] || isBody(m[1]))) return benchSliced(m[1] || focusBody(campaign)); } // routines.mjs: in slices, with its bar
  { const m = text.match(/^program(?: (\S+))? test(?: ([123]))?$/); if (m && (!m[1] || isBody(m[1]))) return startTestFight(m[1] || focusBody(campaign), m[2] ? Number(m[2]) - 1 : 0); } // a practice fight on the real screen
  if (testHold && /^(test stop|stop|jack out|jackout|flee|leave)$/.test(text)) return endTest(); // a practice fight: leave it any time
  // A server you found but never connected: typing connect asks first, on its map card.
  const join = text.match(/^connect (\S+)$/);
  const found = join && campaign.locations?.find((l) => (l.id === join[1] || l.name.toLowerCase() === join[1]) && l.fresh && l.detached);
  if (found && memYes !== found.id) { mapSel = found.id; mapPop = true; V.setMemAsk(found.id); go('map'); markDirty(); return; }
  // Hub sessions: connect <hub> opens one; inside it, a number or a word picks from its menu.
  const dial = text.match(/^(?:connect|dial) (halcyon|glassjaw|kestrel|lantern|nullchoir|post|post-07)$/);
  if (dial && /^post/.test(dial[1])) return scanner && postFound(campaign) ? openHub(POST.id) : notice('POST-07: not on your map yet.', true);
  if (dial && V.hubOptions(campaign, dial[1]).length) return openHub(dial[1]);
  if (dial && hubsOf(campaign).length && !hubFound(campaign, dial[1])) { notice(`${dial[1].toUpperCase()}: hub not located yet (${hubTraceOf(campaign, dial[1])}%).`, true); return; }
  if (hubShown() && !active(campaign)) {
    const opts = hubOpts(hubSel);
    if (/^\d$/.test(text)) { const n = Number(text); if (n === 0) return closeHub(); if (opts[n - 1]) return pickHub(opts[n - 1].key, text); hubEcho(text); hubLines.push({ cls: 'warn', html: `${text}: no such option` }, menuLine); markDirty(); return; }
    if (['disconnect', 'exit', 'bye', 'logout', 'quit'].includes(text)) return closeHub();
    const o = opts.find((x) => x.key === text || x.label.toLowerCase() === text);
    if (o) return pickHub(o.key, text);
    if (['help', 'menu', 'ls', '?'].includes(text)) { hubEcho(text); hubLines.push(menuLine); markDirty(); return; }
  }
  // A server's rooms (floorplan.mjs): ls, cd, map and the room's verbs, out of a fight. On the playtest jacking out
  // mid-fight isn't one; on the network it's the emergency escape (run.mjs play), and the verbs go through play too.
  if (campaign.rooms) {
    FP.settle(campaign); // a fight that ended: your Integrity back on the server, and gear loads again
    if (text === 'jack out' && active(campaign) && campaign.roomsPlay) return notice('No jacking out mid-fight. Win it, or lose the pack.', true);
    if (text === 'help') return keyCard();
    if (!active(campaign) && campaign.roomsPlay) { const ev = FP.roomsCommand(campaign, text); if (ev) return roomsDone(ev); }
  }
  // Developer commands are for tests and ?dev / playtest pages, not the real game (a crashed
  // server's reboot excepted: the engine points you to it).
  if (/^(developer( |$)|online sim$|crew sim( |$))/.test(text) && !DEV && !playtest && !(text === 'developer reboot' && shown().server.integrity <= 0)) text = 'developer-off'; // dev only (the co-op sims too, until real multiplayer): the engine answers it as an unknown command

  // Ability names win over page names during a fight ("trace" is both).
  const fighting = active(shown());
  const page = ALIAS[text] || text;
  // Daemons live on the Loadout page now (a tab beside Protocols).
  if (page === 'daemons' && !(fighting && ABILITIES[text])) { loadoutTab = 'daemons'; return go('loadout'); }
  if (NAV.includes(page) && !(fighting && ABILITIES[text])) { if (page === 'loadout') loadoutTab = ['protocols', 'gear'].includes(text) ? 'protocols' : text === 'program' || text === 'programs' ? 'program' : 'skills'; if (page === 'system') systemTab = text === 'logs' && DEV ? 'dev' : 'settings'; if (page === 'rig') rigTab = ['casing', 'terminal', 'house'].includes(text) ? text : 'achievements'; return go(page); }
  if (text === 'achievements') return goTo('achieve'); // the page; achieve pin <name> and the rest go to the engine
  if (text === 'house') return goTo('house'); // the page; house place and store go to the engine (house.mjs)
  if (text === 'shell' || text.startsWith('shell ')) return shellCommand(text.slice(6).trim());
  if (text === 'terminal preview' || text.startsWith('terminal preview ')) return bootPreview(text.slice(17).trim()); // the rest of terminal … is the engine's (terminal.mjs)
  { const said = screenFxCommand(campaign, text); if (said) { GX.settle(campaign, F.isPhone()); save(); markDirty(); return notice(said); } }
  { const said = GX.graphicsCommand(campaign, text, { phone: F.isPhone() }); if (said) { save(); markDirty(); return notice(said); } } // graphics <preset> / graphics <row> <value> (graphics.mjs) // screen fx [off|subtle|medium|bold|next] / screen fx <effect> on|off (and the old effects calm|full|minimal)
  if (/^developer levelup( |$)/.test(text)) return levelUpCommand(text.slice(17).trim());
  if (/^developer thread preview\b/.test(text)) return threadPreview(text.replace(/^developer thread preview\s*/, ''));
  if (/^developer scene\b/.test(text)) { const id = text.replace(/^developer scene\s*/, ''); if (!SC.replay(campaign, id)) return notice(`developer scene: ${Object.keys(SC.SCENES).join(', ')}.`, true); if (module === 'combat') go('map'); markDirty(); return; }
  if (text === 'casing on' || text === 'casing off') { campaign.settings.casing = text === 'casing on'; save(); markDirty(); return; }
  if (text === 'tips on' || text === 'tips off' || text === 'tips replay') {
    if (text === 'tips replay') { campaign.settings.seen = {}; delete campaign.tour; campaign.settings.tips = true; }
    else campaign.settings.tips = text === 'tips on';
    hideTip(false); save(); markDirty();
    return notice(text === 'tips replay' ? 'Tips will show again as you meet things.' : `Tips ${campaign.settings.tips ? 'on' : 'off'}.`);
  }
  if (text === 'music on' || text === 'music off') { campaign.settings.music = text === 'music on'; save(); markDirty(); return notice(`Music ${text.slice(6)}.${campaign.settings.sound ? '' : ' (Sound is off.)'}`); }
  if (text === 'radio on' || text === 'radio off') { campaign.settings.radio = text === 'radio on'; save(); markDirty(); return notice(`Radio chatter ${text.slice(6)}.${campaign.settings.sound ? '' : ' (Sound is off.)'}`); }
  if (text === 'radio test') return feel.radioTest();
  if (text === 'grain on' || text === 'grain off') { campaign.settings.grain = text === 'grain on'; save(); markDirty(); return notice(`Grain ${text.slice(6)}.`); } // unset: off in the phone layout (style.css)
  if (text === 'sidebar on' || text === 'sidebar off') { campaign.settings.sidebar = text === 'sidebar on'; save(); markDirty(); return notice(`Crew window ${text.slice(8)}.`); }
  if (text === 'map names hover' || text === 'map names on') { campaign.settings.mapNames = text.endsWith('hover') ? 'hover' : 'on'; save(); markDirty(); return notice(text.endsWith('hover') ? 'Map names show on hover.' : 'Map names always show.'); }
  // ui scale <auto|80–200%> (uiscale.mjs): the screen drawn larger or smaller; no argument steps to the next that fits.
  if (/^ui scale( |$)/.test(text)) {
    const arg = text.slice(9).trim(), set = arg ? UI.parseScale(arg) : UI.nextScale(campaign.settings.uiScale ?? 1);
    if (set == null) return notice('ui scale auto, or a percent from 80 to 160.', true);
    campaign.settings.uiScale = set; uiScale(); save(); markDirty();
    return notice(`${UI.scaleLabel(set, UI.ROOM.avail)}.`);
  }
  if (text === 'flashing on' || text === 'flashing off') { campaign.settings.flashing = text === 'flashing on'; save(); markDirty(); return notice(`Flashing ${text.slice(9)}.`); }
  if (text === 'window on' || text === 'window off') { campaign.settings.window = text === 'window on'; save(); markDirty(); return notice(`Window ${text.slice(7)}.`); }
  if (text.startsWith('weather')) { const w = text.split(' ')[1]; outside.force(w === 'auto' ? null : w); return notice(`Weather: ${w && w !== 'auto' ? w : 'follows the clock'}.`); }
  if (text === 'reset game' || text === 'new game') return resetGame();
  if (text === 'stuck' || text === 'unstick' || text === 'reloadui') return unstickGame();
  if (text === 'help' && !active(campaign)) return keyCard();
  if (text === 'help') return notice('In a fight, key 1 is your plain hit, keys 2 to 0 fire your skills, - is SIGINT, hold skips a move and now ends the cycle at once. On a run, use ls, cd, cat, pull, unlock, attack and jack out. For gear, use load, unload and deconstruct. For your server, use restore and intercept. On the net, use connect, relay, detach and mail. The pages are map, mail, loadout and system. Change the screen with shell immersive|plain|boot, start over with reset game, and get unstuck with stuck.', false, null, true);

  if (fighting && !realSave && (FLOW.on ? flowLocked() : turnLocked()) && isOrder(text)) return bufferPress(raw, toIntent(campaign, text.split(';')[0].trim(), false).ability); // one entry a turn (turnLocked): the last press waits for it
  if (fighting && !realSave && !acked && !document.hidden && isOrder(text)) return ackOrder(raw, toIntent(campaign, text.split(';')[0].trim(), false).ability); // the press shows first, the turn a frame later
  // A co-op guest: a fight command goes to the host, a loadout change to their own save (and on to the host).
  if (coop?.intercept(text, realSave ? campaign : null)) { markDirty(); return; }
  const wasAlert = campaign.encounter?.phase === 'alert';
  const queuedBefore = campaign.encounter?.queue;
  let events = play(campaign, /^(consortium|guild|say|plan)\b/.test(text) || text.startsWith("'") ? raw.trim() : text); // a consortium's name, a line on #net and a plan keep their capitals
  react(events);
  const fg = events.find((e) => e.finger);
  if (fg) openProfile(fg.finger); // finger <handle>: the card
  const warning = events.findLast((e) => e.type === 'warning');
  // In a fight, an order you enter goes now: the cycle turns without waiting out the bar.
  const e = campaign.encounter;
  // (Co-op: once every human in the fight has a command in; else the timer turns it. coop.mjs humansReady.)
  if (fighting && e?.queue !== queuedBefore) mine = e?.queue || null;
  if (fighting && e?.queue && e.queue !== queuedBefore) { kfx.fire(e.queue.ability); art.kick(HEAVY.has(e.queue.ability)); } // the key kicks, the picture's camera steps toward the board
  // Flow: an order fires as you press it (combat.mjs actNow), then a second's recovery before the next.
  if (fighting && FLOW.on && !warning && active(campaign) && !e.paused && e.queue && e.queue !== queuedBefore) { flowAt = performance.now() + FLOW.gcd; const more = actNow(campaign); react(more); events = [...events, ...more]; }
  if (fighting && !FLOW.on && !warning && active(campaign) && !e.paused && e.queue && e.queue !== queuedBefore && (!coop?.hosting() || humansReady(campaign))) { const more = turnNow(false); react(more); events = [...events, ...more]; }
  if (warning) notice(warning.message, true, warning.suggest);
  else {
    // Rewards have their card; the corner keeps warnings and plain status (never "Server +N XP").
    const info = events.some((e) => e.type === 'contract-done') ? null : events.findLast((e) => ['info', 'repair', 'daemon-set', 'service'].includes(e.type) && !e.serverXp && !e.held); // what a kill held back is a row on its card (the picked *Pity fill*)
    if (info) notice(info.message);
  }
  // A server's rooms have no terminal: a scan's card (typed, or its Scan button on a room's card) goes up as the notice,
  // and so does why one can't (run.mjs scanRoom). It stays until your next move, or a click.
  if (campaign.rooms && module === 'rooms' && !active(campaign)) {
    const card = events.findLast((e) => e.type === 'net-scan' && e.card), no = events.findLast((e) => e.type === 'net-err');
    if (card) noticeCard(V.scanMarkup(card)); else if (no && !warning) notice(no.message, true);
  }
  // (a connect or hang-up has its own sound, so the channel change stays quiet)
  if ((wasAlert || events.some((e) => e.type === 'jack-in' || e.type === 'engage')) && active(campaign)) go('combat', events.some((e) => e.type === 'jack-in'));
  else if (events.some((e) => e.type === 'run-start')) connectTo(events.findLast((e) => e.type === 'run-start'));
  else if (events.some((e) => e.type === 'jacked-out')) hangUp(events);
  else if (campaign.rooms && module !== 'rooms' && !ended && !events.some((e) => e.type === 'victory') && events.some((e) => e.type.startsWith('rooms') && e.type !== 'rooms-out')) go('rooms', true); // a move typed from another page (a win stays on its kill screen)
  else if (campaign.run && module !== 'net' && !events.some((e) => e.type === 'victory') && events.some((e) => e.type.startsWith('net'))) go('net'); // a win stays on its kill screen (the folder listing waits in the terminal)
  else if (text.startsWith('encounter ') && campaign.encounter?.phase === 'alert') { mapSel = 'intrusion'; go('map'); }
  save();
  markDirty();
}

// bench …: a ready character on this bench, the bench saves listed, one deleted (bench.mjs). A build starts the page
// over as a reset does, on the Map.
function benchRun(text) {
  if (active(campaign) && !/^bench (list|delete)\b/.test(text)) return notice('Finish the fight first.', true);
  let store = null;
  try { store = localStorage; } catch { /* storage unavailable */ }
  if (!BN) return notice('Bench commands work on a test bench. Open the game with ?bench=<name>.', true);
  const events = BN.benchCommand(campaign, text, { bench: BENCH, dev: DEV, store });
  const built = events.find((e) => e.type === 'bench'), w = events.findLast((e) => e.type === 'warning');
  if (built) {
    lu.reset();
    ended = null; archView = null; selected = null; mapSel = null; mapFloor = built.bench.floor; mapPop = false; loadoutTab = 'skills'; // the map opens on your floor
    cache.clear();
    if ($('bench-body')) $('bench-body').innerHTML = BN.panelMarkup(campaign); // its pickers start on the new character
    save();
    go('map', true);
  }
  notice((w || built || events.at(-1))?.message || '', !!w, null, !w && !built);
  markDirty();
}

// Unstick (stuck.mjs): save with the known stuck states cleared, then reload onto the map; its Log line after.
function unstickGame() {
  if (coop?.live()) return notice('Leave the co-op session first (coop leave).', true);
  if (playtest || testHold) return location.reload(); // nothing of these is saved
  const fixed = unstick(own());
  try { sessionStorage.setItem(STUCK_KEY, JSON.stringify(fixed)); } catch {}
  clearTimeout(saveTimer); store(JSON.stringify(own())); swapping = true; // saved now: pagehide's save can't undo it
  location.reload();
}
// Start over: a fresh level-1 server and level-1 classes. Settings stay. Asks twice.
function resetGame() {
  const now = Date.now();
  if (!(resetGame.armed > now)) {
    resetGame.armed = now + 10000;
    return notice('This wipes your server, class levels, locations, loot and upgrades (settings stay). Do it again within 10 seconds to confirm.', true);
  }
  resetGame.armed = 0;
  lu.reset();
  ended = null;
  const settings = campaign.settings;
  campaign = newCharacter(fresh()); // what opens when applies (progression.mjs)
  campaign.settings = settings;
  campaign.rng = newRng();
  campaign.netSeed = newRng() || 1; // a new game, a new network
  history = [];
  historyIndex = -1;
  mapSel = 'server';
  archView = null;
  selected = null;
  if (!playtest) store(JSON.stringify(campaign));
  go('map');
  firstLogin();
}

// System → Terminal's Preview: the boot you picked (or one of yours by name) plays on the screen, no power-up first.
// Skipped like the real one; Motion off shows it still.
function bootPreview(arg) {
  const id = arg ? bootIds().find((k) => k === arg || BOOT_LOOKS()[k].name.toLowerCase() === arg || BOOT_LOOKS()[k].faction === arg) : bootOf(campaign);
  if (!id) return notice(`No boot called ${arg}.`, true);
  if (!lookOpen(campaign, 'boot', id)) return notice(`${BOOT_LOOKS()[id].name} isn't yours yet.`, true);
  shell.preview(id);
}

function shellCommand(arg) {
  if (arg === 'boot' || arg === 'reboot') { if (!shellOn()) return notice('The plain shell has no boot screen. Type shell immersive.', true); if (!canMove()) return notice('Motion is off, so the boot screen is skipped.', true); return shell.boot(true); }
  const to = ['plain', 'off'].includes(arg) ? 'plain' : ['immersive', 'on'].includes(arg) ? 'immersive' : !arg || arg === 'toggle' ? (shellOn() ? 'plain' : 'immersive') : null;
  if (!to) return notice('usage: shell [immersive|plain|boot]', true);
  campaign.settings.shell = to;
  save();
  markDirty();
  notice(to === 'plain' ? 'Shell: plain.' : 'Shell: immersive. Type shell plain to turn it off.');
}

let goalsRun = false; // a run under way, last tick (the Goals pick again as it ends)
function go(name, quiet = false) {
  aimPreview = null;
  clickedTips(campaign, document.querySelector(`.modules [data-module="${name}"]`)); // a page you opened by key or command counts too
  if (name !== module) { LINE.clearCallouts(); if (name === 'combat') LINE.clearReply(); else if (module === 'combat') { $('ph-ticker').hidden = true; $('suggestions').hidden = true; } } // a reply typed off the fight stays off it (it covered the board and the log)
  if (name === 'map' && !campaign.run) GO.refreshGoals(campaign); // the map off a run: the Goals pick again (goals.mjs)
  // Halcyon's store is its hub's Shop now: anything that asks for the store opens that.
  if (name === 'store' && boardOpen(campaign)) { onEvent(campaign, 'turf'); hubSel = 'halcyon'; hubOpen = true; hubLines = [...V.hubBanner(campaign, 'halcyon').slice(0, -1), menuLine]; hubWin = 'shop'; V.setOrder(null); name = 'hub'; }
  if (name === 'daemons') { loadoutTab = 'daemons'; name = 'loadout'; } // a Loadout tab now
  if (name === 'server') { mapSel = 'server'; name = 'map'; } // the Server page is gone: HOME's card on the map
  // Contextual tabs only exist while there is something there.
  if (name === 'combat' && !active(campaign) && !(campaign.encounter && campaign.encounter.mode === 'run')) name = 'map';
  if (name === 'net' && (!campaign.run || campaign.run.rooms)) name = campaign.rooms ? 'rooms' : 'map';
  if (campaign.roomsPlay && name === 'map') name = 'rooms'; // the rooms playtest: its server is the page
  if (name === 'rooms' && !campaign.rooms) name = 'map';
  // Stepping away from a live fight pauses it; coming back picks it up again.
  const leaving = module === 'combat' && name !== 'combat' && active(campaign) && !campaign.encounter.paused && !coop?.live() && !awayPlays(); // (a shared fight runs on, and so does one your program plays)
  if (leaving) { campaign.encounter.paused = true; campaign.encounter.autoPaused = true; notice('Fight paused.'); }
  if (name === 'combat' && active(campaign) && campaign.encounter.autoPaused) { campaign.encounter.paused = false; campaign.encounter.autoPaused = false; }
  // A boss's entrance (the picked *Act 1*): the Toll under the boot in the channel's place, then act 1's Strip.
  const bossIn = name === 'combat' && name !== module && active(campaign) && !!BOSSES[campaign.encounter.virus?.boss] && bootFor !== campaign.encounter;
  if (name !== module && !quiet && !bossIn) feel.add('channel', null);
  if (name !== 'combat') hideSpoils();
  if (gainOpen()) hideGain();
  if (name !== 'hub') { hubOpen = false; hubWin = null; }
  const moved = name !== module;
  // A fight you haven't seen yet: the screen boots into it, the virus first (bootfx.mjs); from the rooms page the map
  // holds a beat with the room locked on. Screen effects off or Motion off: straight in.
  const boot = name === 'combat' && moved && active(campaign) && canMove() && fxLevel() !== 'minimal' && bootFor !== campaign.encounter;
  const held = boot && module === 'rooms' && campaign.rooms?.at ? bootHold($('page-view'), [...$('page-view').querySelectorAll(`[data-room="${CSS.escape(campaign.rooms.at)}"]`)].find((c) => c.getBoundingClientRect().width)) : null;
  if (name !== 'combat') stopBoot();
  if (name !== 'rooms') stopConnect();
  if (name !== 'map') stopHangup();
  module = name;
  if (name !== 'combat' && winHold) fightLeft();
  if (name === 'map') heldBack(); // the first trace, waiting for the map (*Trace: Held*)
  if (name === 'rooms' && revealNote) { const m = revealNote; revealNote = null; setTimeout(() => notice(m), 0); } // a hidden room that opened while you fought
  if (name === 'rooms' && hiddenLater) { const id = hiddenLater; hiddenLater = null; if (!hiddenFx(id)) feel.say('fresh'); }
  selected = null;
  document.querySelectorAll('.modules button').forEach((b) => b.setAttribute('aria-current', b.dataset.module === name ? 'page' : 'false'));
  markDirty();
  render(true);
  if (moved) $('page-view').scrollTop = 0; // a new page opens at its top
  shell.onModule(name);
  focusPrompt();
  if (boot) { bootFor = campaign.encounter; playBoot($('app'), held, bootLines(bootInfo())); }
  if (bossIn) bossEntrance(boot, !!held);
  if (name === 'combat') openingRead(boot, !!held);
}
// Connecting to a server (bootfx.mjs, Carrier): from the map, your signal runs from HOME to its node and the rooms
// open in a circle from there. Screen effects off or Motion off: straight in.
const dialFx = () => canMove() && fxLevel() !== 'minimal' && !shell.booting;
function connectTo(e) {
  const sel = e.location && `[data-select="${CSS.escape(e.location)}"]`, shown = (q) => [...$('page-view').querySelectorAll(q)].find((g) => g.getBoundingClientRect().width);
  const node = dialFx() && module === 'map' && sel ? shown(`${sel} .mhit`) || shown(sel) : null; // its node on the map (or its row on the list)
  const held = node ? bootHold($('page-view'), node) : null;
  if (firstEntry(e) && campaign.rooms) campaign.rooms.entered = true; // played here, not again by render's fallback
  go('net', true);
  if (!dialFx() || module !== 'rooms') { if (firstEntry(e)) { feel.say('jackin'); if (campaign.rooms) campaign.rooms.entered = false; } return; }
  // The first time in (*Unfold*): the circle opens onto the server as text, and your room rings once its rooms land.
  const ent = firstEntry(e) ? TS.playEntry(campaign) : null;
  if (!ent && campaign.rooms) campaign.rooms.entered = false; // it plays the first time the room map is up instead (render)
  playConnect($('app'), held, { ringAt: ent?.ring ?? null });
  if (ent) feel.say('ts-entry', ent.beats); else if (firstEntry(e)) feel.say('jackin');
}
const firstEntry = (e) => !!e.rooms && campaign.locations.find((l) => l.id === e.location)?.runs === 1;
// Jacking out (bootfx.mjs, the Carrier backwards): from the rooms page your room locks teal and the rooms close in a
// circle onto the server's node on the map; your signal runs home along a teal line. Screen effects off or Motion off:
// straight to the map.
// A disconnect, after NO CARRIER (bootfx.mjs playReboot): your server reboots on the map, HOME's bar at the Integrity
// you came home with, then the card. Screen effects off or Motion off, or not on the map: the card at once.
function reboot(e) {
  if (!dialFx() || module !== 'map') return lossCard(e);
  const sel = e.out && `[data-select="${CSS.escape(e.out)}"]`, shown = (q) => [...$('page-view').querySelectorAll(q)].find((g) => g.getBoundingClientRect().width);
  feel.say('reboot'); // a glide home, a relay, four glass ticks round HOME; Mend as it lights
  playReboot($('app'), () => (sel ? shown(`${sel} .core`) || shown(sel) : null), '', campaign.server.integrity / Math.max(1, maxSignal(campaign)), () => lossCard(e));
}
function hangUp(events) {
  if (events.some((x) => x.type === 'fled')) return; // out mid-fight: the Snap (snapOut)
  const e = events.findLast((x) => x.type === 'jacked-out'), shown = (q) => [...$('page-view').querySelectorAll(q)].find((g) => g.getBoundingClientRect().width);
  const fx = dialFx(), here = fx && module === 'rooms' ? shown('.fp-room.here') : null;
  const held = here ? bootHold($('page-view'), here) : null;
  go('map', true);
  if (!fx || module !== 'map') return;
  const sel = e?.out && `[data-select="${CSS.escape(e.out)}"]`;
  playHangup($('app'), held, () => (sel ? shown(`${sel} .core`) || shown(sel) : null));
}
// Jacking out mid-fight (the *Snap*): the fight is torn up and off toward you as the map lurches up into place, HOME
// rings teal, then the Jacked out card. One clone of the fight, transform and opacity only, gone by 700 ms; the motion,
// its sound and the card key off the first frame the yank draws (building the map can hold it back). Motion or Screen
// effects off: the sound and the card at once.
export const SNAP = { out: 160, land: 160, settle: 340, card: 460, ring: 460 };
let snapBusy = false, snapCard = null, lastFight = null; // lastFight: the fight on screen (its virus, its room), for the card
const snapHold = () => snapBusy || !!(snapCard && !snapCard.hidden && snapCard.isConnected); // wick waits for the card
function snapOut(e, events) {
  const loc = campaign.locations?.find((l) => l.id === e.out), name = loc?.name || '', until = loc?.lockUntil || 0, fought = lastFight;
  const fightEl = $('combat-view'), sound = () => { feel.say('yank-snap'); feel.say('latch', null, SNAP.land); };
  snapBusy = true;
  hideTip(false); // a tip up in the fight steps aside, unread: it comes back once the card closes
  const card = (ms) => setTimeout(() => jackedOutCard(e, events, name, until, fought), ms);
  if (!dialFx() || !fightEl || fightEl.hidden || module !== 'combat') { go('map', true); sound(); return card(0); }
  const shownIn = (root, q) => [...(root?.querySelectorAll(q) || [])].find((g) => g.getBoundingClientRect().width);
  const fr = fightEl.getBoundingClientRect(), phFight = document.body.classList.contains('ph-fight');
  const hold = fightEl.cloneNode(true);
  hold.hidden = false; hold.setAttribute('aria-hidden', 'true'); hold.inert = true; // (its ids kept for its look: it comes after the page's own, and is gone by 700 ms)
  const cf = fightEl.querySelectorAll('canvas'), ct = hold.querySelectorAll('canvas');
  ct.forEach((c, i) => { try { c.width = cf[i].width; c.height = cf[i].height; c.getContext('2d').drawImage(cf[i], 0, 0); } catch { /* blank */ } });
  document.body.classList.add('snap-yank'); // the channel change's sweep and fade-in stay off for this switch
  go('map', true);
  const page = $('page-view'), app = $('app'), pr = page.getBoundingClientRect();
  const layer = document.createElement('div'); layer.className = 'snap-layer'; layer.setAttribute('aria-hidden', 'true'); app.append(layer);
  const lr = layer.getBoundingClientRect(), lk = lr.width / (layer.offsetWidth || lr.width) || 1;
  const box = (el, r, pad = 0) => Object.assign(el.style, { left: `${(r.left - lr.left) / lk - pad}px`, top: `${(r.top - lr.top) / lk - pad}px`, width: `${r.width / lk + pad * 2}px`, height: `${r.height / lk + pad * 2}px` });
  const U = { left: Math.min(pr.left, fr.left), top: Math.min(pr.top, fr.top) }; U.width = Math.max(pr.right, fr.right) - U.left; U.height = Math.max(pr.bottom, fr.bottom) - U.top;
  const clip = document.createElement('div'); clip.className = 'snap-clip' + (phFight ? ' ph-fight' : ''); layer.append(clip); box(clip, U);
  hold.classList.add('snap-hold'); clip.append(hold);
  Object.assign(hold.style, { left: `${(fr.left - U.left) / lk}px`, top: `${(fr.top - U.top) / lk}px`, width: `${fr.width / lk}px`, height: `${fr.height / lk}px` });
  const anims = [];
  const play = (el, frames, delay, duration, easing = 'linear', fill = 'both') => { try { anims.push(el.animate(frames, { delay, duration, easing, fill })); } catch { /* none */ } };
  play(hold, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-6%) scale(1.05)', opacity: 0.85, offset: 0.5 }, { transform: 'translateY(-18%) scale(1.14)', opacity: 0 }], 0, SNAP.out, 'cubic-bezier(.45,0,.9,.6)');
  play(page, [{ transform: 'translateY(26px) scale(.96)', opacity: 0 }, { transform: 'translateY(-4px) scale(1.004)', opacity: 1, offset: 0.5 }, { transform: 'none', opacity: 1 }], 0, SNAP.settle, 'cubic-bezier(.2,.75,.3,1)', 'none');
  const hr = shownIn(page, '[data-select="server"] .mhit')?.getBoundingClientRect() || shownIn(page, '[data-select="server"]')?.getBoundingClientRect();
  if (hr) { const ring = document.createElement('div'); ring.className = 'snap-ring'; layer.append(ring); box(ring, hr, 6); play(ring, [{ opacity: 0, transform: 'scale(1.8)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'scale(1)' }], SNAP.land, SNAP.ring, 'ease-out'); }
  const end = () => { anims.forEach((x) => x.cancel()); layer.remove(); document.body.classList.remove('snap-yank'); };
  const first = anims[0]?.ready || Promise.resolve();
  first.then(() => { sound(); setTimeout(end, SNAP.land + 520); card(SNAP.card); }, () => { end(); sound(); card(0); });
}
// The Jacked out card: the Warm cache's bar and what banked as amber chips (the *Bar and chips*), a red row for the
// virus that holds the room, and Reconnect with its live clock.
function jackedOutCard(e, events, name, until, fought) {
  const clock = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const lead = warmPaid(events), room = fought?.room || 'its room', vname = fought?.name || 'The virus';
  const rows = [{ kind: 'holds', label: vname, qty: room, text: `${vname} holds ${room}`, title: `${vname}\nVirus${fought?.level ? ` · Lv ${fought.level}` : ''}\nIt stays in ${room} as you left it. Connect again to finish it.\n▸ It holds ${room}.` }];
  if (until > Date.now()) rows.push({ kind: 'time', label: 'Reconnect', qty: clock(until - Date.now()), text: 'Reconnect', title: `Reconnect\nServer wait\n${name} takes you back ${CONFIG.relockMs / 1000} seconds after you leave mid-fight, ${CONFIG.deathWait.each / 1000} more for each one in a row.\n▸ ${clock(until - Date.now())} to go.` });
  rows.push(...V.overflowRows(campaign));
  snapBusy = false;
  const away = awayRows(); // the auto jack-out: what the program played leads (the *Card*)
  showGain(away ? 'While you were away' : 'Jacked out', name, [...(away || []), ...rows], false, lead + keptMarkup(e.gains, 'jack out'));
  if (lead) feel.say('earned', null, 250);
  snapCard = $('gain');
  const ico = snapCard.querySelector('.sp-row.k-holds .sp-ico');
  if (ico) ico.innerHTML = '<circle cx="8" cy="8" r="5"/><path d="M8 1v4M8 11v4M1 8h4M11 8h4"/>'; // the virus, in threat red
  const cell = snapCard.querySelector('.sp-row.k-time .sp-qty');
  if (cell) { const tick = setInterval(() => { if (snapCard?.hidden !== false || !cell.isConnected) return clearInterval(tick); if (until <= Date.now()) return reconnectOpen(cell.closest('.sp-row'), e.out, name); cell.textContent = clock(until - Date.now()); }, 250); }
}
// What the boot console checks: read off the fight's page as it now stands.
function bootInfo() {
  const q = (sel) => document.querySelector(sel)?.textContent.trim() || '';
  return {
    bar: q('#hud .hud-bar.mine .bar-top strong') || 'signal', hp: q('#hud .hud-bar.mine .bar-top > span').replace(/\s+/g, ''),
    cls: q('#who-class'), level: q('#level-value').replace(/\D+/g, ''), keys: [...document.querySelectorAll('#tray .ability:not(.ghost) .name')].map((n) => [...n.childNodes].filter((c) => c.nodeName !== 'KBD').map((c) => c.textContent).join('').trim()),
    virus: q('#hud .hud-bar.enemy .vname strong'), paused: !!campaign.encounter?.paused,
  };
}

// Fill the prompt the way a hotkey would; the player still presses Enter.
const touch = () => matchMedia('(pointer: coarse)').matches;
let lastPointer = 'mouse';
document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType || 'mouse'; }, true);
// Put the cursor on the prompt for typing, but never on a touch screen, where it pops the keyboard over the board
// (a tap on the prompt itself still opens it). A key, a click or a suggestion only fills the prompt there.
const focusPrompt = () => { if (touch() || lastPointer === 'touch' || lastPointer === 'pen') return; $('command-input').focus(); };
// The phone layout draws a floor on its side (view.mjs mapLayout): the way down at the bottom.
V.setMapPortrait(F.narrow());
F.onForm(() => { V.setMapPortrait(F.narrow()); if (!F.isPhone()) { closeSheet(); phPrompt(false); } markDirty(); }); // phone ↔ desk: draw again
// A key pressed while it recharges answers on the key itself: a tag, "ready in 2", counted if you keep pressing, gone
// in 1.5 s. No log line, no notice.
let keyTagAt = { id: null, n: 0, timer: 0 };
function keyTag(id, wait) {
  const k = document.querySelector(`#tray .ability[data-ability="${id}"]`);
  if (!k) return;
  keyTagAt.n = keyTagAt.id === id && !$('key-tag').hidden ? keyTagAt.n + 1 : 1; keyTagAt.id = id;
  const t = $('key-tag'), r = k.getBoundingClientRect(), z = Z();
  t.innerHTML = `ready in ${wait}${keyTagAt.n > 1 ? `<small>×${keyTagAt.n}</small>` : ''}`;
  t.hidden = false;
  t.style.left = (r.left + r.width / 2) / z + 'px'; t.style.top = r.top / z + 'px';
  kfx.nope(id); // a press that can't act says so
  clearTimeout(keyTagAt.timer); keyTagAt.timer = setTimeout(() => { t.hidden = true; }, 1500);
}
function prepare(abilityId) {
  const a = ABILITIES[abilityId];
  const s = shown();
  const input = $('command-input');
  if (!a) return;
  if (module === 'combat' && ended) return; // the fight is over: its keys arm nothing on the spoils screen
  const wait = active(campaign) && s === campaign ? readyIn(s, abilityId) : 0;
  if (wait) return keyTag(abilityId, wait);
  let text = abilityId === 'spike' ? spikeWord(s) : abilityId; // key 1 types its class's word (Bash, …), as it reads
  if (a.target === 'command') text += ' ';
  if (a.target === 'schedule') text += ' 2 ';
  if (a.target === 'part') text += selected && alive(part(s, selected)) ? ` ${partKey(s, part(s, selected))}` : ' ';
  if (a.target === 'attack') text += selected && part(s, selected)?.attack && alive(part(s, selected)) ? ` ${partKey(s, part(s, selected))}` : '';
  // A part picked first (a click, or [ ]): the skill fires at it.
  if (active(campaign) && s === campaign && ['part', 'attack'].includes(a.target) && /\S \S/.test(text.trim())) { input.value = ''; run(text); focusPrompt(); markDirty(); return; }
  input.value = text;
  historyIndex = -1; // ↑ ↓ aim it now (aimStep), not through your history
  focusPrompt();
  updateSuggestions();
}
// A skill a key armed in a fight: the prompt holds its word and at most its part. Its id, else null (a typed command
// with more in it, a command or schedule skill, a skill off your bar).
function armedSkill(text) {
  const s = shown();
  if (s !== campaign || !active(s)) return null;
  const [w, k, more] = text.trim().split(/\s+/);
  const id = wordAbility(s, w), a = ABILITIES[id];
  if (!a || more !== undefined || ['command', 'schedule'].includes(a.target) || !Object.values(keyMap(s)).includes(id)) return null;
  if (k !== undefined && !(['part', 'attack'].includes(a.target) && suggestions(s, `${w} `).includes(`${w} ${k}`))) return null;
  return id;
}
// ↑ ↓ (and Tab, Shift+Tab) move an armed skill's aim through the parts it can hit, in the board's order, from where it
// aims now (the part named, else the one it hits with none: the last part you hit, else the soonest attacker). The
// board lights the aimed row; the suggestions mark it.
function aimStep(input, dir) {
  const s = shown(), id = armedSkill(input.value);
  if (!id || !['part', 'attack'].includes(ABILITIES[id].target)) return false;
  const w = input.value.trim().split(/\s+/)[0], list = suggestions(s, `${w} `);
  if (!list.length) return false;
  const at = parse(s, input.value.trim())?.target, now = at ? list.indexOf(`${w} ${partKey(s, part(s, at))}`) : -1;
  const i = now < 0 ? (dir > 0 ? 0 : list.length - 1) : (now + dir + list.length) % list.length;
  input.value = list[i];
  suggestionList = list; suggestionIndex = i;
  $('suggestions').hidden = false;
  $('suggestions').innerHTML = list.map((x, j) => `<button type="button" role="option" data-suggestion="${V.esc(x)}" aria-selected="${j === i}">${V.esc(x)}</button>`).join('');
  previewAim(s, input.value);
  return true;
}
// A key pressed while a skill is armed: its own key fires it (as a second tap on the tray does); another swaps to that
// skill, kept on the aimed part when it can hit it.
function armedKey(input, id) {
  const s = shown(), was = armedSkill(input.value);
  if (!was) return false;
  if (id === was) { $('command-form').requestSubmit(); return true; }
  const wait = readyIn(s, id);
  if (wait) { keyTag(id, wait); return true; }
  const at = ['part', 'attack'].includes(ABILITIES[id]?.target) ? parse(s, input.value.trim())?.target : null;
  const w = id === 'spike' ? spikeWord(s) : id, aim = at && `${w} ${partKey(s, part(s, at))}`;
  input.value = '';
  if (aim && suggestions(s, `${w} `).includes(aim)) { input.value = aim; updateSuggestions(); } else prepare(id);
  return true;
}

// ---------- suggestions ----------
// Off a fight, a run's folders and a hub's menu, the line completes with the *Ghost and column* (prompt.mjs).
const ghostOn = (s, exploring) => s === campaign && !active(campaign) && !exploring && !hubShown() && !realSave;
function updateSuggestions() {
  const input = $('command-input');
  const s = shown();
  const text = input.value;
  previewAim(s, text);
  if (armedNow() !== armedShown) markDirty(); // a skill armed or dropped: its key brews or stops
  const exploring = s === campaign && campaign.run && !active(campaign);
  if (ghostOn(s, exploring)) { // the *Ghost and column*
    if (!ghostCyc) { ghost = PROMPT.complete(campaign, text); ghostSel = 0; }
    suggestionList = []; suggestionIndex = -1;
    LINE.drawGhost(input, ghostCyc || ghost, ghostSel);
    return;
  }
  ghost = { list: [] }; ghostCyc = null; LINE.clearGhost();
  suggestionList = text.trim() ? (exploring ? runSuggestions(s, text) : suggestions(s, text)).filter((x) => x !== text.trim()).slice(0, 8) : [];
  suggestionIndex = -1;
  const box = $('suggestions');
  box.hidden = !suggestionList.length;
  box.innerHTML = suggestionList.map((x, i) => `<button type="button" role="option" data-suggestion="${V.esc(x)}" aria-selected="${i === suggestionIndex}">${V.esc(x)}</button>`).join('');
}

// As you type a command that names a part, your avatar moves to that part before you press Enter
// (view.mjs boardMarkup). Parsed the way Enter would; one that wouldn't go through (on cooldown,
// not lit, …) shows as a warning instead, the reason on hover.
let aimPreview = null;
let hubSel = 'halcyon'; // the faction hub you're connected to
// A hub session: a terminal like any server's (its transcript lives here), and the window a
// menu choice opened beside it.
let hubOpen = false, hubWin = null, hubLines = [];
const menuLine = { cls: 'hub-menu', menu: true };
// The Listening Post (scanner-view.mjs) runs as a hub session too: hubSel 'post'.
const hubOpts = (f) => (f === POST.id ? postOptions(campaign) : V.hubOptions(campaign, f));
function openHub(f) {
  hubSel = f; hubWin = null; hubOpen = true;
  if (f === 'halcyon') onEvent(campaign, 'turf'); // Halcyon Loss Prevention speaks the first time you're at its hub
  hubLines = [...(f === POST.id ? postBanner(campaign) : V.hubBanner(campaign, f)).slice(0, -1), menuLine];
  if (campaign.hubs?.[f] && !campaign.hubs[f].met && FACTIONS[f] && canMove()) document.body.classList.add('hub-hold'); // before go() draws: Halcyon's transmission (turf) waits for the Label
  go('hub');
  // A hub's first visit (*Hub: Label*): its name settles low on the page in its colour.
  const H = campaign.hubs?.[f];
  if (H && !H.met && FACTIONS[f]) {
    H.met = true; save();
    // The label plays before the menu opens: the hub's session waits under it (body.hub-hold) until it ends.
    // A timer opens it whatever happens to the label. go() drew the page already: the label waits for the next draw.
    const open = () => { document.body.classList.remove('hub-hold'); markDirty(); }; // (the hub's transmission waited for it: sceneHeld)
    if (canMove()) { document.body.classList.add('hub-hold'); hideTip(false); setTimeout(open, TS.HUB_LABEL.done + 600); afterDraw.push(() => { if (TS.playHubLabel($('page-view'), FACTIONS[f].name, `HUB · FLOOR ${V.floorOfSel(campaign, `hub-${f}`) || 1} · LV ${FACTIONS[f].hub.level}`, FACTIONS[f].color, open)) feel.say('hub-label'); else open(); }); markDirty(); }
  }
}
// Closing a hub's Shop: what a new rep tier opened there is seen (factions.mjs tierNew).
function shopSeen() { if (campaign.tierNew?.[hubSel] != null) { delete campaign.tierNew[hubSel]; save(); } }
function closeHub() { document.body.classList.remove('hub-hold'); if (hubWin === 'shop') shopSeen(); hubOpen = false; hubWin = null; V.setOrder(null); if (module === 'hub') go('map'); else markDirty(); }
function hubEcho(text) { hubLines.push({ cls: 'you', html: V.esc(text) }); }
// A menu pick opens its window; it isn't echoed into the session (the menu already says what it is).
function pickHub(key) {
  if (hubWin === 'shop' && key !== 'shop') shopSeen();
  hubWin = key || null; V.setOrder(null); feel.key('click'); markDirty();
}
// The market's order ticket: which ware, Sell or Buy, how many (the slider). Dragging updates the
// ticket's numbers in place, and the page doesn't redraw under your pointer until you let go.
let mkOrder = null, mkDrag = false;
// A sale's Sell press: where the lot leaves from and what it looks like (the 'transfer-out' event flies it).
let mkSent = null;
document.addEventListener('click', (e) => { const b = e.target.closest?.('.mk-go'); if (!b || mkOrder?.side !== 'sell') return; const r = b.getBoundingClientRect(); mkSent = { at: Date.now(), from: [r.left + r.width / 2, r.top + r.height / 2], html: `<span class="rw">${glyph(V.GLYPH_OF_GOOD[mkOrder.w] || 'crate')}<b>×${mkOrder.n}</b></span>` }; }, true);
function setMkOrder(o) { mkOrder = o; V.setOrder(o); markDirty(); }
function ticketLive() {
  if (!mkOrder) return;
  const k = V.ticketNumbers(campaign, mkOrder.f, mkOrder.w, mkOrder.side, mkOrder.n);
  if (!k.max) return;
  const set = (key, v) => { const el = document.querySelector(`[data-mk-out="${key}"]`); if (el) el.textContent = v; };
  set('n', k.n); set('n2', k.n); set('total', k.total); set('each', k.each); set('vs', k.vs); set('after', k.after);
  document.querySelector('[data-mk-out="vs"]')?.classList.toggle('up', k.vsUp);
  const go = document.querySelector('.mk-go'); if (go) go.dataset.command = k.cmd;
}
document.addEventListener('input', (e) => { if (e.target.matches?.('[data-mk-n]') && mkOrder) { mkOrder.n = Number(e.target.value) || 1; ticketLive(); } });
document.addEventListener('pointerdown', (e) => { if (e.target.matches?.('[data-mk-n]')) mkDrag = true; });
addEventListener('pointerup', () => { if (mkDrag) { mkDrag = false; markDirty(); } });
document.addEventListener('change', (e) => { if (e.target.matches?.('[data-mk-n]')) { mkDrag = false; markDirty(); } });
// The map's Show picker (All · Mine · Targets · Threats).
// The map's Show picker: its own listener, ahead of the map's, so opening and closing always work.
// The summary toggles it; Show all clears; a click anywhere else (or Esc) closes it.
document.addEventListener('click', (e) => {
  const pick = e.target.closest?.('details.map-pick');
  if (e.target.closest?.('[data-mapfilter-toggle]')) { e.preventDefault(); mapPickOpen = !pick?.open; if (pick) pick.open = mapPickOpen; markDirty(); return; }
  if (e.target.closest?.('[data-mapfilter-clear]')) { mapFilter = []; mapPickOpen = false; markDirty(); return; }
  if (!pick && (mapPickOpen || document.querySelector('details.map-pick[open]'))) { mapPickOpen = false; document.querySelectorAll('details.map-pick[open]').forEach((d) => (d.open = false)); markDirty(); }
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('details.map-pick[open]')) { mapPickOpen = false; document.querySelectorAll('details.map-pick[open]').forEach((d) => (d.open = false)); markDirty(); } });
document.addEventListener('change', (e) => {
  const k = e.target.dataset?.mapfilterCheck;
  if (k) { mapFilter = e.target.checked ? [...new Set([...mapFilter, k])] : mapFilter.filter((x) => x !== k); mapPickOpen = true; markDirty(); }
});
const hubShown = () => hubOpen && module === 'hub';
function previewAim(s, text) {
  const key = () => aimPreview && aimPreview.target + aimPreview.ok + aimPreview.ability;
  const was = key();
  aimPreview = null;
  if (module === 'combat' && active(s) && text.trim()) {
    const intent = parse(s, text.trim().replace(/\s(last|late)$/, '')); // "… last" only changes when it goes
    if (intent?.target) { const why = validate(s, intent); aimPreview = { target: intent.target, ability: intent.ability, ok: !why, why: why || '', text: text.trim() }; }
  }
  art.aim(aimPreview?.target || null); // the part you aim at flinches (the Flinch)
  if (key() !== was) markDirty(); // a different ability changes what the board expects it to do
}

// ---------- map zoom ----------
// The wheel zooms around the cursor (up to 5×), a drag pans, a double-click (or ⤢) zooms out.
// Kept here, not on the save: it's a view. Re-applied after every map render.
const mapZoom = { k: 1, cx: 0, cy: 0 };
const mapSvg = () => $('page-view')?.querySelector('.map-svg');
const baseVb = (svg) => svg.dataset.vb.split(' ').map(Number);
// Put the card beside the selected node: to its right, or its left when there's no room.
let popAt = null; // the last spot: a redraw puts the card straight back there, so it never moves
// Anchored to the node's hit circle (its rings and labels change size), and measured again only
// when the selection, the zoom or the canvas changes.
function placeMapPop() {
  if (F.isPhone()) return; // a phone: the card is in the sheet (phPops)
  const pop = $('map-pop'), canvas = pop?.closest('.map-canvas'), node = canvas?.querySelector('.mnode.selected .mhit');
  if (!pop) return;
  if (!node) { pop.style.visibility = 'hidden'; return; }
  const c = zr(canvas.getBoundingClientRect());
  const key = [mapSel, mapZoom.k, mapZoom.cx, mapZoom.cy, Math.round(c.width), Math.round(c.height)].join('|');
  if (popAt?.key === key) { pop.style.left = popAt.left; pop.style.top = popAt.top; pop.style.visibility = 'visible'; return; }
  const n = zr(node.getBoundingClientRect()), w = pop.offsetWidth, h = pop.offsetHeight, gap = 14;
  if (!n.width) return;
  const cx = n.left + n.width / 2 - c.left, cy = n.top + n.height / 2 - c.top, r = n.width / 2;
  let left = cx + r + gap;
  if (left + w > c.width - 8) left = cx - r - gap - w;
  left = Math.max(8, Math.min(c.width - w - 8, left));
  const top = Math.max(8, Math.min(c.height - h - 8, cy - 40));
  pop.style.left = Math.round(left) + 'px'; pop.style.top = Math.round(top) + 'px'; pop.style.visibility = 'visible';
  popAt = { key, left: pop.style.left, top: pop.style.top };
}
// The runner card (runners-view.mjs) beside the picked runner's diamond: to its right, or its left when there's no room;
// beside their Rail row when the map doesn't draw them (another floor, or somewhere you haven't revealed); with no row
// either (a runner you don't know who walked out of sight), where it last was.
let runnerPopAt = null; // { h, left, top }: the card's last spot
function placeRunnerPop() {
  if (F.isPhone()) return;
  const pop = $('runner-pop'), canvas = pop?.closest('.map-canvas');
  if (!pop || !canvas) return;
  const c = zr(canvas.getBoundingClientRect()), d = canvas.querySelector('.mrunner .mr-dia'), w = pop.offsetWidth, h = pop.offsetHeight, gap = 16;
  const row = canvas.querySelector('.rr-row.on'), who = pop.dataset.runnerCard; // not drawn: beside their row on the Rail
  let left = 8, top = 8;
  if (!d && row) { const n = zr(row.getBoundingClientRect()); left = n.right - c.left + 8; top = n.top - c.top - 8; }
  else if (!d && runnerPopAt?.h === who) ({ left, top } = runnerPopAt);
  if (d) {
    const n = zr(d.getBoundingClientRect()), cx = n.left + n.width / 2 - c.left, cy = n.top + n.height / 2 - c.top;
    left = cx + gap; if (left + w > c.width - 8) left = cx - gap - w;
    top = cy - 40;
  }
  left = Math.round(Math.max(8, Math.min(c.width - w - 8, left))); top = Math.round(Math.max(8, Math.min(c.height - h - 8, top)));
  runnerPopAt = { h: who, left, top };
  pop.style.left = left + 'px'; pop.style.top = top + 'px'; pop.style.visibility = 'visible';
}
// The list of who's at a place (runners-view.mjs runnersList) beside its counted diamond: to its right, or its left when
// there's no room. It shuts when fewer than two are left there.
function placeRunnersList() {
  const pop = $('crowd-pop'), canvas = pop?.closest('.map-canvas'), d = canvas?.querySelector('.mrun.crowd.on');
  if (!pop) { if (module === 'map') mapRunnersAt = null; return; }
  if (F.isPhone() || !d) return;
  const c = zr(canvas.getBoundingClientRect()), n = zr(d.getBoundingClientRect()), w = pop.offsetWidth, h = pop.offsetHeight, gap = 12;
  let left = n.right - c.left + gap; if (left + w > c.width - 8) left = n.left - c.left - gap - w;
  const top = n.top + n.height / 2 - c.top - 22;
  pop.style.left = Math.round(Math.max(8, Math.min(c.width - w - 8, left))) + 'px'; pop.style.top = Math.round(Math.max(8, Math.min(c.height - h - 8, top))) + 'px'; pop.style.visibility = 'visible';
}
function applyMapZoom() {
  const svg = mapSvg();
  if (!svg) return;
  const [x, y, w, h] = baseVb(svg);
  const fix = () => { const a = svg.getScreenCTM()?.a; if (a) { svg.style.setProperty('--z', a); if (V.setMapScale(a)) markDirty(); } placeMapPop(); placeRunnerPop(); placeRunnersList(); placeTip(); }; // a new scale: labels re-sort who fits // text keeps its size on screen, at any width or zoom
  if (mapZoom.k <= 1) { mapZoom.k = 1; svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`); svg.classList.remove('zoomed'); return fix(); }
  const zw = w / mapZoom.k, zh = h / mapZoom.k;
  mapZoom.cx = Math.max(x + zw / 2, Math.min(x + w - zw / 2, mapZoom.cx));
  mapZoom.cy = Math.max(y + zh / 2, Math.min(y + h - zh / 2, mapZoom.cy));
  svg.setAttribute('viewBox', `${mapZoom.cx - zw / 2} ${mapZoom.cy - zh / 2} ${zw} ${zh}`);
  svg.classList.add('zoomed');
  fix();
}
const svgPoint = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
document.addEventListener('wheel', (e) => {
  const svg = e.target.closest?.('.map-svg');
  if (!svg) return;
  e.preventDefault();
  const [x, y, w, h] = baseVb(svg);
  if (mapZoom.k <= 1) { mapZoom.cx = x + w / 2; mapZoom.cy = y + h / 2; }
  const p = svgPoint(svg, e), k0 = mapZoom.k, k = Math.max(1, Math.min(5, k0 * (e.deltaY < 0 ? 1.25 : 1 / 1.25)));
  mapZoom.cx = p.x + (mapZoom.cx - p.x) * (k0 / k);
  mapZoom.cy = p.y + (mapZoom.cy - p.y) * (k0 / k);
  mapZoom.k = k;
  applyMapZoom();
}, { passive: false });
let mapDrag = null;
document.addEventListener('pointerdown', (e) => {
  const svg = e.target.closest?.('.map-svg');
  if (svg && mapZoom.k > 1 && e.button === 0) mapDrag = { x: e.clientX, y: e.clientY, cx: mapZoom.cx, cy: mapZoom.cy, moved: false, scale: svg.getScreenCTM().a };
});
document.addEventListener('pointermove', (e) => {
  if (!mapDrag) return;
  const dx = e.clientX - mapDrag.x, dy = e.clientY - mapDrag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) mapDrag.moved = true;
  if (!mapDrag.moved) return;
  mapZoom.cx = mapDrag.cx - dx / mapDrag.scale;
  mapZoom.cy = mapDrag.cy - dy / mapDrag.scale;
  applyMapZoom();
});
document.addEventListener('pointerup', () => { if (mapDrag?.moved) { const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 0); } mapDrag = null; });
document.addEventListener('dblclick', (e) => { if (!F.isPhone() && e.target.closest?.('.map-svg')) { mapZoom.k = 1; applyMapZoom(); } });
document.addEventListener('click', (e) => { if (e.target.closest?.('[data-map-zoom]')) { mapZoom.k = 1; applyMapZoom(); } });

// ---------- rendering ----------
const cache = new Map();
// The rooms page (floorplan-view.mjs roomsView): when the map is as drawn, a click that opens, closes or changes a
// pop-up swaps the card alone, so the map keeps its nodes (and its traffic) and the browser lays out one card.
let roomsDrawn = null; // { shell, root }: the map's markup and the node it was drawn into
const popTpl = document.createElement('template');
function putRooms() {
  let v = null;
  const html = pageOrError(() => { v = roomsView(campaign); return v.shell.replace(POP_MARK, POP_MARK + v.pop); }); // the mark stays: the card goes after it
  const el = $('page-view');
  if (cache.get('page-view') === html) return holdPopTip(v?.id);
  const mark = v && roomsDrawn?.shell === v.shell && roomsDrawn.root === el.firstElementChild && cache.has('page-view') ? markOf(el) : null;
  if (!mark) { put('page-view', html); roomsDrawn = v ? { shell: v.shell, root: el.firstElementChild } : null; return holdPopTip(v?.id); }
  cache.set('page-view', html);
  const old = $('fp-pop'), open = old && old.dataset.pop === v.id ? [...old.querySelectorAll('details')].map((d) => d.open) : [];
  popTpl.innerHTML = v.pop;
  const card = popTpl.content.firstElementChild;
  if (old) old.remove();
  if (card) { mark.after(card); card.querySelectorAll('details').forEach((d, i) => { if (open[i]) d.open = true; }); }
  holdPopTip(v.id);
}
const markOf = (el) => { const w = document.createTreeWalker(el.querySelector('.fp-map') || el, NodeFilter.SHOW_COMMENT); for (let n = w.nextNode(); n; n = w.nextNode()) if (`<!--${n.data}-->` === POP_MARK) return n; return null; };
// The popped room is marked (.sel), and its tooltip held off while its card is up (it would cover the card) and given back after.
function holdPopTip(id) {
  for (const g of $('page-view').querySelectorAll('.fp-room.sel')) if (g.dataset.room !== id) { g.classList.remove('sel'); if (g.dataset.ttHeld != null) { g.setAttribute('title', g.dataset.ttHeld); delete g.dataset.ttHeld; } }
  if (!id) return;
  for (const g of $('page-view').querySelectorAll(`.fp-room[data-room="${CSS.escape(id)}"]`)) {
    g.classList.add('sel');
    if (g.dataset.ttHeld != null) continue;
    g.dataset.ttHeld = g.getAttribute('title') ?? g.dataset.tt ?? ''; g.removeAttribute('title'); delete g.dataset.tt;
    if (tt.at && g.contains(tt.at)) ttHide();
  }
}
function put(id, html) {
  if (cache.get(id) === html) return;
  cache.set(id, html);
  const el = $(id);
  const open = [...el.querySelectorAll('details')].map((d) => d.open); // re-renders keep what you opened
  const kept = new Map([...el.querySelectorAll('[data-keep]')].map((k) => [k.dataset.keep, k.scrollTop])); // and where you scrolled
  const chips = chipPool([el]);
  el.innerHTML = html;
  keepChips(chips, el);
  if (ofShown) holdConnects(el); // the overflow holds Connect (overflowMeter)
  el.querySelectorAll('details').forEach((d, i) => { if (open[i]) d.open = true; });
  for (const k of el.querySelectorAll('[data-keep]')) if (kept.get(k.dataset.keep)) k.scrollTop = kept.get(k.dataset.keep);
}
// The fight's panels rebuild only the rows whose markup changed (docs/performance-plan.md batch 2): a kept row keeps its
// node, so what effects added to it stays, and the steps after a render re-apply theirs as before. Anything else put
// into the panel since (or a forced render) rebuilds it whole.
const rowsOf = new Map(); // panel id → its top-level nodes as drawn, each with its markup
const rowTpl = document.createElement('template');
function putRows(id, html) {
  if (cache.get(id) === html) return;
  const el = $(id), was = cache.has(id) ? rowsOf.get(id) : null; // (a cleared cache: whole)
  cache.set(id, html);
  rowTpl.innerHTML = html;
  const fresh = [...rowTpl.content.childNodes].map((node) => ({ node, html: node.nodeType === 1 ? node.outerHTML : '#' + node.nodeValue }));
  if (!was || was.length !== el.childNodes.length || was.some((r, i) => el.childNodes[i] !== r.node)) { const chips = chipPool([el]); el.replaceChildren(rowTpl.content); keepChips(chips, el); rowsOf.set(id, fresh); return; }
  const pool = new Map();
  for (const r of was) (pool.get(r.html) || pool.set(r.html, []).get(r.html)).push(r);
  const next = fresh.map((r) => pool.get(r.html)?.shift() || r), keep = new Set(next.map((r) => r.node));
  const gone = was.filter((r) => !keep.has(r.node)).map((r) => r.node), chips = chipPool(gone);
  for (const n of gone) n.remove();
  for (const r of next) if (!was.includes(r)) keepChips(chips, r.node);
  next.forEach((r, i) => { if (el.childNodes[i] !== r.node) el.insertBefore(r.node, el.childNodes[i] || null); });
  rowTpl.content.replaceChildren();
  rowsOf.set(id, next);
}

// Status icons keep their nodes across a redraw: the HUD rebuilds whole on any change (put) and a board row on any of
// its numbers (putRows), which reparsed every square's glyph and restarted what played on it. A chip drawn the same is
// moved over as it was; one whose number or tooltip changed is patched in place, its glyph kept.
const CHIP_SEL = '.st.sq, .pmark';
const chipDrawn = new WeakMap(); // a chip → { key, html } as last drawn
const chipKey = (c) => `${c.dataset.name || c.className.match(/\bm-\S+/)?.[0] || ''}|${(c.getAttribute('title') ?? c.dataset.tt ?? '').split(':')[0]}`;
function chipPool(roots) {
  const pool = new Map();
  for (const root of roots) {
    if (root.nodeType !== 1) continue;
    for (const node of root.querySelectorAll(CHIP_SEL)) { const d = chipDrawn.get(node); if (d) (pool.get(d.key) || pool.set(d.key, []).get(d.key)).push({ node, html: d.html }); }
  }
  return pool;
}
function keepChips(pool, root) {
  if (root.nodeType !== 1) return;
  for (const c of root.querySelectorAll(CHIP_SEL)) {
    const key = chipKey(c), html = c.outerHTML, old = pool.get(key)?.shift();
    if (!old) { chipDrawn.set(c, { key, html }); continue; }
    if (old.html !== html) morphChip(old.node, c);
    c.replaceWith(old.node);
    chipDrawn.set(old.node, { key, html });
  }
}
function morphChip(o, n) {
  const hovered = o.dataset.tt != null && !o.hasAttribute('title'); // the pointer took its title (ttShow): keep it there
  for (const a of [...o.attributes]) if (!n.hasAttribute(a.name) && !(hovered && a.name === 'data-tt')) o.removeAttribute(a.name);
  for (const a of n.attributes) {
    if (hovered && a.name === 'title') { o.dataset.tt = a.value; continue; }
    if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
  }
  const was = o.childNodes, now = [...n.childNodes];
  if (was.length !== now.length) { o.replaceChildren(...now); return; }
  now.forEach((x, i) => { const y = was[i]; if (x.nodeType !== y.nodeType || (x.nodeType === 1 ? x.outerHTML !== y.outerHTML : x.nodeValue !== y.nodeValue)) y.replaceWith(x); });
}

function renderMeters() {
  const srv = campaign.server;
  const h = hackerOf(campaign), cls = classOf(campaign);
  $('level-label').textContent = V.className(cls);
  $('level-value').textContent = 'Lv ' + h.level;
  const top = h.level >= LOADOUT.maxLevel, capped = top && DEMO ? ` XP stops at ${DEMO.level} in the demo.` : ''; // the demo's cap (demo.mjs): the bar stays full
  $('level-fill').style.width = (top ? 100 : (h.xp / V.xpNeeded(h.level)) * 100) + '%';
  $('meter-level').title = `Level: ${V.className(cls)} level ${h.level} of ${LOADOUT.maxLevel}${!top ? ` · ${h.xp}/${V.xpNeeded(h.level)} XP to level ${h.level + 1}` : ' (max)'}. Each class levels on its own; each level to ${CONFIG.ownFrom} adds ${Math.round(CONFIG.powerPerLevel * 100)}% power.${capped}`;
  // Top centre: who you are (handle · class · level), the class's XP as a thin bar under it.
  $('who-handle').textContent = campaign.profile?.handle || 'rookie';
  $('who-class').textContent = V.className(cls);
  $('who-lv').textContent = h.level;
  $('who-fill').style.width = (top ? 100 : (h.xp / V.xpNeeded(h.level)) * 100) + '%';
  // Rested (data.mjs RESTED): a band past the fill, as far as kills pay double; it stops at the level's end.
  const xpNeed = V.xpNeeded(h.level), rested = top ? 0 : Math.floor(campaign.rested || 0), rb = $('who-rest');
  rb.hidden = !rested;
  if (rested) { rb.style.left = (h.xp / xpNeed) * 100 + '%'; rb.style.width = (Math.min(rested, xpNeed - h.xp) / xpNeed) * 100 + '%'; }
  { const w = $('whoami'); if (top) w.title = capped.trim() || 'max'; else w.removeAttribute('title'); w.toggleAttribute('data-mix', !top); } // below the cap: the Chip card on hover (levelCard)
  // Integrity: your one health bar (combat.mjs serverMax), the server tower. On a run, the run's own; at home it rests
  // back, with a clock to full (to connecting, while too low for it), and the + pays for the rest now.
  const run = campaign.run, hp = run ? run.integrity : signalNow(campaign), max = run ? run.max : maxSignal(campaign);
  const pct = max ? (hp / max) * 100 : 0, toConnect = CONFIG.zone.minSignal;
  $('integrity-fill').style.height = pct + '%'; // the server tower drains from the top
  $('integrity-value').textContent = hpHold ? hpHold.v : hp; // a load's Integrity counting up (gearFx)
  $('meter-integrity').classList.toggle('critical', pct <= 25);
  $('meter-integrity').classList.toggle('weak', !run && pct < toConnect * 100);
  const inv = campaign.invasion;
  const onIt = inv && active(campaign) && campaign.encounter.invader === inv.id; // no chip while you fight it
  const note = onIt ? '' : inv?.state === 'breach' ? 'BREACH' : inv?.state === 'siege' ? 'SIEGE' : '';
  $('integrity-note').hidden = !note;
  $('meter-integrity').classList.toggle('noted', !!note);
  $('integrity-note').textContent = note;
  $('integrity-note').className = 'meter-note ' + (inv?.state || '');
  // Click the meter when it isn't full to pay for the rest (topUp in combat.mjs); the hover says what it costs. Short of
  // credits it fills what you can pay for; with none there's nothing to click.
  const meterBuy = (el, cmd, cost, base) => {
    const credits = campaign.server.credits, can = !!cost && credits > 0 && !active(campaign);
    if (can) { el.dataset.command = cmd; el.setAttribute('role', 'button'); el.tabIndex = 0; } else { delete el.dataset.command; el.removeAttribute('role'); el.removeAttribute('tabindex'); }
    el.title = base + (!can ? '' : credits >= cost ? `\n▸ Click to fill it now: ${cost} credits.` : `\n▸ Click to fill what your ${credits} credits buy (${cost} fills it).`);
  };
  {
    const resting = !run && !active(campaign) && hp < max, f = max ? hp / max : 0;
    const goal = f < toConnect ? Math.ceil(max * toConnect) : max, secs = Math.max(0, Math.ceil(((goal - hp) / (CONFIG.signalRest * max)) * 60));
    const eta = $('integrity-eta');
    eta.hidden = !resting;
    if (resting) eta.textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    $('meter-integrity').classList.toggle('resting', resting);
    meterBuy($('meter-integrity'), 'restore', run ? 0 : topUpCost(campaign),
      `Integrity ${hp}/${max}\nYour health. It regenerates slowly at home${resting ? ` (${f < toConnect ? `${Math.ceil(max * toConnect)} to connect` : 'full'} in ${eta.textContent})` : ''}.`);
  }
  paid.sync(srv.credits); // the *Count up* (paid.mjs): up counts with +N rising; a pay still flying in is held off it
  $('meter-stores').setAttribute('aria-expanded', String(storesOpen));
  $('stores-panel').hidden = !storesOpen;
  if (storesOpen) put('stores-panel', V.storesMarkup(campaign));
  tableMeter();
  overflowMeter();
  const s = shown();
  // Fight and Run tabs appear only while there is a fight or a run.
  $('tab-combat').hidden = !active(campaign);
  $('tab-net').hidden = !campaign.run || !!campaign.run.rooms;
  document.body.classList.toggle('rooms-page', !!campaign.rooms && module === 'rooms'); // its notices pop up mid-screen
  $('tab-rooms').hidden = !campaign.rooms;
  { const rig = document.querySelector('.modules [data-module="rig"]'), on = isOpen(campaign, 'rig'); if (rig && rig.hidden === on) rig.hidden = !on; } // a new character: from the first achievement (progression.mjs)
  $('tab-rooms').textContent = campaign.roomsPlay ? 'Server' : 'Run'; // on the network a server's rooms are your run (the Server tab is your home server)
  $('tab-rooms').dataset.tt = campaign.roomsPlay ? "Server: The rooms of the server you're connected to." : 'Run: The rooms of your run.';
  document.body.classList.toggle('rooms-mode', !!campaign.roomsPlay); // the rooms playtest: the old game's tabs and meters step aside
  document.body.classList.toggle('ctx-tabs', active(campaign) || !!campaign.run);
  $('combat-dot').hidden = !active(campaign) || module === 'combat';
  const unreadMail = (campaign.mail?.list || []).filter((m) => !m.read).length;
  $('mail-count').hidden = !unreadMail;
  $('mail-count').textContent = unreadMail;
  const readyN = openContracts(campaign).filter((c) => ready(campaign, c)).length; // a contract to hand in: a check by Mail
  $('mail-ready').hidden = !readyN;
  $('mail-ready').title = `${readyN} contract${readyN === 1 ? '' : 's'} ready to deliver`;
  $('tab-store').hidden = true; // Halcyon's store lives in its hub (connect halcyon → Shop)
  $('tab-consortium').hidden = !consortiumOf(campaign) && !campaign.consortiumInvite;
  fitTopbar();
  const need = alertsOf(campaign).length + (campaign.consortiumInvite && !consortiumOf(campaign) ? 1 : 0);
  $('con-count').hidden = !need;
  $('con-count').textContent = need;
  for (const t of ['loadout']) {
    if (module === t && loadoutTab === 'protocols') V.sawTab(campaign, t); // new protocols: seen once you open the Protocols tab
    const n = V.newOn(campaign, t) + (t === 'loadout' ? V.newOn(campaign, 'daemons') + V.newOn(campaign, 'skills') : 0), el = $('new-' + t);
    el.hidden = !n; // the *Dot* (markFresh): a new skill or daemon clears when you point at it; protocols when you open them
    el.textContent = n;
    el.title = `${n} new`;
  }
  if (module === 'rig') sawRig(campaign, rigTab); // the tab you're on: seen
  if (!getsFlying) rigCount(); // the Rig's New count (achievements.mjs rigNew), held while an achievement's rewards fly in
  { const up = V.upgradeCount(campaign) > 0; if ($('up-loadout').hidden === up) $('up-loadout').hidden = !up; } // an upgrade in the stash (view.mjs isUpgrade)
  $('sound').setAttribute('aria-pressed', String(campaign.settings.sound));
  feel.ambience(!!campaign.settings.sound && !coldOn && !poweringOn()); // nothing plays on the power-on screen till its key
  const vols = V.heardVolumes(campaign); // a bus muted on its key plays at 0
  if (JSON.stringify(vols) !== lastVols) { lastVols = JSON.stringify(vols); feel.volumes(vols); }
  // A fight plays its family's theme (fightmusic.mjs), building as the virus breaks: heat is how much of it is gone.
  const fighting = active(campaign), vi = fighting ? virusIntegrity(campaign) : null;
  // A floor boss plays its own theme; under a quarter of your bar it thins (Thin); a run's track plays through its floor (Room).
  const me = fighting ? campaign.run || campaign.server : null;
  const band = radioPlace(campaign, fighting);
  feel.soundtrack({ on: !!campaign.settings.sound && !coldOn && !poweringOn() && performance.now() >= trailerUntil, music: campaign.settings.music !== false, radio: campaign.settings.radio !== false, duck: !!scanner?.isOpen(), mood: fighting ? 'fight' : campaign.run ? 'run' : 'home', family: fighting ? campaign.encounter.virus.family : null, boss: fighting ? campaign.encounter.virus.boss || null : null, floor: fighting ? stageFloor : null, heat: vi?.max ? Math.round((0.15 + 0.85 * (1 - vi.current / vi.max)) * 10) / 10 : 0, low: !!me?.max && me.integrity < THIN.under * me.max, room: campaign.run ? runFloor(campaign) : null, floorAt: campaign.floors?.at || 1, radioAt: band.at, near: band.near, hub: hubShown() ? hubSel : null, entrance: fighting && !!campaign.encounter.virus?.boss && !!actInfo(campaign.encounter.virus) && canMove() });
  // The place under the music (places.mjs): the hub whose session shows, the run's or fight's floor, the floor on the map.
  feel.places({ on: !!campaign.settings.sound && !coldOn && !poweringOn(), ...placeOf(campaign, { hub: hubShown() ? hubSel : null, map: module === 'map' && mapView === 'mine' ? V.mapFloorOf(campaign, mapSel, mapFloor) : null }) });
  $('speed-v').textContent = `${cycleLength(campaign) / 1000}s`;
  $('speed').title = `Speed: Seconds a cycle. A fight plays the same at any speed.\n▸ ${campaign.settings.speed || 'normal'}. Click for relaxed (12s), normal (8s) or fast (5s).`;
  casing();
  pagerUi();
  phoneUi();
  peopleUi();
  channelUi();
  profileUi();
  document.body.classList.toggle('no-motion', !campaign.settings.motion);
  document.body.classList.toggle('no-flash', campaign.settings.flashing === false); // Flashing off (pages.css)
  document.body.classList.toggle('grain-on', campaign.settings.grain === true); // either way by choice; unset, by the layout (style.css)
  document.body.classList.toggle('grain-off', campaign.settings.grain === false);
  document.body.classList.toggle('no-ambient', !gfx().ambient); // the Graphics settings (graphics.mjs): the maps, the backdrop and the CRT hold still
  document.body.classList.toggle('tether-steady', !gfx().tether);
  document.body.dataset.fx = fxLevel(); // Effects: style.css quiets what moves on the board (a tether's snap) at minimal
}

// Where the radio's band is (soundtrack.mjs RADIO_AT, The world): a fight (a boss's: nothing), home, a rival crew racing
// you (near: how close it is to the vault, 0-1), two rooms from the boss, its door, or the run.
function radioPlace(s, fighting) {
  if (fighting) return { at: s.encounter.virus?.boss ? 'boss' : 'fight' };
  if (!s.run) return { at: 'home' };
  const v = rivalOf(s);
  if (v) { const r = raceOf(s, v); return { at: 'rival', near: r ? Math.max(0, Math.min(1, 1 - r.it / 6)) : 0.5 }; }
  const R = s.rooms, g = R?.graph, d = g?.core && R.at && !R.cleared?.[g.core] ? FP.distances(g, R.at)[g.core] : null;
  return { at: d === 1 ? 'door' : d === 2 ? 'near' : 'run' };
}

// The crew: a narrow side column on every page while you have a crew (none when solo).
// (`sidebar off` hides it.)
const crewOn = () => campaign.settings.sidebar !== false && matesOf(campaign).length > 0;
const sidebarOn = () => crewOn();
let crewWin = { x: null, y: 96, collapsed: false };
try { crewWin = { ...crewWin, ...JSON.parse(localStorage.getItem('bb-crewwin') || '{}') }; } catch { /* storage unavailable */ }
const saveCrewWin = () => { try { localStorage.setItem('bb-crewwin', JSON.stringify(crewWin)); } catch { /* storage unavailable */ } };
// Pinned at the top left of the page area, just inside it.
function placeCrewWin() {
  const el = $('crewwin'), area = $('page-view');
  if (!el || el.hidden || !area) return;
  const r = zr(area.getBoundingClientRect());
  el.style.left = r.left + 12 + 'px';
  el.style.top = r.top + 12 + 'px';
}
function renderCrewWin(s, docked) {
  const on = false; // the crew lives in the side column now (kept for narrow screens later)
  $('crewwin').hidden = !on;
  if (!on) return;
  put('crewwin', V.crewWindowMarkup(s, { preview: aimPreview, collapsed: crewWin.collapsed }));
  placeCrewWin();
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-cw-toggle]')) { crewWin.collapsed = !crewWin.collapsed; saveCrewWin(); markDirty(); } });
addEventListener('resize', () => placeCrewWin());
// The map's selection card pops up beside the node you clicked.
let mapPop = false;
let mapList = false, mapSort = 'status', pendingLocate = null; // the map's List mode (MOO2's planets list), its sort column, and a Locate waiting for the map to draw
let mapFilter = []; // the map's Show picker: any of mine · targets · threats (none = all; the rest dims)
let mapRunner = null; // the runner picked on the Rail (runners-view.mjs): the map draws them, their card beside them
let mapRunnersAt = null; // the place whose counted diamond is open: the list of who's there, beside it
let runnerMode = 'runner', runnerPreset = 'rotation';
let railShut = false; // the Rail's Runners section folded (kept per viewer)
try { railShut = localStorage.getItem('bb-rail-runners') === 'shut'; } catch { /* storage unavailable */ } // their card: the runner card, or the crew card Hire turns it into
let mapFloor = null; // the floor the map shows (floors.mjs): the floor panel's pick; a selection on another floor shows that one
let mapPickOpen = false; // whether the picker's menu is open (it survives redraws)
let leadsOpen = false; // a run's Leads panel (the run header's toggle)
let memYes = null; // the found server you just said yes to (its connect goes through)
addEventListener('resize', () => { markDirty(); applyMapZoom(); });
// A page's markup, or, if drawing it throws, a card with the error to copy into a bug report.
function pageOrError(draw) {
  try { return draw(); } catch (err) {
    console.error(err);
    const text = `${module}: ${err?.message || err}\n${String(err?.stack || '').split('\n').slice(1, 6).join('\n')}`;
    const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    return `<section class="card page-error"><h2>This page hit an error</h2><p class="svc-line">The rest of the game still works. Send this text with your bug report.</p><pre>${esc(text)}</pre><div class="row"><button type="button" class="btn primary" data-module="map">Back to the map</button><button type="button" class="btn" data-backup="feedback">Feedback</button></div></section>`;
  }
}
// The fight log scrolls to its newest line once the frame has laid out (a ResizeObserver: observing fires once), not by
// forcing a layout from render (docs/performance-plan.md batch 10).
let logDue = false;
const logRO = new ResizeObserver(() => { if (!logDue) return; logDue = false; const l = $('log'); l.scrollTop = l.scrollHeight; });
function logEnd() { const l = $('log'); logDue = true; logRO.unobserve(l); logRO.observe(l); }
const fitBoard = { key: null }; // the fight whose board went dense (render)
// Every part on screen: if the rows overflow the board, tighten them (style.css .dense) for the rest of the fight.
// Checked once the frame has laid out (a ResizeObserver on the board and each row: a row added, or one growing), never
// by forcing a layout from render (docs/performance-plan.md batch 10). What measures the board itself calls it first.
const denseRows = new Set();
const denseRO = new ResizeObserver(() => fitDense());
function fitDense() {
  const bd = $('board');
  if (!bd.classList.contains('dense') && bd.scrollHeight > bd.clientHeight + 2) bd.classList.add('dense');
  if (bd.classList.contains('dense') && denseRows.size) { denseRO.disconnect(); denseRows.clear(); }
}
function watchDense(bd) {
  if (bd.classList.contains('dense')) return;
  if (!denseRows.has(bd)) { denseRO.observe(bd); denseRows.add(bd); }
  for (const r of denseRows) if (r !== bd && r.parentNode !== bd) { denseRO.unobserve(r); denseRows.delete(r); }
  for (const r of bd.children) if (!denseRows.has(r)) { denseRO.observe(r); denseRows.add(r); }
}
// A thread's reward (threads.mjs): pick one of three, over the page until you pick one or put it off (Later; it waits
// in Mail, where Pick your reward brings it back).
const thOffer = { later: null };
// A floor job's pick (arcs.mjs) comes up the same way, after any thread's.
const offerKey = () => (campaign.threads?.offer ? campaign.threads.offer.tid : campaign.arcs?.offers?.[0] ? `arc:${campaign.arcs.offers[0].floor}:${campaign.arcs.offers[0].step}` : null);
function renderOffer() {
  const el = $('th-offer'), o = offerKey() && { tid: offerKey() };
  const want = !!o && !SC.sceneNow(campaign) && !campaign.journalCard && thOffer.later !== o.tid && module !== 'combat' && !active(campaign) && !gainOpen() && !campaign.roomsPlay && !document.getElementById('th-panel'); // the last lines first: it comes up once you close them
  if (!el) return;
  el.hidden = !want;
  if (want) put('th-offer', campaign.threads?.offer ? thOfferMarkup(campaign) : arcOfferMarkup(campaign)); else if (cache.get('th-offer')) { cache.delete('th-offer'); el.innerHTML = ''; }
}
// developer thread preview [chain] [offer|progress|turnin|reward] (dev only): one thread at each stage of the quest
// window, over the page (quest-view.mjs previewMarkup). Its own buttons switch the stage and the thread; nothing in
// it acts on the game.
const thPrev = { open: false, chain: 'night-operator', stage: 'offer' };
function threadPreview(arg) {
  for (const w of arg.split(/\s+/).filter(Boolean)) {
    if (PREVIEW.chains.includes(w)) thPrev.chain = w;
    else if (PREVIEW.stages.some(([k]) => k === w)) thPrev.stage = w;
    else return notice(`developer thread preview: ${PREVIEW.chains.join(', ')}; ${PREVIEW.stages.map(([k]) => k).join(', ')}.`, true);
  }
  thPrev.open = true; thPrev.qn = null; markDirty();
}
// A transmission (scenes.mjs): over any page but a fight, once nothing else is up.
// After a jack out a transmission waits for the map to settle: the yank or hang-up, then its card, then a breath.
let sceneWait = 0;
function holdScenes(ms) { sceneWait = Math.max(sceneWait, Date.now() + ms); setTimeout(markDirty, ms + 20); }
const sceneHeld = () => Date.now() < sceneWait || lossHold || snapHold() || hangingUp() || rebootingNow() || connecting() || TS.reading() || document.body.classList.contains('hub-hold'); // (then the card: gainOpen; a hub's Label or a text-space moment first)
function renderScene() {
  const el = $('scene'), want = !!SC.sceneNow(campaign) && !introOn && module !== 'combat' && !active(campaign) && !gainOpen() && !(el.hidden && sceneHeld()) && !(SC.SCENES[SC.sceneNow(campaign).id]?.home && (campaign.rooms || campaign.run)); // a letter from home waits till you're off the server
  if (want && el.hidden && SC.sceneNow(campaign).id !== 'welcome') feel.add('news', null); // someone has something to say (the welcome keeps its pager)
  el.hidden = !want;
  if (want && tip) hideTip(false); // a transmission is never under a tip (and Esc goes to it)
  if (want) { const was = cache.get('scene'); put('scene', sceneMarkup(campaign)); if (cache.get('scene') !== was) { const log = el.querySelector('.sc-log'); if (log) log.scrollTop = log.scrollHeight; } } else if (cache.get('scene')) { cache.delete('scene'); el.innerHTML = ''; }
}
// A journal's first find (journals.mjs findJournal): its document card, once nothing else is up.
function renderJournal() {
  const el = $('jr-find'), want = !!campaign.journalCard && !SC.sceneNow(campaign) && !introOn && module !== 'combat' && !active(campaign) && !gainOpen();
  el.hidden = !want;
  if (want) put('jr-find', journalCardMarkup(campaign)); else if (cache.get('jr-find')) { cache.delete('jr-find'); el.innerHTML = ''; }
  // the Reel plays once per card it draws (jr-reel.mjs)
  const card = want && el.querySelector('.jr-reel');
  if (card !== jrReel?.card) { jrReel?.stop(); jrReel = card ? { card, ...playReelOn(card) } : null; }
}
let jrReel = null;
function playReelOn(card) { const medium = /\bm-(\w+)/.exec(card.className)?.[1], r = playReel(card, { still: !canMove(), typer: () => feel.typer(medium) }); return { advance: () => r.advance(), stop: () => r.stop() }; }
// A found routine's card (routine-finds.mjs, round 25's *Under yours*): once nothing else is up, after any journal's.
function renderFound() {
  const el = $('rf-find'), want = !!campaign.foundCard && !campaign.journalCard && !SC.sceneNow(campaign) && !introOn && module !== 'combat' && !active(campaign) && !gainOpen();
  el.hidden = !want;
  if (want) put('rf-find', foundCardMarkup(campaign)); else if (cache.get('rf-find')) { cache.delete('rf-find'); el.innerHTML = ''; }
}
function foundDone(open = false) {
  const id = campaign.foundCard, f = FOUND_BY[id];
  campaign.foundCard = null; feel.key('enter'); save(); markDirty();
  if (open && f) { run(`program ${f.body}`); loadoutTab = 'program'; go('loadout'); }
}
$('rf-find').addEventListener('click', (e) => {
  if (e.target.closest('[data-rf-done]')) { e.stopPropagation(); foundDone(); }
  else if (e.target.closest('[data-rf-open]')) { e.stopPropagation(); foundDone(true); }
});
document.addEventListener('keydown', (e) => {
  if ($('rf-find').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (e.key === 'Escape' || !tooSoon('rf-find', e)) foundDone(); }
}, true);
// The finish card (finish.mjs): after a big finish, once you're off the run and nothing else is up.
function renderFinish() {
  const el = $('fin-find'), want = !!campaign.finish && !campaign.run && !campaign.journalCard && !SC.sceneNow(campaign) && !introOn && module !== 'combat' && !active(campaign) && !gainOpen() && !campaign.roomsPlay && !(offerKey() && thOffer.later !== offerKey()); // a pick up first (renderOffer)
  el.hidden = !want;
  if (want) put('fin-find', V.finishMarkup(campaign)); else if (cache.get('fin-find')) { cache.delete('fin-find'); el.innerHTML = ''; }
}
function finishDone() { FN.finishDone(campaign); feel.key('enter'); save(); markDirty(); }
$('fin-find').addEventListener('click', (e) => {
  if (e.target.closest('[data-fin-done]')) { e.stopPropagation(); finishDone(); }
  else if (e.target.closest('[data-go]')) finishDone(); // its Next row: there, and the card goes
});
document.addEventListener('keydown', (e) => {
  if ($('fin-find').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (e.key === 'Escape' || !tooSoon('fin-find', e)) finishDone(); }
}, true);
function journalDone(ledger = false) {
  const id = campaign.journalCard;
  campaign.journalCard = null; feel.key('enter'); save(); markDirty();
  if (ledger && id) { logJr = { writer: null, read: id }; goTo('log:journal:journals'); }
}
$('jr-find').addEventListener('click', (e) => {
  if (e.target.closest('[data-jr-next]')) jrReel?.advance();
  else if (e.target.closest('[data-jr-done]')) { e.stopPropagation(); journalDone(); }
  else if (e.target.closest('[data-jr-ledger]')) { e.stopPropagation(); journalDone(true); }
});
document.addEventListener('keydown', (e) => {
  if ($('jr-find').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (e.key === 'Escape' || (!tooSoon('jr-find', e) && !jrReel?.advance())) journalDone(); }
}, true);
function sceneAnswer(n) {
  const r = SC.choose(campaign, n);
  if (!r) return;
  feel.key('enter'); save(); markDirty();
  if (r.go) goTo(r.go);
}
$('scene').addEventListener('click', (e) => {
  const p = e.target.closest('[data-scene-pick]');
  if (p) { e.stopPropagation(); return sceneAnswer(Number(p.dataset.scenePick)); }
  if (e.target.closest('[data-scene-skip]')) { e.stopPropagation(); SC.skip(campaign); demoFinish(); feel.key('click'); save(); markDirty(); }
});
document.addEventListener('keydown', (e) => {
  if ($('scene').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[1-9]$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (!tooSoon('scene', e)) sceneAnswer(Number(e.key)); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); SC.skip(campaign); demoFinish(); save(); markDirty(); }
}, true);
function renderPreview() {
  const el = $('th-preview');
  if (!el) return;
  el.hidden = !thPrev.open;
  if (thPrev.open) put('th-preview', previewMarkup(campaign, thPrev)); else if (cache.get('th-preview')) { cache.delete('th-preview'); el.innerHTML = ''; }
}
document.addEventListener('click', (e) => {
  const p = e.target.closest?.('#th-preview');
  if (!p) return;
  const st = e.target.closest('[data-thp-stage]');
  if (e.target.closest('[data-thp-close]')) thPrev.open = false;
  else if (st) thPrev.stage = st.dataset.thpStage;
  else if (e.target.closest('[data-thp-chain]')) thPrev.chain = PREVIEW.chains[(PREVIEW.chains.indexOf(thPrev.chain) + 1) % PREVIEW.chains.length];
  else { e.stopImmediatePropagation(); return; } // the preview's own window: nothing in it acts on the game
  thPrev.qn = null; feel.key('click'); markDirty(); e.stopImmediatePropagation();
}, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && thPrev.open) { thPrev.open = false; markDirty(); e.stopImmediatePropagation(); } }, true);
// Losing a fight: the screen holds its last frame (the board, on the hit) until NO CARRIER's static covers it
// (nocarrier.mjs), though the fight itself is already gone from the state.
let lossHold = false;
// The fight's arc (the Pulse): under a quarter of your bar it breathes; near the kill (a third of the virus left, or its
// last part) the Now band's playhead steps brighter and wider. A body class each, flipped only when it changes.
function arcMarks(s) {
  const on = !!s && active(s), d = on ? defender(s) : null, parts = on ? s.encounter.virus.parts.filter((p) => !p.ghost) : [];
  const low = on && d.integrity / (d.max || 1) < 0.25;
  const left = parts.reduce((n, p) => n + Math.max(0, p.integrity), 0) / Math.max(1, parts.reduce((n, p) => n + p.max, 0));
  const end = on && (left <= 0.3 || parts.filter((p) => p.integrity > 0).length === 1);
  const B = document.body;
  if (B.classList.contains('arc-low') !== low) B.classList.toggle('arc-low', low);
  if (B.classList.contains('arc-end') !== end) B.classList.toggle('arc-end', end);
}
// The charges told on the board, for the picture's Draw back: IN 3 to NOW, each with its price's share of 60% of your max.
function windupsOf(s) {
  if (!active(s)) return [];
  const d = defender(s).max || 100;
  return tellIntents(s, 4).filter((x) => x.tell === 'charge' && x.col <= 3).map((x) => ({ id: x.source, col: x.col, p: Math.max(0.35, Math.min(1, (x.amount || 30) / (d * 0.6))) }));
}
function render(force = false) {
  if (lossHold) return;
  if (tmAskDue) tmAsk(); // the demo's telemetry question, once the screen is calm
  // A step into the next room: a hop on the traceroute (floorplan-view.mjs) and, on the rooms page, you travel its trace
  // as code (travelfx.mjs). The hunter's step travels its trace too, in red, when you see it before or after it. A step that starts a fight goes straight to the fight; Screen effects off
  // or Motion off, no travel.
  {
    const R = campaign.rooms, visit = R ? `${R.id}:${R.visits}` : null, at = R?.at || null, h = FP.hunterOf(campaign), hAt = h && !h.down ? h.at : null, hSeen = !!hAt && FP.hunterSeen(campaign, h);
    const was = fpWas.visit === visit ? fpWas : {}, play = module === 'rooms' && canMove() && fxLevel() !== 'minimal';
    const paths = (a, b) => ({ wide: stepPath(campaign, a, b, false), tall: stepPath(campaign, a, b, true) });
    if (at && was.at && at !== was.at && stepPath(campaign, was.at, at, false)) traceHop(campaign, was.at, at); // the traceroute (floorplan-view.mjs)
    const liveAt = at && was.at && at !== was.at && FP.isUp(campaign, FP.hereOf(campaign)) ? at : null; // a live virus in the room you stepped into: the Hum and the Split
    // Through a way down or up (depths.mjs): the floor lift's ride and its Plumb in place of the step, the depth's name
    // low on its ground the first time this visit.
    const dFrom = at && was.at && at !== was.at ? deepOf(R.graph.rooms[was.at]) : 0, dTo = at && was.at && at !== was.at ? deepOf(R.graph.rooms[at]) : 0, ride = dFrom !== dTo;
    if (ride && module === 'rooms') {
      const fl = R.floor || 1, from = fl + dFrom, to = fl + dTo, held = play ? depthHold($('app')) : null, first = dTo > 0 && !(R.visit.depthSeen ||= {})[dTo];
      if (dTo) R.visit.depthSeen[dTo] = true;
      feel.add('channel', null, null, { voice: 'lift', from, to });
      if (play) afterDraw.push(() => { playDepth($('app'), held, dTo > dFrom); if (first) TS.playDepthLabel($('app'), `Depth ${dTo}`, `${R.name} · lv ${R.level + dTo}`, { from, to }); });
    } else if (module === 'rooms' && at && was.at && at !== was.at) feel.add('channel', null, null, { voice: 'step', floor: R.floor || 1, virus: !!liveAt }); // the step: the Line, in the floor's material
    if (play && at && was.at && at !== was.at && !ride) playTravel(paths(was.at, at), 'you', { virus: liveAt });
    if (play && hAt && was.hAt && hAt !== was.hAt && (hSeen || was.hSeen) && FP.seenOf(campaign, hAt) && FP.seenOf(campaign, was.hAt)) playTravel(paths(was.hAt, hAt), 'hunter');
    // Rooms you've just seen or just discovered resolve on the map (floorplan.css .resolve), never the map you connect to.
    const seen = R ? { ...R.seen } : {};
    if (fpWas.visit !== visit) fpFresh = [];
    const fresh = was.seen ? Object.keys(seen).filter((id) => seen[id] !== was.seen[id]) : [];
    const vb = module === 'rooms' ? [...$('page-view').querySelectorAll('.fp-svg')].find((x) => x.getBoundingClientRect().width)?.getAttribute('viewBox') || was.vb : was.vb; // the view as it stood
    // Half cleared (*Unfold*): the rooms the whole map drew hang off the rooms they're found from and swing out to
    // their places, the view easing out to take them in; they don't resolve where they stand. Mapped (*Listing*): the
    // map's listing reads back over the dark. Either waits for the room map if it happened in a fight.
    // A room found as you go (a step's new neighbours) unfolds the same way, off the room it's found from.
    const drawn = was.seen && canMove() ? fresh.filter((id) => !was.seen[id]) : [];
    if (drawn.length) roomsLater.drawn = { ids: [...new Set([...(roomsLater.drawn?.ids || []), ...drawn])], vb: roomsLater.drawn?.vb || vb }; // (found in a fight: all of them, when the map's back)
    // The first time in (*Unfold*), however you got here (a fight at the door, a transmission over the connect): the
    // circle's reading, the first time the room map is up.
    if (module === 'rooms' && !active(campaign) && R && !R.entered && canMove() && fxLevel() !== 'minimal' && campaign.locations?.find((l) => l.id === campaign.run?.loc)?.runs === 1) {
      R.entered = true;
      afterDraw.push(() => { const x = TS.playEntry(campaign); if (x) feel.say('ts-entry', x.beats); });
    }
    if (was.seen && R?.mapped && !was.mapped && canMove()) roomsLater.mapped = true;
    if (module === 'rooms' && !active(campaign)) roomsMoments();
    fpFresh.push(...fresh.filter((id) => !drawn.includes(id)));
    // The hunter heard (the *Carrier*): its waking, each step by how far off it is (next door in sight: lub-dub and a
    // stuck slice), and losing you. Out of sight, the ring at the fog's edge swells once with each step.
    const awake = !!h && !h.down && (h.kind !== 'track' || (h.awake && !h.returning));
    const stepped = !!(at && was.at && at !== was.at), after = stepped ? BEAT : 0; // your Line first: a threat's step on the same move waits a beat
    if (h && was.visit === visit && R?.at) {
      if (h.kind === 'track' && h.awake && was.awake === false && !h.returning) feel.add('channel', null, null, { voice: 'threat', what: 'wake', dist: 1 });
      else if (h.returning && was.returning === false) feel.add('channel', null, null, { voice: 'threat', what: 'lost' });
      else if (awake && hAt && was.hAt && hAt !== was.hAt) { const d = FP.distances(R.graph, R.at)[hAt] ?? 9; feel.add('channel', null, null, { voice: 'threat', what: 'step', dist: d <= 1 ? 0 : Math.min(3, d), wait: after }); swells.push('.fp-near'); }
    }
    // A rival's steps and a pack's (the *Widen*'s sound): Carrier's footstep by how far off it is, the pack's three bodies;
    // a rival taking the vault, the knock far off through the walls.
    const rvAt = R?.visit?.rival?.at, pkAt = R?.visit?.card?.kind === 'pack' && R.visit.card.state === 'on' ? R.visit.card.at : null, far = (x) => { const d = FP.distances(R.graph, R.at)[x] ?? 9; return d <= 1 ? 0 : Math.min(3, d); };
    if (R?.at && was.visit === visit) {
      if (R.visit.rival?.vault && was.rvVault === false) feel.add('channel', null, null, { voice: 'threat', what: 'vault' });
      else if (rvAt && was.rvAt && rvAt !== was.rvAt && ['loose', 'on'].includes(R.visit.rival.state)) { feel.add('channel', null, null, { voice: 'threat', what: 'step', dist: far(rvAt), wait: after }); swells.push('.fp-rv-ring'); }
      const ov = R.visit.card?.kind === 'vault' ? R.visit.card : null; // an Open vault: a bulkhead's clunk in its last three moves, then the seal
      if (ov?.sealed && was.ovLeft != null && was.ovSealed === false) feel.add('channel', null, null, { voice: 'threat', what: 'seal' });
      else if (ov?.state === 'on' && was.ovLeft != null && ov.left < was.ovLeft && ov.left <= 3) feel.add('channel', null, null, { voice: 'threat', what: 'tick', left: ov.left });
      if (pkAt && was.pkAt && pkAt !== was.pkAt) { feel.add('channel', null, null, { voice: 'threat', what: 'pack', dist: far(pkAt), wait: after }); swells.push('.fp-card-ring.pack'); }
    }
    // *Widen*: a rival's race or a hunter pack shows, and the Fit takes it in: the view eases out to it once (easeRooms).
    const rvNow = R?.visit?.rival, pkNow = R?.visit?.card, wk = R?.at ? `${rvNow && ['loose', 'on'].includes(rvNow.state) ? 'rv' : ''}${pkNow?.kind === 'pack' && pkNow.state === 'on' ? 'pk' : ''}` : '';
    if (wk && was.visit === visit && was.wk != null && wk !== was.wk && module === 'rooms' && canMove() && vb) {
      const sc = $('page-view').querySelector('.fp-scroll'), r = sc?.getBoundingClientRect(), cs = sc && getComputedStyle(sc);
      if (r?.width) widenFrom = { vb: vb.split(' ').map(Number), W: r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H: r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) };
    }
    fpWas = { visit, at, hAt, hSeen, seen, drawn: !!R?.drawn, mapped: !!R?.mapped, vb, awake: !!h?.awake, returning: !!h?.returning, wk, rvAt, rvVault: !!R?.visit?.rival?.vault, pkAt, ovLeft: R?.visit?.card?.kind === 'vault' ? R.visit.card.left : null, ovSealed: !!R?.visit?.card?.sealed };
  }
  queueMicrotask(roomFxBack); // a key won in the fight, once the map is drawn
  if (force) cache.clear();
  renderMeters();
  renderScene();
  renderJournal();
  renderFound();
  renderFinish();
  renderOffer();
  renderPreview();
  if (campaign.demoDone) demoEnd(); // the demo's end card, once its last moment has cleared
  shell.apply(module);
  const combatLike = module === 'combat';
  if (combatLike) { art.windup(windupsOf(shown())); const en = shown().encounter; if (en?.virus && active(shown())) lastFight = { name: en.virus.name, level: en.virus.level, family: en.virus.family, room: campaign.rooms?.graph?.rooms?.[campaign.rooms.at]?.path || null }; } // a told charge draws back in the picture
  arcMarks(combatLike ? shown() : null); // the Pulse: your bar's breath, the band near the kill
  const s = shown();
  const hasFight = !!s.encounter;
  $('combat-view').hidden = !(combatLike && hasFight);
  $('page-view').hidden = combatLike && hasFight;
  // The sidebar: every page, fights too (wide screens; `sidebar off` hides it).
  const side = sidebarOn();
  document.body.classList.toggle('with-sidebar', side);
  const ph = active(campaign) ? V.phaseOf(campaign) : null;
  for (const k of ['you', 'them', 'wait']) document.body.classList.toggle('phase-' + k, ph === k);
  $('sidebar').hidden = !side;
  document.body.classList.toggle('side-folded', side && crewWin.collapsed); // folded to a strip: its toggle and count
  if (side) put('sidebar', `<section class="crewwin docked">${V.crewWindowMarkup(s, { preview: aimPreview, collapsed: crewWin.collapsed })}</section>`);
  renderCrewWin(s, side);
  if (combatLike && hasFight) {
    put('hud', V.hudMarkup(s, { party: !side, preview: aimPreview }) + (F.isPhone() ? V.crewLineMarkup(s) : '')); // a phone: the crew as thin violet lines under your bar
    syncMeter($('hud'), s.encounter, canMove()); // a class meter's row kept across re-renders, its fill or spend played once (meterfx.mjs)
    actBreak.rehold(); // an act's end: the boss's figure and bar held through its breath (Act goes dark)
    { const st = $('hud').querySelector('.stake-in'); if (st && stakeShown !== s.encounter) { stakeShown = s.encounter; if (canMove()) { st.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); st.classList.add('ringed'); } } } // the stake arrives with the fight: one fade-in, one ring
    art.wake(); // the virus picture's loop rests between fights (virus-art.mjs)
    phHudCards();
    flyStatuses(s);
    // A new cycle: remember where every chip was, so the board can move them instead of jumping.
    const cycleKey = s.encounter.virus.id + ':' + s.encounter.cycle;
    const turned = shownCycle && shownCycle !== cycleKey && shownCycle.startsWith(s.encounter.virus.id + ':') && canMove();
    // A won fight whose winning number hasn't landed yet (a burn's tick lands beats after your command): the board stays
    // as it was, chips and all, until it does (winLands); its bars and breaks still play on it.
    const frozen = !active(s) && performance.now() < winLands && !!$('board').firstElementChild;
    const before = turned && !frozen ? chipSnapshot() : null;
    if (before) before.cycle = Number(shownCycle.slice(shownCycle.lastIndexOf(':') + 1)); // the cycle that just resolved
    if (!frozen) {
      putRows('board', (active(s) && s.encounter.paused ? '<div class="pause-strip" role="status">PAUSED · ANY ORDER RESUMES</div>' : '') + V.boardMarkup(s, selected, aimPreview));
      chipfx.place($('board')); // themed chips get their effect back after the rebuild
      for (const k of spentChips) $('board').querySelector(`[data-k="${CSS.escape(k)}"]`)?.classList.add('spent'); // and one that has gone off stays gone
      for (const c of $('board').querySelectorAll('.intent.spent[data-k]')) if (!spentChips.has(c.dataset.k)) c.classList.remove('spent'); // (a kept row: one gone off before this cycle comes back)
    }
    if (held.size || heldMine != null) applyHeld(true); // a batch still playing: its bars hold until each hit lands (snapped: the rebuild wrote them at their real value, and sliding back up read as a fill before the hit)
    $('board').classList.toggle('is-paused', !!(active(s) && s.encounter.paused));
    // Classes for what style.css once asked of :has() (it restyled the board every frame): a tether's gutter, a hotspot's row.
    { const bd = $('board'); bd.classList.toggle('tt-gut', !!bd.querySelector('.tether')); bd.classList.toggle('tt-lane1', !!bd.querySelector('.tether.lane1')); for (const r of bd.querySelectorAll('.brow.bpart')) r.classList.toggle('has-hotspot', !!r.querySelector('.tag.hotspot')); }
    { const bd = $('board'), key = s.encounter.virus.id; if (fitBoard.key !== key) { fitBoard.key = key; bd.classList.remove('dense'); } watchDense(bd); } // tightened once it overflows (fitDense)
    if (pendingStrikes.length || before) fitDense(); // what follows measures the board: tightened first, as it will be drawn
    for (const f of pendingStrikes.splice(0)) f();
    if (before) turnTimeline(before);
    cycleChanged(s);
    setBand(s);
    const logBefore = cache.get('log');
    put('log', V.logMarkup(s));
    phTicker();
    if (cache.get('log') !== logBefore) {
      if (logBefore !== undefined) shell.typeIn($('log'), s.logs.length - (render.logLen ?? s.logs.length));
      logEnd();
      $('log-hidden').textContent = Math.max(0, $('log').children.length - 1);
    }
    render.logLen = s.logs.length;
  } else if (combatLike && campaign.rooms) {
    return go('rooms', true); // a room fight that's over: back to the server
  } else if (combatLike) {
    put('page-view', V.mapMarkup(campaign, mapSel, mapView, { side: false, pop: mapPop, filter: mapFilter, list: mapList, sort: mapSort, pickOpen: mapPickOpen, floor: mapFloor, runner: mapRunner, runnerMode, runnerPreset, runnersAt: mapRunnersAt, railShut, phone: F.isPhone() }));
    applyMapZoom();
  } else if (module === 'net') {
    const before = cache.get('page-view');
    const lines = $('term')?.children.length;
    put('page-view', V.netMarkup(campaign, { leads: leadsOpen }));
    if (cache.get('page-view') !== before && $('term')) {
      if (lines !== undefined && before !== undefined) shell.typeIn($('term'), $('term').children.length - lines);
      $('term').scrollTop = $('term').scrollHeight;
    }
  } else {
    const pages = { rooms: (x) => roomsMarkup(x), map: (x) => V.mapMarkup(x, mapSel, mapView, { side: false, pop: mapPop, filter: mapFilter, list: mapList, sort: mapSort, pickOpen: mapPickOpen, floor: mapFloor, runner: mapRunner, runnerMode, runnerPreset, runnersAt: mapRunnersAt, railShut, phone: F.isPhone() }), loadout: (x) => V.loadoutMarkup(x, archView, loadoutTab), mail: (x) => V.mailMarkup(x, mailSel), store: (x) => V.storeMarkup(x, Date.now()), consortium: (x) => V.consortiumMarkup(x, Date.now()), hub: (x) => (hubSel === POST.id ? postTerminalMarkup(x, hubLines, hubWin, Date.now()) : V.hubTerminalMarkup(x, hubSel, hubLines, hubWin, Date.now())), daemons: V.daemonsMarkup, codex: (x) => (codexTab === 'log' ? collectionPageMarkup(x, logSel, codexIdx, codexShut, logFind, logJr, folds.log) : codexPageMarkup(x, codexSel, codexIdx, codexShut, folds.codex)), system: (x) => V.systemMarkup(x, { coop: !!coop, dev: DEV, tab: systemTab, phone: F.isPhone(), importing }), rig: (x) => { if (rigTab === 'house') houseFresh(); return V.rigMarkup(x, { tab: rigTab, ach: achUi, house: houseUi, casing: casingSec }); } };
    // A page that throws shows what broke (and a way back) instead of stopping every render after it.
    const focusRoom = module === 'rooms' ? document.activeElement?.closest?.('.fp-room')?.dataset.room : null; // a redraw keeps a focused room focused
    const findAt = module === 'codex' && document.activeElement?.id === 'lg-find' ? document.activeElement.selectionStart : null; // the log's search keeps its focus and caret
    const focusCx = module === 'codex' ? document.activeElement?.closest?.('[data-codex], [data-log], [data-codex-fold]') : null; // and a Codex row its focus
    const focusCxKey = focusCx ? (focusCx.dataset.codex ?? (focusCx.dataset.log != null ? 'log=' + focusCx.dataset.log : 'fold')) : null;
    const focusSilk = module === 'loadout' ? document.activeElement?.closest?.('[data-silk-sel]')?.dataset.silkSel : null; // and the board its pick
    const focusSk = module === 'loadout' ? skFocusKey() : null; // and the Skills page its item
    const focusRow = module === 'loadout' ? document.activeElement?.closest?.('.silk-tile') : null; // and the stash its row, or the next once it's loaded
    const focusRowAt = focusRow ? [...focusRow.parentElement.children].indexOf(focusRow) : -1;
    if (module === 'rooms') putRooms();
    else if (!(module === 'hub' && mkDrag)) put('page-view', pageOrError(() => (pages[module] || pages.map)(campaign))); // not while you drag a ticket's slider
    programUi?.mount(module === 'loadout' ? $('page-view').querySelector('[data-pg-host]') : null); // the Program page lives on in its host
    if (focusRoom && !document.activeElement?.closest?.('.fp-room')) [...$('page-view').querySelectorAll(`.fp-room[data-room="${CSS.escape(focusRoom)}"][tabindex]`)].find((t) => t.getBoundingClientRect().width)?.focus({ preventScroll: true });
    if (module === 'codex') codexDrawn(focusCxKey);
    if (findAt != null && document.activeElement?.id !== 'lg-find') { const f = $('lg-find'); f?.focus({ preventScroll: true }); f?.setSelectionRange(findAt, findAt); }
    if (focusSilk && !document.activeElement?.closest?.('[data-silk-sel]')) $('page-view').querySelector(`[data-silk-sel="${CSS.escape(focusSilk)}"]`)?.focus({ preventScroll: true });
    if (focusSk) skRefocus($('page-view'), focusSk);
    if (focusRow && !focusRow.isConnected && !document.activeElement?.closest?.('.silk-tile')) {
      const rows = [...$('page-view').querySelectorAll('.silk-tiles > .silk-tile')], row = rows.find((r) => r.dataset.pdetail === focusRow.dataset.pdetail) || rows[Math.min(focusRowAt, rows.length - 1)];
      row?.querySelector('.silk-pick')?.focus({ preventScroll: true });
    }
    pdDrawn();
    if (widenFrom) { easeRooms(widenFrom); widenFrom = null; }
    for (const sel of swells.splice(0)) for (const r of $('page-view').querySelectorAll(sel)) r.classList.add('swell'); // a threat's ring swells once a step, then holds still
    if (module === 'rooms') { for (const id of fpFresh.splice(0)) for (const g of $('page-view').querySelectorAll(`.fp-room[data-room="${CSS.escape(id)}"]`)) g.classList.add('resolve'); } // a room just seen resolves
    if (module === 'rooms') { applyFpZoom(); fillClocks($('page-view')); placeRoomsPop(); pzFx.mounted(); renderOffer(); } // the countdowns tick in place: the markup only changes with the server
    // The Mail page opens the first unread item by itself: showing it in full counts as reading it.
    if (module === 'mail') { const o = $('page-view').querySelector('.mrow.open.unread'); if (o) { const k = o.dataset.mail, id = k[0] === 'l' ? k.slice(1) : campaign.mail?.list?.find((m) => m.job === Number(k.slice(1)))?.id; if (id != null) { command(campaign, 'mail read ' + id); save(); markDirty(); } } }
    if (module === 'hub' && $('hubterm')) {
      const grew = hubLines.length - (render.hubLen ?? 0);
      if (grew > 0) shell.typeIn($('hubterm'), grew);
      render.hubLen = hubLines.length;
      $('hubterm').scrollTop = $('hubterm').scrollHeight;
    } else render.hubLen = 0;
    if (module === 'map' || !pages[module]) {
      // Locate: centre on the node and zoom in (3×), then draw as usual.
      const node = pendingLocate && $('page-view').querySelector(`.mnode[data-select="${CSS.escape(pendingLocate)}"]`);
      if (node) { const m = node.getAttribute('transform')?.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/); if (m) { mapZoom.k = 3; mapZoom.cx = Number(m[1]); mapZoom.cy = Number(m[2]); } }
      if (pendingLocate && (node || module === 'map')) pendingLocate = null;
      applyMapZoom();
    }
  }
  scanner?.mount(module === 'hub' && hubSel === POST.id && hubWin === 'tune' ? $('page-view').querySelector('[data-sc-root]') : null); // the radio rides in the Tune window
  const netTray = module === 'net' && !!campaign.run;
  $('tray').hidden = !(combatLike || netTray);
  $('tray').classList.toggle('net-tray', netTray);
  { const keys = netTray ? V.netTrayMarkup(nextActions(campaign)) : V.trayMarkup(s, selected, { slots: !F.isPhone(), armed: armedShown = armedNow(), brews: gfx().brews && canMove() && fxLevel() !== 'minimal' }) + V.fleeKey(s); (combatLike ? putRows : put)('tray', keys + (combatLike && F.isPhone() ? phMenuKey(keys) : '')); kfx.reapply(); $('tray').querySelectorAll(':scope > .ability').forEach((k, i) => k.classList.toggle('ph-over', i >= PH_KEYS)); if (buffered || acking) markBuffered(); } // a phone: past eight keys, under +n
  phStage();
  phPicked();
  // An ability that just came off cooldown flashes once, after the turn's last number (the *Charge*): it pops as it
  // flashes, with the Glint 3 dB down, once a turn. A redraw that replaces its key carries the flash on where it was.
  const cooling = new Set([...document.querySelectorAll('#tray .ability.cooling[data-ability]')].map((b) => b.dataset.ability)), tNow = performance.now();
  for (const b of document.querySelectorAll('#tray .ability.ready[data-ability]')) {
    const id = b.dataset.ability;
    if (wasCooling.has(id)) {
      const due = Math.max(tNow + 450, cueAt || 0) + READY.gap; // the turn's last number, or its own beat
      readyAt.set(id, due);
      if (Math.abs(due - readyVoiced) > 200) { readyVoiced = due; feel.say('opening-mid', null, due - tNow); }
      kfx.pop(id, due - tNow);
    }
    const at = readyAt.get(id);
    if (at == null) continue;
    if (tNow - at > 900) { readyAt.delete(id); continue; }
    if (!b.classList.contains('just-ready')) { b.style.setProperty('--rd', `${Math.round(at - tNow)}ms`); b.classList.add('just-ready'); }
  }
  wasCooling = cooling;
  applySideMarks();
  subPrompt();
  renderToolkit();
  showArmed();
  renderPrompt();
  tourCheck();
  placeTip();
  pingFades();
  if (module === 'rooms') TS.reholdMap(); // what a moment keeps hidden, on the map just drawn
  markFresh(); // the *Dot* on each new thing drawn, and on the tabs over it
  for (const fn of afterDraw.splice(0)) fn();
  if (liftRide) { const r = liftRide; liftRide = null; playLift($('app'), r.held, r.from, r.to, { phone: F.isPhone() }); } // the floor lift's ride, on the floor just drawn
  dirty = false;
}

// On a run the prompt itself carries Integrity and where you are.
function renderPrompt() {
  const el = document.querySelector('.prompt');
  const r = campaign.run;
  if (active(campaign) && V.phaseOf(campaign) === 'them') {
    el.className = 'prompt acting';
    el.innerHTML = `<span>${V.esc(campaign.encounter.virus.name)} acts…</span>`;
  } else if (campaign.rooms) {
    const R = campaign.rooms, sig = FP.signalNow(campaign), here = FP.hereOf(campaign);
    el.className = 'prompt run ' + V.signalLevel({ integrity: sig, max: R.max });
    el.innerHTML = `<span class="p-sig">[${sig}/${R.max}]</span> <span class="p-loc">${V.esc(R.name || R.id)} ›</span> <span class="p-cwd">${V.esc(here ? here.path : 'outside')}</span>`;
    $('command-input').placeholder = active(campaign) ? '' : here ? 'go <room> · wait · ls' : campaign.roomsPlay ? 'connect' : '';
  } else if (r) {
    el.className = 'prompt run ' + V.signalLevel(r);
    el.innerHTML = `<span class="p-sig">[${r.integrity}/${r.max}]</span> <span class="p-loc">${V.esc(currentLocation(campaign)?.id || (campaign.encounter?.test ? "test" : r.loc))}:</span><span class="p-cwd">${V.esc(r.cwd)}$</span>`;
    $('command-input').placeholder = '';
  } else if (hubShown()) {
    el.className = 'prompt hub';
    el.innerHTML = `<span>${V.esc(campaign.profile?.handle || 'rookie')}@${V.esc(hubSel === POST.id ? POST.host : V.hubHost(campaign, hubSel))}:~$</span>`;
  } else {
    // At home the prompt is yours to style (System → Terminal: terminal.mjs). Stock is <handle>@blackbox:~$.
    const P = promptLabel(campaign);
    el.className = P.cls;
    el.innerHTML = P.html;
    $('command-input').placeholder = '';
  }
  // The cursor's look (terminal.mjs): data on the caret only, so the input itself never changes.
  const c = $('caret'), cur = cursorOf(campaign);
  if (cur.shape === 'block') delete c.dataset.shape; else c.dataset.shape = cur.shape;
  if (cur.blink) delete c.dataset.steady; else c.dataset.steady = '';
}

// The Now band: every row's Now cell fills as the cycle runs, and turns red
// in the last 1.5 seconds when something is about to land on you.
function setBand(s) {
  const board = $('board');
  if (!board || !s.encounter) return;
  const e = s.encounter;
  // Set on the Now cells, its only readers: on the board, the inherited property restyled every row each frame. The
  // playhead runs where the Now header's cycle bar runs (bandAt), so it lines up with the bar and the Sync Window's Gate.
  const f0 = active(s) ? e.elapsedMs / cycleLength(s) : 0, f = FLOW.on ? 0 : f0, el = bandAt(f), el4 = bandAt(f, F.isPhone() ? 0.326 : 0.25); // el4: a row whose Now cell spans the board
  if (FLOW.on) { const v = Math.min(1, f0).toFixed(3); if (board.style.getPropertyValue('--slide') !== v) board.style.setProperty('--slide', v); } // Flow: the cells slide into Now (on the board, so a redrawn row slides from where it was)
  for (const c of board.querySelectorAll('.brow > .bcell:nth-child(2)')) { const v = c.classList.contains('span4') ? el4 : el; if (c.style.getPropertyValue('--elapsed') !== v) c.style.setProperty('--elapsed', v); }
  const closing = active(s) && !e.paused && cycleLength(s) - e.elapsedMs <= 1500 && intents(s, 1).some((i) => i.col === 0 && !i.hidden);
  board.classList.toggle('closing', closing);
}

// When a cycle ends, attacks slide one column left and the Now band flashes,
// so you can see what moved. Skipped when Motion is off.
let shownCycle = null;
function cycleChanged(s) {
  const e = s.encounter, board = $('board');
  const key = e.virus.id + ':' + e.cycle;
  if (shownCycle === key) return;
  const first = shownCycle === null || !shownCycle.startsWith(e.virus.id + ':');
  shownCycle = key;
  if (first || !active(s) || !canMove()) return;
  const col = board.querySelector('.bhead .bcell:nth-child(3)');
  if (col) board.style.setProperty('--shift', col.getBoundingClientRect().width + 'px');
  board.classList.remove('shifted');
  void board.offsetWidth; // restart the animation
  board.classList.add('shifted');
  clearTimeout(cycleChanged.t);
  cycleChanged.t = setTimeout(() => board.classList.remove('shifted'), 450);
}

// ---------- the timeline turning over ----------
// When a cycle resolves, the board shows the move instead of jumping: every chip slides one column
// left (FLIP: it starts where it was and eases to where it is now), what resolved this cycle fires
// (an attack flies at your bar, a replicate at the fragment it spawns, your command at its target, a patch clamps
// shut) and fades, and anything new drifts in from the right. Motion off skips all of it.
const rowIds = () => [...$('board').querySelectorAll('.bpart[data-target]')].map((el) => el.dataset.target);
function chipSnapshot() {
  const snap = [...$('board').querySelectorAll('[data-k]')].map(chipOf);
  snap.rows = new Set(rowIds());
  return snap;
}
function turnTimeline(before) {
  const board = $('board');
  const now = new Map([...board.querySelectorAll('[data-k]')].map((el) => [el.dataset.k, el]));
  const ease = 'cubic-bezier(.2,.75,.25,1)';
  const spawned = rowIds().filter((id) => !before.rows?.has(id)); // the rows this cycle added: where a replicate aims
  const floorMotion = canMove() ? BFX.motionOf(stageFloor) : null; // the floor's way a chip comes in (boardfx.mjs)
  for (const b of before) {
    const el = now.get(b.k);
    if (el) {
      const r = el.getBoundingClientRect();
      const dx = b.rect.left - r.left, dy = b.rect.top - r.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) { el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: BACK.chipMs, easing: BACK.chip }); BFX.move(el, floorMotion); } // the chips settle with the Back's overshoot
      if (el.classList.contains('now') && !/\bnow\b/.test(b.cls)) { // into Now: a red ring swells off it and fades (transform and opacity)
        const ring = document.createElement('i'); ring.className = 'now-ring'; el.appendChild(ring);
        const an = ring.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.1, 1.3)' }], { duration: 700, delay: 380, easing: 'ease-out', fill: 'backwards' });
        an.onfinish = an.oncancel = () => ring.remove();
      }
    } else if (!spentChips.delete(b.k)) fire(b, spawned, before.cycle); // (one that struck at its own step has gone off)
  }
  spentChips.clear();
  const was = new Set(before.map((b) => b.k));
  for (const [k, el] of now) if (!was.has(k)) { BFX.arrive(el, floorMotion, 160); el.animate([{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160, easing: 'ease-out', fill: 'backwards' }); }
  const cyc = board.querySelector('.bnow .cyc');
  if (cyc) cyc.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
}
// What resolved this cycle: a ghost of the chip plays out where it was.
const ghostOf = (b) => { const g = document.createElement('div'); g.className = 'fx-ghost'; calmFx.land(g); g.innerHTML = b.html; Object.assign(g.style, { left: b.rect.left + 'px', top: b.rect.top + 'px', width: b.rect.width + 'px', height: b.rect.height + 'px' }); document.body.appendChild(g); return g; };
// An attack you cut on the cycle it was due (interrupt.mjs cancelAttack) never goes off: its chip fizzles in place. The
// chip's own key names its cycle (<id>@<cycle>), so this holds however the board turned.
const cutChip = (b, cycle = null) => { const at = Number(b.k.slice(b.k.lastIndexOf('@') + 1)), cutAt = b.src ? part(campaign, b.src)?.cutAt : null; return cutAt != null && (cutAt === at || cutAt === cycle); };
function fire(b, spawned = [], cycle = null) {
  const cut = cutChip(b, cycle);
  const theirs = !cut && /\bnow\b/.test(b.cls) && !/mine|daemon|patch/.test(b.cls);
  // A replicate aims at the fragment it spawned (one each), not your bar; one that fizzled plays out in place.
  const replicate = theirs && /\breplicate\b/.test(b.cls);
  const spawn = replicate ? spawned.shift() : null;
  // Its attack's strike this batch (virusvoice.mjs): held so it lands with its number, its sound flying with it. The
  // chip stays where it was until it goes. (A cast's, a seal's or a lock's tell chip is no attack.)
  const hit = theirs && b.th && !/\bt-(cast|seal|lock)\b/.test(b.cls) ? takeStrike(b.src) : null;
  if (!hit) return fireNow(b, theirs, replicate, spawn);
  const hold = ghostOf(b), wait = Math.max(0, hit.land - hit.plan.impact);
  attackHeld.push(() => { if (oneBeat(hit)) blowSound(hit); else attackSound(hit, true, wait); later(wait, () => { hold.remove(); fireNow(b, theirs, replicate, spawn); }); });
}
function fireNow(b, theirs, replicate, spawn) {
  const aim = theirs && (replicate ? (spawn ? document.querySelector(`.board [data-target="${CSS.escape(spawn)}"] .part-bar`) : null) : document.querySelector('.hud-bar.mine .bigbar'));
  // A themed part's attack going off (chipfx.mjs): its own strike into its target, in place of the ghost or beside it.
  if (b.th && aim) {
    const bar = aim.getBoundingClientRect(), fill = aim.firstElementChild?.getBoundingClientRect(); // where its fill ends: a bite lands there
    if (bar?.width && (!calmFx.chipStrike() || chipStrike(b.th, b.rect, { x: bar.left + bar.width / 2, y: bar.top + bar.height / 2 }, bar, fill ? fill.right : null))) return; // calm.mjs: one at a time
  }
  const g = ghostOf(b);
  const center = (el) => { const r = el?.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  const from = { x: b.rect.left + b.rect.width / 2, y: b.rect.top + b.rect.height / 2 };
  let to = null, frames;
  if (theirs) to = center(aim); // an attack lands on you; a replicate, on its new fragment
  else if (/mine|daemon/.test(b.cls) && b.at) to = center(document.querySelector(`.board [data-target="${CSS.escape(b.at)}"] .part-bar`)); // your command hits its target
  if (to) {
    const dx = to.x - from.x, dy = to.y - from.y;
    frames = [{ transform: 'none', opacity: 1, filter: 'brightness(1)' }, { transform: 'scale(1.12)', opacity: 1, filter: 'brightness(1.8)', offset: 0.2 }, { transform: `translate(${dx}px, ${dy}px) scale(0.35)`, opacity: 0, filter: 'brightness(2)' }];
  } else frames = [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.15)', opacity: 0.9, offset: 0.3 }, { transform: 'scale(0.8)', opacity: 0 }];
  g.animate(frames, { duration: to ? 560 : 480, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = () => g.remove();
}

// ---------- the monitor casing ----------
// Desktop, immersive shell: the screen sits in a monitor whose bezel lamps show real state.
// UI scale (uiscale.mjs): --ui on the page, from the setting and the room the screen has (the body's width less its
// padding: the monitor's sides when cased). The top bar fits itself again when it changes.
let uiShown = 0;
// The scale in force. Under CSS zoom a rect is in screen px while left/top and offsetWidth are in the zoomed element's
// own px: inside the screen (.app) a rect divides by it (zr); a zoomed pop-up on the page measures times it and
// places divided by it.
const Z = () => uiShown || 1;
const zr = (r) => { const z = Z(); return { left: r.left / z, top: r.top / z, right: r.right / z, bottom: r.bottom / z, width: r.width / z, height: r.height / z }; };
// The room is measured when the casing changes, the window resizes, or the body's width does (a ResizeObserver, once
// the frame has laid out), not on every render (docs/performance-plan.md batch 10).
let uiAvail = null;
function uiScale(measure = false) {
  if (measure || uiAvail == null) { const cs = getComputedStyle(document.body); uiAvail = document.body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); }
  const avail = uiAvail;
  UI.ROOM.avail = avail;
  const z = UI.scaleFor(campaign.settings.uiScale ?? 1, avail);
  if (z === uiShown) return;
  uiShown = z;
  document.documentElement.style.setProperty('--ui', String(z));
  fitKey = ''; requestAnimationFrame(() => { fitKey = ''; fitTopbar(); });
}
function casing() {
  // The monitor and its window only fit a desktop-sized screen (style.css, the casing media query). Never on a phone.
  const roomy = matchMedia('(min-width: 1100px) and (min-height: 720px)').matches;
  const cased = !F.isPhone() && shellOn() && campaign.settings.casing !== false, win = cased && roomy && campaign.settings.window !== false;
  const moved = document.body.classList.contains('cased') !== cased || document.body.classList.contains('window-on') !== win;
  document.body.classList.toggle('cased', cased);
  document.body.classList.toggle('window-on', win);
  outside.district(districtOf(campaign)); // the district you picked (casing.mjs), drawn again only when it changes
  feel.district(districtOf(campaign)); // and heard: its bed over the street (windowsound.mjs)
  outside.set(win);
  outside.flashing(campaign.settings.flashing !== false);
  if (moved && win) outside.remeasure();
  const heard = win && outsideSeen; // the street and the rain play only while some of the city shows
  if (heard !== outsideShown || moved) { outsideShown = heard; feel.rain(heard ? outsideRain : 0); }
  if (moved) { fitKey = ''; requestAnimationFrame(() => { fitKey = ''; fitTopbar(); }); } // the screen's width changed (casing or window on or off): fit the top bar to it again
  uiScale(moved); // the room changed with the casing: the scale that fits may too
  feel.street(heard);
  screenFx();
  const s = campaign;
  $('knob-sound').classList.toggle('on', !!s.settings.sound);
  $('knob-sound').style.transform = `rotate(${s.settings.sound ? 40 : -40}deg)`;
  $('knob-speed').style.transform = `rotate(${{ relaxed: -60, normal: 0, fast: 60 }[s.settings.speed || 'normal']}deg)`;
  $('knob-speed').title = `Speed: ${s.settings.speed || 'normal'}`;
  casingLookUi(cased);
}
// The casing's cosmetics (casing.mjs): its monitor color on <body> (casing.css: the plastic only), the plate's words, the
// stickers anywhere on the plastic and the props on the desk or the monitor's top. Each is placed from the screen's
// margins and the knobs, the plate and the lamps as measured (casing.mjs stickerSpot, propSpot), so none sits on the
// screen or on any of them (placed again when the plate, the page's size, the window or a place changes). While Rig →
// Casing is open they drag (#casing.edit); a drop saves the place.
let caseKey = '', caseM = null, caseKeep = [], caseDrag = null;
const caseView = { w: innerWidth, h: innerHeight }; // the window's size, kept from its resizes: reading it on a render forces a style pass
addEventListener('resize', () => { caseView.w = innerWidth; caseView.h = innerHeight; });
const casePut = (el, p) => { el.style.transform = `translate(${Math.round(p.x - caseM.box.left)}px, ${Math.round(p.y - caseM.box.top)}px)${p.rot ? ` rotate(${p.rot}deg)` : ''}`; };
const caseSize = (el) => ({ w: el.offsetWidth, h: el.offsetHeight });
function casingLookUi(cased) {
  const look = casingLook(campaign), body = document.body, host = $('casing');
  if (look.color) { if (body.dataset.case !== look.color) body.dataset.case = look.color; } else if (body.dataset.case) delete body.dataset.case;
  const badge = host.querySelector('.badge');
  if (badge.textContent !== look.plate) badge.textContent = look.plate;
  host.classList.toggle('edit', cased && module === 'rig' && rigTab === 'casing');
  if (caseDrag) return; // a sticker in the hand: nothing moves under it
  const DC = host.querySelector('.decals'), sk = look.decals.map((x) => x.id).join(',');
  if (DC.dataset.k !== sk) { DC.innerHTML = look.decals.map((x) => decalMarkup(x)).join(''); DC.dataset.k = sk; caseKey = ''; }
  const props = propsLook(campaign), PR = host.querySelector('.props'), pk = props.map((p) => p.id).join(',');
  if (PR.dataset.k !== pk) { PR.innerHTML = props.map((p) => propMarkup(p)).join(''); PR.dataset.k = pk; caseKey = ''; } // only on a change, so the mug's steam runs on
  const win = body.classList.contains('window-on');
  if (!cased) return;
  const key = `${cased}:${look.plate}:${caseView.w}:${caseView.h}:${win}:${look.decals.map((x) => `${x.id} ${x.side} ${x.u} ${x.v}`)}:${props.map((p) => `${p.id} ${p.on} ${p.u}`)}`;
  if (key === caseKey) return;
  const box = host.getBoundingClientRect();
  if (!box.width) return;
  caseKey = key;
  const cs = getComputedStyle(body), desk = win ? parseFloat(cs.getPropertyValue('--desk')) || 0 : 0;
  caseM = { W: innerWidth, H: innerHeight, top: parseFloat(cs.paddingTop) || 0, side: parseFloat(cs.paddingLeft) || 0, chin: (parseFloat(cs.paddingBottom) || 0) - desk, desk, win, box };
  caseKeep = [host.querySelector('.knobs'), badge, host.querySelector('.lamps')].map((el) => el.getBoundingClientRect());
  DC.querySelectorAll('.decal').forEach((el, i) => casePut(el, stickerSpot(caseM, caseKeep, look.decals[i], caseSize(el))));
  PR.querySelectorAll('.prop').forEach((el, i) => casePut(el, propSpot(caseM, caseKeep, props[i])));
}
$('casing').addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-sticker], [data-prop]');
  if (!el || !caseM || !$('casing').classList.contains('edit')) return;
  e.preventDefault();
  hideTip(false);
  try { el.setPointerCapture(e.pointerId); } catch { /* the pointer is gone */ }
  const prop = el.dataset.prop, id = prop || el.dataset.sticker, size = caseSize(el);
  caseDrag = { pos: null };
  el.classList.add('drag');
  const move = (ev) => {
    const pos = prop ? propAt(caseM, ev.clientX, ev.clientY) : stickerAt(caseM, ev.clientX, ev.clientY, size);
    caseDrag.pos = pos;
    casePut(el, prop ? propSpot(caseM, caseKeep, pos) : stickerSpot(caseM, caseKeep, { id, ...pos }, size));
  };
  const up = () => {
    el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    el.classList.remove('drag');
    const pos = caseDrag?.pos;
    caseDrag = null;
    if (pos && (prop ? placeProp : placeSticker)(campaign, id, pos)) { save(); caseKey = ''; markDirty(); }
  };
  el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
});
// The screen's effects and the casing's lamps, from real state (screenfx.mjs). The floor whose palette is up: the map's
// floor on the map, the server's on a run and in a fight there; home keeps the default amber.
function screenFx() {
  const s = campaign, frac = (n, m) => (m ? n / m : null);
  const health = active(s) ? frac(defender(s).integrity, defender(s).max) : s.rooms ? frac(FP.signalNow(s), s.rooms.max) : s.run ? frac(s.run.integrity, s.run.max) : null;
  const prgOn = programLive(s), prg = { on: prgOn, plays: prgOn && active(s) && !!programsOf(s).away, yours: prgOn && exceptionsOf(s).length > 0 }; // PRG (exceptionsOf: in a fight only)
  const st = screenState(s, { module, mapFloor: module === 'map' ? V.mapFloorOf(s, mapSel, mapFloor) : null, loc: s.run ? currentLocation(s) : null, health, gate: V.gateOf(s), until: sfx.until, prg });
  if (!shellOn()) Object.assign(st, { level: 'off', floor: null, low: false, on: {} });
  stageFloor = module === 'map' ? null : st.floor;
  $('virus-canvas').parentElement.classList.toggle('staged', !!stageFloor); // the place replaces the picture's grid
  // A practice fight (round 25's *Dashed*): the panes read sim (sprawl/render as sprawl/sim), their frames dashed, a SIM plate.
  const sim = !!s.encounter?.test;
  document.body.classList.toggle('sim', sim);
  { const pane = $('virus-canvas').closest('.stage'), tag = stage.tagOf(stageFloor).replace(/render$/, sim ? 'sim' : 'render'); if (pane && pane.dataset.pane !== tag) pane.dataset.pane = tag; } // [ coldline/render ]
  { const hud = sim ? 'proc/sim' : 'proc/intrusion', log = sim ? 'var/log/sim' : 'var/log/fight'; if ($('hud').dataset.pane !== hud) $('hud').dataset.pane = hud; const lg = document.querySelector('#combat-view > .log'); if (lg && lg.dataset.pane !== log) lg.dataset.pane = log; }
  sfx.apply(st);
}
// A lamp's one-off blink (#net news, a daemon firing), and the redraw that ends it.
function lampBlink(id) { sfx.blink(id); markDirty(); setTimeout(() => { markDirty(); }, SFX.blinkMs + 60); }
// PRG's flick, each cycle the program acts (the *Calls you*).
function prgFlick() { sfx.blink('prg', Date.now(), SFX.flickMs); markDirty(); setTimeout(() => { markDirty(); }, SFX.flickMs + 60); }
$('knob-sound').addEventListener('click', () => $('sound').click());
// Buttons press like hardware (with Sound on).
document.addEventListener('pointerdown', (e) => { if (e.button === 0 && e.target.closest('button, [data-command], [data-run], [data-target], .mnode, .knob')) feel.key('click'); });
$('knob-speed').addEventListener('click', () => $('speed').click());

// Per-frame updates that don't need a re-render.
function tickUi() {
  const s = shown();
  if (!active(s)) return;
  setBand(s);
  const bar = $('cyclebar'), cd = $('countdown');
  if (bar) bar.style.transform = `scaleX(${(s.encounter.elapsedMs / cycleLength(s)).toFixed(4)})`;
  kfx.drain(s.encounter.elapsedMs / cycleLength(s), s.encounter); // every cooling key's shade drains with the playhead
  // The Sync Window lights while the bar is inside it, and its Gate stands down the board: its two edges under the
  // window's, set once a cycle; inside them the playhead turns gold and thicker.
  const sw = $('sync-win'), board = $('board');
  if (board) {
    const sy = s.encounter.sync, k = sy ? `${sy.at}:${sy.width}` : '';
    if (board.dataset.gate !== k) { board.dataset.gate = k; board.classList.toggle('sync-gate', !!sy); if (sy) { board.style.setProperty('--sw-at', String(sy.at)); board.style.setProperty('--sw-w', String(sy.width)); } }
  }
  if (sw) {
    const live = !s.encounter.paused && inSync(s, s.encounter.elapsedMs / cycleLength(s));
    if (live !== sw.classList.contains('live')) { sw.classList.toggle('live', live); if (live) feel.key('click'); }
    if (board && live !== board.classList.contains('sync-live')) board.classList.toggle('sync-live', live);
    // A gear rule that holds in a Sync Window (fightread.mjs gearLive) is lit while the bar is in it.
    for (const g of document.querySelectorAll('#hud .st.gear[data-if~="synced"]')) g.classList.toggle('synced', live || !!s.encounter.synced);
  } else if (board?.classList.contains('sync-live')) board.classList.remove('sync-live');
  ttTapTick();
  { const first = s.serial, k = `${s.encounter.cycle}:${first}`; if (s === campaign && tickUi.exc !== k) { tickUi.exc = k; if (noteExceptions(s)) { react(s.logs.filter((x) => x.id > first)); markDirty(); } } } // an exception the moment it is on the board (checked when the fight changes)
  if (cd) { const t = s.encounter.paused ? 'II' : Math.max(0, (cycleLength(s) - s.encounter.elapsedMs) / 1000).toFixed(1); if (cd.textContent !== t) cd.textContent = t; } // written only when it changes: each write is a layout
  // One warning per cycle when something is about to land on you.
  const left = cycleLength(s) - s.encounter.elapsedMs;
  const key = s.encounter.cycle + ':' + s.encounter.virus.id;
  if (!s.encounter.paused && left <= 1500 && prewarned !== key && intents(s, 1).some((i) => i.col === 0 && !i.hidden)) {
    prewarned = key;
    feel.add('prewarn', '.board .intent.now'); feel.flush(); // (an announced tell's race ran with its NOW turn: raceAfter)
  }
}
let prewarned = '';
// Themed chips (chipfx.mjs): every frame, a themed part's chips at +1 and in Now play its effect, faint, inside the chip.
// Screen effects off, Motion off or reduced motion: none; subtle: fainter; none while your half of the turn lands.
let chipLast = 0;
function chipTick() {
  const t = performance.now(), dt = chipLast ? Math.min(100, t - chipLast) : 0;
  chipLast = t;
  const s = shown();
  if (module !== 'combat' || !active(s)) return;
  const lvl = levelOf(campaign), k = !canMove() || lvl === 'off' || document.body.classList.contains('phase-you') ? 0 : lvl === 'subtle' ? 0.7 : 1, L = cycleLength(s); // quiet while your half lands: your hit plays alone
  chipfx.tick({ dt: s.encounter.paused ? 0 : dt, p: Math.min(1, s.encounter.elapsedMs / L), left: L - s.encounter.elapsedMs, k, plusOne: gfx().chips });
}

// Once a second: finish an install whose time is up, and move the Server page's progress bar.
// The bar and clock are patched in place so buttons (and their confirm clicks) survive.
let netSaved = 0;
let lastInput = Date.now(), lastTick = Date.now();
document.addEventListener('keydown', () => { lastInput = Date.now(); }, true);
document.addEventListener('pointerdown', () => { lastInput = Date.now(); }, true);
function services() {
  const now = Date.now();
  // Active play time, for kills an hour (System page): the tab is open and you've touched it in the last 2 minutes.
  const dt = Math.min(5000, now - lastTick); lastTick = now;
  relockTick(Date.now());
  // A co-op guest's own world goes on under the host's (coop.mjs): its clocks tick on the guest's own save, and the
  // host's rooms on the host's game.
  const S = own();
  if (!document.hidden && now - lastInput < 120000 && !playtest) tickPlay(S, dt);
  if (goalsRun && !campaign.run) { GO.refreshGoals(campaign); markDirty(); } // a run just ended: a calm moment to pick the Goals again (goals.mjs)
  goalsRun = !!campaign.run;
  const chipped = S.run || S.server, hp = chipped.integrity; // the chip takes the bar where it is (invasion.mjs)
  const events = S.roomsPlay ? [] : [...tickNetwork(S, now), ...tickServices(S, now)]; // the rooms playtest has no network
  if (campaign.rooms && !realSave) { const ev = FP.tick(campaign, now); if (ev.length) react(ev); if (module === 'rooms' || ev.length) markDirty(); } // respawn timers count down on the map
  if (events.length) { react(events); save(); }
  // A siege or breach took a bite: the meter says so.
  const bite = hp - chipped.integrity;
  if (bite > 0 && campaign.invasion?.state !== 'breach') feel.add('chip', '#meter-integrity', `−${bite}`); // an invader's chip is silent: a red bite off HOME's bar on the map (the *Wire*)
  // An invader on the move, a siege or a breach: the map, the Server page and the Integrity meter change a little
  // every second.
  if (campaign.invasion) {
    markDirty();
    if (now - netSaved > 10000) { netSaved = now; save(); }
  }
  if (module === 'mail' && $('pay-left')) $('pay-left').textContent = V.fmtTime(nextPayIn(campaign, now));
  tableMeter(); // INIT's table: the header's count, in place
  // An event up (events.mjs): its card's ring drains and a feud's bar drifts, so the map redraws now and then.
  if (module === 'map' && campaign.events?.length && now - (services.ev || 0) > 5000) { services.ev = now; markDirty(); }
  // Offers and shelves count down: refresh those pages now and then.
  if ((module === 'mail' || module === 'store') && now - (services.page || 0) > 15000) { services.page = now; markDirty(); }
}

// ---------- first-time tips ----------
// The game's only tutorial: the first time you meet something, a tip points at it, once.
// One at a time; fight tips pause the fight until you close them (Got it, Enter on an empty
// line, Esc, or clicking the thing it points at). The rooms tour (tips.mjs TOUR) is a run of these that moves on
// when you do what a step says, by a click or the prompt.
let tip = null;
let tipWait = 0;
const shownRect = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
// The first match that's on screen: the room map draws twice (wide, and tall for a phone) and shows one.
const shownEl = (sel) => [...document.querySelectorAll(sel)].find(shownRect) || null;
function onScreen(sel) { return !!shownEl(sel); }
// Pacing (tips.mjs paceOf): a calm tip once a screen visit and CALM_MS after the last closed; an opening tip once a fight.
const calm = { module: null, shown: false, until: 0 };
let toldFight = null;
function checkTips(now) {
  if (tip || ending || introOn || flPlaying || lu.showing() || paid.pending() || shell.booting || connecting() || snapHold() || playtest || now < tipWait || TS.reading() || document.body.classList.contains('hub-hold')) return; // (snapHold: the Snap's yank, then its card; a plate, a text-space moment or a hub's Label: the tip waits till it's gone)
  if (!$('scene').hidden || gainOpen() || !$('jr-find').hidden || !$('fin-find').hidden || !$('th-offer').hidden) return; // a card first: a transmission, No carrier, a journal, the finish, an offer
  tipWait = now + 400;
  if (calm.module !== module) { calm.module = module; calm.shown = false; }
  const fight = campaign.encounter?.virus || null;
  const t = nextTip(campaign, module, onScreen, { quiet: calm.shown || now < calm.until, told: !!fight && toldFight === fight });
  if (!t) return;
  const kind = paceOf(t, module);
  if (kind === 'calm') calm.shown = true;
  if (kind === 'opening') toldFight = fight;
  tip = { t, cur: t, step: 0, paused: false, base: t.mark?.(campaign), kind };
  showStep();
  $('tip').hidden = false;
  feel.add('news', null); // wick tells you something
  if (t.pause && active(campaign) && !campaign.encounter.paused) { campaign.encounter.paused = true; tip.paused = true; markDirty(); }
  placeTip();
  const box = $('tip');
  box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
}
// A tip with steps (your first fight): one pause, clicked through a step at a time, each step
// pointing at its own thing. Next, Enter or clicking the thing moves on; the last step closes it.
function showStep() {
  const steps = tip.t.steps;
  tip.cur = steps ? steps[tip.step] : tip.t;
  // wick narrates every tip: the Transmission, his face beside his line.
  if (!$('tip-face').firstChild) $('tip-face').innerHTML = portraitMarkup('wick', 'npc');
  $('tip-text').textContent = tip.cur.text;
  $('tip-step').textContent = steps ? `${tip.step + 1}/${steps.length}` : tip.t.tour ? tourCount(tip.t.id) : '';
  $('tip-ok').textContent = steps && tip.step < steps.length - 1 ? 'Next' : 'Got it';
  $('tip-skip').hidden = !tip.t.tour;
}
function advanceTip() {
  if (!tip) return;
  if (tip.t.steps && tip.step < tip.t.steps.length - 1) {
    tip.step++;
    shownAt.set($('tip'), performance.now()); // each step gets its moment (input grace)
    showStep();
    placeTip();
    const box = $('tip');
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
    return;
  }
  hideTip(true);
}
// Where it sits: the first spot that covers neither its thing nor what the tip names (its `clear`), else the one that
// covers least, the thing itself above all. Spots: under or over its container (`under`, the board), under or over the
// thing, beside it, then the screen's corners.
const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
function placeTip() {
  if (!tip) return;
  const el = shownEl(tip.cur.at);
  if (!el) return hideTip(false); // it'll come back when its thing does
  if ((tip.t.page !== 'combat' && campaign.encounter?.phase === 'active') || (tip.t.page !== '*' && tip.t.page !== module)) return hideTip(false); // a tip off its page, or into a live fight, steps aside unread (the mail tip stayed up over the first fight)
  document.querySelectorAll('.tip-target').forEach((x) => { if (x !== el) x.classList.remove('tip-target'); });
  el.classList.add('tip-target');
  // wick's first tip (the picked *Dock*): flat and wide in the board's empty floor under the parts, clear of the keys, the
  // picture and the log, so it can stay up while you fight.
  const dockOn = !!tip.t.dock && module === 'combat' && shownRect($('board'));
  $('tip').classList.toggle('dock', dockOn);
  if (dockOn) {
    const box = $('tip'), z = Z(), b = $('board').getBoundingClientRect(), inset = 12;
    box.style.width = (b.width - inset * 2) / z + 'px';
    const h = box.offsetHeight * z; // (its height at that width)
    box.style.left = (b.left + inset) / z + 'px';
    box.style.top = Math.max(b.top + inset, b.bottom - h - inset) / z + 'px';
    for (const c of ['above', 'right', 'left']) box.classList.remove(c);
    box.classList.add('free');
    return;
  }
  $('tip').style.width = '';
  const box = $('tip'), r = el.getBoundingClientRect(), z = Z(), w = box.offsetWidth * z, h = box.offsetHeight * z; // it zooms with the screen (style.css)
  const u = (tip.cur.under && document.querySelector(tip.cur.under)?.getBoundingClientRect()) || r;
  const clear = tip.cur.clear ? [...document.querySelectorAll(tip.cur.clear)].filter(shownRect).map((x) => x.getBoundingClientRect()) : [];
  // Keep it on the screen: inside the monitor's picture when it sits in its casing, else the window.
  const scr = document.body.classList.contains('cased') ? document.querySelector('.app')?.getBoundingClientRect() : null;
  const pad = scr ? 28 : 12; // clear of the tube's darker edges
  const tabs = document.querySelector('.ph-tabs')?.getBoundingClientRect(); // a phone's tab bar: never under the tip
  const L = (scr ? scr.left : 0) + pad, R = (scr ? scr.right : innerWidth) - pad, T = (scr ? scr.top : 0) + pad, B = Math.min(scr ? scr.bottom : innerHeight, tabs?.height ? tabs.top : Infinity) - 8;
  const cx = r.left + Math.min(r.width, 240) / 2, cy = r.top + r.height / 2;
  const fitX = (x) => Math.max(L, Math.min(R - w, x)), fitY = (y) => Math.max(T, Math.min(B - h, y));
  const spots = [
    [fitX(cx - w / 2), u.bottom + 14, 'below'], [fitX(cx - w / 2), u.top - h - 14, 'above'],
    [fitX(cx - w / 2), r.bottom + 14, 'below'], [fitX(cx - w / 2), r.top - h - 14, 'above'],
    [r.right + 14, fitY(cy - h / 2), 'right'], [r.left - w - 14, fitY(cy - h / 2), 'left'],
    [L, B - h, ''], [R - w, B - h, ''], [R - w, T, ''], [L, T, ''],
  ].map(([x, y, side]) => {
    const fits = x >= L - 1 && x + w <= R + 1 && y >= T - 1 && y + h <= B + 1;
    const b = { left: x, top: y, right: x + w, bottom: y + h };
    return { x, y, side, cost: (fits ? 0 : 1e9) + area(b, r) * 1000 + clear.reduce((n, c) => n + area(b, c), 0) * 10 + (u === r ? 0 : area(b, u)) };
  });
  const best = spots.reduce((a, b) => (b.cost < a.cost ? b : a));
  box.style.left = best.x / z + 'px';
  box.style.top = best.y / z + 'px';
  for (const c of ['above', 'right', 'left', 'free']) box.classList.toggle(c, best.side === c || (c === 'free' && !best.side));
  if (best.side === 'left' || best.side === 'right') box.style.setProperty('--arrow-y', Math.max(16, Math.min(h - 16, cy - best.y)) / z + 'px');
  else box.style.setProperty('--arrow', Math.max(16, Math.min(w - 16, cx - best.x)) / z + 'px');
}
// A fight ended under the docked first-fight tip: the steps you saw stay seen, so the next fight doesn't open on 1/5 again.
function fightTipOff() { hideTip(tip?.t.dock ? 'shown' : false); }
function hideTip(seen) {
  if (!tip) return;
  const kind = tip.kind;
  if (seen === 'shown') { for (const x of tip.t.steps ? tip.t.steps.slice(0, tip.step + 1) : [tip.t]) markSeen(campaign, x.id); save(); }
  else if (seen) { for (const id of [tip.t.id, ...(tip.t.covers || [])]) markSeen(campaign, id); save(); }
  else if (tip.t.steps && tip.step > 0) { for (const x of tip.t.steps.slice(0, tip.step)) markSeen(campaign, x.id); save(); } // steps you read stay read
  if (tip.paused && active(campaign) && campaign.encounter.paused) { campaign.encounter.paused = false; markDirty(); }
  document.querySelectorAll('.tip-target').forEach((x) => x.classList.remove('tip-target'));
  $('tip').hidden = true;
  $('tip').classList.remove('dock'); $('tip').style.width = '';
  tip = null;
  if (seen && kind === 'calm') calm.until = performance.now() + CALM_MS;
  tipWait = performance.now() + 700; // a breath before the next one
}
$('tip-ok').addEventListener('click', () => { advanceTip(); focusPrompt(); });
$('tip-off').addEventListener('click', () => { campaign.settings.tips = false; hideTip(true); notice('Tips off. Turn them back on on the System page.'); markDirty(); });
$('tip-skip').addEventListener('click', () => { skipTour(campaign); hideTip(false); save(); focusPrompt(); });
// A tour step you did (by a click or the prompt): it closes, and the next waits for its own thing.
function tourCheck() { if (tip?.t.done?.(campaign, tip.base)) hideTip(true); settleTips(campaign); } // a tour step, or a tip that waits for you (map-start)
addEventListener('resize', () => placeTip());
// Its thing moved without a render (the screen's power-on, a pan or zoom): place it again once the motion ends.
for (const ev of ['animationend', 'animationcancel', 'transitionend']) document.addEventListener(ev, (e) => { const t = tip && document.querySelector('.tip-target'); if (t && e.target.contains?.(t)) placeTip(); });

// A status lands: its chip shows big over the board, then flies into its place in the Status
// column (centre of the HUD). Only chips that weren't there a moment ago; same fight only.
let statusSeen = { fight: null, names: new Set() };
const statusFlying = new Set();
function flyStatuses(s) {
  const fight = s.encounter?.virus?.id;
  const chips = [...document.querySelectorAll('#hud .hud-status .st')];
  for (const c of chips) if (statusFlying.has(c.dataset.name)) c.style.visibility = 'hidden'; // still on its way
  const names = new Set(chips.map((c) => c.dataset.name));
  const fresh = statusSeen.fight === fight ? chips.filter((c) => !statusSeen.names.has(c.dataset.name)) : [];
  statusSeen = { fight, names };
  if (!fresh.length || !canMove()) return;
  const board = $('board')?.getBoundingClientRect();
  if (!board) return;
  fresh.forEach((chip, i) => {
    const to = chip.getBoundingClientRect();
    const fly = chip.cloneNode(true);
    fly.removeAttribute('tabindex'); fly.removeAttribute('title'); delete fly.dataset.tt;
    fly.classList.add('st-fly');
    Object.assign(fly.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px' });
    document.body.appendChild(fly);
    chip.style.visibility = 'hidden';
    statusFlying.add(chip.dataset.name);
    const dx = board.left + board.width / 2 - (to.left + to.width / 2), dy = board.top + board.height * 0.42 - (to.top + to.height / 2);
    const anim = fly.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(0.6)`, opacity: 0 },
      { transform: `translate(${dx}px, ${dy}px) scale(2.4)`, opacity: 1, offset: 0.18 },
      { transform: `translate(${dx}px, ${dy}px) scale(2.2)`, opacity: 1, offset: 0.5 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    ], { duration: 950, delay: i * 140, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'both' });
    anim.onfinish = () => { fly.remove(); statusFlying.delete(chip.dataset.name); const now = [...document.querySelectorAll('#hud .hud-status .st')].find((c) => c.dataset.name === chip.dataset.name); if (now) { now.style.visibility = ''; now.classList.add('st-land'); setTimeout(() => now.classList.remove('st-land'), 500); } };
  });
}

// A two-click confirm in progress: its button shows the question (re-applied after each redraw).
let confirmArm = null;
function showArmed() {
  if (!confirmArm || confirmArm.until < Date.now()) return;
  for (const b of document.querySelectorAll('[data-command][data-confirm]')) if (b.dataset.command === confirmArm.cmd) { b.textContent = confirmArm.ask; b.classList.add('armed'); }
}

// Who did it, to what: the actor's row lights in its side's colour and the target takes the mark.
// Your half of the cycle resolves the instant you press Enter: keep it lit long enough to see.
const hold = (key, ms) => { const e = campaign.encounter; if (e) Object.defineProperty(e, key, { value: Date.now() + ms, writable: true, configurable: true, enumerable: false }); setTimeout(() => { markDirty(); }, ms + 50); };
const holdYou = () => hold('_youUntil', 550), holdThem = () => hold('_themUntil', 300); // just long enough to see the hit land: then it's your move, and the board says so
// Marks outlive a board redraw: they're re-applied after each render until they expire.
let sideMarks = [];
function sideFx(from, to, side) {
  const until = performance.now() + (side === 'them' ? 1500 : 700);
  sideMarks = sideMarks.filter((m) => m.sel !== from && m.sel !== to);
  for (const sel of [from, to]) if (sel) sideMarks.push({ sel, side, until });
  applySideMarks();
}
function applySideMarks() {
  const now = performance.now();
  // The virus's marks go with its half: once it's your move, nothing of its stays lit.
  const theirs = active(campaign) && V.phaseOf(campaign) === 'them';
  sideMarks = sideMarks.filter((m) => m.until > now && (m.side !== 'them' || theirs));
  for (const el of document.querySelectorAll('.side-you:not(li), .side-them:not(li)')) if (!sideMarks.some((m) => el.matches(m.sel))) el.classList.remove('side-you', 'side-them');
  for (const m of sideMarks) document.querySelector(m.sel)?.classList.add('side-' + m.side);
}
// ---------- steps ----------
// A cycle plays out in turns: you (then each crewmate), then the virus, a beat apart (stepCycle in
// combat.mjs), so you can follow who did what. The virus's answer waits a little longer.
hooks.stepped = true;
installPrograms(); // routines.mjs: when the timer runs out, your program moves (Loadout → Program)
programUi = wireRoutines({ run: (t) => run(t), state: () => campaign, saved: () => { save(); markDirty(); }, openProgram: () => { loadoutTab = 'program'; go('loadout'); }, test: (body, k, lines) => startTestFight(body, k, lines), bench: (body) => benchSliced(body) });
const STEP_MS = { relaxed: 380, normal: 330, fast: 260 };
const VIRUS_BEAT = 4; // × a step: the virus's half (red) plays about 1.3 s before its first hit, not after it
let stepTimer = null;
function stepLoop() {
  const e = campaign.encounter;
  if (stepTimer || !active(campaign) || !e?.steps || e.paused) return;
  stepTimer = setTimeout(() => {
    stepTimer = null;
    const events = stepCycle(campaign);
    if (events.length) { react(events); save(); }
    markDirty();
  }, FLOW.on ? 140 : (STEP_MS[campaign.settings?.speed] || STEP_MS.normal) * (e.steps.after && !e.steps.due ? VIRUS_BEAT : 1)); // Flow: a quick play-out, so the track barely stops
}

// ---------- clock ----------
let last = performance.now();
let lastSecond = 0, wanderTick = 0;
// Traffic on the map (view.mjs trafficMarkup): mapmotion.mjs runs each dot on the graphics card, started as it's drawn.
watchPackets($('page-view'));
// Rig → House (house-view.mjs): drag a tile or a placed piece onto a spot (on the picker, a placed one is put away), or
// click it and then a spot. The piece lands centred on the pointer. Esc puts a piece in hand back where it was.
let hsDrag = null; // a press on a tile or a placed piece: { id, x, y, moved }
let hsDropAt = 0; // the click after a drop is the drop's own
const hsUnder = (x, y) => document.elementFromPoint(x, y)?.closest?.('.hs-in, .hs-pick') || null;
function houseAim(inEl, x) {
  const floor = inEl.dataset.hsFloor, r = inEl.getBoundingClientRect(), col = Math.floor(((x - r.left) / r.width) * HOUSE.widthOf(floor));
  return { floor, x: HOUSE.leftFor(houseUi.held, col, floor) };
}
function housePlace(inEl, x) {
  const at = houseAim(inEl, x);
  if (!HOUSE.fits(campaign, houseUi.held, at.floor, at.x)) { feel.add('nope', null); return false; }
  run(`house place ${houseUi.held} ${at.floor} ${at.x}`);
  return true;
}
function houseClick(e) {
  if (Date.now() - hsDropAt < 400) return true;
  const tile = e.target.closest('[data-hs-pick]');
  if (tile) {
    const id = tile.dataset.hsPick;
    if (houseUi.held === id && HOUSE.placedOf(campaign)[id]) run(`house store ${id}`);
    houseUi = { held: houseUi.held === id ? null : id, hover: null };
    markDirty(); return true;
  }
  const inEl = e.target.closest('.hs-in');
  if (houseUi.held && inEl) {
    if (housePlace(inEl, e.clientX)) houseUi = { held: null, hover: null };
    markDirty(); return true;
  }
  const piece = e.target.closest('[data-hs-piece]');
  if (piece && !houseUi.held) { houseUi = { held: piece.dataset.hsPiece, hover: null }; markDirty(); return true; }
  return false;
}
document.addEventListener('pointerdown', (e) => {
  if (module !== 'rig' || rigTab !== 'house' || e.button !== 0 || houseUi.held) return; // a piece in hand: a press is a click
  const el = e.target.closest?.('[data-hs-piece], button[data-hs-pick]');
  if (el) hsDrag = { id: el.dataset.hsPiece || el.dataset.hsPick, x: e.clientX, y: e.clientY, moved: false };
});
document.addEventListener('pointermove', (e) => {
  if (hsDrag && !hsDrag.moved && Math.hypot(e.clientX - hsDrag.x, e.clientY - hsDrag.y) > 5) { hsDrag.moved = true; houseUi = { held: hsDrag.id, hover: null }; ttHide(); markDirty(); }
  if (module !== 'rig' || rigTab !== 'house' || !houseUi.held) return;
  const u = hsUnder(e.clientX, e.clientY), inEl = u?.matches('.hs-in') ? u : null, at = inEl ? houseAim(inEl, e.clientX) : null, was = houseUi.hover;
  if (at?.floor === was?.floor && at?.x === was?.x) return;
  houseUi.hover = at; markDirty();
});
document.addEventListener('pointerup', (e) => {
  const d = hsDrag; hsDrag = null;
  if (!d?.moved) return;
  hsDropAt = Date.now();
  const u = hsUnder(e.clientX, e.clientY);
  if (u?.matches('.hs-in')) housePlace(u, e.clientX);
  else if (u?.matches('.hs-pick') && HOUSE.placedOf(campaign)[d.id]) run(`house store ${d.id}`);
  houseUi = { held: null, hover: null }; markDirty();
});
document.addEventListener('pointercancel', () => { if (hsDrag?.moved) { houseUi = { held: null, hover: null }; markDirty(); } hsDrag = null; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && module === 'rig' && houseUi.held) { houseUi = { held: null, hover: null }; markDirty(); } });
// Hovering a moving file: a card with what it is, following it along its route.
let pktHover = null;
function pktTipData(d) {
  if (d.dataset.tip) return JSON.parse(d.dataset.tip);
  const sh = shipOf(d); if (!sh) return null;
  const fa = FACTIONS[d.dataset.fa]?.short, fb = FACTIONS[d.dataset.fb]?.short;
  return { icon: sh.w, what: WARES[sh.w].name, n: sh.n, from: sh.back ? fb : fa, to: sh.back ? fa : fb, lo: sh.lo, hi: sh.hi };
}
function placePktTip() {
  if (!pktHover) return;
  const { d, el } = pktHover;
  if (!d.isConnected) return hidePktTip();
  requestAnimationFrame(placePktTip); // it follows the dot while you hover
  const data = pktTipData(d), key = JSON.stringify(data);
  if (key !== el.dataset.key) { el.innerHTML = V.packetTipMarkup(data); el.dataset.key = key; }
  const r = d.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.right + 10))}px`;
  el.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, r.top - h / 2))}px`;
}
function hidePktTip() { if (!pktHover) return; pktHover.el.remove(); pktHover = null; }
document.addEventListener('mouseover', (e) => {
  const d = e.target.closest?.('.map-svg .mpkt');
  if (!d) return;
  if (pktHover?.d === d) return;
  hidePktTip();
  const el = document.createElement('div'); el.className = 'pkt-tip'; document.body.append(el);
  pktHover = { d, el }; placePktTip();
});
document.addEventListener('mouseout', (e) => { if (pktHover && e.target.closest?.('.mpkt') === pktHover.d && !pktHover.d.contains(e.relatedTarget)) hidePktTip(); });
// What needs the tick every frame: a running fight, a render or a queued effect, the Tune window, co-op, a moment after
// any input. Otherwise it rests (wakeTick). A paused fight rests too: its bar, countdown, chips and closing check stand
// still, and whatever resumes it (an order, a tip closing, the Fight page coming back, the tab shown, the host's
// snapshot) comes with an input or markDirty().
function tickBusy(now) {
  return dirty || (now < awakeUntil && now - scrolledAt > SCROLL_QUIET) || (active(campaign) && !campaign.encounter.paused) || feel.pending() > 0 || attackQueue.length > 0 || attackHeld.length > 0
    || lu.pending() > 0 || !!scanner?.isOpen() || !!coop?.busy();
}
function frame(now) {
  loop = 0;
  if (demoUp) return; // the demo's end card: nothing runs behind it
  const delta = Math.min(1000, now - last);
  last = now;
  const wall = Date.now();
  if (realSave) {
    // A co-op guest: the fight's clock is the host's. Only the timer bar moves here, between the host's snapshots.
    const e = campaign.encounter;
    if (active(campaign) && !e.paused && !e.steps) e.elapsedMs = Math.min(cycleLength(campaign) - 1, (e.elapsedMs || 0) + delta);
  } else if (active(campaign)) {
    campaign.restAt = wall;
    const events = advance(campaign, wall < actHold || (!FLOW.on && (acking || buffered)) ? 0 : delta); // Flow: a press never stops the clock // a boss's act break holds the clock, and so does a press waiting to go in (else the cycle could end on auto-repeat and the press fire straight after it)
    if (events.length) { react(events); save(); }
  } else {
    // Resting between fights, plus any Self-healing filter, by the wall clock: a hidden tab or a closed
    // game (up to 8 hours) catches up.
    const away = Math.min(8 * 3600000, Math.max(0, wall - (campaign.restAt ?? wall)));
    campaign.restAt = wall;
    if (idleRegen(campaign, away)) { markDirty(); save(); }
  }
  if (!realSave) stepLoop();
  coop?.tick();
  const rendered = dirty; // a turn's render: its effects show in the next frame (feel.flush)
  if (dirty) { render(); LINE.keepCallouts(); tierClimb(); sweepConnect(); }
  else tickUi();
  chipTick();
  scanner?.tick(Date.now());
  lu.tick();
  paid.tick();
  phPops();
  feel.flush(rendered && module === 'combat');
  attackGo(); // the virus's strikes and sounds count from the same moment as its numbers
  checkTips(now);
  shell.caret();
  if (recalled) recallTick();
  if (now - lastSecond >= 1000) {
    lastSecond = now; shell.second(module); services(); leanCheck(now); dropCheck(now);
    if (peopleOn(campaign)) peopleUi(); // people move about (presence.mjs)
    channelUi(); // #net's latest line (channel.mjs)
    if (pruneComms(campaign)) { save(); markDirty(); } // handled comms clear out after 5 minutes
    // Unanswered alerts shake the pager every 10 s; a breach pings every 15 s.
    // The *On news*: no nag on a clock. An invasion halfway down its road is a new fact: its unseen line sweeps once
    // and a phone's lamp flashes.
    const inv = campaign.invasion;
    if (inv?.state === 'travel' && inv.left <= inv.total / 2 && halfOf !== inv.id) {
      if (inv.left > inv.total / 2 - 3000) { for (const p of document.querySelectorAll('.ping.threat.unseen:has(.pi-left)')) p.animate([{ opacity: 1, transform: 'translateX(-66.667%)' }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'none' }], { duration: 1100, easing: 'ease-in-out', pseudoElement: '::after' }); document.querySelector('#pager .led')?.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 500, easing: 'ease-out', iterations: 2 }); }
      halfOf = inv.id;
    }
    if (module === 'consortium') markDirty(); // its timers count down
    // Crewmates off on their own move every few seconds (run.mjs crewWander).
    if (campaign.run && ++wanderTick % 4 === 0 && Object.values(campaign.run.crew || {}).some((c) => c.link !== 'you')) { const ev = crewWander(campaign); if (ev.length) react(ev); save(); markDirty(); }
    // A wild server's reconnect countdown (rogue.mjs relockMs) ticks on its card.
    if ([campaign.zone, ...(campaign.locations || [])].some((l) => l && relockLeft(l, wall - 1000))) markDirty(); // one more render as it ends
    if (module === 'map' && (campaign.locations || []).some((l) => FP.offlineLeft(l.floorplan, wall - 1000))) markDirty(); // an offline server's reboot counts down on the map
  }
  if (loop) return; // something in this frame already woke it (a frame is asked for)
  if (tickBusy(performance.now())) { loop = 1; requestAnimationFrame(frame); return; }
  if (document.hidden) { loop = 3; return; }
  // Resting: the next look comes when something is due (the once-a-second work, the radio's schedule, the next tip
  // check), a quarter second at most.
  const t = performance.now(), wallNow = Date.now();
  const due = Math.min(250, ...[lastSecond + 1000 - t, (scanner?.due() ?? Infinity) - wallNow, tipWait - t].filter((d) => d > 0));
  loop = 2;
  restTimer = setTimeout(() => { if (loop !== 2) return; if (document.hidden) loop = 3; else frame(performance.now()); }, due);
}
for (const k of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'keyup', 'input', 'wheel', 'touchstart', 'focusin', 'resize']) addEventListener(k, () => wakeTick(true), { capture: true, passive: true });
addEventListener('scroll', () => { scrolledAt = performance.now(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wakeTick(true); });

// ---------- co-op (coop-ui.mjs, docs/coop.md) ----------
// Developer mode only for now. A guest's page swaps its live state for its view of the host's world while the host is
// on a run (coopShow), and back to its own save when the host is home or the session ends (coopHome).
function coopShow(view, events) {
  if (!view) { coopHome(); if (events.length) { react(events); save(); } return; }
  const first = !realSave;
  if (first) { realSave = campaign; ended = null; }
  campaign = view;
  if (events.length) react(events);
  const w = events.findLast((e) => e.type === 'warning' && !e.who);
  if (w) notice(w.message, true);
  if (first) go(active(campaign) ? 'combat' : 'rooms', true);
  else if (events.some((e) => e.type === 'engage') && active(campaign)) go('combat');
  else if (module === 'combat' && !campaign.encounter && !ended) go('rooms', true);
  save();
  markDirty();
}
function coopHome() {
  if (!realSave) return;
  campaign = realSave; realSave = null; ended = null;
  if (['combat', 'rooms', 'net'].includes(module)) go('map', true);
  markDirty();
}
coop = DEV ? createCoop({
  own,
  show: coopShow,
  home: coopHome,
  react: (events) => { react(events); save(); markDirty(); },
  notice: (text, bad = false) => notice(text, bad),
  dirty: () => { markDirty(); },
  ownCommand: (text) => { const ev = play(own(), text); react(ev); const w = ev.findLast((e) => e.type === 'warning'); notice(w ? w.message : ev.findLast((e) => e.type === 'info' || e.type === 'loadout')?.message || '', !!w); save(); markDirty(); },
}) : null;
if (DEV) Object.defineProperty(window, '__coop', { get: () => coop }); // dev only: the session, for tests

// ---------- wiring ----------
document.querySelector('.modules').addEventListener('click', (e) => {
  const b = e.target.closest('[data-module]');
  if (b) go(b.dataset.module);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && V.daemonUi.sel && document.querySelector('.dm-panel.open')) { V.daemonUi.sel = null; markDirty(); } }); // the Daemons tab's panel, where it closes
document.addEventListener('click', (e) => {
  if (!e.target.closest('#tip')) { const did = clickedTips(campaign, e.target); if (did.length) { if (tip && did.includes(tip.cur.id)) hideTip(true); save(); } } // you did what a tip teaches (tips.mjs seenBy)
  if (tip && !e.target.closest('#tip') && (e.target.closest(tip.cur.at) || (tip.cur.also && e.target.closest(tip.cur.also)))) advanceTip();
  if (e.target.closest('[data-spoils-go]')) { if (performance.now() < spoilsHold) return; if (ended) leaveFight(); else hideSpoils(); return; } // the first win's card holds till its beats are done
  if (e.target.closest('[data-gain-go]')) { hideGain(); return; }
  const gc = e.target.closest('[data-gain-cmd]');
  if (gc) { if (gc.classList.contains('rc-stamp') && !gc.closest('.stamped')) return stampFx(gc); run(gc.dataset.gainCmd); hideGain(); return; } // a takeover card's stamp (the *Then the part*), or Later
  const pick = e.target.closest('[data-mk-pick]');
  if (pick) { const w = pick.dataset.mkPick; setMkOrder(mkOrder?.w === w && mkOrder.f === hubSel ? null : { f: hubSel, w, side: w === 'salvage' || (campaign.materials?.[w] || 0) > 0 ? 'sell' : 'buy', n: 1 }); return; }
  const side = e.target.closest('[data-mk-side]');
  if (side && mkOrder) { setMkOrder({ ...mkOrder, side: side.dataset.mkSide, n: 1 }); return; }
  if (e.target.closest('.mk-go') && mkOrder) { const c = e.target.closest('.mk-go').dataset.command; setMkOrder({ ...mkOrder, n: 1 }); return run(c); }
  if (e.target.closest('.fp-scanbtn[aria-disabled="true"]')) return; // SCAN short of Integrity: a click on it never walks in
  const cmd = e.target.closest('[data-command]');
  if (cmd && !cmd.disabled) {
    // Irreversible buttons (scrapping good gear) ask with a second click.
    // Armed by command, not by element: a redraw (the map card ticks every second) keeps it armed.
    if (cmd.dataset.confirm && !(confirmArm?.cmd === cmd.dataset.command && confirmArm.until > Date.now())) {
      confirmArm = { cmd: cmd.dataset.command, until: Date.now() + 4000, label: cmd.innerHTML, ask: cmd.dataset.confirm };
      showArmed();
      setTimeout(() => { confirmArm = null; markDirty(); }, 4050);
      return;
    }
    confirmArm = null;
    if (cmd.classList.contains('ability') && !cmd.classList.contains('flee')) { $('command-input').value = cmd.dataset.command; focusPrompt(); return; } // Jack out goes at once
    return run(cmd.dataset.command);
  }
  if (e.target.closest('[data-rail-fold]')) { railShut = !railShut; try { localStorage.setItem('bb-rail-runners', railShut ? 'shut' : 'open'); } catch { /* storage unavailable */ } markDirty(); return; }
  if (e.target.closest('[data-runner-close]')) { mapRunner = null; runnerMode = 'runner'; markDirty(); return; }
  const ra = e.target.closest('[data-runners-at]');
  if (ra) { const at = ra.dataset.runnersAt; mapRunnersAt = mapRunnersAt === at ? null : at; mapRunner = null; runnerMode = 'runner'; markDirty(); return; } // a counted diamond: who's there, again to shut the list
  if (e.target.closest('[data-crowd-close]')) { mapRunnersAt = null; markDirty(); return; }
  const rh = e.target.closest('[data-runner-hire]');
  if (rh) { runnerMode = rh.dataset.runnerHire === '1' ? 'crew' : 'runner'; runnerPreset = 'rotation'; markDirty(); return; }
  const rp = e.target.closest('[data-runner-preset]');
  if (rp) { runnerPreset = rp.dataset.runnerPreset; markDirty(); return; }
  const rr = e.target.closest('[data-runner]');
  if (rr) { const h = rr.dataset.runner; mapRunner = mapRunner === h ? null : h; mapRunnersAt = null; runnerMode = 'runner'; const fl = mapRunner && runnerFloor(campaign, h); if (fl && fl <= (campaign.floors?.reached || 1)) mapFloor = fl; markDirty(); return; } // the Rail: pick a runner, again to drop them
  const loc = e.target.closest('[data-locate]');
  if (loc) { pendingLocate = loc.dataset.locate === '__sel' ? mapSel : loc.dataset.locate; mapList = false; mapSel = pendingLocate; mapPop = true; if (module !== 'map') go('map'); markDirty(); return; }
  const ml = e.target.closest('[data-maplist]');
  if (ml) { mapList = ml.dataset.maplist === '1'; markDirty(); return; }
  const ms = e.target.closest('[data-msort]');
  if (ms) { mapSort = ms.dataset.msort; markDirty(); return; }
  const mf = e.target.closest('[data-mapfilter]');
  if (mf) { mapFilter = mf.dataset.mapfilter === 'all' ? [] : [mf.dataset.mapfilter]; markDirty(); return; }
  const mv = e.target.closest('[data-mapview]');
  if (mv) { mapView = mv.dataset.mapview; mapSel = 'server'; feel.add('channel', null); markDirty(); return; }
  const fb = e.target.closest('button[data-floor]'); // a floor button (never <html>, which carries the screen effects' data-sfx-floor)
  if (fb) { const from = mapFloor; liftRide = module === 'map' && canMove() && Number(fb.dataset.floor) !== from ? { held: liftHold($('app')), from, to: Number(fb.dataset.floor) || 1 } : null; mapFloor = Number(fb.dataset.floor) || 1; mapSel = null; mapPop = false; mapList = false; mapZoom.k = 1; mapView = 'mine'; if (module !== 'map') go('map'); feel.add('channel', null, null, from !== mapFloor ? { voice: 'lift', from, to: mapFloor } : undefined); markDirty(); return; }
  if (e.target.closest('[data-leads]')) { leadsOpen = !leadsOpen; markDirty(); return; }
  const lt = e.target.closest('[data-ltab]');
  if (lt) { loadoutTab = lt.dataset.ltab; feel.add('channel', null); markDirty(); return; }
  const st = e.target.closest('[data-stab]'); // the Settings page's tabs (Settings, and Dev with ?dev)
  if (st) { systemTab = st.dataset.stab; feel.add('channel', null); markDirty(); return; }
  const rt = e.target.closest('[data-rtab]'); // the Rig page's tabs (view.mjs RIG_TABS)
  if (rt) { rigTab = rt.dataset.rtab; sawRig(campaign, rigTab); achUi.focus = null; houseUi = { held: null, hover: null }; feel.add('channel', null); markDirty(); return; }
  if (module === 'rig' && rigTab === 'house' && houseClick(e)) return;
  const csec = e.target.closest('[data-cs-sec]'); // a section on Rig → Casing's rail
  if (csec) { casingSec = csec.dataset.csSec; markDirty(); return; }
  const ac = e.target.closest('[data-ach-cat]'); // a category on the Achievements page
  if (ac) { achUi = { cat: ac.dataset.achCat, focus: null }; markDirty(); return; }
  // The Daemons tab (daemons-view.mjs): the party or the roster, a daemon for the panel (× clears it), a cycle's order.
  const dmn = e.target.closest('[data-dmn-view], [data-dmn-sel], [data-dmn-cycle]');
  if (dmn) {
    const d = dmn.dataset, ui = V.daemonUi;
    if (d.dmnView) ui.view = d.dmnView;
    else if (d.dmnSel !== undefined) ui.sel = d.dmnSel || null;
    else ui.cycle = Number(d.dmnCycle) || 1;
    feel.key('click'); markDirty(); return;
  }
  const snd = e.target.closest('[data-sound]');
  if (snd) { feel.preview(snd.dataset.sound); return; }
  // Settings' Sound card: a bus's mute key (Master is Sound, Music and Radio their switches; the rest in settings.mute).
  const mk = e.target.closest('[data-mute]');
  if (mk) {
    const id = mk.dataset.mute, st = campaign.settings;
    if (id === 'master') st.sound = !st.sound;
    else if (id === 'music') st.music = st.music === false;
    else if (id === 'radio') st.radio = st.radio === false;
    else st.mute = { ...(st.mute || {}), [id]: !st.mute?.[id] };
    feel.key('click'); save(); markDirty(); return;
  }
  // Cues: Sound, Flash and Buzz (view.mjs cuesOf); the program's cues run while any is on.
  const ck = e.target.closest('[data-cue-key]');
  if (ck) {
    const c = V.cuesOf(campaign), k = ck.dataset.cueKey;
    campaign.settings.cues = { ...c, [k]: !c[k] };
    command(campaign, `program cues ${Object.values(campaign.settings.cues).some(Boolean) ? 'on' : 'off'}`);
    feel.key('click'); save(); markDirty(); return;
  }
  const tog = e.target.closest('[data-toggle]');
  if (tog) { $(tog.dataset.toggle).click(); return; }
  const bk = e.target.closest('[data-backup]');
  if (bk) { e.preventDefault(); backupClick(bk.dataset.backup); return; }
  // Log sweep: light up an address (click again to clear), or filter the log.
  const flag = e.target.closest('[data-sweep-flag]');
  if (flag) {
    const a = flag.dataset.sweepFlag, f = V.sweepUi.flags;
    if (f.has(a)) f.delete(a); else f.set(a, [0, 1, 2].find((c) => ![...f.values()].includes(c)) ?? f.size % 3);
    feel.key('click'); markDirty(); return;
  }
  const stf = e.target.closest('[data-stash-filter]');
  if (stf) { V.stashUi.filter = stf.dataset.stashFilter; feel.key('click'); markDirty(); return; }
  const sts = e.target.closest('[data-stash-sort]');
  if (sts) { V.stashUi.sort = sts.dataset.stashSort; feel.key('click'); markDirty(); return; }
  const silk = e.target.closest('[data-silk-sel]'); // the protocol board's pick: a slot, whose kind the stash lists
  if (silk) {
    V.stashUi.sel = silk.dataset.silkSel;
    if (silk.dataset.silkKind) V.stashUi.filter = silk.dataset.silkKind; // a slot shows the stash everything that fits it
    feel.key('click'); markDirty(); return;
  }
  const sf = e.target.closest('[data-sweep-filter]');
  if (sf) { V.sweepUi.filter = sf.dataset.sweepFilter; feel.key('click'); markDirty(); return; }
  if (e.target.closest('[data-th-later]')) { thOffer.later = offerKey(); feel.key('click'); markDirty(); return; } // a thread's reward, put off (threads-view.mjs)
  if (e.target.closest('[data-th-offer]')) { thOffer.later = null; feel.key('click'); markDirty(); return; }
  const rm = e.target.closest('[data-rooms]');
  if (rm && !rm.disabled) { roomsClick(rm.dataset.rooms, rm.dataset.arg); return; }
  const direct = e.target.closest('[data-run]');
  if (direct) { run(direct.dataset.run); focusPrompt(); return; }
  const pre = e.target.closest('[data-prefill]');
  if (pre) {
    const v = pre.dataset.prefill;
    if (v.endsWith(' ')) { $('command-input').value = v; focusPrompt(); updateSuggestions(); } else run(v);
    return;
  }
  const ability = e.target.closest('[data-ability]');
  if (ability) { // tap a skill to pick it, tap it again to fire it (no keyboard needed)
    const cur = $('command-input').value.trim(), id = ability.dataset.ability;
    if (wordAbility(campaign, cur.split(' ')[0]) === id && !['command', 'schedule'].includes(ABILITIES[id]?.target)) { $('command-input').value = ''; return run(cur); }
    prepare(id); return phPicked();
  }
  const target = e.target.closest('[data-target]');
  if (target && !target.disabled) {
    const input = $('command-input');
    const [word] = input.value.trim().split(' ');
    // A skill picked: the click fires it at the part. Else the part is picked, for the next skill.
    if (active(campaign) && ['part', 'attack'].includes(ABILITIES[wordAbility(campaign, word)]?.target)) { selected = target.dataset.target; input.value = ''; run(`${word} ${partKey(campaign, part(campaign, selected))}`); phPicked(); focusPrompt(); markDirty(); return; }
    selected = selected === target.dataset.target ? null : target.dataset.target;
    if (selected && ABILITIES[wordAbility(campaign, word)] && ABILITIES[wordAbility(campaign, word)].target !== 'none') input.value = `${word} ${partKey(campaign, part(campaign, selected))}`;
    focusPrompt();
    markDirty();
    return;
  }
  if (e.target.closest('#ghost .g')) { const best = ghost.list[ghostSel]?.text || ghost.fix; if (best) takeGhost($('command-input'), best); focusPrompt(); return; }
  const sug = e.target.closest('[data-suggestion]');
  if (sug) { $('command-input').value = sug.dataset.suggestion + (ABILITIES[sug.dataset.suggestion]?.target === 'part' ? ' ' : ''); updateSuggestions(); focusPrompt(); return; }
  const arch = e.target.closest('[data-arch]');
  if (arch) { archView = arch.dataset.arch; markDirty(); return; } // (its tip is seen by the click: tips.mjs seenBy)
  // A found server's Connect: ask (its card shows the memory it takes), then yes or cancel.
  const ask = e.target.closest('[data-mem-ask]');
  if (ask) { V.setMemAsk(ask.dataset.memAsk); markDirty(); return; }
  const yes = e.target.closest('[data-mem-yes]');
  if (yes) { const id = yes.dataset.memYes; V.setMemAsk(null); memYes = id; run('connect ' + id); memYes = null; markDirty(); return; }
  if (e.target.closest('[data-mem-no]')) { V.setMemAsk(null); markDirty(); return; }
  const node = e.target.closest('[data-select]');
  if (node) { if (node.dataset.select !== mapSel) V.setMemAsk(null); mapSel = node.dataset.select; mapPop = true; markDirty(); return; }
  // Clicking away (empty map, or the card's ×) closes the card and clears the selection too.
  if (e.target.closest('[data-map-pop-close]') || (e.target.closest('.map-svg') && !e.target.closest('.mnode'))) { if (mapPop || mapSel) { mapPop = false; mapSel = null; V.setMemAsk(null); markDirty(); } }
  const mail = e.target.closest('[data-mail]');
  if (mail) {
    mailSel = mail.dataset.mail;
    // A contract opens its letter too: reading one reads the other.
    const letter = mailSel[0] === 'l' ? mailSel.slice(1) : campaign.mail?.list?.find((m) => m.job === Number(mailSel.slice(1)))?.id;
    if (letter != null) { command(campaign, 'mail read ' + letter); save(); }
    markDirty();
  }
});

// Input grace (keysfx.mjs tooSoon): a card that waits for Enter (a scene, its number keys) takes none for its first
// PACE.grace ms, and a held Enter's repeats never close one, so mashing through a fight can't skip what comes up after
// it unseen. Esc and clicks close a card at once.
const shownAt = new WeakMap();
{ const watch = new MutationObserver((ms) => { for (const m of ms) if (!m.target.hidden) shownAt.set(m.target, performance.now()); });
  for (const id of ['tip', 'gain', 'spoils', 'levelup', 'scene', 'jr-find', 'rf-find', 'fin-find']) if ($(id)) watch.observe($(id), { attributes: true, attributeFilter: ['hidden'] }); }
let enterRepeat = false;
addEventListener('keydown', (e) => { if (e.key === 'Enter') enterRepeat = e.repeat; }, true);
addEventListener('keyup', (e) => { if (e.key === 'Enter') enterRepeat = false; }, true);
const tooSoon = (id, e = null) => graceOn(performance.now(), shownAt.get($(id)), e ? e.repeat : enterRepeat);
$('command-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('command-input');
  let value = suggestionIndex >= 0 ? suggestionList[suggestionIndex] : input.value;
  if (module === 'combat' && ended && !active(campaign) && ABILITIES[wordAbility(campaign, value.trim().split(/\s+/)[0])]) value = ''; // a skill on the spoils screen: a plain Enter
  input.value = '';
  $('suggestions').hidden = true;
  if (gainOpen() && tooSoon('gain') && !value.trim()) return; // (input grace)
  if (gainOpen() && !tooSoon('gain')) hideGain(); // the Banked card goes with the next Enter, whatever it carries
  if (!value.trim()) {
    if (tip) { if (!tooSoon('tip')) advanceTip(); return; } // Enter moves a tip on (or closes it) first
    if (!active(campaign) && lu.showing()) { if (!tooSoon('levelup')) lu.dismiss(); return; } // the level-up goes with an empty Enter
    // Empty Enter in a fight: stop waiting and resolve this cycle now.
    if (realSave) return; // a co-op guest: the cycle turns when everyone's in, or on the host's timer
    if (active(campaign) && !campaign.encounter.paused) { if (turnLocked()) return bufferPress(''); react(turnNow(true)); save(); markDirty(); }
    else if (module === 'combat' && ended && !$('spoils').hidden && !tooSoon('spoils') && performance.now() >= spoilsLanded && performance.now() - endedAt > 1200 && performance.now() >= spoilsHold) leaveFight();
    return;
  }
  if (/^(connect|mail)\b/.test(value.trim().toLowerCase()) || (active(campaign) && isOrder(value.trim().toLowerCase()))) LINE.exec(input, value.trim()); // the *Exec*: a teal read along the line
  run(value, false, true);
});

$('command-input').addEventListener('input', () => { ghostCyc = null; updateSuggestions(); });
// A room won beside a runner: their Tier bar climbs from what it was, once (runners-view.mjs tierBar climb): it fills,
// the tier's name rolls over to the next, and it fills again from empty.
let tierDone = null;
function tierClimb() {
  const el = document.querySelector('#fp-pop .rc-tier[data-climb]');
  if (!el || el.dataset.climb === tierDone) return;
  tierDone = el.dataset.climb;
  if (!canMove()) return;
  const a = RUN.tierOf(+el.dataset.from), b = RUN.tierOf(+el.dataset.to), bar = el.querySelector('.rc-tierbar'), nm = el.querySelector('.nm'), next = el.querySelector('small');
  const fill = bar.firstElementChild, set = (f) => bar.style.setProperty('--f', f);
  fill.style.transition = 'none'; set(a.f); nm.firstElementChild.textContent = a.name; next.textContent = a.next || '';
  const at = (ms, fn) => setTimeout(() => { if (el.isConnected) fn(); }, ms);
  at(500, () => { fill.style.transition = ''; set(b.i > a.i ? 1 : b.f); });
  if (b.i > a.i) {
    at(1600, () => { const old = nm.firstElementChild; old.classList.add('out'); nm.insertAdjacentHTML('beforeend', `<b class="in">${V.esc(b.name)}</b>`); next.textContent = b.next || ''; feel.say('ack'); at(420, () => old.remove()); });
    at(2050, () => { fill.style.transition = 'none'; set(0); });
    at(2250, () => { fill.style.transition = ''; set(b.f); });
  }
}
// ls's tags go with a pan or a zoom of the map (they'd stand where the rooms were).
for (const ev of ['pointerdown', 'wheel']) document.addEventListener(ev, (e) => { if (e.target.closest?.('.fp-scroll')) LINE.clearCallouts(); }, { passive: true, capture: true });
// The Ghost's keys: Tab (or → at the line's end) takes the best completion, or a typo's fix; with a column up, Tab and
// ↑ ↓ walk it. A reply's fix (Did you mean …?) is Tab's on an empty line.
function ghostKey(input, e) {
  if (!ghostOn(shown(), campaign.run && !active(campaign))) return false;
  if (!['Tab', 'ArrowUp', 'ArrowDown', 'Shift'].includes(e.key)) ghostCyc = null;
  const v = input.value, atEnd = input.selectionStart === v.length;
  if (e.key === 'Tab' && !v) { const fix = document.querySelector('#reply .ln:not(.old) .fix'); if (fix) { e.preventDefault(); takeGhost(input, fix.dataset.prefill); return true; } return false; }
  if (['Tab', 'ArrowUp', 'ArrowDown'].includes(e.key) && (ghostCyc || ghost.list.length > 1) && (e.key === 'Tab' || historyIndex < 0)) {
    e.preventDefault();
    if (!ghostCyc) { ghostCyc = ghost; ghostSel = e.key === 'ArrowUp' ? ghostCyc.list.length - 1 : 0; } else ghostSel = (ghostSel + (e.shiftKey || e.key === 'ArrowUp' ? -1 : 1) + ghostCyc.list.length) % ghostCyc.list.length;
    feel.key('tab'); input.value = ghostCyc.list[ghostSel].text; LINE.drawGhost(input, ghostCyc, ghostSel);
    return true;
  }
  if (e.key === 'Tab' || (e.key === 'ArrowRight' && atEnd && v)) {
    const best = ghost.list[ghostSel]?.text || ghost.fix;
    if (best) { e.preventDefault(); takeGhost(input, best); return true; }
    if (e.key === 'Tab') { e.preventDefault(); return true; }
  }
  return false;
}
// ↑ recall (the *Dim*): a recalled command whose key is cooling reads grey, its cooldown in cycles counting down after
// it; it brightens when the key is back. Only while the recalled line is on the prompt.
let recalled = null;
function recallTick() {
  const input = $('command-input'), form = $('command-form');
  let n = 0;
  if (input.value === recalled?.text && active(campaign)) { const id = toIntent(campaign, input.value.split(';')[0].trim(), false).ability; n = id ? readyIn(campaign, id) : 0; }
  if (input.value !== recalled?.text) recalled = null;
  if (n === (recalled?.n ?? 0) && (recalled || !form.classList.contains('cooling'))) return;
  if (recalled) recalled.n = n;
  form.classList.toggle('cooling', n > 0);
  let el = $('recall-cd');
  if (n > 0) {
    if (!el) { el = Object.assign(document.createElement('span'), { id: 'recall-cd', className: 'recall-cd' }); el.innerHTML = '<span class="pad"></span><b></b>'; input.closest('.input-wrap').append(el); }
    el.firstChild.textContent = input.value; el.lastChild.textContent = n; el.title = `Cooling: ready in ${n} ${n === 1 ? 'cycle' : 'cycles'}.`;
  } else el?.remove();
}
function takeGhost(input, text) { ghostCyc = null; feel.key('tab'); input.value = text; updateSuggestions(); }
$('command-input').addEventListener('keydown', (e) => {
  const input = e.currentTarget;
  if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') feel.key(e.key === 'Enter' ? 'enter' : e.key === 'Backspace' ? 'back' : 'char');
  // In a fight, ] and [ on an empty line cycle your target through the living parts (WoW's Tab targeting).
  if ((e.key === ']' || e.key === '[') && active(campaign) && !input.value.trim()) {
    e.preventDefault();
    const ids = campaign.encounter.virus.parts.filter((p) => p.integrity > 0).map((p) => p.id);
    if (!ids.length) return;
    const i = ids.indexOf(selected);
    selected = ids[(i + (e.key === ']' ? 1 : -1) + ids.length) % ids.length];
    markDirty();
    return;
  }
  if ((e.key === 'Tab' || ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && historyIndex < 0)) && aimStep(input, e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey) ? -1 : 1)) { e.preventDefault(); return; }
  if (ghostKey(input, e)) return;
  if (e.key === 'Tab') {
    if (!suggestionList.length) return;
    e.preventDefault();
    suggestionIndex = (suggestionIndex + (e.shiftKey ? -1 : 1) + suggestionList.length) % suggestionList.length;
    input.value = suggestionList[suggestionIndex];
    const pick = suggestionList;
    const keep = suggestionIndex;
    $('suggestions').innerHTML = pick.map((x, i) => `<button type="button" role="option" data-suggestion="${V.esc(x)}" aria-selected="${i === keep}">${V.esc(x)}</button>`).join('');
    suggestionIndex = -1;
    suggestionList = pick;
    suggestionIndex = keep;
    previewAim(shown(), input.value); // a completed command previews too
    return;
  }
  if (suggestionIndex >= 0 && e.key !== 'Enter') suggestionIndex = -1;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    if (!history.length) return;
    e.preventDefault();
    historyIndex = Math.max(-1, Math.min(history.length - 1, historyIndex + (e.key === 'ArrowUp' ? 1 : -1)));
    input.value = historyIndex < 0 ? '' : history[historyIndex];
    recalled = { text: input.value, n: -1 }; recallTick(); // ↑ recall: a cooling command greys, its cooldown after it
    $('suggestions').hidden = true;
    previewAim(shown(), input.value);
    return;
  }
  if (e.key === 'Escape') { if (tip && !input.value) { hideTip(true); return; } input.value = ''; updateSuggestions(); $('suggestions').hidden = true; return; }
  if (/^[0-9-]$/.test(e.key) && keyMap(shown())[e.key] && (!input.value.trim() || armedSkill(input.value))) { // 1 Spike, 2–9 and 0 your skills, - SIGINT
    e.preventDefault();
    if (!armedKey(input, keyMap(shown())[e.key])) prepare(keyMap(shown())[e.key]);
  }
});

$('sound').addEventListener('click', () => { campaign.settings.sound = !campaign.settings.sound; save(); markDirty(); });
// Fullscreen: the whole page, browser hidden. Only where it's allowed (not an iPhone, or a frame that forbids it).
if (document.fullscreenEnabled) {
  const fs = $('fullscreen');
  fs.hidden = false;
  fs.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}));
  document.addEventListener('fullscreenchange', () => fs.setAttribute('aria-pressed', String(!!document.fullscreenElement)));
}
$('speed').addEventListener('click', () => {
  const order = ['relaxed', 'normal', 'fast'];
  const next = order[(order.indexOf(campaign.settings.speed || 'normal') + 1) % order.length];
  react(command(campaign, 'speed ' + next));
  save(); markDirty();
});

// The benchmark (routines.mjs benchRun) in slices of about 30 ms, its bar filling between them, so the page never freezes.
function benchSliced(body) {
  if (benching.body) return;
  if (!benchable(body)) return notice(`${bodyName(body)} can't be benchmarked.`, true);
  if (active(campaign)) return notice(BENCH_BUSY, true);
  const b = programBench(campaign, body);
  Object.assign(benching, { body, at: 0, n: b.n });
  markDirty();
  const slice = () => {
    const end = performance.now() + 30;
    while (performance.now() < end && b.step());
    benching.at = b.at();
    if (!b.done()) { markDirty(); setTimeout(slice, 0); return; }
    const r = routineFor(campaign, body).bench = b.result();
    routineFor(campaign, body).benchRot = (() => { const x = programBench(campaign, body, b.n, []); while (x.step()); return x.result(); })(); // the ledger's other row: my moves alone
    Object.assign(benching, { body: null, at: 0, n: 0 });
    notice(`Benchmark, ${bodyName(body)} ×${r.n}: won ${r.wins}, ${r.cycles} cycles to kill, ${r.lost}% Integrity lost${r.asked ? `, ${r.asked} left a part to you` : ''}.`);
    save(); markDirty();
  };
  setTimeout(slice, 0);
}
// Test (routines.mjs startTest): a practice fight against a mob of the virus, on the real fight screen, on a copy of the
// save. The real save waits in testHold, and save() writes only it: nothing the test gives or takes is kept, and a
// reload puts you back. It ends on a small card (Again, Back to the program); Esc or the board's Stop leaves at once.
function startTestFight(body, k = 0, lines = null) {
  const real = testHold || campaign;
  if (active(real)) return notice(TEST_BUSY, true);
  programUi?.flush();
  const c = startTest(real, body, k, lines);
  if (!c) return notice(`${bodyName(body)} has no practice fight.`, true);
  testHold = real; campaign = c; ended = null; hideSpoils();
  go('combat');
  react(c.logs.slice());
  markDirty();
}
function endTest(again = false) {
  if (!testHold) return;
  const tr = testTrace(campaign), T = campaign.encounter?.test;
  campaign = testHold; testHold = null; ended = null; hideSpoils();
  if (again && T) return startTestFight(T.body, T.k, T.lines || null);
  loadoutTab = 'program'; go('loadout');
  if (T && !T.lines) programUi?.tested(T.body, tr); // a found routine's test leaves your lines' verdicts alone
  markDirty();
}
function testCard() {
  const el = $('spoils');
  el.innerHTML = testCardMarkup(testTrace(campaign));
  el.hidden = false;
  document.body.classList.add('fight-over');
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && testHold && module === 'combat' && !e.defaultPrevented) { e.preventDefault(); endTest(); } });
document.addEventListener('click', (e) => { const a = e.target.closest?.('[data-test-again]'); if (a) { endTest(true); return; } if (e.target.closest?.('[data-test-back]')) endTest(); });
// A hidden tab: your program's fight plays on (docs/routines.md: you can look away), on a timer a hidden tab still runs
// (about once a second, the clock catching up each time). A fight that's yours (a boss) pauses, as any fight did.
function awayPlays() { return !realSave && programLive(campaign) && active(campaign) && !wholeFight(campaign); } // hoisted: go() asks it before this line runs
let awayTimer = 0, awayLast = 0;
function awayStep() {
  awayTimer = 0;
  if (!document.hidden || !active(campaign) || campaign.encounter.paused) return;
  if (!awayPlays()) { command(campaign, 'pause'); campaign.encounter.autoPaused = true; save(); return; }
  const now = performance.now(), events = [];
  let left = Math.min(60000, now - awayLast);
  awayLast = now;
  for (let k = 0; k < 40 && active(campaign) && !campaign.encounter.paused; k++) {
    for (let j = 0; j < 50 && active(campaign) && campaign.encounter.steps; j++) events.push(...stepCycle(campaign)); // a cycle's beats, at once
    if (left <= 0 || !active(campaign)) break;
    const d = Math.min(left, Math.max(1, cycleLength(campaign) - (campaign.encounter.elapsedMs || 0)));
    left -= d;
    events.push(...advance(campaign, d));
  }
  if (events.length) { react(events); save(); markDirty(); }
  if (active(campaign) && !campaign.encounter.paused) awayTimer = setTimeout(awayStep, 1000);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && awayPlays() && !campaign.encounter.paused && !coop?.live()) { clearTimeout(awayTimer); awayLast = performance.now(); awayTimer = setTimeout(awayStep, 1000); return; }
  if (document.hidden && active(campaign) && !campaign.encounter.paused && !coop?.live()) { // (a shared fight runs on)
    command(campaign, 'pause');
    campaign.encounter.autoPaused = true; // coming back to the Fight tab (or any order) resumes it
    save();
    markDirty();
  }
});

// ---------- the pager ----------
// World events land on the pager (comms.mjs); pager.mjs sorts them into pages (something to act on) and news. The
// tray on the top bar is a lamp and one icon per page; tap one to do its thing. A new page chirps (only a threat
// mid-fight); news only goes on the list. The lamp opens Comms: the pages with their buttons, the news folded.
let commsOpen = false;
// The event a comms entry came from (logComms keeps no link): the same message.
const comLine = (c, e) => c.text && e.message && (e.message === c.text || e.message.endsWith(c.text) || e.message.includes(c.text));
function pagerReact(events) {
  const seq0 = campaign.commsSeq || 0;
  const added = logComms(campaign, events).filter(PG.isPage).filter((c) => !(c.label === 'Invasion' && c.from === 'HOME')); // an invasion's pages are heard as the *Wire* (react)
  for (const c of commsOf(campaign).filter((x) => x.id > seq0)) { const e = events.find((x) => comLine(c, x)); const d = e && payLine(payOf(campaign, e, events)); if (d) c.pay = d; } // the *Count up*'s Log lines (paid.mjs): a glyph each kind, a short sentence, the Plate's chips
  if (!added.length) { save(); return; }
  const alert = added.some((c) => c.alert);
  const fighting = active(campaign) && module === 'combat';
  const own = added.map(pageVoice).filter(Boolean);
  const wait = events.some((e) => ['world-event', 'victory', 'contract-done'].includes(e.type)) ? BEAT : 0; // the threat, the win, the Coins first
  if (alert || (!fighting && added.some((c) => c.beep && !pageVoice(c)))) feel.add('pager', pingTarget(), null, { alert, wait });
  else if (own.length && !fighting) feel.add('pager', pingTarget(), null, { voice: own.includes('news') ? 'news' : own[0], wait });
  else if (fighting && added.some((c) => c.kind === 'ready')) feel.say('news', {}, wait); // quiet enough to play in a fight
  save();
}
// The tell's heartbeat (cues.mjs TELL, the Carrier): an announced charge, seal or cast beats as it locks on (IN 3), on
// each turn to it (IN 2 one beat, IN 1 two, NOW two closer), on its NOW turn races 1.5 s from a second after it (raceAfter: the Draw back), cut by your next order, lands with it or
// lets go when you call it off. Every other warning keeps the prewarn.
const tellKind = new Map(); // a tell's id → its kind, from its telegraph
let tellRace = null; // { id, cut }: the race now running
const heartOf = (e) => { if (e.window || e.clocks || !TELL_KINDS.includes(e.kind)) return undefined; tellKind.set(e.tell, e.kind); return { voice: 'tell', phase: 'announce', kind: e.kind }; };
// The Draw back's race: on a tell's NOW turn the Carrier races 1.5 s from a second after the turn (the turn's two beats
// first), with the prewarn; your next order cuts it.
const RACE = { at: 1000, dur: 1500 };
function raceAfter() {
  const s = campaign;
  if (!active(s) || s.encounter.paused) return;
  const t = tellIntents(s, 1).find((x) => x.col === 0 && TELL_KINDS.includes(x.tell));
  if (!t) return;
  const left = cycleLength(s) - s.encounter.elapsedMs, d = Math.min(RACE.dur, left - RACE.at - 100);
  if (d < 500) return;
  const h = feel.tell({ phase: 'windup', kind: t.tell, dur: d / 1000 }, RACE.at);
  tellRace = h ? { id: t.id, cut: () => h.cut() } : null;
  if (h) setTimeout(() => { if (tellRace?.id !== t.id || !active(campaign)) return; feel.mute(true); feel.add('prewarn', '.board .intent.now'); feel.flush(); }, RACE.at);
}
function tellBeats(events, delay) {
  const turn = events.find((e) => e.type === 'resolved'), told = new Set(events.filter((e) => e.type === 'telegraph').map((e) => e.tell));
  if (turn && tellRace) { tellRace.cut(); tellRace = null; } // your order cuts the race
  if (turn && active(campaign)) setTimeout(raceAfter, 0);
  if (turn && active(campaign)) for (const x of tellIntents(campaign, 3)) if (TELL_KINDS.includes(x.tell) && !told.has(x.id)) feel.tell({ phase: 'turn', kind: x.tell, left: x.col }, delay(turn));
  const done = new Set();
  for (const e of events) {
    const kind = e.tell != null && tellKind.get(e.tell);
    if (!kind || done.has(e.tell) || !(e.answered || e.missed || (e.type === 'server-hit' && e.tell))) continue;
    done.add(e.tell);
    if (e.answered) { if (tellRace?.id === e.tell) tellRace.cut(); feel.tell({ phase: 'off', kind }, delay(e)); } // called off: the carrier lets go
    else feel.tell({ phase: 'land', kind }, delay(e)); // it lands: the beat once more, under the landing
    if (tellRace?.id === e.tell) tellRace = null;
  }
}
// NO CARRIER's static (cues.mjs, the Snow): it comes up after the board's hold and narrows as the static clears.
function snow(after = 0) { const t = campaign.settings.motion !== false ? NC : NC.still; feel.say('static', { clear: (t.clear - t.hold) / 1000, gone: (t.done - t.hold) / 1000 }, after + t.hold); }
// The sound map's moments with no event of their own (docs/sound-map.md):
// a kill that moves a contract on (1/3 to 2/3): Ack. Ready has its own page.
let contractGot = null;
function contractTick(events) {
  const got = openContracts(campaign).reduce((n, j) => n + (j.got || 0), 0);
  if (contractGot != null && got > contractGot && !events.some((e) => e.type === 'contract-ready')) feel.add('ack', null);
  contractGot = got;
}
// an ability's mastery tier reached in a fight, at its end (once the spoils are up): tier 2 New, tier 3 Earned.
let masteryWas = null;
const masteryNow = () => Object.fromEntries(masteryList(classOf(campaign)).map((id) => [id, earnedTier(campaign, classOf(campaign), id)]));
function masteryTick() {
  const was = masteryWas, now = masteryNow();
  masteryWas = now;
  if (!was || !MASTERY.on) return;
  const up = Object.keys(now).map((id) => (now[id] > (was[id] ?? now[id]) ? now[id] : 0)), top = Math.max(0, ...up);
  if (top >= 2) { feel.beat(2600); feel.add(top >= 3 ? 'earned' : 'fresh', null); feel.beat(0); }
}
// the server's lock ends after a disconnect: Mend, once.
let relockAt = 0;
function relockTick(now) { if (relockAt && now >= relockAt) { relockAt = 0; feel.add('mend', null); } }
// A page with a voice of its own (docs/sound-map.md): a letter and a contract ready are News, an offer (one comes about
// every two minutes) News a step quieter. The rest keep the pager's chirp.
const pageVoice = (c) => (c.kind === 'ready' || (c.kind === 'mail' && c.label === 'Mail') ? 'news' : c.kind === 'offer' ? 'news-quiet' : null);
// One tap on a page: its command, or where it is (pager.mjs actOf). Going there handles it; a command leaves it up
// until what it asked for is done (the contract delivered, the courier caught).
// A page that takes on a task (an offer, a world event's fight) shows its quest first, with Take and Cancel
// (pager-view.mjs askMarkup); sure: its Take.
let pgAsk = null;
function pagerAct(id, sure = false) {
  const c = commsOf(campaign).find((x) => x.id === id), a = c && PG.actOf(campaign, c);
  pgAsk = null;
  if (!a) return;
  c.seen = true;
  setComms(false);
  if (!sure && PG.askOf(campaign, c)) { pgAsk = id; markDirty(); return; }
  if (a.go) { markDone(campaign, id); save(); goTo(a.go); } else { save(); run(a.cmd); }
  markDirty();
}
function renderAsk() {
  const el = $('pg-ask'), c = pgAsk != null && commsOf(campaign).find((x) => x.id === pgAsk);
  if (!c || !PG.askOf(campaign, c)) pgAsk = null;
  el.hidden = pgAsk == null;
  if (pgAsk != null) put('pg-ask', PGV.askMarkup(campaign, c)); else if (cache.get('pg-ask')) { cache.delete('pg-ask'); el.innerHTML = ''; }
}
$('pg-ask').addEventListener('click', (e) => {
  if (e.target.closest('[data-ask-yes]')) { e.stopPropagation(); return pagerAct(pgAsk, true); }
  if (e.target.closest('[data-ask-no]') || e.target === e.currentTarget) { e.stopPropagation(); pgAsk = null; markDirty(); return; }
  if (e.target.closest('[data-command]')) { pgAsk = null; markDirty(); } // the event card's own tile: it runs, and the quest goes
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pgAsk != null) { pgAsk = null; markDirty(); e.stopImmediatePropagation(); } }, true);
// A desktop has no tray: the ping log (pings.mjs) is in the map's left rail, and above the prompt off the Map page (in
// a fight, threats only). A phone keeps the lamp in its strip and Comms.
const pingTarget = () => (F.isPhone() ? '#pager' : '.pings');
function pagerUi() {
  renderAsk();
  const phone = F.isPhone();
  $('pager').hidden = !phone;
  put('pager', phone ? PGV.lampMarkup(campaign) : '');
  put('pings', phone || (module === 'map' && mapView === 'mine') ? '' : PI.pingsMarkup(campaign, Date.now(), module === 'combat' ? { only: (c) => PG.classOf(c) === 'threat' } : {}));
  $('pager').setAttribute('aria-expanded', String(commsOpen));
  $('comms').hidden = !commsOpen;
  if (commsOpen) put('comms', PGV.inboxMarkup(campaign, Date.now()));
}
// A plain ping's fade runs from when it came in, so a redraw picks it up where it was.
// Its arrival (pings.css: the slide, the flare, the sweep) runs from then too, so a redraw never plays it again.
function pingFades() {
  const now = Date.now();
  for (const el of document.querySelectorAll('.ping[data-t] > :is(.pi-in, .pi-eye)')) if (!el.style.animationDelay) el.style.animationDelay = `${Number(el.parentElement.dataset.t) - now}ms`;
  for (const el of document.querySelectorAll('.ping[data-at]')) if (!el.style.getPropertyValue('--since')) el.style.setProperty('--since', `${Math.min(0, Number(el.dataset.at) - now)}ms`);
}
// A newer build (update.mjs): halcyon-mdm's transmission (it waits out a fight like any other) and the log's line.
// Restarting saves first (pagehide).
function restartIntoUpdate() { save(); location.reload(); }
watchUpdate(() => { SC.replay(campaign, 'update'); markDirty(); });
document.addEventListener('click', (e) => { if (e.target.closest('[data-update]')) { e.stopPropagation(); restartIntoUpdate(); } }, true);
// A click on a ping: the page's thing (pagerAct), or where a line of news happened.
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ping]');
  if (!b) return;
  e.stopPropagation();
  const id = Number(b.dataset.ping), c = commsOf(campaign).find((x) => x.id === id);
  if (!c) return;
  if (PG.actOf(campaign, c)) return pagerAct(id);
  if (c.go) { c.seen = true; markDone(campaign, id); save(); goTo(c.go); markDirty(); }
}, true);
// Hovering a ping is seeing it: the nag stops.
document.addEventListener('pointerover', (e) => {
  const b = e.target.closest?.('[data-ping]'), c = b && commsOf(campaign).find((x) => x.id === Number(b.dataset.ping));
  if (c && !c.seen) { c.seen = true; save(); }
});
// ---------- the phone's shell (docs/phone-plan.md P1: form.mjs, phone-shell.mjs, sheet.mjs, phone.css) ----------
// The tab bar at the bottom, More in the one sheet, the prompt behind >_, tap for info, a long press for a button's card.
let phMore = false, phMoreHtml = '';
const phFight = () => module === 'combat' && !!shown().encounter;
function phoneUi() {
  const on = F.isPhone();
  document.body.classList.toggle('ph-fight', on && phFight()); // a fight: no top strip (its HUD takes the top)
  document.body.classList.toggle('ph-rooms', on && module === 'rooms' && !!campaign.rooms && !phFight()); // a server's rooms: its one-line header is the strip
  document.body.classList.toggle('ph-map', on && module === 'map'); // the map: full bleed
  if (!on) { if (phMore) closeSheet(); return; }
  const unread = (campaign.mail?.list || []).filter((m) => !m.read).length, due = openContracts(campaign).filter((c) => ready(campaign, c)).length;
  const counts = { mail: unread, ready: due, loadout: 0, consortium: !$('tab-consortium').hidden ? Number($('con-count').textContent) || 0 : 0 };
  put('ph-tabs', PH.tabBarMarkup(campaign, { module, active: active(campaign), counts, moreOpen: phMore }));
  if (phMore) { const html = phMoreMarkup(); if (html !== phMoreHtml) { phMoreHtml = html; const b = sheetBody(); if (b) b.innerHTML = html; } }
  phListDraw();
}
function phMoreMarkup() {
  const h = hackerOf(campaign);
  return PH.moreMarkup(campaign, { who: { handle: campaign.profile?.handle || 'rookie', cls: V.className(classOf(campaign)), level: h.level, xp: h.level >= LOADOUT.maxLevel ? 1 : h.xp / V.xpNeeded(h.level) }, consortium: !$('tab-consortium').hidden, count: Number($('con-count').textContent) || 0, people: !$('people').hidden, pager: document.body.classList.contains('ph-rooms') ? PGV.lampMarkup(campaign).replace(/^<button[^>]*>|<\/button>$/g, '') : '' });
}
function phMoreOpen(open) {
  if (open === phMore) return;
  phMore = open;
  if (open) { phMoreHtml = phMoreMarkup(); openSheet(phMoreHtml, { height: 'half', label: 'More', id: 'more', closed: () => { phMore = false; markDirty(); } }); } else closeSheet();
  markDirty();
}
// The prompt behind >_: shown on a phone only when asked for. In a fight it never takes the focus (no keyboard
// over the board): a tap on the field still opens it.
function phPrompt(open) {
  document.body.classList.toggle('ph-prompt', open);
  if (open && !active(campaign)) $('command-input').focus();
  if (!open) $('command-input').blur();
}
$('ph-prompt-x').addEventListener('click', () => phPrompt(false));
$('ph-tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-module], [data-phone]');
  if (!b) return;
  if (b.dataset.phone === 'more') return phMoreOpen(!phMore);
  phMoreOpen(false);
  go(b.dataset.module);
});
// The fight on a phone (docs/phone-plan.md P2). The tray's last column is the menu key (···, the pager's lamp on it):
// it opens the tab bar, the pager and the command line in a sheet. Past eight keys a +n under it opens the rest.
const PH_KEYS = 8;
function phMenuKey(keys) {
  const n = (keys.match(/<(button|div)[^>]*class="ability\b/g) || []).length, more = n - PH_KEYS;
  const lamp = PGV.lampMarkup(campaign).replace(/^<button[^>]*>|<\/button>$/g, '');
  return `<div class="ph-menu-col"><button type="button" class="ph-menu" data-phone="menu" aria-label="Menu: pages, pager, command line"><span aria-hidden="true">···</span>${lamp}</button>${more > 0 ? `<button type="button" class="ph-keys" data-phone="keys" aria-label="${more} more keys">+${more}</button>` : ''}</div>`;
}
function phMenuMarkup() {
  const unread = (campaign.mail?.list || []).filter((m) => !m.read).length;
  const row = (attrs, icon, label) => `<button type="button" class="ph-row" ${attrs}>${icon}<span>${label}</span></button>`;
  return `<nav class="ph-tabs ph-in-sheet" aria-label="Pages">${PH.tabBarMarkup(campaign, { module, active: active(campaign), counts: { mail: unread } })}</nav><nav class="ph-more-list">${row('data-phone="comms"', PGV.lampMarkup(campaign).replace(/^<button[^>]*>|<\/button>$/g, ''), 'Pager')}${row('data-phone="prompt"', '<span class="ph-gt" aria-hidden="true">&gt;_</span>', 'Command line')}</nav>`;
}
// The phone's one-line HUD (the designer's pick C) shows two bars and their numbers; the rest sits in each bar's card,
// a tap away: the virus's name, level, family, writer, rules and tags; your statuses, gear and leaning. Read off the
// HUD's own markup (hidden on a phone), so the cards say what the desktop's HUD says. Never on a desktop.
function phHudCards() {
  const en = document.querySelector('#hud .hud-bar.enemy'), me = document.querySelector('#hud .hud-bar.mine');
  if (!en || !me) return;
  if (!F.isPhone()) { for (const b of [en, me]) { delete b.dataset.tt; delete b.dataset.ttKind; } return; }
  const txt = (el) => el?.textContent.replace(/\s+/g, ' ').trim() || '';
  const tip = (el) => el.getAttribute('title') || el.dataset.tt || el.dataset.tip || '';
  const kindOf = (el) => tip(el).split('\n')[0].replace(/^[^:]*: ?/, ''); // "Surge: Attack type" → "Attack type"
  const name = txt(en.querySelector('.vname strong')), meta = txt(en.querySelector('.vname .meta')), by = txt(en.querySelector('.vname .byline')).replace(/^·\s*/, '');
  const hp = txt(en.querySelector('.bar-top > span:last-child')), chits = en.querySelector('.chits');
  const armor = chits ? (chits.textContent.match(/◆/g) || []).length : 0, armorMax = chits ? (chits.textContent.match(/[◆◇]/g) || []).length : 0;
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const rules = [...en.querySelectorAll('.gene-line .gchip')].map((g) => `${cap(txt(g))} (${kindOf(g).toLowerCase()})`);
  const tags = [...en.querySelectorAll('.clock-line .tag')].map(txt).filter(Boolean);
  en.dataset.ttKind = [meta, by && `by ${by}`].filter(Boolean).join(' · ');
  en.dataset.tt = `${name}: Integrity ${hp}.${armorMax ? ` Armor ${armor} of ${armorMax} ◆.` : ''}${tags.length ? `\n${tags.join(' · ')}` : ''}${rules.length ? `\nRules: ${rules.join(', ')}.` : ''}`;
  const st = [...document.querySelectorAll('#hud .hud-status .st:not(.gear)')].map((x) => `${x.dataset.name} (${(x.dataset.ttState || '').split('\n')[0].split('|')[1] || x.dataset.ttKind.toLowerCase()})`); // the squares' names and how long, as their tooltips say
  const gear = (document.querySelector('#hud .hud-status .st.gear')?.dataset.gear || '').split(', ').filter(Boolean);
  const mine = txt(me.querySelector('.bar-top strong')) || 'Your server', mhp = txt(me.querySelector('.bar-top > span:last-child'));
  delete me.dataset.ttKind;
  me.dataset.tt = `${mine}: ${mhp}.${st.length ? `\nOn you: ${st.join(', ')}.` : '\nNothing on you.'}${gear.length ? `\nGear: ${gear.join(', ')}.` : ''}`;
}
// The key you've picked (the prompt holds it until a second tap fires it): outlined amber on a phone's tray, which
// has no You row.
function phPicked() {
  const id = F.isPhone() ? wordAbility(campaign, $('command-input').value.trim().split(' ')[0]) : '';
  for (const k of $('tray').querySelectorAll(':scope > .ability[data-ability]')) k.classList.toggle('ph-picked', !!id && k.dataset.ability === id);
}
// The log's latest line over the tray, its side's edge teal or red; a tap opens the whole log in a sheet.
function phTicker() {
  const t = $('ph-ticker'), on = F.isPhone() && phFight();
  t.hidden = !on;
  if (!on) return;
  const last = $('log').lastElementChild;
  const html = last ? last.innerHTML : '';
  if (t.dataset.html !== html) { t.dataset.html = html; t.innerHTML = html; t.className = `ph-ticker ${last?.className || ''}`; }
  if (sheetKey() === 'log') { const b = sheetBody(); if (b && b.dataset.n !== String(campaign.logs.length)) { b.dataset.n = campaign.logs.length; b.innerHTML = `<ol class="log-lines ph-log">${V.logMarkup(shown())}</ol>`; b.scrollTop = b.scrollHeight; } }
}
$('notice').addEventListener('click', () => { if (F.isPhone() && (phFight() || document.body.classList.contains('ph-rooms')) && $('notice').textContent) openSheet(`<p class="ph-note">${V.esc($('notice').textContent)}</p>`, { height: 'peek', label: 'Notice', id: 'notice' }); }); // one line over the ticker: a tap shows it whole
$('ph-ticker').addEventListener('click', () => {
  const b = openSheet(`<ol class="log-lines ph-log">${V.logMarkup(shown())}</ol>`, { height: 'half', label: 'Combat log', id: 'log' });
  requestAnimationFrame(() => { b.scrollTop = b.scrollHeight; }); // the latest line in view
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('#tray [data-phone]');
  if (!b) return;
  if (b.dataset.phone === 'menu') openSheet(phMenuMarkup(), { height: 'half', label: 'Menu', id: 'menu' });
  if (b.dataset.phone === 'keys') openSheet(`<div class="tray ph-more-keys">${[...$('tray').querySelectorAll(':scope > .ability')].slice(PH_KEYS).map((k) => k.outerHTML).join('')}</div>`, { height: 'peek', label: 'More keys', id: 'keys' });
});
// The virus's window (docs/phone-plan.md P2): home at the HUD's top right. In its half it steps out over the board to
// the right of the Now column, where no timeline chip sits, plays its strike there and goes home; its slot shows a
// dashed outline meanwhile. No room clear of chips, or Motion off: it stays home.
let phOut = null;
function phStage() {
  const st = document.querySelector('#combat-view .stage');
  if (!st) return;
  const out = F.isPhone() && phFight() && active(campaign) && V.phaseOf(campaign) === 'them' && canMove();
  if (!out) { if (phOut) { phOut = null; st.style.removeProperty('--ph-dx'); st.style.removeProperty('--ph-dy'); document.body.classList.remove('ph-out'); } return; }
  if (phOut === campaign.encounter.cycle) return;
  phOut = campaign.encounter.cycle;
  const now = document.querySelector('#board .bhead .bnow'), bd = $('board');
  if (!now || !bd) return;
  fitDense(); // it measures the board: tightened first, as it will be drawn
  const home = st.getBoundingClientRect(), left = now.getBoundingClientRect().right + 4, right = bd.getBoundingClientRect().right - 4;
  const busy = [...bd.querySelectorAll('.intent, .tell, .hpips')].map((c) => c.getBoundingClientRect()).filter((r) => r.right > left && r.width);
  const top0 = now.getBoundingClientRect().bottom + 4, bottom = bd.getBoundingClientRect().bottom - 4, need = Math.min(home.height, right - left);
  // The first clear stretch tall enough, top down.
  let y = top0;
  for (const r of busy.sort((a, b) => a.top - b.top)) { if (r.top - y >= need) break; y = Math.max(y, r.bottom + 4); }
  if (y + need > bottom || right - left < need * 0.8) { phOut = campaign.encounter.cycle; return; }
  st.style.setProperty('--ph-dx', `${Math.round(left + (right - left - home.width) / 2 - home.left)}px`);
  st.style.setProperty('--ph-dy', `${Math.round(y - home.top)}px`);
  document.body.classList.add('ph-out');
}
// The More sheet's rows: a page, your card (data-finger, opened by its own handler), People, the command line.
document.addEventListener('click', (e) => {
  const b = e.target.closest('#sheet [data-module], #sheet [data-phone], #sheet [data-finger]');
  if (!b) return;
  if (sheetKey() === 'more') phMoreOpen(false); else closeSheet();
  if (b.dataset.module) go(b.dataset.module);
  if (b.dataset.phone === 'prompt') phPrompt(true);
  if (b.dataset.phone === 'people') $('people').click();
  if (b.dataset.phone === 'more') phMoreOpen(true);
  if (b.dataset.phone === 'comms') setComms(true);
}, true);
// ---------- the phone's pop-ups (docs/phone-plan.md P3) ----------
// On a phone every pop-up is the one sheet (sheet.mjs). Each is still drawn where the desktop draws it (a card in the
// page, or its own host on the body); phPops lifts it into the sheet, whole, so its buttons and handlers are the
// desktop's. It goes home when the sheet lets go of it (another sheet, a close, a desktop). One at a time, the first
// wanted of the list. `host`: an element that stays (wanted while it isn't hidden, or `want`); `page`: a selector in
// the page (wanted while the page draws it). `shut`: what closing the sheet by hand does. `through`: the page under it
// still takes taps (sheet.mjs).
const PH_POPS = [
  { id: 'journal', host: () => $('jr-find'), label: 'Journal', shut: () => journalDone() },
  { id: 'finish', host: () => $('fin-find'), label: 'Finish', shut: () => finishDone() },
  { id: 'offer', host: () => $('th-offer'), label: 'Pick your reward', shut: () => { thOffer.later = offerKey(); } },
  { id: 'quest', page: '#th-panel', label: 'Transmission', shut: () => { thUi.closed = campaign.threads?.said?.n ?? null; } },
  { id: 'comms', host: () => $('comms'), height: 'half', label: 'Pager', shut: () => setComms(false) },
  { id: 'item', host: () => pd.el, want: () => !!pd.id && pd.tap, label: 'Datasheet', shut: () => pdHide() },
  { id: 'map', page: '#map-pop', through: true, label: 'Server', shut: () => { mapPop = false; mapSel = null; V.setMemAsk(null); }, drawn: phPeek },
  { id: 'room', page: '#fp-pop', through: true, label: 'Room', shut: () => closePop(campaign) },
  { id: 'daemon', page: '.dm-panel.open', through: true, label: 'Daemon', shut: () => { V.daemonUi.sel = null; } },
  { id: 'levelup', host: () => $('levelup'), want: () => lu.showing(), through: true, label: 'Firmware update', shut: () => lu.dismiss() },
];
let phPop = null; // what the sheet holds: { p, el, home: { parent, next }, html (the page's markup it came from), quiet }
const phPopKey = (p) => 'pop:' + p.id;
function phWanted(p) {
  if (p.host) { const el = p.host(); return el && (p.want ? p.want() : !el.hidden) ? el : null; }
  const fresh = $('page-view').querySelector(p.page);
  if (fresh) return fresh;
  return phPop?.p === p && phPop.el.isConnected && phPop.html === cache.get('page-view') ? phPop.el : null; // still the page's, in the sheet
}
function phGoHome() {
  const c = phPop; phPop = null;
  if (!c) return;
  if (c.p.host || (c.home.parent.isConnected && c.html === cache.get('page-view'))) c.home.parent.insertBefore(c.el, c.home.next?.parentNode === c.home.parent ? c.home.next : null); else c.el.remove();
  document.documentElement.style.removeProperty('--sh-h');
}
function phPops() {
  const k = sheetKey();
  if (!F.isPhone()) { if (phPop) closeSheet(); return; }
  if (k && !k.startsWith('pop:')) return; // More, a rule's card, a list: it has the sheet, and the pop-up comes back after it
  if (gainOpen()) { if (phPop) { phPop.quiet = true; closeSheet(); } return; } // a card that waits for Enter has the screen (the HOME · VISIT sheet covered the auto jack-out's card); the pop-up comes back after it
  let p = null, el = null;
  for (const x of PH_POPS) { el = phWanted(x); if (el) { p = x; break; } }
  if (!p) { if (phPop) { phPop.quiet = true; closeSheet(); } return; }
  if (phPop?.p === p && phPop.el === el) return;
  const home = { parent: el.parentNode, next: el.nextSibling }, html = cache.get('page-view');
  if (phPop?.p === p && k === phPopKey(p)) { // the page drew it again: the new one takes the old one's place
    const b = sheetBody(), top = b.scrollTop, open = phPop.el.classList.contains('ph-open');
    phPop.el.remove();
    phPop = { p, el, home, html };
    b.replaceChildren(el); b.scrollTop = top;
    if (open) el.classList.add('ph-open');
  } else {
    const b = openSheet('', { height: p.height || 'peek', label: p.label, id: phPopKey(p), through: !!p.through, closed: (why) => {
      const c = phPop; phGoHome();
      if (c && !why?.replaced && !c.quiet) c.p.shut();
      markDirty();
    } });
    phPop = { p, el, home, html };
    b.append(el);
  }
  p.drawn?.(el);
  if (p.through) document.documentElement.style.setProperty('--sh-h', `${sheetBody().parentElement.offsetHeight}px`); // the page keeps its last rows clear of it
}
// A map card's peek: its name, its level and its main button on one line; ▴ opens the whole card under it.
function phPeek(el) {
  const card = el.querySelector('.card');
  if (!card || el.querySelector('.ph-peek')) return;
  const name = card.querySelector('h1')?.textContent || card.querySelector('h2')?.textContent || '', tag = card.querySelector('.tagline'), go = card.querySelector('.btn.primary:not([disabled])') || card.querySelector('.btn.primary');
  const peek = document.createElement('div');
  peek.className = 'ph-peek';
  peek.innerHTML = `<button type="button" class="ph-peek-id" data-sheet-more aria-label="Details"><b>${V.esc(name)}</b>${tag ? `<small>${tag.innerHTML}</small>` : ''}<i aria-hidden="true">▴</i></button>${go ? go.outerHTML : ''}`;
  el.prepend(peek);
}
document.addEventListener('click', (e) => {
  const m = e.target.closest?.('#sheet [data-sheet-more]');
  if (!m) return;
  const pop = m.closest('.map-pop'); pop?.classList.toggle('ph-open');
  m.setAttribute('aria-expanded', String(pop?.classList.contains('ph-open')));
  if (phPop?.p.through) document.documentElement.style.setProperty('--sh-h', `${sheetBody().parentElement.offsetHeight}px`);
});
// The map's chips (view.mjs mapChips) open the threat rail, or the contract tracker and the Runners, as a list in
// the sheet; a row does what it does on the desktop's map, and the list goes. A server's header (its name) opens
// the rest of its strip: kind, rule, keys, pack, contracts.
let phList = null, phListHtml = '';
function phListMarkup() {
  if (phList === 'fpinfo') return module === 'rooms' && $('page-view').querySelector('.fp-hud') ? `<div class="ph-fpinfo">${$('page-view').querySelector('.fp-hud').outerHTML}</div>` : '';
  return `<div class="ph-list">${V.mapRail(campaign, phList, mapSel, mapRunner)}</div>`;
}
function phListOpen(which) {
  phList = which; phListHtml = phListMarkup();
  if (!phListHtml) { phList = null; return; }
  openSheet(phListHtml, { height: 'peek', label: which === 'threats' ? 'Threats and timers' : which === 'jobs' ? 'Contracts' : which === 'pins' ? 'Goals' : 'The server', id: 'list', closed: () => { phList = null; markDirty(); } });
}
function phListDraw() {
  if (!phList || sheetKey() !== 'list') return;
  const html = phListMarkup();
  if (!html || html === '<div class="ph-list"></div>') return closeSheet();
  if (html !== phListHtml) { phListHtml = html; const b = sheetBody(), top = b.scrollTop; b.innerHTML = html; b.scrollTop = top; }
}
document.addEventListener('click', (e) => {
  if (!F.isPhone()) return;
  const chip = e.target.closest?.('#page-view [data-phone="threats"], #page-view [data-phone="jobs"], #page-view [data-phone="pins"]');
  if (chip) return phListOpen(chip.dataset.phone);
  if (e.target.closest?.('#page-view .fp-hud .fp-id')) return phListOpen('fpinfo');
  if (sheetKey() === 'list' && e.target.closest?.('#sheet :is([data-select], [data-locate], [data-command], [data-go], [data-runner], [data-rooms])')) closeSheet();
});

// ---------- a phone's maps: pinch to zoom, double-tap to zoom in and back out ----------
// Both maps (the network's and a server's rooms) zoom around the fingers' midpoint, up to what the wheel allows; one
// finger pans a zoomed map (the desktop's drag). A double tap on the ground zooms in there, or back out to the fit.
const phTouch = new Map();
let phPinch = null, phTap = null;
const phZoomOf = (svg) => (svg.matches('.map-svg') ? { z: mapZoom, max: 5, apply: applyMapZoom } : { z: fpZoomOf(svg), max: 4, apply: applyFpZoom });
function phZoomAt(svg, at, k) {
  const { z, max, apply } = phZoomOf(svg), [x, y, w, h] = baseVb(svg);
  if (z.k <= 1) { z.cx = x + w / 2; z.cy = y + h / 2; }
  const p = svgPoint(svg, at), k0 = z.k;
  k = Math.max(1, Math.min(max, k));
  z.cx = p.x + (z.cx - p.x) * (k0 / k); z.cy = p.y + (z.cy - p.y) * (k0 / k); z.k = k;
  apply();
}
const phNoClick = () => { const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 60); };
document.addEventListener('pointerdown', (e) => {
  const svg = F.isPhone() && e.pointerType === 'touch' && e.target.closest?.('.map-svg, .fp-svg');
  if (!svg) return;
  phTouch.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), svg });
  if (phTouch.size === 2) {
    const [a, b] = [...phTouch.values()];
    mapDrag = null; fpDrag = null; phTap = null;
    phPinch = { svg, d0: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), k0: phZoomOf(svg).z.k };
  }
});
document.addEventListener('pointermove', (e) => {
  const t = phTouch.get(e.pointerId);
  if (!t) return;
  t.x = e.clientX; t.y = e.clientY;
  if (!phPinch || phTouch.size < 2 || !phPinch.svg.isConnected) return;
  const [a, b] = [...phTouch.values()];
  phZoomAt(phPinch.svg, { clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 }, phPinch.k0 * Math.hypot(a.x - b.x, a.y - b.y) / phPinch.d0);
});
const phTouchEnd = (e) => {
  const t = phTouch.get(e.pointerId);
  if (!t) return;
  phTouch.delete(e.pointerId);
  if (phPinch) { if (phTouch.size < 2) { phPinch = null; mapDrag = null; fpDrag = null; phNoClick(); } return; }
  if (e.type !== 'pointerup' || Math.hypot(t.x - t.x0, t.y - t.y0) > 10 || performance.now() - t.t > 350 || !t.svg.isConnected) return;
  if (e.target.closest?.('.mnode, .fp-room, [data-rooms], [data-fp-sel], [data-select]')) { phTap = null; return; } // a server or a room: its own tap
  const now = performance.now();
  if (phTap && now - phTap.t < 320 && Math.hypot(t.x - phTap.x, t.y - phTap.y) < 32) { phTap = null; const z = phZoomOf(t.svg).z; phZoomAt(t.svg, e, z.k > 1 ? 1 : 2.5); } else phTap = { t: now, x: t.x, y: t.y };
};
document.addEventListener('pointerup', phTouchEnd);
document.addEventListener('pointercancel', phTouchEnd);
// Tap for info: on a phone a tap on anything with a rule (a title or data-tt) that isn't a control shows its card in a
// peek sheet. A long press on a control shows its card without firing it. The fight's board, HUD and level-up keep
// their own tap cards (below).
const PH_CONTROL = 'button, a[href], input, select, textarea, label, summary, [data-command], [data-module], [data-run], [data-select], [data-target], [data-finger], [data-pg-open], [data-pact], [role="button"], [tabindex]';
const PH_OWN = '#board .bname, #board .intent.tell, #hud .gfx, #levelup .lu-row, #sheet .sh-tt, #page-view .fp-hud .fp-id';
function phCard(a) {
  const text = a.dataset.tt || a.getAttribute('title');
  if (!text) return false;
  openSheet(`<div class="tt sh-tt" role="note">${ttCardHtml(a, text)}</div>`, { height: 'peek', label: 'Info', id: 'info' });
  return true;
}
document.addEventListener('click', (e) => {
  if (!F.isPhone() || e.target.closest(PH_OWN)) return;
  const a = e.target.closest?.('[title], [data-tt]');
  if (!a || e.target.closest(PH_CONTROL)) return; // a control fires; its card is a long press
  if (phCard(a)) e.preventDefault();
});
let phPress = null;
document.addEventListener('pointerdown', (e) => {
  if (!F.isPhone() || e.pointerType === 'mouse') return;
  const c = e.target.closest?.(PH_CONTROL);
  const a = c && (c.matches('[title], [data-tt]') ? c : c.querySelector('[title], [data-tt]'));
  if (!a || c.closest('#sheet')) return;
  clearTimeout(phPress?.timer);
  phPress = { x: e.clientX, y: e.clientY, fired: false, timer: setTimeout(() => { if (phPress && a.isConnected && phCard(a)) { phPress.fired = true; feel.key?.('click'); } }, 480) };
}, true);
addEventListener('pointermove', (e) => { if (phPress && !phPress.fired && Math.hypot(e.clientX - phPress.x, e.clientY - phPress.y) > 10) { clearTimeout(phPress.timer); phPress = null; } }, true);
addEventListener('pointerup', () => { if (phPress && !phPress.fired) { clearTimeout(phPress.timer); phPress = null; } }, true);
// The click a long press ends in never fires the control.
addEventListener('click', (e) => { if (phPress?.fired) { e.preventDefault(); e.stopImmediatePropagation(); phPress = null; } }, true);
addEventListener('contextmenu', (e) => { if (F.isPhone() && e.target.closest?.(PH_CONTROL)) e.preventDefault(); }, true);

// People (presence.mjs): a button on the top bar with how many are online, and its panel.
let peopleOpen = false, peopleTab = 'friends';
// The top bar's Materials button: Code and Components in a small panel under it (view.mjs storesMarkup).
let storesOpen = false;
$('meter-stores').addEventListener('click', (e) => { e.stopPropagation(); storesOpen = !storesOpen; markDirty(); });
document.addEventListener('click', (e) => { if (storesOpen && !e.target.closest('#stores-panel, #meter-stores')) { storesOpen = false; markDirty(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && storesOpen) { storesOpen = false; markDirty(); } });
function peopleUi() {
  const on = peopleOn(campaign);
  $('people').hidden = !on;
  if (!on) { peopleOpen = false; $('people-panel').hidden = true; return; }
  const list = listed(campaign);
  $('people-count').textContent = String(list.length);
  $('people').classList.toggle('friends-on', list.some((x) => x.friend));
  $('people').setAttribute('aria-expanded', String(peopleOpen));
  $('people-panel').hidden = !peopleOpen;
  if (peopleOpen) put('people-panel', V.peopleMarkup(campaign, peopleTab));
}
$('people').addEventListener('click', (e) => { e.stopPropagation(); peopleOpen = !peopleOpen; if (peopleOpen) setComms(false); markDirty(); });
$('people-panel').addEventListener('click', (e) => {
  const t = e.target.closest('[data-ptab]');
  if (t) { e.stopPropagation(); peopleTab = t.dataset.ptab; markDirty(); return; }
  if (e.target.closest('[data-people-close]')) { e.stopPropagation(); peopleOpen = false; markDirty(); }
});
document.addEventListener('click', (e) => { if (e.target.closest('[data-people-open]')) { e.stopPropagation(); peopleOpen = true; peopleTab = 'online'; setComms(false); markDirty(); } }, true);
document.addEventListener('click', (e) => { if (peopleOpen && !e.target.closest('#people-panel, #people')) { peopleOpen = false; markDirty(); } });

// #net (channel.mjs): its latest line sits over the prompt (fights too, as one line); click it for the channel, a
// drawer with the last lines and a field to say something. Muted, the line goes; the drawer still opens with `channel`.
let chanOpen = false, chanShown = -1, chanRead = null; // chanRead: the last line seen when the drawer last closed (the NEW rule)
const chanOff = () => !!(playtest || introOn);
function channelUi() {
  const c = channelOf(campaign), last = c.lines.at(-1)?.id ?? 0, off = chanOff();
  $('net-line').hidden = off || chanMuted(campaign);
  $('net-line').setAttribute('aria-expanded', String(chanOpen));
  $('channel').hidden = off || !chanOpen;
  if (off) return;
  put('net-line', PV.tickerMarkup(campaign));
  if (last > (channelUi.last ?? last)) lampBlink('net'); // a new line on #net blinks NET
  channelUi.last = last;
  if (!chanOpen) return;
  put('channel-head', PV.channelHead(campaign));
  const box = $('channel-lines'), stick = box.scrollHeight - box.scrollTop - box.clientHeight < 40 || chanShown < 0;
  put('channel-lines', PV.channelLinesMarkup(campaign, chanRead));
  put('channel-typing', PV.channelTyping(campaign));
  if (stick || chanShown !== last) { if (stick) box.scrollTop = box.scrollHeight; }
  chanShown = last;
}
function setChan(open) { if (!open && chanOpen) chanRead = channelOf(campaign).lines.at(-1)?.id ?? null; chanOpen = open; if (open) { chanShown = -1; peopleOpen = false; setComms(false); } markDirty(); channelUi(); if (open) $('channel-input').focus({ preventScroll: true }); }
$('net-line').addEventListener('click', (e) => { if (e.target.closest('[data-finger]')) return; e.stopPropagation(); setChan(!chanOpen); });
$('channel').addEventListener('click', (e) => { if (e.target.closest('[data-chan-close]')) { e.stopPropagation(); setChan(false); } });
$('channel-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const r = chanSay(campaign, $('channel-input').value);
  if (r.error) return notice(r.error, true);
  $('channel-input').value = '';
  save(); channelUi();
});
document.addEventListener('click', (e) => { if (chanOpen && !e.target.closest('#channel, #net-line, #profile')) setChan(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && chanOpen && !profileOn) { setChan(false); focusPrompt(); } });

// The profile card (profile.mjs): finger <handle>, a handle clicked in #net or People, or your own from the handle
// on the top bar. Yours has its editor beside it: a banner (a preset or your own drawing), a title, a plan.
let profileOn = null, pf = { tab: 'banner', draft: null, err: null };
function openProfile(h) { profileOn = h || handleOf(campaign); pf = { tab: pf.tab, draft: null, err: null }; markDirty(); profileUi(); }
function profileUi() {
  const el = $('profile');
  el.hidden = !profileOn;
  if (!profileOn) return;
  const box = $('pf-draw-box');
  if (box) pf.draft = box.value; // a redraw keeps what you were drawing
  const html = PV.profileMarkup(campaign, profileOn, pf);
  if (!html) { profileOn = null; el.hidden = true; return; }
  put('profile', html);
}
document.addEventListener('click', (e) => {
  const f = e.target.closest('[data-finger]');
  if (f) { e.stopPropagation(); e.preventDefault(); return openProfile(f.dataset.finger); }
  if (e.target.closest('#whoami')) return openProfile(handleOf(campaign));
}, true);
$('profile').addEventListener('click', (e) => {
  if (e.target === $('profile') || e.target.closest('[data-profile-close]')) { profileOn = null; profileUi(); return; }
  const tab = e.target.closest('[data-pf-tab]');
  if (tab) { pf.tab = tab.dataset.pfTab; pf.err = null; return profileUi(); }
  if (e.target.closest('[data-pf-draw]')) {
    const first = campaign.serial;
    setBanner(campaign, $('pf-draw-box').value);
    const w = campaign.logs.filter((x) => x.id > first).find((x) => x.type === 'warning');
    pf.err = w ? w.message : null;
    if (!w) { pf.draft = null; save(); }
    cache.delete('profile'); profileUi();
  }
});
$('profile').addEventListener('submit', (e) => {
  if (!e.target.closest('[data-pf-plan]')) return;
  e.preventDefault();
  const first = campaign.serial;
  setPlan(campaign, $('pf-plan-in').value);
  const w = campaign.logs.filter((x) => x.id > first).find((x) => x.type === 'warning');
  if (w) notice(w.message, true); else { notice('Plan saved.'); save(); }
  profileUi();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && profileOn) { profileOn = null; profileUi(); } });
// The overflow (combat.mjs addItem; the picked *Tray*): its meter on the top bar while it holds anything, and every
// Connect held with its count (holdConnects, as each page is drawn). Written only when the count moves; when it empties,
// Connect lights (ringConnects) as the Ack plays ('overflow-clear').
let ofShown = 0;
function overflowMeter() {
  const n = overflowHeld(campaign), el = $('meter-overflow');
  if (n === ofShown) return;
  const lift = ofShown && !n;
  ofShown = n;
  cache.clear(); // every page draws its Connect again, held or lit
  el.hidden = !n;
  if (lift) requestAnimationFrame(ringConnects);
  if (!n) return;
  $('overflow-value').textContent = n;
  el.dataset.ttKind = V.overflowKind(campaign);
  const tip = V.overflowTip.replace(/\n▸ .*$/, '\n▸ Click to open your stash.');
  if (el.dataset.tt != null) el.dataset.tt = tip; else el.title = tip;
}
$('meter-overflow').addEventListener('click', () => { loadoutTab = 'protocols'; go('loadout'); });
const TRAY_ICON = '<svg class="glyph" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 9.5h3.2l1 2h4.6l1-2h3.2v4h-13z"/><rect x="5" y="2" width="6" height="5" rx=".8"/><path d="M8 7v2"/></svg>';
function holdConnects(el) {
  const tip = `Connect: ${ofShown} ${ofShown === 1 ? 'protocol waits' : 'protocols wait'} in your overflow. You can connect again once it is empty.\n▸ Deconstruct or sell a protocol to make room.`;
  for (const b of el.querySelectorAll('button[data-command^="connect "], button[data-rooms="connect"]')) {
    b.removeAttribute('data-command'); b.removeAttribute('data-rooms'); b.removeAttribute('disabled');
    b.setAttribute('aria-disabled', 'true'); b.classList.add('of-held');
    b.title = tip; b.dataset.ttKind = 'Held by your overflow';
    b.insertAdjacentHTML('beforeend', `<span class="of-badge">${TRAY_ICON}${ofShown}</span>`);
  }
}
// The block lifted: each Connect on the page comes up lit, a ring opening off it once (transform and opacity only).
function ringConnects() {
  if (campaign.settings.motion === false) return;
  for (const b of document.querySelectorAll('#page-view button[data-command^="connect "], #page-view button[data-rooms="connect"]')) {
    if (b.disabled || !b.offsetWidth) continue;
    b.animate([{ opacity: 0.4, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    const ring = document.createElement('i'); ring.className = 'of-ring'; b.append(ring);
    ring.animate([{ opacity: 0.9, transform: 'scale(.9)' }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 900, easing: 'ease-out' }).onfinish = () => ring.remove();
  }
}
// INIT's table in the header (table.mjs): the count, its tooltip what the band does now. Written only when it moves.
// The *Tag*: a FULL or CLEAR tag after the count, the whole number rolling when it changes, and one Log line keeping a
// running tally of the orphans you've broken this session (an orphan frees 0.08, under what the count shows).
let tableWas = null, orphansBroken = 0;
// The tally's one line in the Log (comms.mjs's list, as logComms adds one): replaced in place, so it pings again.
function orphanTally() {
  const list = commsOf(campaign), at = list.findIndex((c) => c.label === 'Orphans' && c.from === 'Process table');
  if (at >= 0) list.splice(at, 1);
  list.unshift({ id: (campaign.commsSeq = (campaign.commsSeq || 0) + 1), t: Date.now(), seen: true, kind: 'net', label: 'Orphans', from: 'Process table', text: `${orphansBroken} ${orphansBroken === 1 ? 'orphan' : 'orphans'} broken · table −${(orphansBroken * TABLE.orphan).toFixed(2)}`, go: null, beep: false });
}
function tableMeter() {
  const el = $('meter-table'), n = shownCount(campaign), on = isOpen(campaign, 'table');
  if (el.hidden === on) el.hidden = !on; // a new character: from Carrier's schedule page (progression.mjs)
  const c = countOf(campaign), d = tableWas == null ? 0 : tableWas - c;
  tableWas = c;
  if (on && d > 0.05) { // what dropped: whole slots (a Mapped server, a contract) and orphans' 0.08 each
    const k = Math.round((d - Math.floor(d + 0.01)) / TABLE.orphan);
    if (k > 0) { orphansBroken += k; orphanTally(); markDirty(); }
  }
  if (!on || +el.dataset.n === n) return;
  const rolled = el.dataset.n != null;
  el.dataset.n = n; el.dataset.ttKind = `INIT's table · ${tableKind(campaign)}`;
  const v = $('table-value');
  if (rolled && canMove()) { v.innerHTML = `<span class="tbl-roll">${n}%</span>`; } else v.textContent = `${n}%`;
  // Into a band: its tag after the count (FULL red, CLEAR amber), the band's effects in its tooltip; on a phone the
  // meter's label says it. News once a crossing (not on load).
  const band = bandOf(campaign), was = el.dataset.band;
  if (band !== was) {
    el.dataset.band = band;
    let w = $('table-band'); if (!w) { w = document.createElement('span'); w.id = 'table-band'; $('table-value').after(w); }
    w.className = `meter-note band-word ${band}`;
    w.hidden = band === 'between'; w.textContent = band === 'between' ? '' : band === 'full' ? 'Full' : 'Clear';
    w.title = band === 'between' ? '' : `${w.textContent} band: ${tableRows(campaign).map(([, a, b]) => `${a} ${b}`).join(', ')}.`;
    const lbl = el.querySelector('.meter-label'); if (lbl) lbl.dataset.band = band === 'between' ? '' : `${w.textContent} band`;
    if (was != null && band !== 'between') { feel.say('news'); if (canMove()) w.animate([{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }); }
  }
  if (el.dataset.tt == null) el.title = tableTip(); // the hover moves it to data-tt; the rows below change, the line doesn't
  let more = el.querySelector(':scope > template.tt-more');
  if (!more) { more = document.createElement('template'); more.className = 'tt-more'; el.append(more); }
  more.innerHTML = V.tableMore(campaign);
}
function setComms(open) {
  commsOpen = open;
  if (open) { seeAll(campaign); save(); }
  markDirty();
}
$('pager').addEventListener('click', (e) => {
  e.stopPropagation();
  const a = e.target.closest('button[data-pact]');
  if (a) return pagerAct(Number(a.dataset.pact));
  if (e.target.closest('button[data-pg-open]')) setComms(!commsOpen);
});
$('comms').addEventListener('click', (e) => {
  e.stopPropagation();
  if (e.target.closest('[data-comms-close]')) { setComms(false); return; }
  if (e.target.closest('[data-comms-clear]')) { PG.clearNews(campaign); save(); markDirty(); return; }
  const pa = e.target.closest('button[data-pact]');
  if (pa) return pagerAct(Number(pa.dataset.pact));
  const h = e.target.closest('li[data-hgo]'); // a line of news: where it happened (an achievement, a takeover, the store)
  if (h) { markDone(campaign, Number(h.dataset.cid)); save(); setComms(false); goTo(h.dataset.hgo); }
});
// The top bar stays on one line: when it would wrap (more tabs, a narrow screen, the monitor
// casing), it tightens a step at a time (style.css .fit-1 … .fit-4). Refit when the tabs or what the bar holds change
// (a breach adds a chip, the pager an alert), read without layout on every render; its width or height changing
// (growing onto a second row) comes from a ResizeObserver once the frame has laid out (docs/performance-plan.md batch 10).
let fitKey = '', fitSize = '';
function fitTopbar(sized = false) {
  const bar = document.querySelector('.topbar');
  const tabs = document.querySelector('.modules'), n = String([...tabs.children].filter((b) => !b.hidden).length);
  if (tabs.dataset.tabs !== n) tabs.dataset.tabs = n; // how many tabs show: a phone sizes them down from seven (style.css)
  const key = [...document.querySelectorAll('.modules button')].map((b) => (b.hidden ? 0 : 1)).join('') + ':' + ($('integrity-note')?.hidden ? 0 : $('integrity-note')?.textContent) + ':' + $('people')?.hidden + ':' + $('pager').childElementCount; // the pager's icons change its width
  if (key === fitKey && !sized) return;
  if (!bar.clientWidth) { fitKey = key; fitSize = ''; return; } // not laid out (the casing boots, a phone's fight): fitted when it shows
  const size = () => bar.clientWidth + ':' + bar.offsetHeight;
  if (key === fitKey && size() === fitSize) return;
  // Wrapped: something starts below where something else ends. An empty holder (the toggles, the pager) still costs its gap
  // and can drop to a second row: it counts as what starts below, never as what ends above.
  const wraps = () => { const kids = [...bar.children].filter((x) => !x.hidden && x.offsetParent), tall = kids.filter((x) => x.offsetHeight); return kids.some((a) => tall.some((b) => a.offsetTop >= b.offsetTop + b.offsetHeight)); };
  for (let i = 1; i <= 4; i++) bar.classList.remove('fit-' + i);
  for (let i = 1; i <= 4 && wraps(); i++) bar.classList.add('fit-' + i);
  fitKey = key; fitSize = size();
}
new ResizeObserver(() => fitTopbar(true)).observe(document.querySelector('.topbar'));
addEventListener('resize', () => { fitKey = ''; fitTopbar(); uiScale(true); });
new ResizeObserver(() => uiScale(true)).observe(document.body);
document.fonts?.ready.then(() => { fitKey = ''; fitTopbar(); });

// "where:what" from a pager entry or a button elsewhere: a page, and what to show on it.
function goTo(target) {
  const [where, what, sub] = target.split(':');
  if (where === 'restart') return restartIntoUpdate();
  if (where === 'mail') { if (what) mailSel = what; go('mail'); }
  else if (where === 'demo-end') { // wick's goodbye as CENTRIFUGE falls: the end, or the job still to deliver (Carrier) in Mail
    demoFinish();
    const job = !campaign.demoDone && openContracts(campaign).find((c) => c.chain === DEMO?.floor);
    if (job) { mailSel = `j${job.id}`; go('mail'); }
  }
  else if (where === 'store') go('store');
  else if (where === 'loadout') go('loadout'); // (wick's Old Toolkit: load it)
  else if (where === 'runner') { mapRunner = what; mapRunnersAt = null; runnerMode = 'runner'; const fl = runnerFloor(campaign, what); if (fl && fl <= (campaign.floors?.reached || 1)) mapFloor = fl; go('map'); } // a runner's transmission: their card (Hire)
  else if (where === 'server') { mapSel = 'server'; go('map'); }
  else if (where === 'hub') { openHub(what); if (sub) pickHub(sub); } // hub:<faction>:<window> opens straight to it (a market shock's tile)
  else if (where === 'map') { if (what === 'consortium') { mapView = 'consortium'; mapSel = 'server'; } else if (what?.startsWith('con=')) { mapView = 'consortium'; mapSel = what.slice(4); } else if (what) { mapSel = what; mapPop = true; } go('map'); }
  else if (where === 'consortium' || where === 'people') { peopleOpen = false; go('consortium'); }
  else if (where === 'jack') run('jack in');
  else if (where === 'profile') { setComms(false); openProfile(what || null); pf.tab = 'title'; profileUi(); } // a title just earned: your card, on its titles
  else if (where === 'log') { setComms(false); codexTab = 'log'; if (what && sub) { logSel = `${what}:${sub}`; openFold('log', what); } codexIdx = false; go('codex'); markDirty(); } // the collection log (a pager line): on its entry
  else if (where === 'house') { setComms(false); if (profileOn) { profileOn = null; profileUi(); } rigTab = 'house'; houseUi = { held: null, hover: null }; go('rig'); markDirty(); } // a floor opened (a pager line): Rig → House
  else if (where === 'achieve') { // an achievement (a pager line, a chip on your card): Rig → Achievements, on its category, lit
    setComms(false);
    if (profileOn) { profileOn = null; profileUi(); }
    const a = what && achById(what);
    rigTab = 'achievements'; achUi = { cat: a ? a.cat : 'summary', focus: a ? a.id : null };
    go('rig'); markDirty();
    if (a) setTimeout(() => document.querySelector(`[data-ach="${CSS.escape(a.id)}"]`)?.scrollIntoView({ block: 'center' }), 80);
  }
}
// The map's Goals (goals.mjs): its header folds it; a row's pin pins or unpins that goal.
document.addEventListener('click', (e) => {
  { const f = e.target.closest('[data-map-fold]'); if (f) { e.stopPropagation(); const k = f.dataset.mapFold; campaign.mapFold = { ...campaign.mapFold, [k]: !campaign.mapFold?.[k] }; feel.key('click'); save(); markDirty(); return; } } // a map bucket folds (view.mjs mapLeft)
  if (e.target.closest('[data-goals-fold]')) { e.stopPropagation(); GO.foldGoals(campaign); feel.key('click'); save(); markDirty(); return; }
  const p = e.target.closest('[data-goal-pin]');
  if (p) { e.stopPropagation(); GO.togglePin(campaign, p.dataset.goalPin); feel.key('click'); save(); markDirty(); return; }
  const x = e.target.closest('[data-goal-x]');
  if (x) { e.stopPropagation(); GO.dismissGoal(campaign, x.dataset.goalX); feel.key('click'); save(); markDirty(); }
}, true);
document.addEventListener('keydown', (e) => { const mf = (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('[data-map-fold]'); if (mf) { e.preventDefault(); const k = mf.dataset.mapFold; campaign.mapFold = { ...campaign.mapFold, [k]: !campaign.mapFold?.[k] }; save(); markDirty(); } });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('[data-goals-fold]')) { e.preventDefault(); GO.foldGoals(campaign); save(); markDirty(); } });
document.addEventListener('click', (e) => { const g = !e.target.closest('#comms') && e.target.closest('[data-go]'); if (g) { peopleOpen = false; goTo(g.dataset.go); } });
document.addEventListener('click', (e) => { if (commsOpen && !e.target.closest('#comms, #pager, #sheet')) setComms(false); });
document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-hub-opt]'), c = e.target.closest('[data-hub-close]');
  if (o) pickHub(o.dataset.hubOpt);
  else if (c) closeHub();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && commsOpen) { setComms(false); } });

document.addEventListener('keydown', (e) => {
  const node = e.target.closest?.('[data-select]');
  if (node && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); mapSel = node.dataset.select; mapPop = true; markDirty(); }
  if (e.key === 'Escape' && (mapPop || mapSel) && module === 'map') { mapPop = false; mapSel = null; markDirty(); }
});

// Typing anywhere goes to the prompt; in a fight, from the Toolkit too (it never holds up the fight's keys).
document.addEventListener('keydown', (e) => {
  if (e.target === $('command-input') || e.target.closest?.('[data-select], [data-rooms], [data-fp-sel], [data-pdetail]') || (!active(campaign) && e.target.closest?.('#toolkit')) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key.length === 1 && !/input|textarea|select/i.test(e.target.tagName)) $('command-input').focus();
});

if (playtest) document.title = playtest === 'rooms' ? 'BLACKBOX · rooms' : 'BLACKBOX · playtest';
// The test bench (bench.mjs): a BENCH tag in the top bar, and the dev panel in a drawer, each button one command.
if (BENCH) {
  document.title = `BLACKBOX · bench ${BENCH}`;
  document.body.classList.add('bench-mode');
  const tag = document.createElement('span');
  tag.className = 'bench-tag';
  tag.textContent = `BENCH · ${BENCH}`;
  tag.title = `A test bench, saved as ${KEY}. Your real game is never read or written here.`;
  document.querySelector('.topbar .brand').after(tag);
  let open = true;
  try { const was = localStorage.getItem('bb-bench-panel'); open = was ? was === 'open' : innerWidth > 900; } catch { /* storage unavailable */ } // open on a wide screen, shut on a phone, then as you left it
  if (BENCH === 'arena') open = true; // ?bench=arena: always open, on the Arena
  const panel = document.createElement('aside');
  panel.className = 'bench-panel';
  panel.setAttribute('aria-label', 'Developer panel');
  panel.innerHTML = `<button type="button" class="bp-toggle" aria-expanded="${open}" aria-controls="bench-body" title="Developer panel: Each button types a developer command."><span class="bp-ico" aria-hidden="true">⚒</span>Dev</button><div class="bp-body" id="bench-body"${open ? '' : ' hidden'}>${BN.panelMarkup(campaign)}</div>`;
  document.body.append(panel);
  // The drawer sits just above the prompt, wherever the page puts it.
  const place = () => { const p = document.querySelector('.prompt-row'); if (p) panel.style.bottom = `${Math.max(12, innerHeight - p.getBoundingClientRect().top + 8)}px`; };
  addEventListener('resize', place);
  requestAnimationFrame(place); setInterval(place, 500); // the prompt moves between pages
  if (campaign.floors?.at > 1) { mapSel = null; mapFloor = campaign.floors.at; } // the map opens on your floor
  panel.addEventListener('click', (e) => {
    const t = e.target.closest('.bp-toggle');
    if (t) {
      open = !open;
      t.setAttribute('aria-expanded', String(open));
      $('bench-body').hidden = !open;
      try { localStorage.setItem('bb-bench-panel', open ? 'open' : 'closed'); } catch { /* storage unavailable */ }
      return;
    }
    const pick = e.target.closest('[data-arena-pick]'); // the Arena: a row picked
    if (pick) {
      for (const x of panel.querySelectorAll('[data-arena-pick]')) x.setAttribute('aria-selected', String(x === pick));
      panel.querySelector('[data-bench-field="pick"]').value = pick.dataset.arenaPick;
      return;
    }
    const b = e.target.closest('[data-bench-act]');
    if (!b) return;
    const v = Object.fromEntries([...b.closest('.bp-row').querySelectorAll('[data-bench-field]')].map((x) => [x.dataset.benchField, x.value]));
    const cmd = BN.benchAction(campaign, b.dataset.benchAct, v);
    if (cmd) run(cmd);
    for (const x of panel.querySelectorAll('[aria-pressed]')) x.setAttribute('aria-pressed', String(PARTS.on));
  });
  // The Arena's search: rows whose name, kind or id hold every word typed; a group with none left hides.
  panel.addEventListener('input', (e) => {
    if (!e.target.matches('[data-arena-search]')) return;
    const words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
    let any = false;
    for (const g of panel.querySelectorAll('.ar-group')) {
      let n = 0;
      for (const r of g.querySelectorAll('[data-arena-pick]')) { const hit = words.every((w) => r.dataset.arenaFind.includes(w)); r.hidden = !hit; n += hit; }
      g.hidden = !n; any ||= !!n;
    }
    panel.querySelector('.ar-none').hidden = any;
  });
  if (BENCH === 'arena') requestAnimationFrame(() => { panel.querySelector('.ar-pick')?.scrollIntoView({ block: 'nearest' }); panel.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }); });
}
// A new game has no handle yet (the profile card's empty profile doesn't count: profile.mjs myProfile). The first screen
// (the AI note and the login, or the power-up) goes up first: the page under it builds once that has painted (about
// 1.4 s on a phone's CPU), after the power-up's tube has opened (it animates height, which a busy main thread stalls).
if (!playtest) { if (!campaign.profile?.handle) firstLogin(); else if (campaign.picking) firstLogin(true); else shell.boot(); }
function openPage() {
  go(active(campaign) ? 'combat' : campaign.rooms ? 'rooms' : campaign.run ? 'net' : playtest === 'story' ? 'mail' : 'map');
  // No intrusion waits at the gate any more: you go to the rogue server to find fights.
  if (campaign.encounter?.phase === 'alert' && campaign.encounter.mode === 'home' && !campaign.encounter.invader) campaign.encounter = null;
  if (!campaign.roomsPlay) { const done = [...tickNetwork(campaign, Date.now()), ...tickServices(campaign, Date.now())]; if (done.length) { react(done); save(); } } // installs that finished (or Degraded mode that ran out) while you were away
  demoEnd(true); // a finished demo opens on its end card
  loop = 1; requestAnimationFrame(frame);
}
if (introOn || shell.booting) {
  let opened = false;
  const open = () => { if (!opened) { opened = true; openPage(); } };
  const tube = document.querySelector('.poweron .po-flash');
  if (tube && getComputedStyle(tube).animationName !== 'none') { tube.addEventListener('animationend', () => setTimeout(open), { once: true }); setTimeout(open, 1500); } // the tube's 0.9 s, or at most this long
  else requestAnimationFrame(() => setTimeout(open)); // after the first screen's paint
} else openPage();
window.blackbox = { get state() { return campaign; }, run, places: () => feel.placesNow() }; // places: what the place layer plays (places.mjs)

// Volume sliders: heard live while you drag, saved when you let go.
document.addEventListener('input', (e) => {
  const r = e.target.closest?.('[data-volume]');
  if (!r) return;
  const v = { ...V.heardVolumes(campaign), [r.dataset.volume]: Number(r.value) / 100 };
  feel.volumes(v);
  const label = document.querySelector(`[data-volume-val="${r.dataset.volume}"]`);
  if (label) label.textContent = r.value;
});
document.addEventListener('change', (e) => {
  const r = e.target.closest?.('[data-volume]');
  if (!r) return;
  campaign.settings.volume = { ...V.volumesOf(campaign), [r.dataset.volume]: Number(r.value) / 100 };
  if (['sfx', 'master'].includes(r.dataset.volume) && campaign.settings.sound) feel.preview('good');
  if (r.dataset.volume === 'radio' && campaign.settings.sound) feel.radioTest();
  save(); markDirty();
});

// Settings sliders (view.mjs slideRow): the label follows while you drag; letting go runs the setting's command.
document.addEventListener('input', (e) => {
  const r = e.target.closest?.('[data-slide]'), label = r?.parentNode.querySelector('.set-val');
  if (label) label.textContent = r.dataset.labels.split('|')[r.value] || '';
});
document.addEventListener('change', (e) => {
  const r = e.target.closest?.('[data-slide]');
  if (r) run(`${r.dataset.slide} ${r.dataset.opts.split(' ')[r.value]}`);
});

// The logo goes to the Map (a plain click; it used to reload the page).
document.querySelector('.brand')?.addEventListener('click', (ev) => {
  if (ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return; // new tab/window still works
  ev.preventDefault();
  go('map');
});
// The meters that take a click (restore) take Enter and Space too.
document.addEventListener('keydown', (e) => {
  const m = e.target.closest?.('.meter[data-command]');
  if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); m.click(); }
});

// Protocol glyphs (protocol-glyphs.mjs): a Zero-day's scanline and a unique's flicker, wherever one is drawn (the
// Loadout's board, datasheet and stash, the hover cards). Still with motion off.
(function glyphLoop(t) { if (glyphMotion(document, t, !canMove())) requestAnimationFrame(glyphLoop); else setTimeout(() => glyphLoop(performance.now()), 250); })(performance.now()); // no glyph on the page: look again in a quarter second (asking for no frame), not every frame

// Item hover cards (view.mjs itemTipMarkup): a protocol or filter's card beside it, a filter's ASCII model
// spinning while it's up. Follows the row through redraws; goes when the pointer leaves it.
let ptip = null; // { ref, anchor, el, raf }
function showPtip(anchor) {
  hidePtip();
  const ref = anchor.dataset.ptip, html = V.itemTipMarkup(campaign, ref);
  if (!html) return;
  const el = document.createElement('div');
  el.className = 'ptip';
  el.innerHTML = html;
  document.body.appendChild(el);
  ptip = { ref, anchor, el, raf: 0 };
  placePtip();
  const pre = el.querySelector('.ptip-art'), shape = SHAPES[pre?.dataset.shape] || SHAPES.shell;
  const still = campaign.settings.motion === false;
  const step = (t) => {
    if (!ptip || ptip.el !== el) return;
    if (!ptip.anchor.isConnected) { const n = document.querySelector(`[data-ptip="${CSS.escape(ref)}"]`); if (n && n.matches(':hover')) { ptip.anchor = n; placePtip(); } else return hidePtip(); }
    if (pre) pre.textContent = ascii3d(shape, still ? 900 : t);
    if (!still) ptip.raf = requestAnimationFrame(step);
  };
  step(performance.now());
}
function placePtip() {
  const { anchor, el } = ptip, r = anchor.getBoundingClientRect(), z = Z(), w = el.offsetWidth * z, h = el.offsetHeight * z; // it zooms with the screen (style.css)
  const left = r.right + 12 + w < innerWidth ? r.right + 12 : Math.max(8, r.left - w - 12);
  el.style.left = left / z + 'px';
  el.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2)) / z + 'px';
}
function hidePtip() { if (!ptip) return; cancelAnimationFrame(ptip.raf); ptip.el.remove(); ptip = null; }
document.addEventListener('mouseover', (e) => {
  const a = e.target.closest?.('[data-ptip]');
  if (!a || !a.dataset.ptip) return;
  if (ptip?.ref === a.dataset.ptip) { ptip.anchor = a; return; }
  showPtip(a);
});
document.addEventListener('mouseout', (e) => {
  const a = e.target.closest?.('[data-ptip]');
  if (a && ptip && !a.contains(e.relatedTarget) && !e.relatedTarget?.closest?.(`[data-ptip="${CSS.escape(ptip.ref)}"]`)) hidePtip();
});

// The Loadout's item datasheets (view.mjs protocolDetailMarkup), on a stash row or a filled slot ([data-pdetail]).
// Hover or keyboard focus: beside it, read only (its buttons are on the row), placed where it fits on screen without
// covering the stash's list or the row; below or above it when neither side has room. A tap (a touch screen has no
// hover): the same card with its buttons in it, closed by a tap outside; on a phone, in the one sheet (phPops). Escape closes either; i opens it again on a focused
// row, and ↑ ↓ walk the rows. It follows its row through redraws and goes when the row does.
function pdShow(anchor, tap = false) {
  clearTimeout(pd.timer);
  const id = anchor.dataset.pdetail, html = V.protocolDetailMarkup(campaign, id);
  if (!html) return pdHide();
  if (!pd.el) {
    pd.scrim = Object.assign(document.createElement('div'), { className: 'pg-scrim', hidden: true });
    pd.el = Object.assign(document.createElement('div'), { className: 'pg-pop', hidden: true });
    document.body.append(pd.scrim, pd.el);
  }
  pd.anchor?.classList.remove('pd-on');
  Object.assign(pd, { id, anchor, tap, html, mine: /data-command="unload /.test(html) });
  anchor.classList.add('pd-on');
  pd.el.innerHTML = html;
  pd.el.className = `pg-pop${tap ? ' tap' : ''}`;
  pd.el.setAttribute('role', tap ? 'dialog' : 'tooltip');
  pd.el.hidden = false; pd.scrim.hidden = !tap;
  pdPlace(); showArmed();
}
function pdHide() {
  clearTimeout(pd.timer);
  if (!pd.id) return;
  pd.anchor?.classList.remove('pd-on');
  pd.el.hidden = true; pd.scrim.hidden = true;
  Object.assign(pd, { id: null, anchor: null, tap: false, html: '' });
}
function pdPlace() {
  if (!pd.id || (pd.tap && F.isPhone())) return; // a phone: it is in the sheet (phPops)
  const el = pd.el, a = pd.anchor.getBoundingClientRect(), pad = 8, gap = 12;
  const list = document.querySelector('#page-view .silk-stash .silk-tiles')?.getBoundingClientRect();
  const z = Z(), w = el.offsetWidth * z, h = el.offsetHeight * z, beside = pd.anchor.closest('.silk-tiles') ? list : a; // it zooms with the screen (style.css)
  const y = Math.max(pad, Math.min(innerHeight - h - pad, a.top + a.height / 2 - h / 2));
  const clear = (x, top) => !list || x >= list.right || x + w <= list.left || top >= list.bottom || top + h <= list.top;
  let x = [beside.left - w - gap, beside.right + gap].find((v) => v >= pad && v + w <= innerWidth - pad && clear(v, y)), top = y;
  if (x === undefined) { // no room beside (one column): above or below the row, the side clear of the list first
    x = Math.max(pad, Math.min(innerWidth - w - pad, a.left));
    const ys = [a.top - gap - h, a.bottom + gap].filter((v) => v >= pad && v + h <= innerHeight - pad);
    top = ys.find((v) => clear(x, v)) ?? ys[0] ?? Math.max(pad, innerHeight - h - pad);
  }
  el.style.left = x / z + 'px'; el.style.top = top / z + 'px';
}
// Focus from the keyboard keeps it open; focus a click left behind doesn't.
const pdKeyed = (a) => a.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
// After each redraw: find the row again (or close: it's gone, loaded from the sheet, or no longer pointed at).
function pdDrawn() {
  if (!pd.id) return;
  const n = document.querySelector(`#page-view [data-pdetail="${CSS.escape(pd.id)}"]`), html = n ? V.protocolDetailMarkup(campaign, pd.id) : '';
  if (!html || (pd.tap ? /data-command="unload /.test(html) !== pd.mine : !(n.matches(':hover') || pdKeyed(n)))) return pdHide();
  pd.anchor = n; n.classList.add('pd-on');
  if (html !== pd.html || (!confirmArm && pd.el.querySelector('.armed'))) { pd.html = html; pd.el.innerHTML = html; }
  pdPlace();
}
document.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') pdTouch = Date.now(); }, true);
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch' || pd.tap) return;
  const a = e.target.closest?.('#page-view [data-pdetail]');
  if (!a) return;
  if (pd.anchor === a) return clearTimeout(pd.timer);
  clearTimeout(pd.timer);
  if (pd.id) pdShow(a); else pd.timer = setTimeout(() => a.isConnected && a.matches(':hover') && pdShow(a), 90); // scanning down the list: the next row's at once
});
document.addEventListener('pointerout', (e) => {
  if (e.pointerType === 'touch' || pd.tap) return;
  const a = e.target.closest?.('#page-view [data-pdetail]');
  if (!a || a.contains(e.relatedTarget)) return;
  clearTimeout(pd.timer);
  if (pd.anchor === a && !pdKeyed(a)) pdHide();
});
document.addEventListener('focusin', (e) => {
  const a = e.target.closest?.('#page-view [data-pdetail]');
  if (a && !pd.tap && e.target.matches(':focus-visible')) pdShow(a);
});
document.addEventListener('focusout', (e) => {
  if (pd.tap || !pd.anchor?.contains(e.target) || pd.anchor.contains(e.relatedTarget) || pd.anchor.matches(':hover')) return;
  pdHide();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && pd.id) { pdHide(); return; }
  const a = e.target.closest?.('#page-view [data-pdetail]');
  if (!a || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'i') { e.preventDefault(); pdShow(a); return; }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && a.matches('.silk-tile')) {
    const rows = [...a.parentElement.querySelectorAll('.silk-tile > .silk-pick')], i = rows.indexOf(a.querySelector('.silk-pick'));
    e.preventDefault();
    rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus();
  }
});
// A tap: a stash row opens its sheet instead of loading (its Swap still acts at once); a filled slot is picked as ever
// (the list shows what fits it), and a tap on the picked one opens its sheet. A tap on the scrim closes it, and goes
// no further.
document.addEventListener('click', (e) => {
  if (pd.tap && e.target === pd.scrim) { e.stopPropagation(); e.preventDefault(); pdHide(); return; }
  if (Date.now() - pdTouch > 800 || pd.el?.contains(e.target)) return;
  const a = e.target.closest?.('#page-view [data-pdetail]');
  if (!a || e.target.closest('.inv-acts, .silk-out')) return;
  if (a.matches('.silk-tile') || V.stashUi.sel === a.querySelector('[data-silk-sel]')?.dataset.silkSel) { e.stopPropagation(); e.preventDefault(); pdShow(a, true); feel.key('click'); }
}, true);
{ let asked = false; addEventListener('scroll', () => { if (!pd.id || asked) return; asked = true; requestAnimationFrame(() => { asked = false; pdPlace(); }); }, { capture: true, passive: true }); } // once a frame
addEventListener('resize', () => (pd.tap ? null : pdHide()));

// ---------- Loadout → Skills and talents, and the Toolkit (skills-view.mjs) ----------
// The page's tree is spent with clicks (data-command); a right-click on a ranks node takes a rank back
// (data-command-alt). A redraw keeps a focused tree node focused.
function skFocusKey() { return document.activeElement?.closest?.('#page-view [data-tn]')?.dataset.tn || null; }
function skRefocus(root, key) { if (!document.activeElement?.closest?.('[data-tn]')) root?.querySelector(`[data-tn="${CSS.escape(key)}"]`)?.focus({ preventScroll: true }); }
document.addEventListener('contextmenu', (e) => {
  const n = e.target.closest?.('[data-command-alt]');
  if (!n) return;
  e.preventDefault();
  run(n.dataset.commandAlt);
});
// The subclass prompt: the first time you're home with no pick, it brings you to Skills and talents once.
// It waits for the screen to be free: not in the intro, a fight or its result, a card or another full screen.
function subPrompt() {
  if (!V.subPromptDue(campaign) || introOn || lu.showing() || lu.pending() || ended || $('spoils')?.hidden === false || gainOpen() || document.querySelector('.class-pick') || ['combat', 'net'].includes(module)) return;
  subPrompted(campaign);
  save();
  loadoutTab = 'skills'; archView = classOf(campaign);
  notice('Choose your subclass.');
  feel.add('fresh', null);
  markDirty();
  if (module !== 'loadout') go('loadout', true);
}

// The Toolkit (key T, the page's button): your abilities and your bar of 11 keys. Drag an ability onto any key (one on
// another key swaps), drag a key's skill off the bar to clear it (Spike and SIGINT stay on); or click (tap) an ability, then a key. A key's ability tapped
// twice comes off. Keys change between fights: the commands say so in a fight. The fight tray's button opens it too
// (view.mjs trayMarkup); the fight runs on under it and its keys still work.
function tkOpen(arch) { tk = { arch: arch || (module === 'loadout' && archView) || classOf(campaign), pick: null }; ttHide(); feel.add('channel', null); renderToolkit(); }
function tkClose() { tk = null; renderToolkit(); }
function renderToolkit() {
  let el = $('toolkit');
  if (!tk) { if (el) { el.hidden = true; el.innerHTML = ''; renderToolkit.html = ''; } return; }
  if (!el) { el = document.createElement('div'); el.id = 'toolkit'; el.className = 'toolkit'; document.body.append(el); }
  const html = V.toolkitMarkup(campaign, tk.arch, tk);
  if (renderToolkit.html !== html || el.hidden) { el.innerHTML = html; renderToolkit.html = html; }
  el.hidden = false;
}
const tkKeyIndex = (k) => BAR_KEYS.indexOf(k);
function tkPlace(id, key) { tk.pick = null; run(`equip ${tk.arch} ${id} ${key}`); renderToolkit(); }
function tkClear(id) { tk.pick = null; run(`unequip ${tk.arch} ${id}`); renderToolkit(); }
document.addEventListener('click', (e) => {
  const open = e.target.closest?.('[data-toolkit]');
  if (open && !e.target.closest('#toolkit')) { tkOpen(open.dataset.toolkit); return; }
  if (!tk || !e.target.closest?.('#toolkit')) return;
  if (e.target.closest('[data-tk-close]')) { tkClose(); return; }
  const slot = e.target.closest('[data-tk-key]');
  if (slot) {
    const i = tkKeyIndex(slot.dataset.tkKey), there = slot.dataset.tkSkill;
    if (tk.pick && tk.pick.from === i) tkClear(tk.pick.id); // the same key twice: off the bar
    else if (tk.pick) tkPlace(tk.pick.id, slot.dataset.tkKey);
    else if (there) { tk.pick = { id: there, from: i }; feel.key('click'); renderToolkit(); }
    return;
  }
  const sk = e.target.closest('.tk-b[data-tk-skill]');
  if (sk) { tk.pick = tk.pick?.id === sk.dataset.tkSkill && tk.pick.from == null ? null : { id: sk.dataset.tkSkill, from: null }; feel.key('click'); renderToolkit(); }
});
document.addEventListener('dragstart', (e) => {
  const d = e.target.closest?.('#toolkit [data-tk-skill][draggable="true"]');
  if (!d) return;
  tkDrag = { id: d.dataset.tkSkill, from: d.dataset.tkKey ? tkKeyIndex(d.dataset.tkKey) : null, dropped: false };
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', tkDrag.id);
  ttHide();
});
document.addEventListener('dragover', (e) => {
  if (!tkDrag) return;
  const slot = e.target.closest?.('#toolkit [data-tk-key]');
  for (const x of document.querySelectorAll('#toolkit .tk-slot.hover')) if (x !== slot) x.classList.remove('hover');
  if (slot) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; slot.classList.add('hover'); }
});
document.addEventListener('drop', (e) => {
  if (!tkDrag) return;
  const slot = e.target.closest?.('#toolkit [data-tk-key]');
  if (!slot) return;
  e.preventDefault();
  tkDrag.dropped = true;
  if (tkKeyIndex(slot.dataset.tkKey) !== tkDrag.from) tkPlace(tkDrag.id, slot.dataset.tkKey);
});
document.addEventListener('dragend', () => {
  if (!tkDrag) return;
  const { id, from, dropped } = tkDrag;
  tkDrag = null;
  if (!dropped && from != null && tk) tkClear(id); // dragged off the bar
  else renderToolkit();
});
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape' && tk) { if (tk.pick) { tk.pick = null; renderToolkit(); } else tkClose(); e.stopImmediatePropagation(); return; }
  if (e.key !== 't' && e.key !== 'T') return;
  // T opens and closes it: anywhere but a text field, and on an empty prompt only as a capital (t starts commands).
  const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
  const prompt = e.target === $('command-input') && !e.target.value && e.key === 'T';
  if (typing && !prompt) return;
  if (introOn || !$('scene').hidden) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (tk) tkClose(); else tkOpen();
}, true);

// Themed hover tips: every title="" in the game shows in the game's own card instead of the browser's.
// The title moves to data-tt on first hover (so the browser's tip never shows) and the card follows the element.
// "Name: the rest" leads with the name in bold, like the item cards. Touch has no hover, so it is left alone.
document.addEventListener('click', (e) => { if (e.target.closest?.('button[data-command]')) ttHide(); }, true); // an action closes the tooltip it was under (the Counter's Sell left it over the meter's Count up)
function ttHide() { clearTimeout(tt.timer); clearTimeout(tt.out); tt.at = null; if (tt.el) tt.el.hidden = true; }
// A redraw replaces the element under a still pointer with a copy: the pointer leaves the old one and enters the new
// one. Leaving waits a beat, and the same tip on the copy carries on, so a live page never blinks its tip.
const ttSame = (a) => tt.el && !tt.el.hidden && a.dataset.tt === tt.text;
// A rule's card (WoW's grammar: name, kind, what it does, the answer muted), as html: the hover tip and the phone's
// peek sheet (tap for info) both show it.
function ttCardHtml(anchor, text) {
  // A runner on the map (runners-view.mjs): their Badge, as on their card.
  if (anchor.dataset.ttRunner) { const b = runnerBadge(campaign, anchor.dataset.ttRunner); if (b) return `<div class="tt-runner">${b}</div>`; }
  const m = text.match(/^([^:.\n]{2,40}): ([\s\S]+)$/);
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  // A line that starts with ▸ is the answer (fightread.mjs answerLine): muted, on its own line, like WoW's "Use:" line.
  // A line that starts Mastery is an ability's mastery (mastery.mjs masteryLine): teal, on its own line, like WoW's progress lines.
  const body = (t) => esc(t).replace(/\n▸ ([^\n]*)/g, '<span class="tt-ans">▸ $1</span>').replace(/\n(Mastery [1-3] · [^\n]*)/g, '<span class="tt-mastery">$1</span>');
  // data-tt-kind: the kind line under the name, muted, like WoW's "Instant · 8 sec cooldown" (a tray key's); data-tt-state:
  // what holds right now, a "tone|text" line each (view.mjs trayMarkup), coloured by its job like WoW's red "Not ready yet".
  const state = (anchor.dataset.ttState || '').split('\n').filter(Boolean).map((l) => { const [tone, ...t] = l.split('|'); return `<span class="tt-state ${tone}">${esc(t.join('|'))}</span>`; }).join('');
  const kind = (m && anchor.dataset.ttKind ? `<span class="tt-kind">${esc(anchor.dataset.ttKind)}</span>` : '') + state;
  const box = document.createElement('div');
  box.innerHTML = m ? `<b>${esc(m[1])}</b>${kind}${body(m[2][0].toUpperCase() + m[2].slice(1))}` : body(text);
  // Icons the text can't carry (a contract's pay chips) ride in the element's <template class="tt-more">, before the answer.
  const more = anchor.querySelector(':scope > template.tt-more');
  // A template with data-body is the card's whole body (view.mjs gearSquare's rows): the text stays for a reader.
  if (more?.hasAttribute('data-body') && m) { box.innerHTML = `<b>${esc(m[1])}</b>${kind}<span class="tt-more tt-rows"></span>`; box.lastChild.append(more.content.cloneNode(true)); return box.innerHTML; }
  if (more) { const m2 = document.createElement('span'); m2.className = 'tt-more'; m2.append(more.content.cloneNode(true)); box.insertBefore(m2, box.querySelector('.tt-ans')); }
  return box.innerHTML;
}
function ttShow(anchor) {
  const text = anchor.dataset.tt;
  if (!text || !anchor.isConnected) return ttHide();
  if (!tt.el) { tt.el = document.createElement('div'); tt.el.className = 'tt'; tt.el.setAttribute('role', 'tooltip'); document.body.append(tt.el); }
  tt.el.innerHTML = ttCardHtml(anchor, text);
  tt.text = text;
  tt.el.hidden = false;
  const r = anchor.getBoundingClientRect(), w = tt.el.offsetWidth, h = tt.el.offsetHeight, pad = 8;
  let x = Math.min(Math.max(pad, r.left + r.width / 2 - w / 2), innerWidth - w - pad), y = r.bottom + 8;
  if (y + h > innerHeight - pad) y = Math.max(pad, r.top - h - 8);
  // A room's tip never covers its open card (#fp-pop): above the room instead, else beside the card.
  const pop = anchor.closest('.fp-room') && $('fp-pop'), c = pop && !pop.hidden && pop.offsetWidth ? pop.getBoundingClientRect() : null;
  const hits = (x0, y0) => c && x0 < c.right && x0 + w > c.left && y0 < c.bottom && y0 + h > c.top;
  if (hits(x, y)) {
    const up = Math.max(pad, r.top - h - 8);
    if (!hits(x, up)) y = up;
    else x = c.left - w - 8 >= pad ? c.left - w - 8 : Math.min(innerWidth - w - pad, c.right + 8);
  }
  tt.el.style.left = x + 'px'; tt.el.style.top = y + 'px';
}
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch') return;
  const a = e.target.closest?.('[title], [data-tt]');
  if (!a || a.closest('[data-ptip]') || a.matches('.mpkt')) return ttHide();
  if (a.hasAttribute('title')) { const t = a.getAttribute('title'); a.removeAttribute('title'); if (t) a.dataset.tt = t; }
  if (tt.at === a) return;
  if (ttSame(a)) { clearTimeout(tt.out); tt.at = a; ttShow(a); return; } // the same tip on a redrawn copy: keep it up
  ttHide(); tt.at = a;
  tt.timer = setTimeout(() => tt.at === a && ttShow(a), 280);
});
document.addEventListener('pointerout', (e) => {
  if (!tt.at || tt.at.contains(e.relatedTarget)) return;
  if (tt.el && !tt.el.hidden) { clearTimeout(tt.out); const was = tt.at; tt.out = setTimeout(() => tt.at === was && ttHide(), 60); } else ttHide();
});
for (const ev of ['pointerdown', 'keydown', 'scroll', 'blur']) addEventListener(ev, ttHide, { capture: true, passive: true });
// Touch has no hover: a tap on a fight's reading (a part's name cell, a tell chip, a gear chip) shows its card for a
// few seconds. The board redraws on the tap (it targets the part), so the card finds its element again by a selector.
let ttTap = null, ttTouch = false;
document.addEventListener('pointerdown', (e) => { ttTouch = e.pointerType === 'touch'; ttTap = null; }, true); // the next tap ends the last card
document.addEventListener('click', (e) => {
  if (!ttTouch) return;
  const a = e.target.closest?.('#board .bname[title], #board .bname[data-tt], #board .intent.tell, #hud .gfx, #levelup .lu-row');
  if (!a) return;
  const row = a.closest('[data-target]'), sel = a.matches('.lu-row') ? `#levelup .lu-row[data-lu="${CSS.escape(a.dataset.lu)}"]` : a.matches('.gfx') ? `#hud .gfx[data-fx="${CSS.escape(a.dataset.fx)}"]` : a.matches('.intent.tell') ? `#board .intent.tell[data-k="${CSS.escape(a.dataset.k || '')}"]` : row ? `#board .bpart[data-target="${CSS.escape(row.dataset.target)}"] .bname` : null;
  if (sel) { ttTap = { sel, until: performance.now() + 3500, at: null }; requestAnimationFrame(ttTapTick); }
});
function ttTapTick() {
  if (!ttTap) return;
  // It never sits over a card that takes the screen (the spoils, a tip, the level-up): those end it.
  if (performance.now() > ttTap.until || !$('spoils').hidden || !$('tip').hidden || ($('levelup')?.hidden === false && !ttTap.sel.startsWith('#levelup'))) { ttTap = null; return ttHide(); }
  const a = document.querySelector(ttTap.sel);
  if (!a || ttTap.at === a) return;
  if (a.hasAttribute('title')) { const t = a.getAttribute('title'); a.removeAttribute('title'); if (t) a.dataset.tt = t; }
  ttTap.at = a; tt.at = a; ttShow(a);
}
// A part's cue that names another part (a Mutex: "locks Encryptor"): hovering it lights the row it reaches.
document.addEventListener('pointerover', (e) => {
  // A tether between rows (view.mjs tethers) lights both ends.
  const c = e.target.closest?.('#board .pcue[data-link], #board .tether[data-links]');
  const ids = c ? (c.dataset.link ? [c.dataset.link] : c.dataset.links.split(' ')) : [];
  document.querySelectorAll('#board .bpart.linked').forEach((r) => { if (!ids.includes(r.dataset.target)) r.classList.remove('linked'); });
  for (const id of ids) document.querySelector(`#board .bpart[data-target="${CSS.escape(id)}"]`)?.classList.add('linked');
});

// The ability effects playtest (?playtest=fx, abilityfx-playtest.mjs): its panel fires each effect on a part of the
// paused fight, through the same gate a fight's hits go through (Screen effects, Motion), falling back the same way.
if (playtest === 'fx') import('./abilityfx-playtest.mjs').then(({ mountFxPlaytest, abilityOfKey }) => { // loaded only here
  const fxRow = (id) => partRow(id) || document.querySelector('#board .bpart');
  mountFxPlaytest({
    parts: () => (campaign.encounter?.virus?.parts || []).filter((p) => alive(p)).map((p) => ({ id: p.id, name: p.name })),
    level: () => campaign.settings.screenFx || 'medium',
    setLevel: (l) => { screenFxCommand(campaign, `screen fx ${l}`); markDirty(); },
    motion: () => !!campaign.settings.motion,
    setMotion: (on) => { campaign.settings.motion = on; markDirty(); },
    plain: (id, { result }) => { if (fxLevel() !== 'minimal') hitfx.strike(fxRow(id), { kind: 'you', result }); },
    // From its key: the ability's own key on this tray, else the tray's first key standing in for it (said so); with the
    // key hidden, the fallback a fight uses when its key isn't on screen: your bar.
    mates: () => matesOf(campaign).map((m) => m.who),
    // A status on the part (its mark shows on the board) for a hit to cash in: Exposed (on a crit), Quarantined, Hooked,
    // Tagged (a burn's tick); '' clears them.
    mark: (id, k) => { const p = part(campaign, id), e = campaign.encounter; if (!p || !e) return; for (const m of ['exposed', 'quarantined', 'hooked', 'tagged']) p[m + 'Until'] = 0; if (k) p[k + 'Until'] = e.cycle + 2; markDirty(); },
    warm: () => feel.abilityPreview('a', '', null), // wakes the audio and loads the samples
    fire: (key, id, { power, crit, result, hidden, who, tier = 1, marks = [], left = null, broke = null, sound = 'off' }) => {
      // Its sound (abilitysound.mjs): today's voice for the result on the number's beat, or the ability's own in a style.
      const voice = (plan) => {
        if (sound === 'off' || key.endsWith(':tick')) return;
        const t = plan ? { travel: plan.travel, hold: plan.hold, impact: plan.impact, stop: plan.stop } : null;
        if (sound !== 'today' && feel.abilityPreview(sound, key, t, { result, power, tier: who ? 1 : tier })) return;
        feel.preview(result === 'miss' ? 'miss' : result === 'chit' ? 'chit' : crit ? 'crit' : 'hit', { amount: Math.round(power * 60) }, (t?.impact || 0) / 1000);
      };
      if (fxLevel() === 'minimal' || !canMove()) { voice(null); return 'none'; }
      const R = recipeOf(key), row = R?.on === 'you' ? null : fxRow(id), ability = abilityOfKey(key), tick = key.endsWith(':tick');
      const own = ability && document.querySelector(`#tray .ability[data-ability="${CSS.escape(ability)}"]`), stand = !tick && !hidden && !own;
      const keyEl = stand ? document.querySelector('#tray .ability') : null;
      const plan = abilityfx.play(key, row, { power, crit, result, marks, broke, left: tick ? left : null, ability, keyEl, noKey: !!hidden, who: who || null, kind: who ? 'crew' : 'you', origin: tick ? 'here' : who ? 'crew' : 'key', tier: who ? 1 : tier, onImpact: row ? () => hitfx.jolt(row, result) : null });
      voice(plan || null);
      if (plan) { window.__fxPlan = { travel: plan.travel, hold: plan.hold, impact: plan.impact, stop: plan.stop, dur: plan.dur, from: plan.from }; return stand && keyEl ? 'stand-in' : 'fx'; } // the playtest's last plan, for review captures
      if (row) hitfx.strike(row, { kind: 'you', result });
      return 'plain';
    },
    // A virus attack (virussound.mjs ATTACKS) as a fight draws it (fire): its chip's strike (chipfx.mjs) from the part's
    // chip to your bar, or the chip's ghost flying there where its theme has none to fly; with no theme, the ghost and
    // the lash; a replicate's copies land on the part's own bar, standing in for the fragment; a patch swells and clamps
    // shut where it is. Its number shows on the impact, and its sound plays: today's voice, or its own in a style.
    attack: (key, id, { result, power, sound = 'off' }) => {
      const A = ATTACKS[key], plan = OWN_PLAN[key] || STRIKE_PLAN[A.theme], drawn = fxLevel() !== 'minimal' && canMove(), land = drawn ? plan.impact : 0, frac = power / 5;
      if (A.does) result = 'hit';
      const chipEl = fxRow(id)?.querySelector('[data-k]') || document.querySelector('#board [data-k]') || fxRow(id), chip = chipEl?.getBoundingClientRect();
      if (drawn && chip?.width) {
        const ghost = chipEl.cloneNode(true); ghost.querySelector('.fxin')?.remove();
        fire({ rect: chip, html: ghost.outerHTML, cls: `now${A.does && !A.theme ? ' patch' : key === 'replicate' ? ' replicate' : ''}`, th: A.theme || '' }, [fxRow(id)?.dataset.target]);
        if (key === 'lash') lash.lash({ from: lashFrom(fxRow(id)?.dataset.target), bar: document.querySelector(BAR), power, heavy: result === 'crit' || result === 'charge', mode: 'hit', full: fxLevel() === 'full' });
      }
      const today = A.does ? { blind: 'blind', patch: 'patch', cast: 'hurt', seal: 'patch' }[key] : { crit: 'hurtcrit', blocked: 'interrupt', evaded: 'evade' }[result] || 'hurt'; // (a replicate has no voice today; a charge and a boss's beat play the hurt)
      if (sound !== 'off' && !(sound !== 'today' && feel.attackPreview(sound, key, plan, { result, power }, drawn)) && today) feel.preview(today, { frac }, land / 1000);
      feel.beat(land);
      if (key === 'blind') { feel.add(() => flash('SCRAMBLED')); feel.add('blind', '.board .brow.bpart', null, { silent: true }); }
      else if (key === 'patch') feel.add('patch', row(fxRow(id)?.dataset.target), '+◆', { silent: true });
      else if (key === 'cast') feel.add(() => flash('DOUBLE EXTORTION compiles'));
      else if (key === 'seal') for (const p of campaign.encounter?.virus?.parts || []) { if (alive(p)) feel.add('patch', row(p.id), '+◆', { silent: true }); }
      else if (key === 'replicate') { /* the fragment's row is its mark in a fight */ }
      else if (result === 'evaded' || result === 'blocked') feel.add(result === 'evaded' ? 'evade' : 'interrupt', MINE, result.toUpperCase(), { silent: true });
      else {
        feel.add(() => shake(power, result === 'crit' || result === 'charge'));
        feel.add(result === 'crit' ? 'hurtcrit' : 'hurt', MINE, `−${Math.max(1, Math.round(frac * (defender(campaign).max || 100)))}`, { frac, size: 1 + power * 0.8 + (result === 'crit' ? 0.3 : 0), silent: true, noEdge: drawn, softEdge: !drawn, noFlash: drawn, floatAt: BAR, x: 0.5 });
      }
      feel.beat(0); feel.flush();
      return drawn ? 'fx' : 'none';
    },
  });
});

// The Level chip's card (view.mjs xpMixCard, the picked *Chip card*): this level's XP by kind and which kinds' Fresh is
// ready, under the chip while the pointer is on it. Built on hover only.
{
  const who = $('whoami'); let card = null;
  const hide = () => { card?.remove(); card = null; };
  who?.addEventListener('pointerenter', (ev) => {
    if (ev.pointerType === 'touch' || !who.hasAttribute('data-mix')) return;
    hide(); const r = who.getBoundingClientRect();
    card = document.createElement('div'); card.className = 'x-card-host'; card.innerHTML = V.xpMixCard(campaign);
    card.style.transform = `translate(${Math.round(Math.max(8, Math.min(r.left, innerWidth - 316)))}px, ${Math.round(r.bottom + 8)}px)`;
    document.body.append(card);
  });
  who?.addEventListener('pointerleave', hide);
  who?.addEventListener('click', hide);
}
