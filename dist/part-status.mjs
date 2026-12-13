// A part's statuses on its row (view.mjs boardMarkup): what you put on it, each a 20px chip under its bar, its glyph
// in the middle and the cycles left on its corner. The name, kind and rule live in the tooltip (docs/style-guide.md §2).
// Teal is yours; a burn stays orange and a helper violet, as everywhere else. A chip keeps its .pmark.m-<id> class:
// a status landing floats its word off it (app.js markFx) and a status cashing in starts there (abilityfx.mjs).
import { glyph } from './glyphs.mjs';
import { ABILITIES, TELL } from './data.mjs';
import { scaled } from './combat.mjs';
import { answerLine } from './fightread.mjs';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pc = (x) => Math.round(x * 100);
const A = (id) => ABILITIES[id] || {};
const until = (k) => (p, e) => (p[k] >= e.cycle ? p[k] - e.cycle + 1 : 0);
const held = (k) => (p, e) => (p[k]?.until >= e.cycle ? p[k].until - e.cycle + 1 : 0);

// Each status: its glyph, how many cycles are left (0 when it isn't on), and its tooltip body. `none`: no number
// (it lasts the fight, or until the part's next attack).
export const PART_STATUS = {
  open: { name: 'Open', g: 'unlock', left: until('openUntil'), tip: () => `Takes ${pc(TELL.open.mult - 1)}% more damage from everyone.` },
  exposed: { name: 'Exposed', g: 'crit', left: until('exposedUntil'), tip: () => 'Hits on it from anyone have a 25% higher chance to critically strike.' },
  weak: { name: 'Weak', g: 'target', none: true, left: (p, e) => (e.virus.weakKnown && e.virus.weakPoint === p.id ? 1 : 0), tip: () => 'Takes 50% more damage for the rest of the fight.' },
  tagged: { name: 'Tagged', g: 'st-tagged', left: until('taggedUntil'), tip: () => 'Burns on it deal 50% more damage. Its attack timer shows even through a veil.' },
  hooked: { name: 'Hooked', g: 'st-hooked', left: until('hookedUntil'), tip: () => 'Every hit on it deals 6 more damage, from helpers and burns too.' },
  throttled: { name: 'Throttled', g: 'st-throttled', left: until('throttledUntil'), tip: () => 'Its attacks deal half damage.' },
  quarantined: { name: 'Quarantined', g: 'st-quarantined', left: until('quarantinedUntil'), tip: () => 'Takes 25% more damage while its attack waits.' },
  jammed: { name: 'Jammed', g: 'st-jammed', none: true, left: until('jammedUntil'), tip: (s, p, e) => (p.mitmUntil >= e.cycle ? `Takes ${pc(p.mitmBonus || 0.2)}% more damage from everyone until its next attack.` : 'Holds your Jam until its next attack.') },
  poisoned: { name: 'Poisoned', g: 'st-poisoned', left: until('poisonedUntil'), tip: () => `Its patches and heals damage it instead. Its attacks deal ${pc(A('cache-poison').weaken || 0.2)}% less damage.` },
  thrash: { name: 'Thrashing', g: 'st-thrash', left: until('thrashUntil'), tip: () => 'Ticks every burn on it twice a cycle.' },
  rotting: { name: 'Rotting', g: 'st-rotting', left: held('bkRot'), tip: () => `Takes ${pc(A('bit-rot').more || 0.2)}% more damage from you and loses 1 ◆ after each of your turns. Its armor cannot patch, and its seals fail.` },
  wired: { name: 'Wired', g: 'st-wired', left: held('bkChain'), tip: (s) => `Explodes for ${scaled(s, A('chain-reaction').blast || 30)} damage to every other part if it breaks.`, ans: 'Break it before the wire ends.' },
  fault: { name: 'Fault Injection', g: 'critDamage', left: held('bkFault'), tip: () => 'Makes every hit you land on it a critical strike.' },
  bomb: { name: 'Logic Bomb', g: 'st-bomb', left: (p, e) => { const b = (e.bkBombs || []).filter((x) => x.target === p.id); return b.length ? Math.max(1, Math.min(...b.map((x) => x.at)) - e.cycle) : 0; }, tip: (s) => `Deals ${scaled(s, A('logic-bomb').bomb || 50)} damage to it and ${scaled(s, A('logic-bomb').blast || 20)} to every other part when it goes off.` },
  revoked: { name: 'Revoked', g: 'st-revoked', left: until('revokedUntil'), tip: () => `Deals ${pc(A('revoke').weaken || 0.25)}% less damage. Its heals, patches and Self-Updates fail.` },
  bleached: { name: 'Bleached', g: 'st-bleached', left: until('bleachUntil'), tip: () => 'Stops its ◆ from patching.' },
  unmasked: { name: 'Unmasked', g: 'st-unmasked', left: (p, e) => (p.unmasked?.until >= e.cycle ? Math.min(99, p.unmasked.until - e.cycle + 1) : 0), tip: () => `Your hits on it have a ${A('unmask').crit || 25}% higher chance to critically strike. Its timer shows through a veil.` },
  seen: { name: 'Side Channel', g: 'eye', left: (p, e) => (p.unmasked?.until >= e.cycle ? 0 : until('seenUntil')(p, e)), tip: () => 'Shows its attack timer, even through a veil.' },
  takeover: { name: 'Taken over', g: 'takeover', left: until('takeoverUntil'), tip: () => 'Turns its attacks on the other parts of the virus, at full damage.' },
  // A depth's room (depths.mjs): what its rule did to the virus. Red: the virus's, not yours.
  overvolt: { name: 'Overvolted', g: 'spike', tone: 'hot', none: true, left: (p) => (p.overvolt ? 1 : 0), tip: (s, p) => `Deals ${p.overvolt}% more damage with its attacks.`, ans: 'Break it first, or soak its hits.' },
  hot: { name: 'Hot', g: 'burn', tone: 'hot', none: true, left: (p) => (p.hot ? 1 : 0), tip: () => 'Stands in the virus as one part more, a copy of another.' },
  forked: { name: 'Forked', g: 'chain', tone: 'hot', none: true, left: (p) => (p.forked ? 1 : 0), tip: () => 'Stands in the virus as one of three copies of the same part.' },
  echocancel: { name: 'Echo Cancel', g: 'st-echocancel', left: until('echoCancelUntil'), tip: () => 'Stops its echoes. Its next beat plays back into the virus.' },
};

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const chip = (k, tone, n, name, kind, body, state) => `<span class="pmark m-${k}${tone ? ` t-${tone}` : ''}" data-tt-kind="${kind}"${state ? ` data-tt-state="${esc(`you|${state}`)}"` : ''} title="${esc(`${name}: ${body}`)}">${glyph(kind === 'Burn' ? 'burn' : kind === 'Helper' ? 'daemon' : PART_STATUS[k].g)}${n ? `<i>${n}</i>` : ''}</span>`;

