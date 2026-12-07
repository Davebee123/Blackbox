// The Codex's Collection tab, the Ledger (collection.mjs is the model): the index on the left, each entry with its n of
// N and a thin bar; the entry on the right, one line a slot under its section (Uniques, each set, Mastered, Beaten,
// Feats): its icon, its name or ???, a muted hint, and the date it first came. The rule behind a line is its tooltip.
// Amber is what you've collected, a set piece in the set's green; ??? is gray. On a phone the index folds as the Codex's.
import { esc, earnCells, earnTip } from './view.mjs';
import { earnedOf, pinsOf, PIN_MAX } from './earned.mjs';
import { glyph } from './glyphs.mjs';
import { UNIQUES, tierPair } from './combat.mjs';
import { JACKPOT } from './gear.mjs';
import { RESEARCH } from './research.mjs';
import { achById, pieceInBuild } from './achievements.mjs';
import { logOf, logTotals } from './collection-log.mjs';
import { journalLedgerMarkup } from './journals-view.mjs';

const UNKNOWN = '???';
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (t) => (t > 1 ? `${MON[new Date(t).getMonth()]} ${new Date(t).getDate()}` : '');
const SLOT_ICON = { Exploit: 'exploit', Proxy: 'relay', Shell: 'module', Script: 'cipher', Implant: 'injector' };
const ICON = { family: 'worm', strain: 'cipher', guard: 'watchman', boss: 'bounty', floor: 'node', other: 'crate', journal: 'letter' };
const KIND = { family: 'Family', strain: 'Strain', guard: 'Guard', boss: 'Boss', floor: 'Floor', other: 'Source', journal: 'Lore' };
const LABEL = { unique: 'Uniques', mastered: 'Mastered', beaten: 'Beaten', feat: 'Feats' };
// A Hall of Fame's or a head start's odds (gear.mjs JACKPOT, combat.mjs jackpotOdds), the item's own (a pair splits its
// roll): a kill on its floors, an elite's, a boss's, and a Hall of Fame's deeper. '' for any other unique.
const TIER_NAME = { jackpot: 'Hall of Fame', headstart: 'head start' };
const oneIn = (p) => `1 in ${Math.round(1 / p).toLocaleString('en-US')}`;
export function tierOdds(u) {
  const J = u && JACKPOT[u.tier];
  if (!J || !TIER_NAME[u.tier]) return '';
  const p = J.odds / Math.max(1, tierPair(u.tier, u.floor).length);
  const to = Math.min(8, u.floor + (J.reach || 0)), where = to > u.floor ? `floors ${u.floor}–${to}` : `floor ${u.floor}`;
  return `${oneIn(p)} a kill on ${where}, ${oneIn(p * J.elite)} an elite, ${oneIn(p * J.boss)} a boss${J.deeper ? '; a tenth as often deeper' : ''}.`;
}
const bar = (n, N, cls = '') => `<i class="lg-bar${cls ? ' ' + cls : ''}" aria-hidden="true"><b style="width:${Math.round((n / Math.max(1, N)) * 100)}%"></b></i>`;
const count = (n, N, tip) => `<small class="lg-n${N && n >= N ? ' full' : ''}"${tip ? ` title="${esc(tip)}"` : ''}>${n}/${N}</small>`;
const cap = (t) => t.replace(/^[a-z]/, (c) => c.toUpperCase());
const since = (t) => (t > 1 ? ` First on ${day(t)}.` : t === 1 ? ' From before the log.' : '');

