// What fights in a server's rooms (docs/servers.md 4, families.mjs): attack sets for the Ransomware, the Worm and the
// Ghostroot (and the later bodies' two each), each its own timing at the same pressure; the Trojan's Packages and
// Loader, a room body only; the Cryptominer's ramp, heat, burnout and vent and the Wiper's Wipe, families since the
// parts plan's P3, and the Botnet's Volley and the Logic Bomb's fuse (priority 3), whose rules run in any fight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, hooks, hit, part, livingParts, command, resolveCycle, attackers, readyIn, usable, active, alive, attackAmount, toIntent, intents, selectEncounter } from './dist/combat.mjs';
import { CONFIG, FAMILIES, ROOM_FAMILIES, ABILITIES, createVirus } from './dist/data.mjs';
import { seeded } from './dist/gear.mjs';
import * as FP from './dist/floorplan.mjs';
import { ATTACK_SETS, SET_SCALE, pressureOf, rollSet, applySet, BODY, fuseLeft } from './dist/families.mjs';
import { PARTS } from './dist/parts.mjs';
import { GENES } from './dist/genes.mjs';
import { OBJ } from './dist/objectives.mjs';

CONFIG.enemyCrit = 0; CONFIG.misses = false; CONFIG.baseCrit = 0;
let clock = Date.UTC(2026, 0, 1);
hooks.now = () => clock;
function roomFight({ family = 'ransomware', set = 'standard', cls = 'breaker', level = 10, author = 'tollgate' } = {}) {
  const s = fresh();
  s.rng = 99;
  FP.outfit(s, { cls, level, gearSeed: 2 });
  FP.startRooms(s, { seed: 5, kind: 'Mirror', size: 'medium', level });
  FP.connect(s);
  const R = s.rooms, room = FP.roomList(s).find((r) => r.kind === 'process');
  Object.assign(room, { family, set, pin: set, third: null, author });
  R.at = room.id; R.screen = null;
  FP.fight(s, room);
  s.run.integrity = s.run.max = 5000; R.fightFrom = 5000;
  s.encounter.hardened = 0;
  return s;
}
// A wild fight outside the rooms (no e.rooms): the family's rules travel with it. basic: a forced basic beside the
// signature (the Cooler); set: an attack set laid on as a room would.
function wildFight({ family, basic = null, set = null, cls = 'breaker', level = 20, genes = [] }) {
  const s = fresh();
  s.rng = 99;
  FP.outfit(s, { cls, level, gearSeed: 2 });
  s.run ||= { loc: 'sim', cwd: '/', pack: [], visited: ['/'] };
  selectEncounter(s, 'random', 5, { mode: 'run', room: '/sim', level, family, mutation: null, genes, ...(basic ? { basic } : {}), quiet: true });
  if (set) applySet(s.encounter.virus, set);
  command(s, 'engage');
  s.run.integrity = s.run.max = 5000;
  s.encounter.hardened = 0;
  return s;
}
const hold = (s, n = 1) => { for (let i = 0; i < n && active(s); i++) { command(s, 'hold'); resolveCycle(s); } };
const strike = (s, p, n) => hit(s, p, n, { pierce: true, server: true });

// ---------- attack sets ----------
test('every family has two or more attack sets, each with its own timing', () => {
  for (const fam of ['ransomware', 'worm', 'ghostroot', 'trojan', 'cryptominer', 'wiper']) {
    const sets = Object.entries(ATTACK_SETS[fam]);
    assert.ok(sets.length >= 2, fam);
    const sig = (x) => JSON.stringify(Object.entries(x.parts).map(([id, a]) => [id, a.first, a.interval, a.deliver, a.ramp, a.amount, a.mult, a.spawns]).concat([x.heat || 1]));
    assert.equal(new Set(sets.map(([, x]) => sig(x))).size, sets.length, `${fam}: no two sets alike`);
  }
  // The doc's table (4.1): Lockout leads with the Encryptor on cycle 2; Bloom replicates every 3 from 2; Ambush's Pulse
  // comes every 3 from 2.
  assert.deepEqual(ATTACK_SETS.ransomware.lockout.parts.encryptor, { interval: 4, first: 2 });
  assert.deepEqual(ATTACK_SETS.worm.bloom.parts.replicator, { interval: 3, first: 2 });
  assert.deepEqual(ATTACK_SETS.ghostroot.ambush.parts.pulse, { interval: 3, first: 2, mult: 0.75 });
});

test('a set changes the plan, not the difficulty: its pressure over 20 cycles is within 5% of its Standard\'s', () => {
  for (const [fam, sets] of Object.entries(ATTACK_SETS)) {
    const std = pressureOf(fam, Object.keys(sets)[0]);
    for (const id of Object.keys(sets)) {
      const p = pressureOf(fam, id) * SET_SCALE[fam][id];
      assert.ok(Math.abs(p / std - 1) <= 0.05, `${fam} ${id}: ${p} vs ${std}`);
    }
  }
  // On a built virus the scale is in its amounts: a Hammer's Surge hits harder than a Standard's, less often.
  const std = roomFight({ set: 'standard' }), ham = roomFight({ set: 'hammer' });
  assert.ok(part(ham, 'pulse').attack.amount > part(std, 'pulse').attack.amount);
  assert.ok(part(ham, 'pulse').attack.interval > part(std, 'pulse').attack.interval);
});

