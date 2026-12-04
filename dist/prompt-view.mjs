// The command line's looks off a fight (build 6): the *Ghost and column* (the rest of the best completion dim after
// the caret, the others in a column at the caret, each with what it is), the *Callouts* (your line echoed over the
// prompt, its answer in mono under it; ls's tags under the rooms it names), the *Exec* (a teal read along the line on
// Enter) and the *Key card* (help). DOM only; prompt.mjs says what. Nothing runs while idle: every motion is a
// one-shot animation, the scrollback's fade one timer.
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const $ = (id) => document.getElementById(id);

// ---------- the ghost and its column ----------
// comp: prompt.mjs complete(); sel: the column's picked row. Draws into #ghost and #suggestions (as .menu).
export function drawGhost(input, comp, sel = 0) {
  const g = $('ghost'), box = $('suggestions');
  if (!g) return;
  const v = input.value, best = comp?.list?.[sel], many = (comp?.list?.length || 0) > 1;
  // the one read, before any write: where the line starts in the prompt row
  const x0 = many ? input.getBoundingClientRect().left - box.parentElement.getBoundingClientRect().left : 0;
  let html = '';
  if (v && best && best.text.startsWith(v.toLowerCase())) html = esc(best.text.slice(v.length)) + '<span class="k">Tab</span>';
  else if (v && comp?.fix) html = `<span class="fix">  → ${esc(comp.fix)}</span><span class="k">Tab</span>`;
  g.querySelector('.pad').textContent = v;
  g.querySelector('.g').innerHTML = html;
  g.style.transform = `translate(${-input.scrollLeft}px, -50%)`;
  box.classList.toggle('menu', many);
  if (!many) return void (box.hidden = true);
  box.hidden = false;
  const list = comp.list;
  box.innerHTML = list.slice(0, 6).map((x, i) => `<button type="button" role="option" data-suggestion="${esc(x.text)}" aria-selected="${i === sel}">${esc(x.text.trim())}<span>${esc(x.what)}</span></button>`).join('') + (list.length > 6 ? `<div class="more">+${list.length - 6}</div>` : '');
  // at the caret: the column starts under the word being completed (a character is 0.6em of the 16px mono)
  box.style.setProperty('--at', `${x0 + Math.max(0, v.lastIndexOf(' ') + 1) * 9.6 - input.scrollLeft - 12}px`);
}
export function clearGhost() {
  const g = $('ghost');
  if (g) g.querySelector('.g').innerHTML = '';
  $('suggestions')?.classList.remove('menu');
}

// ---------- the reply: your line echoed, the answer typed in under it ----------
let fadeT = 0;
// html: the answer's lines (already escaped); bad: refused; motion: type in.
export function reply(text, lines, { bad = false, motion = true } = {}) {
  const sb = $('reply');
  if (!sb) return;
  clearTimeout(fadeT);
  sb.classList.remove('fade');
  // the last exchange dims; only it and this one stay
  const prev = [...sb.querySelectorAll('.ln:not(.old)')].slice(0, 2);
  sb.replaceChildren(...prev.map((p) => { p.classList.remove('ty'); p.classList.add('old'); return p; }));
  const rows = [`<i>$ </i>${esc(text)}`, ...lines];
  sb.insertAdjacentHTML('beforeend', rows.map((h, i) => {
    const n = h.replace(/<[^>]+>/g, '').length;
    return `<div class="ln${i === 0 ? ' echo' : bad ? ' bad' : ''}${motion ? ' ty' : ''}" style="--at:${(i * 0.07).toFixed(2)}s;--n:${Math.max(6, Math.min(24, Math.round(n / 3)))};--d:${(0.12 + Math.min(0.3, n * 0.006)).toFixed(2)}s">${h}</div>`;
  }).join(''));
  sb.hidden = false;
  document.body.classList.add('replying'); // the #net line and the ping log step aside while it's up
  fadeT = setTimeout(() => { sb.classList.add('fade'); fadeT = setTimeout(() => document.body.classList.remove('replying'), 600); }, 12000); // the Log comes back once it has faded (it printed over the fading lines)
}
// A plain answer as lines: a typo's fix as a button (Tab takes it too).
export function replyLines(message, fix) {
  const text = String(message || '');
  if (fix) {
    const at = text.lastIndexOf('Did you mean');
    const head = at >= 0 ? text.slice(0, at) : text + ' ';
    return [`${esc(head)}Did you mean <button type="button" class="fix" data-prefill="${esc(fix)}">${esc(fix)}</button>?<span class="kbd">Tab</span>`];
  }
  return text.split('\n').map(esc);
}
export function clearReply() { const sb = $('reply'); if (sb) { sb.hidden = true; sb.replaceChildren(); } clearTimeout(fadeT); document.body.classList.remove('replying'); }

