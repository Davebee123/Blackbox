// Routines on screen (routines.mjs is the model, routine-lang.mjs the words): the Loadout's Program page and the
// program's marks on the fight board. The page is round 24's terminal (*A · Editor*): the routine's file is the editor,
// one sentence a line, each line's RAM and what it did in the sample fight beside it; the head (ON, the file, RAM,
// builds, Test, the drawer), the status bar and the console under it. routines-ui.mjs keeps the page alive (the text
// area, the suggestions, Find) and paints these pieces into it.
import { glyph } from './glyphs.mjs';
import { ABILITIES } from './data.mjs';
import { said, active, hackerLevel } from './combat.mjs';
import { entries } from './codex.mjs';
import { researchOf, compile } from './routine-lang.mjs';
import { FOUND_BY, foundRt, shownFor, shutFor } from './routine-finds.mjs';
import { TIER } from './research.mjs';
import { ROUTINES, LOCKED, EXCEPTION, BENCH_BUSY, TEST_BUSY, benching, lapsed, leverTip, confirmed, unlocked, programsOf, routineOf, focusBody, bodyName, isBody, ramFor, ramUsed, ramParts, masteredParts, bodyRefs, ramOf, presetsFor, presetNow, live, preview, stackNow, exceptionsOf, wholeFight, benchable, benchOf, CUES, SAMPLE, scriptOf, verdictOf, metBodies } from './routines.mjs';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cap = (t) => String(t).replace(/^./, (c) => c.toUpperCase());
// A tooltip in WoW's grammar (app.js ttCardHtml): "Name: what it does.\n▸ the answer", its kind line in data-tt-kind.
const tipAttrs = (name, does, kind, answer = '') => ` title="${esc(`${cap(name)}: ${does}${answer ? `\n▸ ${answer}` : ''}`)}" data-tt-kind="${esc(kind)}"`;
const skillName = (s, id) => (id === 'spike' ? said(s, 'spike').replace(/^./, (c) => c.toUpperCase()) : ABILITIES[id]?.name || id);
// RAM as cells, one a point (amber; hollow when out of RAM).
export const ramCells = (n, cls = '') => `<span class="pg-rc${cls ? ' ' + cls : ''}" aria-label="${n} RAM">${Array.from({ length: n }, () => '<i></i>').join('')}</span>`;
const bodyIcon = (s, body) => entries(s).flatMap((g) => g.rows).find((r) => r.id === body)?.icon || 'cipher';

// ---------- below level 5 ----------
function lockedMarkup(s) {
  const lv = hackerLevel(s), need = ROUTINES.unlockLevel;
  return `<section class="card rt-locked" title="${esc(LOCKED)}"><h2>Program</h2><h1>${glyph('lock')}${esc(LOCKED)}</h1>
    <span class="rt-lv" aria-label="Level ${lv} of ${need}">${Array.from({ length: need }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}<b>Lv ${lv}/${need}</b></span></section>`;
}

// ---------- the words, coloured ----------
// Skills and gear amber, I and it teal, parts in the part colour, when/and/or as keywords; an error underlined, a lock dotted.
export function lineHtml(L, mark = null) {
  const x = L.text || '', n = x.length;
  if (!n) return '';
  const cls = new Array(n).fill(''), er = new Array(n).fill('');
  for (const sp of L.spans || []) for (let i = Math.max(0, sp.a); i < Math.min(n, sp.b); i++) if (!cls[i] || sp.cls === 'k-num') cls[i] = sp.cls;
  for (const e of L.errs || []) for (let i = Math.max(0, e.a); i < Math.min(n, e.b); i++) er[i] = e.lock ? 'k-lock' : 'k-err';
  if (mark) for (let i = Math.max(0, mark.a); i < Math.min(n, mark.b); i++) er[i] = `${er[i]} k-slot`.trim(); // the word being changed
  let out = '', i = 0;
  while (i < n) { let j = i + 1; while (j < n && cls[j] === cls[i] && er[j] === er[i]) j++; const c = [cls[i], er[i]].filter(Boolean).join(' '), seg = esc(x.slice(i, j)); out += c ? `<span class="${c}">${seg}</span>` : seg; i = j; }
  return out;
}

