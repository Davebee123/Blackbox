// Routines on screen (routines.mjs is the model): the Loadout's Program tab (the viruses you've met down the left; the
// picked one's routine: its presets, its handler stack, the chips for its parts, the rails) and the program's marks on
// the fight board (its next move ghosted on the part it will hit; a part that's yours to play in the exception colour).
// Show it, don't explain it (docs/style-guide.md 0): chips with icons, RAM as cells, the rules in tooltips. app.js
// wires the drag and drop (routines-ui.mjs).
import { glyph } from './glyphs.mjs';
import { ABILITIES } from './data.mjs';
import { said, active, hackerLevel } from './combat.mjs';
import { entries } from './codex.mjs';
import { researchAt, TIER } from './research.mjs';
import { unrotated, ROUTINES, LOCKED, EXCEPTION, BENCH_BUSY, benching, elseReached, lapsed, leverTip, confirmed, TARGETS, unlocked, programsOf, programName, routineOf, focusBody, bodyName, bodyDecoded, isBody, handlerRows, ramFor, ramUsed, doSkills, takesPart, HOLD, ROTATE, palette, presetsFor, presetNow, armorFirst, whenLabel, whenTip, whenIcon, whenRam, isLong, parseWhen, refName, live, preview, exceptionsOf, wholeFight, ramParts, masteredParts, bodyRefs, benchable, benchOf, CUES } from './routines.mjs';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// A RAM cost: a small circle on the left of a chip, "2R".
const ramCost = (n, cls = '') => `<span class="rt-rc${cls ? ' ' + cls : ''}" title="${n} RAM" aria-label="${n} RAM">${n}R</span>`;
const skillName = (s, id) => (id === 'spike' ? said(s, 'spike').replace(/^./, (c) => c.toUpperCase()) : id === HOLD.id ? HOLD.name : id === ROTATE.id ? ROTATE.name : ABILITIES[id]?.name || id);
const verbOf = (id) => ABILITIES[id]?.verb || 'hit';
const BODY_GROUPS = ['family', 'strain', 'guard', 'runner'];
const cap = (t) => String(t).replace(/^./, (c) => c.toUpperCase());
const ruleOf = (id) => String(ABILITIES[id]?.help || '').replace(/^[^—]*— /, '') || ABILITIES[id]?.short || '';
// A tooltip in WoW's grammar (app.js ttCardHtml): "Name: what it does.\n▸ the answer", its kind line in data-tt-kind.
const tipAttrs = (name, does, kind, answer = '') => ` title="${esc(`${cap(name)}: ${does}${answer ? `\n▸ ${answer}` : ''}`)}" data-tt-kind="${esc(kind)}"`;
// The research tiers by name, each with its icon (the Codex's marks at 3, 15 and 60).
const TIERS = { [TIER.decoded]: { name: 'Decoded', icon: 'unlock' }, [TIER.rule]: { name: 'Rule', icon: 'eye' }, [TIER.mastered]: { name: 'Mastered', icon: 'mastered' } };
// How far a part's research is toward a tier: the tier's icon and name, then a bar (the Codex's) and n/tier.
const tierBar = (n, tier) => `<span class="rt-tier">${glyph(TIERS[tier].icon)}<b>${TIERS[tier].name}</b><span class="cxr-bar"><b style="width:${Math.min(100, Math.round((n / tier) * 100))}%"></b></span><small>${n}/${tier}</small></span>`;

