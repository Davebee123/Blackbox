// A class meter's pips in motion (view.mjs classMeter draws the row; data.mjs METERS the rules). The row is kept across
// the board's re-renders (the fresh markup's row is swapped for the live one), so a fill or a spend plays once: when the
// count drawn differs from the count last shown. Each class fills and spends its own way, transform and opacity only;
// nothing runs while idle, and with Motion off or reduced motion the pips just change.
//   Breaker   fill: drops in, cracks, throws chips, the row jolts · spend: shatters
//   Bastion   fill: stands up, a shot glances off with a ring · spend: slams together into a shockwave
//   Infiltrator fill: a light runs along the row, a pop · spend: the light runs off the end
//   Operator  fill: loops in with two trailing ghosts and a ring · spend: converges into a burst
// Full: one bright pass down the row. A partial spend (Flood's 3) plays only the pips spent.
const PIP = 18, GAP = 7, ROW = 22; // style.css .cmeter: the geometry, so nothing reads layout
const cx = (i) => i * (PIP + GAP) + PIP / 2, CY = ROW / 2;
const OUT = 'cubic-bezier(.2,.8,.3,1)';

let live = null, enc = null, shown = 0, made = [], clearT = 0;

// After the HUD is drawn: carry the live row over the fresh one, then play what changed.
export function syncMeter(root, encounter, move) {
  const row = root?.querySelector('.cmeter');
  if (!row) { stop(); live = null; enc = null; return; }
  const n = +row.dataset.n;
  if (row !== live && live && enc === encounter && live.className.split(' ')[1] === row.className.split(' ')[1]) {
    const tip = row.getAttribute('title'), hovered = live.dataset.tt != null && !live.hasAttribute('title'); // the tooltip took its title
    if (hovered) live.dataset.tt = tip; else live.setAttribute('title', tip);
    live.setAttribute('aria-label', row.getAttribute('aria-label'));
    row.replaceWith(live);
  } else if (row !== live) { stop(); live = row; enc = encounter; shown = n; return; } // a new fight: drawn as it stands
  if (n === shown) return;
  const was = shown, cls = live.className.match(/\bcm-(\w+)/)?.[1];
  stop();
  const pips = [...live.querySelectorAll('.cmp')];
  pips.forEach((p, i) => p.classList.toggle('on', i < n));
  live.classList.toggle('full', n >= pips.length);
  live.dataset.n = n;
  shown = n;
  if (!move || !cls) return;
  const fx = { row: live, pips, cls };
  let end = 0;
  if (n > was) {
    for (let i = was; i < n; i++) end = gainFx(fx, i, (i - was) * 220);
    if (n >= pips.length) { pips.forEach((p, k) => { flash(p, end + k * 55, 260); pulse(p, end + k * 55, 1.8, 320); }); end += pips.length * 55 + 320; }
  } else end = spendFx(fx, n, was);
  clearT = setTimeout(stop, end + 80);
}

