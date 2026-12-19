// Infiltrator subclasses, the engine side: what the subclass skills, talents and edges do, and how
// the planner plays them. The data (skills, trees) is in ./infiltrator.data.mjs.
//
// Every hook is optional, and runs for every player in every fight: gate each one on the player's
// class or subclass (subOf, subEdge, hasTalent, rank). combat.mjs calls them (see CLASS_HOOKS there):
//   use[id](s, ctx)        after the generic part of a skill resolves. ctx: { a, id, target, to, res, base, intent, auto, e }
//                          (to: the ally an `ally: true` skill was aimed at, else s)
//   validate[id](s, intent) a reason the skill can't be used now, or null
//   start(s)               a fight starts (also for crewmates)
//   cycle(s)               the end of this player's turn each cycle (after burns and helpers)
//   dealt(s, p, opts)      a multiplier on damage this player deals to part p (opts.mine, opts.dot)
//   taken(s, atk, p)       a multiplier on an attack's damage to this player
//   crit(s, p, opts)       extra crit chance (percent) on a hit
//   cooldown(s, id, cd)    the cooldown to use instead of cd
//   hit(s, p, res, opts)   after a hit lands (res.dealt, res.crit, res.broke)
//   broke(s, p)            this player broke part p
//   struck(s, atk, dealt, p) an attack landed on this player
//   plan(s, t)             a command for the planner (bots, crewmates, balance scripts), or null to fall through
//   event(s, when, ctx)    a shared event (combat.mjs fireEvent): crit, break, answer, struck, burn, shielded, tagged, cut
//   evade(s, p)            extra chance (percent) that p's attack misses you
//   overheal(s, b, n)      your burn b's drain healed n past your max
//
// Payload: Bloom (a broken part's burns jump on), Wormable (spreads a copy a cycle), Polymorph (a burn
// through armor, ticked here), Thrash (burns on a part tick twice), IRQ Storm (every burn ticks now).
// Phantom: Backstab (crits on a part that isn't about to attack), Shadow Copy (a decoy eats the next
// hit), Log Wipe (Weak Spot fresh again). Weak Spot itself is in combat.mjs (edge(s, 'infiltrator')).
import { CONFIG, ABILITIES } from '../data.mjs';
import { soonest, doomed } from '../planner.mjs';
import { tellOn, tellOpen, tellAnswer } from '../tells.mjs';
import { missedYou, legend, meterHolds, meterGain, subMeter, hasMeter } from '../combat.mjs';
import { subOf, subEdge, hasTalent, rank, capValue, heal, emit, hit, part, alive, livingParts, attackers, soonestAttacker, burnsOn, classOf, alliesOf, openProc, scaled, toIntent, intents, defender, on, virusIntegrity, previewDamage, mirrorOn, usable, readyIn, addBurn, mergeBurns, injectTicks, injectTick, delayAttack } from '../combat.mjs';

const A = (id) => ABILITIES[id];
const isInf = (s) => classOf(s) === 'infiltrator';
const talent = (s, id) => isInf(s) && hasTalent(s, id);
// Once a cycle ("Works once per cycle"): true the first time a key asks in a cycle.
const onceACycle = (s, key) => { const st = mine(s), e = s.encounter; (st.once ||= {}); if (st.once[key] === e.cycle) return false; st.once[key] = e.cycle; return true; };
// This player's own Infiltrator state in the fight. Crewmates' encounters are shallow copies of the
// leader's, so a state that isn't tagged with this player's name is someone else's: start over.
function mine(s) {
  const e = s.encounter, who = s.who || '';
  if (!e.infil || e.infil.who !== who) e.infil = { who, poly: [], weakDot: {}, decoy: null, wiped: false, implants: 0 };
  return e.infil;
}
const virulence = (s) => (talent(s, 'virulence') ? scaled(s, 5) : 0); // Virulence: +5 a tick
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
// Polymorph's burns: kept apart from the engine's (which armor stops) and ticked here, through armor.
const polyOn = (s, p) => (s.encounter.infil?.who === (s.who || '') ? s.encounter.infil.poly.filter((b) => b.target === p.id) : []);
const allBurnsOn = (s, p) => [...burnsOn(s, p), ...polyOn(s, p)];
// Polymorph burns full through ◆ and half once the part is bare.
const tick = (s, b, t, by = b.name) => hit(s, t, (b.poly && !(t.armor > 0) ? b.bare ?? Math.max(1, Math.round(b.damage / 2)) : b.damage) + (b.fxGrow || 0), { by, dot: true, synced: b.synced, pierce: !!b.poly });
// Everyone standing in this fight, you first (crewmates' states too): Bloom and Thrash reach them all.
// Every burn of yours on a part ticks once now (Third-Party Cookie, Fault Handler, Heat Sink).
const tickAll = (s, p, by) => { for (const b of allBurnsOn(s, p)) { if (!alive(p)) break; tick(s, b, p, `${b.name} (${by})`); } };
const everyone = (s) => { const out = [s]; for (const x of alliesOf(s)) if (x.st && !out.includes(x.st)) out.push(x.st); return out; };
const thrashing = (s, p) => alive(p) && p.thrashUntil >= s.encounter.cycle;
const SEEN = 'infilSeen'; // the burns at the end of this player's last turn (for Thrash), never saved

