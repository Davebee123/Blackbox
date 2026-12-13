import { createSound } from './sound.mjs';
import { PICKED } from './abilitysound.mjs';
import { PICKED as THEIR_PICK } from './virussound.mjs';
import { createSoundtrack, halcyonCarrier } from './soundtrack.mjs';
import { outputOf } from './mixout.mjs';
import { createPlaces } from './places.mjs';
import { glyph } from './glyphs.mjs';
import { BEAT } from './cues.mjs';

// BLACKBOX feedback language. Every kind of event has ONE signature, made of
// up to three layers that say the same thing:
//   motion  (a flash or shake on the thing it happened to, plus a floating number)
//   sound   (opt-in, one voice per kind made of recorded samples; see sound.mjs)
//   touch   (vibration, on phones that support it: Android browsers)
// Effects are queued by react() and flushed after the screen re-renders, so
// they land on the fresh elements. beat(ms) sets when the next ones land: a cycle's damage numbers
// come one after another (dmgfx.mjs), each with its own flash, sound and number.

export const SIGNS = {
  // You put something on a part: a mark (Exposed, Tagged, Hooked, Throttled, Quarantined), a burn, a helper.
  mark: { flash: 'fx-mark', float: 'mark', voice: 'mark', buzz: [6, 20, 6] },
  burn: { flash: 'fx-burn', float: 'burn', voice: 'burn', buzz: 10 },
  helper: { flash: 'fx-daemon', float: 'helper', voice: 'helper', buzz: [5, 15, 5] },
  // Something on you: a shield, or a buff.
  shield: { flash: 'fx-good', float: 'you', voice: 'shield', buzz: 12 },
  buff: { flash: 'fx-good', float: 'you', voice: 'buff', buzz: 8 },
  // A virus part attacks: its row lunges (the hit on you has its own sound).
  strike: { flash: 'fx-strike', float: 'atk' },
  // You damaged a part.
  hit: { flash: 'fx-hit', float: 'amber', voice: 'hit', buzz: 10 },
  // A conditional rule of your gear fired (Clock Skew's crit): its HUD chip flashes and its name floats. No sound of its own.
  gear: { flash: 'fx-gear', float: 'gear' },
  // You fired inside the Sync Window.
  sync: { flash: 'fx-sync', float: 'sync', voice: 'sync', buzz: [8, 18, 8] },
  surprise: { flash: 'fx-surprise', float: 'surprise', voice: 'sync', buzz: [8, 18, 8, 18, 8] },
  // A part broke.
  break: { flash: 'fx-break', float: 'bright', voice: 'break', buzz: [20, 40, 60] },
  // Your skill missed: the cooldown is gone and nothing happened.
  miss: { flash: 'fx-nope', float: 'dim', voice: 'miss', buzz: [6, 40, 6] },
  // An attack missed you.
  evade: { flash: 'fx-shove', float: 'you', voice: 'evade', buzz: 10 },
  // Your hit crit: bigger number, brighter hit.
  crit: { flash: 'fx-hit', float: 'crit', voice: 'crit', buzz: [15, 25, 45] },
  // An enemy crit you: heavier than a hurt.
  hurtcrit: { flash: 'fx-hurt', float: 'hot big', edge: true, voice: 'hurtcrit', buzz: [60, 40, 140] },
  // Something hit YOU (your server, or your Integrity on a run).
  hurt: { flash: 'fx-hurt', float: 'hot', edge: true, voice: 'hurt', buzz: 80 },
  // The Encryptor stacked more encryption on you.
  encrypt: { flash: 'fx-hurt', float: 'hot', edge: true, voice: 'encrypt', buzz: [30, 30, 60] },
  // Encryption ate some of you this cycle (softer than a hit: it happens every cycle).
  drain: { flash: 'fx-hurt', float: 'hot', voice: 'drain', buzz: 20 },
  // Your attack timers went dark.
  blind: { flash: 'fx-enrage', float: 'hot', voice: 'blind', buzz: [10, 20, 10, 20] },
  // A Mutex's lock took (some of) your hit: the lock's number, in steel, beside the damage that got through.
  absorb: { float: 'steel', voice: 'chit', buzz: 6 },
  // You broke an armor chit (no damage, but progress).
  chit: { flash: 'fx-hit', float: 'amber', voice: 'chit', buzz: 8 },
  // Your command's whole hit went into a ◆ (◆ ABSORBED): steel, what protects a part, never a miss's dim or a threat's red.
  absorbed: { flash: 'fx-hit', float: 'steel', voice: 'chit', buzz: 8 },
  // A part patched a chit back.
  patch: { flash: 'fx-enrage', float: 'hot', voice: 'patch', buzz: [10, 20] },
  // You pushed an attack back.
  interrupt: { flash: 'fx-shove', float: 'you', voice: 'interrupt', buzz: 15 },
  // The virus adapted after a break.
  escalate: { flash: 'fx-enrage', voice: 'escalate', buzz: [10, 30, 10] },
  // A boss crosses into its next act (actbreak.mjs): the break (sound.mjs actbreak), two knocks and a long one.
  act: { voice: 'actbreak', buzz: [40, 60, 40, 60, 160] },
  // Your command was refused.
  nope: { flash: 'fx-nope', voice: 'nope', buzz: [8, 40, 8] },
  // Something lands at the end of this cycle and time is almost up.
  prewarn: { flash: 'fx-urgent', voice: 'prewarn', buzz: 25 },
  // You changed screens: a channel change (sound only).
  channel: { voice: 'channel' },
  // A cycle resolved: the timeline turns over (a faint tick you feel more than notice).
  cycle: { flash: 'fx-cycle', voice: 'cycle', buzz: 4 },
  // A siege or breach chipped your server between fights.
  chip: { flash: 'fx-still', float: 'hot', voice: 'drain', buzz: 8 },
  // You jacked in at your wall.
  jackin: { flash: 'fx-good', voice: 'jackin', buzz: [14, 30, 14] },
  // You connected to a server (the modem handshake) or hung up.
  hangup: { voice: 'hangup' },
  // The pager went off (new mail, an offer, a contract ready, the network). detail.alert: a breach.
  pager: { flash: 'fx-pager', voice: 'pager', buzz: [30, 60, 30] },
  // A daemon acted for you.
  daemon: { flash: 'fx-daemon', voice: 'daemon', buzz: 6 },
  // Good news: scan, trace, loot, lead, origin found.
  good: { flash: 'fx-good', float: 'you', voice: 'good', buzz: 12 },
  // A vault, a locked folder or an upgrade opened; loot recovered; encryption broken.
  unlock: { flash: 'fx-good', float: 'you', voice: 'unlock', buzz: [12, 30, 20] },
  // A vault opened: the Dial (roomfx.mjs draws it on the map). detail.n: its files.
  vault: { voice: 'vault', buzz: [8, 160, 8, 160, 8, 220, 30] },
  // The other room verbs (roomfx.mjs draws them on the map): a cache, a bait cache, a rest, files into your pack, a vault
  // key won, a program built in a socket.
  cache: { voice: 'cache', buzz: [10, 60, 6, 60, 6] },
  bait: { voice: 'bait', buzz: [10, 120, 40, 40, 160] },
  rest: { voice: 'rest', buzz: [20, 700, 20] },
  files: { voice: 'files', buzz: [8, 140, 8] },
  key: { voice: 'key', buzz: [10, 780, 20] },
  socket: { voice: 'socket', buzz: [6, 300, 24] },
  // You pulled a file into your pack.
  pickup: { flash: 'fx-good', float: 'you', voice: 'pickup', buzz: 12 },
  // The fight is won.
  win: { flash: 'fx-win', voice: 'win', buzz: [30, 60, 90] },
  // A boss is down, or a server is yours.
  bosswin: { flash: 'fx-win', voice: 'bosswin', buzz: [30, 60, 90, 60, 140] },
  // A level gained (levelup-ui.mjs).
  levelup: { flash: 'fx-win', voice: 'levelup', buzz: [30, 60, 90] },
  // Crash or disconnect.
  lose: { flash: 'fx-hurt', edge: true, voice: 'lose', buzz: [250] },
  // A puzzle room's board (puzzle-view.mjs): a firewall going up, the worm copying into a node, a node discharging, a
  // ping going out, a dig, the Tracker's step, and a board lost (lighter than a disconnect).
  pzwall: { voice: 'firewall', buzz: 10 },
  pzspread: { voice: 'spread', buzz: [6, 20, 6] },
  pzzap: { voice: 'zap', buzz: 8 },
  pzping: { voice: 'ping', buzz: 6 },
  pzdig: { voice: 'dig', buzz: 14 },
  pzstep: { voice: 'step', buzz: 5 },
  pzfail: { voice: 'fizzle', buzz: [30, 40, 60] },
  // A move that took (a tile turned, a lock given), a right letter or answer (a pip), a wrong one (the letter comes off).
  pzturn: { voice: 'ack', buzz: 5 },
  pzok: { voice: 'pip', buzz: 6 },
  pzno: { voice: 'key-back', buzz: 14 },
  // Cues (routines.mjs CUES): while your program plays, when to look back. Sound and touch only: the tell's heartbeat
  // (one beat), Low's crossing, a yellow drop.
  cuetell: { voice: 'chime-tell', buzz: [6, 30, 6] }, // Look back, C Chime (cues.mjs)
  cuelow: { voice: 'chime-low', buzz: [20, 40, 20] },
  cuedrop: { voice: 'chime-drop', buzz: 12 },
  // One sound per meaning (cues.mjs, the palette), each with a good thing's look. detail carries a voice's options.
  ack: { flash: 'fx-good', float: 'you', voice: 'ack', buzz: 12 }, // your change took
  news: { flash: 'fx-good', float: 'you', voice: 'news', buzz: 12 }, // you learned something
  offer: { voice: 'news-quiet', buzz: 12 }, // News a step quieter, for what comes often
  pack: { flash: 'fx-good', float: 'you', voice: 'pack', buzz: 12 }, // it went into your pack
  caught: { flash: 'fx-daemon', voice: 'pack-violet', buzz: 12 }, // a daemon into your pack, in its voice
  opening: { flash: 'fx-good', float: 'you', voice: 'opening', buzz: 12 }, // in a fight, act now
  bonus: { flash: 'fx-good', float: 'you', voice: 'bonus', buzz: 12 }, // a little extra for playing well
  mend: { flash: 'fx-good', float: 'you', voice: 'mend', buzz: 12 }, // you're whole again
  fresh: { flash: 'fx-good', float: 'you', voice: 'fresh', buzz: [12, 30, 20] }, // something opened up
  earned: { flash: 'fx-good', float: 'you', voice: 'earned', buzz: [12, 30, 20] }, // long work finished
  drop: { flash: 'fx-good', float: 'you', voice: 'drop', buzz: 12 }, // an item, by rarity (detail.rarity)
  achievement: { voice: 'achievement', buzz: [12, 30, 20] }, // detail.points
  coins: { flash: 'fx-good', float: 'you', voice: 'coins', buzz: [12, 30, 20] }, // you were paid: the card's payout
  paid: { flash: 'fx-good', float: 'you', voice: 'coins-short', buzz: 12 }, // you were paid, with no card
  cut: { flash: 'fx-good', float: 'you', voice: 'interrupt', buzz: 12 }, // you pushed an attack back
};

