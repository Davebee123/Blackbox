// Routines (docs/routines.md R1, routines.mjs): from class level 5, a program per class and subclass keeps a routine
// per virus (a Codex body) and the planner's rotation for the rest; the fight's virus picks the routine, each with its
// own RAM. It fires only what the board shows and only the WHEN chips your research has opened, never in the Sync
// Window, never a long cooldown unless a handler names it. In a fight against a virus whose routine you made or
// confirmed, a part it doesn't cover is yours to play: the program plays the rest and never targets it (a boss: the
// whole fight is yours). Presets fill a routine from the virus's parts; anything you type overrides it; the rails jack
// you out at your line and stop a walk before danger; a program's fight pays what the same fight pays you; an old save
// loads with the defaults, an R1 stack moved into its viruses' routines.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, advance, selectEncounter, part, livingParts, attackers, hooks, active, restore, cycleLength, codexKey, barKeys, finish, intents, loaded, armorTakes as armorTakesHit } from './dist/combat.mjs';
import { copyOf, dearCopy } from './dist/tells.mjs';
import { CONFIG, FAMILIES, ABILITIES } from './dist/data.mjs';
import * as FP from './dist/floorplan.mjs';
import { play } from './dist/run.mjs';
import { planner } from './dist/planner.mjs';
import * as R from './dist/routines.mjs';
import { programMarkup, programPage, popHtml } from './dist/routines-view.mjs';
import { boardMarkup, hudMarkup, loadoutMarkup, logMarkup } from './dist/view.mjs';
import { codexPageMarkup } from './dist/codex-view.mjs';
import { TIPS } from './dist/tips.mjs';
import { TIER } from './dist/research.mjs';
import * as L from './dist/routine-lang.mjs';
const { fromHandlers } = L;

CONFIG.enemyCrit = 0; CONFIG.misses = false; CONFIG.baseCrit = 0;
let clock = Date.UTC(2026, 0, 1);
hooks.now = () => clock;
R.installPrograms();

const FAMS = ['ransomware', 'worm', 'ghostroot'];
// Research every part of the home families to a tier (60: mastered, so no part or tell is left to you).
const study = (s, n = 60) => { s.research = {}; s.researchScale = 3; for (const f of FAMS) for (const p of FAMILIES[f].parts) s.research[`${f}:${p.id}`] = n; };
function fight({ cls = 'breaker', level = 14, family = 'ransomware', seed = 7, research = 60, opts = {} } = {}) {
  const s = fresh();
  FP.outfit(s, { cls, level });
  study(s, research);
  selectEncounter(s, 'random', seed, { level, family, mutation: null, classic: true, ...opts });
  command(s, 'engage');
  s.server.max = s.server.integrity = 5000;
  return s;
}
const since = (s, n) => s.logs.filter((e) => e.id > n);
// A handler said as a line (routine-lang.mjs fromHandlers), added by command or pushed onto the routine as written.
const said = (when, d = 'rotation', target = 'soonest') => fromHandlers([{ when, do: d, target }])[0];
const addH = (s, body, when, d, target) => command(s, `program ${body} add ${said(when, d, target)}`);
const pushH = (s, body, h) => R.routineOf(s, body).lines.push(fromHandlers([h])[0]);
const rows = (s, body) => R.scriptOf(s, body).lines;
const setH = (s, body, hs) => { R.routineOf(s, body).lines = fromHandlers(hs); };
const page = (s, body = R.focusBody(s), ui = {}) => programPage(s, { body, lines: R.routineOf(s, body).lines, seed: 0, cur: 1, ...ui });
const said2 = (s) => s.logs.filter((e) => e.type === 'info').at(-1)?.message || '';
const cycle = (s) => { const n = s.serial; resolveCycle(s); return since(s, n); };
const mine = (ev) => ev.filter((e) => e.type === 'resolved' && !e.who);
const warning = (ev) => ev.find((e) => e.type === 'warning')?.message || null;

test('RAM comes from class level: 4 at level 1, 10 at 50; a plain handler costs 1, a rule chip 2, a mastered chip 3, a long cooldown 1 more', () => {
  assert.equal(R.ramOf(1), 4);
  assert.equal(R.ramOf(30), 8);
  assert.equal(R.ramOf(50), 10);
  for (let l = 2; l <= 50; l++) assert.ok(R.ramOf(l) >= R.ramOf(l - 1), `level ${l} never loses RAM`);
  const s = fight();
  assert.equal(R.handlerRam(s, { when: 'always', do: 'spike', target: 'soonest' }), 1);
  assert.equal(R.handlerRam(s, { when: 'ransomware:encryptor:due', do: 'crack', target: 'that' }), 2);
  assert.equal(R.handlerRam(s, { when: 'ransomware:encryptor:pretell', do: 'crack', target: 'that' }), 3);
  assert.equal(R.handlerRam(s, { when: 'always', do: 'flood', target: 'soonest' }), 2, 'Flood (cooldown 6) costs 1 more');
});

test('routines open at class level 5: below it the tab is locked, commands refuse, nothing is left to you and the timer repeats your last hit', () => {
  assert.equal(R.ROUTINES.unlockLevel, 5);
  const s = fight({ level: 4, research: 0 });
  assert.equal(R.unlocked(s), false);
  for (const c of ['program', 'program add Spike the next to attack every cycle', 'program jackout 30', 'program worm preset lowest', 'program on']) assert.equal(warning(command(s, c)), 'Routines unlock at level 5.', c);
  assert.equal(R.routineOf(s, 'ransomware').lines.length, 0);
  R.routineOf(s, 'ransomware').confirmed = true; // even a confirmed routine: nothing throws below 5
  assert.deepEqual(R.exceptionsOf(s), [], 'no exceptions');
  assert.equal(R.decide(s), null);
  command(s, 'spike pulse');
  cycle(s);
  const ev = cycle(s);
  assert.match(mine(ev)[0].message, /timer ran out/, 'the old fallback: your last hit again');
  assert.ok(!ev.some((e) => e.type === 'exception'));
  const tab = loadoutMarkup(s, null, 'program');
  assert.match(tab, /data-ltab="program"[^>]*aria-disabled="true"[^>]*title="Routines unlock at level 5\."/, 'the tab, greyed, with its tooltip');
  assert.match(programMarkup(s), /rt-locked[\s\S]*Routines unlock at level 5\./, 'a short locked state');
  assert.doesNotMatch(programMarkup(s), /pg-host|pg-head/);
  s.research['ransomware:encryptor'] = TIER.decoded;
  s.met = { ransomware: true };
  assert.doesNotMatch(codexPageMarkup(s, 'family:ransomware'), /cx-handler/, 'no + line in the Codex');
  // Level 5: it opens.
  FP.outfit(s, { cls: 'breaker', level: 5 });
  assert.equal(R.unlocked(s), true);
  assert.equal(warning(command(s, 'program add Spike the next to attack every cycle')), null);
  assert.match(codexPageMarkup(s, 'family:ransomware'), /cx-handler[^>]*data-rt-goto="program ransomware add My moves on the Encryptor when it is on the board"[^>]*>.*\+ line/, 'the Codex\'s + line opens the part\'s virus');
});

test('a routine a virus: the fight\'s virus picks it, one with none plays the rotation; each has its own RAM', () => {
  const s = fight({ level: 6 });
  for (const p of attackers(s)) p.attack.due = 999;
  const base = R.ramOf(6);
  assert.equal(R.ramFor(s, 'ransomware'), base + R.ramMastery(s, 'ransomware'), 'the class level\'s RAM, and its mastery\'s');
  assert.equal(R.ramFor(s, 'cryptominer'), base, 'every virus starts from the class level\'s RAM');
  assert.equal(warning(addH(s, 'worm', 'always', 'spike', 'soonest')), null);
  assert.equal(R.programsOf(s).focus, 'worm', 'naming a virus picks it');
  assert.equal(R.decide(s).handler, -1, 'a worm routine never plays a Ransomware fight: the rotation does');
  const full = R.ramFor(s, 'ransomware');
  for (let i = 0; i < full; i++) assert.equal(warning(addH(s, 'ransomware', 'ransomware:encryptor:present', 'spike', 'lowest')), null);
  assert.equal(R.ramUsed(s, 'ransomware'), full);
  addH(s, 'ransomware', 'ransomware:encryptor:present', 'spike', 'lowest');
  assert.match(said2(s), /Out of RAM: it never runs\.$/, 'Ransomware is full: the line goes in, and never runs');
  R.routineOf(s, 'ransomware').lines.shift();
  assert.equal(R.ramUsed(s, 'worm'), 1, 'and Worm\'s RAM is its own');
  assert.equal(warning(addH(s, 'worm', 'always', 'spike', 'lowest')), null, 'Worm still has room');
  assert.equal(R.decide(s).handler, 0, 'the Ransomware fight plays the Ransomware routine');
  assert.match(R.decide(s).text, /^spike /);
  // A stack past its RAM (an old one): the rest sit out.
  pushH(s, 'ransomware', { when: 'ransomware:encryptor:present', do: 'spike', target: 'lowest' });
  assert.equal(rows(s, 'ransomware').at(-1).state, 'ram', 'the last sits out');
  assert.equal(R.ramUsed(s, 'ransomware'), full);
});