// Bloom (Payload's edge): the burns on a part that just broke jump to the part attacking soonest, a
// cycle shorter (Superspreader: copies go to every other part too). For every Payload in the fight,
// whoever broke it; before the engine drops burns on dead parts at the end of the turn.
function bloom(s, p) {
  if (!subEdge(s, 'payload')) return;
  const e = s.encounter;
  const moving = [...e.burns.filter((b) => b.target === p.id && b.left > 1), ...(e.infil?.who === (s.who || '') ? e.infil.poly.filter((b) => b.target === p.id && b.left > 1) : [])];
  if (!moving.length) return;
  const next = soonestAttacker(s, p.id);
  if (!next || !alive(next)) return;
  for (const b of moving) { b.target = next.id; b.left--; }
  let copies = 0;
  if (talent(s, 'superspreader')) {
    for (const x of livingParts(s)) if (x !== next) for (const b of moving) { (b.poly ? mine(s).poly : e.burns).push({ ...b, target: x.id, spreads: false }); copies++; }
  }
  mergeBurns(e); // an Inject landing where you already have one refreshes it
  emit(s, 'status', `Bloom: ${plural(moving.length, 'burn')} jump${moving.length === 1 ? 's' : ''} from the ${p.name} to the ${next.name}${copies ? `, and Superspreader copies ${copies === 1 ? 'one' : 'them'} to every other part` : ''}.`, { target: next.id, mark: 'burn' });
}

// Backstab crits a part whose attack lands this cycle.
const attacking = (s, p) => !!p?.attack && p.attack.due <= s.encounter.cycle && p.attack.due < 900;

