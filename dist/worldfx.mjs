// The map between fights, moving (the feel pass's world picks): each a one-shot of short-lived layers animating
// transform and opacity, removed when done; nothing runs while idle. A click or a key ends any of them at once.

const anims = [], nodes = [];
let ending = null;
function play(el, frames, delay, duration, easing = 'linear', fill = 'both') {
  if (!el) return null;
  const a = el.animate(frames, { delay: Math.max(0, delay), duration: Math.max(1, duration), easing, fill });
  anims.push(a); return a;
}
function keep(n) { nodes.push(n); return n; }
// End whatever is playing: every layer gone, the page as it stands.
export function stopWorld() { ending?.(); }
function run(total, onEnd = () => {}) {
  stopWorld();
  let timer = 0;
  const end = () => {
    if (ending !== end) return;
    ending = null; clearTimeout(timer);
    removeEventListener('keydown', end, true); removeEventListener('pointerdown', end, true);
    anims.splice(0).forEach((a) => a.cancel()); nodes.splice(0).forEach((n) => n.remove());
    onEnd();
  };
  ending = end;
  timer = setTimeout(end, total);
  addEventListener('keydown', end, true); addEventListener('pointerdown', end, true);
  return end;
}

// ---------- the floor lift: the ride (*Sounding*'s look; its sound is the Plumb, cues.mjs lift) ----------
// This floor's map leaves the way you go (down: it rises out), the next comes in from the other side; the lit row's
// frame (the car) rides the shaft to the floor you picked, and the row lights when it gets there. A phone's lift is a
// row: the car stays off there.
export const rideMs = (n) => Math.min(460, 180 + 40 * n); // cues.mjs rideOf, in ms
export const LIFT = { out: 240, inDelay: 70, inFor: 340, outDy: 34, inDy: 46 };
// Before the floor changes: the map as it stands, and where each row of the lift sits.
export function liftHold(app) {
  const svg = [...app.querySelectorAll('.map-canvas .map-svg')].find((s) => s.getBoundingClientRect().width);
  if (!svg) return null;
  const host = svg.parentElement, hr = host.getBoundingClientRect(), r = svg.getBoundingClientRect(), k = hr.width / (host.offsetWidth || hr.width) || 1;
  const clone = svg.cloneNode(true);
  clone.removeAttribute('id'); clone.setAttribute('aria-hidden', 'true'); clone.classList.add('wfx-held');
  Object.assign(clone.style, { left: `${(r.left - hr.left) / k}px`, top: `${(r.top - hr.top) / k}px`, width: `${r.width / k}px`, height: `${r.height / k}px` });
  return { clone };
}
// A server's depth (depths.mjs): the rooms map as it stands before the step through a way down or up, and after the
// new depth is drawn, the ride without its shaft: the old map leaves the way you go, the new comes in from the other side.
export function depthHold(app) {
  const svg = [...app.querySelectorAll('.fp-svg')].find((s) => s.getBoundingClientRect().width);
  if (!svg) return null;
  const host = svg.parentElement, hr = host.getBoundingClientRect(), r = svg.getBoundingClientRect(), k = hr.width / (host.offsetWidth || hr.width) || 1;
  const clone = svg.cloneNode(true);
  clone.removeAttribute('id'); clone.setAttribute('aria-hidden', 'true'); clone.classList.add('wfx-held');
  Object.assign(clone.style, { position: 'absolute', pointerEvents: 'none', left: `${(r.left - hr.left) / k}px`, top: `${(r.top - hr.top) / k}px`, width: `${r.width / k}px`, height: `${r.height / k}px` });
  return { clone };
}
export function playDepth(app, held, down) {
  const svg = [...app.querySelectorAll('.fp-svg')].find((s) => s.getBoundingClientRect().width), dy = down ? 1 : -1, T = LIFT;
  const end = run(T.inDelay + T.inFor + 40);
  if (held && svg) {
    svg.parentElement.append(keep(held.clone));
    play(held.clone, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-T.outDy * dy}px)`, opacity: 0 }], 0, T.out, 'cubic-bezier(.5,0,.8,.4)', 'forwards');
  }
  if (svg) play(svg, [{ transform: `translateY(${T.inDy * dy}px)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], T.inDelay, T.inFor, 'cubic-bezier(.3,.7,.3,1)', 'backwards');
  return end;
}
// After the new floor is drawn. phone: no car.
export function playLift(app, held, from, to, { phone = false } = {}) {
  const n = Math.abs(to - from), dy = to > from ? 1 : -1, ride = rideMs(n), T = LIFT;
  const svg = [...app.querySelectorAll('.map-canvas .map-svg')].find((s) => s.getBoundingClientRect().width);
  const lift = app.querySelector('.map-canvas .floor-lift');
  const rows = lift ? [...lift.querySelectorAll('.fl-btn')] : [];
  const fromRow = rows[from - 1], toRow = rows[to - 1];
  const end = run(Math.max(T.inDelay + T.inFor, phone ? 0 : ride) + 40, () => lift?.classList.remove('riding'));
  if (held && svg) {
    svg.parentElement.append(keep(held.clone));
    play(held.clone, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${-T.outDy * dy}px)`, opacity: 0 }], 0, T.out, 'cubic-bezier(.5,0,.8,.4)', 'forwards');
  }
  if (svg) play(svg, [{ transform: `translateY(${T.inDy * dy}px)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], T.inDelay, T.inFor, 'cubic-bezier(.3,.7,.3,1)', 'backwards');
  if (!phone && lift && fromRow && toRow) {
    const car = keep(document.createElement('div'));
    car.className = 'fl-car'; car.setAttribute('aria-hidden', 'true');
    car.style.height = `${toRow.offsetHeight}px`;
    lift.append(car); lift.classList.add('riding');
    const a = play(car, [{ transform: `translateY(${fromRow.offsetTop}px)` }, { transform: `translateY(${toRow.offsetTop}px)` }], 0, ride, 'cubic-bezier(.45,0,.25,1)', 'forwards');
    a?.finished.then(() => lift.classList.remove('riding'), () => {});
  }
  return end;
}
