// A journal's first find, the *Reel* (docs/journals.md): one paragraph at a time, typed out at the writer's pace in
// the middle of the black screen, held long enough to read, then slid up and away for the next. Enter (or a tap on the
// paragraph) finishes the one typing, then shows the next. Continue and Ledger › come up after the last.
//
//   reelClock(text)          when each character lands (ms from the paragraph's start): a beat per character, a
//                            pause after punctuation
//   reelHold(text)           how long a typed paragraph stays before the next, by its length
//   playReel(root, opts)     plays it in root (journalCardMarkup's .jr-reel); returns { advance(), stop() }
//                            opts.typer(): a paragraph's typing sound (sound.mjs typer), its keys a little ahead of the
//                            text so each lands on its beat
//
// It costs nothing once the last paragraph is typed: a frame loop only while one types, a timer while one holds.
export const REEL = { ahead: 40, char: 11, stop: { '.': 140, '!': 140, '?': 140, ',': 55, ';': 70, ':': 70 }, lead: 900, hold: 1500, perChar: 25 };

export function reelClock(text) {
  let t = 0;
  return [...text].map((c) => (t += REEL.char + (REEL.stop[c] || 0)));
}
export const reelHold = (text) => REEL.hold + text.length * REEL.perChar;

// opts: { still: no typing (reduced motion), onEnd: the last paragraph is up, typer: its sound, now: the clock (tests) }
export function playReel(root, { still = false, onEnd = () => {}, typer = () => null, now = () => performance.now() } = {}) {
  const paras = [...root.querySelectorAll('.jr-para')], pips = [...root.querySelectorAll('.jr-pips i')];
  // Each paragraph types plain; its italics come back once it's whole.
  const P = paras.map((el) => {
    const p = el.querySelector('p'), rest = p.querySelector('.jr-rest'), html = rest.innerHTML, text = rest.textContent;
    rest.textContent = text;
    return { el, p, typ: p.querySelector('.jr-typ'), rest, caret: p.querySelector('.jr-caret'), html, text, clock: reelClock(text) };
  });
  let i = -1, t0 = 0, n = 0, a = 0, v = null, raf = 0, timer = 0, ended = false, stopped = false;
  const typed = (k) => { const q = P[k]; q.typ.textContent = ''; q.caret.hidden = true; q.rest.innerHTML = q.html; q.rest.classList.add('whole'); };
  function show(k) {
    if (k > 0) { P[k - 1].el.classList.replace('now', 'gone'); P[k - 1].caret.hidden = true; }
    i = k; t0 = now(); n = 0; a = 0;
    P[k].el.classList.add('now');
    pips.forEach((p, j) => p.classList.toggle('on', j <= k));
    if (still) return done();
    P[k].caret.hidden = false;
    v = typer();
    raf = requestAnimationFrame(tick);
  }
  function tick() {
    if (stopped) return;
    const q = P[i], dt = now() - t0;
    let m = n; while (m < q.text.length && q.clock[m] <= dt) m++;
    for (; v && a < q.text.length && q.clock[a] <= dt + REEL.ahead; a++) v.char(q.text[a], q.text[a - 1], (q.clock[a] - dt) / 1000);
    if (m !== n) { n = m; q.typ.textContent = q.text.slice(0, n); q.rest.textContent = q.text.slice(n); }
    if (n < q.text.length) raf = requestAnimationFrame(tick); else done();
  }
  // A paragraph whole: the next after its hold, or the end.
  function done() {
    cancelAnimationFrame(raf); raf = 0;
    v?.end(); v = null;
    const q = P[i];
    typed(i);
    if (i === P.length - 1) { q.p.append(q.caret); q.caret.hidden = false; q.caret.classList.add('blink'); ended = true; root.classList.add('end'); onEnd(); return; }
    timer = setTimeout(() => show(i + 1), reelHold(q.text));
  }
  // Enter: finish the paragraph typing, else show the next. False once it's at the end (the card's Enter then closes).
  function advance() {
    if (stopped || ended) return false;
    if (raf) { done(); return true; }
    clearTimeout(timer); show(i + 1); return true;
  }
  function stop() { stopped = true; cancelAnimationFrame(raf); clearTimeout(timer); v?.stop(); v = null; }
  if (still) show(0); else timer = setTimeout(() => show(0), REEL.lead);
  return { advance, stop, get at() { return i; }, get ended() { return ended; } };
}
