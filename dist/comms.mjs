// Comms: the pager's memory. World events (mail, the board, contracts, money, the network) become
// short pager entries, kept on the save so what happened while you were away is still there.
// Pure: events in, entries out. Which entries are pages and what a tap does is pager.mjs; the pager
// itself (the tray on the top bar and Comms) is pager-view.mjs and app.js.

// The pager keeps what still matters. News (money, harvests, flags) times out on its own; things
// to act on (an offer, a ready contract, a swarm) stay while they're true and go when they aren't.
export const COMMS = {
  keep: 20,
  doneMs: 2 * 60000, // a handled entry lingers this long, greyed out
  newsMs: 10 * 60000, // news goes this long after it came in, read or not
  actMs: 60 * 60000, // nothing waits longer than this
};
const NEWS = new Set(['paid', 'standing', 'store', 'net']);

// event type → { kind, label, from, beep }. beep: whether the pager beeps (quiet ones only light up).
const MAP = {
  mail: (e) => ({ kind: 'mail', label: 'Mail', from: e.from || 'Mail', text: e.subject || e.message.replace(/^New mail from [^:]+: /, ''), go: e.letter ? `mail:l${e.letter}` : 'mail', beep: true }),
  board: (e) => ({ ref: e.offer, kind: 'offer', label: 'Offer', from: 'Halcyon board', text: e.message.replace(/^New offers? on the board: /, ''), go: e.offer ? `mail:j${e.offer}` : 'mail', beep: true }),
  'contract-ready': (e) => ({ ref: e.contract, kind: 'ready', label: 'Ready', from: 'Contract', text: e.message.replace(/^Contract ready: /, ''), go: e.contract ? `mail:j${e.contract}` : 'mail', beep: true }),
  'contract-done': (e) => ({ kind: 'paid', label: 'Paid', from: 'Halcyon Mutual', text: e.message.replace(/^DELIVERED: /, ''), go: 'mail', beep: false }),
  retainer: (e) => ({ kind: 'paid', label: 'Retainer', from: 'Halcyon Mutual', text: e.message.replace(/^Halcyon retainer: /, ''), go: 'mail', beep: true }),
  back: (e) => ({ kind: e.credits ? 'paid' : 'net', label: 'Back', from: 'HOME', text: e.message.replace(/^Back after [^:]+: /, ''), go: null, beep: false }), // back from away: Rested waiting (news, never paid), the retainer's pay (invasion.mjs rest)
  'standing-up': (e) => ({ kind: 'standing', label: 'Standing', from: 'Halcyon Mutual', text: e.message, go: 'mail', beep: false }),
  'standing-down': (e) => ({ kind: 'standing', label: 'Standing', from: 'Halcyon Mutual', text: e.message, go: 'mail', beep: true }),
  store: () => ({ kind: 'store', label: 'Store', from: 'Agency stock', text: 'New stock at the Halcyon store.', go: 'store', beep: false }),
  flagged: (e) => ({ kind: 'net', label: 'Flagged', from: 'Relay', text: e.message.replace(/^Relay on /, ''), go: e.hidden ? `map:${e.hidden}` : 'map', beep: true }),
  relay: (e) => ({ kind: 'net', label: 'Relay', from: 'Relay', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: false }),
  located: (e) => ({ kind: 'net', label: 'Located', from: 'Trace', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: true }),
  takeover: (e) => ({ kind: 'net', label: 'Taken', from: 'Network', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: false }),
  // A weak invasion the wall will stop: a quiet line, no beep. Only what gets past the wall asks for you.
  invader: (e) => ({ kind: 'net', label: 'Invasion', from: 'HOME', text: e.message, go: 'map:invader', beep: !e.quiet, inv: e.invader }),
  'invasion-cleared': (e) => ({ kind: 'net', label: e.lost ? 'Gone' : 'Stopped', from: 'HOME', text: e.message, go: null, beep: false }),
  sabotage: (e) => ({ kind: 'alert', label: 'Sabotage', from: 'HOME', text: e.message, go: 'jack', beep: true, alert: true }),
  theft: (e) => ({ kind: 'net', label: 'Theft', from: 'Outpost', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: true }),
  'outpost-siege': (e) => ({ kind: 'alert', label: 'Invasion', from: 'Outpost', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: true, alert: true }),
  'outpost-fell': (e) => ({ kind: 'alert', label: 'Lockdown', from: 'Outpost', text: e.message.replace(/^LOCKDOWN: /, ''), go: e.location ? `map:${e.location}` : 'map', beep: true }),
  'outpost-held': (e) => ({ kind: 'net', label: 'Held', from: 'Outpost', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: false }),
  'transfer-in': (e) => ({ kind: 'paid', label: 'Transfer', from: 'Market', text: e.message, go: e.faction ? `hub:${e.faction}` : 'map', beep: false }),
  supply: (e) => ({ kind: 'paid', label: 'Order', from: 'Market', text: e.message, go: e.faction ? `hub:${e.faction}` : 'map', beep: false }),
  // A quest site (sites.mjs): mounted (a beep), settled, landed; gone quietly.
  site: (e) => ({ kind: 'net', label: e.phase === 'won' ? (e.kind === 'rack' ? 'Cage' : e.kind === 'runner' ? e.stamp || 'Settled' : 'Settled') : e.phase === 'landed' ? 'Landed' : e.phase === 'closed' ? 'Closed' : e.phase === 'gone' ? 'Gone' : e.kind === 'rack' ? 'Rack' : e.kind === 'runner' ? 'Trade' : 'Rig', from: 'Network', text: e.message, go: e.location && e.phase === 'up' ? `map:${e.location}` : 'map', beep: e.phase === 'up' }),
  'site-gone': (e) => ({ kind: 'net', label: 'Gone', from: 'Network', text: e.message, go: null, beep: false }),
  // A market card (ticker.mjs): its owner's line, quiet, gone when the card is. pings.mjs puts the owner in front.
  ticker: (e) => ({ tk: e.tk, kind: 'net', label: e.name, from: e.owner, text: e.line, go: e.hub ? `hub:${e.hub}:market` : null, beep: false }),
  fleet: (e) => ({ kind: 'alert', label: 'Swarm', from: 'Network', text: e.message.replace(/^SWARM: /, ''), go: 'map:fleet', beep: true, alert: true }),
  'fleet-siege': (e) => ({ kind: 'alert', label: 'Swarm', from: 'Outpost', text: e.message, go: 'map:fleet', beep: true, alert: true }),
  'fleet-broken': (e) => ({ kind: 'net', label: 'Broken', from: 'Swarm', text: e.message.replace(/^SWARM BROKEN\. /, ''), go: e.location ? `map:${e.location}` : 'map', beep: false }),
  infest: (e) => ({ kind: 'net', label: 'Infested', from: 'Outpost', text: e.message.replace(/^INFESTED: /, ''), go: e.location ? `map:${e.location}` : 'map', beep: true }),
  harvest: (e) => ({ kind: 'paid', label: 'Harvest', from: 'Outpost', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: false }),
  // A faction's broadcast (broadcasts.mjs): a quiet line from its voice.
  broadcast: (e) => ({ kind: 'net', label: e.faction === 'lantern' ? 'Broadcast' : 'Notice', from: e.faction === 'lantern' ? 'LANTERN' : 'GLASSJAW', text: e.message, go: null, beep: false }),
  'table-cancel': (e) => ({ kind: 'net', label: 'Cancel', from: 'LANTERN', text: e.message, go: 'map', beep: false }),
  'hot-strain': (e) => ({ kind: 'net', label: 'Hot', from: 'Network', text: e.message, go: 'map', beep: true }),
  // Threads (threads.mjs): found, each step on, a temporary server raised, the end. A step's line replaces the last.
  'thread-start': (e) => ({ kind: 'thread', label: 'Thread', from: 'Thread', text: e.message.replace(/^THREAD: /, ''), go: e.thread ? `mail:${e.thread}` : 'mail', beep: true }),
  thread: (e) => ({ ref: e.thread, kind: 'thread', label: 'Thread', from: 'Thread', text: e.message, go: e.thread ? `mail:${e.thread}` : 'mail', beep: false }),
  'thread-temp': (e) => ({ kind: 'thread', label: 'Appears', from: 'Network', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: true }),
  'thread-done': (e) => ({ ref: e.thread, kind: 'thread', label: 'Done', from: 'Thread', text: e.message.replace(/^THREAD DONE: /, ''), go: e.thread ? `mail:${e.thread}` : 'mail', beep: true }),
  breadcrumb: (e) => ({ kind: 'mail', label: 'wick', from: 'wick', text: e.message.replace(/^wick: /, ''), go: e.location ? `map:${e.location}` : 'map', beep: true }),
  // A follow-up (events.mjs chains) carries its cause as chain: the line's link mark, its sentence on hover.
  'world-event': (e) => ({ event: e.event, card: e.card, ...(e.chain ? { chain: e.chain } : {}), kind: 'net', label: { courier: 'Courier', bounty: 'Bounty', choir: 'Boss', outbreak: 'Outbreak', leak: 'Leak', feud: 'Feud', hunt: 'Hunt', shock: 'Market', spotter: 'Spotter', counter: 'Raid', returning: 'Bounty', lantern: 'LANTERN', zero: 'Source' }[e.card] || 'Event', from: e.from || (e.card === 'courier' ? 'LANTERN' : e.card === 'bounty' ? 'Halcyon' : e.card === 'choir' ? 'Hollow Choir' : 'Network'), text: e.message, go: e.location ? `map:${e.location}` : e.hub ? `map:hub-${e.hub}` : e.card === 'spotter' || e.card === 'counter' ? 'map:server' : e.card === 'outbreak' ? null : 'map', beep: true }),
  // A hunt's quarry moved (events.mjs): its pager line follows it (the event's line is replaced, not added to).
  'world-event-hop': (e) => ({ event: e.event, card: 'hunt', kind: 'net', label: 'Hunt', from: e.from || 'Network', text: e.message, go: e.location ? `map:${e.location}` : 'map', beep: false }),
  // A blip (events.mjs): a quiet news line, no beep, gone when the blip is (live).
  blip: (e) => ({ blip: e.blip, bk: e.kind, kind: 'net', label: { cache: 'Cache', flicker: 'Price', rumour: 'Rumour', sighting: 'Sighting' }[e.kind] || 'Blip', from: 'Network', text: e.message, go: e.location ? `map:${e.location}` : e.hub ? `hub:${e.hub}:market` : 'map', beep: false }),
  'consortium-invite': (e) => ({ kind: 'net', label: 'Invite', from: 'Consortium', text: e.message.replace(/ consortium accept, or consortium decline\.$/, ''), go: 'people:consortium', beep: true }),
  'consortium-merged': (e) => ({ kind: 'net', label: 'Merged', from: 'Consortium', text: e.message.replace(/ See the Map\.$/, ''), go: 'map:consortium', beep: false }),
  'consortium-tier': (e) => ({ kind: 'net', label: 'Consortium', from: 'Consortium', text: e.message, go: 'map:consortium', beep: true }),
  'consortium-lockdown': (e) => ({ kind: 'alert', label: 'Lockdown', from: 'Consortium', text: e.message.replace(/^LOCKDOWN: /, ''), go: e.location ? `map:${e.location}` : 'map:consortium', beep: true }),
  'consortium-raid': (e) => ({ kind: 'alert', label: 'Invasion', from: 'Consortium', text: e.message, go: 'people:consortium', beep: true }),
  'consortium-roam': (e) => ({ kind: 'alert', label: 'Invasion', from: 'Consortium', text: e.message, go: 'map:roamer', beep: true }),
  'consortium-crash': (e) => ({ kind: 'alert', label: 'Crash', from: 'Consortium', text: e.message, go: e.location ? `map:${e.location}` : 'map:consortium', beep: true }),
  'consortium-siege': (e) => ({ kind: 'alert', label: 'Invasion', from: 'Consortium', text: e.message, go: e.location ? `map:${e.location}` : 'map:consortium', beep: true }),
  // A title earned (profile.mjs): a quiet line, no beep. It opens your card on its titles.
  title: (e) => ({ kind: 'standing', label: 'Title', from: 'Profile', text: e.message.replace(/^New titles?: /, ''), go: 'profile', beep: false }),
  // An achievement earned (achievements.mjs): a quiet line, no beep, like a title. It opens the achievement.
  achievement: (e) => ({ kind: 'standing', label: 'Achievement', from: 'Profile', text: e.message.replace(/^Achievements?: /, ''), go: e.achievements?.length ? `achieve:${e.achievements[0]}` : 'achieve', beep: false, gets: e.gets || null }), // gets: what it brought, chips on its line (pings.mjs)
  // A floor of your house opened (house.mjs): a quiet line, like an achievement. It opens the house.
  house: (e) => ({ kind: 'standing', label: 'House', from: 'Rig', text: e.message.replace(/^House: /, ''), go: 'house', beep: false }),
  // The collection log's first time for a slot (collection.mjs, combat.mjs): a quiet line. It opens the log on its entry.
  collected: (e) => ({ kind: 'standing', label: 'Collection', from: 'Codex', text: e.message.replace(/^Collection: /, ''), go: e.go || 'log', beep: false }),
  logged: (e) => ({ kind: 'standing', label: 'Collection', from: 'Codex', text: e.message.replace(/^Collection: /, ''), go: e.go || 'log', beep: false }),
  'wall-breach': (e) => ({ kind: 'alert', label: 'Invasion', from: 'HOME', text: e.message, go: 'jack', beep: true, alert: true }),
};

