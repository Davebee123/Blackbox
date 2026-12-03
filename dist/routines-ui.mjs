// The Program page's hands (routines-view.mjs draws its pieces, routine-lang.mjs reads the words). The page is one
// element kept alive across the app's redraws: programMarkup leaves a host on the Loadout page and mount() moves the
// page into it, so the text area keeps your caret while the rest of the screen redraws. You type sentences; the
// suggestions walk you through them (Tab or Enter takes one, ↑ ↓ pick, Esc closes; Ctrl K finds any phrase); errors show
// once typing stops. The words go to the save (routines.mjs writeLines) when typing stops, and the sample fight reruns.
// Every other change is a program command (its buttons' data-command, run by app.js).
//   run(text)          app.js's command runner
//   state()            the save
//   saved()            app.js: save and redraw
//   openProgram()      app.js: the Loadout page on its Program tab
//   test(body, k)      app.js: a practice fight against build k (Test)
//   bench(body)        app.js: the benchmark, in slices
import { programPage, headHtml, linesHtml, statusHtml, popHtml, presetsHtml, researchHtml } from './routines-view.mjs';
import { scriptOf, sampleFight, routineOf, writeLines, SAMPLE, presetsFor } from './routines.mjs';
import { complete, findItems, slotAt, exampleLine } from './routine-lang.mjs';
import { active } from './combat.mjs';

