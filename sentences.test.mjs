// A routine in sentences (routine-lang.mjs, docs/routines.md 1): every phrase parses and compiles (its RAM, its lock,
// a dead line under one that always plays, a did-you-mean for a typo); each phrase that replaced a WHEN chip reads what
// the chip reads (routines.mjs holds); every preset and a hand-written routine, said as lines, play the moves their
// handlers did over the sample fights, the cooling line aside; and a Test leaves the save as it was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, resolveCycle, active, hooks, addItem, loaded, livingParts, selectEncounter } from './dist/combat.mjs';
import { CONFIG, FAMILIES } from './dist/data.mjs';
import { RULES } from './dist/gear.mjs';
import * as FP from './dist/floorplan.mjs';
import * as R from './dist/routines.mjs';
import * as L from './dist/routine-lang.mjs';
import { TIER } from './dist/research.mjs';

CONFIG.enemyCrit = 0; CONFIG.misses = false; CONFIG.baseCrit = 0;
hooks.now = () => Date.UTC(2026, 0, 1);
R.installPrograms();

const FAMS = ['ransomware', 'worm', 'ghostroot'];
const wear = (s, id) => { const x = addItem(s, { kind: 'protocol', side: 'hacker', group: 'script', base: 'one-liner', rarity: 'tuned', level: 20, stats: { signal: 1 }, affixes: [], zeroDay: null, unique: null, name: RULES[id].name, rule: id, ruleValue: RULES[id].value ? RULES[id].value[1] : undefined }); command(s, 'load ' + x.id); return x; };
// A Breaker at a level, each home family's parts researched to a tier, the three met.
function who({ level = 30, research = TIER.mastered } = {}) {
  const s = fresh();
  FP.outfit(s, { cls: 'breaker', level });
  s.research = {}; s.researchScale = 3; s.met = {};
  for (const f of FAMS) { s.met[f] = true; for (const ref of R.bodyRefs(f)) s.research[ref] = research; }
  return s;
}
const one = (s, body, line) => L.compile(s, body, [line]).lines[0];

test('every phrase parses, compiles and is said back in its own words, with its RAM', () => {
  const s = who();
  wear(s, 'safe-mode');
  const V = L.vocab(s, 'ransomware');
  const say = (x) => L.fill(x.say, x.n ?? '');
  const ok = (line, ram) => {
    const C = one(s, 'ransomware', line);
    assert.equal(C.state, 'ok', `${line}: ${C.state} ${C.errs.map((e) => e.msg).join('; ')}`);
    assert.equal(L.canon(C), line, 'said back as written');
    assert.equal(L.canon(one(s, 'ransomware', line.toLowerCase())), line, 'typed in lower case, said back in its own words');
    if (ram != null) assert.equal(C.ram, ram, `${line}: ${ram} RAM`);
    return C;
  };
  const tierRam = { decoded: 1, rule: 2, mastered: 3 };
  const tuned = (x) => (x.n != null && !(x.chipAt && x.chipAt[x.n]) ? 1 : 0); // a number you set costs 1 more
  // Each part phrase, on a part it fits (a lever's, on the part that carries it).
  for (const x of L.PART_SAY) {
    const p = V.parts.find((q) => (!x.fits || x.fits(q.spec)) && (!x.chip || x.fact || R.parseWhen(`${q.ref}:${x.chip}`)));
    if (!p) continue; // a lever no Ransomware part carries (each lever's own test is in levers-*.test.mjs)
    ok(`Spike the ${p.name} when it ${say(x)}`, tierRam[x.tier] + tuned(x));
    ok(`Spike the weakest part when the ${p.name} ${say(x)}`, tierRam[x.tier] + tuned(x));
  }
  for (const x of L.ME_SAY) ok(`Spike the next to attack when ${say(x)}`, x.ram + tuned(x));
  for (const x of L.FIGHT_SAY) ok(`Spike the next to attack when ${say(x)}`, (x.ram || R.GLOBAL_WHEN[x.chip].ram) + tuned(x));
  for (const x of L.SKILL_SAY) ok(`Spike the next to attack when Overload ${x.say}`, 1);
  for (const x of L.GEAR_SAY) ok(`Spike the next to attack when Safe Mode ${x.say}`, 1);
  for (const t of L.TARGETS.filter((y) => !['that', 'twins'].includes(y.kind))) ok(`Spike ${t.say} every cycle`, 1);
  ok('Spike that part when a warning goes up', 2);
  ok('My moves on the Encryptor when it is on the board', 1);
  ok('Otherwise, my moves', 1);
  ok('Wait when a replay lands now', 2);
  ok('SIGINT when the costliest cast can be cut', 2 + 1); // a long cooldown: 1 more
  // and binds tighter than or; each different condition costs its RAM once.
  const C = ok("Crack the Cipher Block when it attacks within 2 cycles and it has armor or I'm under half", 2 + 1 + 1);
  assert.deepEqual(C.test.map((g) => g.map((a) => a.say)), [['it attacks within 2 cycles', 'it has armor'], ["I'm under half"]]);
  assert.equal(ok('Spike the Encryptor when it is under half and it is under half').ram, 1, 'the same condition twice: once');
  // A number: the default is a chip's, another a fact read from the fight.
  assert.equal(one(s, 'ransomware', 'Spike the Encryptor when it attacks within 2 cycles').atoms[0].chip, 'soon');
  assert.equal(one(s, 'ransomware', 'Spike the Encryptor when it attacks within 3 cycles').atoms[0].chip, null);
  assert.equal(one(s, 'ransomware', 'Spike the Encryptor when it attacks within 3 cycles').atoms[0].n, 3);
});

