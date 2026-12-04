// UI scale (System → Settings, `ui scale <auto|percent>`): the whole screen inside the monitor drawn larger or smaller.
// app.js sets --ui on the page (style.css zooms .app by it and divides the screen's height by it, so the screen still
// fits the monitor).
//
// The layout's breakpoints read the window's width, not the zoomed screen's. Up to maxScale the screen stays as wide as
// the widest layout it was drawn for (MIN_WIDTH); past it, up to 160%, the screen takes a narrower layout to grow, as
// it would in a smaller window (the header runs to two rows). Auto picks the scale that makes the screen as wide as
// the layout's home width (HOME_WIDTH), never past maxScale and never under 100%.

export const STEPS = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.6];
export const MIN_WIDTH = 1700; // the widest breakpoint inside the screen (style.css max-width: 1700px)
export const HOME_WIDTH = 1800; // the screen's max-width (style.css .app)
// The room the screen has now, in px (app.js keeps it up to date; the settings page reads it for its label).
export const ROOM = { avail: HOME_WIDTH };

const round = (z) => Math.round(z * 100) / 100;
// The most it can scale with `avail` px of screen: never under 1, so a small window can always shrink but never grow.
export const maxScale = (avail) => Math.max(1, Math.floor((avail / MIN_WIDTH) * 100) / 100); // rounded down, so it never overshoots
// The scale in force: the setting ('auto', or a fraction like 1.25), held within 0.8 and 1.6; auto within the room.
export function scaleFor(setting, avail) {
  if (setting === 'auto') return round(Math.min(maxScale(avail), Math.max(1, avail / HOME_WIDTH)));
  const z = Number(setting);
  return round(Math.min(STEPS.at(-1), Math.max(STEPS[0], Number.isFinite(z) && z > 0 ? z : 1)));
}
// A command's argument: auto, or a percent (80 to 160) or a fraction. null when it isn't one.
export function parseScale(arg) {
  const a = String(arg || '').trim().toLowerCase().replace(/%$/, '');
  if (a === 'auto') return 'auto';
  const n = Number(a);
  if (!Number.isFinite(n) || n <= 0) return null;
  const z = n > 5 ? n / 100 : n;
  return z >= STEPS[0] && z <= STEPS.at(-1) ? round(z) : null;
}
// The label: "UI scale: Auto (132%)" or "UI scale: 125%".
export function scaleLabel(setting, avail) {
  const z = scaleFor(setting ?? 1, avail), pct = `${Math.round(z * 100)}%`;
  return (setting ?? 1) === 'auto' ? `UI scale: Auto (${pct})` : `UI scale: ${pct}`;
}
// The next setting the command with no argument gives: Auto, then each step, then back to Auto.
export function nextScale(setting) {
  if ((setting ?? 1) === 'auto') return STEPS[0];
  const i = STEPS.findIndex((z) => z > Number(setting ?? 1) + 1e-9);
  return i < 0 ? 'auto' : STEPS[i];
}