// ---------- ls's callouts: a tag under each room it names ----------
// items: floorplan.mjs lsCallouts. The tags sit in a layer over the page and go with your next command, a click or
// a pan on the map, or after 12 s.
let tagsT = 0, held = null; // held: the tags up now, to put back if the page redraws under them (keepCallouts)
export function clearCallouts() { document.querySelectorAll('.ls-tags').forEach((x) => x.remove()); clearTimeout(tagsT); held = null; }
export function callouts(items, { motion = true } = {}) {
  clearCallouts();
  const n = place(items, motion);
  if (n) {
    held = items;
    tagsT = setTimeout(() => { held = null; const l = document.querySelector('.ls-tags'); if (!l) return; l.classList.add('out'); setTimeout(() => l.remove(), 300); }, 12000);
  }
  return n;
}
// After a render: the tags back where they were, still (a no-op while none are up, or while they're there).
export function keepCallouts() { if (held && !document.querySelector('.ls-tags')) place(held, false); }
function place(items, motion) {
  const page = document.querySelector('.fp-map'), from = $('command-form');
  if (!page || !from || !items?.length) return 0;
  // every read first, then every write
  const f = from.getBoundingClientRect(), pr = page.getBoundingClientRect();
  const places = items.map((x) => [x, [...page.querySelectorAll(`[data-room="${CSS.escape(x.id)}"]`)].map((el) => el.getBoundingClientRect()).find((r) => r.width > 0)]).filter(([, r]) => r);
  const layer = document.createElement('div');
  layer.className = 'ls-tags';
  places.forEach(([x, r], i) => {
    const bits = x.you ? ['<span class="you">you</span>'] : [
      x.who ? esc(x.who) : '',
      x.back ? `<span class="mut" title="Back up in ${esc(x.back)}.">↻ ${esc(x.back)}</span>` : '',
      x.cost ? `<span class="mut" title="Costs ${x.cost} Integrity to enter.">−${x.cost} ▤</span>` : '<span class="mut" title="Walked this visit: Free to cross again.">walked</span>',
    ];
    if (x.people?.length) bits.push(`<span class="ppl">${esc(x.people.join(', '))}</span>`);
    const tag = document.createElement('span');
    tag.className = `rtag${x.you ? ' me' : ''}${motion ? ' fly' : ''}`;
    tag.innerHTML = bits.filter(Boolean).join(' · ');
    const left = r.left + r.width / 2 - pr.left, top = r.bottom - pr.top + 6;
    tag.style.cssText = `left:${left.toFixed(0)}px;top:${top.toFixed(0)}px;--dx:${(f.left + 80 - (r.left + r.width / 2)).toFixed(0)}px;--dy:${(f.top - (r.bottom + 6)).toFixed(0)}px;--at:${(i * 0.07).toFixed(2)}s`;
    layer.append(tag);
  });
  page.append(layer);
  return places.length;
}

// ---------- the Exec: a teal read along the line as Enter takes it ----------
export function exec(input, text) {
  const wrap = input?.closest('.input-wrap');
  if (!wrap || !text) return;
  const held = document.createElement('span'); held.className = 'x-held'; held.textContent = text;
  const sw = document.createElement('span'); sw.className = 'x-sweep'; sw.style.width = `${text.length * 9.6 + 6}px`;
  held.style.transform = sw.style.transform = '';
  wrap.append(held, sw);
  sw.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.75 }, { transform: 'scaleX(1)', opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).onfinish = () => sw.remove();
  held.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 230, fill: 'forwards' }).onfinish = () => held.remove();
}

// ---------- help: the key card ----------
export function keyCardHtml(card) {
  const keys = card.keys.map((k) => `<kbd data-prefill="${esc(k.key === 'go' || k.key === 'connect' ? k.key + ' ' : k.key)}" title="${esc(`${k.label}\nCommand\n${k.tip}`)}">${esc(k.label)}</kbd>`);
  if (card.or) keys.splice(1, 0, `<span class="or">${esc(card.or)}</span>`);
  return `<div class="kc"><div><h4>${esc(card.head)}</h4><div class="ks">${keys.join('')}</div></div>`
    + `<div><h4>In a fight</h4><div class="k2">${card.fight.map(([k, w, t]) => `<kbd title="${esc(`${k}\n${k.length > 2 && k !== '2–0' ? 'Command' : 'Key'}\n${t}`)}">${esc(k)}</kbd><span>${esc(w)}</span>`).join('')}</div></div></div>`;
}