export const commsOf = (s) => (s.comms ||= []);
export const unseen = (s) => commsOf(s).filter((c) => !c.seen).length;
export const unseenAlert = (s) => commsOf(s).some((c) => !c.seen && c.kind === 'alert');

// Log what's pager-worthy from a batch of events. Returns the new entries (newest last).
export function logComms(s, events, now = Date.now()) {
  const list = commsOf(s);
  const added = [];
  for (const e of events) {
    const f = MAP[e.type];
    if (!f) continue;
    const c = { id: (s.commsSeq = (s.commsSeq || 0) + 1), t: now, seen: false, ...f(e) };
    // The same news again (a restock, the next harvest, another swarm alert) replaces the old line.
    const twin = list.findIndex((x) => ((x.label === c.label && x.from === c.from && x.go === c.go) || (c.event != null && x.event === c.event)) && (x.kind !== 'offer' && x.kind !== 'ready'));
    if (twin >= 0) list.splice(twin, 1);
    list.unshift(c);
    added.push(c);
  }
  if (list.length > COMMS.keep) list.length = COMMS.keep;
  return added;
}
export function seeAll(s, now = Date.now()) { for (const c of commsOf(s)) { c.seen = true; if (!c.go && !c.done) c.done = now; } } // nothing to do about it: seen is handled
// Handled (you opened what it pointed at, or ticked it off): greyed out, and gone after COMMS.doneMs.
export function markDone(s, id, now = Date.now()) { const c = commsOf(s).find((x) => x.id === id); if (c && !c.done) { c.done = now; c.seen = true; } }
// Still true? An offer still on the board, a contract still waiting, a swarm or invasion still on.
export function live(s, c) {
  if (c.kind === 'offer') return c.ref == null || (s.mail?.offers || []).some((o) => o.id === c.ref);
  if (c.kind === 'ready') return c.ref == null || (s.mail?.jobs || []).some((j) => j.id === c.ref && !j.done);
  if (c.kind === 'alert') {
    if (c.go === 'jack') return !!s.invasion;
    if (c.go === 'map:fleet' || c.from === 'Hub' || c.from === 'Outpost') return false; // swarms and held hubs are gone
  }
  if (c.event) return (s.events || []).some((x) => x.id === c.event);
  if (c.blip) return (s.director?.blips || []).some((x) => x.id === c.blip);
  if (c.tk != null) return (s.ticker?.live || []).some((x) => x.id === c.tk);
  return true;
}
export function pruneComms(s, now = Date.now()) {
  const list = commsOf(s), keep = list.filter((c) => (!c.done || now - c.done < COMMS.doneMs) && live(s, c) && now - c.t < (NEWS.has(c.kind) && !c.event ? COMMS.newsMs : COMMS.actMs));
  if (keep.length !== list.length) { s.comms = keep; return true; }
  return false;
}
// Clear one: that entry goes, now.
export function clearOne(s, id) { s.comms = commsOf(s).filter((c) => c.id !== id); }
// Clear: everything you've seen goes; what you haven't looked at yet stays.
export function clearComms(s) { s.comms = commsOf(s).filter((c) => !c.seen); }