export default {
  use: {
    // Wormable: the cast one spreads (its copies don't).
    wormable(s, { target, e }) {
      const b = e.burns.filter((x) => x.id === 'wormable' && x.target === target.id).at(-1);
      if (!b) return;
      b.spreads = true;
      b.damage += virulence(s);
    },
    skim(s, { target, e }) { const b = e.burns.filter((x) => x.id === 'skim' && x.target === target.id).at(-1); if (b) b.damage += virulence(s); },
    // Polymorph: out of the engine's burns, into our own (ticked through armor in cycle).
    polymorph(s, { a, target, e }) {
      const b = e.burns.filter((x) => x.id === 'polymorph' && x.target === target.id).at(-1);
      if (!b) return;
      e.burns.splice(e.burns.indexOf(b), 1);
      b.damage += virulence(s);
      b.bare = scaled(s, a.bareTick) + virulence(s); // on a bare part it burns for 10, never less than a Spike's worth over its run
      b.poly = true;
      mine(s).poly.push(b);
    },
    'logic-trap'(s) {
      mine(s).trap = true;
      emit(s, 'status', 'Logic Trap set. The next hit on you deals half damage, and its part catches your burns.', { mark: 'shield', ability: 'logic-trap' });
    },
    // Outbreak: an Inject on every part (one already there is refreshed).
    outbreak(s, { a, e }) {
      const tick = scaled(s, injectTick(s));
      for (const p of livingParts(s)) addBurn(e, { id: 'inject', target: p.id, damage: tick, grow: 0, left: injectTicks(s), name: 'Inject', drain: 0, synced: !!e.synced });
      e.stickyUntil = e.cycle + a.cycles - 1;
      if (talent(s, 'index-case')) for (const p of livingParts(s)) p.taggedUntil = Math.max(p.taggedUntil || 0, e.cycle + 3); // Index Case: Tagged for 4 cycles
      emit(s, 'status', `Outbreak: every part catches an Inject for ${tick} every cycle, and for ${a.cycles} cycles nothing clears your burns.`, { mark: 'burn', ability: 'outbreak' });
    },
    fingerprint(s, { target, e }) {
      if (!alive(target) || !e.weakHit) return;
      delete e.weakHit[target.id];
      emit(s, 'status', `Fingerprinted. Weak Spot is fresh on the ${target.name}.`, { target: target.id, ability: 'fingerprint' });
    },
    'side-channel'(s, { a, target, e }) { if (alive(target)) target.seenUntil = Math.max(target.seenUntil || 0, e.cycle + a.cycles - 1); },
    // Unmask: your hits on it crit more often for a while, its timer shows, and a Decoy or a Mimic has nothing of you to copy.
    unmask(s, { a, target, e }) {
      if (!alive(target)) return;
      target.seenUntil = Math.max(target.seenUntil || 0, e.cycle + a.cycles - 1);
      target.unmasked = { who: s.who || '', until: talent(s, 'full-disclosure') ? 1e9 : e.cycle + a.cycles - 1 }; // Full Disclosure: until it breaks
      if (target.reflect || target.mimic) target.unmaskUntil = e.cycle + a.cycles;
      emit(s, 'status', `${target.name} unmasked for ${a.cycles} cycles. Your hits on it have a ${a.crit}% higher chance to critically strike, and its timer shows${target.reflect || target.mimic ? ', and it has nothing of you to copy on its next beat' : ''}.`, { target: target.id, mark: 'debuff', ability: 'unmask' });
    },
    // Rotate Keys: a cleanse, and the next hits on you land lighter. Each one lights Opening.
    'rotate-keys'(s, { a, e }) {
      const cleared = [];
      if (e.encrypt > 0 || e.burst) { e.encrypt = 0; e.burst = null; cleared.push('encryption'); }
      if (e.corrupt) { e.corrupt = null; cleared.push('Corrupted'); }
      if (e.badBlock) { e.badBlock = null; cleared.push('cracked cells'); }
      if (e.scrambleUntil >= e.cycle) { e.scrambleUntil = 0; cleared.push('Scrambled'); }
      mine(s).rotated = a.hits;
      emit(s, 'status', `Keys rotated${cleared.length ? `, and ${cleared.join(' and ')} cleared` : ''}. The next ${a.hits} hits on you deal ${Math.round(a.cut * 100)}% less damage, and each makes Opening usable.`, { mark: 'shield', ability: 'rotate-keys' });
    },
    vanish(s, { a, e }) {
      e.nullRoute = Math.max(e.nullRoute || 0, a.misses);
      e.slipLong = a.misses; // each miss leaves Opening lit for 2 cycles (combat.mjs landAttack)
      e.weakHit = {};
      mine(s).weakDot = {};
      emit(s, 'status', `Vanished. The next ${a.misses} attacks on you miss, and Weak Spot is fresh on every part.`, { mark: 'buff', ability: 'vanish' });
    },
    thrash(s, { target, a, e }) {
      target.thrashUntil = e.cycle + a.cycles - 1;
      emit(s, 'status', `${target.name} is Thrashing for ${plural(a.cycles, 'cycle')}. Every burn on it ticks twice a cycle.`, { target: target.id, mark: 'burn', ability: 'thrash' });
    },
    // Fuzz: a cast the part is compiling is stopped (tells.mjs), as an interrupt does.
    fuzz(s, { target }) {
      const c = alive(target) && tellOn(s, target, 'cast');
      if (c) tellAnswer(s, c, target, `Fuzzed: the ${target.name} chokes on ${c.name.toUpperCase()}.`);
    },
    'irq-storm'(s, { e }) {
      const all = [...e.burns, ...mine(s).poly];
      let n = 0;
      for (const b of all) { if (virusIntegrity(s).current === 0) break; const t = part(s, b.target); if (alive(t)) { tick(s, b, t, `IRQ Storm (${b.name})`); n++; } }
      emit(s, 'status', `IRQ Storm: ${plural(n, 'burn')} ticked at once.`, { mark: 'burn', ability: 'irq-storm' });
    },
    // Detonate and Keepalive reach Polymorph's burns too.
    detonate(s, { target }) {
      const st = mine(s), poly = polyOn(s, target);
      if (!poly.length || !alive(target)) return;
      let total = 0;
      for (const b of poly) { total += b.damage * b.left; st.poly.splice(st.poly.indexOf(b), 1); }
      hit(s, target, Math.round(total * A('detonate').mult * (talent(s, 'assassinate') && on(s, target, 'tagged') ? 2 : 1)), { by: 'Detonate', pierce: true });
    },
    keepalive(s, { target, a, e }) { for (const b of polyOn(s, target)) { if (alive(target)) tick(s, b, target, `Keepalive (${b.name})`); b.left += e.surprise ? CONFIG.surprise.keepalive : a.cycles; } },
    // Third-Party Cookie: every burn on the part ticks once. Web Beacon: Weak Spot is fresh on it again.
    tag(s, { target, e }) {
      if (!alive(target)) return;
      if (talent(s, 'third-party-cookie')) tickAll(s, target, 'Third-Party Cookie');
      if (talent(s, 'web-beacon') && e.weakHit?.[target.id]) { delete e.weakHit[target.id]; emit(s, 'status', `Web Beacon: Weak Spot is fresh on the ${target.name}.`, { target: target.id }); }
    },
    // Contagion (Payload talent): the new Inject also starts on the part attacking soonest.
    inject(s, { target, e }) {
      if (!talent(s, 'contagion')) return;
      const b = e.burns.filter((x) => x.id === 'inject' && x.target === target.id).at(-1);
      const to = attackers(s).filter((p) => p !== target).sort((x, y) => x.attack.due - y.attack.due)[0] || livingParts(s).find((p) => p !== target);
      if (!b || !to) return;
      addBurn(e, { ...b, target: to.id });
      emit(s, 'status', `Contagion: the Inject spreads to the ${to.name}.`, { target: to.id, mark: 'burn' });
    },
    // Persistence (Payload talent): a second Implant.
    implant(s, { e }) {
      const st = mine(s);
      st.implants++;
      if (talent(s, 'persistence') && st.implants < 2) { delete e.once.implant; emit(s, 'status', 'Persistence: one more Implant this fight.'); }
    },
    'shadow-copy'(s, { to }) {
      const st = mine(to);
      st.decoy = { from: s.who || '' };
      emit(s, 'status', `Shadow Copy: a decoy of ${to === s ? 'you' : to.who} takes the next hit.`, { mark: 'shield', ability: 'shadow-copy' });
    },
    // Ghost Route (Phantom talent): the dodge buys time too.
    'null-route'(s, { e }) {
      if (!talent(s, 'ghost-route')) return;
      const q = soonestAttacker(s);
      if (delayAttack(s, q, 2)) { emit(s, 'interrupt', `Ghost Route: the ${q.name}'s ${q.attack.name} is delayed 2 cycles.`, { target: q.id }); }
    },
    'log-wipe'(s, { e }) {
      e.weakHit = {};
      const st = mine(s);
      st.weakDot = {};
      st.wiped = true;
      e.mimicBlind = true; // the Mimic's next beat has nothing of you (tells.mjs)
      let extra = '';
      if (talent(s, 'deep-cover')) { delete e.readyAt['null-route']; delete e.readyAt['shadow-copy']; extra = ' Deep Cover: Null Route and Shadow Copy are ready.'; }
      emit(s, 'status', `Logs wiped. Weak Spot is fresh on every part, and the next hit on you deals half damage.${extra}`, { mark: 'buff', ability: 'log-wipe' });
    },
  },
  validate: {
    'irq-storm': (s) => (s.encounter.burns.length || mine(s).poly.length ? null : 'No burns running.'),
  },
  start(s) { if (isInf(s)) mine(s); },
  // Log Rotation: Log Wipe's cooldown is 4. Full Disclosure: Unmask's is 8.
  cooldown(s, id, cd) { return id === 'log-wipe' && talent(s, 'log-rotation') ? 4 : id === 'unmask' && talent(s, 'full-disclosure') ? 8 : cd; },
  // Packet Loss: 10% of attacks on you miss.
  evade: (s) => (talent(s, 'packet-loss') ? 10 : 0),
  // Clean Exploit: your crits deal 20% more.
  critDealt: (s, p, opts) => (talent(s, 'clean-exploit') && (opts.mine || opts.dot) ? 1.2 : 1),
  // Spillover: Skim's heal past your max shields you instead, up to 20 shield.
  overheal(s, b, n) {
    if (b.id !== 'skim' || !talent(s, 'spillover')) return;
    const e = s.encounter, add = Math.min(n, Math.max(0, 20 - (e.shield || 0)));
    if (add > 0) { e.shield = (e.shield || 0) + add; emit(s, 'status', `Spillover: +${add} shield (${e.shield}).`, { mark: 'shield', ability: 'skim' }); }
  },
  event(s, when, ctx) {
    if (!isInf(s)) return;
    const e = s.encounter, p = ctx.part, st = mine(s);
    if (when === 'struck' && alive(p) && talent(s, 'fault-handler') && allBurnsOn(s, p).length && onceACycle(s, 'fault')) tickAll(s, p, 'Fault Handler');
    if (when === 'shielded' && ctx.gained && talent(s, 'heat-sink')) { const t = part(s, (e.lastAttack || '').split(' ')[1]); if (alive(t) && allBurnsOn(s, t).length && onceACycle(s, 'heat')) tickAll(s, t, 'Heat Sink'); }
    if (when === 'break' && p && talent(s, 'irq-chain') && allBurnsOn(s, p).length && e.readyAt['irq-storm'] > e.cycle) { delete e.readyAt['irq-storm']; emit(s, 'proc', 'IRQ Chain: IRQ Storm is ready.', { ability: 'irq-storm' }); }
    if (when === 'crit' && e.commanding?.id === 'backstab' && !ctx.opts?.by && !ctx.opts?.dot && talent(s, 'timing-attack')) openProc(s, 'slipped');
    if (when === 'crit' && alive(p) && talent(s, 'data-leak')) { const inj = e.burns.find((b) => b.id === 'inject' && b.target === p.id && b.left > 0); if (inj && onceACycle(s, 'leak')) tick(s, inj, p, 'Inject (Data Leak)'); }
    if (when === 'shielded' && ctx.absorbed && talent(s, 'cover-traffic')) openProc(s, 'slipped');
    if (when === 'cut' && talent(s, 'zeroize') && onceACycle(s, 'zeroize')) { e.weakHit = {}; st.weakDot = {}; emit(s, 'status', 'Zeroize: Weak Spot is fresh on every part.'); }
  },
  // Siphon (Payload capstone): your burn ticks bank a share of what they deal, paid out as a heal at the end of your turn.
  // Pandemic (Payload capstone): each tick also lands a share on every other part, past armor.
  hit(s, p, res, opts) {
    if (!opts.dot || !(res.dealt > 0) || !isInf(s) || opts.src === 'helper') return;
    const v = capValue(s, 'siphon');
    if (v) mine(s).siphon = (mine(s).siphon || 0) + res.dealt * v;
    const pan = capValue(s, 'pandemic');
    if (pan) { const n = Math.max(1, Math.round(res.dealt * pan)); for (const x of livingParts(s)) if (x !== p && alive(x)) hit(s, x, n, { by: 'Pandemic', pierce: true, noHook: true, server: true }); }
  },
  // Smoke and Mirrors (Phantom capstone): the first attack that would hurt you each fight lands on a copy of you (half of
  // it at rank 1, all of it at rank 2).
  absorb(s, amount, atk, p) {
    const v = isInf(s) && amount > 0 ? capValue(s, 'smoke-and-mirrors') : 0;
    if (!v) return amount;
    const st = mine(s);
    if (st.smoke) return amount;
    st.smoke = true;
    const cut = Math.round(amount * v);
    emit(s, 'blocked', `Smoke and Mirrors: ${atk?.name || 'the attack'} hits a copy of you${cut >= amount ? ' and does nothing' : `, and ${cut} of it goes nowhere`}.`, { source: p?.id });
    return amount - cut;
  },
  cycle(s) {
    const e = s.encounter;
    if (isInf(s) && e.infil?.who === (s.who || '') && e.infil.siphon >= 1) { const n = Math.floor(e.infil.siphon); e.infil.siphon -= n; heal(s, n, 'Siphon'); }
    // Thrash: every burn on a Thrashing part ticks again (anyone's; the extra tick costs nothing). A burn
    // whose last tick was this cycle is already gone from the list: last turn's (kept off the save, and
    // off crewmates' copies of the encounter) still has it.
    const ended = (e[SEEN] || []).filter((b) => b.left <= 0 && !e.burns.includes(b));
    for (const b of [...ended, ...e.burns]) { if (virusIntegrity(s).current === 0) break; const t = part(s, b.target); if (thrashing(s, t)) tick(s, b, t, `${b.name} (thrash)`); }
    Object.defineProperty(e, SEEN, { value: e.burns.length ? [...e.burns] : null, writable: true, configurable: true, enumerable: false });
    if (virusIntegrity(s).current === 0) return;
    if (!isInf(s)) return;
    const st = mine(s);
    // Polymorph's burns tick through armor, twice on a Thrashing part.
    for (const b of [...st.poly]) {
      if (virusIntegrity(s).current === 0) break;
      const t = part(s, b.target);
      if (alive(t)) { tick(s, b, t); if (thrashing(s, t)) tick(s, b, t, `${b.name} (thrash)`); }
      b.left--;
    }
    st.poly = st.poly.filter((b) => b.left > 0 && alive(part(s, b.target)));
    // Wormable: each one cast spreads a copy to a part that has none yet, and carries your Inject on its
    // part with it (an Inject already there is refreshed).
    for (const b of e.burns.filter((x) => x.id === 'wormable' && x.spreads && x.left > 0)) {
      const has = new Set(e.burns.filter((x) => x.id === 'wormable').map((x) => x.target));
      const to = attackers(s).filter((p) => !has.has(p.id)).sort((x, y) => x.attack.due - y.attack.due)[0] || livingParts(s).find((p) => !has.has(p.id));
      if (!to) continue;
      e.burns.push({ ...b, target: to.id, spreads: false });
      const inj = e.burns.find((x) => x.id === 'inject' && x.target === b.target && x.left > 0);
      if (inj) addBurn(e, { ...inj, target: to.id });
      emit(s, 'status', `Wormable spreads to the ${to.name}${inj ? ', carrying your Inject' : ''}.`, { target: to.id, mark: 'burn' });
      if (subMeter(s, 'payload')) meterGain(s, 'spread'); // Payload
    }
  },
  dealt(s, p, opts) {
    if (!isInf(s)) return 1;
    const e = s.encounter;
    let m = 1;
    if (opts.by === 'Detonate' && talent(s, 'shaped-charge')) m *= 1.25;
    // Cold Open: the hit Weak Spot is about to crit.
    if (opts.mine && !opts.dot && !opts.by && subEdge(s, 'phantom') && !(opts.pierce && p.armor > 0) && !e.weakHit?.[p.id] && talent(s, 'cold-open')) m *= 1.15;
    if (opts.mine && !opts.dot && !opts.by && e.lastSkill === 'backstab' && talent(s, 'pivot')) m *= 1.25;
    // Thermal Load: your burns (not helpers).
    if (opts.dot && opts.src !== 'helper' && talent(s, 'thermal-load')) m *= 1.1;
    return m;
  },
  crit(s, p, opts) {
    if (!isInf(s)) return 0;
    const e = s.encounter;
    if (opts.mine && !opts.dot && !opts.by && e.lastSkill === 'backstab' && attacking(s, p)) return 100;
    // Unmask: your hits on the part crit more often while it lasts.
    if (opts.mine && !opts.dot && p.unmasked && p.unmasked.who === (s.who || '') && p.unmasked.until >= e.cycle) return A('unmask').crit;
    // Blind Spot (Phantom talent): your first burn tick on each part crits too.
    if (opts.dot && subEdge(s, 'phantom') && hasTalent(s, 'blind-spot')) { const st = mine(s); if (!st.weakDot[p.id]) { st.weakDot[p.id] = true; return 100; } }
    // Fever: every third tick of your Inject crits.
    if (opts.burn?.id === 'inject' && talent(s, 'fever')) { opts.burn.fever = (opts.burn.fever || 0) + 1; if (opts.burn.fever % 3 === 0) return 100; }
    return 0;
  },
  taken(s, atk, p) {
    const st = s.encounter?.infil;
    if (!st || st.who !== (s.who || '')) return 1;
    const low = p && talent(s, 'low-profile') && allBurnsOn(s, p).length ? 0.9 : 1; // Low Profile: a part you're burning hits softer
    if (st.decoy) {
      const from = st.decoy.from;
      st.decoy = null;
      emit(s, 'blocked', `${atk.name} hits the shadow copy. It does nothing.`, {});
      const caster = everyone(s).find((x) => (x.who || '') === from) || s;
      openProc(caster, 'slipped');
      missedYou(caster); // Dead Angle (a legend)
      return 0;
    }
    let m = 1;
    if (st.wiped) { st.wiped = false; emit(s, 'blocked', `${atk.name} cannot find you in the logs, and deals half damage.`, {}); m *= 0.5; }
    if (st.rotated > 0) { st.rotated--; emit(s, 'blocked', `${atk.name} hits a key you have already rotated, and deals ${Math.round(A('rotate-keys').cut * 100)}% less damage.`, {}); m *= 1 - A('rotate-keys').cut; openProc(s, 'slipped'); }
    // Logic Trap: the hit deals half, and the part that lands it catches a copy of every burn on your target.
    if (st.trap && p) {
      st.trap = false;
      const e = s.encounter, at = part(s, (e.lastAttack || '').split(' ')[1]) || null;
      const copies = at && at !== p && alive(p) ? e.burns.filter((b) => b.target === at.id) : [];
      for (const b of copies) addBurn(e, { ...b, target: p.id, spreads: false });
      emit(s, 'blocked', `${atk.name} springs your Logic Trap and deals half damage${copies.length ? `, and the ${p.name} catches ${plural(copies.length, 'burn')}` : ''}.`, { source: p.id, ability: 'logic-trap' });
      m *= 1 - A('logic-trap').cut;
    }
    return m * low;
  },
  broke(s, p) {
    // Chain Letter: a part you were burning breaks, and Detonate is usable again (before Bloom moves the burns on).
    if (talent(s, 'chain-letter') && allBurnsOn(s, p).length && hasMeter(s)) meterGain(s, 'Chain Letter', 2); // with the meters: 2 points
    else if (talent(s, 'chain-letter') && allBurnsOn(s, p).length && s.encounter.readyAt.detonate > s.encounter.cycle) { delete s.encounter.readyAt.detonate; emit(s, 'proc', 'Chain Letter: Detonate is ready.', { ability: 'detonate' }); }
    for (const st of everyone(s)) bloom(st, p);
    // Ghost Step (Phantom capstone): a break buys time: the attack that lands soonest comes later, unless it's already
    // delayed (one delay a wind-up, combat.mjs delayAttack).
    const step = isInf(s) ? capValue(s, 'ghost-step') : 0;
    const next = step && virusIntegrity(s).current > 0 ? soonestAttacker(s, p.id) : null;
    if (next !== p && delayAttack(s, next, step)) { emit(s, 'status', `Ghost Step: the ${next.name} loses you, and attacks ${step === 1 ? 'a cycle' : step + ' cycles'} later.`, { target: next.id }); }
    // Tracking Pixel (Phantom talent): a Tag on a part that breaks moves on to the part attacking soonest.
    const e = s.encounter;
    if (talent(s, 'tracking-pixel') && p.taggedUntil >= e.cycle && virusIntegrity(s).current > 0) {
      const q = soonestAttacker(s, p.id);
      if (alive(q) && q !== p) { q.taggedUntil = Math.max(q.taggedUntil || 0, p.taggedUntil); q.tagBoost = Math.max(q.tagBoost || 0, p.tagBoost || 0); emit(s, 'status', `Tracking Pixel moves Tag to the ${q.name}.`, { target: q.id, mark: 'tagged' }); }
    }
    // Kill Chain (Phantom talent): a break readies Backstab and lights Opening.
    if (talent(s, 'kill-chain') && virusIntegrity(s).current > 0) {
      openProc(s, 'slipped');
      if (hasMeter(s)) meterGain(s, 'Kill Chain'); // with the meters: a point (Backstab has no cooldown to clear)
      else { delete s.encounter.readyAt.backstab; emit(s, 'status', 'Kill Chain: Backstab is ready.', { ability: 'backstab' }); }
    }
  },
  plan(s, t) { return isInf(s) && subOf(s) ? plan(s, t) : null; },
  fill: (s, t) => fill(s, t),
};

