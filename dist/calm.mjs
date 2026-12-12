// Calm at speed (r14-calm C · Fit the cycle): the fight's effects budgeted, the program's own moves played quieter, and
// at Fast the board's motion fitted to the shorter cycle. app.js and feel.mjs ask it at each effect's call site; it
// keeps only a short list of what's in flight (nothing runs between effects).
//   A · Budget: two ability effects in flight at most (the program's and a crew's; one you typed always plays); burns,
//     and the program's and a crew's hits under 10% of a part, show only their number (a helper's hit and Hooked's extra
//     hit play their small pulse); two hits of one kind on one part within 0.65 s sum into one number; a ◆ break throws 5 shards; one shake, strike, lash and Recoil
//     at a time unless it's heavy (at Fast a heavy lash queues behind the one in flight).
//   B · Program quieter: while the program plays, its own moves use the calm kit: tier 1 ability effects, small pops, no
//     Recoil or punch, 3 shards. Crits, breaks, hits of 35% or more, blows on you and anything you type keep full weight.
//   Fit (Fast): the board's own motion plays 1.36× quicker, every ability effect plays calm, shakes are a quarter smaller
//     and shorter, strike pieces and shards fade once they land; numbers keep their full rise.
export const CALM = {
  afx: 2, // ability effects in flight at most (a third shows as its number); yours and a crew's counted apart; a typed command's always plays
  small: 0.1, // a hit under this share of its part shows only its number
  big: 0.35, // a hit of this share or more keeps full weight
  merge: 650, // ms: two numbers on one part within this sum into one
  shards: { full: 9, budget: 5, quiet: 3 },
  pop: 0.2, // the program's small hit pops no bigger than this share (no Slam drop)
  shake: 0.75, // at Fast: a shake's reach and length
  tempo: 0.65, // at Fast the board plays (normal / fast) ^ this quicker: 1.36× at 8 s against 5 s
  lashMs: 700, // a lash's flight
  queue: 2, // at Fast: heavy lashes waiting behind the one in flight, at most
  fade: { 'cfx-fly': 760, 'fx-shard': 420, 'fx-ghost': 480, 'fx-crackring': 380 }, // at Fast: faded once their beat is done (ms)
};
// What the board's own motion is: inside these, never what's timed to a number (floats, ability effects, the lash, the picture).
const TIMED = '.fx-float, #abilityfx, #lash, .virus-stage';
const BOARD = '#board, #tray, #hud, .hud-bar, .fx-shard, .fx-ghost, .fx-crackring, .fx-trail, .part-trail';

