// The Residents (December 2026; docs/solo-bosses.md "The Residents"): the boss in every server's Core (data.mjs BOSSES.landlord,
// its id kept from the test boss). One bar, with no acts, rounds or tells. Every Resident is the Collector ♛ and two parts
// drawn from the pool by the server's seed (residentPair), so a server always has the same one. Each part's move is on
// the board ahead of time, and cutting it (interrupt.mjs cancelAttack → landlordCut) is what pays.
//
//   Collector ♛  Collection every 5 cycles, bigger by a share of your max for the share of its board you've dealt.
//   Defragger    Defrag (a hit), then Lockout (every skill but key 1 offline for 2 cycles), in turn. Cut: no Lockout.
//   Reimager     ◆◆◆. Patch (heals another part), then Reimage (a broken part back at 40%) while one is broken. Cut: no Reimage.
//   Bouncer      While its Bounce holds, every part takes 25% less and your hits on the others bounce 25% back. Cut: down till its next.
//   Shuffler     Shuffle (a hit): for 3 cycles your hits on its most hurt part go to its healthiest. Cut: no shuffle.
//   DDoser       Infect: your last skill hurts you when used, more each use. Cut: the key is clean.
//   Hotrod       Nitro: the other parts hit 25% harder and come a cycle sooner, till its next. Cut: the buff ends.
import { emit, livingParts, parts, alive, defender, takeDamage, usable, validate } from './combat.mjs';
import { ABILITIES, RESIDENT_POOL, residentPair } from './data.mjs';
export { RESIDENT_POOL, residentPair };

export const LANDLORD = { collect: 0.25, most: 1.5, heal: 0.1, restore: 0.4, silence: 2, taken: 0.75, bounce: 0.25, shuffle: 3, infect: 0.03, nitro: 1.25 };
export const isLandlord = (v) => v?.boss === 'landlord';
const role = (s, r) => livingParts(s).find((p) => p.role === r) || null;
const on = (s) => isLandlord(s.encounter?.virus);


// The share of its board you've dealt (heals don't take it back), up to LANDLORD.most.
export function dealtShare(s) {
  const v = s.encounter.virus, d = Object.values(v.dealt || {}).reduce((a, b) => a + b, 0);
  v.boardMax ||= v.parts.reduce((n, p) => n + (p.kind === 'fragment' ? 0 : p.max), 0);
  return Math.min(LANDLORD.most, d / Math.max(1, v.boardMax));
}
// A Patch's target: the most hurt other part. A Reimage's: the first broken part (board order) but the Reimager.
const hurtOther = (s, p) => livingParts(s).filter((x) => x !== p && x.integrity < x.max).sort((a, b) => a.integrity / a.max - b.integrity / b.max)[0] || null;
export const brokenOf = (s, p) => parts(s).find((x) => x !== p && x.integrity <= 0 && x.kind !== 'fragment') || null;
// The Shuffler's pair now: your hits on the most hurt part go to the healthiest other one.
export function shufflePair(s) {
  const ps = livingParts(s).filter((x) => x.kind !== 'fragment');
  if (ps.length < 2) return null;
  const by = [...ps].sort((a, b) => a.integrity / a.max - b.integrity / b.max), from = by[0], to = by.at(-1);
  return from === to ? null : { from, to };
}
// The skill an Infect lands on: your last one (not key 1), else the first on your bar.
const infectTarget = (s) => { const e = s.encounter, keys = usable(s).filter((id) => id !== 'spike'); return keys.includes(e.lastSkill) ? e.lastSkill : keys[0] || null; };

// A part's move, k landings from now: { name, effect, amount }. Defragger and Reimager alternate on their landings
// (a cut counts as one, so the turn moves on).
export function residentMove(s, p, k = 0) {
  const a = p.attack, n = (a.n || 0) + k;
  if (p.role === 'defragger') return n % 2 ? { name: 'Lockout', effect: 'silence', amount: LANDLORD.silence } : { name: 'Defrag', effect: 'damage' };
  if (p.role === 'reimager') { const b = n % 2 && brokenOf(s, p); return b ? { name: 'Reimage', effect: 'reimage', amount: Math.round(b.max * LANDLORD.restore), to: b } : { name: 'Patch', effect: 'heal' }; }
  if (p.role === 'bouncer') return { name: 'Bounce', effect: 'guard', amount: Math.round((1 - LANDLORD.taken) * 100) };
  if (p.role === 'ddoser') return { name: 'Infect', effect: 'infect', amount: Math.round(LANDLORD.infect * 100) };
  if (p.role === 'hotrod') return { name: 'Nitro', effect: 'haste', amount: Math.round((LANDLORD.nitro - 1) * 100) };
  return null;
}