// ---------- the planner ----------
const ok = (s, text) => !toIntent(s, text).error && !meterHolds(s, text); // Payload: Backdoor held to 4+ or a kill
const first = (s, list) => list.find((c) => c && ok(s, c)) || null;
// The cheap keys between the big ones (planner.mjs, before key 1).
export function fill(s, t) {
  if (!isInf(s) || !t) return [];
  const sub = subOf(s);
  if (sub === 'payload') return ['fuzz ' + t.id, 'wormable ' + t.id, 'keepalive ' + t.id, 'skim ' + t.id];
  if (sub === 'phantom') return [!t.armor && 'backstab ' + t.id, !t.armor && 'fingerprint ' + t.id, 'side-channel ' + t.id, 'fingerprint ' + t.id, 'unmask ' + t.id]; // on bare code Fingerprint first: the next hit crits
  return [];
}
const dueIn = (s, p) => (p?.attack ? p.attack.due - s.encounter.cycle : 99);
// What lands on you this cycle and next, by size.
const incoming = (s, within = 0) => intents(s).filter((i) => i.col <= within && !i.hidden && (i.effect === 'damage' || i.hit)).reduce((n, i) => n + (i.effect === 'damage' ? i.amount : i.hit || 0), 0);
// Damage still to come from your burns on a part (Polymorph's too).
// What Detonate would cash in: a Rootkit Implant isn't (it burns until the part breaks).
const queued = (s, p) => allBurnsOn(s, p).reduce((n, b) => n + (b.id === 'implant' ? 0 : b.damage * b.left), 0);
// A hit that breaks a part about to fire (or a bare one) right now, cheapest first (not a Shade out of phase).
const HITS = ['opening', 'fingerprint', 'tag', 'fuzz', 'side-channel', 'unmask', 'spike', 'backstab', 'backdoor']; // the cheapest that does it
const killNow = (s) => {
  for (const p of [...livingParts(s).filter((x) => dueIn(s, x) <= 0), ...livingParts(s).filter((x) => !x.armor)]) {
    if ((p.phase && s.encounter.cycle % 2 === 1) || doomed(s, p)) continue;
    for (const id of HITS) if (ok(s, id + ' ' + p.id) && previewDamage(s, id, p) >= p.integrity) return id + ' ' + p.id;
  }
  return null;
};

