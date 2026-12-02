// The Rail (docs/runners.md, picked): the runners you know as a list under Contracts on the map, and the one you pick
// drawn on it: a paper-white diamond with the handle, a dotted route through the servers they've passed, a dashed ring
// on where they're heading. Paper white throughout (--bright); a runner hunting you (R3) is the one red.
// The map draws a runner only where you've revealed (runners.mjs revealed, inSight); the Rail gives the rest a floor.
import { stayOf, castOf, knownOf, runnerOf, stateOf, clsLabel, doing, shortPlace, headingOf, revealed, inSight, hash, TRAITS, LIVE_TRAITS, standingOf, tierOf, busyOf, cantHire, feeOf, feePaid, cutOf, hired, clockOf, gainOf, PRESET_PLAY, PRESET_TIP, huntsYou, RUNNERS, whyText } from './runners.mjs';
import { MATERIALS } from './gear.mjs';
import { FACTIONS } from './factions.mjs';
import { glyph } from './glyphs.mjs';
import { portraitMarkup } from './portraits.mjs';
import { SUBS, SUBCLASS, ABILITIES, presetBar } from './data.mjs';
import { PARTY_XP } from './combat.mjs';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const RAIL = { rows: 6 };

// Their class and level, as the Crew list names them (view.mjs pmate): the class on one line, cut short before the level.
const clsLine = (r, st) => `<span>${esc(clsLabel(r, st.level))}</span> · Lv ${st.level}`;
// The tooltip, in WoW's grammar: the handle; Runner · faction (the kind line); class, level and what they're doing;
// then, muted, how you know them and what they're after.
// The XP share a hire costs (the picked *Shares*): a kill's XP is split with the crew, a tenth more for each extra member
// (combat.mjs PARTY_XP), so hiring one more makes your share this much of a solo kill.
function xpShareChip(s, h) {
  const n = 2 + (s.crewSim || []).filter((x) => !x.helper).length, pct = Math.round(((1 + PARTY_XP * (n - 1)) / n) * 100);
  return `<span class="rc-pay x-xp" title="${esc(`XP share\nPay\nA kill's XP is split between you and your crew, with a tenth more for each extra member.\n▸ With ${h}: ${pct}% of each kill.`)}">${glyph('xp')}<b>${pct}%</b></span>`;
}
export function runnerTip(s, r, st = stateOf(s, r)) {
  const how = huntsYou(s, r.handle) ? "They're hunting you. Beat them in a race to a vault to settle it." : (s.runners?.known?.[r.handle]?.by || 'net') === 'net' ? 'You know them from #net.' : 'You have met them.';
  return `${r.handle}: ${clsLabel(r, st.level)}, level ${st.level}, ${doing(s, st)}${forWare(st)}.\n▸ ${how} After ${st.trade.what}, frozen on floor ${st.trade.floor}.`;
}
// On the road out or at work: the code the job pays (runners.mjs chooseJob).
const onJob = (st) => (st.stage === 'out' || st.stage === 'work') && MATERIALS[st.job?.ware];
const forWare = (st) => (onJob(st) ? `, for its ${MATERIALS[st.job.ware].name}` : '');
// The Now row's ware, leading it: the code's glyph in amber, why they took the job in its tooltip.
const wareMark = (s, r, st) => (onJob(st) ? `<span class="rc-ware" title="${esc(`${MATERIALS[st.job.ware].name}\nWhat ${r.handle} is after on this job.\n▸ ${whyText(s, r, st.job)}`)}">${glyph(st.job.ware)}</span>` : '');
// The tooltip's kind line: Runner · faction, or Rival · faction for one hunting you (red).
export const kindOf = (s, r) => `${huntsYou(s, r.handle) ? 'Rival' : 'Runner'} · ${FACTIONS[r.faction].short}`;
// Where, on the Rail: a place, or → a place for one on the road.
export function railWhere(s, st) {
  const g = st.g, to = headingOf(st);
  return st.stage === 'out' || st.stage === 'back' ? `→ ${shortPlace(s, g, to)}` : shortPlace(s, g, st.pos.at);
}
// The Rail: the runners you know, the last heard first (RAIL.rows at most), the picked one lit.
// shut: the section folded to its head (app.js keeps it per viewer).
export function runnerRail(s, pick = null, shut = false) {
  const R = s.runners?.known || {}, list = knownOf(s).sort((a, b) => huntsYou(s, b.handle) - huntsYou(s, a.handle) || (R[b.handle].at || 0) - (R[a.handle].at || 0) || a.handle.localeCompare(b.handle)).slice(0, RAIL.rows);
  if (!list.length) return '';
  const rows = list.map((r) => {
    const st = stateOf(s, r);
    return `<button type="button" class="rr-row${r.handle === pick ? ' on' : ''}${st.stage === 'down' ? ' down' : ''}${huntsYou(s, r.handle) ? ' rival' : ''}" data-runner="${esc(r.handle)}" title="${esc(runnerTip(s, r, st))}" data-tt-kind="${esc(kindOf(s, r))}"><i class="rr-dia" aria-hidden="true"></i><span class="rr-txt"><b>${esc(r.handle)}</b><small>${esc(clsLabel(r, st.level))} ${st.level}</small></span><small class="rr-at">${esc(railWhere(s, st))}</small></button>`;
  }).join('');
  return `<section class="rrail${shut ? ' shut' : ''}" aria-label="Runners"><h3 class="ct-head rr-head"><button type="button" class="rr-fold" data-rail-fold aria-expanded="${!shut}" title="${shut ? 'Show the runners you know' : 'Fold the runners away'}"><i class="rr-dia" aria-hidden="true"></i>Runners<small>${knownOf(s).length}</small><i class="rr-chev" aria-hidden="true">${shut ? '▸' : '▾'}</i></button></h3>${shut ? '' : rows}</section>`;
}
// The picked runner on the map, on the floor drawn (fl), in its map units (portrait: x and y swapped, as mapLayout).
// Nothing while they're out of sight; the route runs back only as far as the first place you haven't revealed, and the
// ring is drawn only on a revealed one.
// At a place it keeps off avoid as the diamonds do (runnersMap; z: screen pixels per map unit, for its name's box).
export function runnerMark(s, handle, fl, portrait = false, avoid = [], z = 1) {
  const r = handle && runnerOf(s, handle);
  if (!r || hired(s, handle)) return ''; // your crew is with you, as runnersOn
  const st = stateOf(s, r);
  if (st.floor !== fl || !inSight(s, st)) return '';
  const g = st.g, P = (id) => { const n = g.nodes[id]; return n ? (portrait ? { x: n.y, y: n.x } : { x: n.x, y: n.y }) : null; };
  const a = P(st.pos.at), b = st.pos.next && P(st.pos.next), road = b && roadSpot(a, b, st.pos.f, avoid), me = b ? road.at : a;
  const w = Math.max(7, (r.handle.length * 8.5) / z / 2), box = [-w, -7 - 18 / z, w, 7], spot = b ? me : clearSpot(a, box, avoid);
  if (!b) avoid.push([spot.x + box[0], spot.y + box[1], spot.x + box[2], spot.y + box[3]]);
  const passed = st.pos.passed, from = passed.findLastIndex((id) => !revealed(s, g, id)) + 1;
  const pts = passed.slice(from).map(P).filter(Boolean).concat(b ? [me] : []), to = headingOf(st), ring = to && revealed(s, g, to) ? P(to) : null;
  const f = (v) => Math.round(v * 10) / 10;
  const route = pts.length > 1 ? `<polyline class="mr-route" points="${pts.map((p) => `${f(p.x)},${f(p.y)}`).join(' ')}"/>` : '';
  return `<g class="mrunner${st.stage === 'down' ? ' down' : ''}${huntsYou(s, r.handle) ? ' rival' : ''}" data-runner-mark="${esc(r.handle)}">${route}${ring ? `<circle class="mr-ring" cx="${f(ring.x)}" cy="${f(ring.y)}" r="22"/>` : ''}<g transform="translate(${f(spot.x)} ${f(spot.y)})"${glideAttr(s, r, st, me, b && road.end)} data-tt="${esc(runnerTip(s, r, st))}" data-tt-runner="${esc(r.handle)}"><path class="mr-dia" d="M0 -7 L7 0 L0 7 L-7 0 Z"/><text class="mr-name" y="-12" text-anchor="middle">${esc(r.handle)}</text></g></g>`;
}
// The runners the map draws on a floor: those in sight, less your crew (they're with you) and the picked one (runnerMark).
export const runnersOn = (s, fl, pick = null) => castOf(s).filter((r) => r.handle !== pick && !hired(s, r.handle)).map((r) => ({ r, st: stateOf(s, r) })).filter((x) => x.st.floor === fl && inSight(s, x.st));
// Those standing at one place (a slot of the floor's diagram), by handle.
export const runnersAt = (s, fl, slot, pick = null) => runnersOn(s, fl, pick).filter((x) => (String(slot).startsWith('road:') ? roadKey(x.st.pos) === slot : !x.st.pos.next && x.st.pos.at === slot)).sort((a, b) => a.r.handle.localeCompare(b.r.handle));
// A road's key, whichever way they walk it, and how far along it they are from its first end.
const roadKey = (pos) => (pos.next ? `road:${[pos.at, pos.next].sort().join(':')}` : null);
const roadF = (pos) => ([pos.at, pos.next].sort()[0] === pos.at ? pos.f : 1 - pos.f);
// The runners in sight on the floor drawn (the picked one has runnerMark): one small paper-white diamond under a place
// with runners, and how many beside it from two up; hollow, one each, on the road between two places. None where you
// haven't revealed: under a ?, at a server or hub that isn't on your map, or on a road to one. A lone diamond opens
// their card, a counted one the list of who's there (app.js data-runner, data-runners-at; open: the place whose list
// is up). Your crew is with you, so isn't drawn.
const DIA = 'M0 -4.5 L4.5 0 L0 4.5 L-4.5 0 Z';
// On a road: where they're drawn (a), the road's end (b), the ms to it and the wall time the runner clock was read at
// (invasion.mjs tickNetwork), so mapmotion.mjs glides the diamond between ticks instead of stepping it each second.
const r1 = (v) => Math.round(v * 10) / 10;
const STAGE = Object.fromEntries(RUNNERS.stages);
// Logged-on ms to the road's end: a road is its stage's share of the cycle over the route's roads (runners.mjs stateOf).
export const roadLeft = (r, st) => Math.round(((1 - st.pos.f) * STAGE[st.stage] * r.cycle) / (st.path.length - 1));
const glideAttr = (s, r, st, a, b) => (st.pos.next && b ? ` data-glide="${r1(a.x)} ${r1(a.y)} ${r1(b.x)} ${r1(b.y)} ${roadLeft(r, st)} ${s.net?.wall || 0}"` : '');
// Where a runner's mark sits by a place (c): under it, else round it and further out, at the first spot where its box
// (about the spot: [x0, y0, x1, y1]) meets none of avoid (the map's node marks, names and other runners, map units).
const near = (b, a) => b[0] < a[2] && b[2] > a[0] && b[1] < a[3] && b[3] > a[1];
export function clearSpot(c, box, avoid = []) {
  for (const d of [30, 40, 52, 66]) for (const deg of [90, 45, 135, 0, 180, -45, -135, -90]) {
    const p = { x: c.x + Math.round(d * Math.cos(deg * Math.PI / 180)), y: c.y + Math.round(d * Math.sin(deg * Math.PI / 180)) };
    if (!avoid.some((a) => near([p.x + box[0], p.y + box[1], p.x + box[2], p.y + box[3]], a))) return p;
  }
  return { x: c.x, y: c.y + 30 };
}
// On a road, a mark keeps off the places at both ends and any name over the road by them: its share of the road (f)
// runs over the clear stretch between (box: its own, about it; avoid as clearSpot's).
export const CLEAR_R = 26;
export function roadSpot(a, b, f, avoid = [], box = [-6, -6, 6, 6]) {
  const len = Math.hypot(b.x - a.x, b.y - a.y), at = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const clear = (t) => { const p = at(t); return !avoid.some((q) => near([p.x + box[0], p.y + box[1], p.x + box[2], p.y + box[3]], q)); };
  const k = len > 2 * CLEAR_R ? CLEAR_R / len : 0.5, step = 1 / Math.max(1, len);
  let t0 = k, t1 = 1 - k;
  while (t0 < t1 && !clear(t0)) t0 += step;
  while (t1 > t0 && !clear(t1)) t1 -= step;
  return { at: at(t0 + f * (t1 - t0)), end: at(t1) };
}
const DIA_BOX = [-7, -7, 7, 7], CROWD_BOX = [-13, -8, 19, 8], BUNCH = 0.12; // BUNCH: how close on a road shares a diamond
// avoid: what the marks keep off (mapMarkup: every node's mark and every name shown), map units; each mark drawn joins it.
export function runnersMap(s, fl, pick = null, portrait = false, open = null, avoid = []) {
  const here = runnersOn(s, fl, pick);
  if (!here.length) return '';
  const g = here[0].st.g, P = (id) => { const n = g.nodes[id]; return n ? (portrait ? { x: n.y, y: n.x } : { x: n.x, y: n.y }) : null; };
  const at = {};
  for (const x of here) if (!x.st.pos.next) (at[x.st.pos.at] ||= []).push(x);
  const f = (v) => Math.round(v * 10) / 10;
  const dia = (x, p, road, end) => `<g class="mrun${road ? ' road' : ''}${x.st.stage === 'down' ? ' down' : ''}${huntsYou(s, x.r.handle) ? ' rival' : ''}" data-runner="${esc(x.r.handle)}" role="button" tabindex="0" aria-label="${esc(x.r.handle)}" data-tt="${esc(runnerTip(s, x.r, x.st))}" data-tt-runner="${esc(x.r.handle)}" transform="translate(${f(p.x)} ${f(p.y)})"${road ? glideAttr(s, x.r, x.st, p, end) : ''}><circle class="mrun-hit" r="7"/><path d="${DIA}"/></g>`;
  const crowd = (id, list, p) => { const tip = `${list.length} runners ${id.startsWith('road:') ? 'on the road' : `at ${shortPlace(s, g, id)}`}: ${list.map((x) => x.r.handle).sort().join(', ')}.`; return `<g class="mrun crowd${id === open ? ' on' : ''}" data-runners-at="${esc(id)}" role="button" tabindex="0" aria-label="${esc(tip)}" transform="translate(${f(p.x)} ${f(p.y)})"><title>${esc(tip)}</title><rect class="mrun-hit" x="-13" y="-8" width="32" height="16"/><path transform="translate(-6 0)" d="${DIA}"/><text class="mrun-n" x="2">${list.length}</text></g>`; };
  let out = '';
  for (const [id, all] of Object.entries(at)) { // a rival stands out of the count, red, beside it
    const c = P(id); if (!c) continue;
    const red = all.filter((x) => huntsYou(s, x.r.handle)), list = all.filter((x) => !red.includes(x)), dx = red.length && list.length ? 14 : 0;
    const lb = list.length > 1 ? CROWD_BOX : DIA_BOX, box = [list.length ? lb[0] - dx : -dx - 7, -8, red.length ? dx + (red.length - 1) * 14 + 7 : lb[2] - dx, 8];
    const p = clearSpot(c, box, avoid); avoid.push([p.x + box[0], p.y + box[1], p.x + box[2], p.y + box[3]]);
    if (list.length) out += list.length > 1 ? crowd(id, list, { x: p.x - dx, y: p.y }) : dia(list[0], { x: p.x - dx, y: p.y }, false);
    red.forEach((x, i) => { out += dia(x, { x: p.x + dx + i * 14, y: p.y }, false); });
  }
  // On a road: one hollow diamond each, but runners bunched on one road (closer than BUNCH of it) share one diamond
  // with their count, which opens the list (the *Count*); a rival keeps their own.
  const roads = {};
  for (const x of here.filter((y) => y.st.pos.next)) (roads[roadKey(x.st.pos)] ||= []).push(x);
  for (const [key, all] of Object.entries(roads)) {
    const red = all.filter((x) => huntsYou(s, x.r.handle)), rest = all.filter((x) => !red.includes(x)).sort((a, b) => roadF(a.st.pos) - roadF(b.st.pos));
    const bunches = [];
    for (const x of rest) { const last = bunches.at(-1); if (last && roadF(x.st.pos) - roadF(last.at(-1).st.pos) < BUNCH) last.push(x); else bunches.push([x]); }
    for (const x of red) bunches.push([x]);
    for (const b of bunches) {
      const x = b[0], a = P(x.st.pos.at), z = P(x.st.pos.next);
      if (!a || !z) continue;
      if (b.length === 1) { const r = roadSpot(a, z, x.st.pos.f, avoid); out += dia(x, r.at, true, r.end); continue; }
      const f0 = b.reduce((n, y) => n + roadF(y.st.pos), 0) / b.length, [e0, e1] = [x.st.pos.at, x.st.pos.next].sort();
      const r = roadSpot(P(e0), P(e1), f0, avoid); avoid.push([r.at.x - 13, r.at.y - 8, r.at.x + 19, r.at.y + 8]);
      out += crowd(key, b, r.at).replace('<g class="mrun crowd', '<g class="mrun road crowd');
    }
  }
  return `<g class="mruns">${out}</g>`;
}
// Who's at a place (a counted diamond opens it beside itself): the place and how many, then each runner a row (handle,
// class and level); a click on one opens their card. Nothing once fewer than two are left there.
export function runnersList(s, fl, slot) {
  const list = slot ? runnersAt(s, fl, slot).filter((x) => !huntsYou(s, x.r.handle)) : []; // a rival has their own diamond
  if (list.length < 2) return '';
  const rows = list.map(({ r, st }) => `<button type="button" class="rr-row${st.stage === 'down' ? ' down' : ''}" data-runner="${esc(r.handle)}" title="${esc(runnerTip(s, r, st))}" data-tt-kind="${esc(`Runner · ${FACTIONS[r.faction].short}`)}"><i class="rr-dia" aria-hidden="true"></i><span class="rr-txt"><b>${esc(r.handle)}</b></span><small class="rr-at">${esc(clsLabel(r, st.level))} ${st.level}</small></button>`).join('');
  const place = String(slot).startsWith('road:') ? 'On the road' : shortPlace(s, list[0].st.g, slot);
  return `<section class="rcard rcrowd" id="crowd-pop" data-crowd="${esc(slot)}" aria-label="Runners ${esc(place === 'On the road' ? 'on the road' : `at ${place}`)}"><button type="button" class="btn small rc-x" data-crowd-close title="Close">×</button><h3 class="ct-head rr-head"><i class="rr-dia" aria-hidden="true"></i>${esc(place)}<small>${list.length}</small></h3>${rows}</section>`;
}
export const runnerFloor = (s, handle) => { const r = runnerOf(s, handle); return r ? stateOf(s, r).floor : null; };