test('a room\'s set is fixed by the seed; a virus fights to its set, a cycle of jitter at most, never on cycle 1', () => {
  // Fixed by the server's seed.
  const a = FP.generate(21, { size: 'large', kind: 'Mailhub', level: 10, floor: 2, author: 'tollgate' }), b = FP.generate(21, { size: 'large', kind: 'Mailhub', level: 10, floor: 2, author: 'tollgate' });
  for (const id of Object.keys(a.rooms)) assert.equal(a.rooms[id].set, b.rooms[id].set);
  // Its timing, as written, and with the room's jitter.
  for (const fam of ['ransomware', 'worm', 'ghostroot']) for (const [id, set] of Object.entries(ATTACK_SETS[fam])) {
    const v = createVirus('random', 7, { family: fam, threat: 19, run: true, genes: [], mutation: null });
    applySet(v, id);
    for (const [pid, x] of Object.entries(set.parts)) { const p = v.parts.find((q) => q.id === pid); assert.equal(p.attack.interval, x.interval); assert.equal(p.attack.due, x.first, `${fam} ${id} ${pid}`); }
    for (let k = 0; k < 20; k++) {
      const w = createVirus('random', 7, { family: fam, threat: 19, run: true, genes: [], mutation: null });
      applySet(w, id, seeded(k + 1));
      for (const [pid, x] of Object.entries(set.parts)) { const due = w.parts.find((q) => q.id === pid).attack.due; assert.ok(Math.abs(due - x.first) <= 1 && due >= 2, `${fam} ${id}: ${due}`); }
    }
  }
  // Authors weight sets: TOLLGATE leans on Lockout and Hammer, NULL CHOIR on Lockstep.
  const count = (author) => { const r = seeded(77), n = {}; for (let i = 0; i < 3000; i++) { const id = rollSet('ransomware', author, r); n[id] = (n[id] || 0) + 1; } return n; };
  const tg = count('tollgate'), nc = count('nullchoir');
  assert.ok(tg.lockout > tg.lockstep && tg.hammer > tg.lockstep);
  assert.ok(nc.lockstep > nc.lockout);
});

test('the same family can be a different fight: two sets land their attacks on different cycles', () => {
  const landed = (set) => { const s = roomFight({ set }), out = []; for (let c = 1; c <= 12 && active(s); c++) { const first = s.serial; command(s, 'hold'); resolveCycle(s); for (const e of s.logs.filter((x) => x.id > first && ['server-hit', 'encrypt'].includes(x.type) && ['pulse', 'encryptor'].includes(x.source))) out.push(`${e.source}@${c}`); } return out.join(' '); };
  assert.notEqual(landed('standard'), landed('lockout'));
});

test('every fight is its own puzzle: the same room rolls its set and its first attacks fresh each respawn; a boss keeps its timing', () => {
  const s = fresh();
  s.rng = 99;
  FP.outfit(s, { cls: 'breaker', level: 10, gearSeed: 2 });
  FP.startRooms(s, { seed: 5, kind: 'Mirror', size: 'medium', level: 10 });
  FP.connect(s);
  const R = s.rooms, room = FP.roomList(s).find((r) => r.kind === 'process');
  Object.assign(room, { family: 'ransomware', third: null, author: 'tollgate' });
  const orders = new Set(), sets = new Set();
  for (let n = 0; n < 16; n++) {
    R.spawns[room.id] = n; R.at = room.id; R.screen = null;
    const f = FP.fightOf(s, room);
    FP.fight(s, room);
    const due = Object.fromEntries(s.encounter.virus.parts.filter((p) => p.attack).map((p) => [p.id, p.attack.due]));
    orders.add(due.encryptor < due.pulse ? 'encryptor first' : due.pulse < due.encryptor ? 'pulse first' : 'together');
    sets.add(s.encounter.virus.attackSet);
    assert.equal(s.encounter.virus.attackSet, f.set, 'the card names the set the fight brings');
    s.encounter = null;
  }
  assert.ok(orders.has('encryptor first') && orders.has('pulse first'), `the Encryptor leads some fights and the Pulse Node others: ${[...orders]}`);
  assert.ok(sets.size >= 2, 'more than one set over the respawns');
  // The Resident: the same timing every time.
  const core = FP.roomList(s).find((r) => r.kind === 'core'), dues = new Set();
  for (let n = 0; n < 4; n++) { R.spawns[core.id] = n; R.at = core.id; R.screen = null; FP.fight(s, core); dues.add(JSON.stringify(s.encounter.virus.parts.map((p) => p.attack?.due ?? null))); s.encounter = null; }
  assert.equal(dues.size, 1, 'a boss is learnable');
});

