// Research on the row (the picked *On the row*): as a part breaks, its name holds a beat where it stood and a tag punches
// in on it. DECODED (its ? drops, the tag fades), RULE (then flies to the Codex tab, which glints), or ★ MASTERED in amber
// (the word fades, the ★ stays until the name goes). BROKEN keeps the virus's bar to itself. Transform and opacity only;
// every piece is removed when it is done, so nothing runs idle.
import { TIER, tierLine } from './research.mjs';
import { glyph } from './glyphs.mjs';

// What a research event says on the row: its tag, its voice (the palette: News, News, Earned).
export function researchTag(e) {
  if (!e?.target || !['codex', 'research', 'mastered'].includes(e.type)) return null;
  if (e.type === 'codex' || e.tier === TIER.decoded) return { kind: 'decoded', word: 'Decoded', voice: 'news' };
  if (e.type === 'mastered' || e.tier === TIER.mastered) return { kind: 'mastered', word: 'Mastered', voice: 'earned' };
  return { kind: 'rule', word: 'Rule', voice: 'news' };
}

// The beats, in ms after the break (the prototype's).
export const RT = { tag: 160, decodedFade: 1500, ruleFly: 1000, flyMs: 560, masteredFade: 1600, holdFade: 1700, holdGone: 2050 };