// ---------- chips ----------
function whenChip(s, id, { drag = true, open = true, extra = '', short = false, cost = true } = {}) {
  const w = parseWhen(id), ram = whenRam(id), label = short && w?.kind === 'part' ? w.def.short : whenLabel(id);
  const tier = w?.def.tier, n = w?.ref ? researchAt(s, w.ref) : 0;
  const tip = open ? tipAttrs(whenLabel(id), whenTip(id), `WHEN chip · ${ram} RAM`)
    : tipAttrs(whenLabel(id), whenTip(id), `WHEN chip · ${TIERS[tier]?.name || 'locked'}`, `Opens at the ${TIERS[tier]?.name.toLowerCase()} tier, research ${tier} on the ${refName(w?.ref)}. It has ${n}: fight it to research it.`);
  const more = open || !TIERS[tier] ? '' : `<template class="tt-more">${tierBar(n, tier)}</template>`;
  return `<span class="rt-chip rt-when${open ? '' : ' locked'}"${drag && open ? ` draggable="true" data-rt-drag="when:${esc(id)}"` : ''}${tip}>${more}${cost ? ramCost(ram) : ''}${glyph(open ? whenIcon(id) : TIERS[tier]?.icon || 'lock')}<b>${esc(label)}</b>${extra}</span>`;
}
function doChip(s, x, { drag = true } = {}) {
  // Hold (nothing fired) and Rotation (your rotation's move at the part): no skill of their own, no RAM of their own.
  const own = x.id === HOLD.id ? HOLD : x.id === ROTATE.id ? ROTATE : null;
  if (own) return `<span class="rt-chip rt-do verb-${own.id}"${drag ? ` draggable="true" data-rt-drag="do:${own.id}"` : ''}${tipAttrs(own.name, own.tip, 'DO chip · no RAM')}>${glyph(own.icon, 'verb-' + own.id)}<b>${own.name}</b></span>`;
  const long = isLong(s, x.id);
  return `<span class="rt-chip rt-do verb-${esc(verbOf(x.id))}"${drag ? ` draggable="true" data-rt-drag="do:${esc(x.id)}"` : ''}${tipAttrs(skillName(s, x.id), ruleOf(x.id), `DO chip · ${long ? '1 RAM, a long cooldown' : 'no RAM'}${x.key ? ` · Key ${x.key}` : ''}`, unrotated(x.id) ? 'The rotation never fires it. A handler that names it can.' : long ? 'The rotation fires it when it\'s ready. A handler that names it picks the moment.' : '')}>${x.key ? `<kbd>${esc(x.key)}</kbd>` : ''}${glyph(verbOf(x.id), 'verb-' + verbOf(x.id))}<b>${esc(skillName(s, x.id))}</b>${long ? '<small class="rt-long">⟳6+</small>' : ''}</span>`;
}
const targetChip = (id, { drag = true } = {}) => `<span class="rt-chip rt-tgt"${drag ? ` draggable="true" data-rt-drag="target:${esc(id)}"` : ''}${tipAttrs(TARGETS[id].label, TARGETS[id].tip, 'TARGET chip')}>${glyph(TARGETS[id].icon)}<b>${esc(TARGETS[id].label)}</b></span>`;

// A handler's slot: the chip, a drop zone, and a dropdown over it (the phone's way, and the keyboard's).
function slot(kind, i, chip, options, value, disabled = false) {
  const sel = disabled ? '' : `<select class="rt-sel" data-rt-set="${i + 1} ${kind}" aria-label="${esc(kind.toUpperCase())} for handler ${i + 1}">${options.map(([v, l]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<span class="rt-slot rt-s-${kind}${disabled ? ' off' : ''}" data-rt-drop="${kind}:${i}"><span class="rt-kind">${kind === 'when' ? 'WHEN' : kind === 'do' ? 'DO' : 'TARGET'}</span>${chip}${sel}</span>`;
}
// RAM in use against the budget: one continuous meter, so it reads the same at 6 or 60.
const ramMeter = (used, budget) => `<span class="rt-meter${used > budget ? ' over' : ''}" role="meter" aria-valuemin="0" aria-valuemax="${budget}" aria-valuenow="${used}"><i style="width:${budget ? Math.min(100, Math.round((used / budget) * 100)) : 0}%"></i></span>`;

// Break ◆ first, on each routine: a small switch by the RAM meter (its cost circle, if it has one; routines.mjs ROUTINES.armorRam).
const ARMOR_TIP = 'Break ◆ first: before a big hit would be absorbed by armor, your program cracks the armor first.';
function armorToggle(s, body) {
  const on = armorFirst(s, body), cost = ROUTINES.armorRam;
  return `<span class="settings-grid rt-armor-g"><button type="button" class="btn small rt-armor${on ? ' on' : ''}" aria-pressed="${on}" aria-label="Break ◆ first" data-command="program ${esc(body)} armor ${on ? 'off' : 'on'}" title="${esc(ARMOR_TIP)}">${cost ? ramCost(cost, on ? '' : 'off') : ''}<b>Break <span class="rt-dia">◆</span> first</b></button></span>`;
}