// Voices too faint to duck the place beds under (places.mjs) for.
const QUIET_VOICES = new Set(['cycle', 'channel']);

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// A phone holds one vibration: each call replaces the last. So the signs that buzz together pick one: the highest
// rank's pattern, and nothing lower replaces it while it plays. The cycle tick buzzes only when nothing else does.
const BUZZ_RANK = { act: 7, bosswin: 6, lose: 6, win: 5, levelup: 5, break: 4, crit: 3, hurtcrit: 3, hurt: 2, hit: 1, cycle: -1 };
const buzzLength = (p) => [].concat(p).reduce((a, b) => a + b, 0);
// A touch screen (the pointer is a finger): the only place a buzz is felt.
const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export function buzzer(vibrate, clock = () => performance.now(), defer = queueMicrotask) {
  let held = null, pending = null;
  const commit = () => {
    const p = pending; pending = null;
    if (held && clock() < held.until && p.rank < held.rank) return;
    vibrate(p.pattern);
    held = { rank: p.rank, until: clock() + buzzLength(p.pattern) };
  };
  return (kind, pattern) => {
    const rank = BUZZ_RANK[kind] ?? 0;
    if (pending) { if (rank > pending.rank) pending = { rank, pattern }; return; }
    pending = { rank, pattern };
    defer(commit);
  };
}

