// Pay between fights (feel pass build 5): the *Plate* (every pay a plate under the top bar for five seconds: its glyph
// and its number in the square, the kind and who over the name, the rest as chips; it waits for a calm moment, the
// level-up's rule), the *Count up* (the credits meter counts up with +N rising off it; the Log's reward lines a glyph
// each, a short sentence and the Plate's chips at its end) and the contract payout's *Flight* (the card's credits row
// counts up, the meter counts with it, and the coins fly into the meter).
//   payOf is pure (an event and its batch in, the plate and the line out); createPaid is the DOM side. Transform and
// opacity only; every element goes when its moment settles and nothing runs while idle.
import { glyph } from './glyphs.mjs';
import { FACTIONS } from './factions.mjs';
import { repRows, esc } from './view.mjs';
import { achById } from './achievements.mjs';
import { titleById } from './profile.mjs';
import { FLOORS } from './house.mjs';
import { payTimeline } from './cues.mjs';

export const PLATE = { hold: 5000, out: 450, lift: 380, steps: 6, count: 600, fly: 520 };
const NUM = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

// A chip: [icon, text, { fc, cls, tip }]. A faction's rep wears its colour.
export const chipMarkup = ([icon, text, o = {}]) => `<span class="rw${o.cls ? ' ' + o.cls : ''}"${o.fc ? ` style="--fc:${o.fc}"` : ''}${o.tip ? ` title="${esc(o.tip)}"` : ''}>${icon ? glyph(icon) : ''}<b>${esc(String(text))}</b></span>`;