test('errors, locks and the did-you-mean: a line that can\'t run says why, a locked one says what opens it', () => {
  const s = who({ level: 14, research: TIER.decoded });
  const err = (line) => one(s, 'ransomware', line).errs.find((e) => !e.lock)?.msg;
  assert.equal(err('Overlod the Encryptor when it is on the board'), 'Did you mean Overload?');
  assert.equal(err('Overload the Encrytor when it is on the board'), 'Did you mean the Encryptor?');
  assert.equal(err('Overload the Encryptor when it is undr half'), 'Did you mean it is under half?');
  assert.match(err('Overload the Encryptor'), /^Say when/);
  assert.match(err('Overload when it is on the board'), /needs a target/);
  assert.match(err('Otherwise, my moves when it is on the board'), /Otherwise takes no condition/);
  assert.match(err('Spike that part every cycle') || '', /^$/, 'every cycle with that part: no error to name');
  assert.match(err('Spike that part when I\'m under half'), /That part needs a condition that points at a part/);
  assert.match(err('Spike the next to attack when it is under half and  I\'m under half and') || '', /./, 'a dangling and: an error');
  assert.match(err('Spike the Encryptor when it never attacks') || err('Spike the Mutex when it attacks this cycle') || '', /./);
  // Locks: research tiers, the bar, gear, Wait's level.
  const lock = (line) => one(s, 'ransomware', line).lock;
  assert.equal(lock('Spike the Encryptor when it attacks this cycle'), 'the Encryptor\'s rule is read · research 15');
  assert.equal(lock('Spike the Encryptor when it has been read'), 'the Encryptor is mastered · research 60');
  assert.equal(lock('Spike the next to attack when Read-only Mount is unspent'), 'Read-only Mount worn');
  const low = who({ level: 6, research: TIER.decoded });
  assert.equal(one(low, 'ransomware', 'Wait every cycle').lock, 'Wait opens at level 8');
  assert.equal(one(low, 'ransomware', 'Shaped Charge the Encryptor when it has armor').lock, 'Shaped Charge on your bar');
  const und = who({ research: 0 });
  assert.equal(one(und, 'ransomware', 'Spike the Encryptor when it is on the board').lock, 'the Encryptor is decoded · research 3');
  assert.ok(!L.complete(und, 'ransomware', 'Spike the ', 10).items.some((x) => /Encryptor/.test(x.label)), 'a part you haven\'t decoded is never suggested');
  // A locked line, an erroring one and a dead one never run, and take no RAM.
  const C = L.compile(s, 'ransomware', ['Spike the Encryptor when it attacks this cycle', 'Spik the weakest part every cycle', 'Spike the weakest part every cycle', 'Overload the Encryptor when it is on the board', 'Crack the next to attack every cycle']);
  assert.deepEqual(C.lines.map((x) => x.state), ['lock', 'error', 'ok', 'dead', 'dead']);
  assert.equal(C.used, 1);
  // A skill that cools on a broad target every cycle doesn't always play: what's under it still runs.
  assert.deepEqual(L.compile(s, 'ransomware', ['Overload the weakest part every cycle', 'Spike the weakest part every cycle']).lines.map((x) => x.state), ['ok', 'ok']);
  // Past the budget: out of RAM, top to bottom.
  const many = Array.from({ length: R.ramFor(s, 'ransomware') + 1 }, () => 'Spike the Encryptor when it is on the board');
  assert.equal(L.compile(s, 'ransomware', many).lines.at(-1).state, 'ram');
});

