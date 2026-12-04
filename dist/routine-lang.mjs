// A routine in sentences (docs/routines.md 1, round 24): one line a sentence, checked top to bottom each cycle.
//   Overload the Encryptor when it is on the board
//   Crack the Cipher Block when it attacks within 2 cycles and it has armor
//   SIGINT when a warning goes up and I'm under half
//   Otherwise, my moves
// A line: [Otherwise,] <action> [on] [<target>], then `when` and conditions joined by `and` or `or` (and binds first), or
// `every cycle`. No `not`, no brackets. `it` is the line's target. This module reads the words (parse, compile: RAM,
// locks, dead lines, errors with a did-you-mean), says them back (canon), turns an old stack of handlers into lines
// (fromHandlers) and lists what can be said next (complete, findItems). routines.mjs plays the compiled lines.
import { ABILITIES } from './data.mjs';
import { RULES } from './gear.mjs';
import { cooldownOf, classOf, gearFx } from './combat.mjs';
import { researchAt, TIER } from './research.mjs';
import * as R from './routines.mjs'; // a cycle: used inside functions only, never at load

// ---------- the phrases ----------
// tier: the research a part's phrase needs (its RAM: decoded 1, rule 2, mastered 3). chip: the WHEN chip it reads
// (routines.mjs holds); chipAt: the number at which a counted phrase is that chip. fact: read from the fight directly.
// points: it points at parts (that part, any other part read them). fits: the parts it can be said of.
const TIERS = { decoded: TIER.decoded, rule: TIER.rule, mastered: TIER.mastered };
const TIER_RAM = { decoded: 1, rule: 2, mastered: 3 };
const TIER_SAY = { decoded: (n) => `the ${n} is decoded · research ${TIER.decoded}`, rule: (n) => `the ${n}'s rule is read · research ${TIER.rule}`, mastered: (n) => `the ${n} is mastered · research ${TIER.mastered}` };
const attacks = (sp) => !sp || !!sp.attack;
const warns = (sp) => !sp || !!sp.attack || !!sp.special;
export const PART_SAY = [
  { id: 'present', say: 'is on the board', chip: 'present', tier: 'decoded', does: (n) => `${n} is on the board.`, tags: 'present alive standing there up board' },
  { id: 'broken', say: 'is broken', fact: true, tier: 'decoded', does: (n) => `${n} is broken: none of it is left on the board.`, tags: 'dead gone destroyed broken killed' },
  { id: 'low', say: 'is under half', chip: 'low', tier: 'decoded', does: (n) => `${n}'s Integrity is under half its max.`, tags: 'health integrity low hurt dying weak damaged hp half' },
  { id: 'hpUnder', say: 'is under {n}%', n: 30, fact: true, tier: 'decoded', does: (n, k) => `${n}'s Integrity is under ${k}% of its max.`, tags: 'health integrity low hurt dying weak damaged hp percent' },
  { id: 'hpOver', say: 'is over {n}%', n: 75, fact: true, tier: 'decoded', does: (n, k) => `${n}'s Integrity is over ${k}% of its max.`, tags: 'health integrity full high healthy hp percent' },
  { id: 'armored', say: 'has armor', fact: true, tier: 'decoded', does: (n) => `${n} still wears ◆.`, tags: 'armor diamond plates protected crack strip' },
  { id: 'bare', say: 'has no armor left', chip: 'bare', tier: 'decoded', does: (n) => `${n} has no ◆ left.`, tags: 'armor bare stripped diamond unarmored' },
  { id: 'armorN', say: 'has {n}+ armor', n: 2, fact: true, tier: 'decoded', does: (n, k) => `${n} wears ${k} ◆ or more.`, tags: 'armor diamond plates' },
  { id: 'due', say: 'attacks this cycle', chip: 'due', tier: 'rule', fits: attacks, does: (n) => `${n}'s attack lands this cycle, by its timer.`, tags: 'attack timer due hit now incoming strike damage' },
  { id: 'within', say: 'attacks within {n} cycles', n: 2, chipAt: { 2: 'soon' }, fact: true, tier: 'rule', fits: attacks, does: (n, k) => `${n}'s attack lands within ${k} cycles, by its timer.`, tags: 'attack timer soon due hit incoming strike damage' },
  { id: 'tell', say: 'shows a warning', chip: 'tell', tier: 'rule', fits: warns, does: (n) => `A warning on ${n} can be answered this cycle.`, tags: 'tell warning charge cast answer counter interrupt' },
  { id: 'pretell', say: 'is about to warn', chip: 'pretell', tier: 'mastered', fits: warns, does: (n) => `A warning on ${n} can be answered next cycle.`, tags: 'pretell warning tell before predict early' },
  { id: 'open', say: 'has been read', chip: 'open', tier: 'mastered', fits: warns, does: (n) => `${n} is Open: you read its warning.`, tags: 'open read tell' },
  { id: 'exposed', say: 'is exposed', fact: true, tier: 'decoded', does: (n) => `${n} is Exposed: Exploit hit it in the last 2 cycles.`, tags: 'exposed exploit debuff weak' },
  { id: 'loudwins', say: 'is worth breaking first', chip: 'loudwins', tier: 'rule', does: (n) => `Breaking ${n} now, then every other part loud, ends the others no later and costs you no more than leaving it.`, tags: 'tripwire loud order lever first' },
  { id: 'blastpays', say: 'would blast usefully', chip: 'blastpays', tier: 'rule', does: (n) => `${n} breaks this cycle, and its blast would break another part, or cut a charge or a cast that costs more than the blast.`, tags: 'zip bomb blast lever' },
  { id: 'cashin', say: 'would break its partner', chip: 'cashin', tier: 'rule', does: (n) => `Half of the damage ${n} holds would break its partner the moment it breaks.`, tags: 'ward lockbox partner lever cash' },
  { id: 'sealdear', say: 'would seal while armored', chip: 'sealdear', tier: 'rule', does: (n) => `A seal on ${n} lands within 2 cycles while it still wears 2 ◆ or more.`, tags: 'seal armor lever' },
];
export const ME_SAY = [
  { id: 'hurt', say: "I'm under half", chip: 'hurt', ram: 1, does: () => 'Your Integrity is under half your max.', tags: 'health integrity hurt low dying damaged me hp half' },
  { id: 'meUnder', say: "I'm under {n}%", n: 30, fact: true, ram: 1, does: (k) => `Your Integrity is under ${k}% of your max.`, tags: 'health integrity hurt low dying damaged me hp percent' },
  { id: 'meOver', say: "I'm over {n}%", n: 75, fact: true, ram: 1, does: (k) => `Your Integrity is over ${k}% of your max.`, tags: 'health integrity full healthy me hp percent' },
  { id: 'shield', say: 'I have a shield', fact: true, ram: 1, does: () => 'A shield stands in front of you.', tags: 'shield barrier protected soak defence' },
  { id: 'noshield', say: 'I have no shield', fact: true, ram: 1, does: () => 'No shield stands in front of you.', tags: 'shield barrier unprotected defence' },
  { id: 'momentum', say: 'I have Momentum', fact: true, ram: 1, cls: 'breaker', does: () => 'You hold Momentum: a stack for each break, for a few cycles.', tags: 'momentum stacks break chain breaker' },
  { id: 'momentumN', say: 'I have {n}+ Momentum', n: 2, fact: true, ram: 1, cls: 'breaker', does: (k) => `You hold ${k} or more stacks of Momentum.`, tags: 'momentum stacks break chain breaker' },
  { id: 'encrypt', say: 'I carry {n}+ encryption', n: 3, chipAt: { 3: 'encrypted' }, fact: true, ram: 2, like: 'encrypted', does: (k) => `You carry ${k} or more encryption.`, tags: 'encryption encrypted locked slowed ransomware' },
];
export const FIGHT_SAY = [
  { id: 'anytell', say: 'a warning goes up', chip: 'anytell', points: true, does: () => 'A warning on any part can be answered this cycle. That part is the one showing it.', tags: 'tell warning any charge cast answer interrupt' },
  { id: 'fragments', say: '{n}+ fragments are out', n: 2, chipAt: { 2: 'fragments' }, fact: true, ram: 2, like: 'fragments', points: true, does: (k) => `${k} or more fragments are on the board. That part is the lowest.`, tags: 'fragments worm swarm adds replicator' },
  { id: 'beat1', say: 'a replay lands now', chip: 'beat1', points: true, does: () => 'A replay lands this cycle: what you fire now is played back.', tags: 'beat replay mimic decoy echo copy' },
  { id: 'beat2', say: 'a replay lands within 2 cycles', chip: 'beat2', points: true, does: () => 'A replay lands this cycle or the next.', tags: 'beat replay mimic decoy echo copy' },
  { id: 'dearcopy', say: 'the copy would cost a lot', chip: 'dearcopy', points: true, does: () => "On the Mimic's replay, the copy of your next move costs a tenth of your max Integrity or more.", tags: 'mimic copy replay dear' },
  { id: 'bent', say: 'the Decoy would bend my hit', chip: 'bent', points: true, does: () => "The Decoy's replay this cycle points at a part that must not be hit now.", tags: 'decoy bend replay' },
  { id: 'dearer', say: 'the costliest cast can be cut', chip: 'dearer', points: true, does: () => 'The cast or charge SIGINT would stop now costs more than every other one on the board, or is the only one.', tags: 'sigint cast charge cut stop interrupt' },
  { id: 'cycleFrom', say: "it's cycle {n} or later", n: 6, fact: true, ram: 1, does: (k) => `The fight is at cycle ${k} or later.`, tags: 'cycle turn time late long round' },
  { id: 'cycleBefore', say: "it's before cycle {n}", n: 4, fact: true, ram: 1, does: (k) => `The fight is before cycle ${k}.`, tags: 'cycle turn time early start opening round' },
  { id: 'onePart', say: 'one part is left', fact: true, ram: 1, does: () => 'One part is left on the board, fragments aside.', tags: 'last parts left alone remaining count' },
];
export const SKILL_SAY = [
  { id: 'ready', say: 'is ready', does: (n) => `${n} is ready.`, tags: 'ready cooldown available up' },
  { id: 'cooling', say: 'is cooling', does: (n) => `${n} is still cooling.`, tags: 'cooling cooldown waiting down' },
];
export const GEAR_SAY = [
  { id: 'unspent', say: 'is unspent', does: (n) => `${n} hasn't fired yet this fight.`, tags: 'gear item effect once unspent ready' },
  { id: 'spent', say: 'is spent', does: (n) => `${n} has fired this fight.`, tags: 'gear item effect once spent used' },
];
export const TARGETS = [
  { kind: 'soonest', say: 'the next to attack', icon: 'clock', does: 'The part whose attack lands soonest, by the timers you can see.', tags: 'soonest attack timer next' },
  { kind: 'lowest', say: 'the weakest part', icon: 'kill', does: 'The part with the least Integrity left.', tags: 'lowest weakest health kill finish' },
  { kind: 'bare', say: 'the weakest unarmored part', icon: 'cracker', does: 'The weakest part with no ◆. None: the line passes.', tags: 'bare armor weakest unarmored' },
  { kind: 'others', say: 'any other part', icon: 'chain', does: 'The next to attack of the parts the conditions don\'t point at. None: the line passes.', tags: 'others other rest' },
  { kind: 'that', say: 'that part', icon: 'part', does: 'The part the conditions point at: the one showing a warning, the lowest fragment.', tags: 'that warning tell' },
  { kind: 'twins', say: 'the fuller twin', icon: 'chain', twins: true, does: 'Whichever of a pair of twins has more of its Integrity left, so they break close together.', tags: 'twins mirror pair together' },
];
const BROAD = new Set(['soonest', 'lowest', 'bare', 'others', 'twins']);
export const isBroad = (k) => BROAD.has(k);
const ALL_SAY = [...PART_SAY, ...ME_SAY, ...FIGHT_SAY];
const re = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const x of [...ALL_SAY, ...SKILL_SAY, ...GEAR_SAY]) x.rx = new RegExp('^' + re(x.say).replace('\\{n\\}', '(\\d+)') + '$', 'i');
export const fill = (t, n) => t.replace('{n}', n);
// The RAM a phrase costs.
// A number you set (under {n}%, {n}+ armor) costs 1 more than the fixed reading, unless it's a chip's own number
// (2 fragments out, 3 encryption): a free threshold is a sharper read.
const tuned = (x, n) => (x.n != null && !(x.chipAt && x.chipAt[n ?? x.n]) ? 1 : 0);
const phraseRam = (x, n = x.n) => (x.tier ? TIER_RAM[x.tier] : x.ram || (x.chip ? R.GLOBAL_WHEN[x.chip]?.ram : 1) || 1) + tuned(x, n);