// What a pay between fights shows. null: not a pay, or one with no plate and no line of its own.
//   plate: { icon, num, kick, name, what?, chips, credits?, mat? } (what: an achievement's deed, muted under its name) (credits fly to the meter, mat to Materials)
//   line: the Log's short sentence (markup), lineChips its chips; icon its glyph.
export function payOf(s, e, batch = []) {
  const after = batch.filter((x) => x.id > e.id), reps = () => repRows(after).map((r) => ['f-' + r.repMove.f, r.qty, { fc: r.color, cls: 'rep', tip: r.title }]);
  const short = (f) => FACTIONS[f]?.short || '';
  switch (e.type) {
    case 'supply': {
      const rep = reps();
      return { icon: 'credits', plate: { icon: 'credits', num: e.credits, credits: e.credits, kick: `Supply order · ${short(e.faction)}`, name: `${e.n} ${e.name}`, chips: rep }, line: `Supply order filled for <b>${esc(short(e.faction))}</b>.`, lineChips: [['credits', `+${e.credits}`], ...rep] };
    }
    case 'transfer-in': {
      if (e.row?.kind !== 'credits') return null; // goods landing keep their line
      const n = Number(String(e.row.qty).replace(/\D/g, '')) || 0, what = String(e.row.sub || '').replace(/ sold$/, '');
      return { icon: 'credits', plate: { icon: 'credits', num: n, credits: n, kick: `Transfer · ${short(e.faction)}`, name: e.row.sub || '', chips: [] }, line: `Transfer from <b>${esc(short(e.faction))}</b>: ${esc(what)}.`, lineChips: [['credits', `+${n}`]] };
    }
    case 'site': {
      if (e.phase !== 'won' || e.kind !== 'rack') return null;
      const where = s.locations?.find((l) => l.id === e.location)?.name || '', k = (e.receipts || []).length, rep = reps(), items = k ? [['item', k, { tip: `${k} receipt${k > 1 ? 's' : ''}` }]] : [];
      return { icon: 'crate', plate: { icon: 'materials', num: e.components, mat: e.components, kick: `Cage · ${short(e.faction)}`, name: where, chips: [...items, ...rep] }, line: `Cage on <b>${esc(where)}</b> emptied.`, lineChips: [['materials', e.components], ...items, ...rep] };
    }
    case 'achievement': {
      const list = (e.achievements || []).map(achById).filter(Boolean);
      if (!list.length) return null;
      const pts = list.reduce((n, a) => n + a.pts, 0);
      const floors = batch.filter((x) => x.type === 'house').flatMap((x) => x.floors || []).map((id) => FLOORS.find((f) => f.id === id)?.name).filter(Boolean);
      const chips = [...(e.titles || []).map((id) => [null, titleById(id)?.name || id, { cls: 'title', tip: 'Title' }]), ...(e.gets || []).map((g) => [g.icon, g.label, { cls: 'word' }]), ...floors.map((f) => ['architecture', f, { cls: 'word', tip: 'House floor' }])];
      const many = list.length > 3; // as achievements.mjs words it: past three, how many
      const shown = chips.length > 4 ? [...chips.slice(0, 3), [null, `+${chips.length - 3}`, { cls: 'word' }]] : chips;
      return { icon: 'medal', points: pts, plate: { icon: 'medal', num: pts, kick: many ? 'Achievements' : 'Achievement', name: many ? `${list.length} earned` : list.map((a) => a.name).join(', '), what: list.length === 1 ? list[0].rule : '', chips: shown, go: `achieve:${list[0].id}` }, line: many ? `<b>${list.length} achievements</b>.` : list.map((a) => `<b>${esc(a.name)}</b>`).join(', ') + '.', lineChips: [['medal', pts]] };
    }
    case 'house': {
      const names = (e.floors || []).map((id) => FLOORS.find((f) => f.id === id)?.name).filter(Boolean);
      if (!names.length) return null;
      return { icon: 'architecture', line: names.length > 1 ? `${NUM[names.length] || names.length} floors open.` : `The <b>${esc(names[0])}</b> is open.`, lineChips: names.length > 1 ? [['architecture', names.length, { tip: names.join(', ') }]] : [] };
    }
    case 'retainer': case 'contract-done': case 'sold': case 'harvest': case 'outpost-held': return { icon: 'credits' };
    default: return null;
  }
}
// The Log line's dress (pings.mjs reads it off the comms entry): its glyph, its sentence and chips.
export const payLine = (p) => (p ? { icon: p.icon, ...(p.line ? { html: p.line, chips: (p.lineChips || []).map(chipMarkup).join('') } : {}) } : null);
export const plateMarkup = (p) => `<span class="pl-sq">${glyph(p.icon)}<b class="pl-n">${p.credits || p.mat ? 0 : esc(String(p.num ?? ''))}</b></span><span class="pl-body"><span class="pl-kick">${esc(p.kick)}</span><span class="pl-name">${esc(p.name)}</span>${p.what ? `<span class="pl-what">${esc(p.what)}</span>` : ''}${p.chips?.length ? `<span class="pl-rw">${p.chips.map(chipMarkup).join('')}</span>` : ''}</span><i class="pl-sweep"></i>`;
// The count's six steps (ms from its start, easing out) and the amount at each.
export const countSteps = (amount, steps = PLATE.steps, dur = PLATE.count) => Array.from({ length: steps }, (_, k) => ({ t: Math.round(dur * (1 - Math.pow(1 - (k + 1) / steps, 1.6))), n: Math.round((amount * (k + 1)) / steps) }));