export function createCalm({ getState, cycleMs, normalMs, part }) {
  const flight = []; // { k, t1 }: what's in flight, by kind
  const floats = []; // the numbers up: { el, spot, base, num, t }
  let auto = false; // the program played the cycle being shown
  const now = () => performance.now();
  const note = (k, ms) => { const t = now(); for (let i = flight.length - 1; i >= 0; i--) if (flight[i].t1 <= t) flight.splice(i, 1); flight.push({ k, t1: t + Math.max(0, ms) }); };
  const inFlight = (k) => { const t = now(); let n = 0; for (const x of flight) if (x.k === k && x.t1 > t) n++; return n; };
  const fight = () => !!getState()?.encounter;
  const fast = () => fight() && cycleMs() < normalMs;
  const dead = (id) => { const p = id ? part(id) : null; return !!p && p.integrity <= 0; };
  const tempo = () => (fast() ? Math.pow(normalMs / cycleMs(), CALM.tempo) : 1);
  const C = {
    tempo,
    get auto() { return auto; },
    // A batch of events: who played this cycle (yours, typed; or the program's, the timer run out).
    batch(events) {
      const r = events.filter((e) => e.type === 'resolved' && !e.who && e.auto !== 'daemon');
      if (r.length) auto = r.some((e) => e.auto === 'program');
      else if (events.some((e) => e.type === 'hold' && e.auto === 'program')) auto = true;
    },
    // An ability effect about to play: its opts (calm, tier 1), or null to show only its number.
    afx(row, opts = {}) {
      const tick = opts.origin === 'here', id = row?.dataset?.target, power = opts.power ?? 0.3;
      const big = opts.crit || opts.result === 'crit' || dead(id) || power >= CALM.big;
      if (tick) return opts.pulse ? opts : null; // a burn's flicker: its number says it (a helper's jab and Hook's pull play)
      const typed = opts.kind === 'you' && !auto; // a command you fired always plays its effect, however small its hit
      if (!big && !typed && power < CALM.small && opts.result !== 'miss') return null;
      if (!big && (opts.kind !== 'you' || auto) && inFlight(opts.kind === 'crew' ? 'afx-crew' : 'afx') >= CALM.afx) return null; // a crew's effects keep their own budget; a command you typed always plays its effect
      if (fast() && !big) opts = { ...opts, lvl: 'calm' };
      if (auto && opts.kind === 'you' && !big) opts = { ...opts, lvl: 'calm', tier: 1 };
      return opts;
    },
    // It played (its plan): in flight until its last piece ends.
    played(plan, opts = {}) {
      if (!plan?.els) return;
      const shift = opts.landIn == null ? 0 : opts.landIn - plan.impact;
      note(opts.kind === 'crew' ? 'afx-crew' : 'afx', Math.max(0, ...plan.els.map((e) => (e.delay || 0) + (e.dur || 0))) + shift);
    },
    // When what's in flight now ends (ms, performance.now()): app.js holds the next turn until then (turnLocked).
    until() { return Math.max(0, ...flight.map((x) => x.t1)); },
    // The picture's Recoil for your hit: none for the program's small hit, one at a time.
    recoil(id, kind, o = {}) {
      if (kind !== 'hit' && kind !== 'crit') return true;
      const big = kind === 'crit' || dead(id) || (o.share ?? 0.3) >= CALM.big;
      if (!big && (auto || inFlight('recoil'))) return false;
      note('recoil', 380 + 320 * Math.min(1, o.share ?? 0.3) + (o.stop || 0));
      return true;
    },
    // A plain strike on a part: two at a time (a crit always).
    strike(o = {}) { if (inFlight('strike') >= 2 && o.result !== 'crit') return false; note('strike', 500); return true; },
    // The lash into your bar: one at a time, unless it's heavy. At Fast a heavy one queues behind the one in flight (at
    // low Integrity every blow is heavy): true plays it now, a number in ms later, false not at all (CALM.queue waiting).
    lash(o = {}) {
      const heavy = o.heavy || (o.power ?? 0) >= CALM.big;
      if (!heavy && inFlight('lash')) return false;
      const wait = heavy && fast() ? Math.max(0, ...flight.filter((x) => x.k === 'lash').map((x) => x.t1)) - now() : 0;
      if (wait > CALM.queue * CALM.lashMs) return false;
      note('lash', Math.max(0, wait) + CALM.lashMs);
      return wait > 0 ? Math.round(wait) : true;
    },
    // A virus's themed strike into your bar: one at a time (its number and your bar still land).
    chipStrike() { if (inFlight('cstrike')) return false; note('cstrike', 1000); return true; },
    // A ◆ break's shards: 5, the program's own 3 (a part broken keeps 5).
    shards(id) { return auto && !dead(id) ? CALM.shards.quiet : CALM.shards.budget; },
    // The picture's punch and a hit's sparks: none for the program's small hits.
    punch(x) { return !(auto && x < 1); },
    sparks(id, cls) { return !(auto && cls !== 'crit' && !dead(id)); },
    // A blow on you shakes the picture: one at a time unless it's heavy; at Fast a quarter smaller and shorter.
    shake(px, ms, heavy, more) {
      if (!heavy && more <= 1 && inFlight('shake')) return null;
      if (fast()) { px *= CALM.shake; ms = Math.round(ms * CALM.shake); }
      note('shake', ms);
      return { px, ms };
    },
    // A phone's hit flash (the Weighted): the program's small hit at half.
    phoneHit(k) { return auto && k < CALM.big ? k * 0.5 : k; },
    // A number before it's made: the program's small hit pops small.
    float(color, size, o = {}) {
      const big = /crit/.test(color) || size >= 2.1 || (o.share ?? 0) >= 0.45;
      return auto && o.pop && !big ? { share: Math.min(o.share ?? 0, CALM.pop) } : null;
    },
    // A number made: two on one part within CALM.merge ms sum into one, where the first rose.
    floated(el, text, color, spot, home) {
      const t = now(), num = !home && /\d/.test(text) ? Number((text.match(/\d+/) || [])[0]) : null, base = color.split(' ')[0] + ((el.className || '').match(/\bk-[\w-]+/) || [''])[0]; // its colour and its kind: a helper's, a burn's or Hooked's never sums into a hit
      for (let i = floats.length - 1; i >= 0; i--) if (!floats[i].el.isConnected || t - floats[i].t > CALM.merge) floats.splice(i, 1);
      const was = num != null && spot ? floats.find((f) => f.spot === spot && f.base === base && f.num != null) : null;
      if (was) {
        const sum = was.num + num, span = el.querySelector('span') || el;
        span.textContent = span.textContent.replace(/\d+/, String(sum));
        el.style.left = was.el.style.left; el.style.top = was.el.style.top;
        was.el.remove();
        floats.splice(floats.indexOf(was), 1);
        floats.push({ el, spot, base, num: sum, t });
        return;
      }
      if (num != null && spot) floats.push({ el, spot, base, num, t });
    },
    // At Fast, a strike's pieces, a shard, a ghost and a crack ring fade once their beat is done.
    land(el) {
      if (!fast() || !el?.classList) return;
      const k = Object.keys(CALM.fade).find((c) => el.classList.contains(c));
      if (k) setTimeout(() => { if (!el.isConnected) return; try { el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished.then(() => el.remove(), () => el.remove()); } catch { el.remove(); } }, CALM.fade[k]);
    },
  };
  // At Fast the board's own motion (flashes, chips sliding, keys popping, shards, trails, ghosts) plays at the cycle's
  // tempo: set on each animation as it starts, CSS or script; what's timed to a number keeps its clock.
  const fits = (el) => !!el?.closest && !el.closest(TIMED) && !el.closest('[class*="cfx-"]') && !!el.closest(BOARD);
  if (typeof Element !== 'undefined' && Element.prototype.animate) {
    const animate0 = Element.prototype.animate;
    Element.prototype.animate = function (k, o) {
      const a = animate0.call(this, k, o);
      if (a && fast()) { const r = tempo(); if (r !== 1 && fits(this) && Number.isFinite(typeof o === 'number' ? 1 : (o?.iterations ?? 1))) a.playbackRate = r; }
      return a;
    };
    addEventListener('animationstart', (ev) => {
      if (!fast() || !fits(ev.target)) return;
      const r = tempo();
      for (const a of ev.target.getAnimations()) if (Number.isFinite(a.effect.getComputedTiming().endTime)) a.playbackRate = r;
    }, true);
  }
  return C;
}