// ---------- one player's words for one virus ----------
const skillName = (id) => ABILITIES[id]?.name || id;
// The gear effects a phrase can name: every rule effect that works once a fight; worn: the ones on you now.
const FIGHT_RULES = () => (FIGHT_RULES.list ||= Object.entries(RULES).filter(([, r]) => r.fx?.limit === 'fight').map(([id, r]) => ({ rule: id, say: r.name })));
const SKILLS = () => (SKILLS.list ||= Object.keys(ABILITIES).filter((id) => ABILITIES[id]?.name).map((id) => ({ kind: 'skill', id, say: skillName(id), takes: R.takesPart(id) })));
const PARTS = new Map(); // a body's parts as words: { ref, name, spec }, once
// The words this player has for one virus: actions (skills, on your bar or not; My moves; Wait), gear, the parts (known:
// decoded, so suggested). The static lists are built once; only what's yours is read each time.
export function vocab(s, body) {
  const keys = new Map(R.barSkills(s).map((x) => [x.id, x.key]));
  const skills = SKILLS().map((x) => ({ ...x, key: keys.get(x.id) || '', on: keys.has(x.id) }));
  const actions = [...skills, { kind: 'rotation', id: 'rotation', say: 'My moves', on: true, takes: true }, { kind: 'hold', id: 'hold', say: 'Wait', on: R.holdOpen(s), takes: false }];
  const worn = new Set(gearFx(s).filter((x) => String(x.id).startsWith('rule:') && x.fx?.limit === 'fight').map((x) => x.id.slice(5)));
  const gear = FIGHT_RULES().map((g) => ({ ...g, on: worn.has(g.rule) }));
  if (!PARTS.has(body)) PARTS.set(body, R.bodyRefs(body).map((ref) => ({ ref, name: R.refName(ref), spec: R.specOf(ref) })));
  const parts = PARTS.get(body).map((p) => ({ ...p, known: researchAt(s, p.ref) >= TIER.decoded }));
  const twins = parts.some((p) => p.spec?.twin);
  return { body, actions, skills, gear, parts, twins, cls: classOf(s) };
}