function plan(s, t0) {
  const sub = subOf(s), d = defender(s);
  if (mirrorOn(s) && !(mirrorOn(s).unmaskUntil >= s.encounter.cycle)) return null; // a Decoy's beat: the shared planner plays quiet (unless it's unmasked)
  // A Payload's Detonate that breaks a part about to fire comes before any other kill: it has the most to cash in.
  if (sub === 'payload') { const p = livingParts(s).find((x) => dueIn(s, x) <= 0 && !x.armor && queued(s, x) * A('detonate').mult >= x.integrity); const c = p && first(s, ['detonate ' + p.id]); if (c) return c; }
  const kill = killNow(s);
  if (kill) return kill; // a hit that breaks a part about to fire, or a bare one
  const living = livingParts(s);
  const hurt = d.integrity / d.max;
  // The target: the shared planner's, unless it only took the soonest attacker and a bigger threat is up.
  let t = t0 === soonest(s) && !(t0.attack?.effect === 'replicate' && living.some((p) => p.kind === 'fragment')) ? pick(s, t0) : t0;
  // A Phantom hits in bursts, and a Lockbox caps those: break the Lockbox first.
  const warder = sub === 'phantom' && living.find((p) => p.ward === t.id);
  if (warder) t = warder;
  // A big hit lands this cycle: a decoy, a dodge or a wipe takes it (the Payload's Logic Trap halves it and
  // hands the part your burns).
  const heavy = incoming(s, 0);
  if (heavy >= Math.max(8, d.max * 0.1)) {
    const dodge = first(s, ['shadow-copy', heavy >= d.max * 0.2 && 'logic-trap', heavy >= d.max * 0.18 && 'null-route', heavy >= d.max * 0.15 && 'log-wipe', heavy >= d.max * 0.12 && 'rotate-keys']);
    if (dodge) return dodge;
  }
  // Two big hits in the next two cycles: Vanish takes both.
  if (incoming(s, 1) >= d.max * 0.25 && intents(s).filter((i) => i.col <= 1 && !i.hidden && (i.effect === 'damage' || i.hit)).length >= 2) { const c = first(s, ['vanish']); if (c) return c; }
  // Encryption, Corrupted or a scramble on you: rotate the keys.
  const e0 = s.encounter;
  if (e0.corrupt || e0.encrypt >= 6 || e0.burst || e0.scrambleUntil >= e0.cycle) { const c = first(s, ['rotate-keys']); if (c) return c; }
  return (sub === 'payload' ? payloadPlan(s, t, living, hurt) : phantomPlan(s, t, living, hurt)) || core(s, t);
}
// The part to burn: the planner's, or the one that hits hardest for its size if that's much worse.
function pick(s, t0) {
  const threat = (p) => (p.attack ? (p.attack.effect === 'damage' ? p.attack.amount : p.attack.hit || 4) / Math.max(1, p.attack.interval) : 0) / Math.max(20, p.integrity + 15 * (p.armor || 0));
  const best = livingParts(s).filter((p) => !p.phase).sort((a, b) => threat(b) - threat(a))[0];
  return best && threat(best) > 1.5 * threat(t0) ? best : t0;
}
// The class's core kit: Inject on the target (once: pressing it again only refreshes it), Tag it, Keepalive
// what's about to run out, Backdoor between.
function core(s, t) {
  const e = s.encounter, burns = burnsOn(s, t), q = queued(s, t), inj = injected(s, t);
  // Surprise (the first command): open with Inject (it ticks at once).
  if (!e.surpriseSpent) return first(s, ['inject ' + t.id, 'tag ' + t.id]);
  // A Phantom leads with its direct hits (Weak Spot, Backstab, Side Channel) and keeps an Inject burning under them.
  // Before its hits are on the bar (Opening and Backstab come past level 10), it plays the core kit's burns.
  if (subOf(s) === 'phantom' && usable(s).some((id) => ['opening', 'backstab', 'side-channel'].includes(id))) return first(s, [
    !t.armor && 'opening ' + t.id,
    !t.armor && 'backstab ' + t.id,
    !inj && t.integrity > 30 && 'inject ' + t.id,
    inj && nextInject(s, t),
    t.armor > 0 && t.armor <= 2 && 'fingerprint ' + t.id, // a ◆ off, and the bare code under it is fresh for a crit
    t.armor > 0 && 'side-channel ' + t.id,
    'backdoor ' + t.id,
    ...fill(s, t),
    !inj && 'inject ' + t.id,
  ]);
  return first(s, [
    burns.length >= 2 && q * A('detonate').mult >= t.integrity * 0.8 && 'detonate ' + t.id,
    inj && !on(s, t, 'tagged') && q < t.integrity * 1.2 && 'tag ' + t.id,
    !inj && 'inject ' + t.id,
    inj && nextInject(s, t),
    burns.length >= 2 && burns.some((b) => b.left <= 1) && q < t.integrity && 'keepalive ' + t.id,
    'backdoor ' + t.id,
    ...fill(s, t),
    'inject ' + t.id,
  ]);
}