// RAM in use against the budget, and where the budget comes from: level, Codex mastery, gear (each its own tag).
const RAM_SRC = {
  level: { icon: 'xp', tip: (n) => `Class level: ${n} RAM. Every routine gets it, ${ROUTINES.ram[0]} at level 1 to ${ROUTINES.ram[1]} at 50.` },
  mastery: { icon: 'mastered', tip: (n, s, body) => `Codex mastery: ${n} RAM. Each 3 of this virus's parts you master add 1, up to ${ROUTINES.mastery.cap}, and mastering all of them adds ${ROUTINES.mastery.full} more. ${masteredParts(s, body)} of ${bodyRefs(body).length} mastered.` },
  gear: { icon: 'ram', tip: (n) => `Gear: ${n} RAM. The RAM stat on your protocols adds to every routine, up to ${ROUTINES.gearRam}.` },
};
function ramMarkup(s, body, used, budget) {
  const src = ramParts(s, body);
  const tags = Object.entries(RAM_SRC).map(([k, x]) => `<span class="rt-src${src[k] ? '' : ' none'}" title="${esc(x.tip(src[k], s, body))}">${glyph(x.icon)}<b>${src[k]}</b></span>`).join('');
  return `<div class="rt-ram" title="${esc(`RAM: ${used} of ${budget} in use. Each virus's routine has its own.`)}"><span class="rt-label">RAM</span><b class="rt-ramnum${used > budget ? ' over' : ''}">${used}<small> / ${budget}</small></b>${ramMeter(used, budget)}<span class="rt-srcs">${tags}</span></div>`;
}
// The benchmark: this routine alone against the virus's builds at your level. Its numbers once run (dimmed once the
// routine changes).
function benchMarkup(s, body) {
  if (!benchable(body)) return '';
  const b = benchOf(s, body), n = ROUTINES.bench, busy = active(s), run = benching.body === body;
  const tip = busy ? tipAttrs('Benchmark', BENCH_BUSY, 'Program') : tipAttrs('Benchmark', `Plays this routine against ${n} builds of the ${bodyName(body)} at your level, on a copy of your save, as it would with you away.`, 'Program', `A part left to you waits ${ROUTINES.lapse} cycles, then the rotation plays it.`);
  const btn = `<button type="button" class="btn small rt-bench-go" data-command="program ${esc(body)} bench"${busy || run ? ' disabled' : ''}${tip}>${glyph('clock')}Benchmark</button>`;
  if (run) return `<div class="rt-bench">${btn}<span class="rt-bench-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${benching.n}" aria-valuenow="${benching.at}" title="${esc(`Benchmark: ${benching.at} of ${benching.n} fights.`)}"><i style="transform:scaleX(${benching.n ? benching.at / benching.n : 0})"></i></span></div>`;
  if (!b) return `<div class="rt-bench">${btn}</div>`;
  const pct = Math.round((b.wins / (b.n || 1)) * 100);
  const stat = (cls, icon, v, t) => `<span class="rt-bs ${cls}" title="${esc(t)}">${glyph(icon)}<b>${v}</b></span>`;
  return `<div class="rt-bench${b.stale ? ' stale' : ''}"${b.stale ? ' title="Measured before your last change. Run it again."' : ''}>${btn}
    ${stat('win', 'kill', `${pct}%`, `Won ${b.wins} of ${b.n}.`)}${stat('cyc', 'clock', b.cycles || '—', 'Cycles a win takes, on average.')}${stat('lost', 'signal', `−${b.lost}%`, 'Integrity lost, on average. A loss loses all of it.')}${b.asked ? stat('asked', 'lock', b.asked, `${b.asked} of ${b.n} fights left a part to you (${EXCEPTION.label}). It waited ${ROUTINES.lapse} cycles each time, then the rotation played it.`) : ''}</div>`;
}