test('the Trojan stays a room body; the Cryptominer and the Wiper are families whose rules run in any fight', () => {
  assert.equal(FAMILIES.trojan, undefined); assert.ok(ROOM_FAMILIES.trojan);
  for (const id of ['cryptominer', 'wiper']) { assert.ok(FAMILIES[id].rules && FAMILIES[id].opens); assert.equal(ROOM_FAMILIES[id], undefined); }
  const s = wildFight({ family: 'cryptominer' });
  assert.ok(!s.encounter.rooms);
  hold(s, 3);
  assert.ok(s.encounter.virus.heat > 0, 'the Rig heats outside a room');
});

// ---------- the Trojan ----------
test('the Trojan: the Courier delivers Packages; while the Loader lives, any damage unpacks one into two Droppers', () => {
  const s = roomFight({ family: 'trojan', set: 'express' }), e = s.encounter, courier = part(s, 'courier');
  assert.ok(courier.deliver, 'the Courier delivers');
  assert.equal(courier.deliver.interval, 3);
  // The fight opens on a Package already delivered: it unpacks at the end of cycle 5, like one delivered as it opened.
  const opening = livingParts(s).filter((p) => p.pkg);
  assert.equal(opening.length, BODY.package.opening, 'one Package on the board from the start');
  assert.equal(opening[0].pkg.opensAt, BODY.package.opens);
  assert.ok(!opening[0].pkg.inert, 'live while the Loader stands');
  for (const b of opening) b.integrity = 0; // out of the way
  for (const p of attackers(s)) p.attack.due = 999;
  courier.deliver.due = e.cycle;
  hold(s);
  const box = livingParts(s).find((p) => p.pkg);
  assert.ok(box, 'a Package on the board');
  assert.equal(box.kind, 'fragment');
  assert.equal(box.ticks, undefined, 'Packages carry no ticks');
  assert.equal(box.pkg.opensAt, e.cycle - 1 + BODY.package.opens, 'it unpacks 5 cycles after delivery');
  // A hit on it, while the Loader lives: two Droppers.
  strike(s, box, 1);
  assert.equal(box.integrity, 0);
  const drops = livingParts(s).filter((p) => p.id.startsWith('dropper'));
  assert.equal(drops.length, 2);
  assert.ok(drops.every((d) => d.attack?.name === 'Spray' && d.attack.interval === 2));
  // Left alone, one unpacks on its own.
  courier.deliver.due = e.cycle;
  hold(s);
  const box2 = livingParts(s).find((p) => p.pkg);
  for (let i = 0; i < BODY.package.opens && !box2.unpacked; i++) hold(s);
  assert.ok(box2.unpacked, 'it unpacked on its own');
  // At most 3 on the board.
  for (const d of livingParts(s).filter((p) => p.id.startsWith('dropper'))) d.integrity = 0;
  const loader = part(s, 'loader');
  for (let i = 0; i < 4; i++) { courier.deliver.due = e.cycle; hold(s); for (const b of livingParts(s).filter((p) => p.pkg)) b.pkg.opensAt = 999; }
  assert.equal(livingParts(s).filter((p) => p.pkg).length, BODY.package.cap);
  // The Loader breaks: every Package breaks open at once for a Payload Box, and the Courier stops delivering.
  strike(s, loader, loader.integrity);
  assert.equal(livingParts(s).filter((p) => p.pkg).length, 0, 'no box left on the board');
  assert.ok(!livingParts(s).some((p) => p.id.startsWith('dropper')), 'no Droppers');
  assert.equal(s.logs.filter((x) => x.type === 'loot' && /Payload Box/.test(x.message)).length, BODY.package.cap);
  assert.ok(e.roomsLoot.credits >= BODY.package.cap * BODY.payload.credits[0]);
  assert.equal(courier.deliver, null, 'the Courier stops delivering');
});

test('the Trojan\'s ticks: the Courier\'s cancel a delivery due now, the Loader\'s delay the next by 2', () => {
  const s = roomFight({ family: 'trojan', set: 'freight' }), e = s.encounter, courier = part(s, 'courier'), loader = part(s, 'loader');
  for (const p of attackers(s)) p.attack.due = 999;
  courier.armor = 0; loader.armor = 0;
  courier.deliver.due = e.cycle;
  courier.integrity = Math.floor(courier.max / 2) + 2;
  strike(s, courier, 4);
  assert.equal(courier.deliver.due, e.cycle + courier.deliver.interval, 'the delivery is cancelled');
  const boxes = livingParts(s).filter((p) => p.pkg).length; // the one it opened on
  hold(s);
  assert.equal(livingParts(s).filter((p) => p.pkg).length, boxes, 'nothing delivered');
  const due = courier.deliver.due;
  loader.integrity = Math.floor(loader.max / 2) + 2;
  strike(s, loader, 4);
  assert.equal(courier.deliver.due, due + BODY.loader, 'the Loader\'s tick delays it 2 cycles');
});