// Your Inject is on the part (one a part: another press only refreshes it).
const injected = (s, p) => burnsOn(s, p).filter((b) => b.id === 'inject').length >= (legend(s, 'reinfection') ? 3 : 1); // reinfection: the legends sim's one-line nudge
// The target has your Inject: the next part that will last has none yet, so the burn works there while you
// finish this one (the part attacking soonest first).
const nextInject = (s, t) => { const p = livingParts(s).filter((x) => x !== t && !injected(s, x) && !x.phase && x.integrity > 30).sort((a, b) => dueIn(s, a) - dueIn(s, b))[0]; return p ? 'inject ' + p.id : null; };
function payloadPlan(s, t, living, hurt) {
  const e = s.encounter;
  // The Implant on a part that heals or grows (a Patcher, a Tap, a Self-Update on the board): it can't while it burns.
  const healer = living.find((p) => p.attack?.effect === 'heal' || p.attack?.siphon || tellOn(s, p, 'cast')?.does === 'grow');
  if (healer) { const c = first(s, ['implant ' + healer.id]); if (c) return c; }
  // Opening move (Surprise): Inject, for the longer burn.
  if (!e.surpriseSpent && t.armor === 0) return first(s, ['inject ' + t.id]);
  // A finisher: Detonate when the burns left on it break it (or nearly). Propagate first, when its attack isn't due
  // yet and another part has no Inject: the burns live on there after Detonate spends them here.
  const q = queued(s, t);
  if (q * A('detonate').mult >= t.integrity && allBurnsOn(s, t).length >= 1 && t.armor === 0) { const c = first(s, [dueIn(s, t) > 0 && living.some((p) => p !== t && !injected(s, p)) && 'propagate ' + t.id, 'detonate ' + t.id]); if (c) return c; }
  // Outbreak: three parts or more, or fragments: every part catches an Inject at once.
  if (living.length >= 3 || (living.length >= 2 && living.some((p) => p.kind === 'fragment'))) { const c = first(s, ['outbreak']); if (c) return c; }
  // Thick armor: Polymorph burns straight through it while the other burns only break ◆.
  if (t.armor >= 2) { const c = first(s, ['polymorph ' + t.id]); if (c) return c; }
  // Inject first: it carries the Payload, and the line comes on top of it (Wormable carries it on, Tag
  // amplifies it, Detonate cashes it in).
  if (!injected(s, t) && queued(s, t) < t.integrity) { const c = first(s, ['inject ' + t.id]); if (c) return c; }
  // Then spread it. Propagate copies every burn on the target to every other part at once (fragments at double),
  // to the parts without an Inject, or to even the burns out once the target carries more than the others. Wormable
  // walks it on a part a cycle: against a Replicator it goes first, as it reaches the fragments still to come.
  else {
    const bare = living.filter((p) => p !== t && !injected(s, p)).length, more = allBurnsOn(s, t).length >= 2 && living.some((p) => p !== t && allBurnsOn(s, p).length < allBurnsOn(s, t).length);
    const spawns = living.some((p) => p.attack?.effect === 'replicate' || p.kind === 'fragment');
    const prop = (bare >= 1 || more) && 'propagate ' + t.id, worm = bare >= 1 && 'wormable ' + t.id;
    const c = first(s, spawns ? [worm, prop] : [prop, worm]);
    if (c) return c;
  }
  // Fuzz: a hit and a burn that stops a cast compiling on its part.
  const cast = living.find((p) => tellOpen(s, p, 'cast'));
  if (cast) { const c = first(s, ['fuzz ' + cast.id]); if (c) return c; } // in its window
  // Polymorph is the biggest burn after Inject, so it goes on anything that will outlive it.
  if (queued(s, t) < t.integrity) { const c = first(s, ['polymorph ' + t.id]); if (c) return c; }
  // The moments: low on Integrity (Skim pays it back), a loaded target and a part with fewer burns (Propagate
  // evens them out), two burns on a bare part (Thrash).
  if (hurt < 0.6) { const c = first(s, ['skim ' + t.id]); if (c) return c; }
  if (allBurnsOn(s, t).length >= 2 && living.some((p) => p !== t && allBurnsOn(s, p).length < allBurnsOn(s, t).length)) { const c = first(s, ['propagate ' + t.id]); if (c) return c; }
  if (allBurnsOn(s, t).length >= 2 && !t.armor && t.integrity > queued(s, t) * 0.5) { const c = first(s, ['thrash ' + t.id]); if (c) return c; }
  // Implant the biggest part early, once.
  const big = [...living].sort((a, b) => b.integrity - a.integrity)[0];
  if (big && big.integrity >= 60) { const c = first(s, ['implant ' + big.id]); if (c) return c; }
  // Tag the stacks once two burns are on it, then Fuzz on top (a hit and a burn of its own).
  if (allBurnsOn(s, t).length >= 2 && !on(s, t, 'tagged') && queued(s, t) < t.integrity * 1.2) { const c = first(s, ['tag ' + t.id]); if (c) return c; }
  if (queued(s, t) < t.integrity) { const c = first(s, ['fuzz ' + t.id]); if (c) return c; }
  // Thrash: three or more burns stacked on a bare part, each ticks twice.
  if (allBurnsOn(s, t).length >= 3 && !t.armor && t.integrity > queued(s, t) * 0.5) { const c = first(s, ['thrash ' + t.id]); if (c) return c; }
  // Propagate: one part loaded, the others clean.
  if (allBurnsOn(s, t).length >= 2 && living.filter((p) => p !== t && !allBurnsOn(s, p).length).length >= 2) { const c = first(s, ['propagate ' + t.id]); if (c) return c; }
  // Polymorph: the biggest burn, and armor doesn't stop it.
  if (t.armor > 0) { const c = first(s, ['polymorph ' + t.id]); if (c) return c; } // through ◆; half once it's bare
  // Plenty of burns out: make them count twice.
  const burning = e.burns.length + (e.infil?.poly?.length || 0);
  if (allBurnsOn(s, t).length >= 2 && t.integrity > queued(s, t) * 0.5 && !t.armor) { const c = first(s, ['thrash ' + t.id]); if (c) return c; }
  if (burning >= 3) { const c = first(s, ['irq-storm']); if (c) return c; }
  if (hurt < 0.7) { const c = first(s, ['skim ' + t.id]); if (c) return c; }
  if (living.length >= 3 && burnsOn(s, t).length >= 2) { const c = first(s, ['propagate ' + t.id]); if (c) return c; }
  return null;
}