// ---------- the Program tab ----------
// Below level 5: one locked card, your level against the one it opens at.
function lockedMarkup(s) {
  const lv = hackerLevel(s), need = ROUTINES.unlockLevel;
  return `<section class="card rt-locked" title="${esc(LOCKED)}"><h2>Program</h2><h1>${glyph('lock')}${esc(LOCKED)}</h1>
    <span class="rt-lv" aria-label="Level ${lv} of ${need}">${Array.from({ length: need }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}<b>Lv ${lv}/${need}</b></span></section>`;
}
// The viruses you've met, the Codex's way (families, strains, guards, the Exfil); a met one you haven't decoded greyed.
function virusList(s, body) {
  const groups = entries(s).filter((g) => BODY_GROUPS.includes(g.id)).map((g) => ({ ...g, rows: g.rows.filter((r) => r.known && isBody(r.id)) })).filter((g) => g.rows.length);
  const row = (r) => {
    const n = routineOf(s, r.id).handlers.length, pre = presetsFor(s, r.id).find((p) => p.id === presetNow(s, r.id)), dec = bodyDecoded(s, r.id);
    const own = confirmed(s, r.id), state = pre ? pre.name : n ? `${n} handler${n === 1 ? '' : 's'}` : own ? 'Rotation' : 'no routine';
    const tip = `${r.name}: ${pre ? `${pre.name}, ` : ''}${n ? `${n} handler${n === 1 ? '' : 's'}` : own ? 'the rotation, confirmed' : 'no routine, the rotation plays'}. RAM ${ramUsed(s, r.id)} of ${ramFor(s, r.id)}.${dec ? '' : ' Research its parts in fights to open their chips.'}`;
    return `<li><button type="button" class="rt-v${r.id === body ? ' on' : ''}${dec ? '' : ' dim'}${own ? ' set' : ''}" data-command="program ${esc(r.id)}" aria-current="${r.id === body}" title="${esc(tip)}"><span class="rt-v-ico" aria-hidden="true">${glyph(r.icon)}</span><span class="rt-v-name">${esc(r.name)}</span><small class="rt-v-state">${esc(state)}</small><small class="rt-v-ram">${ramUsed(s, r.id)}/${ramFor(s, r.id)}</small></button></li>`;
  };
  const list = groups.map((g) => `<li class="rt-vg"><h3 class="rt-label">${esc(g.name)}</h3><ul>${g.rows.map(row).join('')}</ul></li>`).join('');
  return `<section class="card rt-viruses"><h2>Viruses</h2>${list ? `<ul class="rt-vlist">${list}</ul>` : `<p class="rt-empty" title="Meet a virus in a fight and its routine opens here.">${glyph('lock')}???</p>`}</section>`;
}
// The ready-made routines for a virus: the rotation alone, then its presets; the one the stack is now lit.
function presetRow(s, body) {
  const R = routineOf(s, body), now = presetNow(s, body), empty = !R.handlers.length, own = confirmed(s, body);
  const ramOf = (hs) => hs.reduce((n, h) => n + whenRam(h.when) + (isLong(s, h.do) ? 1 : 0), 0);
  const line = (h) => `${cap(whenLabel(h.when))} → ${skillName(s, h.do)}${takesPart(h.do) ? ` → ${TARGETS[h.target].label}` : ''}`;
  const chip = (id, name, icon, tip, on, hs = []) => `<button type="button" class="rt-pre${on ? ' on' : ''}" data-command="program ${esc(body)} preset ${esc(id)}" aria-pressed="${on}"${tipAttrs(name, tip, `Preset · ${ramOf(hs)} RAM`, hs.length ? `${hs.length === 1 ? 'Its handler' : 'Its handlers'}: ${hs.map(line).join('; ')}.` : '')}>${hs.length ? ramCost(ramOf(hs)) : ''}${glyph(icon)}<b>${esc(name)}</b></button>`;
  const list = [chip('rotation', 'Rotation', 'cron', `No handlers. Your ${programName(s)} rotation plays the whole fight.`, empty && own), ...presetsFor(s, body).map((p) => chip(p.id, p.name, p.icon, p.tip, p.id === now, p.handlers))].join('');
  const undo = R.undo ? `<button type="button" class="btn small rt-undo" data-command="program ${esc(body)} undo" title="Bring back the handlers you had before">↶ Undo</button>` : '';
  const mark = !empty && !now ? '<span class="rt-pre-own" title="Your own stack: a preset replaces it, and Undo brings it back">edited</span>' : '';
  // Confirm waits for research: with no part's rule known, a routine of your own could only leave parts to you.
  const ruled = bodyRefs(body).some((ref) => researchAt(s, ref) >= TIER.rule);
  const ok = own ? '' : `<button type="button" class="btn small rt-confirm" data-command="program ${esc(body)} confirm"${ruled ? '' : ' disabled'}${tipAttrs('Confirm', `Makes this routine yours as it stands. Until you do (or pick a preset, or change a handler), the rotation plays the ${bodyName(body)} and nothing is left to you.`, 'Program', ruled ? `Once it's yours, a part it doesn't cover shows ${EXCEPTION.label} and waits ${ROUTINES.lapse} cycles for you, then the rotation plays it.` : `Research one of its parts to the rule tier (${TIER.rule}) in fights first.`)}>Confirm</button>`;
  return `<div class="rt-presets" role="group" aria-label="Ready-made routines">${list}${mark}${undo}${ok}</div>`;
}
export function programMarkup(s) {
  if (!unlocked(s)) return lockedMarkup(s);
  const P = programsOf(s), body = focusBody(s), rows = handlerRows(s, body), budget = ramFor(s, body), used = ramUsed(s, body);
  const pal = palette(s, body), bar = doSkills(s);
  const whenOpts = [...pal.glob.filter((x) => x.open).map((x) => x.id), ...pal.muts.map((x) => x.id), ...pal.parts.flatMap((p) => p.chips.filter((c) => c.open).map((c) => c.id))].map((id) => [id, whenLabel(id)]);
  const doOpts = bar.map((x) => [x.id, `${x.key ? x.key + ' ' : ''}${skillName(s, x.id)}`]);
  const tgtOpts = Object.keys(TARGETS).map((id) => [id, TARGETS[id].label]);
  const ramBar = ramMarkup(s, body, used, budget);
  const list = rows.map((r) => {
    const h = r.h, x = bar.find((b) => b.id === h.do) || { id: h.do, key: '' };
    const state = !r.fits ? 'over' : !r.open || !r.onBar || !r.reached ? 'shut' : '';
    const why = !r.fits ? 'Out of RAM: it sits out.' : !r.open ? 'Its WHEN chip needs research.' : !r.onBar ? 'Its skill is not on your bar.' : !r.reached ? 'Never reached: a handler above it fires every cycle.' : '';
    const noTgt = !takesPart(h.do);
    return `<li class="rt-h${state ? ' ' + state : ''}" data-rt-drop="row:${r.i}"${why ? ` title="${esc(why)}"` : ''}>
      <span class="rt-grip" draggable="true" data-rt-drag="row:${r.i}" title="Drag to reorder" aria-hidden="true">⋮⋮</span><span class="rt-n">${r.i + 1}</span><span class="rt-cost">${ramCost(r.ram, r.fits ? '' : 'over')}</span>
      ${slot('when', r.i, whenChip(s, h.when, { drag: false, open: r.open, cost: false }), whenOpts.some(([v]) => v === h.when) ? whenOpts : [[h.when, whenLabel(h.when)], ...whenOpts], h.when)}
      ${slot('do', r.i, doChip(s, x, { drag: false }), doOpts.some(([v]) => v === h.do) ? doOpts : [[h.do, skillName(s, h.do)], ...doOpts], h.do)}
      ${slot('target', r.i, noTgt ? '<span class="rt-chip rt-tgt none"><b>—</b></span>' : targetChip(h.target, { drag: false }), tgtOpts, h.target, noTgt)}
      <button type="button" class="rt-x" data-command="program ${esc(body)} remove ${r.i + 1}" aria-label="Remove handler ${r.i + 1}" title="Remove">×</button></li>`;
  }).join('');
  const reach = elseReached(s, body);
  const rot = `<li class="rt-h rt-rot${reach ? '' : ' shut'}" title="${esc(reach ? `When no handler fits: your ${programName(s)} rotation. It plays your kit well and reads the timers, but nothing of the virus: no tell and no part's rule. It fires a long cooldown when it's ready, and never SIGINT or a once-a-fight skill.` : 'Never reached: a handler above it fires every cycle.')}"><span class="rt-grip" aria-hidden="true"></span><span class="rt-n">⟳</span><span class="rt-chip rt-when rot">${glyph('cron')}<b>else</b></span><span class="rt-chip rt-do rot">${glyph('chain')}<b>${esc(programName(s))} rotation</b></span></li>`;
  const add = `<li class="rt-h rt-add" data-rt-drop="add"><button type="button" class="btn small" data-command="program ${esc(body)} add" ${used + 1 > budget ? `disabled title="Out of RAM"` : 'title="+ Handler: A new handler at the bottom: every cycle, Rotation, the soonest attacker. Drop chips on it."'}>+ Handler</button><span class="rt-drop-hint">${glyph('item')}</span></li>`;
  const stack = `<section class="card rt-stack"><div class="thead"><div><h2>${esc(programName(s))} program</h2><h1>${esc(bodyName(body))}</h1></div>
      <div class="settings-grid rt-power"><button type="button" class="btn small" data-command="program ${P.on ? 'off' : 'on'}" aria-pressed="${P.on}" ${tipAttrs('Program', P.on ? 'On. When the timer runs out, your program moves. It plays on while you\'re on another page or tab; a fight that\'s yours (a boss) pauses.' : 'Off. When the timer runs out, you repeat your last hit.', 'Program')}>Program</button></div></div>
    <div class="rt-top">${ramBar}${armorToggle(s, body)}</div>${presetRow(s, body)}${benchMarkup(s, body)}
    <ol class="rt-list" aria-label="Handlers, checked top to bottom">${list}${add}${rot}</ol></section>`;
  // The chips you can drag in: yours, the fight's, then this virus's parts you've met with their chips by research tier.
  const cx = entries(s).flatMap((g) => g.rows).find((r) => r.id === body)?.key;
  const next = (n) => [TIER.decoded, TIER.rule, TIER.mastered].find((x) => n < x);
  const partRow = (p) => `<li class="rt-prow"><button type="button" class="rt-pname"${cx ? ` data-codex="${esc(cx)}"` : ''}${tipAttrs(p.name, `Research ${p.n}. Fight it to research it: each tier opens more chips.`, next(p.n) ? `Part · next: ${TIERS[next(p.n)].name}` : 'Part · Mastered', cx ? 'Opens its Codex card.' : '')}>${next(p.n) ? `<template class="tt-more">${tierBar(p.n, next(p.n))}</template>` : ''}${glyph('part')}${esc(p.name)}</button><span class="rt-pchips">${p.chips.map((c) => whenChip(s, c.id, { open: c.open, short: true })).join('')}</span></li>`;
  const chips = `<section class="card rt-palette"><h2>Chips</h2>
    <div class="rt-group"><h3 class="rt-label">WHEN</h3><div class="rt-row">${pal.glob.filter((x) => x.open).map((x) => whenChip(s, x.id)).join('')}${pal.muts.map((x) => whenChip(s, x.id)).join('')}</div>
      ${pal.parts.length ? `<ul class="rt-parts">${pal.parts.map(partRow).join('')}</ul>` : `<p class="rt-empty" title="Fight it to research its parts. Each tier opens more chips.">${glyph('lock')}???</p>`}</div>
    <div class="rt-group"><h3 class="rt-label">DO</h3><div class="rt-row">${bar.map((x) => doChip(s, x)).join('')}</div></div>
    <div class="rt-group"><h3 class="rt-label">TARGET</h3><div class="rt-row">${Object.keys(TARGETS).map((id) => targetChip(id)).join('')}</div></div></section>`;
  const jo = P.rails.jackOut;
  const railsCard = `<section class="card rt-rails"><h2>Rails</h2>
    <div class="rt-rail"><span class="rt-label" title="On a run, crossing this Integrity line jacks you out with your pack.">Auto jack-out</span><span class="rt-seg" role="group" aria-label="Auto jack-out">${ROUTINES.jackOut.map((v) => `<button type="button" class="btn small" data-command="program jackout ${v || 'off'}" aria-pressed="${jo === v}">${v ? v + '%' : 'Off'}</button>`).join('')}</span></div>
    <div class="rt-rail"><span class="rt-label" title="A walk stops before an elite, a boss, the Resident or a vault guard, and waits for you.">Stop before danger</span><span class="settings-grid"><button type="button" class="btn small" data-command="program danger ${P.rails.danger ? 'off' : 'on'}" aria-pressed="${P.rails.danger}">${glyph('ids')}Elites, bosses</button></span></div>
    <div class="rt-rail"><span class="rt-label" title="${esc(`Cues: while your program plays, a sound when ${Object.values(CUES).map((c) => c.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')}. Each has its own.`)}">Cues</span><span class="settings-grid"><button type="button" class="btn small" data-command="program cues ${P.rails.cues ? 'off' : 'on'}" aria-pressed="${P.rails.cues}">${glyph('signal')}Sound</button></span></div></section>`;
  return `<div class="rt-editor" data-rt-body="${esc(body)}">${virusList(s, body)}<div class="rt-main">${stack}</div><div class="rt-side">${chips}${railsCard}</div></div>`;
}

// ---------- the board ----------
const excLabel = `<strong>${EXCEPTION.label}</strong><span> · ${EXCEPTION.phrase}</span>`;
// In a Now cell, only the word (the full label sits on the part's tag line, the log and a boss fight's header).
const excMark = (cls, tip, k = '') => `<div class="intent prog ${cls}"${k} title="${esc(`${EXCEPTION.label} · ${EXCEPTION.phrase}. ${tip}`)}"><strong>${EXCEPTION.label}</strong></div>`;
// The program's next move, ghosted, in your row's Now cell; or, when all that's left is yours, that it's yours.
export function progNow(s) {
  if (!live(s) || !active(s) || s.encounter.queue) return null;
  const d = preview(s);
  if (!d) return null;
  if (d.hold) return excMark('mine exc', d.whole ? EXCEPTION.fight : `${EXCEPTION.tip} Nothing fires when the timer runs out.`, ` data-k="you@${s.encounter.cycle}"`);
  const by = d.handler >= 0 ? `handler ${d.handler + 1}${d.armor === 'break' ? ', breaking ◆ first' : d.armor === 'retarget' ? ', at a part with no ◆' : ''}` : 'rotation';
  return `<div class="intent mine prog ghost" data-k="you@${s.encounter.cycle}" data-at="${esc(d.target || '')}" title="${esc(`Your program's next move (${by}). Type anything to override it this cycle.`)}">⟳ ${esc(said(s, d.text))}</div>`;
}
// A boss, a lair's boss, a Resident or a crew boss: one mark on the fight's header, the whole fight is yours.
export function progFight(s) {
  if (!live(s) || !active(s) || !wholeFight(s)) return '';
  return `<span class="tag rt-exc-tag" title="${esc(EXCEPTION.fight)}">${excLabel}</span>`;
}
// The part the program will hit: its target (for the aim pip and the ghost on its row).
export function progTarget(s) {
  if (!live(s) || !active(s) || s.encounter.queue) return null;
  const d = preview(s);
  return d && !d.hold ? d.target || null : null;
}
// The program's next move as a command ({ ability, target }): what the Mimic's beat cell previews (view.mjs).
export function progMove(s) {
  const d = live(s) && active(s) && !s.encounter.queue ? preview(s) : null;
  if (!d || d.hold) return null;
  const [ability, target] = d.text.split(' ');
  return { ability, target: target || null };
}
export function progText(s) {
  const d = live(s) && active(s) && !s.encounter.queue ? preview(s) : null;
  return d && !d.hold ? '⟳ ' + said(s, d.text) : null;
}
// On a part's row: the ghosted command it's about to take, or the exception's mark (that part is yours to play).
export function progOnPart(s, p) {
  if (!live(s) || !active(s)) return '';
  const x = exceptionsOf(s).find((y) => y.part === p.id);
  if (x) return excMark('exc-mark', excTip(x, s));
  const d = s.encounter.queue ? null : preview(s);
  if (!d || d.hold || d.target !== p.id) return '';
  const [id] = d.text.split(' ');
  return `<div class="intent prog ghost-on" title="${esc(`Your program's next move: ${said(s, d.text)}.`)}">⟳ ${esc(skillName(s, id))}</div>`;
}
const excTip = (x, s) => `${x.sync ? EXCEPTION.sync : x.kind === 'tell' ? `${EXCEPTION.tip} Its ${x.tell} is on the board.` : x.kind === 'lever' ? leverTip(s, x) : EXCEPTION.tip}${lapsed(s, x) ? ` ${EXCEPTION.lapse}` : ''}`;
// On a part's tag line (beside FALLBACK, SHIELDS …): the full label, when that part is yours to play.
export function progTag(s, p) {
  if (!live(s) || !active(s)) return '';
  const x = exceptionsOf(s).find((y) => y.part === p.id);
  return x ? `<span class="tag rt-exc-tag" title="${esc(excTip(x, s))}">${excLabel}</span>` : '';
}
export const progExc = (s, p) => !!live(s) && active(s) && exceptionsOf(s).some((x) => x.part === p.id);