// The statuses on a living part, in the table's order, then its burns (one chip a kind) and your helpers on it.
export function partStatuses(s, p) {
  const e = s.encounter, out = [];
  if (!(p.integrity > 0)) return out;
  for (const [k, d] of Object.entries(PART_STATUS)) { const n = d.left(p, e); if (n > 0) out.push({ k, n: d.none ? 0 : n }); }
  const burns = (e.burns || []).filter((b) => b.target === p.id);
  for (const name of [...new Set(burns.map((b) => b.name))]) { const mine = burns.filter((b) => b.name === name); out.push({ k: 'burn', name, n: Math.max(...mine.map((b) => b.left)), dmg: mine.reduce((t, b) => t + b.damage, 0), count: mine.length }); }
  const hs = (e.helpers || []).filter((h) => h.target === p.id);
  if (hs.length) out.push({ k: 'helper', n: hs.length, dmg: hs.reduce((t, h) => t + (h.damage || 0), 0) });
  return out;
}

export function statusChips(s, p) {
  const e = s.encounter, list = partStatuses(s, p);
  if (!list.length) return '';
  return `<span class="pmarks">${list.map((x) => {
    if (x.k === 'burn') return chip('burn', 'burn', x.n, x.name, 'Burn', `Deals ${x.dmg} damage to it every cycle${x.count > 1 ? `, from ${x.count} burns` : ''}.`, `${plural(x.n, 'cycle')} left`);
    if (x.k === 'helper') return chip('helper', 'daemon', x.n > 1 ? x.n : 0, x.n > 1 ? 'Helpers' : 'Helper', 'Helper', `${x.n > 1 ? `${x.n} of your helpers deal` : 'Your helper deals'} ${x.dmg} damage to it every cycle.`, '');
    const d = PART_STATUS[x.k];
    const state = x.k === 'jammed' ? 'Until its next attack' : x.k === 'weak' ? '' : `${plural(x.n, 'cycle')} left`;
    return chip(x.k, d.tone || '', x.n, d.name, d.tone ? 'Rule' : 'Status', `${d.tip(s, p, e)}${answerLine(d.ans)}`, d.none ? '' : state);
  }).join('')}</span>`;
}
