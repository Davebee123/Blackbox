// The ping log (Starsector's message log): world events as short lines, newest at the bottom, the older fading. On the
// Map page it sits in the map's left rail under Contracts; elsewhere above the prompt (app.js). A phone keeps the
// pager's lamp and Comms (pager-view.mjs). comms.mjs keeps the
// lines and pager.mjs sorts them (what is a page, what a click does, the tooltip); this picks which show and draws
// them. Pure: the save in, markup out.
//   A plain line pings once and fades after PINGS.fadeMs. A page that asks something of you stays until it's dealt
//   with: a threat, a contract to turn in, an unread letter, an invite. The rail's timer cards (a courier, a bounty)
//   stay the place to act on an event, so its line only pings.
import { glyphOf } from './pager-view.mjs';
import { commsOf } from './comms.mjs';
import { pages, classOf, actOf, tipOf, kindOf, shortOf, whereOf } from './pager.mjs';
import { glyph } from './glyphs.mjs';
import { updateReady } from './update.mjs';

export const PINGS = { max: 5, fadeMs: 30000, steps: [1, 0.8, 0.55, 0.35] }; // steps: opacity, newest first

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const threat = (c) => classOf(c) === 'threat';
// The kinds of line that stay while they wait on you. Everything else pings once.
export const sticks = (c) => threat(c) || c.kind === 'ready' || c.kind === 'mail' || c.label === 'Invite';

// The lines showing at now, oldest first (newest at the bottom): the pages that stay (the most urgent if more than
// max), then the newest plain lines that fit. A handled line goes at once.
export function pingsOf(s, now = Date.now(), { only } = {}) {
  const stay = pages(s).filter(sticks).filter((c) => !only || only(c)).slice(0, PINGS.max);
  const plain = commsOf(s).filter((c) => !sticks(c) && !c.done && now - c.t < PINGS.fadeMs && (!only || only(c)));
  return [...stay, ...plain.slice(0, PINGS.max - stay.length)].sort((a, b) => a.t - b.t || a.id - b.id);
}

// An invasion on its road: its time left on its line, changing in place (the *On news*).
const leftOf = (s, c) => { const inv = s.invasion; if (!c.inv || inv?.id !== c.inv || inv.state !== 'travel') return ''; const ms = inv.left; return ` <span class="pi-left">${ms >= 60000 ? `${Math.ceil(ms / 60000)} min` : `${Math.max(1, Math.ceil(ms / 1000))}s`}</span>`; };
// Names in a line: a server (VANTA-SINK-36), a runner in capitals (REPO MAN, HOLLOW CHOIR), a handle (cinder-2704), each
// with its version (v2).
const NAME = /\b[A-Z][A-Z0-9]+(?:[- ][A-Z0-9]+)*(?: v\d+)?\b|\b[a-z]+-\d{3,}(?: v\d+)?\b/g;
const SERVER = /\b[A-Z]+(?:-[A-Z0-9]+)+\b/;
const marks = (t) => t.replace(NAME, (m) => (m === 'HOME' ? m : `<b>${m}</b>`)).replace(/\b([Yy]our (?:server|outpost|(?:[A-Z]\w* )?hub)|HOME)\b/g, '<span class="you">$1</span>');
const first = (t) => { const m = /^.*?[.!?](?=\s|$)/.exec(t); return (m ? m[0] : t).trim(); };
const sentence = (t) => { const x = t.trim(); return x ? x[0].toUpperCase() + x.slice(1) + (/[.!?]$/.test(x) ? '' : '.') : ''; };