// Before a landing and the board's chips (combat.mjs liftOf): the Collection's size, each part's move now, a Patch's size.
export function landlordLift(s) {
  if (!on(s)) return;
  const c = role(s, 'collector');
  if (c?.attack) c.attack.lift = Math.round((defender(s)?.max || 0) * LANDLORD.collect * dealtShare(s));
  for (const p of livingParts(s)) {
    const m = p.attack && residentMove(s, p);
    if (!m) continue;
    p.attack.base ??= p.attack.amount; // its hit's size, kept under the moves that aren't hits (intents read those from residentMove)
    Object.assign(p.attack, { name: m.name, effect: m.effect, amount: m.effect === 'heal' ? Math.max(1, Math.round((hurtOther(s, p) || p).max * LANDLORD.heal)) : p.attack.base });
  }
}

// A move that isn't a hit lands (combat.mjs landAttack, before anything of yours can stop it). True: handled here.
// The Shuffle is a hit: it sets its pair and the hit lands as usual (false).
export function residentLand(s, p) {
  if (!on(s) || !p.attack) return false;
  const e = s.encounter, v = e.virus, a = p.attack, done = () => { a.due = e.cycle + a.interval; a.n = (a.n || 0) + 1; return true; };
  if (p.role === 'shuffler') {
    const x = shufflePair(s);
    if (x) { v.shuffle = { from: x.from.id, to: x.to.id, until: e.cycle + LANDLORD.shuffle }; emit(s, 'status', `SHUFFLED. For ${LANDLORD.shuffle} cycles your hits on the ${x.from.name} land on the ${x.to.name}.`, { source: p.id, target: x.to.id, from: x.from.id, shuffle: true }); }
    return false;
  }
  if (a.effect === 'silence') {
    const until = e.cycle + LANDLORD.silence;
    for (const id of usable(s)) if (id !== 'spike') e.readyAt[id] = Math.max(e.readyAt[id] || 0, until + 1);
    e.silenced = until;
    emit(s, 'locked', `LOCKOUT. Every skill but key 1 is offline for ${LANDLORD.silence} cycles.`, { source: p.id, cycles: LANDLORD.silence, silence: true });
    return done();
  }
  if (a.effect === 'reimage') {
    const b = brokenOf(s, p);
    if (!b) return false; // (nothing broke since the chip was read: landAttack's heal can't take it, so it waits)
    Object.assign(b, { integrity: Math.max(1, Math.round(b.max * LANDLORD.restore)), armor: b.maxArmor || 0, patchAt: null });
    for (const t of b.ticks || []) if (t.at * b.max < b.integrity) t.spent = false;
    if (b.attack) b.attack.due = e.cycle + 2;
    emit(s, 'patch', `REIMAGED. The ${b.name} is back at ${b.integrity}/${b.max}.`, { target: b.id, source: p.id, reboot: true });
    return done();
  }
  if (a.effect === 'guard') { p.guardDown = false; emit(s, 'status', `The ${p.name} holds. Every part takes ${Math.round((1 - LANDLORD.taken) * 100)}% less until its next Bounce.`, { source: p.id, guard: true }); return done(); }
  if (a.effect === 'infect') {
    const id = infectTarget(s);
    if (id) { e.infected = { id, n: 0, by: p.id }; emit(s, 'status', `INFECTED. ${ABILITIES[id].name} hurts you each time you use it.`, { source: p.id, ability: id, infected: true }); }
    return done();
  }
  if (a.effect === 'haste') {
    v.nitro = e.cycle + a.interval;
    for (const x of livingParts(s)) if (x !== p && x.attack && x.attack.due < 900) x.attack.due = Math.max(e.cycle + 1, x.attack.due - 1);
    emit(s, 'status', `NITRO. The other parts hit ${Math.round((LANDLORD.nitro - 1) * 100)}% harder and come a cycle sooner.`, { source: p.id, haste: true });
    return done();
  }
  return false;
}

