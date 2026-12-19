// A subclass's hooks into its class meter (data.mjs SUB_METERS; GAME_RULES.md Class meters): one more fill, and a
// second spender that spends it all with no cooldown.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, selectEncounter, resolveCycle, part, meterNow, readyIn, meterOf, defender } from './dist/combat.mjs';
import { CONFIG, metersOn, SUB_METERS, ABILITIES } from './dist/data.mjs';

metersOn();
CONFIG.baseCrit = 0;
const CLS = { demolitionist: 'breaker', overclocker: 'breaker', warden: 'bastion', sysop: 'bastion', payload: 'infiltrator', phantom: 'infiltrator', herder: 'operator', hijacker: 'operator' };
const KIT = { demolitionist: ['crack', 'logic-bomb'], overclocker: ['overvolt', 'segfault'], warden: ['harden', 'suspend', 'blowback'], sysop: ['patch', 'reclaim'], payload: ['inject', 'propagate', 'detonate'], phantom: ['null-route', 'backstab'], herder: ['spawn', 'kill-switch'], hijacker: ['spawn', 'barrier', 'replay'] };
const start = (sub) => {
  const cls = CLS[sub], s = fresh();
  s.loadout.archetype = cls;
  s.hackers = { [cls]: { level: 40, xp: 0 } };
  s.loadout.sub = { [cls]: sub };
  s.loadout.equipped = { [cls]: KIT[sub] };
  selectEncounter(s, 'cryptjack', 7, { level: 1 });
  command(s, 'engage');
  for (const p of s.encounter.virus.parts) Object.assign(p, { attack: null, armor: 0, maxArmor: 0, patchAt: null, integrity: 9000, max: 9000 });
  s.encounter.helpers = []; s.encounter.burns = [];
  return s;
};
const act = (s, text) => { const ev = command(s, text); const warn = ev.find((e) => e.type === 'warning' || e.type === 'error'); if (!warn) resolveCycle(s); return warn?.message || null; };
const due = (s, amount = 10) => { part(s, 'pulse').attack = { name: 'Surge', effect: 'damage', amount, interval: 9, due: s.encounter.cycle }; };

test('the subclass is in the meter: its spender spending, its fill on that spender\'s key', () => {
  for (const sub of Object.keys(CLS)) {
    const m = meterOf(start(sub));
    assert.equal(m.feed, SUB_METERS[sub].feed, sub);
    for (const id of Object.keys(SUB_METERS[sub].spend)) assert.equal(m.spend[id], 'all', `${sub} spends with ${id}`);
    for (const id of Object.keys(SUB_METERS[sub].spend)) assert.ok(ABILITIES[id].help.endsWith(SUB_METERS[sub].feed), `${sub}: the fill on ${id}'s key`);
  }
});

test('Demolitionist: every ◆ broken fills, up to 2 a cycle, in place of the last ◆ alone', () => {
  const s = start('demolitionist');
  Object.assign(part(s, 'pulse'), { armor: 5, maxArmor: 5 });
  act(s, 'crack pulse');
  assert.equal(meterNow(s), 2);
});

test('Overclocker: each Overvolt strike that deals damage fills 1', () => {
  const s = start('overclocker');
  act(s, 'overvolt pulse');
  assert.equal(meterNow(s), 2);
});

test('Warden: Harden blocking an attack fills 2, on top of the hit', () => {
  const s = start('warden');
  act(s, 'harden');
  due(s);
  act(s, 'spike pulse');
  assert.equal(meterNow(s), 3);
});

test('Sysop: a heal past your max fills 1, once a cycle', () => {
  const s = start('sysop');
  defender(s).integrity -= 2; // Patch won't fire at full: it runs 2 past the top
  act(s, 'patch');
  assert.equal(meterNow(s), 1);
});

test('Payload: Propagate copying burns to a new part fills 1', () => {
  const s = start('payload');
  act(s, 'inject pulse');
  const was = meterNow(s);
  act(s, 'propagate pulse');
  assert.ok(meterNow(s) >= was + 1);
});

test('Phantom: an attack missing you fills 2, and the crit Null Route gives fills 1', () => {
  const s = start('phantom');
  act(s, 'null-route');
  due(s);
  act(s, 'spike pulse');
  assert.equal(meterNow(s), 3);
});

test('Herder: five helpers out fill 3 a cycle', () => {
  const s = start('herder');
  for (let i = 0; i < 5; i++) s.encounter.helpers.push({ target: 'pulse', damage: 5, left: 9, sent: 0 });
  act(s, 'spike pulse');
  assert.equal(meterNow(s), 3);
});

test('Hijacker: Barrier spending a helper fills 1', () => {
  const s = start('hijacker');
  s.encounter.helpers.push({ target: 'pulse', damage: 5, left: 9, sent: 0 });
  act(s, 'barrier pulse');
  assert.ok(meterNow(s) >= 1);
});