// An earned piece you lack (earned.mjs, the Segments look): its name muted from the start; in the hint column a cell a
// count and the goal with n/N; where the date goes, its pin (up to three, on the map under Contracts).
function earnLine(s, x) {
  if (!pieceInBuild(UNIQUES[x.key])) return `<li class="lg-line earn later${x.kind === 'set' ? ' set' : ''}" title="${esc(`${x.name}: Full game. The demo ends before its count can fill.`)}"><span class="lg-ico" aria-hidden="true">${glyph(SLOT_ICON[x.slot] || 'item')}</span><b class="lg-earn">${esc(x.name)}</b><span class="lg-goal"><small class="ach-later">Full game</small></span></li>`; // past what a demo run reaches (achievements.mjs pieceInBuild)
  const p = earnedOf(s, x.key), pinned = pinsOf(s).includes(x.key), full = !pinned && pinsOf(s).length >= PIN_MAX;
  const pin = `<button type="button" class="lg-pin${pinned ? ' on' : ''}" data-command="${pinned ? 'unpin' : 'pin'} ${esc(x.key)}" aria-pressed="${pinned}"${full ? ' disabled' : ''} title="${esc(pinned ? 'Unpin it from the map.' : full ? `Pins are full (${PIN_MAX}).` : 'Pin it to the map.')}" aria-label="${pinned ? 'Unpin' : 'Pin'} ${esc(x.name)}">${glyph('pin')}</button>`;
  return `<li class="lg-line earn${x.kind === 'set' ? ' set' : ''}" title="${esc(earnTip(s, x.key))}"><span class="lg-ico" aria-hidden="true">${glyph(SLOT_ICON[x.slot] || 'item')}</span><b class="lg-earn">${esc(x.name)}</b><span class="lg-goal">${earnCells(p)}<small>${esc(p.text)} ${p.n}/${p.of}</small></span>${pin}</li>`;
}
// One line: { icon, name (null: ???), hint, tip, cls }.
function line(e, x, s) {
  if (x.earn && !x.got && s) return earnLine(s, x);
  const where = (e.group === 'floor' ? `${e.name}'s ${x.where?.toLowerCase()}` : e.name) || 'its source';
  let icon = 'item', name = null, hint = '', tip = '', cls = '';
  if (x.kind === 'unique' || x.kind === 'set') {
    const u = UNIQUES[x.key], odds = tierOdds(u), kind = x.kind === 'set' ? `${x.slot} from the ${x.setName} set` : `${TIER_NAME[u?.tier] || 'unique'} ${x.slot}`;
    icon = SLOT_ICON[x.slot] || 'item'; cls = x.got ? (x.kind === 'set' ? 'iname r-set' : 'iname r-zeroday') : '';
    name = x.got ? x.name : null;
    hint = x.got ? x.slot : [`Lv ${x.level}`, e.group === 'floor' ? x.where : ''].filter(Boolean).join(' · ');
    tip = x.got ? `${x.name}: ${cap(kind)}, level ${x.level}.${since(x.when)}${odds ? `\n▸ ${odds}` : ''}${u?.flavour ? `\n▸ ${u.flavour}` : ''}` : `${UNKNOWN}: A ${kind}, level ${x.level}.\n▸ ${odds || `Drops from ${where}.`}`;
  } else if (x.kind === 'mastered') {
    icon = 'mastered'; name = x.name;
    tip = x.name ? `${x.name}: ${x.got ? `Mastered.${since(x.when)}` : `Research ${Math.min(x.n, RESEARCH.max)} of ${RESEARCH.max}.\n▸ Break it, cut its move and answer its tells.`}` : `${UNKNOWN}: A part met from level ${x.level}.`;
  } else if (x.kind === 'beaten') {
    icon = 'kill'; name = x.name; hint = x.got ? '' : x.rule.replace(/\.$/, '');
    tip = `${x.name}: ${x.got ? `Done.${since(x.when)}` : x.rule}`;
  } else {
    const a = achById(x.ach), hidden = a?.hidden && !x.got;
    icon = 'medal'; name = a ? (hidden ? null : a.name) : x.ach; hint = x.got ? '' : hidden ? a.hint.replace(/\.$/, '') : a?.rule.replace(/\.$/, '') || '';
    tip = `${hidden ? UNKNOWN : a?.name || x.ach}: Achievement. ${hidden ? a.hint : a?.rule || ''}${since(x.when)}`;
  }
  const research = x.kind === 'mastered' && !x.got ? `<span class="lg-rs">${bar(Math.min(x.n, RESEARCH.max), RESEARCH.max)}<small>${Math.min(x.n, RESEARCH.max)}/${RESEARCH.max}</small></span>` : `<small class="lg-hint">${esc(hint)}</small>`;
  return `<li class="lg-line${x.got ? ' got' : ''}${x.kind === 'set' ? ' set' : ''}" title="${esc(tip)}"><span class="lg-ico" aria-hidden="true">${glyph(icon)}</span><b class="${name ? cls : 'unk'}">${esc(name || UNKNOWN)}</b>${research}<time>${esc(day(x.when))}</time></li>`;
}
function entryMarkup(e, s, jr) {
  const head = `<header class="lg-head"><div class="cx-title"><h2>${KIND[e.group]}${(e.group === 'floor' || e.group === 'boss') && e.lv ? ` <span class="tag dim">Lv ${e.lv}+</span>` : ''}</h2><h1${e.name ? '' : ' class="unknown"'}>${esc(e.name || UNKNOWN)}</h1></div><div class="lg-total"><b>${e.have}<small>/${e.total}</small></b>${bar(e.have, e.total)}</div></header>`;
  if (e.group === 'journal') return head + journalLedgerMarkup(s, jr); // the timeline, the writers, the reading view
  const secs = e.sections.map((sec) => {
    const dark = sec.kind === 'mastered' ? sec.slots.filter((x) => !x.name && !x.got) : [], shown = sec.slots.filter((x) => !dark.includes(x));
    const lines = shown.map((x) => line(e, sec.kind === 'set' ? { ...x, setName: sec.name } : x, s)).join('') + (dark.length ? `<li class="lg-line lg-dark" title="${esc(`${dark.length} unseen: Parts you haven't met yet.\n▸ Meet one in a fight to name it.`)}"><span class="lg-ico" aria-hidden="true"><i class="cx-none"></i></span><small class="lg-hint">${dark.length} unseen</small></li>` : ''); // parts you haven't met: one line, not a ??? each
    const kick = sec.kind === 'set'
      ? `<span class="lg-setname">${esc(sec.name)}</span>${count(sec.have, sec.of, `${sec.name}: Set. ${sec.have} of ${sec.of} pieces found, here and elsewhere.`)}`
      : `${LABEL[sec.kind]}${count(sec.slots.filter((x) => x.got).length, sec.slots.length)}`;
    return `<section class="cx-sec"><h3 class="cx-kick">${kick}</h3><ul class="lg-lines">${lines}</ul></section>`;
  }).join('');
  return head + secs;
}
// One group of an index (this tab's and the Codex's): it folds to its heading, and its ??? rows (dark) fold to one
// "N unseen" line that shows them. tab: 'log' or 'codex' (app.js folds), open, more: the ??? shown, row: a row's <li>.
export function foldGroup({ tab, id, name, count: n, open, more, hidden = false, rows, dark, row }) {
  const lit = rows.filter((r) => !dark(r)), off = rows.filter(dark), key = `${tab}:${id}`;
  const moreLi = off.length ? `<li class="lg-more"><button type="button" class="lg-more-b" data-grp-unseen="${key}" aria-expanded="${more}" title="${esc(`${off.length} unseen: What you haven't met yet.\n▸ Click to ${more ? 'hide' : 'show'} them.`)}"><i class="cx-none" aria-hidden="true"></i>${off.length} unseen</button></li>` : '';
  const offLi = (r) => row(r).replace(/^<li/, '<li data-unseen');
  return `<section class="cx-grp lg-grp${open ? ' open' : ''}${more ? ' more' : ''}" aria-label="${esc(name)}"${hidden ? ' hidden' : ''}><h3><button type="button" class="lg-grp-b" data-grp="${key}" aria-expanded="${open}"><span>${esc(name)}</span><small>${n}</small></button></h3><ul>${lit.map(row).join('')}${moreLi}${off.map(offLi).join('')}</ul></section>`;
}
// The top of the Codex's index: its two tabs (the Codex, and the Collection with its count), and the button that
// folds the index away to a rail (app.js codexShut) and back.
export const codexTabs = (on, have, total, shut = false) => `<div class="cx-top"><button type="button" class="cx-side" data-codex-side aria-expanded="${!shut}" title="${shut ? 'Show the index' : 'Hide the index'}" aria-label="${shut ? 'Show the index' : 'Hide the index'}">${shut ? '›' : '‹'}</button><div class="lg-tabs" role="tablist"><button type="button" role="tab" data-codex-tab="codex" aria-selected="${on === 'codex'}"${on === 'codex' ? ' class="on"' : ''}>Codex</button><button type="button" role="tab" data-codex-tab="log" aria-selected="${on === 'log'}"${on === 'log' ? ' class="on"' : ''}>Collection${total ? ` <small>${have}/${total}</small>` : ''}</button></div></div>`;
// What a search finds an entry by: its name and the names you know on it (what you've found, the parts you've named, its
// sets and its feats). Never a ??? slot's: a search doesn't give away what's left.
function findText(e) {
  const out = [e.name || ''];
  for (const sec of e.sections) {
    if (sec.kind === 'set') out.push(sec.name);
    for (const x of sec.slots) {
      if (x.kind === 'feat') { const a = achById(x.ach); if (a && (!a.hidden || x.got)) out.push(a.name); }
      else if ((x.kind === 'unique' || x.kind === 'set') ? x.got || x.earn : x.kind === 'mastered' && x.name) out.push(x.name); // an earned piece is named from the start
    }
  }
  return out.join(' ').toLowerCase();
}
export const finds = (text, q) => !q || String(q).toLowerCase().trim().split(/\s+/).every((w) => text.includes(w));
// The tab. sel: the entry picked (app.js logSel), idx: the phone's index open.
// shut: the index folded to a rail; find: the search (app.js logFind), which hides the rows it doesn't match and opens
// every group. fold: { open: the groups open (null: the entry's own), unseen: the groups showing their ??? rows } (app.js).
// jr: the Journals entry's writer open and entry being read (journals-view.mjs).
export function collectionPageMarkup(s, sel = null, idx = false, shut = false, find = '', jr = {}, fold = {}) {
  const log = logOf(s), all = log.flatMap((g) => g.rows), T = logTotals(log);
  const e = all.find((x) => x.key === sel) || all.find((x) => x.known) || all[0];
  const hit = (r) => finds(findText(r), find);
  const open = new Set(fold.open ?? [e?.group]), unseen = fold.unseen || new Set(), finding = !!String(find).trim();
  const rowLi = (r) => `<li data-find="${esc(findText(r))}"${hit(r) ? '' : ' hidden'}><button type="button" class="cx-row lg-row${r.known ? '' : ' unknown'}${r === e ? ' on' : ''}" data-log="${esc(r.key)}" aria-current="${r === e}"><span class="cx-ico" aria-hidden="true">${r.known ? glyph(ICON[r.group]) : '<i class="cx-none"></i>'}</span><span class="cx-name${r.name ? '' : ' nameless'}">${esc(r.name || UNKNOWN)}</span>${count(r.have, r.total)}${bar(r.have, r.total, 'thin')}</button></li>`;
  const rows = log.map((g) => foldGroup({ tab: 'log', id: g.id, name: g.name, count: `${g.have}/${g.total}`, open: open.has(g.id), more: unseen.has(g.id), hidden: !g.rows.some(hit), rows: g.rows, dark: (r) => !r.name && r !== e, row: rowLi })).join('');
  const none = !all.some(hit);
  return `<div class="cx-page${idx ? ' idx-open' : ''}${shut ? ' side-shut' : ''}">
    <nav class="cx-index card" aria-label="Collection index" data-keep="cx-index-log">${codexTabs('log', T.have, T.total, shut)}<button type="button" class="cx-fold" data-codex-fold aria-expanded="${idx}"><span class="cx-label">Index</span><b>${esc(e?.name || UNKNOWN)}</b><span class="cx-caret" aria-hidden="true">${idx ? '▴' : '▾'}</span></button><div class="cx-groups${finding ? ' finding' : ''}"><input type="search" id="lg-find" class="lg-find" placeholder="Search" value="${esc(find)}" aria-label="Search the collection log" autocomplete="off" spellcheck="false"><p class="lg-none"${none ? '' : ' hidden'}>No match.</p>${rows}</div></nav>
    <article class="cx-entry card lg-entry" aria-label="Collection entry" data-log-entry="${esc(e?.key || '')}">${e ? entryMarkup(e, s, jr) : ''}</article></div>`;
}