// ---------- R2: the runner card, the crew card, the Tier bar, a runner's row in a room ----------
const CLASS_GLYPH = { breaker: 'damage', bastion: 'shield', infiltrator: 'stealth', operator: 'sync' };
// What each trait does, for its chip's tooltip (docs/runners.md Traits). Only LIVE_TRAITS are in play yet.
export const TRAIT_DOES = {
  spotter: 'Every few cycles, the part they hit takes more damage from everyone for a cycle.', swarm: "Everyone's helpers hit harder.",
  bulwark: 'The crew starts each fight shielded.', decoy: 'The first attack each fight goes at them.', patch: 'The crew recovers Integrity between fights.',
  repair: 'Restores your Integrity after a run.', routefinder: 'Your steps cost less Integrity.', mapper: 'Rooms a step further out show their kind.',
  reader: 'One tell a fight shows a cycle early.', archivist: 'More research on the parts you fight together.', mentor: 'More XP on runs together.',
  coordinator: "The crew's Sync windows last longer.", counterintel: "Rivals' counter-picks read you less often.", fixer: 'Contracts done together pay more faction rep.',
  haggler: 'A smaller cut: half (★ a quarter).', knownface: 'A smaller fee, and standing rises half again as fast.', moonlighter: 'Brings credits to each run in place of a cut.',
  gift: 'Brings a codebase the first time you hire them.', wildcard: 'Its traits change each time you meet.',
};
const TEMPER_DOES = { Careful: 'They pick their jobs with care and crash out less often.', Steady: 'They take jobs as they come.', Bold: 'They take on more and crash out more often.' };
const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
// A runner's line in a room you find them in, by temperament.
const ROOM_LINES = {
  Careful: ['Two of us and this goes quicker.', 'I had it at half. Then it found its second wind.', 'Watch the left part. It bites.'],
  Steady: ["It's got more in it than I thought.", 'Pull up a chair. Plenty of it to go round.', 'Same as last week. Slower.'],
  Bold: ['Hit it with me or hold my coat.', 'I was winning. Mostly.', 'Get in here. It pays double if it pays at all.'],
};
export const roomLine = (r, k) => { const L = ROOM_LINES[r.temper]; return L[Math.floor(hash(r.handle, k * 7 + 9) * L.length)]; };

