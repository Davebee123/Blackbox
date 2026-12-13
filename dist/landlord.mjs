// The Landlord (December 2026; docs/solo-bosses.md "The Landlord, on one bar"), on test against the Resident in acts. It is
// one bar, with no acts, rounds or tells. Each part carries its own rule, and breaking it ends that rule. Each has
// ticks at 75%, 50% and 25% (BOSSES.landlord.ticks), and a cut on each does something of its own (interrupt.mjs cancelAttack).
//
//   Collector ♛  Collection every 5 cycles, bigger by a share of your max for the share of its board you've dealt
//                (heals don't take it back). Cut: it misses, as any cut.
//   Super        Fix-up every 4 cycles: the most hurt other part gets a share of its max back. Cut: the Collector takes
//                that much instead.
//   Memory Leak  Bloat every 2 cycles, a step harder each time it lands. Cut: patched, back to its first size.
import { emit, livingParts, hit, defender } from './combat.mjs';

export const LANDLORD = { collect: 0.25, most: 1.5, heal: 0.12 }; // collect: the Collection's growth at a full board dealt, of your max (most: the cap on that share); heal: a Fix-up, of its target's max
export const isLandlord = (v) => v?.boss === 'landlord';
const role = (s, r) => livingParts(s).find((p) => p.role === r) || null;

// The share of its board you've dealt (heals don't take it back), up to LANDLORD.most.
export function dealtShare(s) {
  const v = s.encounter.virus, d = Object.values(v.dealt || {}).reduce((a, b) => a + b, 0);
  v.boardMax ||= v.parts.reduce((n, p) => n + (p.kind === 'fragment' ? 0 : p.max), 0);
  return Math.min(LANDLORD.most, d / Math.max(1, v.boardMax));
}
// The part a Fix-up goes to: the most hurt other part (null: none hurt).
export const repairTarget = (s, p) => livingParts(s).filter((x) => x !== p && x.kind !== 'fragment' && x.integrity < x.max).sort((a, b) => a.integrity / a.max - b.integrity / b.max)[0] || null;

// The Collection's size and the Fix-up's, now (combat.mjs liftOf: before a landing and the board's chips).
export function landlordLift(s) {
  const v = s.encounter?.virus;
  if (!isLandlord(v)) return;
  const c = role(s, 'collector'), r = role(s, 'repairs');
  if (c?.attack) c.attack.lift = Math.round((defender(s)?.max || 0) * LANDLORD.collect * dealtShare(s));
  if (r?.attack) { const t = repairTarget(s, r) || c || r; r.attack.amount = Math.max(1, Math.round(t.max * LANDLORD.heal)); }
}

// A Landlord part's move is cut (interrupt.mjs cancelAttack): the Memory Leak is patched, a cut Fix-up lands on the Collector.
export function landlordCut(s, p) {
  if (!isLandlord(s.encounter?.virus) || !p.attack) return;
  if (p.role === 'leak') {
    const was = p.attack.step || 0;
    p.attack.step = 0;
    emit(s, 'status', was ? `PATCHED. The ${p.name}'s ${p.attack.name} is back to its first size.` : `PATCHED. The ${p.name}'s ${p.attack.name} stays at its first size.`, { target: p.id, patched: true });
  } else if (p.role === 'repairs') {
    const c = role(s, 'collector');
    if (!c) return;
    const n = p.attack.amount, r = hit(s, c, n, { by: p.name, server: true, flat: true, pierce: true, noHook: true });
    emit(s, 'status', `MISAPPLIED. The cut ${p.attack.name} hits the ${c.name}: −${r?.dealt ?? n}.`, { target: c.id, misapplied: true, amount: r?.dealt ?? n });
  }
}

// The planner, read only (planner.mjs leverNow): the Super first (it undoes the rest), then the Memory Leak.
export const landlordFirst = (s) => (isLandlord(s.encounter?.virus) ? role(s, 'repairs') || role(s, 'leak') : null);