// A part's move is cut (interrupt.mjs cancelAttack): what each cut stops.
export function landlordCut(s, p) {
  if (!on(s) || !p.attack) return;
  const e = s.encounter, v = e.virus;
  if (p.role === 'bouncer') { p.guardDown = true; emit(s, 'status', `DROPPED. The ${p.name} is down until its next Bounce.`, { target: p.id, guard: false }); }
  else if (p.role === 'ddoser' && e.infected) { const id = e.infected.id; e.infected = null; emit(s, 'status', `CLEANED. ${ABILITIES[id]?.name || id} is clean.`, { target: p.id, ability: id, cleaned: true }); }
  else if (p.role === 'hotrod' && v.nitro >= e.cycle) { v.nitro = 0; emit(s, 'status', `STALLED. The ${p.name}'s Nitro ends.`, { target: p.id }); }
}
// A part breaking ends its rule (combat.mjs breakPart reads none of this: each rule checks its part is alive).
const bouncer = (s) => { const b = role(s, 'bouncer'); return b && !b.guardDown ? b : null; };
export const guardUp = (s) => on(s) && !!bouncer(s);
export const infectedKey = (s) => (on(s) && s.encounter.infected && role(s, 'ddoser') ? s.encounter.infected : null);
export const shuffleOn = (s) => { const x = on(s) && s.encounter.virus.shuffle; return x && x.until >= s.encounter.cycle && role(s, 'shuffler') ? x : null; };
export const nitroOn = (s) => on(s) && s.encounter.virus.nitro >= s.encounter.cycle && !!role(s, 'hotrod');

// What a part takes, from everything (combat.mjs damageMultiplier): 25% less while the Bouncer holds.
export const residentTaken = (s) => (guardUp(s) ? LANDLORD.taken : 1);
// An attack's size (combat.mjs landAttack, intents): the Hotrod's Nitro on the others.
export const residentPower = (s, p) => (p.role !== 'hotrod' && nitroOn(s) ? LANDLORD.nitro : 1);
// Your command's hit on a part other than the Bouncer, while it holds: a share bounces back (never your last point).
export function residentBounce(s, p, dealt) {
  const b = on(s) && bouncer(s);
  if (!b || p === b || dealt <= 0) return;
  const back = Math.min(Math.max(1, Math.round(dealt * LANDLORD.bounce)), defender(s).integrity - 1), took = back > 0 ? takeDamage(s, back, b.id, `${b.name} bounce`) : 0;
  if (took) emit(s, 'server-hit', `It bounces back off the ${b.name}: −${took}.`, { source: b.id, amount: took, bounce: true });
}
// Your command at a part while the Shuffle runs (combat.mjs useAbility): one at its from-part goes to its to-part.
export function residentBend(s, intent) {
  const x = shuffleOn(s), a = ABILITIES[intent.ability];
  if (!x || intent.target !== x.from || !['part', 'attack'].includes(a?.target)) return intent;
  const to = livingParts(s).find((p) => p.id === x.to);
  if (!to) return intent;
  const bent = { ...intent, target: to.id, text: `${intent.ability} ${to.id}` };
  if (validate(s, bent)) return intent;
  if (s.encounter.commanding) s.encounter.commanding.target = to.id;
  emit(s, 'status', `Shuffled: your ${a.name} lands on the ${to.name}.`, { target: to.id, from: intent.target, bent: true });
  return bent;
}
// You use a skill (combat.mjs useAbility): an infected one hurts you, a step more each use (never your last point).
export function residentUsed(s, id) {
  const x = infectedKey(s);
  if (!x || x.id !== id) return;
  x.n++;
  const n = Math.min(Math.max(1, Math.round(defender(s).max * LANDLORD.infect * x.n)), defender(s).integrity - 1), took = n > 0 ? takeDamage(s, n, x.by, 'Infected key') : 0;
  if (took) emit(s, 'server-hit', `${ABILITIES[id].name} is infected: −${took}.`, { source: x.by, amount: took, infected: true });
}
// Locked out now (the keys' offline look and the status strip).
export const silencedNow = (s) => on(s) && s.encounter.silenced >= s.encounter.cycle;

// The planner, read only (planner.mjs leverNow): the part to break first.
const FIRST = ['hotrod', 'reimager', 'bouncer', 'defragger', 'ddoser', 'shuffler'];
export const landlordFirst = (s) => (on(s) ? FIRST.map((r) => role(s, r)).find(Boolean) || null : null);