// The Tier bar: the tier's name, a bar to the next and the next one's name; the number and how you met in its tooltip.
// climb (a won room's key): the bar climbs from what it was (app.js tierClimb: it fills, the tier's name rolls over, it
// fills again).
export function tierBar(s, h, { climb = null } = {}) {
  const n = standingOf(s, h), t = tierOf(n), k = s.runners?.known?.[h];
  const how = k?.met || (k?.by === 'net' ? 'You know them from #net.' : 'You have met them.');
  const tip = `Standing\n${n} of 100. Each tier makes their fee smaller; Close brings them into your consortium.\n▸ ${how}`;
  if (climb) return `<span class="rc-tier climb" data-climb="${esc(`${climb}:${n}`)}" data-from="${Math.max(0, n - gainOf(runnerOf(s, h)))}" data-to="${n}" title="${esc(tip)}"><span class="nm"><b>${esc(t.name)}</b></span><i class="rc-tierbar" style="--f:${Math.round(t.f * 100) / 100}"><i></i></i><small>${esc(t.next || '')}</small></span>`;
  return `<span class="rc-tier" title="${esc(tip)}"><b>${esc(t.name)}</b><i class="rc-tierbar" style="--f:${Math.round(t.f * 100) / 100}"></i><small>${esc(t.next || '')}</small></span>`;
}
// Traits as named chips, temperament first (dashed); ★ on a starred one.
function traitChips(r) {
  const temper = `<span class="rc-chip temper" title="${esc(`${r.temper}\nTemperament\n${TEMPER_DOES[r.temper]}`)}">${esc(r.temper)}</span>`;
  return temper + r.traits.map((t) => `<span class="rc-chip${t.star ? ' star' : ''}" title="${esc(`${TRAITS[t.id]}${t.star ? ' ★' : ''}\nTrait${t.star ? ', half again as strong' : ''}\n${TRAIT_DOES[t.id]}${LIVE_TRAITS.includes(t.id) ? '' : '\n▸ Not in play yet.'}`)}">${t.star ? '★ ' : ''}${esc(TRAITS[t.id])}</span>`).join('');
}
const factionMark = (r) => `<i class="rc-fmark" title="${esc(FACTIONS[r.faction].name || FACTIONS[r.faction].short)}">${glyph('f-' + r.faction)}</i>`;
// A runner's row (the room's card, and the head of their own): handle, faction mark, class and level, their Integrity.
export function runnerRow(s, r, { sig = null, st = stateOf(s, r) } = {}) {
  const bar = sig != null ? `<span class="rc-sig" title="${esc(`${r.handle}'s Integrity: ${Math.round(sig * 100)}%.`)}"><i style="--f:${sig}"></i></span>` : '';
  return `<div class="rc-row">${glyph(CLASS_GLYPH[r.cls] || 'run', 'rc-cls')}<span><b>${esc(r.handle)}</b>${factionMark(r)}<small class="rc-cl">${clsLine(r, st)}</small></span>${bar}</div>`;
}
// The room's card: their row, their line, the standing it pays.
export function roomRunner(s, m) {
  const t = tierOf(standingOf(s, m.r.handle)), gain = gainOf(m.r);
  const pays = `<span class="rc-pays" title="${esc(`Standing\nWin with them and ${m.r.handle}'s standing rises ${gain}.\n▸ ${t.name}${t.next ? ` → ${t.next}` : ''}.`)}"><i class="rr-dia" aria-hidden="true"></i>+${gain}</span>`;
  return `<div class="rc-room">${runnerRow(s, m.r, { sig: m.sig, st: m.st })}<p class="rc-line">“${esc(roomLine(m.r, m.st.k))}”${pays}</p></div>`;
}
// Now: what they're doing, → a server and its time on the road, or Busy with the time they're free.
function nowRow(s, r, st, busy) {
  if (hired(s, r.handle)) return '<span class="rc-now">With you</span>';
  if (busy) return `<span class="rc-now busy">Busy · free in ${mmss(busy.until - clockOf(s))}</span>`;
  const left = st.left, to = headingOf(st), ware = wareMark(s, r, st);
  const text = st.stage === 'out' || st.stage === 'back' ? `→ ${esc(shortPlace(s, st.g, to))} · ${mmss(left)}` : `${esc(doing(s, st))}${st.stage === 'work' ? ` · ${mmss(left)}` : ''}`;
  return ware ? `<span class="rc-now ware">${ware}<span>${text}</span></span>` : `<span class="rc-now">${text}</span>`;
}
const lastLine = (s, h) => [...(s.channel?.lines || [])].reverse().find((l) => l.from === h)?.text || '';
const row = (label, html) => `<div class="rc-r"><dt>${label}</dt><dd>${html}</dd></div>`;
// A runner's *Badge*: their bust (portraits.mjs, from the handle), then kind, handle, class and level, and the Tier bar.
// The card's head, and the tooltip over their diamond on the map (app.js ttCardHtml, data-tt-runner).
export function runnerBadge(s, h) {
  const r = runnerOf(s, h);
  if (!r) return '';
  const st = stateOf(s, r);
  return `<div class="rc-head">${portraitMarkup(h, 'runner', 'rc-bust')}<div><p class="rc-kind${huntsYou(s, h) ? ' rival' : ''}">${esc(kindOf(s, r))}</p><h2 class="rc-handle">${glyph(CLASS_GLYPH[r.cls] || 'run', 'rc-cls')}${esc(h)}</h2><p class="rc-class rc-cl">${clsLine(r, st)}</p>${tierBar(s, h)}</div></div>`;
}
// The runner card (a Rail row opens it beside their diamond); mode 'crew' is the crew card Hire turns it into, with
// preset picked.
// When a runner moves on (the picked *On the thing*): a ring of their stay draining, the minutes, and when they're back
// (logged-on time). Static: redrawn with the card.
function leavesRow(s, h) {
  const x = stayOf(s, h);
  if (!x) return '';
  const r = 6, C = 2 * Math.PI * r, f = Math.max(0, Math.min(1, x.left / x.stay)), m = Math.max(1, Math.ceil(x.left / 60000)), back = Math.max(1, Math.round(x.back / 3600000));
  const tip = `Leaves\nRunner\nRunners take turns on the net; ${h} moves on when their turn ends, and comes round again later. Time counts only while you're logged on.\n▸ ${m} min left; back in about ${back} h.`;
  return row('Leaves', `<span class="cool-ring" title="${esc(tip)}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="${r}" class="bg"/><circle cx="8" cy="8" r="${r}" class="fg" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 8 8)"/></svg>${m} min</span><small class="rc-back">back in ~${back} h</small>`);
}
// Hire with its fee on the key (the *Count*'s card); short of it, a bar along the key's foot fills to what you have.
function hireKey(s, r, no) {
  const fee = feePaid(s, r.handle) ? 0 : feeOf(s, r), have = s.server?.credits || 0, short = fee > have;
  const tip = no ? `You can't hire ${r.handle}: ${no}${short ? ` (${(fee - have).toLocaleString('en-US')} credits short)` : ''}.` : '';
  return `<button type="button" class="btn primary rc-hire" data-runner-hire="1"${no ? ` disabled title="${esc(tip)}"` : ''}>Hire${fee ? ` <span class="fee">${glyph('credits')}${fee.toLocaleString('en-US')}</span>` : ''}${short ? `<i class="have" style="--f:${(have / fee).toFixed(3)}"></i>` : ''}</button>`;
}
export function runnerCard(s, h, { mode = 'runner', preset = 'rotation' } = {}) {
  const r = runnerOf(s, h);
  if (!r) return '';
  const st = stateOf(s, r), busy = busyOf(s, r), mine = hired(s, h), no = cantHire(s, r);
  // The head (the *Badge*): their bust (portraits.mjs, from the handle), then kind, handle, class and level, and the Tier bar.
  const head = runnerBadge(s, h);
  const x = '<button type="button" class="btn small rc-x" data-runner-close title="Close">×</button>';
  if (mode === 'crew' && !mine) {
    const fee = feePaid(s, h) ? 0 : feeOf(s, r), cut = Math.round(cutOf(r) * 100);
    const pay = `<span class="rc-pay" title="${esc(`Fee\nPay\nPaid once, the first time you hire ${h}.${fee ? '' : '\n▸ Paid.'}`)}">${glyph('credits')}<b>${fee ? fee : '✓'}</b></span><span class="rc-pay" title="${esc(`Cut\nPay\n${cut}% of the credits each run banks while ${h} is with you. Items and code stay yours.`)}">${glyph('siphon')}<b>${cut}%</b></span>${xpShareChip(s, h)}`;
    const sub = st.level >= SUBCLASS.from ? r.sub : null, P = SUBS[sub]?.presets || { rotation: [] };
    const tiles = Object.keys(P).map((p) => {
      const keys = sub ? presetBar(r.cls, sub, st.level, P[p]) : [];
      const tip = `${p[0].toUpperCase() + p.slice(1)}\nPreset\n${PRESET_TIP[p] || 'Their own way.'}${keys.length ? `\n▸ ${keys.map((id) => ABILITIES[id]?.name || id).join(', ')}.` : ''}`;
      return `<button type="button" class="rc-tile${p === preset ? ' on' : ''}" data-runner-preset="${esc(p)}" aria-pressed="${p === preset}" title="${esc(tip)}"><i class="rc-lamp"></i><b>${esc(p[0].toUpperCase() + p.slice(1))}</b><small>${esc(PRESET_PLAY[p] || '')}</small></button>`;
    }).join('');
    const rows = row('Traits', traitChips(r)) + row('Pay', pay) + row('Bar', `<span class="rc-tiles">${tiles}</span>`);
    return `<section class="rcard crew" id="runner-pop" data-runner-card="${esc(h)}">${x}${head}<dl class="rc-rows">${rows}</dl><div class="row acts"><button type="button" class="btn primary" data-command="hire ${esc(h)} ${esc(preset)}"${no ? ` disabled title="${esc(`You can't hire ${h}: ${no}.`)}"` : ''}>Hire</button><button type="button" class="btn" data-runner-hire="0">Back</button></div></section>`;
  }
  const rows = row('Traits', traitChips(r)) + row('Now', nowRow(s, r, st, busy)) + row('After', `<span>${esc(st.trade.what)}, frozen on floor ${st.trade.floor}</span>`) + leavesRow(s, h);
  const said = lastLine(s, h);
  const act = mine ? `<button type="button" class="btn" data-command="crew kick ${esc(h)}">Let go</button>`
    : busy ? `<button type="button" class="btn primary" data-runner-hire="1" disabled title="${esc(`You can't hire ${h}: ${no}.`)}">${glyph('clock')}${mmss(busy.until - clockOf(s))}</button>` : hireKey(s, r, no);
  return `<section class="rcard${mine ? ' mine' : ''}" id="runner-pop" data-runner-card="${esc(h)}">${x}${head}<dl class="rc-rows">${rows}</dl>${said ? `<p class="rc-said">“${esc(said)}”</p>` : ''}<div class="row acts">${act}</div></section>`;
}