// ---------- the head: PROGRAM, ON, the file, RAM, the builds, Test, the drawer ----------
const RAM_SRC = {
  level: (n, s) => `Level ${hackerLevel(s)} · ${n}`,
  mastery: (n, s, body) => `Mastered ${masteredParts(s, body)}/${bodyRefs(body).length} · ${n}`,
  gear: (n) => `Gear · up to ${ROUTINES.gearRam} · ${n}`,
};
function ramHead(s, body, used, budget) {
  const src = ramParts(s, body), lv = hackerLevel(s), next = Array.from({ length: 50 - lv }, (_, k) => lv + 1 + k).find((x) => ramOf(x) > src.level) || null;
  const per = ROUTINES.mastery.per, m = masteredParts(s, body), toNext = src.mastery < ROUTINES.mastery.cap ? per - (m % per) : null;
  const ledger = [`${RAM_SRC.level(src.level, s)}${next ? ` · +1 at ${next}` : ''}`, `${RAM_SRC.mastery(src.mastery, s, body)}${toNext ? ` · +1 at ${m + toNext}` : ''}`, RAM_SRC.gear(src.gear)].join('\n');
  const over = used > budget;
  return `<span class="pg-ram${over ? ' over' : ''}" title="${esc(`RAM: ${used} of ${budget} in use. Each line costs what its conditions read; a line past your RAM never runs.\n${ledger}`)}" data-tt-kind="Resource"><small>RAM</small><span class="pg-rc big">${Array.from({ length: Math.max(budget, used) }, (_, k) => `<i class="${k < used ? 'on' : ''}${k >= budget ? ' x' : ''}"></i>`).join('')}</span><b>${used}</b><small>/${budget}</small></span>`;
}
export function headHtml(s, ui, P, tr) {
  const body = ui.body, on = programsOf(s).on, busy = active(s);
  const rev = ui.trRev != null ? `<small class="pg-rev" title="${esc(`Build ${ui.seed + 1} ran on rev ${ui.trRev}${ui.dirty || ui.trRev !== ui.rev ? ': your file has changed since.' : '.'}`)}">rev ${ui.trRev}</small>` : '';
  const res = tr?.result ? (tr.result.win ? `<b class="won">won in ${tr.result.cycles}</b><small> · −${tr.result.lost}%</small>` : '<b class="lost">lost</b>') + rev : '';
  const menu = ui.menu ? `<ul class="pg-menu" role="menu">${metBodies(s).filter(isBody).map((b) => {
    const C = scriptOf(s, b), n = C.rules.length, exc = confirmed(s, b);
    return `<li><button type="button" role="menuitem" data-pg-file="${esc(b)}" aria-current="${b === body}"><span class="pg-fg">${glyph(bodyIcon(s, b))}</span><span class="pg-fn">${esc(bodyName(b))}${exc ? `<i class="pg-excm" title="${esc('Exceptions on: a part this routine doesn\'t cover is yours to play.')}"></i>` : ''}</span><small>${n} line${n === 1 ? '' : 's'}</small>${ramCells(C.used, C.used > C.budget ? 'over' : '')}</button></li>`;
  }).join('')}${foundMenu(s, body)}<li class="pg-mfoot"><button type="button" role="menuitem" data-pg-presets>${glyph('blueprint')}<span>Presets</span></button></li></ul>` : '';
  const test = benchable(body) ? `<button type="button" class="btn small pg-test" data-pg-test${busy ? ` disabled${tipAttrs('Test', TEST_BUSY, 'Practice fight')}` : tipAttrs('Test', `A practice fight against a ${bodyName(body)} at your level, build ${ui.seed + 1}, your routine playing every cycle.`, 'Practice fight', 'Nothing it gives or takes is kept.')}>${glyph('run')}Test</button>` : '';
  return `<header class="pg-head"><span class="pg-title">PROGRAM</span>
    <button type="button" class="pg-on${on ? ' on' : ''}" data-command="program ${on ? 'off' : 'on'}" aria-pressed="${on}"${tipAttrs('Program', on ? 'On. When the timer runs out and you typed nothing, your routine plays the cycle.' : 'Off. When the timer runs out, you repeat your last hit.', 'Switch')}><i></i>${on ? 'ON' : 'OFF'}</button>
    <span class="pg-file"><button type="button" class="pg-fbtn" data-pg-menu aria-expanded="${!!ui.menu}" aria-haspopup="menu"${tipAttrs(bodyName(body), `What your program does against the ${bodyName(body)}. Each virus you've met has its own.`, 'Routine')}>${glyph(bodyIcon(s, body))}<b>${esc(bodyName(body))}</b><span aria-hidden="true">▾</span></button>${menu}</span>
    ${ramHead(s, body, P.used, P.budget)}
    <span class="pg-build" role="group" aria-label="Sample build"${tipAttrs('Sample build', `A ${bodyName(body)} at your level, played by your routine on the real engine.`, 'Build')}><small>build</small>${SAMPLE.seeds.map((x, k) => `<button type="button" data-pg-seed="${k}" aria-pressed="${ui.seed === k}">${k + 1}</button>`).join('')}<span class="pg-res">${res}</span></span>
    ${benchable(body) ? `<button type="button" class="btn small pg-dry${ui.dry ? ' on' : ''}" data-pg-dry${busy ? ' disabled' : ''}${tipAttrs('Dry run', 'Replays build 1\'s sample fight down your lines: what each cycle read, and which line fired.', 'Program')}>▸ Dry run</button>` : ''}${test}<button type="button" class="pg-gear${ui.drawer ? ' on' : ''}" data-pg-drawer aria-expanded="${!!ui.drawer}"${tipAttrs('Settings', 'The rails and what\'s yours.', 'Program')}>${glyph('config')}</button></header>${ui.drawer ? drawerHtml(s, body) : ''}`;
}
// The drawer (r14-layout B): the rails, then this routine's YOURS lamp.
function drawerHtml(s, body) {
  const P = programsOf(s), jo = P.rails.jackOut, exc = confirmed(s, body);
  const lamp = (on, cmd, label, tip, kind, cls = '') => `<button type="button" class="pg-lamp${on ? ' on' : ''}${cls ? ' ' + cls : ''}" data-command="${esc(cmd)}" aria-pressed="${on}"${tipAttrs(label.replace(/<[^>]+>/g, ''), tip, kind)}><i></i>${label}</button>`;
  return `<div class="pg-drawer" role="group" aria-label="Settings">
    <span class="pg-dk">Auto jack-out</span><span class="pg-seg" role="group" aria-label="Auto jack-out"${tipAttrs('Auto jack-out', 'On a run, crossing this Integrity line jacks you out with your pack.', 'Rail')}>${ROUTINES.jackOut.map((v) => `<button type="button" data-command="program jackout ${v || 'off'}" aria-pressed="${jo === v}">${v ? v + '%' : 'Off'}</button>`).join('')}</span>
    ${lamp(P.rails.danger, `program danger ${P.rails.danger ? 'off' : 'on'}`, 'Stop before danger', 'A walk stops before an elite, a boss, the Resident or a vault guard, and waits for you.', 'Rail')}
    ${lamp(P.rails.cues, `program cues ${P.rails.cues ? 'off' : 'on'}`, 'Cues', `While your program plays, a sound when ${Object.values(CUES).map((c) => c.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')}.`, 'Rail')}
    <span class="pg-dsep" aria-hidden="true"></span>
    ${lamp(exc, `program ${body} confirm${exc ? ' off' : ''}`, EXCEPTION.label, exc ? 'On: a part this routine has no line for is yours to play. Unanswered for 2 cycles, my moves play it.' : 'Off: my moves play every part this routine has no line for.', 'This routine', 'exc')}
    ${benchable(body) ? `<span class="pg-dsep" aria-hidden="true"></span><button type="button" class="pg-lamp" data-command="program ${esc(body)} bench"${active(s) || benching.body ? ` disabled${tipAttrs('Benchmark', BENCH_BUSY, 'Program')}` : tipAttrs('Benchmark', `Plays this routine, and my moves alone, against ${ROUTINES.bench} builds of the ${bodyName(body)} at your level, on a copy of your save.`, 'Program')}>${glyph('clock')}Bench</button>${benchLedger(s, body)}` : ''}</div>`;
}

// ---------- the editor ----------
// Each line: its number and mark in the gutter (● plays, R out of RAM, a lock, · dead, ! an error), the words, and beside
// it its RAM and what it did in the sample fight.
export function linesHtml(P, tr, ui) {
  return P.lines.map((L0) => {
    let L = L0;
    const quiet = ui.typing && L.n === ui.cur && (L.state === 'error' || L.state === 'lock');
    if (quiet) L = { ...L, errs: [], state: 'typing' };
    const v = quiet ? null : verdictOf(L, tr), cur = L.n === ui.cur ? ' cur' : '', hit = ui.logSel != null && tr?.cyc[ui.logSel]?.line === L.n ? ' hit' : '';
    const g = `<span class="pg-g" aria-hidden="true"><span class="pg-n">${L.n}</span><span class="pg-mk ${v?.cls || ''}">${v?.mark === 'lock' ? glyph('lock') : v?.mark || ''}</span></span>`;
    const side = v && v.short ? `<span class="pg-v ${v.cls}" title="${esc(v.text)}">${L.ram && L.state !== 'error' ? ramCells(L.ram, L.state === 'ram' ? 'over' : '') : '<span class="pg-rc"></span>'}<span class="pg-vt">${esc(v.short)}${v.extra ? `<span class="pg-vx"> · ${esc(v.extra)}</span>` : ''}</span></span>` : '';
    return `<div class="pg-l${cur}${hit}${L.state && L.state !== 'ok' ? ' ' + L.state : ''}" data-n="${L.n}">${g}<span class="pg-c">${lineHtml(L, ui.slot?.n === L.n ? ui.slot : null) || '​'}</span>${side}</div>`;
  }).filter((x, k) => !(ui.example && k === 0)).join('') || (ui.example ? `<div class="pg-l cur pg-ghostline" data-n="1"><span class="pg-g" aria-hidden="true"><span class="pg-n">1</span><span class="pg-mk"></span></span><span class="pg-c">${esc(ui.example)}</span><span class="pg-v"><span class="pg-rc"></span><span class="pg-vt"><kbd>Tab</kbd> writes it</span></span></div>` : '<div class="pg-l cur" data-n="1"><span class="pg-g" aria-hidden="true"><span class="pg-n">1</span><span class="pg-mk"></span></span><span class="pg-c">\u200b</span></div>');
}
export function statusHtml(P, tr, ui) {
  const L = P.lines[ui.cur - 1], v = L && !(ui.typing && (L.state === 'error' || L.state === 'lock')) ? verdictOf(L, tr) : null;
  const stl = `<span class="pg-stl"><b>${esc(ui.body)}.rt</b><span>rev ${ui.rev ?? 1}</span><span>${P.used}/${P.budget} RAM</span>${ui.dirty ? '' : '<span class="ok">saved</span>'}</span>`;
  return `${stl}<span class="pg-pos">Line ${ui.cur}</span><span class="pg-msg ${v?.cls || ''}">${v?.text ? esc(v.text) : !L || L.kind === 'blank' ? '<span class="k-cmt">Tab: what can go here</span>' : ''}</span><button type="button" class="pg-findb" data-pg-find${tipAttrs('Find', 'Searches every phrase by a word: health, armor, timer.', 'Keyword finder', 'Ctrl K')}>${glyph('eye')}Find <kbd>Ctrl K</kbd></button>`;
}

// The dry run's status (round 25's *Lines light*): which line fired this cycle of the sample fight, and its move.
export function dryText(s, c, tr) {
  if (!c.text || c.text === 'hold') return 'nothing fires';
  const [id, pid] = String(c.text).split(' '), move = `${skillName(s, id)}${pid ? ` → ${tr.parts.find((p) => p.id === pid)?.name || pid}` : ''}`;
  return c.line ? `line ${c.line} fires · ${move}` : `my moves · ${move}`;
}

// ---------- what research opens ----------
// Under the editor: each of the virus's parts with its research as three pips (decoded, rule, mastered), its tooltip the
// phrases each tier lets you say of it. A click opens its Codex card.
// A tier's phrases in a few words: what it lets you say of the part.
const TIER_GIST = {
  decoded: () => 'on the board, health, armor',
  rule: (say) => ['its attack timer', 'its warnings', ...(say.some((x) => /would|worth/.test(x)) ? ['its rule'] : [])].join(', '),
  mastered: () => 'its warnings a cycle ahead',
};
export function researchHtml(s, body, here = null) {
  const cx = entries(s).flatMap((g) => g.rows).find((r) => r.id === body)?.key, all = researchOf(s, body);
  const shown = here?.size ? all.filter((p) => here.has(p.ref)) : all, rest = all.length - shown.length;
  const chips = shown.map((p) => {
    const name = p.name || '???', lines = p.tiers.filter((x) => x.say.length).map((x) => `${x.open ? '✓' : '◌'} ${x.at} · ${TIER_GIST[x.tier](x.say)}`);
    const next = p.tiers.find((x) => !x.open);
    return `<button type="button" class="pg-rp${p.name ? '' : ' unknown'}"${cx ? ` data-codex="${esc(cx)}"` : ''}${tipAttrs(name, `Research ${p.n} of ${TIER.mastered}.\n${lines.join('\n')}`, 'Part · research', next ? `Fight it to reach ${next.at}. Click for its Codex card.` : 'Mastered. Click for its Codex card.')}><span class="${p.name ? 'k-part' : 'k-cmt'}">${esc(name)}</span><span class="pg-tiers" aria-label="${p.tiers.filter((x) => x.open).length} of 3 tiers">${p.tiers.map((x) => `<i class="${x.open ? 'on' : ''}"></i>`).join('')}</span></button>`;
  }).join('');
  const more = rest > 0 ? `<button type="button" class="pg-rp more"${cx ? ` data-codex="${esc(cx)}"` : ''}${tipAttrs(`${rest} more`, `The ${bodyName(body)}'s other parts, not in this build.`, 'Codex', 'Click for the Codex.')}>+${rest}</button>` : '';
  return `<div class="pg-research" role="group" aria-label="Research"><span class="pg-rk">Research</span>${chips}${more}</div>`;
}

// ---------- the sample fight in one line (the end card) ----------
export function resultLine(tr, { test = false } = {}) {
  if (!tr) return '<p class="pg-out">No sample fight for this virus.</p>';
  const r = tr.result ? (tr.result.win ? `<b class="won">won</b> in ${tr.result.cycles} cycles` : '<b class="lost">lost</b>') : `${tr.cyc.length}+ cycles`;
  return `<p class="pg-out">${test ? '<b class="pg-tag">TEST</b> · ' : ''}${esc(tr.name)} · ${r} · Integrity 100% → ${tr.end}% · your lines played ${tr.played} of ${tr.cyc.length} cycles</p>`;
}
// The benchmark's ledger (r13-page-readouts B): This and Rotation by wins, cycles and Integrity lost, the better cell teal.
function benchLedger(s, body) {
  const b = benchOf(s, body), rot = routineOf(s, body).benchRot;
  if (benching.body === body) return `<p class="pg-bench"><span class="pg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${benching.n}" aria-valuenow="${benching.at}"><i style="transform:scaleX(${benching.n ? benching.at / benching.n : 0})"></i></span><small>${benching.at}/${benching.n}</small></p>`;
  if (!b) return '';
  const row = (name, x, o, lead) => {
    const c = (v, w, lower) => (v === w ? '' : (lower ? v < w : v > w) ? ' better' : ' worse');
    return `<tr><th>${name}</th><td class="${o ? c(x.wins, o.wins, false) : ''}">${x.wins}/${x.n}</td><td class="${o ? c(x.cycles || 99, o.cycles || 99, true) : ''}">${x.cycles || '—'}</td><td class="${o ? c(x.lost, o.lost, true) : ''}">−${x.lost}%</td></tr>`;
  };
  return `<table class="pg-ledger${b.stale ? ' stale' : ''}"${b.stale ? ' title="Measured before your last change. Run bench again."' : ''}><thead><tr><th></th><th>won</th><th>cycles</th><th>Integrity</th></tr></thead><tbody>${row('This', b, rot)}${rot ? row('Rotation', rot, b) : ''}</tbody></table>`;
}
// ---------- redacted words (round 25's *Decodes*) ----------
// A phrase your research hasn't opened: its words as still static from a seed on its text, a part's name readable and
// the spaces kept.
export const STATIC = '#%*+=01/\\:;';
export function redact(text, names = []) {
  const t = String(text), keep = new Array(t.length).fill(false);
  for (const n of [...names].sort((a, b) => b.length - a.length)) for (const m of t.matchAll(new RegExp(`(?:\\bthe )?${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'))) for (let i = m.index; i < m.index + m[0].length; i++) keep[i] = true;
  let seed = 7;
  for (const ch of t) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return [...t].map((ch, i) => (ch === ' ' || keep[i] ? ch : STATIC[(seed = (seed * 1103515245 + 12345) >>> 0) % STATIC.length])).join('');
}
const redHtml = (t, names) => `<span class="pg-red">${esc(redact(t, names))}</span>`;
// A phrase just opened decodes left to right over DECODE.ms: each letter its static fading as the letter comes in, teal.
// at: ms already played (a repaint mid-decode carries on where it was).
export const DECODE = { ms: 900 };
export function decodeHtml(t, names = [], at = 0) {
  const st = redact(t, names), step = DECODE.ms / Math.max(1, t.length);
  return `<span class="pg-dec">${[...t].map((ch, k) => `<span style="--d:${Math.round(k * step - at)}ms"><i>${esc(st[k])}</i><b>${esc(ch)}</b></span>`).join('')}</span>`;
}

// ---------- the suggestions ----------
// names: the virus's part names (kept readable when redacted); dec: { 'ref@tier': ms played } for phrases decoding now.
export function popHtml(c, ui, { find = null, names = [], dec = {} } = {}) {
  const items = c.items, ix = Math.min(ui.popIx || 0, items.length - 1), sel = items[ix];
  const label = (it) => (it.lock ? redHtml(it.label, names) : it.opens && dec[it.opens] != null ? decodeHtml(it.label, names, dec[it.opens]) : esc(it.label));
  const ico = (it) => (it.lock ? glyph('lock') : it.glyphOf && ABILITIES[it.glyphOf]?.icon ? `<span class="sk-ico" style="--icon:url('ui/icons/${esc(ABILITIES[it.glyphOf].icon)}.svg')" aria-hidden="true"></span>` : glyph(it.icon || 'part'));
  const row = (it, k) => `<li class="pg-it${k === ix ? ' on' : ''}${it.lock ? ' locked' : ''}" data-pg-pi="${k}" role="option" aria-selected="${k === ix}"><span class="pg-ico">${ico(it)}</span><span class="pg-lb ${it.cls}">${label(it)}</span><span class="pg-kd">${it.why && it.score < 2 ? `≈ ${esc(it.why)}` : esc(it.kind || '')}</span>${it.ram ? ramCells(it.ram) : '<span class="pg-rc"></span>'}</li>`;
  const red = (t) => (sel.lock ? redHtml(t, names) : esc(t));
  const doc = sel ? `<div class="pg-doc"><b class="${sel.cls}">${red(sel.doc[0])}</b><small>${esc(sel.doc[1])}</small>${sel.doc[2] ? `<p>${red(sel.doc[2])}</p>` : ''}${sel.lock ? `<p class="pg-lockp">${glyph('lock')}${esc(sel.lock)}</p>` : sel.doc[3] ? `<p class="pg-ans">${esc(sel.doc[3])}</p>` : ''}</div>` : '';
  return `${find != null ? `<label class="pg-find">${glyph('eye')}<input data-pg-findq value="${esc(find)}" placeholder="find a word: health, armor, timer" aria-label="Find a word" autocomplete="off" spellcheck="false"><button type="button" class="pg-x" data-pg-close aria-label="Close">×</button></label>` : ''}<div class="pg-popb"><ul class="pg-list" role="listbox" aria-label="Suggestions">${items.map(row).join('')}</ul>${doc}</div><p class="pg-keys"><kbd>Tab</kbd> ${c.slot ? 'swaps it in' : 'takes it'} · <kbd>↑</kbd><kbd>↓</kbd> picks · <kbd>Esc</kbd> closes${find == null ? ' · <kbd>Ctrl</kbd><kbd>K</kbd> finds any word' : ''}</p>`;
}

// ---------- routines you find (round 25's *Under yours*) ----------
// A found file in the editor's colours: each line its number, its words and its RAM; a line your research or bar can't
// run struck through with what opens it. take: each line that runs gets ‹ to take it across.
function foundFile(s, f, take = false) {
  const C = compile(s, f.body, f.lines);
  const ram = C.lines.filter((L) => L.state === 'ok').reduce((n, L) => n + L.ram, 0);
  const rows = C.lines.map((L, i) => {
    const lock = L.state === 'lock', blank = L.kind === 'blank', can = take && !blank && !lock && L.state !== 'error';
    const act = take ? (can ? `<button type="button" class="rf-take" data-rf-take="${esc(f.id)}:${i}"${tipAttrs('Take', 'Adds this line to the end of your routine.', 'Line')}>‹</button>` : '<span class="rf-take0"></span>') : '';
    return `<div class="rf-fl${lock ? ' locked' : ''}${blank ? ' cmt' : ''}"${lock ? ` title="${esc(`Locked: ${L.lock}.`)}"` : ''}>${act}<span class="rf-fn">${i + 1}</span><span class="rf-fx">${lineHtml(L) || '​'}</span>${lock ? `<span class="rf-why">${esc(L.lock)}</span>` : blank ? '<span></span>' : `<span class="rf-rc">${L.ram}R</span>`}</div>`;
  }).join('');
  return { rows, ram, budget: C.budget };
}
// The find: a document card in the journal card's grammar (app.js shows it over the map while s.foundCard is set).
export function foundCardMarkup(s) {
  const f = FOUND_BY[s.foundCard];
  if (!f) return '';
  const x = fileOf(s, f), at = foundRt(s)[f.id] || {};
  return `<section class="pz-card jr-card rf-card" id="rf-card" role="dialog" aria-label="${esc(`Found: ${f.file}`)}">
    <header class="pz-head"><p class="pz-kick">Found · routine</p><h1>${esc(f.file)}</h1><p class="jr-by"><span><i>${esc(f.author)}</i> · ${esc(f.role)}</span><span>${esc([f.date, at.where].filter(Boolean).join(' · '))}</span></p></header>
    <div class="pg rf-file">${x.rows}<div class="rf-foot"><span>${x.ram}/${x.budget} RAM for you</span><span>${esc(bodyName(f.body))}</span></div></div>
    <div class="jr-acts"><button type="button" class="btn primary" data-rf-done>Continue <kbd>Enter</kbd></button><button type="button" class="btn" data-rf-open>Programs ›</button></div></section>`;
}
const fileOf = (s, f, take = false) => foundFile(s, f, take);
// On the Program page, under your routine: each found file for this virus, a ribbon (its name, author, date and place,
// its RAM, Test it, ×) over its lines, each with ‹ to take it across.
export function foundPaneHtml(s, body) {
  return shownFor(s, body).map((f) => {
    const x = fileOf(s, f, true), at = foundRt(s)[f.id] || {};
    return `<section class="rf-pane" aria-label="${esc(f.file)}"><div class="rf-rib"><b>${esc(f.file)}</b><span><i>${esc(f.author)}</i> · ${esc([f.date, at.where].filter(Boolean).join(' · '))}</span><span class="rf-rr">${x.ram}/${x.budget} RAM</span>${benchable(body) ? `<button type="button" class="btn small" data-rf-test="${esc(f.id)}"${active(s) ? ` disabled${tipAttrs('Test it', TEST_BUSY, 'Practice fight')}` : tipAttrs('Test it', `A practice fight against a ${bodyName(body)} at your level, ${f.author}'s routine playing every cycle.`, 'Practice fight', 'Nothing it gives or takes is kept.')}>Test it</button>` : ''}<button type="button" class="btn small rf-x" data-rf-shut="${esc(f.id)}"${tipAttrs('Close', `Folds ${f.file} away. The file menu brings it back.`, 'Found routine')}>×</button></div>${x.rows}</section>`;
  }).join('');
}
// The file menu's found files folded away for this virus: a click brings one back.
const foundMenu = (s, body) => shutFor(s, body).map((f) => `<li><button type="button" role="menuitem" data-rf-unshut="${esc(f.id)}"><span class="pg-fg">${glyph('source')}</span><span class="pg-fn">${esc(f.file)} <i>${esc(f.author)}</i></span><small>found</small></button></li>`).join('');

// ---------- presets (r13-page-presets B · Cards) ----------
export function presetsHtml(s, body) {
  const now = presetNow(s, body), R = routineOf(s, body);
  const card = (id, name, icon, tip, lines, on) => `<button type="button" class="pg-card${on ? ' on' : ''}" data-command="program ${esc(body)} preset ${esc(id)}" aria-pressed="${on}" title="${esc(tip)}"><span class="pg-ch">${glyph(icon)}<b>${esc(name)}</b>${ramCells(scriptOf(s, body, lines).used)}</span>${lines.length ? `<ol>${lines.map((x) => `<li>${lineHtml(scriptOf(s, body, [x]).lines[0])}</li>`).join('')}</ol>` : '<p class="k-cmt">No lines: my moves play every cycle.</p>'}</button>`;
  return `<section class="pg-presets" aria-label="Presets"><p class="pg-cmdl"><span class="pg-ps">&gt;</span> presets ${esc(body)}${R.undo ? ` <button type="button" class="btn small" data-command="program ${esc(body)} undo">↶ Undo</button>` : ''}<button type="button" class="pg-x" data-pg-presets aria-label="Close">×</button></p>
    <div class="pg-cards">${card('rotation', 'My moves', 'cron', 'No lines: your rotation plays the whole fight.', [], !R.lines.some((x) => x.trim()))}${presetsFor(s, body).map((p) => card(p.id, p.name, p.icon, p.tip, p.lines, p.id === now)).join('')}</div></section>`;
}

// ---------- the page ----------
// The whole page as markup (a first paint, and the tests'); routines-ui.mjs mounts it once and repaints its pieces.
export function programPage(s, ui) {
  const P = scriptOf(s, ui.body, ui.lines), tr = ui.tr ?? null;
  return `<div class="pg" data-pg-body="${esc(ui.body)}">${headHtml(s, ui, P, tr)}${ui.presets ? presetsHtml(s, ui.body) : ''}<div class="pg-ed"><div class="pg-code"><div class="pg-pre" aria-hidden="true">${linesHtml(P, tr, ui)}</div><textarea class="pg-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${esc(bodyName(ui.body))}">${esc(ui.lines.join('\n'))}</textarea><div class="pg-ghost" aria-hidden="true" hidden></div><div class="pg-pop" hidden></div><div class="pg-mirror" aria-hidden="true"></div></div></div><div class="pg-found">${foundPaneHtml(s, ui.body)}</div><div class="pg-resw">${researchHtml(s, ui.body, tr ? new Set(tr.parts.map((p) => p.ref)) : null)}</div><div class="pg-status">${statusHtml(P, tr, ui)}</div></div>`;
}
// The Loadout's Program tab: a host the page lives in (routines-ui.mjs mounts it), so a redraw never takes the editor
// out from under your typing. Below level 5, the lock.
export function programMarkup(s) {
  if (!unlocked(s)) return lockedMarkup(s);
  return `<div class="pg-host" data-pg-host="${esc(focusBody(s))}"></div>`;
}

// ---------- the board ----------
// Who plays (r13-fight-who B · The row): the You row and the strip read ⟳ Program while it plays (it played the last
// cycle), You when you type. The next move (r13-fight-move B · Pips): the ghost is the key's icon and the skill on one
// chip, its line a teal corner tag (⟳ for my moves); under You, the script as pips, each line's reason marked. Yours
// (r13-fight-yours B · Hand back): a part the program leaves to you wears YOURS │ 1 hit ⟳, then ⟳ BACK for the cycle
// after your hit.
const on = (s) => live(s) && active(s);
const away = (s) => on(s) && !s.encounter.queue && !!programsOf(s).away;
const AUTO = ['Autoplay', 'It plays each cycle you leave the timer to run out.', 'Your program', 'Type an order to take over. Leave the timer and it plays again.'];
const YOU = ['Your move', 'You played the last cycle.', 'You', 'Leave the timer and your program plays the next.'];
const tipOf = ([name, does, kind, answer]) => tipAttrs(name, does, kind, answer);
// The strip's first cell (view.mjs): ⟳ Program while it plays, else what it said.
export const progStrip = (s, said0) => (away(s) ? `<span class="ps-you pg-auto"${tipOf(AUTO)}>⟳ Program</span>` : `<span class="ps-you">${said0}</span>`);
// The You row's name cell: who plays, then the pips.
export function progYou(s) {
  const who = away(s) ? `<span class="you-top pg-who"${tipOf(AUTO)}><b>⟳ Program</b></span>` : '<span class="you-top"><b>You</b></span>';
  return who + (on(s) && !s.encounter.queue ? pipsHtml(s) : '');
}
// The next move: { id, name, icon, part, line }.
function nextMove(s) {
  if (!on(s) || s.encounter.queue) return null;
  const d = preview(s);
  if (!d || d.hold) return null;
  const [id] = d.text.split(' '), a = ABILITIES[id];
  return { id, name: skillName(s, id), icon: glyph(a?.verb || 'hit'), verb: a?.verb || 'hit', part: d.target ? s.encounter.virus.parts.find((p) => p.id === d.target)?.name || '' : '', line: d.line || 0, armor: d.armor, text: d.text };
}
const lineTag = (m) => `<small class="pg-hn${m.line ? '' : ' rot'}">${m.line || '⟳'}</small>`;
const MARK = { when: '◌', yours: '◆', target: '—', spent: '—', blocked: '—', error: '!', ram: () => glyph('ram'), lock: () => glyph('lock'), locked: () => glyph('lock'), cooling: (r) => `${glyph('clock')}${r.left}` };
const markOf = (r) => { const m = MARK[r.why]; return typeof m === 'function' ? m(r) : m || ''; };
const REASON = {
  fired: (r, m) => `It fires${m ? `: ${m.name}${m.part ? ` → ${m.part}` : ''}` : ''}.`,
  when: () => 'Not now: its condition doesn\'t hold.',
  yours: () => 'Its part is yours: the program leaves it to you.',
  cooling: (r) => `Cooling: ready in ${r.left} ${r.left === 1 ? 'cycle' : 'cycles'}.`,
  spent: () => 'Spent: once a fight.',
  target: () => 'Nothing to hit.',
  locked: (r) => `Locked: ${r.msg}.`,
  lock: (r) => `Locked: ${r.msg.replace(/\.$/, '')}.`,
  ram: () => 'Out of RAM: it never runs.',
  error: () => 'It can\'t run as written.',
  blocked: (r) => `${(r.msg || 'it can\'t act').replace(/^./, (c) => c.toUpperCase())}.`,
  below: (r) => `Not reached: line ${r.by} fires first.`,
};
const SHORT = { when: 'not now', yours: 'its part is yours', cooling: (r) => `ready in ${r.left}`, spent: 'spent', target: 'nothing to hit', locked: 'locked', lock: 'locked', ram: 'out of RAM', error: 'can\'t run', blocked: (r) => r.msg || 'blocked' };
const PIPS = 5; // the first few lines as pips; the rest fold into a count
function pipsHtml(s) {
  const st = stackNow(s);
  if (!st) return '';
  const m = nextMove(s), lit = (r) => r.why === 'fired';
  const pip = (r) => `<i class="pg-pip w-${r.why}"${tipAttrs(`Line ${r.n}`, `“${r.text.trim()}” ${REASON[r.why]?.(r, m) || ''}`, 'Your program')}><b>${r.n}</b>${lit(r) || r.why === 'below' ? '' : `<u>${markOf(r)}</u>`}</i>`;
  const shown = st.rows.slice(0, PIPS), more = st.rows.length - shown.length;
  const rot = st.line === 0;
  return `<span class="pg-pips">${shown.map(pip).join('')}${more > 0 ? `<i class="pg-pip more"${tipAttrs(`${more} more ${more === 1 ? 'line' : 'lines'}`, st.rows.slice(PIPS).map((r) => `${r.n} ${r.why === 'fired' ? 'fires' : typeof SHORT[r.why] === 'function' ? SHORT[r.why](r) : SHORT[r.why] || 'not reached'}`).join('. ') + '.', 'Your program')}>+${more}</i>` : ''}<i class="pg-pip rot ${rot ? 'w-fired' : 'w-below'}"${tipAttrs('My moves', rot ? 'No line fits, so my moves play it.' : 'Not reached: a line fires first.', 'When no line fits')}><b>⟳</b></i></span>`;
}
// The ghost's tooltip: what fires, then why the lines above it sat out.
function whyText(s, m) {
  const st = stackNow(s), rows = st ? st.rows.filter((r) => r.n < (m.line || Infinity) && r.why !== 'below') : [];
  const head = m.line ? `Line ${m.line} fires: “${st?.rows.find((r) => r.n === m.line)?.text.trim() || ''}”.` : 'No line fits: my moves play it.';
  const skip = rows.map((r) => `${r.n} ${typeof SHORT[r.why] === 'function' ? SHORT[r.why](r) : SHORT[r.why] || 'not reached'}`);
  return `${head}${skip.length ? ` Skipped: ${skip.join(', ')}.` : ''}`;
}
// The phone's HUD line (its You row is gone): ⟳ and the move's icon beside your bar. An <i>, never a span: the HUD's
// update writes its number into the bar's first span.
export function progHud(s) {
  const m = nextMove(s);
  return m ? `<i class="pg-hud"${tipAttrs(`${m.name}${m.part ? ` → ${m.part}` : ''}`, whyText(s, m), 'Your program\'s next move')}>⟳${m.icon}${lineTag(m)}</i>` : '';
}
const YOURS = 'Yours';
const yoursMark = (cls, tip, k = '') => `<div class="intent prog ${cls}"${k} title="${esc(tip)}"><strong>${YOURS}</strong></div>`;
// The program's next move in your row's Now cell; or, when all that's left is yours, that it's yours.
export function progNow(s) {
  if (!on(s) || s.encounter.queue) return null;
  const d = preview(s);
  if (!d) return null;
  if (d.hold) return yoursMark('mine exc', `${YOURS}: ${d.whole ? EXCEPTION.fight : 'Your program has no line for what is left, so nothing fires when the timer runs out.'}`, ` data-k="you@${s.encounter.cycle}"`);
  const m = nextMove(s);
  return `<div class="intent mine prog ghost verb-${m.verb}" data-k="you@${s.encounter.cycle}" data-at="${esc(d.target || '')}"${tipAttrs(`${m.name}${m.part ? ` → ${m.part}` : ''}`, whyText(s, m), 'Your program\'s next move', 'Type anything to override it this cycle.')}><span class="pg-gi">${m.icon}</span><b>${esc(m.name)}</b>${lineTag(m)}</div>`;
}
// A boss, a lair's boss, a Resident or a crew boss: one mark on the fight's header, the whole fight is yours.
export function progFight(s) {
  if (!on(s) || !wholeFight(s)) return '';
  return `<span class="tag rt-exc-tag pg-yours"${tipAttrs(YOURS, EXCEPTION.fight, 'No line')}><strong>${YOURS}</strong></span>`;
}
// The part the program will hit: its target (for the aim pip and the ghost on its row).
export function progTarget(s) {
  if (!on(s) || s.encounter.queue) return null;
  const d = preview(s);
  return d && !d.hold ? d.target || null : null;
}
// The program's next move as a command ({ ability, target }): what the Mimic's beat cell previews (view.mjs).
export function progMove(s) {
  const d = on(s) && !s.encounter.queue ? preview(s) : null;
  if (!d || d.hold) return null;
  const [ability, target] = d.text.split(' ');
  return { ability, target: target || null };
}
export function progText(s) {
  const d = on(s) && !s.encounter.queue ? preview(s) : null;
  return d && !d.hold ? '⟳ ' + said(s, d.text) : null;
}
// On a part's row: the ghosted command it's about to take, or YOURS (that part is yours to play).
export function progOnPart(s, p) {
  if (!on(s)) return '';
  const x = exceptionsOf(s).find((y) => y.part === p.id);
  if (x) return yoursMark('exc-mark', yoursTip(s, x));
  const d = s.encounter.queue ? null : preview(s);
  if (!d || d.hold || d.target !== p.id) return '';
  const [id] = d.text.split(' ');
  return `<div class="intent prog ghost-on" title="${esc(`Your program's next move: ${said(s, d.text)}.`)}">⟳ ${esc(skillName(s, id))}</div>`;
}
// Yours, in WoW's grammar: what has no line, that it's left to you, and that one hit hands it back (a sync-only part
// stays yours). An unanswered part lapses to my moves after ROUTINES.lapse cycles: said here too.
function yoursTip(s, x) {
  const name = s.encounter.virus.parts.find((p) => p.id === x.part)?.name || 'part';
  const what = x.sync ? EXCEPTION.sync : `Your program has no line for the ${name}${x.kind === 'tell' ? `'s ${x.tell}` : x.kind === 'lever' ? '\'s rule' : ''}, so it leaves ${x.kind === 'part' ? 'it' : 'this part'} to you.`;
  const lapse = x.sync ? '' : lapsed(s, x) ? ` ${EXCEPTION.lapse}` : ` Left for ${ROUTINES.lapse} cycles, my moves play it.`;
  return `${YOURS}: ${what}${lapse}${x.sync ? '' : '\n▸ Hit it once and your program takes it back.'}`;
}
const yoursIcon = (s, x) => { const p = s.encounter.virus.parts.find((y) => y.id === x.part); return x.kind === 'tell' ? '⚠' : p?.lock || x.kind === 'lever' ? glyph('lock') : '◆'; };
// On a part's tag line (beside FALLBACK, SHIELDS …): YOURS │ 1 hit ⟳ while it's yours, ⟳ BACK the cycle after your hit.
export function progTag(s, p) {
  if (!on(s)) return '';
  const x = exceptionsOf(s).find((y) => y.part === p.id);
  if (x) return `<span class="tag rt-exc-tag pg-yours" title="${esc(yoursTip(s, x))}" data-tt-kind="No line">${yoursIcon(s, x)}<strong>${YOURS}</strong>${x.sync ? '' : '<i class="pg-ret"><span class="pg-1h">1 hit</span><b>⟳</b></i>'}</span>`;
  const n = s.encounter.program?.played?.[p.id];
  return n != null && s.encounter.cycle - n <= 1 ? `<span class="tag pg-back"${tipAttrs('Back', 'You hit it: your program plays it from here.', 'Your program')}>⟳ Back</span>` : '';
}
export const progExc = (s, p) => !!on(s) && exceptionsOf(s).some((x) => x.part === p.id);

// ---------- Test: a practice fight ----------
// The board's head says it's a test (a teal tag: your program at practice).
export function progTest(s) {
  const T = s.encounter?.test;
  return T ? `<span class="tag pg-test-tag"${tipAttrs('Test', 'A practice fight on a copy of your save. Nothing it gives or takes is kept.', 'Practice fight', 'Esc or Stop leaves it.')}>TEST · build ${T.k + 1}</span>` : '';
}
// Its end: a small card in the spoils card's grammar, with Again and Back to the program.
export function testCardMarkup(tr) {
  if (!tr) return '';
  const r = tr.result, k = tr.test?.k ?? 0;
  const res = r ? (r.win ? `<b class="won">won</b> in ${r.cycles} cycles` : '<b class="lost">lost</b>') : `stopped at ${tr.cyc.length}`;
  return `<div class="sp-card pg-tcard" role="status"><i class="sp-corner tl"></i><i class="sp-corner tr"></i><i class="sp-corner bl"></i><i class="sp-corner br"></i>
    <header class="sp-head"><span class="sp-kicker">TEST · build ${k + 1}</span><strong class="sp-name">${esc(tr.name)}</strong><span class="sp-meta">${res} · Integrity 100% → ${tr.end}% · your lines played ${tr.played} of ${tr.cyc.length}</span></header>
    <div class="pg-tacts"><button type="button" class="btn" data-test-again>Again</button><button type="button" class="sp-go" data-spoils-go data-test-back>Back to the program <kbd>Enter</kbd></button></div></div>`;
}
