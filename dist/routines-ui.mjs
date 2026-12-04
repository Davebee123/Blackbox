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
//   test(body, k, lines) app.js: a practice fight against build k (Test; lines: a found routine's, Test it)
//   bench(body)        app.js: the benchmark, in slices
import { programPage, headHtml, linesHtml, statusHtml, popHtml, presetsHtml, researchHtml, DECODE, dryText, foundPaneHtml } from './routines-view.mjs';
import { FOUND_BY, shut } from './routine-finds.mjs';
import { scriptOf, sampleFight, routineOf, writeLines, SAMPLE, presetsFor, revOf } from './routines.mjs';
import { complete, findItems, slotAt, exampleLine, vocab } from './routine-lang.mjs';
import { active } from './combat.mjs';

const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 600px)').matches;
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function wireRoutines({ run, state, saved = () => {}, openProgram = () => {}, test = () => {}, bench = () => {} }) {
  const ui = { body: null, lines: [], seed: 0, cur: 1, typing: false, pop: null, popIx: 0, menu: false, drawer: false, presets: false, logSel: null, ran: 'test', tr: null, fromTest: false, serial: -1, dec: {} };
  let root = null, runT = 0, errT = 0, dirty = false, dryT = 0;
  const DRY = { ms: 330, hold: 1500 }; // the dry run: a cycle each 330 ms, cleared 1.5 s after the last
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
    ui.tr = null; ui.trRev = null; ui.changed = new Set();
  }
  // The routine's rev (the status line) and the one the shown result ran on.
  const syncRev = (fresh) => { ui.rev = revOf(routineOf(state(), ui.body)); ui.dirty = dirty; if (fresh) ui.trRev = ui.tr?.result ? ui.rev : null; };
  function build(host) {
    root = document.createElement('div');
    root.className = 'pg-root';
    ui.tr = trace();
    syncRev(!ui.fromTest);
    ui.example = example();
    root.innerHTML = programPage(state(), ui);
    wire();
    host.appendChild(root);
    ui.serial = state().serial;
  }
  function paint({ run: rerun = true, head = rerun } = {}) {
    if (!root) return;
    const s = state(), P = prog();
    if (rerun) { const was = ui.tr; ui.tr = trace(); ui.fromTest = ui.fromTest && ui.trKey === trKey(); $('.pg-resw').innerHTML = researchHtml(s, ui.body, here()); syncRev(ui.tr !== was || ui.trRev == null); } else syncRev(false);
    ui.example = example();
    $('.pg-pre').innerHTML = linesHtml(P, ui.tr, ui);
    $('.pg-status').innerHTML = statusHtml(P, ui.tr, ui);
    if (head) { paintHead(); $('.pg-found').innerHTML = foundPaneHtml(s, ui.body); }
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
    dryStop();
    const el = ta();
    ui.lines = el.value.split('\n');
    ui.cur = el.value.slice(0, el.selectionStart).split('\n').length;
    ui.logSel = null;
    dirty = true;
    ui.changed.add(ui.cur);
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
    compiled();
  }
  // Compile (round 25's *Compile*): the lines you changed get a teal read along their words, and their RAM cells click
  // in the head's meter. On the compile-on-pause, never a timer of its own.
  function compiled() {
    const ns = [...ui.changed];
    ui.changed.clear();
    const cells = [...(root?.querySelectorAll('.pg-ram .pg-rc.big i') || [])];
    for (const n of ns) {
      const c = $(`.pg-pre .pg-l[data-n="${n}"] .pg-c`);
      if (!c || !ui.lines[n - 1]?.trim()) continue;
      const sw = document.createElement('i');
      sw.className = 'pg-sw'; sw.setAttribute('aria-hidden', 'true');
      c.appendChild(sw);
      setTimeout(() => sw.remove(), 900);
      const r = cellsOf(n);
      if (r) for (let i = r[0]; i < r[1]; i++) cells[i]?.classList.add('pg-click');
    }
  }
  // A found line taken across: into your routine where program add puts one (above an Otherwise), compiled at once.
  function takeLine(line) {
    if (!line?.trim()) return;
    const L = [...ui.lines];
    while (L.length && !L.at(-1).trim()) L.pop();
    const at = L.findIndex((y) => /^\s*otherwise\b/i.test(y)), i = at < 0 ? L.length : at;
    L.splice(i, 0, line);
    ui.lines = L; ta().value = L.join('\n');
    ui.cur = i + 1; ui.changed.add(i + 1);
    dirty = true;
    commit();
  }
  // A line's cells in the head's meter: the running lines' RAM, in order.
  function cellsOf(n) {
    let at = 0;
    for (const L of prog().lines) { if (L.state !== 'ok') continue; if (L.n === n) return [at, at + L.ram]; at += L.ram; }
    return null;
  }
  // Hovering a line outlines its own cells.
  let hov = 0;
  function hover(n) {
    if (n === hov) return;
    hov = n;
    const r = n ? cellsOf(n) : null;
    (root?.querySelectorAll('.pg-ram .pg-rc.big i') || []).forEach((c, i) => c.classList.toggle('pg-lit', !!r && i >= r[0] && i < r[1]));
  }

  // ---------- the dry run (round 25's *Lines light*) ----------
  // ▸ Dry run replays build 1's sample fight down your lines, a cycle each DRY.ms: the lines whose condition held light
  // dim, the one that fires bright, the status bar names the cycle and the move. One timer while it plays, none after.
  function dryStop() {
    clearTimeout(dryT); dryT = 0;
    if (!ui.dry) return;
    ui.dry = null;
    root?.querySelectorAll('.pg-held, .pg-fire').forEach((x) => x.classList.remove('pg-held', 'pg-fire'));
    $('.pg-dry')?.classList.remove('on');
    const st = $('.pg-status');
    if (st) { st.classList.remove('dry'); st.innerHTML = statusHtml(prog(), ui.tr, ui); }
  }
  function dryRun() {
    commit();
    dryStop();
    const s = state(), tr = sampleFight(s, ui.body, 0, ui.lines);
    if (!tr?.cyc.length) return;
    ui.dry = { tr, k: 0 };
    $('.pg-dry')?.classList.add('on');
    $('.pg-status')?.classList.add('dry');
    const step = () => {
      const d = ui.dry;
      if (!d) return;
      if (d.k >= d.tr.cyc.length) { dryT = setTimeout(dryStop, DRY.hold); return; }
      const c = d.tr.cyc[d.k++];
      root.querySelectorAll('.pg-held, .pg-fire').forEach((x) => x.classList.remove('pg-held', 'pg-fire'));
      for (const [n, x] of Object.entries(c.st || {})) if (x.st !== 'false') $(`.pg-pre .pg-l[data-n="${n}"]`)?.classList.add(x.st === 'fired' ? 'pg-fire' : 'pg-held');
      const pos = $('.pg-pos'), msg = $('.pg-msg');
      if (pos) pos.textContent = `Cycle ${c.n}`;
      if (msg) { msg.textContent = dryText(s, c, d.tr); msg.className = `pg-msg${c.line ? ' fired' : ''}`; }
      dryT = setTimeout(step, DRY.ms);
    };
    step();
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
    pop.innerHTML = popHtml(ui.pop, ui, { find, names: vocab(s, ui.body).parts.filter((p) => p.known).map((p) => p.name), dec: decoding(ui.pop.items) });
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
  // Phrases your research just opened (the save's opened, research.mjs): the first time the list shows one it decodes
  // (round 25's *Decodes*), and leaves the list. A repaint mid-decode carries it on from where it was.
  function decoding(items) {
    const s = state(), now = performance.now(), dec = {};
    for (const [k, t0] of Object.entries(ui.dec)) if (now - t0 < DECODE.ms + 200) dec[k] = now - t0; else delete ui.dec[k];
    if (!s.opened?.length) return dec;
    const fresh = new Set(s.opened);
    for (const it of items) if (it.opens && !it.lock && fresh.has(it.opens) && dec[it.opens] == null) { ui.dec[it.opens] = now; dec[it.opens] = 0; }
    s.opened = s.opened.filter((k) => dec[k] == null);
    if (!s.opened.length) delete s.opened;
    return dec;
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
    el.addEventListener('mousemove', (e) => { const l = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList?.contains('pg-l')); hover(l ? Number(l.dataset.n) : 0); });
    el.addEventListener('mouseleave', () => hover(0));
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
      if (t.closest('[data-pg-test]')) { commit(); dryStop(); ui.testRev = revOf(routineOf(state(), ui.body)); test(ui.body, ui.seed); return; }
      if (t.closest('[data-pg-dry]')) { if (ui.dry) dryStop(); else dryRun(); return; }
      // A found routine under yours (round 25's *Under yours*): ‹ takes a line across, Test it plays hers, × folds it away.
      const tk = t.closest('[data-rf-take]');
      if (tk) { const [id, i] = tk.dataset.rfTake.split(':'); takeLine(FOUND_BY[id]?.lines[Number(i)]); return; }
      const rt = t.closest('[data-rf-test]');
      if (rt) { const f = FOUND_BY[rt.dataset.rfTest]; if (f) { commit(); dryStop(); test(ui.body, ui.seed, f.lines); } return; }
      const sh = t.closest('[data-rf-shut], [data-rf-unshut]');
      if (sh) { ui.menu = false; if (shut(state(), sh.dataset.rfShut || sh.dataset.rfUnshut, !!sh.dataset.rfShut)) saved(); paint({ run: false, head: true }); return; }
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
  function tested(body, tr) { if (ui.body !== body) load(body); ui.tr = tr; ui.fromTest = true; ui.trKey = trKey(); ui.trRev = tr?.result ? ui.testRev ?? revOf(routineOf(state(), body)) : null; if (root) paint({ run: false, head: true }); }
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