// The line: one short sentence, names in bold (amber, red on a threat), yours teal. Escaped first, so names come back
// as plain text.
export function lineOf(s, c) {
  const b = (t) => `<b>${esc(t)}</b>`;
  if (c.kind === 'mail' && c.label === 'Mail') return `Letter from ${b(String(c.from).split(' · ')[0])}.`;
  const ul = c.label === 'Achievement' && c.gets?.length ? ` <span class="ul-gets">${c.gets.map((g) => `<span class="ul-get">${glyph(g.icon)}${esc(g.label)}</span>`).join('')}</span>` : '';
  if (c.pay?.html) return `${c.pay.html}${c.pay.chips ? ` <span class="pchips">${c.pay.chips}</span>` : ''}${ul}`; // a pay's line (paid.mjs payLine: the *Count up*): a short sentence, the Plate's chips at its end
  if (c.label === 'Achievement' && c.gets?.length) return `${esc(c.text)} <span class="ul-gets">${c.gets.map((g) => `<span class="ul-get">${glyph(g.icon)}${esc(g.label)}</span>`).join('')}</span>`; // what it brought (the picked *Delivered*: they fly to Rig, app.js)
  if (c.label === 'Orphans' && c.from === 'Process table') return esc(c.text).replace(/(−[\d.]+)$/, '<b>$1</b>'); // the *Tag*'s tally (app.js orphanTally)
  if (c.kind === 'ready') return `Contract ready: ${b(shortOf(s, c))}.`;
  if (c.kind === 'offer') return `Offer on the board: ${b(shortOf(s, c))}.`;
  if (c.label === 'Invasion' && c.from === 'HOME' && /^Invasion: /.test(c.text)) return marks(esc(first(c.text.replace(/ \(level \d+\)/, '')))) + leftOf(s, c);
  // A director's event: its runner and where, from the event itself (its message is a paragraph).
  const ev = c.card && (s.events || []).find((e) => e.id === c.event);
  const at = ev && (s.locations?.find((l) => l.id === ev.loc)?.name || SERVER.exec(c.text.replace(ev.name || '', ''))?.[0]);
  if (ev?.name && at) {
    if (c.card === 'courier' || c.card === 'lantern') return `${b(c.from)} courier passing through ${b(at)}.`;
    if (c.card === 'bounty' || c.card === 'returning') return `Bounty on ${b(ev.name)}, loose on ${b(at)}.`;
    if (c.card === 'choir') return `${b(ev.name)} singing through ${b(at)}.`;
    if (c.card === 'hunt') return `Hunt: ${b(ev.name)}, on ${b(at)}.`;
  }
  if (c.tk != null) return `${b(c.from)}: ${marks(esc(c.text))}`; // a market card (ticker.mjs): its owner, then the whole line
  const sold = c.card === 'darknet' && /lists (.+?),/.exec(c.text);
  if (sold) return `Darknet broker lists ${b(sold[1])}.`;
  const said = first(c.text);
  return marks(esc(sentence(/^[a-z]/i.test(said) ? said : `${c.label}: ${said}`))); // "+38 credits." says whose it is
}

// The log: a frameless list, oldest at the top. data-at: when a line came in, for its arrival (app.js pingFades). Each line is a button (a click does the page's thing: app.js pingAct) with its tooltip in WoW grammar (pager.mjs tipOf and kindOf). data-t: when it came in (app.js starts its
// fade from there); a line that stays has none. A page with a place on the map has an eye after it (pager.mjs whereOf).
// A newer build (update.mjs): one line that stays, newest at the bottom, until you restart. Click: save and restart.
const updateRow = () => `<li class="ping stays update" style="--o:1"><button type="button" class="pi-in" data-update title="Update\nA new build of the game. Click to save and restart into it." data-tt-kind="System"><span class="pi-ico">${glyph('restart')}</span><span class="pi-t"><b>BLACKBOX/OS</b> update is ready.</span></button></li>`;
export function pingsMarkup(s, now = Date.now(), opts = {}) {
  const list = pingsOf(s, now, opts), upd = updateReady() && !opts.only ? updateRow() : '';
  if (!list.length) return upd ? `<ol class="pings" aria-label="Pings">${upd}</ol>` : '';
  const n = list.length;
  const row = (c, i) => {
    const stay = sticks(c), t = threat(c), act = actOf(s, c) || (c.go ? { go: c.go } : null), step = PINGS.steps[Math.min(n - 1 - i, PINGS.steps.length - 1)], at = whereOf(s, c);
    return `<li class="ping${t ? ' threat' : ''}${stay ? ' stays' : ''}${c.seen ? '' : ' unseen'}" style="--o:${step}" data-at="${c.t}"${stay ? '' : ` data-t="${c.t}"`}><button type="button" class="pi-in" data-ping="${c.id}" title="${esc(tipOf(s, c))}" data-tt-kind="${esc(kindOf(c))}"${act ? '' : ' aria-disabled="true"'}><span class="pi-ico">${c.label === 'Orphans' && c.from === 'Process table' ? '<span class="pi-o">◌</span>' : c.pay?.icon ? glyph(c.pay.icon) : glyphOf(c)}</span><span class="pi-t">${lineOf(s, c)}</span></button>${at ? `<button type="button" class="pi-eye" data-go="${esc(at)}" title="Show on map" aria-label="Show on map">${glyph('eye')}</button>` : ''}</li>`;
  };
  return `<ol class="pings" aria-label="Pings">${list.map(row).join('')}${upd}</ol>`;
}