// ---------- the DOM side ----------
// meterEl: the credits number (#vault-value); matEl: Materials. calm(): no fight, card or boot up. go(where): a click on
// an achievement's plate opens it. say(voice, detail, ms): a sound.
export function createPaid({ meterEl, matEl, calm, motion, say, go }) {
  const A = (e, kf, o) => e.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.2,.7,.2,1)', ...o });
  // The meter. held: credits paid but not yet flown in (a plate waiting, a card counting); the meter shows the rest.
  const M = { held: 0, shown: null, run: 0, plus: null };
  const write = (n) => { M.shown = n; const el = meterEl(); if (el) el.textContent = n; };
  const bump = () => { const el = meterEl(); if (el && motion()) A(el, [{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out', fill: 'none' }); };
  // +N rises off the meter (the *Count up*).
  function rise(n) {
    const el = meterEl()?.closest('.meter'); if (!el || !motion()) return;
    const p = document.createElement('span'); p.className = 'cr-plus'; p.textContent = `+${n}`; el.append(p);
    A(p, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, transform: 'translateY(-2px)', offset: 0.75 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 1400 }).finished.then(() => p.remove(), () => p.remove());
  }
  function countUp(from, to) {
    const id = ++M.run;
    rise(to - from);
    for (const { t, n } of countSteps(to - from)) setTimeout(() => { if (M.run !== id) return; write(from + n); bump(); if (n === to - from) M.run = 0; }, t);
    say('coin', null, 640);
  }
  // render(): the number the meter should show. Up counts (unless motion is off); down is at once.
  function sync(actual) {
    const target = actual - M.held;
    if (M.shown == null || !motion()) { M.run = 0; return write(target); }
    if (M.run || target === M.shown) return;
    if (target < M.shown) return write(target);
    countUp(M.shown, target);
  }
  const hold = (n) => { M.held += n; };
  const land = (n) => { M.held = Math.max(0, M.held - n); M.run = 0; write((M.shown ?? 0) + n); bump(); };
  // A coin (or a glyph) flies from a point to one that takes it: lifts, carries in an arc, settles and goes.
  function fly(html, from, to, cls = 'coin') {
    const f = document.createElement('div'); f.className = 'pay-fly ' + cls; f.innerHTML = html; document.body.append(f);
    const at = (x, y, k) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})`, dx = to[0] - from[0];
    f.animate([{ transform: at(from[0], from[1], 0.5), opacity: 0 }, { transform: at(from[0] + dx * 0.25, from[1] - 36, 1.15), opacity: 1, offset: 0.35 }, { transform: at(to[0], to[1], 0.8), opacity: 0.95, offset: 0.92 }, { transform: at(to[0], to[1], 0.3), opacity: 0 }], { duration: PLATE.fly, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }).finished.then(() => f.remove(), () => f.remove());
  }
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  // The Flight: amount counts up at `at` ms in six steps while a coin leaves `src` for the meter each step; the meter
  // counts as each lands. onStep(n): the source's own number. mat: into Materials instead (a glyph, no meter count).
  function flight({ at, amount, src, onStep, mat = false }) {
    let from = null, to = null;
    setTimeout(() => { if (src()?.isConnected) from = mid(src()); const t = mat ? matEl() : meterEl(); if (t) to = mid(t); }, Math.max(0, at - 30)); // read once, before anything is written
    let was = 0;
    for (const { t, n } of countSteps(amount)) {
      const d = n - was; was = n;
      setTimeout(() => { onStep?.(n); if (from && to && motion()) fly(mat ? glyph('materials') : '<i>¢</i>', from, to, mat ? 'mat' : 'coin'); }, at + t);
      if (!mat) setTimeout(() => land(d), at + t + (motion() ? PLATE.fly : 0));
    }
    return at + PLATE.count + PLATE.fly;
  }
  // The plates: one at a time, each when it's calm. A credits pay holds its amount off the meter until it flies in.
  const queue = [];
  let up = null, box = null;
  function plate(p) { if (p.credits) hold(p.credits); queue.push(p); }
  function show(p) {
    box ||= Object.assign(document.createElement('div'), { className: 'plates' });
    if (!box.isConnected) document.body.append(box);
    { const bar = document.querySelector('.topbar')?.getBoundingClientRect(), z = parseFloat(document.documentElement.style.getPropertyValue('--ui')) || 1; box.style.top = Math.round(((bar?.bottom || 62) + 10) / z) + 'px'; } // under the top bar, zoomed with the screen (the level-up's place)
    const el = document.createElement('div');
    el.className = 'plate'; el.setAttribute('role', 'status'); el.innerHTML = plateMarkup(p);
    if (p.go) { el.classList.add('go'); el.title = `${p.name}\n${p.kick}\n${p.num} points. Click to open it.`; el.addEventListener('click', () => { go(p.go); gone(); }); }
    const x = Object.assign(document.createElement('button'), { type: 'button', className: 'pl-x', textContent: '×', title: 'Dismiss' });
    x.setAttribute('aria-label', 'Dismiss'); x.addEventListener('click', (ev) => { ev.stopPropagation(); gone(); }); el.append(x);
    box.append(el); up = { el, p, until: 0, paused: false };
    el.addEventListener('pointerenter', () => { up && (up.paused = true); });
    el.addEventListener('pointerleave', () => { if (up) { up.paused = false; up.until = Math.max(up.until, Date.now() + 1200); } });
    const m = motion();
    if (m) {
      A(el, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' });
      A(el.querySelector('.pl-sq'), [{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: 180, easing: 'cubic-bezier(.2,.9,.3,1.25)', fill: 'both' });
      A(el.querySelector('.pl-sweep'), [{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }], { duration: 900, delay: 300, easing: 'ease-in-out', fill: 'both' });
    } else el.style.opacity = 1;
    const n = el.querySelector('.pl-n'), amount = p.credits || p.mat || 0;
    if (p.credits) say('coins');
    else if (p.mat) say('achievement', { points: 5 });
    else if (p.icon === 'medal') say('achievement', { points: p.num });
    const end = amount ? flight({ at: PLATE.lift, amount, src: () => el.querySelector('.pl-sq'), onStep: (k) => { n.textContent = k; }, mat: !!p.mat }) : 0;
    up.until = Date.now() + Math.max(PLATE.hold, end + 600);
  }
  function gone() {
    if (!up) return;
    const { el } = up; up = null;
    if (motion()) A(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: PLATE.out, easing: 'ease-in' }).finished.then(() => el.remove(), () => el.remove());
    else el.remove();
  }
  // Every frame (app.js, beside the level-up's): the next plate at a calm moment; the one up goes after its five seconds.
  function tick() {
    if (up && !up.paused && Date.now() > up.until) gone();
    if (!up && queue.length && calm() && document.querySelector('.topbar')?.getBoundingClientRect().height) show(queue.shift()); // not while the screen powers up (the bar not laid out yet: the plate landed mid-screen)
  }
  // The contract payout's Flight (the Contract delivered card): its credits row counts from +0 as the coins fly. Its
  // amount is held off the meter from the moment it's paid (hold), so the meter never jumps before the card.
  function cardFlight(card, amount) {
    const q = card.querySelector('.sp-row.k-credits .sp-qty');
    if (!amount) return;
    if (!q) return land(amount);
    q.textContent = '+0'; // its amount was held off the meter when it was paid (hold)
    flight({ at: payTimeline().at * 1000, amount, src: () => q, onStep: (k) => { q.textContent = `+${k}`; } });
  }
  // A sale (the market's ticket): the lot drops from Sell into its In transfer row, which comes into view and rings (Ack).
  function lot(from, row, html) {
    if (!row) return;
    row.scrollIntoView({ block: 'nearest', behavior: motion() ? 'smooth' : 'auto' });
    if (!motion() || !from) return say('ack');
    setTimeout(() => {
      const r = row.getBoundingClientRect(), to = [r.left + 60, r.top + r.height / 2];
      const f = document.createElement('div'); f.className = 'pay-fly lot'; f.innerHTML = html; document.body.append(f);
      const at = (x, y, k) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${k})`;
      f.animate([{ transform: at(from[0], from[1], 0.5), opacity: 0 }, { transform: at(from[0] + (to[0] - from[0]) * 0.25, from[1] - 60, 1.15), opacity: 1, offset: 0.35 }, { transform: at(to[0], to[1], 0.8), opacity: 0.95, offset: 0.92 }, { transform: at(to[0], to[1], 0.3), opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both' }).finished.then(() => f.remove(), () => f.remove());
      setTimeout(() => { say('ack'); const g = document.createElement('div'); g.className = 'pay-ring'; Object.assign(g.style, { left: r.left - 3 + 'px', top: r.top - 3 + 'px', width: r.width + 6 + 'px', height: r.height + 6 + 'px' }); document.body.append(g); g.animate([{ opacity: 0.95, transform: 'scale(1)' }, { opacity: 0, transform: `scale(${1 + 14 / (r.width + 6)}, ${1 + 14 / (r.height + 6)})` }], { duration: 700, easing: 'ease-out', fill: 'both' }).finished.then(() => g.remove(), () => g.remove()); }, 580);
    }, 260); // after the scroll settles
  }
  return { sync, plate, tick, cardFlight, hold, lot, pending: () => queue.length + (up ? 1 : 0), get shown() { return M.shown; } };
}
