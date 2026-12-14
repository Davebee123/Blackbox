// Unstick (the stuck command, Settings → Unstick): save, clear the stuck states we know, reload onto the map. The reload
// clears everything on the page; unstick clears what a save carries. Never a fight, a pack or a reward undone.
// The page keeps what it fixed across the reload (STUCK_KEY), for one Log line after it (stuckLine).
export const STUCK_KEY = 'blackbox-stuck';
export function unstick(s) {
  const fixed = [];
  // A network server in the rooms playtest's slot (events.mjs withRooms, fixed December 2026): the run's own rooms take over.
  if (s.roomsPlay?.world) { delete s.roomsPlay; fixed.push('a server stuck as the playtest'); }
  // A room's screen (a virus at the door, a rival) left up after you went home.
  const R = s.rooms;
  if (R && !R.at && R.screen) { R.screen = null; fixed.push('a room screen left open at home'); }
  return fixed;
}
export const stuckLine = (fixed) => (fixed.length ? `Unstuck: cleared ${fixed.join(' and ')}.` : 'Unstuck: nothing stuck in your save. The page reloaded.');
