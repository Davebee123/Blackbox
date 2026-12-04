// Daemons in violet (the picked *Faces*): each daemon wears its Roster face on the board. Its chip carries the face
// (still: the Roster's 7-second blink never runs on the board), its numbers carry it small, and when it acts a violet
// streak runs from its chip (or from a badge by your bar, where it has no chip: a triggered daemon, a phone) to what it
// hits; a shield or a heal on you pops the badge with its name beside it. Transform and opacity only; every piece is
// removed when it is done.
import { DAEMONS } from './data.mjs';
import { spriteHtml } from './daemon-sprites.mjs';

export const DFX = { streak: 420, badge: 1700, badgeOut: 400, word: 1300, lunge: 300, glint: 700 };
const BY_NAME = new Map(Object.entries(DAEMONS).map(([id, d]) => [d.name, id]));
// A daemon's id from an event: its own field, or the name its hit or heal carries.
export const daemonOf = (e) => (e?.daemon && DAEMONS[e.daemon] ? e.daemon : e?.src === 'daemon' && BY_NAME.get(e.via) || null);
// The face as markup (a still sprite: the blink is the Roster's own).
export const faceOf = (id, size = 4) => (DAEMONS[id] ? spriteHtml(id, { size, cls: 'still' }) : '');

const put = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; document.body.appendChild(e); return e; };
const gone = (e, ms) => setTimeout(() => e.remove(), ms);

// The badge by your bar: in its head, past the label; a phone's one-line HUD, over the bar's left end.
export function badge(id, bar) {
  if (!bar?.isConnected || !DAEMONS[id]) return null;
  const top = bar.querySelector('.bar-top') || bar, lab = bar.querySelector('.bar-top strong');
  const tb = top.getBoundingClientRect(), lb = lab?.getBoundingClientRect(), big = (bar.querySelector('.bigbar') || bar).getBoundingClientRect(); // reads first
  const e = put('dfx-badge', faceOf(id, 4.5));
  e.title = DAEMONS[id].name;
  if (lb && lb.width > 40) { e.style.left = `${lb.right + 18}px`; e.style.top = `${tb.top + tb.height / 2}px`; e.classList.add('mid'); }
  else { e.style.left = `${big.left + 4}px`; e.style.top = `${big.bottom + 6}px`; }
  setTimeout(() => e.classList.add('out'), DFX.badge);
  gone(e, DFX.badge + DFX.badgeOut);
  return e;
}
// Its name, violet, beside the badge.
export function word(text, el) {
  if (!el?.isConnected) return;
  const r = el.getBoundingClientRect();
  const f = put('fx-float home dfx-word');
  f.textContent = text;
  f.style.left = `${r.right + 10}px`; f.style.top = `${r.top + r.height / 2 - 10}px`;
  gone(f, DFX.word + 60);
}
// A lit outline round a thing (or a box), fading.
export function glint(el) {
  const r = el?.getBoundingClientRect ? (el.isConnected ? el.getBoundingClientRect() : null) : el;
  if (!r?.width) return;
  const g = put('dfx-glint');
  Object.assign(g.style, { left: `${r.left - 2}px`, top: `${r.top - 2}px`, width: `${r.width + 4}px`, height: `${r.height + 4}px` });
  gone(g, DFX.glint);
}
// The face lunges toward what it hits.
export function lunge(el) {
  el?.animate([{ transform: 'translateX(0) scale(1)' }, { transform: 'translateX(3px) scale(1.12)', offset: 0.35 }, { transform: 'none' }], { duration: DFX.lunge, easing: 'ease-out' });
}
// A violet streak from one thing to another.
export function streak(from, to) {
  const a = from?.getBoundingClientRect ? (from.isConnected ? from.getBoundingClientRect() : null) : from;
  if (!a?.width || !to?.isConnected) return;
  const b = to.getBoundingClientRect();
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + Math.min(b.width * 0.45, 140), y1 = b.top + b.height / 2;
  const e = put('dfx-streak');
  Object.assign(e.style, { left: `${x0}px`, top: `${y0}px`, width: `${Math.hypot(x1 - x0, y1 - y0)}px`, rotate: `${Math.atan2(y1 - y0, x1 - x0)}rad` });
  e.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.45 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: DFX.streak, easing: 'ease-out', fill: 'forwards' });
  gone(e, DFX.streak + 40);
}
// A daemon hitting a part: from its chip as it stood when it acted (chip, at: its box then; the board has turned since),
// else a badge by your bar, its face lunging, the streak to the part's name cell.
export function strike(id, { chip = null, at = null, bar, target }) {
  const from = at?.width ? at : badge(id, bar);
  if (!from) return;
  if (at?.width) glint(at);
  const face = chip?.isConnected ? chip.querySelector('.spr') : from.querySelector?.('.spr') || from;
  if (face?.animate) lunge(face);
  setTimeout(() => streak(from, target), 120);
}
// A daemon's shield or heal on you: its badge, its name beside it.
export function onYou(id, bar) {
  const b = badge(id, bar);
  if (b) word(DAEMONS[id].name.toUpperCase(), b);
}
