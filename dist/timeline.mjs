// The play timeline in the Feedback report (docs/demo-plan.md, motivation 1): when, in logged-on play (s.pace.ms), each
// level, boss's first kill, floor, floor job step and the end card came, every disconnect, and the last thing done.
// Recorded as play happens (combat.mjs emit, arcs.mjs arcDelivered, app.js demoFinish); nothing leaves the machine
// until the tester downloads the report. A leaf module: combat.mjs imports it.
//
// s.timeline = { level: { 2: ms }, boss: { id: ms }, floor: { 2: ms }, step: { '1.0': ms }, end: ms,
//   down: [{ p, at, where, by }], last: { p, at, type, what } }.
const playMs = (s) => Math.round(s.pace?.ms || 0);
export const timelineOf = (s) => (s.timeline ||= { level: {}, boss: {}, floor: {}, step: {} });
const DOWN_KEEP = 50;

// A first: a kind's key stamped with the play time it first came, never moved after.
export function markOnce(s, kind, key) {
  const T = timelineOf(s), m = kind === 'end' ? T : (T[kind] ||= {}), k = kind === 'end' ? 'end' : String(key);
  if (m[k] == null) m[k] = playMs(s);
  return m[k];
}

// What a logged event means here (combat.mjs emit). Warnings and the fight's own lines don't count as a thing done.
const QUIET = new Set(['warning', 'info', 'damage', 'tick', 'tell', 'hint']);
export function markEvent(s, ev) {
  const t = ev.type;
  if (t === 'level-up' && !ev.preview) markOnce(s, 'level', ev.level);
  else if (t === 'floor') markOnce(s, 'floor', ev.floor);
  else if (t === 'disconnected') {
    const d = (timelineOf(s).down ||= []);
    d.push({ p: playMs(s), at: Date.now(), where: ev.where || '', by: ev.by || '' });
    if (d.length > DOWN_KEEP) d.shift();
  }
  const outcome = t === 'victory' || t === 'defeat' || t === 'disconnected';
  if (QUIET.has(t) || (s.encounter?.phase === 'active' && !outcome)) return; // a fight's lines: only how it ended
  timelineOf(s).last = { p: playMs(s), at: Date.now(), type: t, what: String(ev.message || '').slice(0, 100) };
}

const min = (ms) => (ms == null ? null : Math.round(ms / 6000) / 10); // minutes, one decimal
const byKey = (m, num) => Object.entries(m || {}).map(([k, ms]) => [num ? Number(k) : k, min(ms)]).sort((a, b) => (a[1] - b[1]) || (a[0] > b[0] ? 1 : -1));
// The report's timeline, in minutes of logged-on play: { played, cls, sub, levels: [[2, 3.1]], bosses: [['pagenine',
// 71.4]], floors, steps, end, disconnects: { count, list: [{ min, where, by }] }, last: { min, ago, type, what } }.
// who: { cls, sub } (the class's and subclass's names; backup.mjs reads them).
export function timelineReport(s, who = {}, now = Date.now()) {
  const T = s.timeline || {}, down = T.down || [];
  return {
    played: min(playMs(s)), cls: who.cls || '', sub: who.sub || '',
    levels: byKey(T.level, true), bosses: byKey(T.boss), floors: byKey(T.floor, true), steps: byKey(T.step),
    end: min(T.end), endAt: s.demoDone ? new Date(s.demoDone).toISOString() : null,
    disconnects: { count: down.length, list: down.map((d) => ({ min: min(d.p), where: d.where, by: d.by })) },
    last: T.last ? { min: min(T.last.p), at: new Date(T.last.at).toISOString(), agoMin: Math.max(0, Math.round((now - T.last.at) / 60000)), type: T.last.type, what: T.last.what } : null,
  };
}
