// Broadcasts: a faction's line on the Log and #net, once each, on a beat of the story (docs/story-script.md, the demo's
// broadcasts). LANTERN reads three out over the Carrier chain's waits on floor 2 (lore.md 8.4, Pager); GLASSJAW
// withdraws its lot when CENTRIFUGE falls. Never mid-fight. s.broadcasts = { [id]: true } once said.
import { emit, hackerLevel } from './combat.mjs';
import { isOpen } from './progression.mjs';
import { shownCount } from './table.mjs';

const DIGIT = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const digits = (n) => String(n).split('').map((d) => DIGIT[+d]).join('. ');
const carrier = (s, step) => { const A = s.arcs?.[2]; return !!A && !A.done && (A.step || 0) >= step; }; // floor 2's chain, this many steps on

// [id, faction, who, when, line]
export const BROADCASTS = [
  ['lantern-harrow', 'lantern', 'ops@lantern', (s) => hackerLevel(s) >= 9 && carrier(s, 1),
    () => 'Four. Nine. Nine. Harrow Street Credit Union, account two. Two. Six. Still owed. Four. Nine. Nine.'],
  ['lantern-marr', 'lantern', 'ops@lantern', (s) => hackerLevel(s) >= 11 && carrier(s, 2),
    () => 'Four. Nine. Nine. Brandt and Vey, an account ending in Marr. Still owed. Four. Nine. Nine.'],
  ['lantern-count', 'lantern', 'ops@lantern', (s) => hackerLevel(s) >= 13 && carrier(s, 3) && isOpen(s, 'table'),
    (s) => `Four. Nine. Nine. The count tonight: ${digits(shownCount(s))}. Four. Nine. Nine.`],
  ['glassjaw-centrifuge', 'glassjaw', '—@glassjaw', (s) => (s.dex?.won?.centrifuge || 0) > 0,
    () => 'Lot withdrawn: CENTRIFUGE. The bids are refunded. What it heard is still for sale.'],
];

// invasion.mjs tickNetwork, on logged-on time: the first one due, one a tick.
export function tickBroadcasts(s) {
  if (s.encounter || !s.tutorialCompleted) return null;
  const said = (s.broadcasts ||= {});
  const b = BROADCASTS.find(([id, , , when]) => !said[id] && when(s));
  if (!b) return null;
  const [id, faction, who, , line] = b;
  said[id] = true;
  return emit(s, 'broadcast', line(s), { faction, from: who, broadcast: id });
}