// ---------- reading a line ----------
const low = (t) => t.toLowerCase();
const startsAt = (lo, i, w) => lo.startsWith(low(w), i) && (lo.length === i + w.length || /[\s,]/.test(lo[i + w.length]));
const longest = (lo, i, list, key = (x) => x.say) => list.filter((x) => startsAt(lo, i, key(x))).sort((a, b) => key(b).length - key(a).length)[0] || null;
const skipWs = (t, i) => { while (i < t.length && /\s/.test(t[i])) i++; return i; };
function partAt(V, lo, i) {
  const at = startsAt(lo, i, 'the') ? skipWs(lo, i + 3) : i, p = longest(lo, at, V.parts, (x) => x.name);
  return p ? { p, a: i, b: at + p.name.length } : null;
}
// The nearest word in a list, within two letters (the did-you-mean).
export function nearest(w, list) {
  const d = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; };
  let best = null, bd = Math.max(3, Math.ceil(w.length / 4));
  for (const x of list) { const k = d(low(w), low(x)); if (k < bd) { bd = k; best = x; } }
  return best;
}
const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());

// One condition: { atom, spans, err }. An atom: { x (the phrase), kind: part|it|me|fight|skill|gear, ref, id, rule, n,
// chip (a WHEN id when it reads one), say (its words, as said back), ram, key (what it reads, for RAM once) }.
function cond(s, V, line, a, b, tgt) {
  const text = line.slice(a, b), lo = low(text), spans = [];
  const num = (x, m, base) => {
    if (x.n == null) return null;
    if (!m || m[1] == null) return x.n;
    const at = text.search(/\d/);
    spans.push({ a: base + at, b: base + at + m[1].length, cls: 'k-num' });
    return Number(m[1]);
  };
  const lockOf = (x) => (x.chip && !x.fact && R.GLOBAL_WHEN[x.chip] && !R.whenOpen(s, x.chip)) || (x.like && !R.whenOpen(s, x.like)) ? `opens with research: ${x.chip ? R.GLOBAL_WHEN[x.chip].label : R.GLOBAL_WHEN[x.like].label}` : null;
  for (const x of FIGHT_SAY) {
    const m = x.rx.exec(text);
    if (!m) continue;
    spans.push({ a, b, cls: 'k-fight' });
    const n = num(x, m, a), chip = x.chipAt ? x.chipAt[n] || null : x.chip || null;
    const atom = { x, kind: 'fight', n, chip, say: fill(x.say, n), ram: phraseRam(x, n), points: !!x.points };
    const lk = lockOf(x);
    return { atom, spans, err: lk ? { a, b, msg: cap(lk), lock: true } : null };
  }
  for (const x of ME_SAY) {
    const m = x.rx.exec(text);
    if (!m) continue;
    spans.push({ a, b: a + (startsAt(lo, 0, "i'm") ? 3 : 1), cls: 'k-me' });
    if (x.cls && x.cls !== V.cls) return { spans, err: { a, b, msg: `"${text}" is a Breaker's: Momentum is theirs.` } };
    const n = num(x, m, a), chip = x.chipAt ? x.chipAt[n] || null : x.chip || null;
    const atom = { x, kind: 'me', n, chip, say: fill(x.say, n), ram: phraseRam(x, n) };
    const lk = lockOf(x);
    return { atom, spans, err: lk ? { a, b, msg: cap(lk), lock: true } : null };
  }
  const sk = longest(lo, 0, V.skills);
  if (sk) {
    const rest = text.slice(sk.say.length).trim(), x = SKILL_SAY.find((y) => y.rx.test(rest));
    if (x) { spans.push({ a, b: a + sk.say.length, cls: 'k-skill' }); return { atom: { x, kind: 'skill', id: sk.id, say: `${sk.say} ${x.say}`, ram: 1 }, spans, err: sk.on ? null : { a, b, msg: `${sk.say} on your bar`, lock: true } }; }
  }
  const g = longest(lo, 0, V.gear);
  if (g) {
    const rest = text.slice(g.say.length).trim(), x = GEAR_SAY.find((y) => y.rx.test(rest));
    if (x) { spans.push({ a, b: a + g.say.length, cls: 'k-gear' }); return { atom: { x, kind: 'gear', rule: g.rule, say: `${g.say} ${x.say}`, ram: 1 }, spans, err: g.on ? null : { a, b, msg: `${g.say} worn`, lock: true } }; }
  }
  // a part: "it …" (the target) or "the Cipher Block …"
  let subj = null, at = 0;
  if (startsAt(lo, 0, 'it')) { subj = 'it'; at = 2; spans.push({ a, b: a + 2, cls: 'k-me' }); }
  else { const pa = partAt(V, lo, 0); if (pa) { subj = pa.p; at = pa.b; spans.push({ a: a + pa.a, b: a + pa.b, cls: 'k-part' }); } }
  if (!subj) {
    const w = text.replace(/^the\s+/i, '').split(/\s+(?:is|has|attacks|shows|would)\b/i)[0];
    const near = w && nearest(w, V.parts.map((p) => p.name));
    return { spans, err: { a, b, msg: near ? `Did you mean the ${near}?` : `"${text}" isn't a condition I know. Find (Ctrl K) looks one up by a word.` } };
  }
  const lead = text.slice(at).length - text.slice(at).trimStart().length, rest = text.slice(at + lead), base = a + at + lead;
  for (const x of PART_SAY) {
    const m = x.rx.exec(rest);
    if (!m) continue;
    const n = x.n != null ? Number(m[1]) : null;
    if (x.n != null) { const k = rest.search(/\d/); spans.push({ a: base + k, b: base + k + m[1].length, cls: 'k-num' }); }
    const chip = x.chipAt ? x.chipAt[n] || null : x.chip || null, ram = phraseRam(x, n);
    let p = subj;
    if (subj === 'it') {
      if (!tgt) return { spans, err: { a, b, msg: 'It means the target, and this line has none. Name the part: the Encryptor is on the board.' } };
      if (tgt.kind === 'that') return { spans, err: { a, b, msg: 'With that part as the target, name the part here instead of it.' } };
      if (tgt.kind !== 'part') return { atom: { x, kind: 'it', n, chip, say: `it ${fill(x.say, n)}`, ram }, spans };
      p = tgt.p;
    }
    if (x.fits && !x.fits(p.spec)) return { spans, err: { a, b, msg: `The ${p.name} never ${x.fits === attacks ? 'attacks' : 'shows a warning'}.` } };
    if (x.chip && !x.fact && !R.parseWhen(`${p.ref}:${x.chip}`)) return { spans, err: { a, b, msg: `The ${p.name} has no such rule.` } };
    const atom = { x, kind: 'part', ref: p.ref, n, chip, say: `${subj === 'it' ? 'it' : `the ${p.name}`} ${fill(x.say, n)}`, key: `${p.ref}:${x.id}:${n}`, ram };
    const need = TIERS[x.tier];
    return { atom, spans, err: researchAt(s, p.ref) < need ? { a, b, msg: TIER_SAY[x.tier](p.name), lock: true } : null };
  }
  const who = subj === 'it' ? 'It' : `The ${subj.name}`;
  const near = rest && nearest(rest, PART_SAY.map((x) => fill(x.say, x.n)));
  return { spans, err: { a: base, b, msg: near ? `Did you mean ${subj === 'it' ? 'it' : `the ${subj.name}`} ${near}?` : `${who} can't "${rest}". Try is under half, has armor, attacks within 2 cycles.` } };
}

