// The demo's cards (docs/demo-plan.md Phase 1): the telemetry question, asked once after your first jack out, and the
// end-of-demo card, which opens when the last floor's chain is delivered and ends play.
import { BOSSES, FLOORS, SUBCLASS } from './data.mjs';
import { BASES, SLOT_KINDS } from './gear.mjs';
import { glyph } from './glyphs.mjs';
import { UNIQUES, hackerLevel, stashItem } from './combat.mjs';
import { itemLabel, shownRarity } from './gear.mjs';
import { glyphMarkup } from './protocol-glyphs.mjs';
import { LINKS, DEMO, DEMO_BUILD, PLAY_DATA_TIP } from './demo.mjs';
import { JOURNALS, JOURNAL_BY, foundOf } from './journals.mjs';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clock = (ms) => { const m = Math.floor((ms || 0) / 60000); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
const link = (href, label, tip, primary = false) => (href ? `<a class="btn${primary ? ' primary' : ''}" href="${esc(href)}" target="_blank" rel="noopener" title="${esc(tip)}">${label}</a>` : `<button type="button" class="btn" disabled title="${esc(`${tip}\nNot linked yet.`)}">${label}</button>`);

export function askMarkup() {
  const tip = PLAY_DATA_TIP;
  return `<section class="card tm-ask" role="dialog" aria-label="Play data"><h2 title="${esc(tip)}">Play data</h2><p class="svc-line">Share anonymous play data to help tune the demo?</p>
    <div class="row"><button type="button" class="btn primary" data-tm="yes">Share</button><button type="button" class="btn" data-tm="no">No thanks</button></div></section>`;
}

// The demo's journals: the entries on floors 1 and 2.
const DEMO_JOURNALS = JOURNALS.filter((e) => e.floor <= 2);
// The open thread the end card leaves: wick's sticky note, once moth's entry about it is found.
export const THREAD_JOURNAL = 'moth-2088-03-12';
// What the run came to: { ms, level, bosses, uniques, journals, of }.
export function endStats(s) {
  return {
    journals: DEMO_JOURNALS.filter((e) => foundOf(s)[e.id]).length, of: DEMO_JOURNALS.length,
    ms: s.pace?.ms || 0, level: hackerLevel(s),
    bosses: Object.entries(s.dex?.won || {}).filter(([id, n]) => n > 0 && BOSSES[id]).length,
    uniques: Object.keys(s.collection || {}).filter((k) => UNIQUES[k]).length,
  };
}
// What the demo's last boss dropped as play froze (combat.mjs lastBossDrop), still in the stash: its found items, each
// a glyph and its name in its rarity colour (its datasheet on hover), headed for the full game.
export function endDrops(s) {
  const d = s.lastBossDrop;
  return d?.boss === 'centrifuge' ? (d.ids || []).map((id) => stashItem(s, id)).filter(Boolean) : [];
}
function thread(s) {
  const e = JOURNAL_BY[THREAD_JOURNAL];
  if (!e || !foundOf(s)[e.id]) return '';
  return `<p class="de-thread" title="${esc(`${e.writer}, ${e.dateText}: Journal entry, ${e.cyText}.`)}">${esc("◌ A white sticky note on wick's monitor. A Bedrock trade id.")}</p>`;
}
const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'], NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];
// What the full game holds past the demo, spelled out (the designer: clear beats terse here): [glyph, its line, tooltip].
export function aheadOf() {
  const d = DEMO || DEMO_BUILD, f = d.floor + 1, top = SUBCLASS.unlocks.at(-1), imp = BASES.implant.level;
  return [
    ['node', `Floors ${f}–${FLOORS.length}`, `Floors ${f} to ${FLOORS.length}: ${WORDS[FLOORS.length - f + 1] || FLOORS.length - f + 1} floors past the demo's.`],
    ['xp', 'Levels to 50', `Levels to 50: The demo stops at ${d.level}.`],
    ['module', `Implants from level ${imp}`, `Implants: A ${NTH[SLOT_KINDS.indexOf('implant')]} protocol slot at level ${imp}, a ${NTH[SLOT_KINDS.lastIndexOf('implant')]} at 30.`],
    ['spike', `Subclass skills to ${top}`, `Subclass skills: Your subclass's line goes on to level ${top}.`],
  ];
}
export function endMarkup(s) {
  const x = endStats(s), drops = endDrops(s);
  const loot = drops.length ? `<div class="de-loot"><h3 title="${esc('Found items\nCENTRIFUGE\'s drop, in your stash.\nExport your save to carry them into the full game.')}">${esc(BOSSES.centrifuge.name)} <span class="tag de-full">→ full game</span></h3><ul>${drops.map((it) => `<li data-ptip="${esc(it.id)}">${glyphMarkup(it, 'sm')}<b class="iname r-${shownRarity(it)}">${esc(itemLabel(it))}</b><small>Lv ${it.level}</small></li>`).join('')}</ul></div>` : '';
  const stat = (k, v) => `<div class="de-stat"><b>${esc(v)}</b><small>${k}</small></div>`;
  const ahead = aheadOf().map(([g, n, tip]) => `<li title="${esc(tip)}">${glyph(g)}<span>${esc(n)}</span></li>`).join('');
  return `<section class="card demo-end" role="dialog" aria-label="End of the demo"><h2>End of the demo <small>v${esc((DEMO || DEMO_BUILD).version)}</small></h2>
    <div class="de-stats">${stat('played', clock(x.ms))}${stat('level', x.level)}${stat('bosses down', x.bosses)}${stat('uniques', x.uniques)}<div class="de-stat" title="${esc(`Journals: Entries found on floors 1 and 2. ${JOURNALS.length - x.of} more are deeper.`)}"><b>${x.journals}/${x.of}</b><small>journals</small></div></div>${thread(s)}${loot}
    <div class="de-ahead"><h3>In the full game</h3><ul>${ahead}</ul></div>
    <p class="de-carry" title="Export save: Keep your save as a file, to carry into the full game.">✓ Your save carries over.</p>
    <div class="row">${link(LINKS.itch, 'Follow on itch.io', 'Follow on itch.io: Hear when the full game opens.', true)}${link(LINKS.discord, 'Discord', 'Discord: Talk to the developer and other players.')}<button type="button" class="btn" data-backup="feedback" title="Feedback: Download a report and open the Discord to send it.">Feedback</button><button type="button" class="btn" data-backup="export" title="Export save: Keep your save, to carry into the full game.">Export save</button></div></section>`;
}