export function createFeel({ settings, reducedMotion, queued = () => {}, calm = null }) {
  let queue = [];
  let muting = false, wordless = false;
  let beatMs = 0;
  // Numbers rising off the same spot close together take turns: a lane each (motion), or a stacked list
  // (detail.stack: Effects minimal, Motion off), so separate hits never print over each other.
  const lanes = new Map();

  const sound = createSound();
  const track = createSoundtrack(() => sound.context());
  const places = createPlaces(() => sound.context(), { clip: (buf, gain) => sound.clip(buf, gain) });
  // Voices that would land on one moment wait their turn (cues.mjs BEAT): detail.wait (ms) holds one back; hold(ms) holds
  // every queued voice until a moment's own sound has landed (a boss's Toll); space(ms) gives each voice in a moment its
  // own slot, a beat clear of the others, the earliest free at or after when it was meant (Mapped).
  let holdUntil = 0, spaceUntil = 0, slots = [];
  function slot(delayMs = 0) {
    const now = performance.now();
    let t = now + Math.max(0, delayMs);
    if (t >= spaceUntil) return t - now;
    slots = slots.filter((x) => x > now - BEAT);
    for (let moved = true; moved;) { moved = false; for (const x of slots) if (Math.abs(x - t) < BEAT) { t = x + BEAT; moved = true; } }
    slots.push(t);
    return t - now;
  }
  function voice(name, detail) {
    if (!settings().sound || !name) return;
    sound.play(name, detail, slot(Math.max(detail?.wait || 0, holdUntil - performance.now())) / 1000);
    if (!QUIET_VOICES.has(name)) places.duck(); // the place beds dip under every game sound but the faint ones
  }

  const buzzOne = buzzer((pattern) => { try { navigator.vibrate(pattern); } catch { /* not allowed yet */ } });
  function buzz(pattern, kind) {
    if (!settings().haptics || !pattern || !navigator.vibrate || !coarse()) return; // a touch screen's: a desktop's browser logs the call as blocked
    buzzOne(kind, pattern);
  }

  // src (dmgfx.mjs): { kind, icon, label }: the number gets its kind's icon and colour, and says its source.
  // r: el's box, read before play() writes anything (a read after a write lays the screen out again).
  // home (the Home callouts): the word rises off the thing it names, by kind: 'pips' (a part's ◆), 'chip' (a tell's or
  // an attack's chip), 'key' (your key), 'sync' (the Sync Window), 'bar' (your bar), 'tag' (a mark's tag), 'status'
  // (the Status column). Two words on one thing in one beat stack.
  // pop (your hit on a part): the Slam by its share of the part (0-1): a small one pops 1.3 and goes, a big one (45% or
  // more) drops onto the part and bounces before it rises; hold: a blow on you of 35% or more holds 1.5 s.
  // calm (calm.mjs): the program's small hit pops small; two numbers on one part sum into one.
  function float(r, text, color, size = 0, o = {}) {
    const q = !o.home && calm?.float(color, size, o);
    return floatNow(r, text, color, size, q ? { ...o, ...q } : o);
  }
  function floatNow(r, text, color, size = 0, { src = null, spot = '', stack = false, x = 0, home = '', pop = false, share = 0, hold = false, phone = false } = {}) {
    if (!r?.width || !text) return;
    if (home) { floatHome(r, text, color, home, spot); return; }
    const f = document.createElement('div');
    const still = reducedMotion() || stack;
    f.className = `fx-float ${color}${src ? ` src k-${src.kind}` : ''}${still ? ' still' : ''}`;
    if (src) {
      f.innerHTML = `${src.face ? `<span class="fx-nface">${src.face}</span>` : glyph(src.icon, 'fx-ico')}<span>${esc(text)}</span>`; // a daemon's number wears its face (daemonfx.mjs)
      f.title = src.label;
      f.setAttribute('role', 'img');
      f.setAttribute('aria-label', src.label);
    } else f.textContent = text;
    if (size) f.style.setProperty('--size', size.toFixed(2));
    if (pop && !still && phone) { // a phone's Weighted hit: it pops 1.3 to 2.1 by its share (a crit a quarter more), a big one held at its peak
      const k = Math.max(0, Math.min(1, share + (/crit/.test(color) ? 0.25 : 0)));
      f.classList.add('pop', 'ph-pop', ...(k >= 0.35 ? [k >= 0.7 ? 'ph-hold2' : 'ph-hold1'] : []));
      f.style.setProperty('--pop', (1.3 + 0.8 * k).toFixed(2));
    } else if (pop && !still) { const k = Math.max(0, Math.min(1, share)); f.classList.add('pop', k >= 0.45 ? 'pop-big' : 'pop-small'); f.style.setProperty('--k', k.toFixed(2)); f.style.animationDuration = `${(0.72 + 0.7 * k).toFixed(2)}s`; }
    if (hold && !still) f.classList.add('held');
    const now = performance.now(), was = spot && lanes.get(spot);
    const n = was && now - was.t < (stack ? 1000 : 700) ? was.n + 1 : 0;
    const q = !stack && was && now - was.t < 150 ? (was.q || 0) + 1 : 0; // two in one beat: the second a line under the first (big numbers are wider than a lane)
    if (spot) lanes.set(spot, { t: now, n, q });
    const lane = stack ? 0 : [0, 1, -1][n % 3];
    f.style.setProperty('--dx', stack ? '0px' : `${Math.round((Math.random() - 0.5) * 14 + lane * 12)}px`);
    const word = !/\d/.test(text); // a word (BROKEN) sits mid-bar, clear of the number at its right end
    f.style.left = `${r.left + r.width * (x || (word ? 0.45 : 0.72)) + lane * 58}px`;
    f.style.top = `${r.top + r.height * 0.3 + (stack ? Math.min(n, 6) * 19 : Math.min(q, 3) * Math.round(26 * (size || 1)))}px`;
    document.body.appendChild(f);
    calm?.floated(f, text, color, spot, '');
    setTimeout(() => f.remove(), 1600);
  }

  function floatHome(r, text, color, home, spot) {
    const f = document.createElement('div');
    const small = /^(chip|key|sync|status)$/.test(home);
    f.className = `fx-float home h-${home} ${color}${small ? ' small' : ''}${reducedMotion() ? ' still' : ''}`;
    f.textContent = text;
    const now = performance.now(), key = `home:${spot}`, was = lanes.get(key);
    const m = was && now - was.t < 700 ? was.n + 1 : 0;
    lanes.set(key, { t: now, n: m });
    let left = r.left, top = r.top - 18 - m * 18;
    if (home === 'bar') { left = r.left + r.width * 0.3; top = r.top - 26 - m * 18; }
    else if (home === 'tag') { left = r.right + 6; top = r.top - m * 18; }
    else if (home === 'sync') { left = r.right + 10; top = r.top - 12 - m * 17; }
    else if (home === 'chip') { left = r.left + 4; top = r.top - 20 - m * 17; }
    else if (home === 'key') { left = r.left + 8; top = r.top - 20 - m * 17; }
    else if (home === 'status') { top = r.top - 2 + m * 17; }
    else if (home === 'part') { top = r.top - 24 - m * 20; } // a word off the part's name
    // Near the right edge it hangs leftward off the same point, so it never leaves the screen (no read after the write).
    if (left > innerWidth * 0.78) { f.style.right = `${Math.max(4, innerWidth - left - 40)}px`; f.style.left = 'auto'; }
    else f.style.left = `${left}px`;
    f.style.top = `${top}px`;
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1100);
  }

  // What the effects put on the page (flashes, numbers, the edge) goes up in one batch a frame, after the frame's layout
  // and before its paint (a ResizeObserver's turn): every box a number rises from is read there for free, the classes a
  // flash restarts come off (one style pass), then everything goes on. Each effect alone used to force a layout of the
  // screen (2–3 ms on a phone). What a timer or the tick writes shows no sooner than that frame's paint, and a delayed
  // effect's sound and buzz still go off on its timer.
  let later = [], asked = false;
  const afterLayout = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { afterLayout.disconnect(); showLater(); }) : null;
  function showLater() { asked = false; const items = later; later = []; show(items); }
  function showSoon(items) {
    if (!items.length) return;
    if (document.hidden) { show(items); return; } // no frames come while hidden
    later.push(...items);
    if (asked) return;
    asked = true;
    if (afterLayout) { afterLayout.observe(document.body); requestAnimationFrame(() => {}); } // a fresh observation reports at the next frame's layout
    else requestAnimationFrame(showLater);
  }
  function show(items) {
    const shake = !reducedMotion(), flashes = [];
    for (const it of items) {
      const { sign, target, label, detail } = it;
      const els = typeof target === 'string' ? [...document.querySelectorAll(target)] : target ? [target] : [];
      // detail.noFlash: the number only; detail.quiet: a smaller, dimmer number (a crewmate's).
      if (!detail?.noFlash && sign.flash) for (const el of els) flashes.push([el, shake || !sign.flash.match(/nope|hurt|strike/) ? sign.flash : 'fx-still']);
      // detail.silent: the look without the sound or buzz (a crewmate's hit when yours already sounds).
      // detail.softEdge: a fainter edge in place of the lash (a hit on you with Effects minimal, or Motion off).
      if ((sign.edge || detail?.softEdge) && !detail?.silent && !detail?.noEdge) { const el = document.getElementById('fx-edge'); if (el) flashes.push([el, 'on', !!detail?.softEdge]); }
      // detail.floatAt: where the number rises, if not off the flashing element (detail.x: how far across it, 0–1).
      // A list of places is tried in order (a home and where to fall back to).
      it.fl = label ? (detail?.floatAt ? [].concat(detail.floatAt).reduce((el, sel) => el || document.querySelector(sel), null) || els[0] : els[0]) : null;
      if (it.fl && detail?.home && detail.floatAt && !it.fl.matches([].concat(detail.floatAt)[0])) it.homeMissed = true; // its thing is gone: the row's own rise
    }
    for (const it of items) if (it.fl) it.box = it.fl.getBoundingClientRect(); // reads first, before any write
    let off = null;
    for (const [el, cls] of flashes) if (el.classList.contains(cls)) { el.classList.remove(cls); off = el; }
    if (off) void getComputedStyle(off).animationName; // the style pass that lets a removed animation start over
    for (const [el, cls, soft] of flashes) {
      if (soft != null) el.classList.toggle('soft', soft);
      el.classList.add(cls);
      setTimeout(() => el.classList.remove(cls), 900);
    }
    for (const { sign, target, label, detail, box, homeMissed } of items) if (label) float(box, label, (sign.float || 'amber') + (detail?.quiet ? ' quiet' : ''), detail?.size, { src: detail?.src, spot: [].concat(detail?.floatAt || [])[0] || (typeof target === 'string' ? target : ''), stack: detail?.stack, x: detail?.x, home: homeMissed ? '' : detail?.home, pop: detail?.pop, share: detail?.share, hold: detail?.hold, phone: detail?.phone });
    for (const it of items) if (it.detail?.onShow) try { it.detail.onShow(); } catch { /* what goes up with the number (a blow on you) */ }
  }
  // shown: where its look goes (the flush's own batch); none: the next frame's.
  function play({ kind, target, label, detail, mute }, shown) {
    if (typeof kind === 'function') { try { kind(); } catch { /* an effect never breaks the game */ } return; }
    const sign = SIGNS[kind];
    if (!sign) return;
    const it = { sign, target, label, detail };
    if (shown) shown.push(it);
    else showSoon([it]);
    // mute: its ability's own sound plays in its voice's place (the flash and the buzz stay).
    if (!detail?.silent) { if (!mute) voice(detail?.voice || sign.voice, detail || sign.opts); buzz(sign.buzz, kind); } // detail.voice: another voice under this look
  }

  return {
    // kind: a key of SIGNS; target: a CSS selector or element; label: floating text
    add(kind, target, label, detail) { if (wordless && label && typeof kind === 'string' && kind !== 'break' && !/\d/.test(label)) return; queue.push({ kind, target, label, detail, at: beatMs, mute: muting }); queued(); }, // queued: the page's tick wakes to flush it
    // The winning break's batch (Cut to spoils): its numbers only; its other words (CALLED OFF, SYNCED) stay
    // off it (the log has them), until this turn of the event loop is over.
    wordless(on) { wordless = !!on; if (on) queueMicrotask(() => { wordless = false; }); },
    pending: () => queue.length,
    // What is added next keeps its look and its buzz and loses its voice (its ability's own sound plays instead), until
    // this turn of the event loop is over.
    mute(on) { muting = !!on; if (on) queueMicrotask(() => { muting = false; }); },
    // An ability's own sound in a fight (abilitysound.mjs, the picked style), timed by its effect's plan, in delayMs.
    // False if Sound is off or it has none to play (say() its result's voice then).
    ability(key, plan, hit, delayMs = 0) { if (!settings().sound || !sound.ability(PICKED, key, plan, hit, delayMs / 1000)) return false; places.duck(); return true; },
    // A virus attack's own sound in a fight (virussound.mjs, the picked style), timed by its strike's plan (drawn: it
    // flies; else contact and tail), starting in delayMs. False if Sound is off or it has none to play.
    attack(key, plan, hit, drawn = true, delayMs = 0) { if (!settings().sound || !sound.attack(THEIR_PICK, key, plan, hit, drawn, delayMs / 1000)) return false; places.duck(); return true; },
    abilityOn: () => !!settings().sound,
    typer(medium) { return settings().sound ? sound.typer(medium) : null; }, // the Reel's typing (jr-reel.mjs)
    buzz(kind, pattern) { buzz(pattern, kind); }, // a buzz of its own (a key's press, keysfx.mjs)
    say(name, detail, delayMs = 0) { if (settings().sound && name) sound.play(name, detail || {}, slot(Math.max(delayMs, holdUntil - performance.now())) / 1000); },
    // The next ms: every voice waits till it's over (a boss's Toll lands first), then they take turns.
    hold(ms) { const now = performance.now(); if (now >= spaceUntil) slots = []; holdUntil = Math.max(holdUntil, now + ms); spaceUntil = Math.max(spaceUntil, holdUntil + 1); }, // what it held lands a beat apart
    // The next ms: each voice gets its own slot, a beat apart (Mapped's pay, its cache and its tone).
    space(ms) { const now = performance.now(); if (now >= spaceUntil) slots = []; spaceUntil = Math.max(spaceUntil, now + ms); },
    BEAT,
    // A moment of the tell's heartbeat (cues.mjs TELL: opts.phase, opts.kind), in delayMs. The race returns a handle
    // whose cut() stops it (called off); null with Sound off.
    tell(opts, delayMs = 0) { if (!settings().sound) return null; places.duck(); return sound.play('tell', opts, delayMs / 1000) || null; },
    // When what is added next lands, in ms after the flush (0: at once). react() sets it per event.
    beat(ms) { beatMs = Math.max(0, Math.round(ms) || 0); },
    // Play one voice now (or `delay` s from now), whatever the Sound setting (the System page's sound test).
    preview(name, opts, delay = 0) { sound.play(name, opts || (name === 'hit' ? { amount: 12 } : {}), delay); },
    // An ability's sound in a style, whatever the Sound setting (the ability effects playtest; abilitysound.mjs).
    abilityPreview(style, key, plan, hit) { return sound.ability(style, key, plan, hit); },
    // A virus attack's sound in a style, whatever the Sound setting (the same playtest; virussound.mjs).
    attackPreview(style, key, plan, hit, drawn) { return sound.attack(style, key, plan, hit, drawn); },
    // The samples fetched and decoded ahead (under the AI note, so a first launch's Horizon is heard).
    warmBank() { return sound.warmBank(); },
    // A key on the prompt or a button press (only with Sound on).
    key(kind) { if (settings().sound) sound.key(kind); },
    // A scene with its own mix (the cold open): { ctx, out } at the effects volume, or null with Sound off.
    scene() { return settings().sound ? sound.out() : null; },
    // The room tone (CRT hum, fan) follows the Sound setting.
    ambience(on) { sound.ambience(on); },
    holdWhile(fn) { sound.holdWhile(fn); }, // the power-on screen: no game sound till its key (poweron.mjs poweringOn)
    // Music and radio chatter: { on, music, radio, mood: 'home'|'run'|'fight' }.
    soundtrack(opts) { track.set(opts); },
    fightOver(kind) { track.fightOver(kind); }, // a fight won or lost, as its event lands: the theme holds for its beat
    fightEnd(kind) { track.fightEnd(kind); }, // on its beat: won (the chord hangs) or lost (the music cuts)
    actBreak(ms, o) { track.actBreak(ms, o); }, // a boss's act break: the theme holds for the strip, then a semitone up
    halcyon() { const c = settings().sound ? sound.context() : null; if (c?.state !== 'running') return false; halcyonCarrier(c, outputOf(c)); return true; }, // Halcyon's first transmission (Carrier), and every power-up's prompt; true if it played
    // One radio transmission now (the System page's test).
    radioTest() { track.test(); },
    // LANTERN read out a dead drop (only with Sound on).
    numbers() { if (settings().sound) track.numbers(); },
    // Weather outside the window: rain level and thunder (only with Sound on).
    rain(level) { track.rain(settings().sound ? level : 0); },
    thunder(delay) { if (settings().sound) track.thunder(delay); },
    street(on) { track.street(on); },
    // The window's district, its weather's fog and wind, and what moves outside (windowsound.mjs).
    district(id) { track.district(id); },
    weather(x) { track.weather(settings().sound ? x : {}); },
    mover(kind, opts) { if (settings().sound) track.mover(kind, opts); },
    // Where you are (places.mjs placeOf): { on, bed, family }. The floor's or hub's bed, and a fight's family idle.
    places(opts) { places.set(opts); },
    // A virus family's one-shot ('attack' or 'break'), layered with the hurt or the break (only with Sound on).
    familyShot(family, kind) { if (settings().sound) places.shot(family, kind); },
    // What the place layer is playing, and the files it has asked for (the debug hook).
    placesNow() { return { ...places.playing(), loaded: places.loaded() }; },
    // Volume sliders: { master, music, radio, ambience, places, sfx }, each 0–1 (0.8 the mixed level).
    volumes(v) { sound.volumes({ sfx: v.sfx, ambience: v.ambience, master: v.master }); track.volumes({ music: v.music, ambience: v.ambience, radio: v.radio }); places.volumes({ places: v.places }); },
    // nextFrame: the screen re-rendered this frame (a turn), so what lands at once shows a frame later, in a frame of its
    // own (its sound and buzz go now).
    flush(nextFrame = false) {
      const batch = queue, now = [];
      queue = [];
      for (const item of batch) {
        if (item.at > 0) setTimeout(() => play(item), item.at);
        else play(item, now);
      }
      if (nextFrame && now.length && !document.hidden) requestAnimationFrame(() => showSoon(now));
      else showSoon(now);
    },
    canBuzz: () => typeof navigator !== 'undefined' && 'vibrate' in navigator && coarse(),
  };
}
