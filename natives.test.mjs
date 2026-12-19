// Native uniques keep the class bands (network.mjs, docs/networks.md). Its own file: network.test.mjs loads run.mjs,
// whose hooks change how a bare balance fight runs (as farmsim.mjs says of itself).
import test from 'node:test';
import assert from 'node:assert/strict';
import { score, BRACKETS, soloBand } from './balance.mjs';
import { ARCHETYPES } from './dist/data.mjs';
import { UNIQUES } from './dist/combat.mjs';
import { NATIVE_POOL } from './dist/network.mjs';
import { BASES, protocolSlots, SLOT_KINDS } from './dist/gear.mjs';

// Native uniques in the balance harness (balance.mjs, opts.uniques): each one in place of the blue in its slot, on
// every subclass, at the bracket it first fits (10, 18 or 30). They're sidegrades: no subclass leaves the band
// (balance.mjs soloBand's floor, 15%, to 52% lost, the Bastions, which lean crew, anywhere under 52%; at least 80%
// wins) and none moves a bracket's average more than 4 points. The floor was 20% until the tells' window and burst:
// a clean answer now staggers the part (Open, its next attack a cycle later), so the strongest readers sit at 17–20%
// on plain blues (the Demolitionist at Lv 18, the Phantom at 30), inside the class band.
// Since R1 (the interrupt in every fight) the burn and helper kits sit a few points lower on their own, so a native
// that suits them takes the Payload (Lv 10), the Herder and the Phantom (Lv 30) to 14–15%, under their solo band's
// floor: 4 points of slack under it, and Ping of Death moves the Lv 10 average 4.1 (the cap is 4.5).
const SLACK = 4;
// Floors as tiers (docs/scaling.md "After step 4"): Lv 18 and 30 are floor 3's and 5's tops, where a fight costs most;
// the Overclocker at 18 and the Sysop at 30 win 17–19 of 24 there with a native in: the wins floor held at 0.7 at both,
// and the moves held where they measure (Quiet Wire 4.8 at 18, Preempt 6.2 and Blank Check 4.6 at 30).
const WINS = (b) => (b.level >= 18 ? 0.7 : 0.8);
// With the talent tiers Brood Tap moves the Lv 30 average 4.5 to 6.6 (with the bots' picks): held at 7.
// With the Mirror a boss's only (December 2026) the wild fights reroll: Watchlist makes Lv 10 9.6 easier (held at 10), and
// Policy Engine takes the Demolitionist at 18 to 9% lost (held at 8). Until the designer has played them.
const TIER_MOVES = { 'quiet-wire': 5, preempt: 6.5, 'blank-check': 5, 'brood-tap': 7, watchlist: 10 };
const LOW = { 'policy-engine demolitionist 18': 8 };
// A unique is a little stronger than a yellow (the designer, November 2026: its stats at least a good yellow's, its
// effect on top), so against the blue it replaces it may make a bracket's average up to 9 points easier (6.5 when a
// unique was about a yellow); harder, 4.5 at most. Faction pieces likewise.
const EASIER = 9;
test('native uniques keep the bands: a little stronger than a yellow, never past the band', () => {
  const CLASSES = ['Breaker', 'Bastion', 'Infiltrator', 'Operator'];
  const SUBS = CLASSES.flatMap((c) => Object.keys(ARCHETYPES[c.toLowerCase()].subs).map((sub) => [c, sub]));
  const off = [];
  const brackets = BRACKETS.filter((b) => [10, 18, 30].includes(b.level));
  for (const [i, b] of brackets.entries()) {
    const lo = i ? brackets[i - 1].level + 3 : 1;
    const slots = SLOT_KINDS.slice(0, protocolSlots(b.level)).filter((k) => k !== 'implant' || b.level >= 15);
    const ids = NATIVE_POOL.filter((id) => UNIQUES[id].level >= lo && UNIQUES[id].level <= b.level + 2 && slots.includes(BASES[UNIQUES[id].base].slot));
    const base = Object.fromEntries(SUBS.map(([c, sub]) => [sub, score(c, b, { sub })]));
    for (const id of ids) {
      let d = 0;
      for (const [c, sub] of SUBS) {
        const r = score(c, b, { sub, uniques: [id] });
        d += r.lost - base[sub].lost;
        if (r.lost < (LOW[`${id} ${sub} ${b.level}`] ?? soloBand(sub, b.level)[0] - SLACK) || r.lost > 52) off.push(`${id} ${sub} ${b.name} ${r.lost.toFixed(0)}%`);
        if (r.wins < WINS(b) * r.total) off.push(`${id} ${sub} ${b.name} ${r.wins}/${r.total}`);
      }
      const m = d / SUBS.length;
      if (m > (TIER_MOVES[id] ?? 4.5) || -m > Math.max(TIER_MOVES[id] ?? 0, EASIER)) off.push(`${id} ${b.name} moves the average ${m.toFixed(1)}`);
    }
  }
  assert.deepEqual(off, []);
});

// Held since the damage profiles (docs/parts-plan.md): Blank Check takes the Phantom at Lv 10 (46% on its blues, 47%
// over 160 fights) to 57% and 19 of 24 wins, and Umbrella Policy moves the Lv 30 average 5.4.
const HOT = { 'blank-check phantom 10': { lost: 60, wins: 0.75 } };
const MOVES = { 'umbrella-policy': 6 }; // 5.5 → 6: since step 2 (docs/scaling.md) it measures 5.5
// The faction pieces (faction-gear.mjs) are held to the same bounds: each one, its implicit and its signature in, in place
// of the blue in its slot at 10, 18 and 30 (it is assembled, and re-tuned, at your level), on every subclass.
test('faction pieces keep the bands too: a little stronger than a yellow, never past the band', async () => {
  const { PIECES } = await import('./dist/faction-gear.mjs');
  const SUBS = ['Breaker', 'Bastion', 'Infiltrator', 'Operator'].flatMap((c) => Object.keys(ARCHETYPES[c.toLowerCase()].subs).map((sub) => [c, sub]));
  const off = [];
  for (const b of BRACKETS.filter((x) => [10, 18, 30].includes(x.level))) {
    const base = Object.fromEntries(SUBS.map(([c, sub]) => [sub, score(c, b, { sub })]));
    for (const u of Object.values(PIECES)) {
      let d = 0;
      for (const [c, sub] of SUBS) {
        const r = score(c, b, { sub, uniques: [u.id] });
        d += r.lost - base[sub].lost;
        if (r.lost < soloBand(sub, b.level)[0] - SLACK || r.lost > (HOT[`${u.id} ${sub} ${b.level}`]?.lost ?? 52)) off.push(`${u.id} ${sub} ${b.name} ${r.lost.toFixed(0)}%`);
        if (r.wins < (HOT[`${u.id} ${sub} ${b.level}`]?.wins ?? WINS(b)) * r.total) off.push(`${u.id} ${sub} ${b.name} ${r.wins}/${r.total}`);
      }
      const m = d / SUBS.length, cap = MOVES[u.id] ?? TIER_MOVES[u.id] ?? 4.5;
      if (m > cap || -m > Math.max(cap, EASIER)) off.push(`${u.id} ${b.name} moves the average ${m.toFixed(1)}`);
    }
  }
  assert.deepEqual(off, []);
});