test('each phrase that replaced a WHEN chip reads what the chip reads (routines.mjs holds), on fight states', () => {
  let checked = 0;
  for (const family of FAMS) for (let seed = 1; seed <= 6; seed++) {
    const s = who({ level: 20 });
    selectEncounter(s, 'random', seed, { level: 20, family, mutation: null });
    command(s, 'engage');
    s.server.max = s.server.integrity = 5000;
    for (let k = 0; k < 14 && active(s); k++) {
      const V = L.vocab(s, family);
      for (const p of V.parts) for (const x of L.PART_SAY.filter((y) => y.chip && !y.fact)) {
        const w = R.parseWhen(`${p.ref}:${x.chip}`);
        if (!w) continue;
        const C = one(s, family, `Spike the weakest part when the ${p.name} ${x.say}`);
        if (C.state !== 'ok') continue;
        assert.deepEqual(R.atomHolds(s, C.atoms[0])?.map((q) => q.id) ?? null, R.holds(s, w)?.map((q) => q.id) ?? null, `${p.name} ${x.say}`);
        checked++;
      }
      for (const x of [...L.ME_SAY, ...L.FIGHT_SAY].filter((y) => y.chip || y.chipAt)) {
        const C = one(s, family, `Spike the weakest part when ${L.fill(x.say, x.n ?? '')}`), chip = x.chip || x.chipAt[x.n];
        if (C.state !== 'ok') continue;
        assert.deepEqual(R.atomHolds(s, C.atoms[0])?.map((q) => q.id) ?? null, R.holds(s, R.parseWhen(chip))?.map((q) => q.id) ?? null, x.say);
        checked++;
      }
      resolveCycle(s);
    }
  }
  assert.ok(checked > 1000, `${checked} readings`);
});

// The old engine, on the same board: a stack of handlers checked top to bottom (routines.mjs handlerMove), each
// fitting its RAM. aim: the old rule this build retires, a handler that names its part (that part) holding but unable
// to fire (its skill cooling) aimed the rotation at that part; a line now passes to the next instead.
function oldMove(s, hs, body) {
  for (const h of hs) { const m = R.handlerMove(s, h, body); if (m) return { text: m.text }; }
  const aim = hs.some((h) => h.target === 'that' && h.do !== 'rotation' && h.do !== 'hold' && R.whenOpen(s, h.when) && R.holds(s, R.parseWhen(h.when))?.length);
  return { text: null, aim };
}
test('every preset and a hand-written routine, said as lines, play the moves their handlers did over the sample fights; only the cooling line differs', () => {
  let cycles = 0, cooling = 0;
  const hand = [{ when: 'hurt', do: 'crack', target: 'lowest' }, { when: 'anytell', do: 'rotation', target: 'that' }, { when: 'always', do: 'overload', target: 'lowest' }];
  for (const level of [14, 30]) for (const body of FAMS) {
    const s = who({ level });
    const stacks = [...R.presetsFor(s, body).map((p) => [p.id, p.handlers]), ['hand', hand]];
    for (const [id, hs] of stacks) for (const seed of R.SAMPLE.seeds) {
      const c = R.benchCopy(s);
      R.routineOf(c, body).lines = L.fromHandlers(hs);
      const mx = 5000;
      c.run = { loc: 'bench', cwd: '/', integrity: mx, max: mx, pack: [], visited: ['/'] };
      if (!R.benchFight(c, body, seed, level)) continue;
      command(c, 'engage');
      c.encounter.paused = false;
      for (let k = 0; k < 30 && active(c); k++) {
        const rng = c.rng, serial = c.serial, logs = c.logs.length;
        let now, was;
        try { now = R.decide(c); was = oldMove(c, hs, body); } finally { c.rng = rng; c.serial = serial; c.logs.length = logs; }
        if (was.text) assert.equal(now.text, was.text, `${body} ${id} Lv ${level} build ${seed}, cycle ${c.encounter.cycle}: ${L.fromHandlers(hs).join(' / ')}`);
        else if (was.aim) cooling++; // the cooling line: the old rule aimed the rotation; now the line passes
        else assert.equal(now.line, 0, `${body} ${id}: no line plays where no handler did`);
        cycles++;
        resolveCycle(c);
      }
    }
  }
  assert.ok(cycles > 500, `${cycles} cycles compared`);
  assert.ok(cooling < cycles / 5, `the cooling line: ${cooling} of ${cycles} cycles`);
});