test('the Trojan\'s Loader redeploys a broken Courier 4 cycles later at half its Integrity, as often as it breaks; break the Loader and it stays down', () => {
  const s = roomFight({ family: 'trojan', set: 'express' }), e = s.encounter, courier = part(s, 'courier'), loader = part(s, 'loader');
  for (const p of livingParts(s).filter((x) => x.pkg)) p.integrity = 0;
  for (const p of attackers(s)) p.attack.due = 999;
  const interval = courier.deliver.interval;
  strike(s, courier, courier.integrity);
  assert.equal(courier.integrity, 0);
  assert.equal(courier.redeployAt, e.cycle + BODY.redeploy.in, 'redeployed 4 cycles later');
  assert.ok(s.logs.some((x) => /will redeploy the Courier in 4 cycles/.test(x.message)));
  // Its countdown rides the Loader's row (the Courier has none while it's down).
  const chip = () => intents(s, 6).find((i) => i.effect === 'redeploy');
  assert.equal(chip()?.source, 'loader');
  assert.equal(chip().col, BODY.redeploy.in);
  hold(s, BODY.redeploy.in);
  assert.equal(courier.integrity, 0, 'still down through cycle +3');
  hold(s);
  assert.ok(courier.integrity > 0, 'back at the end of cycle +4, where its chip sat');
  assert.equal(courier.integrity, Math.round(courier.max * BODY.redeploy.at), 'at half its max');
  assert.equal(courier.armor, 0, 'bare: its ◆ patch back on the usual clock');
  assert.ok(courier.deliver && courier.deliver.interval === interval, 'delivering again');
  assert.ok(courier.attack.due > e.cycle && courier.attack.due < 900, 'its Drop on its clock again');
  // Again: it comes back as often as it breaks while the Loader stands.
  strike(s, courier, courier.integrity);
  assert.equal(courier.redeployAt, e.cycle + BODY.redeploy.in);
  // The Loader's tick, with the Courier down, delays the redeploy.
  loader.armor = 0; loader.integrity = Math.floor(loader.max / 2) + 2;
  strike(s, loader, 4);
  assert.equal(courier.redeployAt, e.cycle + BODY.redeploy.in + BODY.loader, 'the Loader\'s tick delays the redeploy 2 cycles');
  // Break the Loader: the Courier stays down, and the fight is won.
  strike(s, loader, loader.integrity);
  assert.equal(courier.redeployAt, null);
  hold(s, BODY.redeploy.in + 3);
  assert.equal(courier.integrity, 0, 'the Courier stays down');
  assert.ok(!livingParts(s).some((p) => p.pkg), 'no box left');
});

test('a part that comes back in the same fight pays research for its first break only: a redeployed Courier, a rebooted Mirror twin; a cut still counts', async () => {
  const { partResearch, gainResearch } = await import('./dist/research.mjs');
  const s = roomFight({ family: 'trojan', set: 'express' }), v = s.encounter.virus, courier = part(s, 'courier');
  for (const p of livingParts(s).filter((x) => x.pkg)) p.integrity = 0;
  for (const p of attackers(s)) p.attack.due = 999;
  const r0 = partResearch(s, v, courier);
  strike(s, courier, courier.integrity);
  assert.equal(partResearch(s, v, courier), r0 + 1, 'the first break');
  hold(s, BODY.redeploy.in + 1);
  assert.ok(courier.integrity > 0, 'redeployed');
  strike(s, courier, courier.integrity);
  hold(s, BODY.redeploy.in + 1);
  strike(s, courier, courier.integrity);
  assert.equal(partResearch(s, v, courier), r0 + 1, 'breaking it again pays nothing');
  gainResearch(s, v, courier, 'cut');
  assert.equal(partResearch(s, v, courier), r0 + 2, 'a cut on it still counts');
  // A Mirror's twin, rebooted: the same.
  const was = PARTS.weight.twin; PARTS.weight.twin = 1; // a boss's only now (parts.mjs): built here as a room's third
  try { checkTwin(roomFightThird('worm', 'twin'), partResearch); } finally { PARTS.weight.twin = was; }
});
function roomFightThird(family, third) {
  const s = fresh();
  s.rng = 99;
  FP.outfit(s, { cls: 'breaker', level: 10, gearSeed: 2 });
  FP.startRooms(s, { seed: 5, kind: 'Mirror', size: 'medium', level: 10 });
  FP.connect(s);
  const R = s.rooms, room = FP.roomList(s).find((r) => r.kind === 'process');
  Object.assign(room, { family, set: 'standard', pin: 'standard', third, author: 'swarmline' });
  R.at = room.id; R.screen = null;
  const share = OBJ.share; OBJ.share = 0; // an objective keeps a lever third out
  FP.fight(s, room);
  OBJ.share = share;
  s.run.integrity = s.run.max = 5000;
  return s;
}
function checkTwin(s, partResearch) {
  const v = s.encounter.virus, rep = part(s, 'replicator');
  assert.ok(v.parts.some((p) => p.twin), 'a Mirror on the board');
  for (const p of attackers(s)) p.attack.due = 999;
  const r0 = partResearch(s, v, rep);
  strike(s, rep, rep.integrity);
  assert.ok(rep.rebootAt, 'rebooting');
  hold(s, 4);
  assert.ok(rep.integrity > 0, 'rebooted');
  strike(s, rep, rep.integrity);
  assert.equal(partResearch(s, v, rep), r0 + 1, 'one break\'s research, not two');
}