test('WHEN chips open by research: decoded its name and health, rule its timer and tell, mastered its prediction', () => {
  const s = fight({ research: 0 });
  const ref = 'ransomware:encryptor';
  // A line's phrases open with research: one that isn't open yet goes in locked, saying what opens it, and never runs.
  const add = (when) => { command(s, 'program ransomware clear'); assert.equal(warning(addH(s, 'ransomware', `${when}`, 'crack', 'that')), null); return rows(s, 'ransomware').at(-1); };
  assert.equal(add(`${ref}:present`).lock, 'the Encryptor is decoded · research 3');
  s.research[ref] = TIER.decoded;
  assert.equal(add(`${ref}:present`).state, 'ok');
  assert.equal(add(`${ref}:low`).state, 'ok');
  assert.equal(add(`${ref}:due`).lock, 'the Encryptor\'s rule is read · research 15');
  s.research[ref] = TIER.rule;
  assert.equal(add(`${ref}:due`).state, 'ok');
  assert.equal(add(`${ref}:pretell`).lock, 'the Encryptor is mastered · research 60');
  s.research[ref] = TIER.mastered;
  assert.equal(R.whenOpen(s, `${ref}:pretell`), true);
  // A handler whose chip isn't open (written for research you no longer match) never fires.
  const t = fight({ level: 5 });
  t.research['ransomware:encryptor'] = TIER.decoded;
  pushH(t, 'ransomware', { when: 'ransomware:encryptor:due', do: 'spike', target: 'that' });
  assert.equal(rows(t, 'ransomware')[0].state, 'lock');
  part(t, 'encryptor').attack.due = t.encounter.cycle;
  assert.equal(R.decide(t).handler, -1, 'the rotation plays instead');
  // The page shows the locked line's lock in its gutter and what opens it beside it.
  command(t, 'program ransomware');
  const html = page(t);
  assert.match(html, /pg-l cur lock" data-n="1"><span class="pg-g"[^>]*><span class="pg-n">1<\/span><span class="pg-mk lock">/);
  assert.match(html, /locked: the Encryptor(&#39;|')s rule is read · research 15/);
  // Suggestions offer only this virus's parts you've decoded.
  t.research['worm:replicator'] = TIER.decoded;
  const items = L.complete(t, 'ransomware', 'Spike ', 6, new Set(['ransomware:encryptor', 'worm:replicator'])).items.map((x) => x.label);
  assert.ok(items.includes('the Encryptor') && !items.some((x) => /Replicator/.test(x)), items.join(', '));
});

test('a handler fires on what the board shows: the first that fits, top to bottom, at its target; a veiled timer never counts', () => {
  const s = fight();
  const pulse = part(s, 'pulse');
  for (const p of attackers(s)) p.attack.due = 999;
  command(s, 'program ransomware armor off'); // the handlers as written (Break ◆ first has its own tests)
  addH(s, 'ransomware', 'ransomware:pulse:due', 'overload', 'that');
  addH(s, 'ransomware', 'ransomware:encryptor:present', 'crack', 'that');
  assert.deepEqual(R.decide(s), { text: 'crack encryptor', handler: 1, line: 2 }, 'the first line waits, the second fits');
  pulse.attack.due = s.encounter.cycle;
  assert.deepEqual(R.decide(s), { text: 'overload pulse', handler: 0, line: 1 }, 'its attack lands now: the first fits');
  pulse.veiled = true; pulse.armor = Math.max(1, pulse.armor);
  assert.equal(R.decide(s).handler, 1, 'a hidden timer is not on the board');
  pulse.veiled = false;
  const r = mine(cycle(s))[0];
  assert.equal(r.ability, 'overload'); assert.equal(r.target, 'pulse');
  assert.match(r.message, /^⟳ /, 'its move carries ⟳ in the log');
  assert.equal(r.auto, 'program');
  assert.match(logMarkup(s), /⟳ Overload pulse|⟳ overload pulse/i);
});

test('the program never takes the Sync Window: its move fires when the timer runs out, unsynced', () => {
  const s = fight();
  s.encounter.sync = { at: 0, width: 1 };
  const n = s.serial;
  advance(s, cycleLength(s));
  const ev = since(s, n);
  assert.ok(mine(ev).length, 'it moved');
  assert.ok(!ev.some((e) => e.type === 'sync' || /SYNC/.test(e.message)), 'no sync bonus');
});

test('the rotation fires a long cooldown when it\'s ready, never SIGINT or a once-a-fight skill; a handler that names one does', () => {
  const used = new Set();
  for (let seed = 1; seed <= 9; seed++) {
    const s = fight({ seed, family: FAMS[seed % 3], opts: { classic: false } });
    for (let i = 0; i < 40 && active(s); i++) for (const e of mine(cycle(s))) used.add(e.ability);
  }
  assert.ok([...used].some((id) => R.isLong(fight(), id)), `a long cooldown fired (${[...used].join(', ')})`);
  assert.ok(!used.has('sigint'), 'never SIGINT');
  assert.ok(R.unrotated('sigint'));
  const s = fight();
  command(s, 'program ransomware armor off'); // Flood itself, not a Crack first (Break ◆ first)
  addH(s, 'ransomware', 'always', 'flood', 'soonest');
  assert.equal(mine(cycle(s))[0].ability, 'flood');
});

test('a virus whose routine you never made or confirmed never throws, even with parts you haven\'t researched', () => {
  const s = fight({ level: 6, research: 0 });
  assert.equal(R.confirmed(s, 'ransomware'), false);
  assert.deepEqual(R.exceptionsOf(s), []);
  const ev = cycle(s);
  assert.ok(!ev.some((e) => e.type === 'exception'));
  assert.match(mine(ev)[0].message, /^⟳ /, 'the rotation plays it all');
  assert.doesNotMatch(boardMarkup(s), /m-exc|EXCEPTION/);
  // Confirmed (as it stands: no handlers), it throws.
  command(s, 'program ransomware confirm');
  assert.equal(R.confirmed(s, 'ransomware'), true);
  assert.ok(R.exceptionsOf(s).length, 'now its unresearched parts are yours');
  // Each way of making a routine yours confirms it: a preset, an added, an edited, a removed handler.
  for (const c of ['preset lowest', 'add Spike the next to attack every cycle']) {
    const t = fight({ level: 6, research: 0 });
    command(t, `program ransomware ${c}`);
    assert.equal(R.confirmed(t, 'ransomware'), true, c);
  }
  const u = fight({ level: 6 });
  pushH(u, 'ransomware', { when: 'always', do: 'spike', target: 'soonest' });
  assert.equal(R.confirmed(u, 'ransomware'), false);
  command(u, 'program ransomware set 1 Spike the weakest part every cycle');
  assert.equal(R.confirmed(u, 'ransomware'), true, 'an edit');
});

test('an exception hands over only its part: the program plays the rest and never targets it; once you act on it, the program takes it too', () => {
  const s = fight({ level: 6 });
  s.research['ransomware:encryptor'] = 0; // the Encryptor: never researched, the rest mastered
  command(s, 'program ransomware confirm');
  // A lever (the Lockbox, to break first) needs a handler that names it, mastered or not: the routine names it.
  for (const p of livingParts(s).filter(R.leverOf)) addH(s, 'ransomware', `${codexKey(s.encounter.virus, p)}:present`, 'spike', 'that');
  assert.deepEqual(R.exceptionsOf(s).map((x) => x.part), ['encryptor']);
  const html = boardMarkup(s);
  assert.match(html, /m-exc[^>]*data-target="encryptor"/, 'its row is marked');
  // Hand back (r13-fight-yours B): YOURS │ 1 hit ⟳ on its tag line, its tooltip in WoW's grammar with the lapse.
  assert.match(html, /rt-exc-tag pg-yours" title="Yours: Your program has no line for the Encryptor, so it leaves it to you\. Left for 2 cycles, my moves play it\.\n▸ Hit it once and your program takes it back\."[^>]*>◆<strong>Yours<\/strong><i class="pg-ret"><span class="pg-1h">1 hit<\/span><b>⟳<\/b><\/i>/, 'YOURS │ 1 hit ⟳ on its tag line, with the tooltip');
  assert.match(html, /intent prog exc-mark" title="Yours: [^"]*"><strong>Yours<\/strong><\/div>/, 'only the word in its Now cell');
  assert.doesNotMatch(html, /program resume|rt-back/, 'no hand-back button');
  assert.match(html, /intent mine prog ghost[^>]*data-at="(?!encryptor)[a-z]+"/, 'the Now cell: its move on another part');
  const ev = cycle(s);
  const x = ev.filter((e) => e.type === 'exception');
  assert.equal(x.length, 1);
  assert.match(x[0].message, /^EXCEPTION · no available handler: the Encryptor\.$/);
  assert.equal(x[0].cue, true, 'the cue');
  assert.match(logMarkup(s), /class="exc">EXCEPTION · no available handler/, 'its log line in the exception colour');
  assert.notEqual(mine(ev)[0].target, 'encryptor', 'the program plays the others');
  // Nobody answers it for ROUTINES.lapse cycles: still marked, but the rotation plays it now (looking away is never fatal).
  for (let i = 1; i < R.ROUTINES.lapse && active(s); i++) for (const m of mine(cycle(s))) assert.notEqual(m.target, 'encryptor', 'never at the Encryptor while it waits');
  const x0 = R.exceptionsOf(s).find((y) => y.part === 'encryptor');
  assert.ok(x0 && R.lapsed(s, x0), 'lapsed, still an exception');
  assert.match(boardMarkup(s), /exc-mark" title="[^"]*the rotation plays it now/, 'its mark says so');
  assert.equal(R.decide(s).hold, undefined, 'the program no longer holds for it');
  // Only a fresh exception left: the program holds, the Now cell says it's yours, and the cue comes again every few holds.
  const u = fight({ level: 6 });
  u.research['ransomware:encryptor'] = 0;
  command(u, 'program ransomware confirm');
  for (const p of livingParts(u).filter((p) => p.id !== 'encryptor')) p.integrity = 0;
  assert.equal(R.decide(u).hold, true);
  assert.match(boardMarkup(u), /intent prog mine exc"[^>]*title="Yours: [^"]*nothing fires[^"]*"><strong>Yours<\/strong>/);
  const held = cycle(u);
  assert.equal(mine(held).length, 0, 'nothing fires');
  assert.ok(held.some((e) => e.type === 'hold' && e.auto === 'program'));
  // You act on it: it's no longer yours alone, the program takes it from here. No key needed.
  command(s, 'spike encryptor');
  assert.doesNotMatch(mine(cycle(s))[0].message, /⟳/);
  assert.deepEqual(R.exceptionsOf(s), []);
  assert.match(mine(cycle(s))[0]?.message || '⟳', /^⟳ /);
  assert.match(warning(command(s, 'program resume')), /^program \[virus\]/, 'program resume is gone');
  // The cue is once a fight: a second part left to you later says so without it.
  const t = fight({ level: 6, research: 0, opts: { genes: ['ward'] } });
  for (const p of FAMILIES.ransomware.parts) t.research[`ransomware:${p.id}`] = TIER.mastered;
  const box = livingParts(t).find((p) => p.ward), ref = codexKey(t.encounter.virus, box);
  t.research[ref] = 0;
  t.research['ransomware:encryptor'] = 0;
  command(t, 'program ransomware confirm');
  R.noteExceptions(t);
  t.research['ransomware:encryptor'] = TIER.mastered;
  const later = t.logs.filter((e) => e.type === 'exception');
  assert.equal(later.length, 1, 'one line for both at once');
  assert.equal(later[0].cue, true);
  // A rule part decoded but not at its rule is yours; a handler that names it covers it.
  t.research[ref] = TIER.decoded;
  assert.deepEqual(R.exceptionsOf(t).map((x) => x.part), [box.id]);
  addH(t, 'ransomware', `${ref}:present`, 'spike', 'that');
  assert.equal(R.exceptionsOf(t).length, 0, 'named by a handler: covered');
});

test('a broad TARGET does what it says; a lever\'s preset leaves a Hotspot for last: your rotation on the other parts', () => {
  const s = fight({ level: 14, opts: { genes: ['hotspot'] } });
  const hot = livingParts(s).find((p) => p.hotspot);
  assert.ok(hot, 'a Hotspot in the fight');
  assert.equal(R.leverOf(hot), 'last');
  for (const p of livingParts(s)) if (p !== hot) p.integrity = Math.max(hot.integrity + 1, p.integrity);
  command(s, 'program ransomware armor off'); // the TARGET alone (Break ◆ first would crack it)
  addH(s, 'ransomware', 'always', 'spike', 'lowest');
  assert.deepEqual(R.exceptionsOf(s).map((x) => [x.part, x.kind]), [[hot.id, 'lever']], 'a lever no handler names is yours');
  R.routineOf(s, 'ransomware').lines.unshift(said(`ransomware:${hot.id}:low`, 'spike', 'that')); // a line that names it, above the one that always plays
  assert.equal(R.decide(s).text, `spike ${hot.id}`, 'named, the lowest is the lowest: the chip knows your kit, not the virus');
  R.routineOf(s, 'ransomware').lines.shift();
  const pre = R.presetsFor(s, 'ransomware').find((p) => p.id === `last:${hot.id}`);
  assert.ok(pre, 'its preset, once its rule is researched');
  assert.equal(pre.name, 'Hotspot last');
  assert.deepEqual(pre.handlers, [{ when: `ransomware:${hot.id}:present`, do: 'rotation', target: 'others' }], 'while it stands, your rotation on the other parts');
  command(s, `program ransomware preset last:${hot.id}`);
  assert.notEqual(R.decide(s).target, hot.id);
  assert.notEqual(R.decide(s).text.split(' ')[1], hot.id, 'the others first');
  assert.ok(!R.exceptionsOf(s).length, 'named: covered');
  for (const p of livingParts(s)) if (p !== hot) p.integrity = 0;
  assert.equal(R.decide(s).text.split(' ')[1], hot.id, 'alone, it is next');
});

test('a mutation is the program\'s; a rule part needs its rule; a lever needs a handler; a charge needs mastery; a boss is wholly yours', () => {
  const s = fight({ level: 14, opts: { mutation: 'hasty' } });
  command(s, 'program ransomware confirm');
  for (const p of livingParts(s).filter(R.leverOf)) addH(s, 'ransomware', `${codexKey(s.encounter.virus, p)}:present`, 'spike', 'that');
  assert.ok(!R.exceptionsOf(s).length, 'an undecoded mutation hands nothing over');
  const t = fight({ research: TIER.decoded, opts: { genes: ['mutexlock'] } });
  command(t, 'program ransomware confirm');
  const mutex = livingParts(t).find((p) => p.lock), ref = codexKey(t.encounter.virus, mutex);
  assert.ok(R.exceptionsOf(t).some((x) => x.part === mutex.id), 'its rule is not researched');
  t.research[ref] = TIER.mastered;
  assert.deepEqual(R.exceptionsOf(t).filter((x) => x.part === mutex.id).map((x) => x.kind), ['lever'], 'a lever: research alone never covers it');
  addH(t, 'ransomware', `${ref}:present`, 'spike', 'that');
  assert.ok(!R.exceptionsOf(t).some((x) => x.part === mutex.id), 'a handler that names it does');
  // A boss: the whole fight is yours, one mark on its header; nothing fires.
  const b = fresh();
  FP.outfit(b, { cls: 'breaker', level: 14 });
  study(b);
  selectEncounter(b, 'random', 3, { level: 14, family: 'ransomware', boss: 'resident', mutation: null });
  command(b, 'engage');
  assert.deepEqual(R.exceptionsOf(b).map((x) => x.kind), ['fight'], 'the Resident: the whole fight');
  assert.equal(R.decide(b).whole, true);
  assert.match(hudMarkup(b), /rt-exc-tag pg-yours[^>]*><strong>Yours<\/strong><\/span>/, 'the header mark');
  assert.doesNotMatch(boardMarkup(b), /exc-mark/, 'no mark on its parts');
  const ev = cycle(b);
  assert.equal(mine(ev).length, 0, 'nothing fires');
  assert.equal(ev.filter((e) => e.type === 'exception').length, 1);
});

test('presets: ready-made routines from the virus\'s parts, each fitting its RAM with only chips you\'ve opened and skills on your bar', () => {
  for (const [level, research] of [[5, TIER.decoded], [14, TIER.rule], [30, TIER.mastered], [6, 0]]) for (const body of FAMS) {
    const s = fight({ level, research, family: body });
    const ps = R.presetsFor(s, body), bar = new Set(R.doSkills(s).map((x) => x.id)), plain = ps.filter((p) => !p.part);
    assert.ok(plain.length >= 2 && plain.length <= R.ROUTINES.presets, `${body} at ${level}: ${plain.length} presets`);
    for (const p of ps.filter((x) => x.part)) assert.ok(p.handlers.some((h) => h.when.startsWith(`${body}:${p.part}:`) || h.when.startsWith('beat') || ['dearcopy', 'bent'].includes(h.when)), `${p.name} names its part, or its beat`);
    for (const p of ps) {
      assert.ok(p.handlers.reduce((n, h) => n + R.handlerRam(s, h), 0) <= R.ramFor(s, body), `${p.name} fits`);
      for (const h of p.handlers) {
        assert.ok(R.whenOpen(s, h.when), `${p.name}: ${h.when} is open`);
        assert.ok(bar.has(h.do), `${p.name}: ${h.do} is on the bar`);
        assert.ok(R.TARGETS[h.target]);
        const w = R.parseWhen(h.when);
        if (w.kind === 'part') assert.equal(R.refBody(w.ref), body, 'its own parts');
      }
      assert.ok(R.scriptOf(s, body, p.lines).lines.every((x) => x.state === 'ok'), `${p.name}: its lines all run (${p.lines.join(' / ')})`);
      assert.match(p.name.replace(/^SIGINT\b/, 'Sigint'), /^[A-Z][^A-Z]*( [A-Z][a-z]+)?[^A-Z]*$/, `sentence case: ${p.name}`);
    }
    if (research >= TIER.decoded) assert.ok(ps.some((p) => p.id === 'signature'), `${body}: its signature part first`);
  }
  // Picking one replaces the stack and is marked; an edited stack comes back with undo.
  const s = fight({ level: 14 });
  addH(s, 'ransomware', 'always', 'spike', 'soonest');
  command(s, 'program ransomware preset signature');
  assert.equal(R.presetNow(s, 'ransomware'), 'signature');
  assert.match(page(s, 'ransomware', { presets: true }), /pg-card on"[^>]*preset signature/, 'the current one marked');
  assert.match(page(s, 'ransomware', { presets: true }), /program ransomware undo/, 'Undo, for the lines it replaced');
  command(s, 'program ransomware undo');
  assert.deepEqual(R.routineOf(s, 'ransomware').lines, ['Spike the next to attack every cycle']);
  command(s, 'program ransomware preset lowest');
  command(s, 'program ransomware preset signature');
  assert.deepEqual(R.routineOf(s, 'ransomware').undo, ['Spike the next to attack every cycle'], 'a preset over a preset keeps your own lines one undo away');
});

test('in a fight: ⟳ Program while it plays, the pips with each line\'s reason, YOURS │ 1 hit ⟳ then ⟳ Back (round 13)', () => {
  const s = fight();
  for (const p of attackers(s)) p.attack.due = 999;
  command(s, 'program ransomware add Overload the Encryptor when it is on the board');
  command(s, 'program ransomware add Crack the Encryptor when it is under half');
  command(s, 'program ransomware armor off'); // Overload as written, not Break ◆ first's Crack
  assert.match(boardMarkup(s), /<span class="ps-you">[^<]*<\/span>[^]*<span class="you-top"><b>You<\/b>/, 'You before it has played');
  R.cuesOf(s, cycle(s)); // it plays a cycle: who played the last one flips the mark
  assert.equal(R.programsOf(s).away, true);
  const html = boardMarkup(s), st = R.stackNow(s);
  assert.match(html, /ps-you pg-auto"[^>]*>⟳ Program<\/span>/, 'the strip');
  assert.match(html, /you-top pg-who" title="Autoplay: It plays each cycle you leave the timer to run out\.\n▸ Type an order to take over\. Leave the timer and it plays again\." data-tt-kind="Your program"><b>⟳ Program<\/b>/, 'the You row');
  assert.deepEqual(st.rows.map((r) => r.why), ['cooling', 'when'], 'Overload cooling, the Encryptor not under half');
  assert.equal(st.line, 0, 'my moves play it');
  assert.match(html, new RegExp(`pg-pip w-cooling" title="Line 1: “Overload the Encryptor when it is on the board” Cooling: ready in ${st.rows[0].left} cycles?\\."[^>]*><b>1</b><u><svg[^]*?</svg>${st.rows[0].left}</u>`), 'a clock and the cycles left');
  assert.match(html, /pg-pip w-when"[^>]*><b>2<\/b><u>◌<\/u><\/i><i class="pg-pip rot w-fired"/, 'not now; my moves lit');
  assert.match(html, /prog ghost[^>]*title="[^"]*No line fits: my moves play it\. Skipped: 1 ready in \d, 2 not now\.[^"]*"[^]*?<small class="pg-hn rot">⟳<\/small>/, 'the ghost: why the lines sat out, ⟳ on its corner');
  assert.match(hudMarkup(s), /<\/strong><i class="pg-hud"[^>]*>⟳<svg[^]*?<small class="pg-hn rot">⟳<\/small><\/i><span>/, 'the phone\'s HUD line: an <i> before the number\'s span');
  command(s, 'spike pulse');
  assert.doesNotMatch(boardMarkup(s), /pg-auto|pg-who|pg-pips/, 'you typed: You, no pips');
  // A part that's yours: YOURS │ 1 hit ⟳; your hit hands it back, ⟳ Back for the cycle after.
  const u = fight({ level: 6 });
  u.research['ransomware:encryptor'] = 0;
  command(u, 'program ransomware confirm');
  for (const p of livingParts(u).filter(R.leverOf)) addH(u, 'ransomware', `${codexKey(u.encounter.virus, p)}:present`, 'spike', 'that');
  assert.match(boardMarkup(u), /pg-yours"[^>]*>◆<strong>Yours<\/strong><i class="pg-ret">/);
  command(u, 'spike encryptor');
  cycle(u);
  assert.match(boardMarkup(u), /<span class="tag pg-back" title="Back: You hit it: your program plays it from here\."[^>]*>⟳ Back<\/span>/, '⟳ Back');
  cycle(u);
  assert.doesNotMatch(boardMarkup(u), /pg-back|pg-yours/, 'for that cycle');
});

test('anything you type overrides the program for that cycle; the board shows its next move ghosted on its target', () => {
  const s = fight();
  for (const p of attackers(s)) p.attack.due = 999;
  addH(s, 'ransomware', 'ransomware:encryptor:present', 'crack', 'that');
  const html = boardMarkup(s);
  // The ghost (r13-fight-move B): the key's icon and the skill on one chip, its line a corner tag; the pips under You.
  assert.match(html, /intent mine prog ghost[^>]*data-at="encryptor"[^>]*title="Crack → Encryptor: Line 1 fires: “Crack the Encryptor when it is on the board”\.[^"]*"[^>]*><span class="pg-gi"><svg[^]*?<\/span><b>Crack<\/b><small class="pg-hn">1<\/small>/, 'your row: the ghost');
  assert.match(html, /<span class="pg-pips"><i class="pg-pip w-fired"[^>]*><b>1<\/b><\/i><i class="pg-pip rot w-below"/, 'the pips: line 1 lit, my moves not reached');
  assert.match(html, /ghost-on[^>]*>⟳ Crack/, 'the part it will hit');
  command(s, 'spike pulse');
  assert.doesNotMatch(boardMarkup(s), /prog ghost/, 'a typed command replaces the ghost');
  const r = mine(cycle(s))[0];
  assert.doesNotMatch(r.message, /⟳|timer ran out/, 'your command');
  assert.equal(r.target, 'pulse');
  assert.equal(mine(cycle(s))[0].ability, 'crack', 'the next cycle is the program\'s again');
  command(s, 'program off');
  assert.match(mine(cycle(s))[0].message, /timer ran out/);
});

test('a program\'s fight pays what the same fight pays you: the same moves typed bring the same XP, loot and credits', () => {
  const run = (prog, moves = null) => {
    const s = fight({ level: 5, seed: 11, opts: { classic: false } });
    s.rng = 12345;
    R.programsOf(s).on = prog;
    const out = [];
    for (let i = 0; i < 60 && active(s); i++) {
      if (moves) command(s, moves[i] || 'spike ' + livingParts(s)[0].id);
      const m = mine(cycle(s))[0];
      if (m) out.push(`${m.ability} ${m.target}`);
    }
    const xp = s.logs.filter((e) => e.type === 'xp').reduce((n, e) => n + e.amount, 0);
    const loot = s.logs.filter((e) => e.type === 'loot').map((e) => e.message.replace(/^⟳ /, ''));
    return { s, out, xp, loot, credits: s.server.credits, won: s.logs.some((e) => e.type === 'victory') };
  };
  const a = run(true);
  assert.ok(a.won, 'the program wins it');
  const b = run(false, a.out);
  assert.ok(b.won);
  assert.deepEqual(b.out, a.out, 'the same moves');
  assert.equal(a.xp, b.xp, 'the same XP');
  assert.deepEqual(a.loot, b.loot, 'the same loot');
  assert.equal(a.credits, b.credits, 'the same credits');
});

test('the rails: auto jack-out at your line, with your pack, in a fight or out of one; a walk stops before an elite', () => {
  const s = fresh();
  FP.outfit(s, { cls: 'breaker', level: 5 });
  play(s, 'connect sprawl');
  assert.ok(s.run?.rooms);
  command(s, 'program jackout 30');
  assert.equal(R.rails(s).jackOut, 30);
  R.railCheck(s);
  s.run.pack.push({ kind: 'credits', amount: 40, path: '/tmp/x', name: 'x.dat' });
  const credits = s.server.credits;
  play(s, 'cd /'); play(s, 'cd tmp'); play(s, 'attack');
  assert.ok(active(s));
  s.run.integrity = Math.floor((s.run.max || 100) * 0.25);
  const n = s.serial;
  for (const p of attackers(s)) p.attack.due = 999;
  for (let i = 0; i < 4 && s.run; i++) resolveCycle(s); // it starts the 2-cycle jack out
  const ev = since(s, n);
  assert.ok(ev.some((e) => /AUTO JACK OUT/.test(e.message)), 'it jacks you out');
  assert.equal(s.run, null, 'home');
  assert.ok(s.server.credits >= credits + 40, 'with your pack');
  const t = fresh();
  FP.outfit(t, { cls: 'breaker', level: 5 });
  play(t, 'connect sprawl');
  R.railCheck(t);
  t.run.integrity = 1;
  assert.equal(R.rails(t).jackOut, 30, 'on at 30% by default');
  assert.equal(R.railCheck(t), true, 'so a crossing jacks you out');
  // Stop before danger: a walk of more than one room waits before an elite.
  const u = fresh();
  u.rng = 7 * 7777;
  FP.outfit(u, { cls: 'breaker', level: 10 });
  FP.startRooms(u, { seed: 7, size: 'large', level: 10 });
  FP.connect(u);
  const g = u.rooms.graph, d = FP.distances(g, g.entry);
  const elite = FP.roomList(u).filter((r) => r.kind === 'elite').sort((a, b) => d[b.id] - d[a.id])[0];
  assert.ok(elite && d[elite.id] >= 2, 'an elite two rooms off');
  for (const r of FP.roomList(u)) { u.rooms.seen[r.id] = 'kind'; if (r.id !== elite.id && FP.FIGHTS.includes(r.kind)) u.rooms.down[r.id] = clock; }
  assert.equal(R.rails(u).danger, true, 'on by default');
  const m = u.serial;
  FP.walkToRoom(u, elite.path);
  assert.notEqual(u.rooms.at, elite.id, 'it never walks in');
  assert.ok(FP.neighbours(g, u.rooms.at).includes(elite.id), 'it waits next door');
  assert.ok(since(u, m).some((e) => e.type === 'rail' && /Stopped before/.test(e.message)), 'with a cue');
  assert.ok(!active(u));
  FP.go(u, elite.id);
  assert.equal(u.rooms.at, elite.id, 'one step of your own goes in');
  void finish;
});

test('programs are per class and per subclass on the save; an old save loads with the defaults', () => {
  const s = fight({ level: 5 });
  addH(s, 'ransomware', 'always', 'spike', 'soonest');
  assert.equal(R.programKey(s), 'breaker');
  FP.outfit(s, { cls: 'breaker', level: 14 });
  assert.equal(R.programKey(s), 'demolitionist');
  assert.equal(R.routineOf(s, 'ransomware').lines.length, 1, 'a subclass starts from its class\'s program');
  addH(s, 'ransomware', 'always', 'crack', 'soonest');
  assert.equal(R.routineOf(s, 'ransomware', 'breaker').lines.length, 1, 'each keeps its own');
  const back = restore(JSON.parse(JSON.stringify(s)));
  assert.equal(R.routineOf(back, 'ransomware', 'demolitionist').lines.length, 2, 'saved');
  assert.equal(R.confirmed(back, 'ransomware'), true);
  const old = JSON.parse(JSON.stringify(fresh()));
  delete old.programs;
  const o = restore(old);
  assert.deepEqual(R.programsOf(o).rails, { jackOut: 30, defaults: 2, danger: true, cues: true }, 'auto jack-out at 30% by default');
  const off = JSON.parse(JSON.stringify(fresh()));
  off.programs = { on: true, rails: { jackOut: 0, danger: true, cues: true }, by: {} };
  assert.equal(R.programsOf(restore(off)).rails.jackOut, 30, 'a save from before (off, the old default) gets it on');
  const chose = restore(JSON.parse(JSON.stringify(o)));
  R.programsOf(chose).rails.jackOut = 0; // program jackout off
  assert.equal(R.programsOf(restore(JSON.parse(JSON.stringify(chose)))).rails.jackOut, 0, 'turned off stays off');
  assert.equal(R.programsOf(o).on, true);
  assert.deepEqual(R.routineOf(o, 'ransomware').lines, []);
});

test('an R1 save\'s single stack moves into its viruses\' routines, which count as yours', () => {
  const s = fight({ level: 5 });
  s.met = { ransomware: true, worm: true };
  const save = JSON.parse(JSON.stringify(s));
  save.programs = { on: true, rails: { jackOut: 20, danger: true }, by: { breaker: { handlers: [
    { when: 'ransomware:encryptor:present', do: 'crack', target: 'that' },
    { when: 'always', do: 'spike', target: 'lowest' },
    { when: 'worm:replicator:low', do: 'spike', target: 'that' },
    { when: 'hurt', do: 'spike', target: 'soonest' },
    { when: 'nonsense', do: 'spike', target: 'soonest' },
  ] } } };
  const o = restore(save);
  assert.equal(R.programsOf(o).rails.jackOut, 20, 'the rails as they were');
  assert.equal(R.programOf(o, 'breaker').handlers, undefined, 'the old stack is gone');
  const old = save.programs.by.breaker.handlers, H = (...k) => fromHandlers(k.map((i) => old[i]));
  assert.deepEqual(R.routineOf(o, 'ransomware', 'breaker').lines, H(0, 1, 3), 'each said as a line');
  assert.deepEqual(R.routineOf(o, 'worm', 'breaker').lines, H(1, 2, 3), 'a handler naming no part: every met virus with room');
  assert.deepEqual(R.routineOf(o, 'ransomware', 'breaker').lines, ['Crack the Encryptor when it is on the board', 'Spike the weakest part every cycle', "Spike the next to attack when I'm under half"]);
  assert.equal(R.routineOf(o, 'ghostroot', 'breaker').lines.length, 0, 'not met: nothing');
  assert.equal(R.confirmed(o, 'ransomware'), true);
  assert.equal(R.confirmed(o, 'worm'), true);
  assert.equal(R.confirmed(o, 'ghostroot'), false);
  // No room: a handler naming no part is dropped, without an error.
  const t = fight({ level: 1, research: 0 });
  t.met = { ransomware: true };
  const save2 = JSON.parse(JSON.stringify(t));
  save2.programs = { by: { breaker: { handlers: [1, 2, 3, 4, 5].map(() => ({ when: 'always', do: 'spike', target: 'soonest' })) } } };
  const o2 = restore(save2);
  assert.equal(R.routineOf(o2, 'ransomware', 'breaker').lines.length, R.ramFor(o2, 'ransomware'), 'what fits');
});

test('the Program page: a host on the Loadout, the routine\'s file as an editor under its head; the menu, the drawer, the console', () => {
  const s = fight({ level: 14 });
  s.met = { ransomware: true, worm: true, ghostroot: true };
  for (const p of FAMILIES.ghostroot.parts) s.research[`ghostroot:${p.id}`] = 0;
  addH(s, 'ransomware', 'ransomware:encryptor:due', 'crack', 'that');
  assert.match(loadoutMarkup(s, null, 'program'), /<div class="pg-host" data-pg-host="ransomware"><\/div>/, 'the page lives in a host the redraws leave alone');
  assert.match(loadoutMarkup(s, null, 'program'), /data-ltab="program"/);
  const html = page(s, 'ransomware', { menu: true, drawer: true });
  for (const k of ['PROGRAM', 'pg-on on', 'data-command="program off"', '<b>Ransomware</b><span aria-hidden="true">▾</span>', 'pg-ram', 'data-pg-seed="2"', 'data-pg-test', 'data-pg-drawer', 'program jackout 30', 'program danger off', 'program ransomware armor off', 'program ransomware confirm off', 'class="pg-ta"', 'pg-status', 'data-pg-find', 'pg-ghost', 'program ransomware bench']) assert.ok(html.includes(k), k);
  assert.match(html, /data-pg-file="ransomware" aria-current="true">[\s\S]*?Ransomware<i class="pg-excm"[\s\S]*?1 line<\/small>/, 'the menu: each virus met, its lines, its exceptions mark');
  assert.match(html, /data-pg-file="ghostroot" aria-current="false">[\s\S]*?0 lines/);
  assert.doesNotMatch(html, /data-pg-file="trojan"/, 'not met: not listed');
  assert.match(html, /data-pg-presets/, 'presets from the menu\'s foot');
  assert.match(html, /<span class="k-skill">Crack<\/span> <span class="k-part">the Encryptor<\/span> <span class="k-kw">when<\/span> <span class="k-me">it<\/span> attacks this cycle/, 'the words coloured by kind');
  assert.match(html, /title="RAM: 2 of \d+ in use[^"]*\nLevel 14 · \d+[^"]*\nMastered \d+\/\d+ · \d+[^"]*\nGear · up to 3 · 0"/, 'RAM cells, their ledger in the tooltip');
  // The sample fight: what each line did, and the log.
  const tr = R.sampleFight(s, 'ransomware', 0);
  const run = page(s, 'ransomware', { tr });
  assert.match(run, /pg-res"><b class="won">won in \d+<\/b>|pg-res"><b class="lost">lost/, 'the build\'s result in the head');
  assert.doesNotMatch(run, /pg-con|pg-log/, 'no log under the editor: the room goes to the lines');
  command(s, 'program worm');
  assert.equal(R.focusBody(s), 'worm', 'picking a virus opens its routine');
  const tip = TIPS.find((t) => t.id === 'program-editor');
  assert.ok(tip && tip.text.length <= 200 && tip.at === '.pg-ed' && tip.joins.length === 5, 'wick walks the page through once');
  void barKeys;
});

// ---------- Break ◆ first ----------
// A fight whose lowest part wears ◆ (the others well above it), nothing attacking: the handler's hit would be absorbed.
function armored({ level = 14, seed = 7, family = 'ransomware' } = {}) {
  const s = fight({ level, seed, family });
  for (const p of attackers(s)) p.attack.due = 999;
  const parts = livingParts(s), p = parts.find((x) => x.armor > 0);
  for (const x of parts) if (x !== p) x.integrity = x.max = 500;
  p.armor = 3;
  return { s, p };
}
const absorbedHits = (ev) => ev.filter((e) => e.type === 'armor' && e.absorbed);

test('Break ◆ first, on by default: a big hit a ◆ would take becomes Crack when it\'s ready, then the hit lands', () => {
  const { s, p } = armored();
  assert.equal(R.armorFirst(s, 'ransomware'), true, 'on for a new routine');
  addH(s, 'ransomware', 'always', 'overload', 'lowest');
  assert.ok(armorTakesHit(s, 'overload', p) > 0, 'Overload would be absorbed');
  assert.deepEqual(R.decide(s), { text: `crack ${p.id}`, handler: 0, line: 1, armor: 'break' });
  assert.match(boardMarkup(s), /prog ghost[^>]*title="Crack → [^"]*Line 1 fires[^"]*It breaks ◆ first\./, 'the ghost says so in its tooltip');
  const ev = cycle(s);
  assert.equal(mine(ev)[0].ability, 'crack');
  assert.equal(mine(ev)[0].target, p.id);
  assert.equal(absorbedHits(ev).length, 0, 'nothing absorbed');
  assert.equal(p.armor, 0);
  const next = mine(cycle(s))[0];
  assert.equal(next.ability, 'overload', 'the hit itself, now that it lands');
  assert.equal(next.target, p.id);
  // The breaker is the best one ready, from the ability data: the most of its ◆, then the shortest cooldown.
  const { s: t, p: q } = armored();
  q.armor = 5;
  assert.equal(R.breakerFor(t, q), `shaped-charge ${q.id}`, '5 ◆: Shaped Charge breaks them all');
  q.armor = 2;
  assert.equal(R.breakerFor(t, q), `crack ${q.id}`, '2 ◆: Crack, the shorter cooldown');
  t.encounter.readyAt.crack = t.encounter.cycle + 2;
  assert.equal(R.breakerFor(t, q), 'fork-bomb', 'Crack cooling: Fork Bomb (cooldown 4) before Shaped Charge (5); it takes no target');
  for (const [id, a] of Object.entries(ABILITIES)) {
    const want = a.pierce ? 0 : Math.max(a.strip || 0, a.chits > 1 ? a.chits : 0);
    assert.equal(R.breaks(id), want, id);
  }
  assert.ok(R.breaks('crack') && R.breaks('fork-bomb') && R.breaks('chain-reaction') && R.breaks('rate-limit'));
  assert.ok(!R.breaks('overload') && !R.breaks('spike') && !R.breaks('backdoor') && !R.breaks('shatter'));
});

test('Break ◆ first on a sleeping Spare: its 3 ◆ would take the hit, so the program breaks them first', () => {
  const s = fight({ family: 'worm', opts: { genes: ['spare'] } });
  for (const p of attackers(s)) p.attack.due = 999;
  const sp = part(s, 'spare');
  for (const x of livingParts(s)) if (x !== sp) x.integrity = x.max = 500;
  assert.equal(sp.armor, 3);
  addH(s, 'worm', 'always', 'overload', 'lowest');
  assert.ok(armorTakesHit(s, 'overload', sp) > 0, 'Overload would be absorbed');
  assert.equal(R.decide(s).armor, 'break');
  assert.match(R.decide(s).text, new RegExp(`^(crack|shaped-charge) ${sp.id}$|^fork-bomb$`));
});
test('Break ◆ first off: the old behaviour, the hit goes into the ◆', () => {
  const { s, p } = armored();
  addH(s, 'ransomware', 'always', 'overload', 'lowest');
  command(s, 'program ransomware armor off');
  assert.deepEqual(R.decide(s), { text: `overload ${p.id}`, handler: 0, line: 1 });
  const ev = cycle(s);
  assert.equal(mine(ev)[0].ability, 'overload');
  assert.equal(absorbedHits(ev).length, 1, 'absorbed');
  assert.equal(p.armor, 1, 'a heavy hit breaks 2');
});

test('Break ◆ first with no breaker ready: soonest and lowest go at a part with no ◆, that part fires anyway', () => {
  const { s, p } = armored();
  const e = s.encounter;
  for (const { id } of R.barSkills(s)) if (R.breaks(id)) e.readyAt[id] = e.cycle + 3;
  const bare = livingParts(s).find((x) => x !== p);
  bare.armor = 0;
  addH(s, 'ransomware', 'always', 'overload', 'lowest');
  assert.equal(R.breakerFor(s, p), null, 'nothing ready');
  assert.deepEqual(R.decide(s), { text: `overload ${bare.id}`, handler: 0, line: 1, armor: 'retarget' }, 'lowest: the lowest with no ◆');
  setH(s, 'ransomware', [{ when: 'always', do: 'overload', target: 'soonest' }]);
  assert.equal(R.decide(s).text, `overload ${bare.id}`, 'soonest: the same');
  // That part names the part: the hit goes in anyway.
  setH(s, 'ransomware', [{ when: `${codexKey(e.virus, p)}:present`, do: 'overload', target: 'that' }]);
  assert.deepEqual(R.decide(s), { text: `overload ${p.id}`, handler: 0, line: 1 });
  // Every part armored: a broad TARGET has nowhere else to go, so it fires anyway.
  for (const x of livingParts(s)) x.armor = Math.max(2, x.armor);
  setH(s, 'ransomware', [{ when: 'always', do: 'overload', target: 'lowest' }]);
  assert.deepEqual(R.decide(s), { text: `overload ${p.id}`, handler: 0, line: 1 });
  assert.equal(absorbedHits(cycle(s)).length, 1);
});

test('Break ◆ first is free: it costs no RAM, so a routine keeps all its handlers; a cost, if the designer sets one, shows and counts', () => {
  const { s } = armored({ level: 6 });
  assert.equal(R.ROUTINES.armorRam, 0);
  const budget = R.ramFor(s, 'ransomware');
  for (let i = 0; i < budget; i++) addH(s, 'ransomware', `ransomware:${livingParts(s)[0].id}:present`, 'spike', 'that');
  assert.equal(R.ramUsed(s, 'ransomware'), budget, 'a full routine, the option on');
  assert.ok(rows(s, 'ransomware').every((r) => r.state === 'ok'), 'every line runs');
  command(s, 'program ransomware armor off');
  assert.equal(R.ramUsed(s, 'ransomware'), budget, 'off: the same RAM');
  command(s, 'program ransomware armor on');
  // At 1 RAM it would count against the routine (the last handler sits out) and show as 1R.
  R.ROUTINES.armorRam = 1;
  try {
    assert.equal(R.ramUsed(s, 'ransomware'), budget);
    assert.equal(rows(s, 'ransomware').at(-1).state, 'ram', 'the last line sits out');
    command(s, 'program ransomware armor off');
    assert.match(warning(command(s, 'program ransomware armor on')), /needs \d+ RAM/, 'no room: refused');
    for (const p of R.presetsFor(s, 'ransomware')) assert.ok(p.handlers.reduce((n, h) => n + R.handlerRam(s, h), 0) + 1 <= budget, `${p.name} fits with it`);
  } finally { R.ROUTINES.armorRam = 0; }
});

test('the ready-made routines no longer waste hits on ◆: Focus the lowest and Before it hits in seeded fights', () => {
  const count = (preset, armor) => {
    const out = { hits: 0, absorbed: 0 };
    for (const family of FAMS) for (let seed = 1; seed <= 12; seed++) {
      const s = fight({ seed, family, opts: { classic: false } });
      for (const p of s.encounter.virus.parts) s.research[codexKey(s.encounter.virus, p)] = TIER.mastered;
      command(s, `program ${family} preset ${preset}`);
      if (R.presetNow(s, family) !== preset) continue;
      if (!armor) command(s, `program ${family} armor off`);
      for (let i = 0; i < 60 && active(s); i++) {
        const d = R.preview(s), ev = cycle(s);
        if (!(d?.handler >= 0)) continue; // the preset's own handlers (the rotation plays your kit, blind to the virus)
        out.hits += ev.filter((e) => e.type === 'resolved' && e.auto === 'program' && e.ability === 'overload').length;
        out.absorbed += ev.filter((e) => e.type === 'armor' && e.absorbed && e.ability === 'overload').length;
      }
    }
    return out;
  };
  for (const preset of ['lowest', 'hits']) {
    const off = count(preset, false), on = count(preset, true);
    assert.ok(on.hits > 0 && off.hits > 0, `${preset}: Overloads fired`);
    assert.ok(off.absorbed > 0, `${preset} off: some absorbed (${off.absorbed} of ${off.hits})`);
    assert.ok(on.absorbed * 4 <= off.absorbed, `${preset} on: ${on.absorbed} of ${on.hits} absorbed, against ${off.absorbed} of ${off.hits}`);
  }
  // Their own handlers don't fight it: the signature first is just your best hit at it, the option breaks its ◆ (a
  // Crack handler at "on board" would spend Crack on it once it's bare).
  const s = fight();
  const sig = R.presetsFor(s, 'ransomware').find((p) => p.id === 'signature');
  assert.deepEqual(sig.handlers, [{ when: 'ransomware:encryptor:present', do: 'overload', target: 'that' }]);
  assert.match(sig.tip, /Overload it, its ◆ broken first\./);
});

test('the toggle: a lamp button by the RAM meter, its command, saved per routine; it never makes a routine yours', () => {
  const s = fight({ level: 14 });
  const html = page(s, 'ransomware', { drawer: true });
  const btn = html.match(/<button[^>]*class="pg-lamp on"[^>]*armor off[\s\S]*?<\/button>/)?.[0];
  assert.ok(btn, 'on, by default: a lamp in the drawer');
  assert.ok(html.indexOf('pg-drawer') > html.indexOf('pg-head'), 'the drawer opens under the head');
  assert.match(btn, /aria-pressed="true"/);
  assert.match(btn, /data-command="program ransomware armor off"/);
  assert.match(btn, /title="Break ◆ first: Before a hit that armor would take, your program breaks the armor first\."/);
  assert.match(btn, /Break <span class="pg-dia">◆<\/span> first/);
  const ev = command(s, 'program ransomware armor off');
  assert.equal(ev.find((e) => e.type === 'info').message, 'Ransomware: break ◆ first off.');
  assert.equal(R.armorFirst(s, 'ransomware'), false);
  assert.equal(R.routineOf(s, 'ransomware').armor, false);
  assert.equal(R.armorFirst(s, 'worm'), true, 'each routine its own');
  assert.equal(R.confirmed(s, 'ransomware'), false, 'a setting, not a handler: nothing is left to you for it');
  assert.match(page(s, 'ransomware', { drawer: true }), /class="pg-lamp"[^>]*data-command="program ransomware armor on" aria-pressed="false"/);
  assert.match(command(s, 'program').find((e) => e.type === 'info').message, /break ◆ first off/);
  assert.match(warning(command(s, 'program ransomware armor maybe')), /armor on or off/);
  // Saved, and carried to a subclass's first program.
  const back = restore(JSON.parse(JSON.stringify(s)));
  assert.equal(R.armorFirst(back, 'ransomware'), false);
  command(s, 'program armor on'); // no virus named: the one picked last
  assert.equal(R.armorFirst(s, 'ransomware'), true);
  command(s, 'program ransomware armor off');
  const t = fight({ level: 5 });
  addH(t, 'ransomware', 'always', 'spike', 'soonest');
  command(t, 'program ransomware armor off');
  FP.outfit(t, { cls: 'breaker', level: 14 });
  assert.equal(R.armorFirst(t, 'ransomware'), false, 'a subclass starts from its class\'s routine');
  // A ready-made routine comes with it on.
  command(s, 'program ransomware preset lowest');
  assert.equal(R.armorFirst(s, 'ransomware'), true);
  // An older save's routines keep their handlers, with it on.
  const old = JSON.parse(JSON.stringify(fight({ level: 14 })));
  old.programs = { on: true, rails: { jackOut: 0, danger: true }, by: { demolitionist: { routines: { ransomware: { handlers: [{ when: 'always', do: 'overload', target: 'lowest' }], confirmed: true } } } } };
  const o = restore(old);
  assert.deepEqual(R.routineOf(o, 'ransomware').lines, ['Overload the weakest part every cycle'], 'said as a line');
  assert.equal(R.armorFirst(o, 'ransomware'), true);
});

test('a part whose own id ends in a number keeps it (the C2 Node); only a second copy answers as the first', () => {
  assert.equal(R.refOf({ family: 'worm' }, { id: 'c2' }), 'worm:c2');
  assert.equal(R.refOf({ family: 'ransomware' }, { id: 'cipherblock2', copy: true }), 'ransomware:cipherblock');
});

// ---------- puzzle fights P1 (docs/puzzle-fights.md 3.1): the program fits the trick ----------
const beatNow = (s) => intents(s, 4).some((i) => i.tell === 'mimic' && i.col === 0);
const toBeat = (s) => { for (let i = 0; i < 12 && active(s) && !beatNow(s); i++) cycle(s); assert.ok(beatNow(s), 'the Mimic\'s beat is this cycle'); };

test('Wait opens at level 8 and My moves is always there: actions with no skill and no RAM of their own', () => {
  const low = fight({ level: 6 });
  assert.ok(!R.doSkills(low).some((x) => x.id === 'hold'));
  command(low, 'program ransomware add wait every cycle');
  assert.match(said2(low), /Wait every cycle Locked: Wait opens at level 8\.$/, 'it goes in locked');
  assert.equal(rows(low, 'ransomware')[0].state, 'lock');
  assert.ok(!L.complete(low, 'ransomware', '', 0).items.some((x) => x.label === 'Wait'), 'not suggested yet');
  const s = fight({ level: 14 });
  assert.deepEqual(R.doSkills(s).filter((x) => !x.key).map((x) => x.id), ['rotation', 'hold']);
  command(s, 'program ransomware add wait every cycle');
  assert.equal(rows(s, 'ransomware')[0].ram, 1, 'every cycle\'s 1');
  assert.deepEqual(R.decide(s), { text: 'hold', handler: 0, line: 1 });
  const ev = cycle(s);
  assert.equal(mine(ev).length, 0, 'nothing fired');
  assert.ok(ev.some((e) => e.type === 'hold' && /No command fired/.test(e.message)));
  // My moves: your rotation's move, aimed at the part.
  setH(s, 'ransomware', [{ when: 'ransomware:encryptor:present', do: 'rotation', target: 'that' }]);
  assert.deepEqual(R.routineOf(s, 'ransomware').lines, ['My moves on the Encryptor when it is on the board']);
  assert.equal(rows(s, 'ransomware')[0].ram, 1);
  const d = R.preview(s);
  assert.equal(d.handler, 0);
  assert.equal(d.target, 'encryptor');
  const mm = L.complete(s, 'ransomware', 'My', 2).items[0];
  assert.deepEqual([mm.label, mm.doc[2]], ['My moves', 'Your rotation\'s next move: your kit played well, the timers read.'], 'suggested, with what it does');
});

// The one change the sentences make on purpose: a line whose conditions hold but can't act (its skill cooling) passes
// to the next line. A handler used to aim the rotation at its part instead.
test('a line that can\'t act passes to the next line; any other part keeps the named part out of its sight', () => {
  const s = fight({ level: 14 });
  command(s, 'program ransomware armor off');
  setH(s, 'ransomware', [{ when: 'ransomware:encryptor:present', do: 'overload', target: 'that' }, { when: 'always', do: 'spike', target: 'lowest' }]);
  s.encounter.readyAt.overload = s.encounter.cycle + 3;
  const d = R.decide(s, true);
  assert.equal(d.line, 2, 'line 2 plays');
  assert.deepEqual(d.st[1], { st: 'blocked', why: 'Overload cooling' }, 'line 1 holds, and says why it passed');
  assert.equal(d.aim, undefined, 'no aiming the rotation at its part');
  R.routineOf(s, 'ransomware').lines.pop();
  assert.equal(R.decide(s).line, 0, 'no line under it: my moves');
  setH(s, 'ransomware', [{ when: 'ransomware:encryptor:present', do: 'rotation', target: 'others' }]);
  for (let i = 0; i < 6 && active(s); i++) {
    const p = R.preview(s);
    if (livingParts(s).some((x) => x.id === 'encryptor') && livingParts(s).length > 1) assert.notEqual(p.target, 'encryptor', 'never the Encryptor while another stands');
    cycle(s);
  }
});

test('the rotation reads nothing of the virus: it fires into a beat; Hold on a dear copy answers the Mimic, and a beat no handler names is yours', () => {
  const s = fight({ level: 14, family: 'ghostroot', opts: { genes: ['mimic'] } });
  const mimic = livingParts(s).find((p) => p.mimic), ref = codexKey(s.encounter.virus, mimic);
  assert.ok(mimic, 'a Mimic in the fight');
  for (const p of livingParts(s)) p.integrity = p.max = 999; // a long fight: beats to read
  assert.equal(R.leverOf(mimic), 'beat');
  assert.ok(R.whenOpen(s, 'beat1') && R.whenOpen(s, 'beat2') && R.whenOpen(s, 'dearcopy'), 'the beat chips and dear copy open with its rule');
  toBeat(s);
  const copy = (text) => { const [id, at] = text.split(' '); return copyOf(s, id, part(s, at)); };
  const rot = R.decide(s).text;
  assert.ok(dearCopy(s, copy(rot)), `no routine: the rotation fires a dear copy into the beat (${rot})`);
  const smart = planner(s);
  assert.ok(smart === 'hold' || copy(smart).cost < copy(rot).cost, `the planner reads it: a cheaper copy (${smart})`);
  command(s, 'program ghostroot confirm');
  assert.deepEqual(R.exceptionsOf(s).filter((x) => x.part === mimic.id).map((x) => x.kind), ['lever'], 'a beat no handler names is yours');
  const pre = R.presetsFor(s, 'ghostroot').find((p) => p.id === `beat:${mimic.id}`);
  assert.equal(pre.name, 'Hold on a dear copy');
  assert.deepEqual(pre.handlers, [{ when: 'dearcopy', do: 'hold', target: 'that' }]);
  command(s, `program ghostroot preset beat:${mimic.id}`);
  assert.ok(!R.exceptionsOf(s).some((x) => x.part === mimic.id), 'dear copy covers it');
  const d = R.decide(s);
  assert.equal(d.handler, 0);
  assert.equal(d.text, 'hold', 'a dear copy: it holds');
  // Off the beat, the handler waits and the rotation plays.
  cycle(s);
  assert.ok(!beatNow(s));
  assert.equal(R.decide(s).handler, -1);
  // beat in 2 holds the cycle before too; no beat never picks the Mimic while its beat is on the board.
  setH(s, 'ghostroot', [{ when: 'beat2', do: 'spike', target: 'nobeat' }, { when: `${ref}:present`, do: 'spike', target: 'that' }]);
  for (let i = 0; i < 8 && active(s) && livingParts(s).length > 1; i++) {
    const cols = intents(s, 4).filter((x) => x.tell === 'mimic').map((x) => x.col), m = R.decide(s);
    if (cols.some((c) => c <= 1)) { assert.equal(m.handler, 0, 'beat in 2 holds'); assert.notEqual(m.text.split(' ')[1], mimic.id); }
    cycle(s);
  }
});

test('a seal or a cast needs a handler (the rotation reads no tell); a charge is covered once mastered', () => {
  const s = fight({ level: 18 });
  command(s, 'program ransomware confirm');
  for (const p of livingParts(s).filter(R.leverOf)) addH(s, 'ransomware', `${codexKey(s.encounter.virus, p)}:present`, 'rotation', 'others');
  const kinds = new Set();
  for (let i = 0; i < 14 && active(s); i++) {
    for (const t of intents(s, 4).filter((x) => x.tell && x.open)) {
      kinds.add(t.tell);
      const x = R.exceptionsOf(s).find((y) => y.part === t.source && y.kind === 'tell');
      if (t.tell === 'charge') assert.ok(!x, 'a charge: mastered, the program plays it');
      if (t.tell === 'cast' || t.tell === 'seal') assert.ok(x, `a ${t.tell}: yours, with no handler`);
    }
    cycle(s);
  }
  assert.ok(kinds.has('cast') || kinds.has('seal'), `a cast or a seal came (${[...kinds]})`);
  const t = fight({ level: 18 });
  command(t, 'program ransomware preset tells');
  assert.deepEqual(R.routineOf(t, 'ransomware').lines, ['My moves on that part when a warning goes up']);
  for (let i = 0; i < 14 && active(t); i++) { assert.ok(!R.exceptionsOf(t).some((y) => y.kind === 'tell'), 'any tell live covers them'); cycle(t); }
  assert.ok(R.presetsFor(t, 'ransomware').some((p) => p.id === 'sigint' && p.name === 'SIGINT the dearer' && p.handlers[0].when === 'dearer'), 'SIGINT has its own preset, on the dearer tell');
});

// ---------- R2: RAM from mastery and gear, the benchmark, cues ----------
test('RAM grows with Codex mastery of that virus (+1 for every 3 parts mastered, up to 6, +1 for all) and with gear (up to 3)', () => {
  const s = fight({ level: 30, research: 0 });
  const base = R.ramOf(30), refs = R.bodyRefs('ransomware');
  assert.equal(R.ramFor(s, 'ransomware'), base, 'nothing mastered, no gear RAM: the level alone');
  refs.slice(0, 7).forEach((ref) => { s.research[ref] = 60; });
  assert.equal(R.ramMastery(s, 'ransomware'), 2, '7 mastered: 2');
  assert.equal(R.ramFor(s, 'ransomware'), base + 2);
  assert.equal(R.ramFor(s, 'worm'), base, 'per virus: the Worm gets none of it');
  refs.forEach((ref) => { s.research[ref] = 60; });
  assert.equal(R.ramMastery(s, 'ransomware'), R.ROUTINES.mastery.cap + R.ROUTINES.mastery.full, 'all of them: the cap and the bonus');
  const g = R.bodyRefs('watchdog');
  g.forEach((ref) => { s.research[ref] = 60; });
  assert.equal(R.ramMastery(s, 'watchdog'), Math.floor(g.length / 3) + 1, 'a guard mastered whole');
  // Gear: the RAM stat on loaded protocols, at most 3 in all.
  assert.equal(R.ramGear(s), 0);
  const worn = loaded(s);
  assert.ok(worn.length >= 2, 'the outfit wears protocols');
  worn[0].stats.ram = 1;
  assert.equal(R.ramGear(s), 1);
  for (const it of worn) it.stats.ram = 2;
  assert.equal(R.ramGear(s), R.ROUTINES.gearRam, 'capped');
  assert.deepEqual(R.ramParts(s, 'worm'), { level: base, mastery: 0, gear: 3 });
  // The Program tab shows each source as its own tag.
  command(s, 'program ransomware');
  const html = page(s, 'ransomware');
  assert.match(html, /class="pg-ram"[^>]*title="[^"]*\nMastered \d+\/\d+ · 7\nGear · up to 3 · 3"/, 'the RAM cells\' ledger: each source its own row');
});

test('the RAM stat is paid for like Scavenge: 6% of the primaries a point, within the same 15%', async () => {
  const G = await import('./dist/gear.mjs');
  assert.equal(G.STATS.ram.name, 'RAM');
  assert.equal(G.AFFIXES.heap.stat, 'ram');
  assert.deepEqual([{}, { ram: 1 }, { ram: 2 }, { ram: 2, scavenge: 10 }].map(G.statCut), [0, 6, 12, 15]);
  let seen = 0;
  for (let k = 0; k < 400 && seen < 5; k++) {
    const it = G.rollItem(G.seeded(k), { level: 30, rarity: 'tuned', slot: 'proxy', stat: 'ram' });
    if (!it.stats.ram) continue;
    seen++;
    const raw = G.primaries(it.base, 30, G.RARITIES.tuned.mult, G.seeded(k));
    const { lifted, filled } = await import('./dist/data.mjs'); // primaries on the level line, the item lifted and filled (gear.mjs liftItem)
    for (const [st, v] of Object.entries(raw)) assert.equal(it.stats[st], (G.FILLS.has(st) ? filled : lifted)(Math.max(1, Math.round((v * (100 - G.statCut(it.stats))) / 100)), 30), `${it.name}: ${st} paid for`);
  }
  assert.ok(seen, 'of the Heap rolls');
});

test('the benchmark runs your routine alone against the virus\'s builds at your level, on a copy of your save', () => {
  const s = fight({ level: 14, research: 60 });
  s.encounter = null;
  const before = JSON.stringify({ stash: s.stash, research: s.research, xp: s.xp, logs: s.logs.length });
  const b = R.benchmark(s, 'worm', 8);
  assert.equal(b.n, 8);
  assert.ok(b.wins > 0 && b.wins <= 8, `won ${b.wins}`);
  assert.ok(b.cycles > 0 && b.lost >= 0 && b.lost <= 100);
  assert.equal(JSON.stringify({ stash: s.stash, research: s.research, xp: s.xp, logs: s.logs.length }), before, 'nothing of yours moves');
  assert.deepEqual(R.benchmark(s, 'worm', 8), b, 'the same dice every time');
  // The Keylogger asks for the sync, and a program never syncs: it never wins.
  assert.equal(R.benchmark(s, 'keylogger', 3).wins, 0);
  assert.equal(R.benchable('exfil'), false, 'the Exfil runs: nothing to benchmark');
  // The command keeps the result on the routine; a change to the routine marks it stale.
  const ev = command(s, 'program worm bench');
  assert.ok(ev.some((e) => e.type === 'bench'));
  assert.equal(R.benchOf(s, 'worm').n, R.ROUTINES.bench);
  assert.equal(R.benchOf(s, 'worm').stale, false);
  assert.match(page(s, 'worm', { drawer: true }), /Bench<\/button><table class="pg-ledger"><thead>[\s\S]*<th>This<\/th><td[^>]*>\d+\/50<\/td>/, 'the drawer\'s Bench and its ledger');
  addH(s, 'worm', 'always', 'spike', 'soonest');
  assert.equal(R.benchOf(s, 'worm').stale, true);
  assert.match(page(s, 'worm', { drawer: true }), /pg-ledger stale/);
});

test('cues: while your program plays, a tell landing, Integrity crossing under 30% and a rare drop each sound once; typing silences them', () => {
  const s = fight({ level: 14 });
  const P = R.programsOf(s);
  assert.equal(P.rails.cues, true, 'on by default');
  const prog = { type: 'resolved', auto: 'program' }, typed = { type: 'resolved' };
  const d = s.encounter.mode === 'run' ? s.run : s.server;
  R.cuesOf(s, [prog]);
  // Integrity crossing the line.
  d.integrity = Math.floor(d.max * 0.25);
  assert.deepEqual(R.cuesOf(s, [prog]), ['low']);
  assert.deepEqual(R.cuesOf(s, [prog]), [], 'once a crossing');
  d.integrity = d.max; R.cuesOf(s, [prog]);
  // A tell that lands.
  s.encounter.metrics.tells = { x: { landed: 1 } };
  assert.deepEqual(R.cuesOf(s, [prog]), ['tell']);
  // A rare drop; a plain one says nothing.
  assert.deepEqual(R.cuesOf(s, [prog, { type: 'drop', rarity: 'custom' }]), ['drop']);
  assert.deepEqual(R.cuesOf(s, [prog, { type: 'drop', rarity: 'tuned' }]), []);
  // You typed: you're watching, no cues.
  s.encounter.metrics.tells.x.landed = 2;
  assert.deepEqual(R.cuesOf(s, [typed, { type: 'drop', rarity: 'custom' }]), []);
  // Off: none.
  command(s, 'program cues off');
  s.encounter.metrics.tells.x.landed = 3;
  assert.deepEqual(R.cuesOf(s, [prog]), []);
  assert.match(page(s, R.focusBody(s), { drawer: true }), /data-command="program cues on" aria-pressed="false"/);
});

test('a Recycle Bin under a confirmed Wiper routine is a ruled part, never a crash; a lone part to break last is the rotation\'s', () => {
  const s = fight({ level: 30, family: 'wiper', research: 15, opts: { genes: ['recyclebin'] } });
  for (const ref of R.bodyRefs('wiper')) s.research[ref] = 15;
  assert.ok(livingParts(s).some((p) => p.bin), 'a Recycle Bin');
  command(s, 'program wiper confirm');
  assert.equal(R.leverOf(livingParts(s).find((p) => p.bin)), null, 'it asks no order of kills');
  assert.doesNotThrow(() => { for (let i = 0; i < 3 && active(s); i++) resolveCycle(s); });
  // A Tripwire with nothing else standing: breaking it now is the answer.
  const t = fight({ level: 20, research: 15, opts: { genes: ['tripwire'] } });
  command(t, 'program ransomware confirm');
  const wire = livingParts(t).find((p) => R.leverOf(p) === 'last');
  assert.ok(wire && R.exceptionsOf(t).some((x) => x.part === wire.id), 'left to you while others stand');
  for (const p of livingParts(t)) if (p !== wire) p.integrity = 0;
  assert.ok(!R.exceptionsOf(t).some((x) => x.part === wire.id), 'alone, the rotation finishes it');
  assert.equal(R.decide(t).hold, undefined);
});

test('a Botnet\'s Zombies are one part to research and to name; an old save\'s per-number research folds into it', () => {
  const s = fight({ level: 20, family: 'botnet', research: 15 });
  const z = livingParts(s).filter((p) => p.zombie);
  assert.ok(z.length >= 3);
  assert.deepEqual([...new Set(z.map((p) => codexKey(s.encounter.virus, p)))], ['botnet:zombie']);
  assert.ok(R.bodyRefs('botnet').includes('botnet:zombie'), 'a handler can name it');
  const old = JSON.parse(JSON.stringify(fresh()));
  old.research = { 'botnet:zombie1': 4, 'botnet:zombie7': 9, 'botnet:cnc': 2 };
  old.researchScale = 3;
  const o = restore(old);
  assert.deepEqual(o.research, { 'botnet:zombie': 9, 'botnet:cnc': 2 });
});

test('an exception waits for you ROUTINES.lapse cycles, then the rotation plays it; a held fight cues again every few holds', () => {
  const s = fight({ level: 6, opts: { genes: ['ward'] } });
  const box = livingParts(s).find((p) => p.ward), ref = codexKey(s.encounter.virus, box);
  s.research[ref] = 0;
  command(s, 'program ransomware confirm');
  const x = () => R.exceptionsOf(s).find((y) => y.part === box.id);
  assert.match(boardMarkup(s), /Your program has no line for the [A-Za-z ]+(&#39;|')s rule, so it leaves this part to you\./, 'a lever: its rule has no line');
  s.research[ref] = 0;
  cycle(s);
  assert.ok(x() && !R.lapsed(s, x()));
  for (let i = 1; i < R.ROUTINES.lapse; i++) cycle(s);
  assert.ok(R.lapsed(s, x()), 'lapsed');
  // A boss: wholly yours, it holds; the cue again every ROUTINES.recue held cycles.
  const b = fight({ level: 14 });
  b.encounter.virus.boss = 'x';
  const cues = [];
  for (let i = 0; i < R.ROUTINES.recue * 2; i++) cues.push(...cycle(b).filter((e) => e.type === 'exception' && e.again));
  assert.equal(cues.length, 2);
  assert.ok(cues.every((e) => e.cue));
});

test('a strain with no routine of its own plays its lineage\'s; a handler naming a lineage part names the strain\'s', () => {
  const s = fight({ level: 20, research: 15, opts: { strain: 'bloodhound', family: undefined } });
  assert.equal(R.fightBody(s), 'bloodhound');
  for (const ref of R.bodyRefs('bloodhound')) s.research[ref] = 60;
  assert.equal(R.playBody(s), 'bloodhound', 'nothing set up: its own (the rotation)');
  addH(s, 'ransomware', 'ransomware:encryptor:present', 'spike', 'that');
  addH(s, 'ransomware', 'anytell', 'rotation', 'that'); // its tell (a seal or a cast) needs a handler too
  assert.equal(R.playBody(s), 'ransomware');
  assert.deepEqual(R.exceptionsOf(s), [], 'the lineage\'s routine covers the strain\'s parts');
  const d = R.decide(s);
  assert.equal(d.handler, 0, 'its handler names the strain\'s Encryptor');
  assert.match(d.text, /encryptor/);
  command(s, 'program bloodhound confirm');
  assert.equal(R.playBody(s), 'bloodhound', 'once it has its own, its own');
});

test('the rails: on at 30%; in a fight a hit the board shows trips it early; an elite waits for your first move', () => {
  const s = fresh();
  FP.outfit(s, { cls: 'breaker', level: 5 });
  play(s, 'connect sprawl');
  play(s, 'cd /'); play(s, 'cd tmp'); play(s, 'attack');
  assert.ok(active(s));
  const max = s.run.max;
  s.run.integrity = Math.round(max * 0.4);
  R.railCheck(s);
  assert.ok(!s.encounter.leaving);
  const hit = livingParts(s).find((p) => p.attack);
  hit.attack.due = s.encounter.cycle; hit.attack.amount = Math.round(max * 0.2);
  assert.ok(R.forecast(s) >= Math.round(max * 0.2));
  R.railCheck(s);
  assert.ok(s.encounter.leaving, 'the forecast hit would cross 30%: it jacks out now');
  // An elite (or the hunter, a feud, a bounty) waits at its start for you; any order starts it.
  const e = fight({ level: 14, opts: { elite: true } });
  assert.ok(e.encounter.virus.elite);
  assert.equal(e.encounter.paused, true);
  assert.equal(R.attentionOf(e), 'an elite');
  command(e, 'spike pulse');
  assert.equal(e.encounter.paused, false);
  const n = fight({ level: 14 });
  assert.equal(!!n.encounter.paused, false, 'an ordinary fight starts');
});

test('a line under one that always plays is dead: marked, and it never runs', () => {
  const s = fight({ level: 14 });
  command(s, 'program ransomware add my moves on the next to attack every cycle');
  command(s, 'program ransomware add my moves on the encryptor when it is on the board');
  assert.deepEqual(R.routineOf(s, 'ransomware').lines, ['My moves on the next to attack every cycle', 'My moves on the Encryptor when it is on the board'], 'said back in its own words');
  assert.deepEqual(rows(s, 'ransomware').map((r) => r.state), ['ok', 'dead']);
  assert.equal(rows(s, 'ransomware')[1].deadBy, 1);
  assert.equal(R.elseReached(s, 'ransomware'), false, 'my moves under it: never reached either');
  assert.match(page(s), /pg-l dead" data-n="2">[\s\S]*?never reached: line 1 plays every cycle/);
  command(s, 'program ransomware move 2 1');
  assert.deepEqual(rows(s, 'ransomware').map((r) => r.state), ['ok', 'ok']);
  // Otherwise plays when no line above did; nothing goes after it, and a line added goes above it.
  command(s, 'program ransomware clear');
  command(s, 'program ransomware add otherwise, my moves');
  command(s, 'program ransomware add crack the encryptor when it has armor');
  assert.deepEqual(R.routineOf(s, 'ransomware').lines, ['Crack the Encryptor when it has armor', 'Otherwise, my moves']);
  assert.match(warning(command(s, 'program ransomware add otherwise, my moves when it is on the board')), /Otherwise takes no condition/);
});

test('the suggestions: a name, a kind, what it does, the answer; a locked row says what opens it; Test waits for the fight to end', () => {
  const s = fight({ level: 14, research: 3 });
  s.research['ransomware:encryptor'] = 5;
  const c = L.complete(s, 'ransomware', 'Crack the Encryptor when ', 25);
  const under = c.items.find((x) => x.label === 'it is under half'), due = c.items.find((x) => x.label === 'it attacks this cycle');
  assert.deepEqual(under.doc, ['it is under half', 'Condition · the Encryptor', 'The Encryptor\'s Integrity is under half its max.', '1 RAM']);
  assert.equal(due.lock, 'The Encryptor\'s rule is read · research 15');
  assert.ok(c.items.indexOf(due) > c.items.indexOf(under), 'locked rows last');
  const html = popHtml({ items: [due] }, { popIx: 0 });
  assert.match(html, /pg-it on locked[\s\S]*pg-lockp">[\s\S]*The Encryptor&#39;s rule is read · research 15/);
  assert.match(page(s), /data-pg-test disabled title="Test: Finish the current fight first/, 'in a fight: no test');
  s.encounter = null;
  assert.doesNotMatch(page(s), /data-pg-test disabled/, 'out of a fight it runs');
});

test('the level-up names Programs at 5 (with a way to the tab) and Wait at 8', async () => {
  const { levelGains, PROGRAMS } = await import('./dist/progression.mjs');
  const { gainItem } = await import('./dist/levelup-view.mjs');
  assert.equal(PROGRAMS.from, R.ROUTINES.unlockLevel);
  assert.equal(PROGRAMS.hold, R.ROUTINES.holdFrom);
  assert.ok(levelGains('breaker', 5).includes('your program'));
  assert.ok(levelGains('breaker', 8).includes('Wait in your program'));
  assert.equal(gainItem('your program', { arch: 'breaker', level: 5 }).kind, 'program');
});

test('a part only the Sync Window hurts (the Logger) is yours, routine or none: the program holds on it, never lapsing', () => {
  const s = fight({ level: 30, research: 60, opts: { strain: 'keylogger', family: undefined } });
  const log = livingParts(s).find((p) => p.syncOnly);
  assert.ok(log, 'a Logger');
  const x = () => R.exceptionsOf(s).find((y) => y.part === log.id);
  assert.ok(x()?.sync, 'with no routine of yours, still yours');
  for (const p of livingParts(s)) if (p !== log) p.integrity = 0;
  for (let i = 0; i < R.ROUTINES.lapse + 1; i++) cycle(s);
  assert.ok(!R.lapsed(s, x()), 'never lapses');
  assert.equal(R.decide(s).hold, true, 'the program holds');
  assert.match(boardMarkup(s), /Only a command fired in the Sync Window hurts this part/);
  assert.match(boardMarkup(s), /pg-yours"[^>]*>◆<strong>Yours<\/strong><\/span>/, 'YOURS with no 1 hit ⟳: a hit never hands it back');
  command(s, `spike ${log.id}`);
  cycle(s);
  assert.ok(x(), 'still yours after your hit');
});

test('a tell chip\'s Rotation answers the tell (SIGINT on a cast included); the plain rotation never fires SIGINT', () => {
  let answered = 0, plain = 0;
  const won = hooks.runWon; hooks.runWon = null; // a bare sim run: no folders to list after a win
  for (const family of FAMS) for (let seed = 1; seed <= 6 && !answered; seed++) {
    const s = fresh();
    FP.outfit(s, { cls: 'bastion', level: 30, sub: 'sysop' });
    study(s, 15);
    s.run = { loc: 'sim', cwd: '/', integrity: 5000, max: 5000, pack: [], visited: ['/'] };
    selectEncounter(s, 'random', seed, { mode: 'run', room: '/sim', level: 30, zone: true, family, floor: 5, quiet: true });
    s.encounter.soft = 1; // past SPRAWL's starter mercy: tells on
    command(s, 'engage');
    addH(s, `${family}`, 'anytell', 'rotation', 'that');
    for (let i = 0; i < 60 && active(s); i++) {
      const d = R.decide(s);
      if (d?.handler === 0 && /^sigint/.test(d.text)) answered++;
      if (d?.handler === -1 && /^sigint/.test(d.text)) plain++;
      resolveCycle(s);
    }
  }
  hooks.runWon = won;
  assert.ok(answered > 0, 'the handler fired SIGINT on a tell');
  assert.equal(plain, 0, 'the rotation alone never does');
});