const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches;
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function wireRoutines({ run, state, saved = () => {}, openProgram = () => {}, test = () => {}, bench = () => {} }) {
  const ui = { body: null, lines: [], seed: 0, cur: 1, typing: false, pop: null, popIx: 0, menu: false, drawer: false, presets: false, logSel: null, ran: 'test', tr: null, fromTest: false, serial: -1 };
  let root = null, runT = 0, errT = 0, dirty = false;
  const $ = (sel) => root?.querySelector(sel);
  const ta = () => $('.pg-ta');
  const here = () => new Set((ui.tr?.parts || []).map((p) => p.ref));
  const prog = () => scriptOf(state(), ui.body, ui.lines);
  // The sample fight (never in a fight: a test, or the board, holds the screen then).
  const trace = () => (active(state()) ? ui.tr : sampleFight(state(), ui.body, ui.seed, ui.lines));

  function load(body) {
    const s = state();
    ui.body = body;
    ui.lines = [...routineOf(s, body).lines];
    ui.cur = 1; ui.logSel = null; ui.menu = false; ui.typing = false; ui.fromTest = false; ui.slot = null;
    ui.presets = false; // an empty routine shows its example line; the presets wait in the file's menu
    ui.tr = null;
  }
  function build(host) {
    root = document.createElement('div');
    root.className = 'pg-root';
    ui.tr = trace();
    ui.example = example();
    root.innerHTML = programPage(state(), ui);
    wire();
    host.appendChild(root);
    ui.serial = state().serial;
  }
  function paint({ run: rerun = true, head = rerun } = {}) {
    if (!root) return;
    const s = state(), P = prog();
    if (rerun) { ui.tr = trace(); ui.fromTest = ui.fromTest && ui.trKey === trKey(); $('.pg-resw').innerHTML = researchHtml(s, ui.body, here()); }
    ui.example = example();
    $('.pg-pre').innerHTML = linesHtml(P, ui.tr, ui);
    $('.pg-status').innerHTML = statusHtml(P, ui.tr, ui);
    if (head) paintHead();
  }
  // An empty routine's example line (routine-lang.mjs exampleLine): Tab writes it.
  const example = () => (ui.lines.some((x) => x.trim()) ? null : exampleLine(state(), ui.body));
  const trKey = () => `${ui.body}|${ui.seed}|${ui.lines.join('\n')}`;
  function paintHead() {
    const s = state(), h = $('.pg-head');
    const tmp = document.createElement('div');
    tmp.innerHTML = headHtml(s, ui, prog(), ui.tr);
    h.nextElementSibling?.classList.contains('pg-drawer') && h.nextElementSibling.remove();
    h.replaceWith(...tmp.childNodes);
    const pre = $('.pg-presets');
    if (ui.presets && !pre) $('.pg-ed').insertAdjacentHTML('beforebegin', presetsHtml(s, ui.body));
    else if (!ui.presets && pre) pre.remove();
    else if (pre) pre.outerHTML = presetsHtml(s, ui.body);
  }
  // The words go to the save when typing stops; the sample fight reruns then.
  function edited() {
    const el = ta();
    ui.lines = el.value.split('\n');
    ui.cur = el.value.slice(0, el.selectionStart).split('\n').length;
    ui.logSel = null;
    dirty = true;
    paint({ run: false });
    clearTimeout(runT);
    runT = setTimeout(commit, 400);
    clearTimeout(errT);
    errT = setTimeout(() => { if (ui.typing && !ui.pop) { ui.typing = false; paint({ run: false }); } }, 1200); // a pause shows the line's errors
  }
  function commit() {
    clearTimeout(runT);
    if (!dirty) return;
    dirty = false;
    if (writeLines(state(), ui.body, ui.lines)) saved();
    paint();
  }

  // ---------- the suggestions ----------
  function caretXY(el) {
    const v = el.value, pos = el.selectionStart, ls = v.lastIndexOf('\n', pos - 1) + 1, n = v.slice(0, ls).split('\n').length;
    const line = $(`.pg-pre .pg-l[data-n="${n}"] .pg-c`), mir = $('.pg-mirror');
    if (!line) return { x: 0, y: 0 };
    const row = line.parentElement;
    mir.style.width = `${line.offsetWidth}px`;
    mir.innerHTML = `${esc(v.slice(ls, pos))}<span>​</span>`;
    const m = mir.querySelector('span');
    return { x: row.offsetLeft + m.offsetLeft, y: row.offsetTop + m.offsetTop + m.offsetHeight, h: m.offsetHeight };
  }
  // The suggestions at the caret. find: Find's query (Ctrl K). slot: the word clicked, to change in place.
  function openPop(find = null, slot = false) {
    const el = ta(), pop = $('.pg-pop'), s = state();
    const v = el.value, pos = el.selectionStart, ls = v.lastIndexOf('\n', pos - 1) + 1, le = v.indexOf('\n', pos), line = v.slice(ls, le < 0 ? v.length : le);
    const c = find != null ? { from: pos - ls, to: pos - ls, frag: '', items: findItems(s, ui.body, find, here()) } : slot ? slotAt(s, ui.body, line, pos - ls, here()) : complete(s, ui.body, line, pos - ls, here());
    if ((!c || !c.items.length) && find == null) return closePop();
    ui.pop = { ...(c || { from: pos - ls, to: pos - ls, items: [] }), ls, find, at: pos };
    if (ui.popIx >= ui.pop.items.length) ui.popIx = 0;
    const n = v.slice(0, pos).split('\n').length, mark = c?.slot ? { n, a: c.from, b: c.to } : null;
    if (JSON.stringify(mark) !== JSON.stringify(ui.slot || null)) { ui.slot = mark; $('.pg-pre').innerHTML = linesHtml(prog(), ui.tr, ui); }
    pop.innerHTML = popHtml(ui.pop, ui, { find });
    pop.classList.toggle('slot', !!c?.slot);
    pop.hidden = false;
    const xy = caretXY(el);
    if (phone()) { // a sheet along the foot: the line you're on scrolls up over it
      pop.style.cssText = '';
      const row = $(`.pg-pre .pg-l[data-n="${n}"]`), r = row?.getBoundingClientRect(), top = pop.getBoundingClientRect().top;
      const sc = row && row.closest('[data-keep], .lo-main, #page-view');
      if (r && r.bottom > top - 8) (sc && sc.scrollHeight > sc.clientHeight ? sc : document.scrollingElement).scrollBy(0, r.bottom - top + 12);
    } else {
      const W = pop.parentElement.offsetWidth, pw = Math.min(640, W);
      pop.style.width = `${pw}px`;
      pop.style.left = `${Math.max(0, Math.min(xy.x - 28, W - pw))}px`;
      pop.style.top = `${xy.y + 4}px`;
    }
    keepInView(pop);
    ghost(xy, line, pos - ls);
    if (find != null) { const f = pop.querySelector('[data-pg-findq]'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
  }
  // The ghost: the rest of the picked suggestion, dim after the caret (Tab takes it). Only at a line's end, and laid
  // over the text, so the lines under it never move.
  function ghost(xy, line, col) {
    const g = $('.pg-ghost'), it = ui.pop?.items[ui.popIx], frag = (ui.pop?.frag || '').toLowerCase();
    const rest = it && ui.pop.find == null && !ui.pop.slot && !line.slice(col).trim() && it.ins.toLowerCase().startsWith(frag) ? it.ins.slice(frag.length) : '';
    if (!rest || !xy) { g.hidden = true; return; }
    g.textContent = rest;
    g.style.left = `${xy.x}px`;
    const lh = parseFloat(getComputedStyle(g).lineHeight) || xy.h;
    g.style.top = `${xy.y - xy.h - (lh - xy.h) / 2}px`; // the line box's top: the caret's own box sits centred in it
    g.hidden = false;
  }
  function keepInView(pop) { const l = pop.querySelector('.pg-list'), r = pop.querySelector('.pg-it.on'); if (!l || !r) return; if (r.offsetTop < l.scrollTop) l.scrollTop = r.offsetTop - 4; else if (r.offsetTop + r.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = r.offsetTop + r.offsetHeight - l.clientHeight + 4; }
  function closePop() { ui.pop = null; ui.popIx = 0; const p = $('.pg-pop'); if (p) { p.hidden = true; p.innerHTML = ''; } const g = $('.pg-ghost'); if (g) g.hidden = true; if (ui.slot) { ui.slot = null; const pre = $('.pg-pre'); if (pre) pre.innerHTML = linesHtml(prog(), ui.tr, ui); } }
  // Takes the picked suggestion: the word at the caret replaced, then what follows it. A number arrives selected.
  function accept(k = ui.popIx) {
    const el = ta(), c = ui.pop, it = c?.items[k];
    if (!it) return false;
    const v = el.value, a = c.ls + c.from, b = c.ls + c.to, pre = v.slice(0, a), post = v.slice(b);
    let ins = it.ins;
    if (it.then === 'space' && !post.startsWith(' ')) ins += ' ';
    el.value = pre + ins + post;
    ui.popIx = 0;
    if (it.sel) { el.setSelectionRange(pre.length + it.sel[0], pre.length + it.sel[1]); return false; }
    const at = (pre + ins).length;
    el.setSelectionRange(at, at);
    return it.then !== 'end';
  }
  const step = (d) => { ui.popIx = (ui.popIx + d + ui.pop.items.length) % Math.max(1, ui.pop.items.length); openPop(ui.pop.find, !!ui.pop.slot); };

  function wire() {
    const el = ta();
    el.addEventListener('input', () => { ui.typing = true; edited(); openPop(); });
    el.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ui.popIx = 0; openPop(''); return; }
      if (e.key === 'Tab' && !ui.pop && !el.value.trim() && ui.example) { e.preventDefault(); el.value = ui.example; el.setSelectionRange(el.value.length, el.value.length); ui.typing = false; edited(); return; } // the example line, written
      if ((e.ctrlKey && e.key === ' ') || (e.key === 'Tab' && !ui.pop)) { e.preventDefault(); ui.popIx = 0; openPop(); return; }
      if (e.key === 'Escape' && !ui.pop) { ui.typing = false; paint({ run: false }); return; }
      if (ui.pop && ui.pop.find == null && el.selectionStart !== ui.pop.at) closePop(); // the caret moved on: what was suggested was for another place
      if (!ui.pop) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); step(e.key === 'ArrowDown' ? 1 : -1); return; }
      const it = ui.pop.items[ui.popIx], fr = (ui.pop.frag || '').trim().toLowerCase();
      // Enter takes one only while a word is being completed; otherwise it makes a new line.
      if (e.key === 'Enter' && !ui.pop.slot && (!it || !fr || it.ins.toLowerCase() === fr)) { closePop(); return; }
      if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); const more = accept(); edited(); if (more) openPop(); else closePop(); return; }
      if (e.key === 'Escape') { e.preventDefault(); closePop(); ui.typing = false; paint({ run: false }); }
    });
    const caret = () => { const n = el.value.slice(0, el.selectionStart).split('\n').length; if (n !== ui.cur) { ui.cur = n; ui.typing = false; paint({ run: false }); } };
    // A click on a word opens what can take its place (its action, target or condition); elsewhere, what goes next.
    el.addEventListener('click', () => { closePop(); ui.typing = false; caret(); if (el.selectionStart !== el.selectionEnd) return; ui.popIx = 0; openPop(null, true); if (!ui.pop && phone()) openPop(); });
    el.addEventListener('keyup', (e) => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key) && !ui.pop) caret(); });
    el.addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (a !== el && !a?.closest?.('.pg-pop')) { closePop(); if (ui.typing) { ui.typing = false; paint({ run: false }); } commit(); } }, 150));
    root.addEventListener('mousedown', (e) => { if (e.target.closest('.pg-pop .pg-it')) e.preventDefault(); });
    root.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-pg-menu]')) { ui.menu = !ui.menu; paintHead(); return; }
      const f = t.closest('[data-pg-file]');
      if (f) { commit(); run(`program ${f.dataset.pgFile}`); load(f.dataset.pgFile); ta().value = ui.lines.join('\n'); paint(); return; }
      if (ui.menu && !t.closest('.pg-menu')) { ui.menu = false; paintHead(); }
      if (t.closest('[data-pg-presets]')) { ui.presets = !ui.presets; ui.menu = false; paintHead(); return; }
      if (t.closest('[data-pg-drawer]')) { ui.drawer = !ui.drawer; paintHead(); return; }
      if (t.closest('[data-pg-test]')) { commit(); test(ui.body, ui.seed); return; }
      const sd = t.closest('[data-pg-seed]');
      if (sd) { ui.seed = Number(sd.dataset.pgSeed); ui.logSel = null; ui.ran = 'test'; ui.fromTest = false; paint(); return; }
      const pi = t.closest('[data-pg-pi]');
      if (pi) { e.preventDefault(); const more = accept(Number(pi.dataset.pgPi)); el.focus({ preventScroll: true }); ui.typing = true; edited(); if (more) openPop(); else closePop(); return; }
      if (t.closest('[data-pg-find]')) { el.focus({ preventScroll: true }); ui.popIx = 0; openPop(''); return; }
      if (t.closest('[data-pg-close]')) { closePop(); el.focus({ preventScroll: true }); return; }
    });
    root.addEventListener('input', (e) => { const f = e.target.closest('[data-pg-findq]'); if (!f) return; ui.popIx = 0; openPop(f.value); });
    root.addEventListener('keydown', (e) => {
      const f = e.target.closest('[data-pg-findq]');
      if (!f) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); step(e.key === 'ArrowDown' ? 1 : -1); }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); el.focus({ preventScroll: true }); const more = accept(); ui.typing = true; edited(); if (more) openPop(); else closePop(); }
      if (e.key === 'Escape') { e.preventDefault(); closePop(); el.focus({ preventScroll: true }); }
    });
  }

  // After each of the app's redraws: the page into its host (a new virus picked by command loads it), and repainted
  // when the save moved (a preset picked, a rail flipped).
  function mount(host) {
    if (!host) { if (dirty) commit(); return; }
    const s = state(), body = host.dataset.pgHost;
    if (!root || ui.body !== body) { if (ui.body !== body) load(body); if (!root) return build(host); ta().value = ui.lines.join('\n'); paint(); }
    if (root.parentNode !== host) { const had = document.activeElement === ta(); host.appendChild(root); if (had) ta().focus({ preventScroll: true }); }
    if (ui.serial !== s.serial) {
      ui.serial = s.serial;
      const saved = routineOf(s, ui.body).lines;
      if (!dirty && saved.join('\n') !== ui.lines.join('\n').replace(/\s+$/, '')) { ui.lines = [...saved]; ta().value = ui.lines.join('\n'); if (saved.length) ui.presets = false; }
      paint();
    }
  }
  // A test fight ended: the page opens on its log and its lines' verdicts.
  function tested(body, tr) { if (ui.body !== body) load(body); ui.tr = tr; ui.fromTest = true; ui.trKey = trKey(); if (root) paint({ run: false, head: true }); }
  // A line to land on (the Codex's + line): the page opens with the caret on it.
  function goLine(n) { ui.cur = n; if (root) { const el = ta(), at = el.value.split('\n').slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); el.setSelectionRange(at, at); } }

  // The Codex's + line: adds My moves on the part, then opens the page on that line.
  document.addEventListener('click', (e) => {
    const g = e.target.closest?.('[data-rt-goto]');
    if (!g) return;
    run(g.dataset.rtGoto);
    const body = g.dataset.rtGoto.split(' ')[1], R = routineOf(state(), body);
    openProgram();
    const n = R.lines.findIndex((x) => /^\s*otherwise\b/i.test(x));
    setTimeout(() => goLine(n < 0 ? R.lines.length : n), 0);
  });
  return { mount, tested, ui, flush: commit, samples: SAMPLE.seeds.length };
}