test('Test: a practice fight on a copy of the save pays and records nothing; the save after it is the save before it', () => {
  const s = who({ level: 14 });
  R.routineOf(s, 'ransomware').lines = ['Overload the Encryptor when it is on the board', 'Otherwise, my moves'];
  const before = JSON.stringify(s);
  const c = R.startTest(s, 'ransomware', 0);
  assert.ok(c.encounter.test, 'a test');
  assert.equal(c.encounter.paused, false, 'no wait for your first move');
  for (let i = 0; i < 60 && active(c); i++) resolveCycle(c);
  assert.ok(!active(c), 'it ended');
  assert.equal(JSON.stringify(s), before, 'your save is as it was');
  assert.ok(!c.logs.some((e) => ['xp', 'loot', 'drop', 'code', 'research', 'level-up'].includes(e.type)), 'nothing given, even on the copy');
  assert.equal(c.logs.filter((e) => e.type === 'victory' || e.type === 'crashed').at(-1).mode, 'test');
  const tr = R.testTrace(c);
  assert.ok(tr.cyc.length > 0 && tr.cyc.every((x) => x.hp0 && x.hp1), 'its cycles, as a sample fight\'s');
  assert.ok(tr.cyc.some((x) => x.line === 1), 'line 1 played');
  assert.deepEqual({ name: tr.name, result: tr.result?.win }, { name: R.sampleFight(s, 'ransomware', 0, R.routineOf(s, 'ransomware').lines).name, result: true });
  // In a fight, no test.
  const t = who({ level: 14 });
  selectEncounter(t, 'random', 1, { level: 14, family: 'worm', mutation: null });
  command(t, 'engage');
  assert.equal(R.startTest(t, 'ransomware', 0), null);
  assert.match(t.logs.at(-1)?.message || '', /./);
  assert.match(command(t, 'program ransomware test').find((e) => e.type === 'warning').message, /Finish the current fight first/);
  void livingParts; void FAMILIES; void loaded;
});

// Report, don't tune (the brief): "My moves on the next to attack every cycle" (today's + Handler default) against no
// line at all over the 9 sample fights. Printed, never asserted.
test('report: the old default line against the bare rotation, on the sample fights', () => {
  const s = who({ level: 15, research: TIER.rule });
  const rows = [];
  for (const body of FAMS) for (let k = 0; k < 3; k++) {
    const a = R.sampleFight(s, body, k, ['My moves on the next to attack every cycle']), b = R.sampleFight(s, body, k, []);
    const f = (x) => (x?.result ? (x.result.win ? `${x.result.cycles} cycles −${x.result.lost}%` : 'lost') : '30+');
    rows.push(`${body} ${k + 1}: line ${f(a)} · none ${f(b)}`);
  }
  console.log(rows.join('\n'));
});

test('click a word to change it: the slot under the caret and what can take its place, the words there now first', () => {
  const s = who({ level: 15 });
  const line = 'Crack the Cipher Block when it attacks within 2 cycles and it has armor';
  const at = (k) => L.slotAt(s, 'ransomware', line, k);
  assert.deepEqual([at(2).slot, at(2).from, at(2).to, at(2).items[0].label], ['act', 0, 5, 'Crack']);
  assert.deepEqual([at(10).slot, at(10).items[0].label], ['tgt', 'the Cipher Block']);
  const c = at(40);
  assert.deepEqual([c.slot, line.slice(c.from, c.to), c.items[0].label], ['cond', 'it attacks within 2 cycles', 'it attacks within 2 cycles']);
  assert.ok(c.items.every((x) => x.then === 'end'), 'a swap ends where the word did');
  assert.equal(L.slotAt(s, 'ransomware', line, 25), null, 'when: no slot');
});

test('an empty routine\'s example line, and what research opens', () => {
  const s = who({ level: 15, research: TIER.rule });
  const ex = L.exampleLine(s, 'ransomware');
  assert.match(ex, /^[A-Z][\w ]+ the [A-Z][\w ]+ when it is on the board$/, ex);
  assert.equal(one(s, 'ransomware', ex).state, 'ok', 'it runs as written');
  const r = L.researchOf(s, 'ransomware');
  assert.ok(r.every((p) => p.n === TIER.rule && p.tiers.map((x) => x.open).join() === 'true,true,false'));
  assert.ok(r[0].tiers[0].say.includes('is on the board') && r[0].tiers[2].say.includes('is about to warn'));
  const und = who({ research: 0 });
  assert.ok(L.researchOf(und, 'ransomware').every((p) => p.name === null), 'undecoded parts stay ???');
});

test('a sample fight the routine loses reports the loss (a lost fight ends the copy\'s run), on a run too', async () => {
  const { play } = await import('./dist/run.mjs');
  const FP = await import('./dist/floorplan.mjs');
  const C = await import('./dist/combat.mjs');
  const s = C.fresh();
  FP.outfit(s, { cls: 'breaker', level: 15 });
  play(s, 'connect sprawl');
  const tr = R.sampleFight(s, 'ransomware', 0, ['Wait every cycle']);
  assert.equal(tr.result.win, false);
  assert.equal(tr.result.lost, 100);
  assert.equal(tr.end, 0);
  assert.ok(s.run && s.rooms, 'your own run untouched');
});