// nameEl: the part's .part-name on its row; breaking: its row dissolves (the name holds where it stood); codexTab: the
// Codex tab to fly to (none on a phone: the tag fades); dissolve(el): the bits a dying row breaks into.
export function playResearchTag({ nameEl, tag, name = '', breaking = false, codexTab = null, reduced = false, dissolve = null }) {
  if (!nameEl?.isConnected || !tag) return;
  const r = nameEl.getBoundingClientRect(), font = getComputedStyle(nameEl).font, tabBox = codexTab?.getBoundingClientRect(); // reads first
  if (!r.width) return;
  const hold = document.createElement('div');
  hold.className = `rs-hold${breaking ? '' : ' live'}`;
  hold.style.left = `${r.left}px`; hold.style.top = `${r.top}px`; hold.style.height = `${r.height}px`;
  const nm = nameEl.cloneNode(true);
  nm.style.font = font;
  nm.querySelector('.pmast')?.remove(); // the ★ comes with the tag
  // The render has already decoded it: its ? is put back to drop.
  if (tag.kind === 'decoded' && !nm.querySelector('.unk')) nm.insertAdjacentHTML('beforeend', '<sup class="unk">?</sup>');
  hold.appendChild(nm);
  const t = document.createElement('span');
  t.className = `rs-tag${tag.kind === 'mastered' ? ' gold' : ''}`;
  t.innerHTML = tag.kind === 'mastered' ? `${glyph('mastered')}<b>${tag.word}</b>` : tag.word;
  t.title = tierLine(name, tag.kind === 'decoded' ? TIER.decoded : tag.kind === 'rule' ? TIER.rule : TIER.mastered);
  hold.appendChild(t);
  document.body.appendChild(hold);
  const q = nm.querySelector('.unk');
  if (q) { q.classList.add('rs-out'); setTimeout(() => q.remove(), 200); }
  if (reduced) t.classList.add('still');
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  if (tag.kind === 'decoded') later(RT.decodedFade, () => t.classList.add('rs-fade'));
  if (tag.kind === 'rule') later(RT.ruleFly, () => {
    if (!tabBox?.width || reduced) { t.classList.add('rs-fade'); return; }
    const a = t.getBoundingClientRect();
    t.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${tabBox.left + tabBox.width / 2 - a.left - a.width / 2}px, ${tabBox.top + tabBox.height / 2 - a.top - a.height / 2}px) scale(0.6)`, opacity: 0.2 }], { duration: RT.flyMs, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
    later(RT.flyMs, () => {
      t.style.visibility = 'hidden';
      const g = document.createElement('i');
      g.className = 'rs-glint';
      Object.assign(g.style, { left: `${tabBox.left - 2}px`, top: `${tabBox.top - 2}px`, width: `${tabBox.width + 4}px`, height: `${tabBox.height + 4}px` });
      document.body.appendChild(g);
      setTimeout(() => g.remove(), 760);
    });
  });
  if (tag.kind === 'mastered') later(RT.masteredFade, () => { const w = t.querySelector('b'); w?.classList.add('rs-fade'); setTimeout(() => { w?.remove(); t.className = 'rs-star'; }, 360); });
  // A breaking row's name fades into bits once the tag has said its word; a live one's tag lifts off it.
  const end = tag.kind === 'rule' && tabBox?.width && !reduced ? Math.max(RT.holdFade, RT.ruleFly + RT.flyMs) : RT.holdFade;
  later(end, () => { hold.classList.add('rs-fade'); if (breaking && dissolve) dissolve(hold); });
  later(end + RT.holdGone - RT.holdFade, () => { hold.remove(); timers.forEach(clearTimeout); });
}

// The opening read (the picked *Sweep*): once the boot has put the board up, the playhead runs once from Now to the last
// column (0.62 s). Each virus chip it passes rings; a tell rings red with a lock-on and its name rising off its chip, any
// other chip ticks. tells: the opening's tell events ({ source, name }); say(name, delayMs): a voice; done(): after it.
export const SWEEP = { dur: 620, lead: 120, after: 120, ring: 700 };
export function playSweep({ board, tells = [], say = () => {}, done = () => {} }) {
  const head = board?.querySelector('.bhead');
  const cols = head ? [...head.children].slice(1, 5) : [];
  if (!cols.length) { done(); return; }
  // reads first
  const B = board.getBoundingClientRect(), H = head.getBoundingClientRect(), now = cols[0].getBoundingClientRect();
  const last = cols.map((c) => c.getBoundingClientRect()).filter((r) => r.width && r.left < B.right).pop() || now;
  const x0 = now.right, x1 = Math.min(last.right, B.right);
  const chips = [...board.querySelectorAll('.bpart .intent:not(.mine)')].map((el) => ({ el, r: el.getBoundingClientRect(), tell: el.classList.contains('tell'), src: el.closest('[data-target]')?.dataset.target }));
  const names = new Map(tells.map((t) => [t.source, t.name]));
  const made = [];
  const line = document.createElement('div');
  line.className = 'os-line';
  Object.assign(line.style, { left: `${x0}px`, top: `${H.bottom}px`, height: `${Math.max(0, B.bottom - H.bottom)}px` });
  document.body.appendChild(line); made.push(line);
  line.animate([{ opacity: 0, transform: 'translateX(0)' }, { opacity: 1, transform: 'translateX(0)', offset: 0.06 }, { opacity: 1, transform: `translateX(${x1 - x0 - 2}px)`, offset: 0.92 }, { opacity: 0, transform: `translateX(${x1 - x0 - 2}px)` }], { duration: SWEEP.dur, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' });
  const said = new Set();
  for (const c of chips) {
    if (!c.r.width) continue;
    const off = c.r.left >= B.right - 4; // past the board's edge (a phone shows fewer columns)
    if (off && !c.tell) continue;
    const u = Math.min(1, Math.max(0, (c.r.left - x0) / Math.max(1, x1 - x0))), when = SWEEP.dur * (0.06 + 0.86 * u);
    if (!off) {
      const ring = document.createElement('div');
      ring.className = `os-ring${c.tell ? ' tell' : ''}`;
      Object.assign(ring.style, { left: `${c.r.left - 4}px`, top: `${c.r.top - 4}px`, width: `${c.r.width + 8}px`, height: `${c.r.height + 8}px` });
      document.body.appendChild(ring); made.push(ring);
      ring.animate([{ opacity: 0, transform: 'scale(1.08)' }, { opacity: 1, transform: 'scale(1)', offset: 0.15 }, { opacity: 0, transform: 'scale(1)' }], { duration: SWEEP.ring, delay: when, fill: 'both' });
    }
    say(c.tell ? 'sweep-lock' : 'sweep-tick', when);
    const name = c.tell && !said.has(c.src) ? names.get(c.src) || c.el.querySelector('.tl-main b')?.textContent : '';
    if (name) {
      said.add(c.src);
      const f = document.createElement('div');
      f.className = 'fx-float os-name amber';
      f.textContent = off ? `${name.toUpperCase()} ›` : name.toUpperCase();
      if (off) { f.style.right = `${innerWidth - B.right + 6}px`; f.style.top = `${c.r.top - 22}px`; } else { f.style.left = `${c.r.left + 4}px`; f.style.top = `${c.r.top - 22}px`; }
      setTimeout(() => document.body.appendChild(f), when); made.push(f);
    }
  }
  // A tell past the last column shown (a phone's board): its name at the board's edge, pointing on, as the line gets there.
  for (const t of tells) {
    if (!t.name || said.has(t.source)) continue;
    const r = board.querySelector(`.bpart[data-target="${CSS.escape(t.source)}"]`)?.getBoundingClientRect();
    if (!r?.height) continue;
    said.add(t.source);
    const f = document.createElement('div');
    f.className = 'fx-float os-name amber';
    f.textContent = `${t.name.toUpperCase()} ›`;
    f.style.right = `${innerWidth - B.right + 6}px`; f.style.top = `${r.top + 4}px`;
    say('sweep-lock', SWEEP.dur * 0.92);
    setTimeout(() => document.body.appendChild(f), SWEEP.dur * 0.92); made.push(f);
  }
  setTimeout(done, SWEEP.dur + SWEEP.after);
  setTimeout(() => made.forEach((m) => m.remove()), SWEEP.dur + SWEEP.ring + 1100);
}