test('the second spenders need a point, spend it all, and have no cooldown', () => {
  const cases = { demolitionist: 'logic-bomb pulse', overclocker: 'segfault pulse', sysop: 'reclaim pulse', payload: 'detonate pulse', phantom: 'backstab pulse', herder: 'kill-switch', hijacker: 'replay pulse' };
  for (const [sub, cmd] of Object.entries(cases)) {
    const s = start(sub), id = cmd.split(' ')[0];
    part(s, 'pulse').attack = { name: 'Surge', effect: 'damage', amount: 10, interval: 9, due: s.encounter.cycle + 5 };
    if (sub === 'herder') s.encounter.helpers.push({ target: 'pulse', damage: 5, left: 3, sent: 0 });
    if (sub === 'payload') s.encounter.burns.push({ id: 'inject', target: 'pulse', damage: 10, grow: 0, left: 3, name: 'Inject', drain: 0 });
    assert.match(act(s, cmd) || '', /needs 1/, `${sub}: empty`);
    s.encounter.meter = 4;
    assert.equal(act(s, cmd), null, `${sub}: fires`);
    assert.ok(meterNow(s) < 4, `${sub}: spent`);
    assert.equal(readyIn(s, id), 0, `${sub}: no cooldown`);
  }
});

test('Logic Bomb with Buffer goes off for its own numbers a point', () => {
  const s = start('demolitionist');
  s.encounter.meter = 5;
  const was = part(s, 'pulse').integrity;
  act(s, 'logic-bomb pulse');
  for (let i = 0; i < 3; i++) act(s, 'spike encryptor');
  assert.ok(was - part(s, 'pulse').integrity > 60, `${was - part(s, 'pulse').integrity}`);
});

// The talents the meters took the point out of, with their meter rules (data.mjs METER_TALENTS).
import { SUBS, METER_TALENTS } from './dist/data.mjs';
const give = (s, sub, id) => {
  const i = SUBS[sub].tiers.findIndex((row) => row.some((x) => x.id === id));
  const t = Array(SUBS[sub].tiers.length).fill(null); t[i] = SUBS[sub].tiers[i].findIndex((x) => x.id === id);
  s.loadout.tiers = { ...s.loadout.tiers, [sub]: t };
};
test('the meters swap in the eight talents\' meter rules', () => {
  for (const [id, rule] of Object.entries(METER_TALENTS)) assert.ok(Object.values(SUBS).some((x) => x.tiers.flat().some((n) => n.id === id && n.rule === rule)), id);
});
test('Hair Trigger leaves 1 Buffer behind; Node Pool adds 3 to each Converge helper', () => {
  const s = start('overclocker');
  give(s, 'overclocker', 'hair-trigger');
  s.encounter.meter = 4;
  s.loadout.equipped = { breaker: ['overload'] };
  assert.equal(act(s, 'overload pulse'), null);
  assert.equal(meterNow(s), 1);
  const h = start('herder'), plain = start('herder');
  give(h, 'herder', 'node-pool');
  h.loadout.equipped = plain.loadout.equipped = { operator: ['botnet'] };
  for (const x of [h, plain]) { x.encounter.helpers.push({ target: 'pulse', damage: 5, left: 1, sent: 0 }); x.encounter.meter = 1; act(x, 'converge encryptor'); }
  assert.ok(part(h, 'encryptor').integrity < part(plain, 'encryptor').integrity, 'Node Pool: more');
});
test('Flow Control leaves 2 Backpressure after Blowback; Retransmit fills 1 on a crit', () => {
  const s = start('warden');
  give(s, 'warden', 'flow-control');
  s.encounter.ledger = 20; s.encounter.meter = 3;
  act(s, 'blowback pulse');
  assert.equal(meterNow(s), 2);
  const r = start('warden');
  give(r, 'warden', 'retransmit');
  CONFIG.baseCrit = 100;
  try { act(r, 'spike pulse'); } finally { CONFIG.baseCrit = 0; }
  assert.ok(meterNow(r) >= 1);
});
test('Chain Letter fills 2 when a burning part breaks; Kill Chain fills 1 on a break', () => {
  const s = start('payload');
  give(s, 'payload', 'chain-letter');
  s.encounter.burns.push({ id: 'inject', target: 'pulse', damage: 5, grow: 0, left: 4, name: 'Inject', drain: 0 });
  part(s, 'pulse').integrity = 1;
  act(s, 'spike pulse');
  assert.ok(meterNow(s) >= 2);
  const k = start('phantom');
  give(k, 'phantom', 'kill-chain');
  part(k, 'pulse').integrity = 1;
  command(k, 'spike pulse');
  assert.ok(resolveCycle(k).some((e) => e.type === 'meter' && /Kill Chain/.test(e.message)), 'its point (the first hit\'s crit fills one too)');
});