test('a Courier broken after its Loader stays down; the opening Package breaks open with the Loader', () => {
  const s = roomFight({ family: 'trojan', set: 'freight' }), courier = part(s, 'courier'), loader = part(s, 'loader');
  for (const p of attackers(s)) p.attack.due = 999;
  const box = livingParts(s).find((p) => p.pkg);
  strike(s, loader, loader.integrity);
  assert.ok(!alive(box) && !livingParts(s).some((p) => p.id.startsWith('dropper')), 'broken open, no Droppers');
  strike(s, courier, courier.integrity);
  assert.equal(courier.redeployAt ?? null, null, 'no redeploy without the Loader');
});

// ---------- the Cryptominer ----------
test('the Cryptominer: its Hash ramps, its heat climbs, and at 100 it overheats and burns itself out', () => {
  const s = roomFight({ family: 'cryptominer', set: 'cold' }), e = s.encounter, v = e.virus, rig = part(s, 'rig');
  s.run.integrity = 5000;
  const a = rig.attack, first = s.serial;
  hold(s, 6);
  const hashes = s.logs.filter((x) => x.id > first && x.type === 'server-hit' && x.source === 'rig').map((x) => x.amount);
  assert.ok(hashes.length >= 2);
  assert.ok(hashes[1] > hashes[0], `it ramps: ${hashes}`);
  assert.equal(v.heat, Math.round(BODY.heat.cooled * ATTACK_SETS.cryptominer.cold.heat) * 6, 'heat a cycle while the Cooler lives');
  for (let i = 0; i < 20 && !v.overheated; i++) hold(s);
  assert.ok(v.overheated, 'it overheats');
  assert.ok(e.cycle >= 11 && e.cycle <= 15, `a cold rig burns out around cycle 13 (${e.cycle})`);
  assert.equal(a.due, 999, 'it stops hashing');
  const was = rig.integrity;
  hold(s);
  assert.ok(rig.integrity <= was - Math.round(rig.max * BODY.heat.burn) + 1, 'it burns itself');
  // Past its last tick, its Blowout sits on its row on the cycle it burns out, and lands on you then.
  assert.ok(!intents(s, 20).some((i) => i.effect === 'blowout'), 'a tick left: it vents first');
  for (const t of rig.ticks || []) t.spent = true;
  const blow = intents(s, 20).find((i) => i.effect === 'blowout');
  assert.ok(blow && blow.amount === Math.round(a.amount * BODY.heat.blow), 'a Blowout on the board');
  const me = s.run.integrity;
  hold(s, blow.col + 1);
  assert.ok(!alive(rig), 'burnt out');
  assert.ok(s.logs.some((x) => x.atk === 'Blowout' && x.amount > 0), 'it blows');
  assert.ok(s.run.integrity < me);
  // Broken by you first, it doesn't blow.
  const b = roomFight({ family: 'cryptominer', set: 'hot' }), br = part(b, 'rig');
  b.run.integrity = 5000;
  for (let i = 0; i < 20 && !b.encounter.virus.overheated; i++) hold(b);
  strike(b, br, br.integrity);
  hold(b);
  assert.ok(!b.logs.some((x) => x.atk === 'Blowout'), 'no Blowout when you break it');
  // A hot rig burns out sooner, and a broken Cooler heats it faster and makes every Hash 50% harder.
  const h = roomFight({ family: 'cryptominer', set: 'hot' });
  for (let i = 0; i < 20 && !h.encounter.virus.overheated; i++) hold(h);
  assert.ok(h.encounter.cycle <= 9, `a hot rig around cycle 8 (${h.encounter.cycle})`);
  const c = wildFight({ family: 'cryptominer', basic: 'cooler', set: 'cold' }), amt = part(c, 'rig').attack.amount;
  strike(c, part(c, 'cooler'), 999);
  assert.equal(part(c, 'rig').attack.amount, Math.round(amt * BODY.heat.hard));
  hold(c);
  assert.equal(c.encounter.virus.heat, Math.round(BODY.heat.hot * ATTACK_SETS.cryptominer.cold.heat));
});

test('the Cryptominer\'s ticks vent it: ramp and heat back to nothing, and an overheated rig hashes again', () => {
  const s = roomFight({ family: 'cryptominer', set: 'hot' }), e = s.encounter, v = e.virus, rig = part(s, 'rig');
  hold(s, 4);
  assert.ok(rig.attack.step > 0 && v.heat > 0);
  rig.armor = 0;
  rig.integrity = Math.floor(rig.max / 2) + 2;
  strike(s, rig, 4);
  assert.equal(rig.attack.step, 0, 'ramp back to 4');
  assert.equal(v.heat, 0, 'heat back to 0');
  assert.ok(s.logs.some((x) => x.type === 'cut' && x.vent));
  for (let i = 0; i < 20 && !v.overheated; i++) hold(s);
  rig.integrity = Math.floor(rig.max / 4) + 2;
  strike(s, rig, 4);
  assert.equal(v.overheated, false);
  assert.ok(rig.attack.due < 900, 'hashing again');
});