// A line: { n, text, kind: blank|bad|line|else, act, tgt, always, test, atoms, joins, spans, errs }.
export function parseLine(s, V, raw) {
  const line = String(raw ?? '').replace(/[’‘]/g, "'"), lo = low(line), spans = [], errs = [], L = { text: line, spans, errs, atoms: [], joins: [], slots: [] };
  let i = skipWs(line, 0);
  if (i >= line.length) return { ...L, kind: 'blank' };
  if (line[i] === '#') { spans.push({ a: i, b: line.length, cls: 'k-cmt' }); return { ...L, kind: 'blank', comment: true }; }
  let otherwise = false;
  if (startsAt(lo, i, 'otherwise')) { otherwise = true; spans.push({ a: i, b: i + 9, cls: 'k-kw' }); i += 9; if (line[i] === ',' || line[i] === ':') { spans.push({ a: i, b: i + 1, cls: 'k-kw' }); i++; } i = skipWs(line, i); }
  const act = longest(lo, i, V.actions);
  if (!act) {
    const w = /^\S+(\s+\S+)?/.exec(line.slice(i))?.[0] || '', near = w && nearest(w.split(/\s+/)[0], V.actions.filter((x) => x.on).map((x) => x.say.split(' ')[0]));
    const said = near && V.actions.find((x) => x.on && x.say.split(' ')[0] === near)?.say;
    errs.push({ a: i, b: i + Math.max(1, w.split(/\s+/)[0].length), msg: said ? `Did you mean ${said}?` : 'A line starts with a skill on your bar, My moves or Wait.' });
    return { ...L, kind: 'bad', otherwise };
  }
  spans.push({ a: i, b: i + act.say.length, cls: act.kind === 'skill' ? 'k-skill' : 'k-cmd' });
  L.slots.push({ kind: 'act', a: i, b: i + act.say.length, first: !otherwise });
  if (!act.on) errs.push({ a: i, b: i + act.say.length, msg: act.kind === 'hold' ? `Wait opens at level ${R.ROUTINES.holdFrom}` : `${act.say} on your bar`, lock: true });
  i = skipWs(line, i + act.say.length);
  let tgt = null;
  if (act.takes) {
    if (startsAt(lo, i, 'on')) { spans.push({ a: i, b: i + 2, cls: 'k-kw' }); i = skipWs(line, i + 2); }
    const t = longest(lo, i, TARGETS);
    if (t) { tgt = { kind: t.kind, say: t.say }; spans.push({ a: i, b: i + t.say.length, cls: 'k-tgt' }); L.slots.push({ kind: 'tgt', a: i, b: i + t.say.length }); i = skipWs(line, i + t.say.length); }
    else { const pa = partAt(V, lo, i); if (pa) { tgt = { kind: 'part', p: pa.p, ref: pa.p.ref, say: `the ${pa.p.name}` }; spans.push({ a: pa.a, b: pa.b, cls: 'k-part' }); L.slots.push({ kind: 'tgt', a: pa.a, b: pa.b }); i = skipWs(line, pa.b); } }
    const wi = lo.slice(i).search(/\b(when|every cycle)\b/);
    if (!tgt && (act.kind !== 'rotation' || (wi !== 0 && i < line.length))) {
      const end = wi < 0 ? line.length : i + wi, said = line.slice(i, end).trim();
      const keys = [...V.parts.map((p) => [p.name, `the ${p.name}`]), ...TARGETS.map((x) => [x.say.replace(/^the /, ''), x.say])];
      const near = said && nearest(said.replace(/^the\s+/i, ''), keys.map((k) => k[0]));
      if (said || act.kind !== 'rotation') errs.push({ a: i, b: Math.max(i + 1, i + said.length), msg: said ? `${near ? `Did you mean ${keys.find((k) => k[0] === near)[1]}?` : `"${said}" isn't a target here.`}` : `${act.say} needs a target: the Encryptor, the next to attack, the weakest part.` });
      i = end;
    }
    if (tgt?.kind === 'part' && !tgt.p.known) errs.push({ a: i - 1, b: i, msg: TIER_SAY.decoded(tgt.p.name), lock: true, at: 'tgt' });
  }
  const out = { ...L, act, tgt, kind: otherwise ? 'else' : 'line' };
  if (i >= line.length) { if (!otherwise) errs.push({ a: Math.max(0, line.length - 1), b: line.length, msg: 'Say when: when it is on the board, or every cycle.' }); return out; }
  if (otherwise) { errs.push({ a: i, b: line.length, msg: 'Otherwise takes no condition: it plays when no line above did.' }); return out; }
  if (startsAt(lo, i, 'every cycle')) { spans.push({ a: i, b: i + 11, cls: 'k-kw' }); out.always = true; const j = skipWs(line, i + 11); if (j < line.length) errs.push({ a: j, b: line.length, msg: 'Nothing goes after every cycle.' }); return out; }
  if (!startsAt(lo, i, 'when')) { errs.push({ a: i, b: line.length, msg: 'Conditions start with when: when it is on the board.' }); return out; }
  spans.push({ a: i, b: i + 4, cls: 'k-kw' });
  i = skipWs(line, i + 4);
  const pieces = [], J = /\s+(and|or)\s+(?!later\b)/gi; // "or later" belongs to its phrase
  let start = i, m;
  J.lastIndex = i;
  while ((m = J.exec(line))) { pieces.push([start, m.index]); const k = m.index + m[0].indexOf(m[1]); out.joins.push(low(m[1])); spans.push({ a: k, b: k + m[1].length, cls: 'k-kw' }); start = m.index + m[0].length; }
  pieces.push([start, line.replace(/\s+$/, '').length]);
  const atoms = pieces.map(([a, b]) => {
    if (b <= a) { errs.push({ a: Math.max(0, a - 1), b: a + 1, msg: 'A condition is missing here.' }); return null; }
    L.slots.push({ kind: 'cond', a, b, tgt });
    const c = cond(s, V, line, a, b, tgt);
    spans.push(...c.spans);
    if (c.err) errs.push(c.err);
    return c.atom || null;
  });
  if (atoms.some((x) => !x)) return out;
  out.atoms = atoms;
  if (tgt?.kind === 'that' && !atoms.some((x) => x.kind === 'part' || x.points)) errs.push({ a: 0, b: line.length, msg: 'That part needs a condition that points at a part: a warning goes up, the Encryptor is on the board.' });
  // and binds first: a list of and-groups, any of which holds
  const ors = [[atoms[0]]];
  out.joins.forEach((j, k) => { if (j === 'and') ors.at(-1).push(atoms[k + 1]); else ors.push([atoms[k + 1]]); });
  out.test = ors;
  return out;
}
// The line said back in its own words (the canonical spelling), or null while it has an error.
export function canon(L) {
  if (L.kind === 'blank') return L.comment ? L.text.trim() : '';
  if (L.kind === 'bad' || L.errs.some((e) => !e.lock) || !L.act) return null;
  const tgt = L.tgt ? ` ${L.act.kind === 'rotation' ? 'on ' : ''}${L.tgt.say}` : '';
  const head = `${L.kind === 'else' ? 'Otherwise, ' : ''}${L.kind === 'else' ? L.act.say.replace(/^My/, 'my') : L.act.say}${tgt}`;
  if (L.kind === 'else') return head;
  if (L.always) return `${head} every cycle`;
  return `${head} when ${L.atoms.map((a, k) => (k ? `${L.joins[k - 1]} ` : '') + a.say).join(' ')}`;
}

// ---------- the script ----------
// RAM: each different condition once (1 plain, 2 a rule's, 3 a mastered fact), at least 1; every cycle and Otherwise 1;
// a long-cooldown skill 1 more.
export function lineRam(s, L) {
  if (L.kind === 'blank' || L.kind === 'bad') return 0;
  const long = L.act?.kind === 'skill' && R.isLong(s, L.act.id) ? 1 : 0;
  if (L.kind === 'else' || L.always) return 1 + long;
  const seen = new Map();
  for (const a of L.atoms) seen.set(a.key || a.say, a.ram);
  return Math.max(1, [...seen.values()].reduce((x, y) => x + y, 0)) + long;
}
// Plays every cycle and never has to wait (My moves, Wait, or a skill that never cools on a broad target or none):
// nothing under it ever runs.
const covers = (s, L) => (L.kind === 'else' || L.always) && (L.act.kind !== 'skill' || ((cooldownOf(s, L.act.id) || 0) <= 1 && (!L.act.takes || (!!L.tgt && isBroad(L.tgt.kind)))));
// Each line with its state: error, lock (and what opens it), dead (under a line that always plays), ram (past the
// budget: never runs) or ok. used: the RAM the lines that run take.
export function compile(s, body, lines) {
  const V = vocab(s, body), budget = R.ramFor(s, body);
  let used = 0, deadBy = 0;
  const out = (lines || []).map((text, k) => {
    const L = parseLine(s, V, text);
    L.n = k + 1;
    L.ram = lineRam(s, L);
    if (L.kind === 'blank') return L;
    if (L.kind === 'bad' || L.errs.some((e) => !e.lock) || !L.act) L.state = 'error';
    else if (L.errs.length) { L.state = 'lock'; L.lock = L.errs[0].msg; }
    else if (deadBy) { L.state = 'dead'; L.deadBy = deadBy; }
    else if (used + L.ram > budget) L.state = 'ram';
    else { L.state = 'ok'; used += L.ram; }
    if (L.state === 'ok' && covers(s, L)) deadBy = L.n;
    return L;
  });
  return { V, lines: out, used, budget, rules: out.filter((L) => L.kind === 'line' || L.kind === 'else') };
}

// ---------- an old stack of handlers, said in words (the save's migration, the presets) ----------
const CW = { present: 'is on the board', low: 'is under half', bare: 'has no armor left', due: 'attacks this cycle', soon: 'attacks within 2 cycles', tell: 'shows a warning', pretell: 'is about to warn', open: 'has been read', loudwins: 'is worth breaking first', blastpays: 'would blast usefully', cashin: 'would break its partner', sealdear: 'would seal while armored' };
const GW = { hurt: "I'm under half", fragments: '2+ fragments are out', encrypted: 'I carry 3+ encryption', anytell: 'a warning goes up', beat1: 'a replay lands now', beat2: 'a replay lands within 2 cycles', dearcopy: 'the copy would cost a lot', bent: 'the Decoy would bend my hit', dearer: 'the costliest cast can be cut' };
const TW = { soonest: 'the next to attack', lowest: 'the weakest part', bare: 'the weakest unarmored part', others: 'any other part', nobeat: 'the next to attack', twins: 'the fuller twin', that: 'that part' };
const takes = (id) => id === 'rotation' || (id !== 'hold' && !['none', 'aggro'].includes(ABILITIES[id]?.target));
export function fromHandlers(hs) {
  return (hs || []).map((h) => {
    const w = R.parseWhen(h.when), act = h.do === 'rotation' ? 'My moves' : h.do === 'hold' ? 'Wait' : skillName(h.do), on = h.do === 'rotation' ? 'on ' : '';
    const tgt = (t) => (takes(h.do) ? ` ${on}${TW[t] || TW.soonest}` : '');
    if (!w) return `# ${[h.when, h.do, h.target].join(' · ')}`;
    if (h.when === 'always') return `${act}${tgt(h.target === 'that' ? 'soonest' : h.target)} every cycle`;
    if (w.kind === 'mutation') return `# ${act} when the virus is ${w.mut}`;
    if (w.kind === 'part') {
      const name = R.refName(w.ref);
      return h.target === 'that' && takes(h.do) ? `${act} ${on}the ${name} when it ${CW[w.cond]}` : `${act}${tgt(h.target)} when the ${name} ${CW[w.cond]}`;
    }
    return `${act}${tgt(h.target)} when ${GW[h.when] || h.when}`;
  });
}

// ---------- what can be said next (the page's suggestions and Find) ----------
// An item: { label, ins (what goes in), sel ([from, to]: the number, selected once in), kind, ram, icon, cls, lock,
// far (shown only when searched), doc [name, kind, does, answer], then ('space' | 'end'), tags }.
const selOf = (ins, x) => { if (x.n == null) return null; const i = ins.search(/\d/), m = /\d+/.exec(ins.slice(i)); return i < 0 || !m ? null : [i, i + m[0].length]; };
const ansOf = (ram, more = '') => [`${ram} RAM`, more].filter(Boolean).join(' · ');
export function actionItems(s, V, first = true) {
  return [...V.actions.filter((x) => x.on && x.kind === 'skill').map((x) => {
    const cd = cooldownOf(s, x.id) || 0, long = R.isLong(s, x.id);
    return { label: x.say, ins: x.say, kind: `key ${x.key} · cooldown ${cd}`, ram: long ? 1 : 0, icon: ABILITIES[x.id]?.icon || x.id, glyphOf: x.id, cls: 'k-skill', then: 'space', tags: `${ABILITIES[x.id]?.short || ''} skill`, doc: [x.say, `Skill · key ${x.key}`, ABILITIES[x.id]?.short ? `${ABILITIES[x.id].short}.` : '', [`Cooldown ${cd}`, long ? '1 more RAM: a long cooldown' : ''].filter(Boolean).join(' · ')] };
  }),
  { label: 'My moves', ins: 'My moves', kind: 'your rotation', icon: 'cron', cls: 'k-cmd', then: 'space', tags: 'rotation auto default', doc: ['My moves', 'Action', "Your rotation's next move: your kit played well, the timers read.", 'A target after it aims it.'] },
  ...(V.actions.find((x) => x.kind === 'hold').on ? [{ label: 'Wait', ins: 'Wait', kind: 'fire nothing', icon: 'stall', cls: 'k-cmd', then: 'space', tags: 'hold nothing pause', doc: ['Wait', 'Action', 'Fires nothing this cycle.'] }] : []),
  ...(first ? [{ label: 'Otherwise,', ins: 'Otherwise,', kind: 'when no line above did', cls: 'k-kw', icon: 'cron', then: 'space', tags: 'else default last', doc: ['Otherwise', 'Last line', 'Plays when no line above did. Nothing under it runs.', '1 RAM'] }] : [])];
}
export function targetItems(V, here = new Set()) {
  const part = (p) => ({ label: `the ${p.name}`, ins: `the ${p.name}`, kind: here.has(p.ref) ? 'in this fight' : 'part', icon: 'part', cls: 'k-part', then: 'space', far: !here.has(p.ref), doc: [`the ${p.name}`, 'Target · a part', `The ${p.name}.`, here.has(p.ref) ? 'In the sample fight.' : ''] });
  const known = V.parts.filter((p) => p.known);
  return [...known.filter((p) => here.has(p.ref)).map(part), ...TARGETS.filter((t) => !t.twins || V.twins).map((t) => ({ label: t.say, ins: t.say, kind: 'target', icon: t.icon, cls: 'k-tgt', then: 'space', tags: t.tags, doc: [t.say, 'Target', t.does] })), ...known.filter((p) => !here.has(p.ref)).map(part)];
}
export const joinItems = () => [
  { label: 'when', ins: 'when', kind: 'then its conditions', cls: 'k-kw', then: 'space', doc: ['when', 'Word', 'Conditions follow: when it is under half and I have Momentum.'] },
  { label: 'every cycle', ins: 'every cycle', kind: 'whenever it can', cls: 'k-kw', then: 'end', doc: ['every cycle', 'Word', 'Plays whenever it can. Lines under it may never run.', '1 RAM'] }];
export const andOrItems = () => [
  { label: 'and', ins: 'and', kind: 'both must hold', cls: 'k-kw', then: 'space', doc: ['and', 'Word', 'Both must hold. Each condition costs its RAM once.'] },
  { label: 'or', ins: 'or', kind: 'either may hold', cls: 'k-kw', then: 'space', doc: ['or', 'Word', 'Either may hold. And binds first.'] }];
// Every condition this player can say, for a line's target: the target's facts first, then any part's in the fight,
// yours, the fight's, skills and gear (all: every part, not only the fight's).
export function condItems(s, V, tgt, { here = new Set(), all = false } = {}) {
  const out = [];
  const add = (label, x, o) => out.push({ label, ins: label, sel: selOf(label, x), then: 'space', tags: x.tags, ...o });
  const partRows = (p, who, cls, far) => {
    for (const x of PART_SAY) {
      if (x.fits && !x.fits(p.spec)) continue;
      if (x.chip && !x.fact && !R.parseWhen(`${p.ref}:${x.chip}`)) continue;
      const label = `${who} ${fill(x.say, x.n)}`, ram = phraseRam(x), lock = researchAt(s, p.ref) < TIERS[x.tier] ? cap(TIER_SAY[x.tier](p.name)) : null;
      add(label, x, { kind: far ? 'part' : who === 'it' ? `the ${p.name}` : 'in this fight', ram, icon: 'part', cls: who === 'it' ? 'k-me' : 'k-part', far, lock, opens: `${p.ref}@${TIERS[x.tier]}`, doc: [label, `Condition · the ${p.name}`, x.does(`The ${p.name}`, x.n), ansOf(ram)] });
    }
  };
  if (tgt?.kind === 'part') partRows(tgt.p, 'it', 'k-me', false);
  else if (tgt && tgt.kind !== 'that') for (const x of PART_SAY) {
    if (x.chip && !x.fact && x.id !== 'low' && x.id !== 'bare' && x.id !== 'due' && x.id !== 'tell' && x.id !== 'pretell' && x.id !== 'open') continue; // a lever's phrase reads one part: name it
    if (x.id === 'present' || x.id === 'broken') continue;
    const label = `it ${fill(x.say, x.n)}`, ram = phraseRam(x);
    add(label, x, { kind: 'the target', ram, icon: 'target', cls: 'k-me', doc: [label, 'Condition · the target', x.does('The target', x.n), ansOf(ram)] });
  }
  for (const p of V.parts.filter((x) => x.known && here.has(x.ref) && x !== tgt?.p)) partRows(p, `the ${p.name}`, 'k-part', false);
  for (const x of ME_SAY) {
    if (x.cls && x.cls !== V.cls) continue;
    const label = fill(x.say, x.n), lock = x.like && !R.whenOpen(s, x.like) ? 'Opens with research' : null, ram = phraseRam(x);
    add(label, x, { kind: 'you', ram, icon: 'integrity', cls: 'k-me', lock, doc: [label, 'Condition · you', x.does(x.n), ansOf(ram)] });
  }
  for (const x of FIGHT_SAY) {
    const label = fill(x.say, x.n), id = x.like || x.chip, lock = id && R.GLOBAL_WHEN[id] && !R.whenOpen(s, id) ? 'Opens with research' : null, ram = phraseRam(x);
    add(label, x, { kind: 'the fight', ram, icon: 'clock', cls: 'k-fight', lock, far: !!lock && !all, doc: [label, 'Condition · the fight', x.does(x.n), ansOf(ram)] });
  }
  for (const a of V.actions.filter((y) => y.kind === 'skill' && y.on)) for (const x of SKILL_SAY) { const label = `${a.say} ${x.say}`; add(label, x, { kind: 'a skill', ram: 1, icon: 'clock', glyphOf: a.id, cls: 'k-skill', far: true, doc: [label, 'Condition · a skill', x.does(a.say), '1 RAM'] }); }
  for (const g of V.gear.filter((y) => y.on)) for (const x of GEAR_SAY) { const label = `${g.say} ${x.say}`; add(label, x, { kind: 'your gear', ram: 1, icon: 'item', cls: 'k-gear', doc: [label, 'Condition · your gear', `${x.does(g.say)} It works once a fight.`, '1 RAM'] }); }
  if (all) for (const p of V.parts.filter((x) => x.known && !here.has(x.ref))) partRows(p, `the ${p.name}`, 'k-part', true);
  return out;
}
// Ranks items by what's typed: the phrase's start, then its words in any order, then the words it means.
export function rank(items, q0) {
  const q = low(q0.trim()), words = q.split(/\s+/).filter(Boolean);
  return items.map((it) => {
    const l = low(it.label), lw = l.split(/[\s,]+/);
    let score = 0, why = '';
    if (!q) score = it.far ? 0 : 3;
    else if (l.startsWith(q)) score = 5;
    else if (words.every((w) => lw.some((x) => x.startsWith(w)))) score = 4;
    else if (l.includes(q)) score = 3;
    else { const tag = (it.tags || '').split(/\s+/).find((t) => words.some((w) => w.length >= 3 && t.startsWith(w))); if (tag) { score = 1.5; why = tag; } }
    return { ...it, score, why };
  }).filter((x) => x.score > 0).sort((a, b) => (!!a.lock - !!b.lock) || b.score - a.score);
}
// What can go at the caret in one line: { from, to, frag, items } or null.
export function complete(s, body, line, caret, here = new Set()) {
  const V = vocab(s, body), before = line.slice(0, caret), lo = low(before);
  if (before.includes('#')) return null;
  const after = /^[^\s,]*/.exec(line.slice(caret))[0];
  const out = (from, items) => { const r = rank(items, before.slice(from)); return r.length ? { from, to: caret + after.length, frag: before.slice(from), items: r.slice(0, 40) } : null; };
  let j = skipWs(before, 0), first = true;
  if (startsAt(lo, j, 'otherwise')) { first = false; j += 9; if (before[j] === ',') j++; j = skipWs(before, j); }
  const typing = (k, len) => k + len >= before.length;
  const act = longest(lo, j, V.actions.filter((x) => x.on));
  if (!act || typing(j, act.say.length)) return out(j, actionItems(s, V, first));
  let k = skipWs(before, j + act.say.length), tgt = null;
  if (act.takes) {
    if (startsAt(lo, k, 'on')) k = skipWs(before, k + 2);
    const t = longest(lo, k, TARGETS), pa = !t && partAt(V, lo, k), len = t ? t.say.length : pa ? pa.b - k : 0;
    if (!len || typing(k, len)) return out(k, targetItems(V, here));
    tgt = t ? { kind: t.kind } : { kind: 'part', p: pa.p };
    k = skipWs(before, k + len);
  }
  if (!first) return null;
  if (startsAt(lo, k, 'every cycle')) return null;
  if (!startsAt(lo, k, 'when') || typing(k, 4)) return out(k, joinItems());
  const c0 = skipWs(before, k + 4);
  let seg = c0, m;
  const J = /\s(and|or)\s(?!later\b)/gi;
  J.lastIndex = c0;
  while ((m = J.exec(before))) seg = m.index + m[0].length;
  const piece = before.slice(seg);
  if (/\s$/.test(piece) && piece.trim() && cond(s, V, before, seg, seg + piece.trimEnd().length, tgt).atom) return out(before.length, andOrItems());
  return out(seg, condItems(s, V, tgt, { here }));
}
// Find (Ctrl K): every phrase, searched by its words and what it means, two a subject at most.
export function findItems(s, body, q, here = new Set()) {
  const V = vocab(s, body), per = {};
  const all = [...condItems(s, V, { kind: 'soonest' }, { here, all: true }), ...actionItems(s, V, false), ...targetItems(V, here)];
  return rank(all, q).filter((it) => { const k = it.doc[1]; per[k] = (per[k] || 0) + 1; return per[k] <= 2; }).slice(0, 40); // two a subject at most, so a word's meanings all show
}

// Click a word to change it: the slot at pos in a line (its action, its target, one of its conditions) and what can
// take its place, the words there now first. { from, to, frag: '', items, slot } or null.
export function slotAt(s, body, line, pos, here = new Set()) {
  const V = vocab(s, body), L = parseLine(s, V, line), x = L.slots.find((y) => pos >= y.a && pos <= y.b);
  if (!x) return null;
  const now = line.slice(x.a, x.b).trim().toLowerCase();
  const items = x.kind === 'act' ? actionItems(s, V, false) : x.kind === 'tgt' ? targetItems(V, here).map((it) => ({ ...it, far: false })) : condItems(s, V, x.tgt, { here });
  const list = rank(items, '').concat(items.filter((it) => it.far && !rank(items, '').includes(it))).map((it) => ({ ...it, then: 'end', score: it.score ?? 3 }));
  const at = list.findIndex((it) => it.ins.toLowerCase() === now);
  if (at > 0) list.unshift(...list.splice(at, 1));
  return list.length ? { from: x.a, to: x.b, frag: '', items: list.slice(0, 40), slot: x.kind, now: at >= 0 } : null;
}

// An empty routine's example, dim in its first line (Tab writes it): your best plain hit at the virus's signature part
// (else its first you've decoded), so the syntax shows on the words you'll use.
export function exampleLine(s, body) {
  const V = vocab(s, body), p = V.parts.find((x) => x.known && x.spec?.special) || V.parts.find((x) => x.known);
  const hit = V.actions.filter((a) => a.kind === 'skill' && a.on && a.takes && !R.isLong(s, a.id)).sort((a, b) => (ABILITIES[b.id].damage || 0) - (ABILITIES[a.id].damage || 0))[0];
  const act = hit ? hit.say : 'My moves on';
  return p ? `${act} the ${p.name} when it is on the board` : `${act} the weakest part when it is under half`;
}
// What research opens for a virus: each part with its research and, by tier, the phrases that tier lets you say of it.
// [{ ref, name (null before it's decoded), n, tiers: [{ tier, at, open, say: [phrases] }] }]
export function researchOf(s, body) {
  const V = vocab(s, body);
  return V.parts.map((p) => {
    const n = researchAt(s, p.ref);
    const tiers = Object.entries(TIERS).map(([tier, at]) => ({ tier, at, open: n >= at, say: PART_SAY.filter((x) => x.tier === tier && (!x.fits || x.fits(p.spec)) && (!x.chip || x.fact || R.parseWhen(`${p.ref}:${x.chip}`))).map((x) => fill(x.say, x.n ?? '')) }));
    return { ref: p.ref, name: p.known ? p.name : null, n, tiers };
  });
}