function stop() {
  clearTimeout(clearT);
  made.forEach((a) => a.cancel()); made = [];
  live?.querySelectorAll(':scope > i').forEach((x) => x.remove());
}
const anim = (el, kf, o) => { const a = el.animate(kf, { fill: 'both', ...o }); made.push(a); return a; };
const bit = (row, cl, x, y, w, h) => { const b = document.createElement('i'); b.className = cl; b.style.left = `${x - w / 2}px`; b.style.top = `${y - h / 2}px`; b.style.opacity = 0; row.appendChild(b); return b; };
const pulse = (p, delay, to = 2.1, dur = 360) => anim(p.querySelector('.r'), [{ opacity: 0.95, transform: 'scale(1)' }, { opacity: 0, transform: `scale(${to})` }], { duration: dur, delay, easing: OUT });
const flash = (p, delay, dur = 260) => anim(p.querySelector('.h'), [{ opacity: 0.95 }, { opacity: 0 }], { duration: dur, delay, easing: 'ease-out' });
function sparks(row, x, y, k, delay, reach = 16, cl = 'spark', up = 0) {
  for (let j = 0; j < k; j++) {
    const a = (j / k) * Math.PI * 2 + 0.6, d = reach * (0.7 + ((j * 37) % 10) / 22), w = cl === 'spark' ? 3 : 2;
    anim(bit(row, cl, x, y, w, w), [{ opacity: 1, transform: 'translate(0,0) rotate(0)' }, { opacity: 0, transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - up}px) rotate(${j % 2 ? 160 : -140}deg)` }], { duration: 380, delay, easing: OUT });
  }
}
const shake = (row, delay) => anim(row, [{ transform: 'none' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(-1px)' }, { transform: 'none' }], { duration: 160, delay });

// One pip in at slot i, after `at` ms. Returns when it's done.
function gainFx({ row, pips, cls }, i, at) {
  const s = pips[i], x = cx(i), f = s.querySelector('.f');
  if (cls === 'breaker') {
    const dur = 560;
    anim(f, [{ opacity: 0, transform: 'translateY(-16px) scale(1.6)' }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: 0.26, easing: 'ease-out' }, { transform: 'scale(1.18)', offset: 0.34 }, { opacity: 1, transform: 'scale(1)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }], { duration: dur, delay: at, easing: 'cubic-bezier(.6,0,.9,.5)' });
    anim(s.querySelector('.f .a'), [{ transform: 'translateX(0.8px)' }, { transform: 'translateX(0.8px)', offset: 0.27 }, { transform: 'translateX(-1.6px) rotate(-6deg)', offset: 0.38 }, { transform: 'none', offset: 0.6 }, { transform: 'none' }], { duration: dur, delay: at });
    anim(s.querySelector('.f .b'), [{ transform: 'translateX(-0.8px)' }, { transform: 'translateX(-0.8px)', offset: 0.27 }, { transform: 'translateX(1.6px) rotate(6deg)', offset: 0.38 }, { transform: 'none', offset: 0.6 }, { transform: 'none' }], { duration: dur, delay: at });
    flash(s, at + dur * 0.26, 240); sparks(row, x, CY, 6, at + dur * 0.27, 17); shake(row, at + dur * 0.26);
    return at + dur;
  }
  if (cls === 'bastion') {
    const dur = 600;
    anim(f, [{ opacity: 0, transform: 'translateY(14px) scaleY(0.4)' }, { opacity: 1, transform: 'translateY(-4px) scaleY(1.08)', offset: 0.32 }, { opacity: 1, transform: 'none', offset: 0.46 }, { opacity: 1, transform: 'translateX(1.5px)', offset: 0.56 }, { opacity: 1, transform: 'none', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: dur, delay: at, easing: OUT });
    anim(bit(row, 'streak', x, CY, 28, 2), [{ opacity: 0, transform: 'translate(-26px,14px) rotate(-30deg)' }, { opacity: 1, transform: 'translate(-4px,2px) rotate(-30deg)', offset: 0.5 }, { opacity: 1, transform: 'translate(-2px,0) rotate(-70deg)', offset: 0.55 }, { opacity: 0, transform: 'translate(10px,-22px) rotate(-70deg)' }], { duration: dur * 0.75, delay: at + dur * 0.18 });
    flash(s, at + dur * 0.55, 220); pulse(s, at + dur * 0.55, 2.2); sparks(row, x - 4, CY, 3, at + dur * 0.55, 9);
    return at + dur;
  }
  if (cls === 'infiltrator') {
    const dur = 640, from = i ? cx(i - 1) : x - 60;
    anim(bit(row, 'tail', 0, CY, 44, 3), [{ opacity: 0, transform: `translateX(${from - 44}px)` }, { opacity: 1, transform: `translateX(${from - 40}px)`, offset: 0.08 }, { opacity: 1, transform: `translateX(${x - 40}px)`, offset: 0.5 }, { opacity: 0, transform: `translateX(${x - 30}px)`, offset: 0.62 }, { opacity: 0, transform: `translateX(${x - 30}px)` }], { duration: dur, delay: at, easing: 'cubic-bezier(.55,0,.35,1)' });
    anim(f, [{ opacity: 0, transform: 'scale(0.5)' }, { opacity: 0, transform: 'scale(0.5)', offset: 0.48 }, { opacity: 1, transform: 'scale(1.45)', offset: 0.58 }, { opacity: 1, transform: 'scale(1)', offset: 0.78 }, { opacity: 1, transform: 'scale(1)' }], { duration: dur, delay: at, easing: OUT });
    flash(s, at + dur * 0.5, 240); pulse(s, at + dur * 0.5, 2);
    for (let j = 0; j < 3; j++) anim(bit(row, 'bitx', x + (j - 1) * 5, CY - 6, 2, 2), [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'translateY(-2px)', offset: 0.2 }, { opacity: 0, transform: `translateY(-${12 + j * 4}px)` }], { duration: 420, delay: at + dur * 0.55 + j * 50, easing: 'ease-out' });
    return at + dur;
  }
  const dur = 680;
  const orbit = (o) => [{ opacity: 0, transform: `rotate(-400deg) translateX(16px) rotate(400deg)${o}` }, { opacity: 1, transform: `rotate(-260deg) translateX(14px) rotate(260deg)${o}`, offset: 0.2 }, { opacity: 1, transform: `rotate(-60deg) translateX(7px) rotate(60deg)${o}`, offset: 0.55 }, { opacity: 1, transform: `rotate(0deg) translateX(0) rotate(0deg)${o}`, offset: 0.7 }, { opacity: 1, transform: 'none' }];
  anim(f, orbit(' scale(0.8)'), { duration: dur, delay: at, easing: 'cubic-bezier(.3,.1,.3,1)' });
  [60, 120].forEach((d, k) => anim(bit(row, 'gst', x, CY, 6, 6), orbit('').map((o, j) => ({ ...o, opacity: j === 0 || j >= 3 ? 0 : 0.5 - k * 0.2 })), { duration: dur * 0.75, delay: at + d, easing: 'cubic-bezier(.3,.1,.3,1)' }));
  flash(s, at + dur * 0.7, 240); pulse(s, at + dur * 0.7, 2.3);
  return at + dur;
}

// The pips from lo to hi - 1 spent, the class's way. They're already drawn off; their fill plays out over that.
function spendFx({ row, pips, cls }, lo, hi) {
  const lit = pips.slice(lo, hi), X = lit.map((_, k) => cx(lo + k)), mid = (X[0] + X[X.length - 1]) / 2;
  const hold = (s) => s.querySelector('.f');
  if (cls === 'breaker') {
    lit.forEach((s, k) => {
      const d = k * 50;
      anim(hold(s), [{ opacity: 1 }, { opacity: 1 }], { duration: d + 440 });
      flash(s, d, 160);
      anim(s.querySelector('.f .a'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(-11px,${k % 2 ? 7 : -5}px) rotate(-55deg)` }], { duration: 380, delay: d + 60, easing: OUT });
      anim(s.querySelector('.f .b'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(11px,${k % 2 ? -6 : 8}px) rotate(48deg)` }], { duration: 380, delay: d + 60, easing: OUT });
      sparks(row, X[k], CY, 4, d + 60, 18);
    });
    shake(row, 60);
    return lit.length * 50 + 460;
  }
  if (cls === 'bastion') {
    lit.forEach((s, k) => anim(hold(s), [{ opacity: 1, transform: 'none' }, { opacity: k ? 0.9 : 1, transform: `translateX(${X[0] - X[k]}px)`, offset: 0.4, easing: 'cubic-bezier(.7,0,1,.6)' }, { opacity: k ? 0 : 1, transform: `translateX(${X[0] - X[k]}px) scale(${k ? 1 : 1.3})`, offset: 0.5 }, { opacity: 0, transform: `translateX(${X[0] - X[k] - 6}px) scale(1)` }], { duration: 560 }));
    flash(lit[0], 230, 200); pulse(lit[0], 230, 3.2, 420);
    anim(bit(row, 'boom', X[0], CY, 18, 18), [{ opacity: 0.9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3.6)' }], { duration: 420, delay: 240, easing: OUT });
    shake(row, 230);
    return 680;
  }
  if (cls === 'infiltrator') {
    const run = 520, from = X[0] - 40, to = cx(pips.length - 1) + 70;
    anim(bit(row, 'tail', 0, CY, 44, 3), [{ opacity: 0, transform: `translateX(${from - 40}px)` }, { opacity: 1, transform: `translateX(${from - 30}px)`, offset: 0.1 }, { opacity: 1, transform: `translateX(${to - 40}px)`, offset: 0.9 }, { opacity: 0, transform: `translateX(${to}px)` }], { duration: run, easing: 'linear' });
    lit.forEach((s, k) => {
      const at = run * (0.1 + (0.8 * (X[k] - from)) / (to - from));
      flash(s, at, 180);
      anim(hold(s), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.4)' }], { duration: 220, delay: at + 40, easing: 'ease-in' });
      sparks(row, X[k], CY, 3, at + 40, 10, 'bitx', 6);
    });
    return run + 120;
  }
  lit.forEach((s, k) => anim(hold(s), [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translateX(${(mid - X[k]) * 0.6}px) translateY(-6px)`, offset: 0.3 }, { opacity: 1, transform: `translateX(${mid - X[k]}px) scale(0.7)`, offset: 0.55 }, { opacity: 0, transform: `translateX(${mid - X[k]}px) scale(0.2)`, offset: 0.62 }, { opacity: 0, transform: `translateX(${mid - X[k]}px) scale(0.2)` }], { duration: 640, easing: 'cubic-bezier(.5,0,.3,1)' }));
  anim(bit(row, 'boom', mid, CY, 18, 18), [{ opacity: 0, transform: 'scale(0.4)' }, { opacity: 1, transform: 'scale(0.6)', offset: 0.05 }, { opacity: 0, transform: 'scale(3.4)' }], { duration: 440, delay: 360, easing: OUT });
  sparks(row, mid, CY, 8, 370, 24);
  return 820;
}