function phantomPlan(s, t, living, hurt) {
  const e = s.encounter;
  // Unmask a Mimic or a Decoy whose beat is coming: it has nothing of you to copy.
  const mask = living.find((p) => (p.mimic || p.reflect) && !(p.unmaskUntil >= e.cycle) && (mirrorOn(s, e.cycle + 1) === p || (tellOn(s, p, 'mimic')?.next ?? 99) - e.cycle === 1));
  if (mask) { const c = first(s, ['unmask ' + mask.id]); if (c) return c; }
  // Backstab a part whose attack lands this cycle: a sure crit.
  const busy = (!t.armor && attacking(s, t) ? t : null) || living.find((p) => !p.armor && attacking(s, p) && !p.mimic);
  if (busy) { const c = first(s, ['backstab ' + busy.id]); if (c) return c; }
  // Fingerprint a bare part whose Weak Spot is used, with Backstab ready next: the Backstab crits again.
  if (!t.armor && e.weakHit?.[t.id] && usable(s).includes('backstab') && readyIn(s, 'backstab') <= 1 && t.integrity > 40) { const c = first(s, ['fingerprint ' + t.id]); if (c) return c; }
  // Weak Spot used up on every part: wipe the logs.
  const fresh = living.filter((p) => !e.weakHit?.[p.id]).length;
  if (fresh === 0 && living.length >= 2) { const c = first(s, ['log-wipe']); if (c) return c; }
  if (t.integrity >= 60) { const c = first(s, ['implant ' + t.id]); if (c) return c; }
  // Surprise: Inject ticks at once in it, so a Phantom opens with it, unless the target fires within a
  // cycle and its burst through armor
  // (Backdoor now, then Side Channel or Unmask) breaks it first.
  if (!e.surpriseSpent) {
    const burst = previewDamage(s, 'backdoor', t) + Math.max(0, ...['side-channel', 'unmask'].filter((id) => usable(s).includes(id)).map((id) => previewDamage(s, id, t)));
    const c = first(s, [burst >= t.integrity && dueIn(s, t) <= 1 && 'backdoor ' + t.id, 'inject ' + t.id]); if (c) return c;
  }
  // Weak Spot: the first hit on each part's bare code crits, so open on a fresh part with the biggest hit to hand.
  // Unmask a part that will take a few hits: the crits that follow come more often.
  const unmasked = t.unmasked?.who === (s.who || '') && t.unmasked.until >= e.cycle;
  const long = !unmasked && t.integrity > 1.5 * previewDamage(s, 'unmask', t);
  // Inject (cooldown 3, one a part) burns under the hits: before a Spike, once the big hits are cooling.
  if (!e.weakHit?.[t.id]) { const c = first(s, ['opening ' + t.id, long && 'unmask ' + t.id, 'backdoor ' + t.id, !t.armor && 'backstab ' + t.id, !injected(s, t) && t.integrity > 30 && 'inject ' + t.id, !t.armor && 'spike ' + t.id]); if (c) return c; }
  if (long && !(readyIn(s, 'backstab') === 0 && usable(s).includes('backstab'))) { const c = first(s, ['unmask ' + t.id]); if (c) return c; }
  // A bare part: Backstab beats a Spike even without the crit, so it goes whenever it's ready (a lit Opening first).
  if (!t.armor) { const c = first(s, ['opening ' + t.id, 'backstab ' + t.id]); if (c) return c; }
  return null;
}