test('the Cryptominer\'s Cooler: one carrying the Surge keeps it when the Rig breaks; one with none takes over its Hash, climb and heat, uncooled', () => {
  // Beside the Rig a rolled Cooler carries the family's Surge (parts.mjs PARTS.steadyCarry), and keeps it.
  const k = wildFight({ family: 'cryptominer', basic: 'cooler' });
  assert.equal(part(k, 'cooler').attack?.name, 'Surge');
  strike(k, part(k, 'rig'), part(k, 'rig').integrity);
  assert.equal(part(k, 'cooler').attack?.name, 'Surge', 'it keeps its Surge');
  hold(k, 2);
  assert.equal(k.encounter.virus.heat || 0, 0, 'and never heats');
  // With no Surge to carry, it takes the Hash over.
  const was = PARTS.steadyCarry;
  PARTS.steadyCarry = false;
  let s;
  try { s = wildFight({ family: 'cryptominer', basic: 'cooler', set: 'cold' }); } finally { PARTS.steadyCarry = was; }
  const e = s.encounter, v = e.virus, rig = part(s, 'rig'), cooler = part(s, 'cooler');
  s.run.integrity = 5000;
  hold(s, 4);
  assert.equal(cooler.attack, null, 'no attack of its own while the Rig stands');
  const step = rig.attack.step, heat = v.heat;
  strike(s, rig, rig.integrity);
  assert.equal(cooler.attack?.name, 'Hash', 'it takes the Hash');
  assert.equal(cooler.attack.step, step, 'with the climb the Rig had');
  assert.ok(s.logs.some((x) => x.type === 'reroute' && x.fallback && /Cooler takes over the Rig's Hash/.test(x.message)));
  hold(s);
  assert.equal(v.heat, heat + Math.round(BODY.heat.hot * ATTACK_SETS.cryptominer.cold.heat), 'uncooled: 25 a cycle');
  const first = s.serial;
  hold(s, 2);
  assert.ok(s.logs.some((x) => x.id > first && x.type === 'server-hit' && x.source === 'cooler'), 'it hashes you');
  for (let i = 0; i < 10 && !v.overheated; i++) hold(s);
  assert.ok(v.overheated, 'and cooks: it overheats');
  assert.equal(cooler.attack.due, 999, 'it stops hashing');
  // Its ticks vent it, as the Rig's did.
  assert.equal(hooks.tickVerb(s, cooler), 'vent');
});

// ---------- the Wiper ----------
test('the Wiper: a Targeted Wipe takes your strongest ready key for 3 cycles; never key 1 or SIGINT', () => {
  const s = roomFight({ family: 'wiper', set: 'targeted' }), e = s.encounter, deg = part(s, 'degausser');
  for (const p of attackers(s)) p.attack.due = 999;
  deg.attack.due = e.cycle;
  const ready = usable(s).filter((id) => !['spike', 'sigint'].includes(id) && readyIn(s, id) === 0);
  const strongest = ready.sort((a, b) => (ABILITIES[b].damage || 0) - (ABILITIES[a].damage || 0) || (ABILITIES[b].cooldown || 0) - (ABILITIES[a].cooldown || 0))[0];
  hold(s);
  assert.ok(e.wiped?.[strongest] >= e.cycle, `${strongest} wiped`);
  assert.equal(e.wiped[strongest], e.cycle - 1 + 3);
  assert.ok(toIntent(s, `${strongest} ${livingParts(s)[0].id}`).error, 'it can\'t be pressed');
  assert.ok(!e.wiped.spike && !e.wiped.sigint);
  hold(s, 3);
  assert.ok(!(e.wiped[strongest] >= e.cycle), 'back after 3 cycles');
});

test('the Wiper: a Rolling Wipe takes the key you used last, and its cooldown stands still; the Degausser\'s tick cancels a Wipe', () => {
  const s = roomFight({ family: 'wiper', set: 'rolling' }), e = s.encounter, deg = part(s, 'degausser');
  for (const p of attackers(s)) p.attack.due = 999;
  const key = usable(s).find((id) => !['spike', 'sigint'].includes(id) && ABILITIES[id].cooldown >= 3 && !toIntent(s, `${id} pulse`).error);
  command(s, `${key} pulse`); resolveCycle(s);
  const left = readyIn(s, key);
  assert.ok(left > 0, 'cooling');
  deg.attack.due = e.cycle;
  hold(s);
  assert.ok(e.wiped?.[key] >= e.cycle, `${key}, the key used last, is wiped`);
  assert.equal(readyIn(s, key), left - 1 + 2, 'its cooldown stood still for the 2 cycles');
  // The tick: the Wipe due now is cancelled.
  const t = roomFight({ family: 'wiper', set: 'targeted' }), te = t.encounter, d2 = part(t, 'degausser');
  for (const p of attackers(t)) p.attack.due = 999;
  d2.armor = 0; d2.attack.due = te.cycle;
  d2.integrity = Math.floor(d2.max / 2) + 2;
  strike(t, d2, 4);
  hold(t);
  assert.ok(!Object.keys(te.wiped || {}).length, 'no Wipe');
});

// ---------- the P3 families' levers ----------
test('the Twin Rig shares the Rig\'s heat; break one while the other stands and the other takes its climb on top of its own', () => {
  const s = wildFight({ family: 'cryptominer', level: 12, genes: ['twinrig'] });
  const rig = part(s, 'rig'), twin = part(s, 'twinrig');
  assert.ok(twin?.twinrig && GENES.twinrig.lever === 'together');
  hold(s, 4);
  const heat = s.encounter.virus.heat, steps = (rig.attack.step || 0) + (twin.attack.step || 0);
  assert.ok(heat > 0, 'one heat gauge');
  assert.equal(hooks.tickVerb(s, twin), 'vent', 'its ticks vent it too');
  strike(s, rig, rig.integrity);
  assert.equal(twin.attack.step, steps + BODY.twin, 'it takes the climb, and one step more');
  assert.ok(s.logs.some((x) => x.twin && /takes the Rig's climb/.test(x.message)));
  assert.equal(s.encounter.virus.heat, heat, 'the heat stays where it was');
});

test('the Recycle Bin holds the key the Wipe took; cross one of its ticks and the key comes back, ready', () => {
  const s = wildFight({ family: 'wiper', level: 22, genes: ['recyclebin'] });
  const e = s.encounter, bin = part(s, 'recyclebin'), deg = part(s, 'degausser');
  assert.ok(bin?.bin && GENES.recyclebin.lever);
  for (const p of attackers(s)) p.attack.due = 999;
  deg.attack.due = e.cycle;
  hold(s);
  const id = bin.binHeld?.id;
  assert.ok(id && e.wiped[id] >= e.cycle, `${id} wiped and held`);
  assert.equal(hooks.tickVerb(s, bin), 'restore');
  bin.armor = 0;
  strike(s, bin, bin.integrity - Math.floor(bin.max / 2) + 1);
  assert.ok(!(e.wiped[id] >= e.cycle), 'back on the bar');
  assert.equal(readyIn(s, id), 0, 'ready, as it was');
  assert.equal(bin.binHeld, null);
  assert.ok(s.logs.some((x) => x.restore));
});

// ---------- priority 3: the Botnet and the Logic Bomb ----------
test('the Botnet: the C&C\'s Volley is its standing Zombies\' shares; the last Zombie down pays 1.5 until the C&C raises one', () => {
  const s = wildFight({ family: 'botnet', level: 20 });
  const c = part(s, 'cnc'), zs = livingParts(s).filter((p) => p.zombie);
  assert.equal(zs.length, 7, 'seven from level 15');
  assert.ok(zs.every((z) => !z.attack && !z.ticks && !z.armor));
  assert.equal(c.armor, 2);
  const full = attackAmount(c);
  strike(s, zs[0], zs[0].integrity);
  assert.equal(attackAmount(c), Math.round((full * 6) / 7), 'one share less');
  for (const z of zs.slice(1)) strike(s, z, z.integrity);
  assert.equal(s.encounter.virus.pays, BODY.botnet.farm);
  assert.equal(c.raiseAt, s.encounter.cycle + BODY.botnet.raise);
  assert.ok(intents(s, 6).some((i) => i.effect === 'raise' && i.source === 'cnc' && i.col === BODY.botnet.raise));
  assert.ok(active(s), 'the rest still stand');
  for (const p of attackers(s)) if (p !== c) p.attack.due = 999;
  s.run.integrity = 5000;
  hold(s, BODY.botnet.raise + 1);
  assert.equal(livingParts(s).filter((p) => p.zombie).length, 1, 'a Zombie raised');
  assert.equal(s.encounter.virus.pays, undefined, 'back to 1×');
  assert.ok(c.attack.due < 900, 'the Volley fires again');
});

test('the Botnet: break the C&C with a Zombie standing and everything scatters: the fight ends, paying 0.6', () => {
  const s = wildFight({ family: 'botnet', level: 12 });
  assert.equal(livingParts(s).filter((p) => p.zombie).length, 6);
  const c = part(s, 'cnc');
  c.armor = 0;
  command(s, 'spike cnc'); c.integrity = 1; resolveCycle(s);
  if (alive(c)) strike(s, c, c.integrity);
  assert.equal(livingParts(s).length, 0);
  assert.equal(s.encounter.virus.pays, BODY.botnet.end);
  assert.ok(s.logs.some((x) => x.scatter));
});

test('the Logic Bomb\'s Contact fuse counts your commands\' hits on the Payload (◆ too), not burns; at 0 it detonates and is gone', () => {
  const s = wildFight({ family: 'logicbomb', level: 14 });
  const e = s.encounter, p = part(s, 'payload'), max = s.run.max;
  assert.equal(p.armor, 2, '◆2 from level 10');
  assert.equal(hooks.tickVerb(s, p), 'fuse');
  p.integrity = p.max = 100000; // no tick crossed
  hit(s, p, 5, { mine: true, dot: true });
  assert.equal(fuseLeft(e.virus, p), 8, 'a burn burns nothing');
  hit(s, p, 5, { mine: true });
  assert.equal(fuseLeft(e.virus, p), 7, 'a hit on ◆ counts');
  for (let n = 0; n < 6; n++) hit(s, p, 1, { mine: true, pierce: true });
  assert.equal(fuseLeft(e.virus, p), 1);
  hit(s, p, 1, { mine: true, pierce: true });
  assert.ok(p.detonated && !alive(p) && p.loot === null);
  assert.ok(max - s.run.integrity > max * (BODY.fuse.blast - 0.05), 'about 35% of your max (Block takes its bit)');
  assert.ok(active(s) && alive(part(s, 'pulse')), 'the fight goes on against the Trigger');
});

test('the Logic Bomb\'s Timed fuse counts every hit and winds back up a cycle; a tick on the Payload burns 2 and cancels nothing', () => {
  const s = wildFight({ family: 'logicbomb', level: 14, set: 'timed' });
  const e = s.encounter, p = part(s, 'payload');
  p.armor = 0;
  p.max *= 100; p.integrity = p.max;
  hit(s, p, 1, { mine: true, dot: true });
  hit(s, p, 1, { mine: true, src: 'helper', by: 'Helper', dot: true });
  assert.equal(fuseLeft(e.virus, p), 4);
  hold(s);
  assert.equal(fuseLeft(e.virus, p), 5, 'wound back 1');
  for (const x of attackers(s)) x.attack.due = 999;
  strike(s, p, p.integrity - Math.floor(p.max * 0.5) + 1);
  assert.equal(fuseLeft(e.virus, p), 3, 'a tick burns 2');
  assert.ok(!s.logs.some((x) => x.type === 'cut' && x.target === 'payload'));
});

// ---------- Adware ----------
test('Adware: the Spawner spawns while it lives, a Sponsor, a Banner and a Splash in turn, one of each at most; the first 4 broken pay', () => {
  const s = roomFight({ family: 'adware', level: 8 }), e = s.encounter, v = e.virus, pop = part(s, 'popup'), sp = part(s, 'spawner');
  const ads = () => livingParts(s).filter((p) => p.ad), kinds = () => ads().map((p) => p.ad).sort();
  assert.deepEqual(kinds(), ['sponsor'], 'a Sponsor when it opens');
  assert.equal(ads()[0].attack, null, 'an Ad never attacks');
  const base = pop.attack.amount, k = Math.max(1, Math.round(base * BODY.ad.boost));
  assert.equal(attackAmount(pop), base + k, 'a Sponsor lifts the Pop');
  pop.attack.due = 999;
  // The Spawner's row names what comes: Banner, then Splash, then capped.
  const row = intents(s, 12).filter((i) => i.source === 'spawner').map((i) => i.effect === 'adcap' ? 'capped' : i.ad);
  assert.deepEqual(row.slice(0, 3), ['banner', 'splash', 'capped']);
  for (let i = 0; i < 2; i++) { sp.deliver.due = e.cycle; hold(s); }
  assert.deepEqual(kinds(), ['banner', 'splash', 'sponsor'], 'one of each');
  sp.deliver.due = e.cycle; hold(s);
  assert.equal(ads().length, 3, 'capped at one of each');
  // A Banner halves what the other parts take, never itself.
  const banner = ads().find((p) => p.ad === 'banner'), hp = sp.integrity;
  hit(s, sp, 20, { server: true, pierce: true });
  assert.equal(hp - sp.integrity, 10, 'the Spawner takes half');
  const bhp = banner.integrity; hit(s, banner, 4, { server: true, pierce: true });
  assert.equal(bhp - banner.integrity, 4, 'the Banner takes its own whole');
  // A Splash sets the Pop to its flat number; the board shows =N in the Pop's column.
  pop.attack.due = e.cycle + 1;
  assert.ok(intents(s, 4).some((i) => i.effect === 'adflat' && i.amount === BODY.ad.flat * base && i.col === 1));
  e.shield = 0;
  hold(s, 2);
  const landed = s.logs.filter((x) => x.type === 'server-hit' && x.source === 'popup').pop();
  assert.equal(landed?.amount, Math.round(base * BODY.ad.flat), 'the Pop lands at the Splash number');
  // Break the Ads: the first 4 pay BODY.ad.credits each, the rest nothing; the Spawner keeps spawning.
  pop.attack.due = 999;
  for (let round = 0; round < 3; round++) {
    for (const a of ads()) strike(s, a, a.integrity + 5);
    sp.deliver.due = e.cycle; hold(s);
  }
  assert.equal(v.adsPaid, BODY.ad.pays); assert.equal(e.roomsLoot?.credits, BODY.ad.pays * BODY.ad.credits, 'only the first 4 pay');
  e.cycle = 30; for (const a of ads()) strike(s, a, a.integrity + 5);
  sp.deliver.due = e.cycle; hold(s);
  assert.equal(ads().length, 1, 'still spawning late in the fight');
  // Break the Spawner: no more Ads.
  strike(s, sp, sp.integrity + 5); for (const a of ads()) strike(s, a, a.integrity + 5);
  hold(s, 4);
  assert.equal(ads().length, 0, 'no Ad once the Spawner is down');
  assert.equal(attackAmount(pop), base, 'the Pop back to its own');
});
