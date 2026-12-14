// #net, the public channel: the net talking to itself, like a MUD's gossip line or WoW's General. Every line comes
// from real game state: the director's events as they're dealt, move and end (a feud's line names its real winner),
// your feats (a unique found, a title, a level), the faction contacts speaking for their side, and the runners on your
// net (runners.mjs, through presence.mjs): their loop's real turns (a job cleared, a crash, pay, a trade reached), and
// chatter that follows where they are, their class and level and what is up on the net (an item they found is a real
// one at their level). Nothing here beeps or goes to the pager.
//
// Pacing, on logged-on time (tickNetwork): a line every CHANNEL.everyMs, news at once, a reaction a few seconds
// after something happens, and nothing at all when there's nothing true to say. Its own dice (mulberry32 on
// s.channel.r, like the director's): the game's rng never moves. s.channel = { lines (the last CHANNEL.keep), next,
// seen (the last log serial read), queue (reactions waiting), feuds (the last few results), said, r, n, rq (runners'
// turns not yet told) }. Speaking on #net is how you come to know a runner (runners.mjs know).
import { hooks, UNIQUES, hackerLevel } from './combat.mjs';
import { ARCHETYPES, BOSSES, FAMILIES } from './data.mjs';
import { FACTIONS, FACTION_IDS, hubFound, hubsOf, rep, REP_TIERS } from './factions.mjs';
import { quote, WARES } from './market.mjs';
import { online } from './presence.mjs';
import { tickRunners, know, nodeName, runnerOf, stateOf } from './runners.mjs';
import { MATERIALS } from './gear.mjs';
import { handleOf, shownTitle, simTitle, voice, worldUniques, hash, titleById } from './profile.mjs';
import { pieceOf } from './faction-gear.mjs';
import { crewRun } from './ticker.mjs';
import { achById } from './achievements.mjs';

export const CHANNEL = { keep: 80, everyMs: [20000, 90000], reactMs: [3000, 12000], say: 120, liveMs: 5 * 60000, feuds: 4, turns: 8, burst: 3, afterBurstMs: [15000, 30000], talkingMs: 5 * 60000 };
const clock = () => hooks.now?.() ?? Date.now();

export function channelOf(s) {
  const c = (s.channel ||= { lines: [], next: null, queue: [], feuds: [], said: {}, n: 0 });
  c.lines ||= []; c.queue ||= []; c.feuds ||= []; c.said ||= {}; c.rq ||= [];
  if (c.seen == null) c.seen = s.serial || 0; // a first look at an older save: from now on, not its whole log
  return c;
}
export const muted = (s) => s.settings?.channel === false;
function roll(s) {
  const c = channelOf(s);
  let t = (c.r = ((c.r ?? ((s.seed || 1) ^ 0x2f6b9e31)) + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (s, xs) => xs[Math.floor(roll(s) * xs.length)];
const between = (s, [lo, hi]) => lo + Math.floor(roll(s) * (hi - lo));

// A line: { id, t, kind (wire | contact | sim | you | feat | pres), from, text, title?, faction?, items?, re?, call? }.
// re: the id of the line it answers (the drawer threads it under that line); call: a runner's ask for a class, open
// while they still fight that room (callOpen).
let trimmed = []; // what the last post pushed off the history, put back if that line is taken back (ambient)
function post(s, line) {
  const c = channelOf(s);
  const l = { id: ++c.n, t: clock(), ...line };
  c.lines.push(l);
  trimmed = c.lines.length > CHANNEL.keep ? c.lines.splice(0, c.lines.length - CHANNEL.keep) : [];
  return l;
}
const wire = (s, text, extra = {}) => post(s, { kind: 'wire', from: 'wire', text, ...extra });
// A simulated hacker's line, in their voice, with their title.
function simSay(s, h, text, extra = {}) {
  const c = channelOf(s);
  know(s, h);
  return post(s, { kind: 'sim', from: h, title: simTitle(h)?.name || null, text: voice(h, text, c.n), ...extra });
}
// A line a few seconds from now. A thread (th: a key) is told in order: its root (root: true) first, each later line
// answering it; a reply whose root never got said is dropped.
function later(s, h, text, extra = {}, after = 0) { const q = { in: after + between(s, CHANNEL.reactMs), from: h, text, ...extra }; channelOf(s).queue.push(q); return q.in; }
// A short exchange between runners: [[handle, text], ...], the first its root.
function thread(s, key, parts) { let t = 0; parts.forEach(([h, text], i) => { t = later(s, h, text, { th: key, ...(i ? {} : { root: true }) }, t); }); }

// ---------- names ----------
const placeName = (s, id) => (s.locations || []).find((l) => l.id === id)?.name || 'the net';
const short = (f) => FACTIONS[f]?.short || f;
const fam = (f) => FAMILIES[f]?.name.toLowerCase() || 'virus';
const WARE = { cipher: 'Cipher code', worm: 'Worm code', kernel: 'Kernel code', salvage: 'components' };
const clsName = (c) => ARCHETYPES[c]?.name || c;
const room = (folder) => hooks.sprawlRoomName?.(folder) || folder;
const sims = (s) => online(s);
const you = (s) => handleOf(s);
// LANTERN's way with a number: its digits, read out (412: Four. One. Two.). And the minutes a run takes, in words.
const DIGIT = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const digits = (n) => String(n || 0).split('').map((d) => DIGIT[+d]).join('. ');
const WORDS = { 17: 'seventeen', 18: 'eighteen', 19: 'nineteen', 20: 'twenty' };

// ---------- the contacts (view.mjs VOICE: who answers at each hub) ----------
// Each speaks for its side: after a feud it was in (won or lost, never at you), and now and then by your tier.
export const CONTACTS = {
  halcyon: {
    who: 'concierge@halcyon',
    won: (x) => `${x.loser} lost the ${x.loc} feud. Claims are open as usual.`, lost: (x) => `${x.loc} went to ${x.winner}. Halcyon will be back.`, thanks: (x) => `Thank you, ${x.you}.`,
    tier: [['Contractors: keep your claim numbers ready.'], ['Good to see the contractors busy.', 'Bounties pay within one business cycle.'], ['Trusted contractors get first look at the board.'], ['Preferred clients: the clearing house is at your disposal.']],
  },
  glassjaw: {
    who: '—@glassjaw',
    won: (x) => `${x.loc} is ours. ${x.loser} can file a complaint.`, lost: (x) => `${x.loc}. Noted.`, thanks: (x) => `${x.you} was useful.`,
    tier: [["Don't know you. Don't need to."], ['Quiet work pays.'], ['Partners hear about the good jobs first.'], ['Whatever happens tonight, it never happened.']],
  },
  kestrel: {
    who: 'helpdesk@kestrel',
    won: (x) => `Ticket closed: ${x.loc} stays with Kestrel. ${x.loser} has been notified.`, lost: (x) => `${x.loc} lost to ${x.winner}. Reopening next quarter.`, thanks: (x) => `Thanks to ${x.you}.`,
    tier: [['Ticket queue is long tonight.'], ['All racks green.', 'Clients: tickets are moving.'], ['Accounts: priority routing is on.'], ['Key accounts, a human is standing by. Really.']],
  },
  lantern: {
    who: 'ops@lantern',
    won: (x) => `${x.loc} is on our frequency now. ${x.loser} lost the signal.`, lost: (x) => `${x.winner} has ${x.loc}. For now.`, thanks: (x) => `${x.you}, loud and clear.`,
    tier: [['Numbers at the top of the hour. Listen first.'], ['Regulars know the dial.'], ['Confidants, the next drop is a good one.'], ["Signal's strong tonight."]],
  },
  nullchoir: {
    who: 'vesper@nullchoir',
    won: (x) => `${x.loser} lost the ${x.loc} feud.${x.again ? ' Again.' : ''}`, lost: (x) => `${x.winner} got ${x.loc}. We sing louder next time.`, thanks: (x) => `${x.you} sang with us.`,
    tier: [['Corporate smell on this channel tonight.'], ["The choir's listening."], ['Choir, keep the corporate servers honest.'], ['Cantors lead tonight.']],
  },
};
const tierOf = (s, f) => { const r = rep(s, f); let i = 0; REP_TIERS.forEach((m, k) => { if (r >= m) i = k; }); return i; };
const contact = (s, f, text) => post(s, { kind: 'contact', from: CONTACTS[f].who, faction: f, text });
const known = (s, f) => f === 'halcyon' || hubFound(s, f);

// ---------- news: what the log says happened ----------
const NEWS = {
  // A runner's corner (ticker.mjs): their line, in their voice. A hub's market card stays on the Log.
  ticker: (s, e) => (e.runner ? simSay(s, e.runner, e.line) : null),
  'world-event': (s, e) => {
    const at = placeName(s, e.location), ev = (s.events || []).find((x) => x.id === e.event);
    if (!ev && !['leak', 'choir'].includes(e.card)) return null; // over before the channel heard of it
    if (e.card === 'courier') return wire(s, ev.unique ? `Word is a courier through ${at} is carrying [${UNIQUES[ev.unique].name}].` : `A courier was seen heading for ${at}.`, ev.unique ? { items: [UNIQUES[ev.unique].name] } : {});
    if (e.card === 'bounty') reactAll(s, 0.25, () => [`${ev.name}. who's going`, `bounty on ${ev.name}`]);
    if (e.card === 'bounty') return contact(s, 'halcyon', ev.boss ? `REPO MAN is loose on ${at}. The claims department has posted a bounty.` : `Bounty posted on ${ev.name}, last seen on ${at}.`);
    if (e.card === 'choir') { reactAll(s, 0.3, () => ['the choir again', 'is that singing?']); return wire(s, `Something is singing on ${at}. The HOLLOW CHOIR.`); }
    if (e.card === 'outbreak') {
      reactAll(s, 0.35, (h) => [`${fam(ev.family)} everywhere. double code though`, `${fam(ev.family)} everywhere`]);
      const run = crewRun(ev.family); // a crew's run (ticker.mjs): the crew says it, in red
      return run ? post(s, { kind: 'crew', from: run.owner, text: run.line }) : wire(s, `A ${fam(ev.family)} outbreak is spreading. Kills drop double code.`);
    }
    if (e.card === 'leak') return wire(s, `Somebody dumped a vault key for ${at}.`);
    if (e.card === 'darknet') return wire(s, `A broker is listing [${UNIQUES[ev.unique]?.name}] on a darknet channel.`, { items: [UNIQUES[ev.unique]?.name] });
    if (e.card === 'feud') { reactAll(s, 0.3, (h, x) => [`${short(ev.sides[x.n % 2])} vs ${short(ev.sides[(x.n + 1) % 2])} over ${at}. who's pushing ${short(ev.sides[x.n % 2])}?`, `${at} feud. going ${short(ev.sides[x.n % 2])}`]); return wire(s, `${short(ev.sides[0])} and ${short(ev.sides[1])} are fighting over ${at}.`); }
    if (e.card === 'hunt') reactAll(s, 0.25, () => [`${ev.name}, level ${ev.level}. who's in`, `${ev.name} again`]);
    if (e.card === 'hunt') return ev.hunter === 'kestrel' && known(s, 'kestrel') ? contact(s, 'kestrel', `Open ticket on ${ev.name}, last seen on ${at}. It moves every five minutes.`) : wire(s, `${short(ev.hunter)} is hunting ${ev.name}. Last seen on ${at}.`);
    if (e.card === 'shock') return wire(s, ev.mult > 1 ? `${short(ev.hub)} is paying ${ev.mult} times the usual for ${WARE[ev.ware]}.` : `${WARE[ev.ware]} is going cheap at ${short(ev.hub)}.`);
    if (e.card === 'counter') return known(s, ev.foe) ? contact(s, ev.foe, `Sending ${ev.name} at ${at}. Nothing personal.`) : wire(s, `${short(ev.foe)} sent a runner at ${at}.`);
    if (e.card === 'returning') return wire(s, `${ev.name} is back on ${at}.`);
    if (e.card === 'lantern') return known(s, 'lantern') ? contact(s, 'lantern', `Our own courier is crossing ${at}. Catch it if you can.`) : wire(s, `A LANTERN courier is crossing ${at}.`);
    if (e.card === 'zero') return wire(s, `The ${fam(ev.family)} outbreak's source is on ${at}.`);
    return null; // a spotter at your wall is yours alone
  },
  'world-event-hop': (s, e) => { const ev = (s.events || []).find((x) => x.id === e.event); return ev ? wire(s, `${ev.name} hopped to ${placeName(s, e.location)}. Level ${ev.level} now.`) : null; },
  'world-event-end': (s, e) => ended(s, e, false),
  'world-event-won': (s, e) => ended(s, e, true),
  // A quest site (sites.mjs): LANTERN reads a Settlement run's count out as numbers; Kestrel's facilities desk announces a
  // rack; the faction behind it thanks you.
  site: (s, e) => {
    // A runner's trade: the runner asks, then says how it went, in their own voice.
    if (e.kind === 'runner') return e.phase === 'up' ? simSay(s, e.handle, `found it. ${e.name}, floor ${e.floor}. ${e.what}. could use a hand`) : e.phase === 'won' ? simSay(s, e.handle, `${(e.stamp || 'settled').toLowerCase()}. thanks for the hand`) : null;
    if (e.kind === 'rack') {
      if (e.phase === 'up') return known(s, 'kestrel') ? contact(s, 'kestrel', `Rack ${e.rack} is out of cold storage until the end of this cycle. Its contents are unclaimed.`) : wire(s, `Kestrel has a rack up out of cold storage.`);
      return e.phase === 'won' && known(s, 'kestrel') ? contact(s, 'kestrel', CONTACTS.kestrel.thanks({ you: you(s) })) : null;
    }
    const crew = (e.crew || '').toUpperCase(), short = e.short || 'a settlement run';
    if (e.phase === 'up') return known(s, 'lantern') ? contact(s, 'lantern', `${digits(e.trades)}. ${short[0].toUpperCase()}${short.slice(1)} settles in ${WORDS[e.mins] || `${e.mins}`} minutes. ${crew} on the line.`) : wire(s, `${crew} is locking ${short}'s settlement run.`);
    if (e.phase === 'won') return known(s, e.faction) ? contact(s, e.faction, CONTACTS[e.faction].thanks({ you: you(s) })) : null;
    if (e.phase === 'landed') return wire(s, `${short[0].toUpperCase()}${short.slice(1)} didn't settle. ${e.trades} trades went to the table.`);
    return null;
  },
  // A faction's broadcast (broadcasts.mjs): its contact says it.
  broadcast: (s, e) => (CONTACTS[e.faction] ? contact(s, e.faction, e.message) : null),
  // A room won together (crew.mjs): the runner says thanks a few seconds later.
  'rooms-good': (s, e) => { if (e.runner && e.standing != null) later(s, e.runner, [`ty ${you(s)}. owe you one`, `${you(s)} ty`, `good run ${you(s)}`]); return null; },
  collected: (s, e) => {
    const name = UNIQUES[e.unique]?.name;
    if (!name) return null;
    reactOne(s, 0.7, (h) => [`nice [${name}]`, `[${name}]! jealous`, `grats on [${name}]`][Math.floor(hash(h, 7) * 3)], { items: [name] });
    return post(s, { kind: 'feat', from: you(s), title: shownTitle(s)?.name || null, text: `found [${name}].`, items: [name] });
  },
  'level-up': (s, e) => {
    const cls = clsName(s.loadout?.archetype), L = e.level;
    if (!L) return null;
    const feat = L % 10 === 0 || L === 50;
    reactOne(s, 0.5, (h) => [`gz ${you(s)}`, `grats on ${L}`, `${cls} ${L} already? nice`][Math.floor(hash(h, 8) * 3)], feat ? {} : { re: null });
    return feat ? post(s, { kind: 'feat', from: you(s), title: shownTitle(s)?.name || null, text: `reached ${cls} ${L}.` }) : null;
  },
  title: (s, e) => {
    const t = titleById(e.titles?.at(-1));
    if (!t) return null;
    reactOne(s, 0.5, () => `${t.name}, nice`);
    return post(s, { kind: 'feat', from: you(s), title: t.name, text: `is now ${t.name}.` });
  },
  // An achievement (achievements.mjs): its name in brackets, and the title it brought. Your record on an old save says nothing.
  achievement: (s, e) => {
    const xs = (e.achievements || []).map(achById).filter(Boolean);
    if (!xs.length || e.record) return null;
    // Several at once: the one that brought a title speaks for them (its name and that title), else the last.
    const a = xs.findLast((x) => x.reward?.title) || xs.at(-1), t = titleById(a.reward?.title);
    reactOne(s, 0.5, (h) => [`gz on [${a.name}]`, `[${a.name}]! nice`, `grats ${you(s)}`][Math.floor(hash(h, 9) * 3)], { achs: [a.name] });
    return post(s, { kind: 'feat', from: you(s), title: t?.name || shownTitle(s)?.name || null, text: t ? `earned [${a.name}] and is now ${t.name}.` : `earned [${a.name}].`, achs: [a.name] });
  },
};
// A card that ended: a feud's result names its real winner (and who lost twice running), a hunt that got away, a
// bounty or courier you took.
function ended(s, e, yours) {
  const at = placeName(s, e.location);
  if (e.card === 'feud') {
    if (!e.sides) return null; // a runner beaten mid-feud: the feud goes on
    const c = channelOf(s), [w, l] = e.winner ? [e.winner, e.sides.find((x) => x !== e.winner)] : [null, null];
    const again = !!l && c.feuds.at(-1)?.loser === l;
    c.feuds.push({ sides: e.sides, winner: w, loser: l, loc: at, yours: yours ? w : null });
    if (c.feuds.length > CHANNEL.feuds) c.feuds.shift();
    if (!w) return wire(s, `The ${at} feud ended even.`);
    const x = { winner: short(w), loser: short(l), loc: at, again, you: you(s) };
    if (yours) reactOne(s, 0.4, () => [`gg on ${at}`, `gg ${you(s)}`]);
    else reactOne(s, 0.3, () => [`there goes ${at}`, `gg ${short(w)}`]);
    if (known(s, w)) return contact(s, w, CONTACTS[w].won(x) + (yours ? ' ' + CONTACTS[w].thanks(x) : ''));
    if (known(s, l)) return contact(s, l, CONTACTS[l].lost(x));
    return wire(s, `${x.winner} won the ${at} feud. ${x.loser} pulls back.`);
  }
  if (e.card === 'outbreak') return wire(s, `The ${fam(e.family)} outbreak is burning out.`);
  if (e.card === 'shock') return wire(s, `${short(e.hub)}'s price for ${WARE[e.ware]} is back to normal.`);
  if (!yours) return ['hunt', 'returning', 'bounty', 'courier', 'choir'].includes(e.card) && e.name ? wire(s, e.card === 'hunt' || e.card === 'returning' ? `${e.name} got away.` : `${e.name} moved on from ${at}.`) : null;
  if (e.card === 'bounty') return contact(s, 'halcyon', `Bounty on ${e.name} paid out to ${you(s)}.`);
  if (e.card === 'hunt' || e.card === 'returning') return known(s, 'kestrel') ? contact(s, 'kestrel', `Ticket closed. ${you(s)} collected on ${e.name}.`) : wire(s, `${you(s)} collected the bounty on ${e.name}.`);
  if (e.card === 'courier') return wire(s, `${e.name}'s dead drop changed hands.`);
  if (e.card === 'choir') return wire(s, `The HOLLOW CHOIR went quiet. ${you(s)} did that.`);
  return null;
}
// Sim hackers react a few seconds later: one of them (reactOne), or each online with a chance (reactAll, two at most).
// Both answer the line posted next (its id, c.n + 1), so the caller posts it right after.
function reactOne(s, p, text, extra = {}) { const on = sims(s); if (on.length && roll(s) < p) { const h = pick(s, on).handle; later(s, h, text(h), { re: channelOf(s).n + 1, ...extra }); } }
// A burst: up to CHANNEL.burst of them, and the next ambient line soon after (the net gets loud, then settles).
function reactAll(s, p, text) {
  const c = channelOf(s); let n = 0;
  for (const x of sims(s)) if (n < CHANNEL.burst && roll(s) < p) later(s, x.handle, text(x.handle, { n: n++ }), { re: c.n + 1 }, n * 2500);
  if (n && c.next != null) c.next = Math.min(c.next, between(s, CHANNEL.afterBurstMs));
}

// ---------- ambient: a line every so often, only what's true ----------
// What a sim hacker might say, from where they are, their class and level, and what's up on the net.
const BOSS_TALK = [['relayking', 3], ['repoman', 8], ['choir', 10], ['foreman', 7], ['heatsink', 7], ['coldwallet', 7]];
// A tip on a boss you can fight: the solo bosses' own reads (docs/solo-bosses.md), else its first phase.
const BOSS_TIPS = { relayking: 'kill the fragments before RELAY-KING broadcasts. every one makes it louder', repoman: 'every hit REPO MAN\'s armor soaks is a lien. strip it first', choir: 'the HOLLOW CHOIR sings back what you fire. break the second voice before the round' };
const phaseLine = (k) => { if (BOSS_TIPS[k]) return BOSS_TIPS[k]; const ph = BOSSES[k].phases?.[0]; if (!ph) return `${BOSSES[k].name} hits hard. bring a ${clsName('bastion')}`; const at = Math.round(ph.at * 100); return ph.do?.includes('rearm') ? `${BOSSES[k].name} re-arms at ${at}%. save something for it` : `${BOSSES[k].name} speeds up at ${at}%. don't panic`; };
const SOURCE = { sprawl: 'in SPRAWL-00', vault: 'out of a vault', guard: 'off a guard', rogue: 'on a rogue server', rare: 'off a ★ rare', thread: 'finishing a thread', puzzle: 'off a puzzle board' };
function simLine(s) {
  const on = sims(s);
  if (!on.length) return null;
  const recent = new Set(channelOf(s).lines.slice(-4).filter((l) => l.kind === 'sim').map((l) => l.from)), fresh = on.filter((y) => !recent.has(y.handle)); // someone who hasn't just spoken
  const x = pick(s, fresh.length ? fresh : on), h = x.handle, L = x.level, need = pick(s, Object.keys(ARCHETYPES).filter((c) => c !== x.cls)), opts = [];
  const live = (s.events || []).filter((ev) => ev.loc || ev.card === 'outbreak' || ev.card === 'shock');
  if (L >= 7) opts.push(() => { const l = simSay(s, h, [`anyone farming KESSLER? need a ${clsName(need)}`, `KESSLER? need ${clsName(need)}`], { lfg: need }); answer(s, l, need); return l; });
  // A stray they can't drop: a call. Half the time it's for your class, and you can answer it (callOpen).
  if (x.place.kind === 'sprawl') opts.push(() => {
    const ask = x.place.fighting && roll(s) < 0.5 && ARCHETYPES[s.loadout?.archetype] && s.loadout.archetype !== x.cls ? s.loadout.archetype : need;
    const l = simSay(s, h, x.place.fighting ? [`stray in ${room(x.place.folder)} won't drop. need a ${clsName(ask)}`, `${room(x.place.folder)} stray. ${clsName(ask)}?`] : ['SPRAWL-00 is busy tonight', 'SPRAWL-00 is packed'], x.place.fighting ? { lfg: ask, call: { h, folder: x.place.folder } } : {});
    if (x.place.fighting && ask !== s.loadout?.archetype) answer(s, l, ask);
    return l;
  });
  if (x.place.kind === 'run') opts.push(() => simSay(s, h, ['on a run, back in ten', 'on a run']));
  if (x.place.kind === 'rogue') opts.push(() => simSay(s, h, ["rogue server. signal's bad", 'rogue server. brb']));
  if (x.place.kind === 'home') opts.push(() => simSay(s, h, ['fixing my wall. back soon', 'wall stuff']));
  if (x.place.kind === 'travel') opts.push(() => simSay(s, h, [`heading for ${x.place.words}`, `on the road to ${x.place.words}`]));
  if (x.place.kind === 'server' && x.place.fighting) opts.push(() => simSay(s, h, [`on ${x.place.words}. level ${L} and it's enough`, `working ${x.place.words}`]));
  const r = runnerOf(s, h);
  if (r) opts.push(() => { const { trade } = stateOf(s, r); return simSay(s, h, [`${Math.round(trade.part * 100)}% of the way to floor ${trade.floor}. ${trade.what} is frozen there`, `still climbing to floor ${trade.floor}`]); });
  if (x.place.kind === 'consortium') opts.push(() => simSay(s, h, [`holding ${x.place.locName} for the consortium`, `on ${x.place.locName}`]));
  const pool = worldUniques(L);
  if (pool.length) opts.push(() => { const u = pick(s, pool), src = SOURCE[(u.sources || []).find((y) => SOURCE[y.kind])?.kind] || 'today'; return simSay(s, h, [`finally got [${u.name}] ${src}`, `[${u.name}] ${src}`], { items: [u.name] }); });
  const piece = FACTION_IDS.map(pieceOf).filter((u) => u && u.level <= L);
  if (piece.length && L >= 12) opts.push(() => { const u = pick(s, piece); return simSay(s, h, [`assembled [${u.name}] at last`, `[${u.name}] assembled`], { items: [u.name] }); });
  const bosses = BOSS_TALK.filter(([, at]) => L >= at);
  if (bosses.length) opts.push(() => simSay(s, h, phaseLine(pick(s, bosses)[0])));
  for (const ev of live.slice(0, 2)) {
    const at = placeName(s, ev.loc);
    if (ev.card === 'feud') opts.push(() => simSay(s, h, [`${short(ev.sides[0])} at ${Math.round((ev.bar ?? 0.5) * 100)}% on ${at}. who's in?`, `${at}: ${Math.round((ev.bar ?? 0.5) * 100)}% ${short(ev.sides[0])}`]));
    if (ev.card === 'hunt') opts.push(() => simSay(s, h, [`${ev.name} is level ${ev.level} now. still out there`, `${ev.name}, level ${ev.level}`]));
    if (ev.card === 'outbreak') opts.push(() => simSay(s, h, [`still ${fam(ev.family)} everywhere`, `${fam(ev.family)}. so much ${fam(ev.family)}`]));
    if (ev.card === 'shock') opts.push(() => simSay(s, h, ev.mult > 1 ? [`${short(ev.hub)} paying ${ev.mult}x for ${WARE[ev.ware]}. selling everything`, `selling ${WARE[ev.ware]} at ${short(ev.hub)}`] : [`${WARE[ev.ware]} going cheap at ${short(ev.hub)}. buying`, `cheap ${WARE[ev.ware]} at ${short(ev.hub)}`]));
    if (ev.card === 'courier' || ev.card === 'bounty') opts.push(() => simSay(s, h, [`anyone after ${ev.name}?`, `${ev.name}?`]));
  }
  const prev = channelOf(s).lines.at(-1);
  if (prev?.kind === 'sim' && prev.from !== h) opts.push(() => simSay(s, h, [`o/ ${prev.from}`, `o/`], { re: prev.id }));
  return pick(s, opts)();
}
// An LFG line: sometimes someone online in that class answers.
function answer(s, line, need) {
  const who = sims(s).filter((y) => y.cls === need && y.handle !== line.from);
  if (who.length && roll(s) < 0.4) { const y = pick(s, who); later(s, y.handle, [`${line.from} i can come. ${clsName(need)} ${y.level}`, `${clsName(need)} ${y.level} here`], { re: line.id }); }
}
// The wire on what's up: once every CHANNEL.liveMs a card, at most.
function liveLine(s) {
  const c = channelOf(s), t = clock();
  const ev = (s.events || []).find((e) => (t - (c.said[e.id] || 0)) >= CHANNEL.liveMs && ['feud', 'hunt', 'courier', 'bounty', 'outbreak', 'shock', 'returning'].includes(e.card));
  if (!ev) return null;
  for (const k of Object.keys(c.said)) if (!(s.events || []).some((e) => String(e.id) === k)) delete c.said[k]; // cards that are gone
  c.said[ev.id] = t;
  const at = placeName(s, ev.loc);
  if (ev.card === 'feud') { const lead = (ev.bar ?? 0.5) >= 0.5 ? 0 : 1, pct = Math.round((lead ? 1 - (ev.bar ?? 0.5) : ev.bar ?? 0.5) * 100); return wire(s, `${short(ev.sides[lead])} holds ${pct}% of ${at}.`); }
  if (ev.card === 'hunt') return wire(s, `${ev.name} is on ${at}, level ${ev.level}.${ev.next ? ` Next stop ${placeName(s, ev.next)}.` : ''}`);
  if (ev.card === 'outbreak') return wire(s, `The ${fam(ev.family)} outbreak is still spreading.`);
  if (ev.card === 'shock') return wire(s, `${short(ev.hub)} still pays ${ev.mult}× the usual for ${WARE[ev.ware]}.`);
  return wire(s, `${ev.name} is still on ${at}.`);
}
// A contact now and then: about the last feud its side was in, else a line for your tier with it.
function contactLine(s) {
  const fs = FACTION_IDS.filter((f) => known(s, f));
  if (!fs.length) return null;
  const f = pick(s, fs), C = CONTACTS[f], last = [...channelOf(s).feuds].reverse().find((x) => x.sides.includes(f) && x.winner);
  if (last && roll(s) < 0.4) return contact(s, f, last.winner === f ? `${last.loc} still holds.${last.yours === f ? ` ${C.thanks({ you: you(s) })}` : ''}` : `Still thinking about ${last.loc}.`);
  return contact(s, f, pick(s, C.tier[tierOf(s, f)]));
}
// A runner's own turn, told by them (tickChannel keeps the last few): the first one whose runner hasn't just spoken.
function turnLine(s) {
  const c = channelOf(s), recent = new Set(c.lines.slice(-3).map((l) => l.from)), on = new Set(sims(s).map((x) => x.handle));
  const i = c.rq.findIndex((q) => on.has(q.h) && !recent.has(q.h));
  if (i < 0) return null;
  const [q] = c.rq.splice(i, 1);
  return simSay(s, q.h, q.text);
}
function ambient(s) {
  if (!s.tutorialCompleted) return null;
  if (channelOf(s).rq.length && roll(s) < 0.5) { const l = turnLine(s); if (l) return l; }
  const r = roll(s), order = sims(s).length && r < 0.65 ? [simLine, liveLine, contactLine] : r < 0.8 ? [liveLine, contactLine] : [contactLine];
  const c = channelOf(s);
  for (const f of order) {
    const l = f(s);
    if (!l) continue;
    if (c.lines.slice(-13, -1).some((x) => x.text === l.text)) { c.lines.pop(); c.lines.unshift(...trimmed); continue; } // not the same line twice in a while
    return l;
  }
  return null;
}

// ---------- runners' turns (runners.mjs) ----------
// What a runner says about a turn of their loop. A crash or a trade reached is told a few seconds later, now and then;
// the rest wait in c.rq for an ambient line (turnLine). Only the last CHANNEL.turns are kept.
// Arriving, a runner says why they took the job (runners.mjs chooseJob): the market, or their nerve.
const WHY = {
  event: (j, at, code, hub) => [`${(j.ev || 'the market').toLowerCase()}. on ${at} for the ${code}`, `${code} is up at ${hub}. working ${at}`],
  shock: (j, at, code, hub) => [`${code} spiked at ${hub}. on ${at}`, `${hub} wants ${code}. working ${at}`],
  hub: (j, at, code, hub) => [`${hub} pays well for ${code}. on ${at}`, `${code} for ${hub}. working ${at}`],
  safe: (j, at) => [`on ${at}. an easy one`, `working ${at}. low and slow`],
  rich: (j, at) => [`on ${at}. it's above me and it pays`, `working ${at}. bit above my level`],
};
const TURN = {
  arrive: (s, q) => {
    const j = q.st.job, at = nodeName(s, q.st.g, q.st.target), r = runnerOf(s, q.h);
    if (j?.why && WHY[j.why] && r) return WHY[j.why](j, at, (MATERIALS[j.ware]?.short || 'code').toLowerCase(), FACTIONS[r.faction]?.short || 'my hub');
    return [`on ${at} now`, `working ${at}`];
  },
  clear: (s, q) => [`${nodeName(s, q.st.g, q.st.target)} cleared. level ${q.st.g.nodes[q.st.target]?.level}, no trouble`, `cleared ${nodeName(s, q.st.g, q.st.target)}`],
  crash: (s, q) => [`crashed out of ${nodeName(s, q.st.g, q.st.target)}. back at ${nodeName(s, q.st.g, q.st.base)} in a bit`, `pulled out of ${nodeName(s, q.st.g, q.st.target)}. need a minute`],
  paid: (s, q) => [`${nodeName(s, q.st.g, q.st.base)} paid for ${nodeName(s, q.st.g, q.prev.target)}`, 'paid. going again'],
  trade: (s, q) => [`floor ${q.prev.trade.floor} at last. ${q.prev.trade.what} came through`, `got to floor ${q.prev.trade.floor}. ${q.prev.trade.what} is paid out`],
};
function runnerTurns(s, turns) {
  if (!s.tutorialCompleted || !turns.length) return;
  const c = channelOf(s);
  for (const q of turns) {
    if (q.kind === 'trade' && s.runners?.known?.[q.h]?.settled === q.prev?.trade?.n) continue; // settled with you already (sites.mjs, a runner's trade)
    const text = TURN[q.kind](s, q), others = sims(s).filter((x) => x.handle !== q.h);
    if (q.kind === 'trade' && roll(s) < 0.8) { thread(s, `t${q.h}${c.n}`, [[q.h, text], ...others.filter(() => roll(s) < 0.4).slice(0, 2).map((x) => [x.handle, [`gz ${q.h}`, 'finally', `nice ${q.h}`][Math.floor(roll(s) * 3)]])]); continue; }
    if (q.kind === 'crash' && others.length && roll(s) < 0.5) { // someone asks; they say what it was
      const y = pick(s, others).handle, at = nodeName(s, q.st.g, q.st.target), lv = q.st.g.nodes[q.st.target]?.level;
      thread(s, `c${q.h}${c.n}`, [[q.h, text], [y, [`${q.h} what got you`, `${q.h} you ok?`, `rip ${q.h}`]], [q.h, lv ? [`${at} is level ${lv}. too much alone`, `level ${lv}. need a crew for it`] : ['fine. need a minute', 'fine']]]);
      continue;
    }
    if (q.kind === 'crash' && roll(s) < 0.2) { later(s, q.h, text); continue; }
    c.rq = c.rq.filter((x) => x.h !== q.h); // only their latest turn waits
    c.rq.push({ h: q.h, text });
  }
  if (c.rq.length > CHANNEL.turns) c.rq.splice(0, c.rq.length - CHANNEL.turns);
}

// ---------- who comes on and goes off ----------
export const comingsForTest = (s, xs) => comings(s, xs);
// A runner arriving on the net (the cast rotates, runners.mjs castOf) gets a quiet line, says hi, and someone may say it
// back; one you know greets you by name. One leaving gets a line and maybe a goodbye. c.on: who was on last tick.
function comings(s, xs) {
  const c = channelOf(s), now = xs.filter((x) => x.runner), was = c.on;
  c.on = now.map((x) => x.handle);
  if (!was || !s.tutorialCompleted) return; // the first look: everyone already here
  const came = now.filter((x) => !was.includes(x.handle)), left = was.filter((h) => !c.on.includes(h));
  for (const x of came.slice(0, 1)) {
    const p = post(s, { kind: 'pres', from: x.handle, text: `is on · ${clsName(x.cls)} ${x.level}` }), r = runnerOf(s, x.handle);
    const st = s.runners?.known?.[x.handle]?.standing || 0;
    let t = later(s, x.handle, st >= 50 ? [`o/ ${you(s)}. good to see you`, `${you(s)} o/`] : st >= 25 ? [`o/ ${you(s)}`, 'o/ all'] : ['o/', 'evening'], { re: p.id });
    for (const y of c.on.filter((h) => h !== x.handle && roll(s) < 0.25).slice(0, 2)) t = later(s, y, [`o/ ${x.handle}`, `hey ${x.handle}`], { re: p.id }, t);
    if (r) know(s, x.handle);
  }
  for (const h of left.slice(0, 1)) {
    const p = post(s, { kind: 'pres', from: h, text: 'is off' });
    const y = c.on.find(() => roll(s) < 0.3);
    if (y) later(s, y, [`later ${h}`, `o7 ${h}`], { re: p.id });
  }
}

// ---------- calls you can answer ----------
// A call is open while you fit it (your class) and its runner still fights that stray (runners.mjs sprawlSpot).
export function callOpen(s, l) {
  if (!l?.call || l.call.done || l.lfg !== s.loadout?.archetype) return false;
  const x = sims(s).find((y) => y.handle === l.call.h);
  return !!x && x.place.kind === 'sprawl' && x.place.fighting && x.place.folder === l.call.folder;
}
// channel help <handle>: you say you're coming, they tell you where. Their stray holds until you walk in.
export function answerCall(s, h) {
  const l = [...channelOf(s).lines].reverse().find((x) => x.call?.h === h && callOpen(s, x));
  if (!l) return { error: `${h} isn't asking for you right now.` };
  l.call.done = true;
  const line = post(s, { kind: 'you', from: you(s), title: shownTitle(s)?.name || null, text: `omw ${h}`, re: l.id });
  later(s, h, [`${you(s)} ty. ${room(l.call.folder)}`, `${room(l.call.folder)}, ${you(s)}. ty`], { re: l.id });
  return { line, room: room(l.call.folder) };
}
// Who has spoken lately (the drawer's head): runners and friends, not the wire or you.
export const talking = (s) => { const t = clock() - CHANNEL.talkingMs; return new Set(channelOf(s).lines.filter((l) => l.t >= t && (l.kind === 'sim')).map((l) => l.from)).size; };
// Who is about to say something (the drawer's foot): a line due in the next few seconds from someone on.
export function typing(s) {
  const on = new Set(sims(s).map((x) => x.handle)), q = channelOf(s).queue.filter((x) => x.in <= 4000 && on.has(x.from)).sort((a, b) => a.in - b.in)[0];
  return q?.from || null;
}

// Every second or so (invasion.mjs tickNetwork), on logged-on time.
export function tickChannel(s, dt) {
  const c = channelOf(s);
  runnerTurns(s, tickRunners(s, dt));
  for (const e of s.logs || []) if (e.id > c.seen && !e.who) NEWS[e.type]?.(s, e); // a crewmate's own lines aren't news
  c.seen = s.serial || 0;
  for (const q of c.queue) q.in -= dt;
  const due = c.queue.filter((q) => q.in <= 0);
  c.queue = c.queue.filter((q) => q.in > 0);
  const on = new Set(sims(s).map((x) => x.handle));
  c.th ||= {};
  for (const q of due.sort((a, b) => a.in - b.in)) {
    if (!on.has(q.from) || (q.th && !q.root && !c.th[q.th])) continue; // gone, or its thread never started
    const re = q.th && !q.root ? c.th[q.th] : q.re;
    const l = simSay(s, q.from, q.text, { ...(q.items ? { items: q.items } : {}), ...(q.achs ? { achs: q.achs } : {}), ...(re ? { re } : {}) });
    if (q.th && q.root) c.th[q.th] = l.id;
  }
  for (const k of Object.keys(c.th)) if (!c.queue.some((q) => q.th === k)) delete c.th[k]; // a thread told out
  comings(s, sims(s));
  if (c.next == null) c.next = between(s, CHANNEL.everyMs);
  c.next -= dt;
  if (c.next > 0) return;
  c.next = between(s, CHANNEL.everyMs);
  ambient(s);
}

// ---------- talking to the net: what a runner understands (TALK) ----------
// Each topic: a pattern, who may answer (the runner you named, else someone online it suits), the chance they do, and
// the answer, from real state (their room, a hub's price, a unique's source). The first topic that matches and has an
// answer is the one answered; nothing matched, a question gets a shrug now and then.
let uni = null; const UNI = () => (uni ||= Object.values(UNIQUES).filter((u) => u.name.length >= 5).sort((a, b) => b.name.length - a.name.length)); // the longest name first, built once
const WARE_WORD = [['cipher', 'cipher'], ['worm', 'worm'], ['kernel', 'kernel'], ['exploit', 'exploit'], ['component', 'salvage'], ['salvage', 'salvage']];
const CLASS_WORD = (t) => Object.keys(ARCHETYPES).find((c) => t.includes(ARCHETYPES[c].name.toLowerCase()));
const free = (x) => (x.place.kind === 'sprawl' && !x.place.fighting) || x.place.kind === 'hub' || (x.place.kind === 'server' && x.place.stage === 'hub');
// Where someone is, as they'd say it.
function whereSaid(s, x) {
  const p = x.place;
  if (p.kind === 'sprawl') return p.fighting ? `${room(p.folder)} on SPRAWL-00. stray won't drop` : `${room(p.folder)} on SPRAWL-00`;
  if (p.kind === 'travel') return `heading for ${p.words}`;
  if (p.kind === 'hub') return `at ${p.words}, floor ${p.floor}`;
  if (p.kind === 'server') return p.fighting ? `working ${p.words}` : `on ${p.words}`;
  if (p.kind === 'consortium') return `on ${p.locName}`;
  if (p.kind === 'crew') return `right here with you ${you(s)}`;
  return { run: 'on a run', rogue: 'on a rogue server', home: 'home, fixing my wall' }[p.kind] || 'around';
}
export const TALK = [
  { id: 'rude', re: /\b(noobs?|n00bs?|idiots?|stfu|trash|losers?|morons?|scrubs?|shut up|clowns?)\b/, p: 0.7, say: (s) => ['ok', 'rude', `${you(s)} is having a night`, '...', 'cool'] },
  { id: 'boss', p: 0.8, test: (s, t) => BOSS_TALK.find(([k]) => t.includes(BOSSES[k].name.toLowerCase().replace(/^the /, '').split(' ')[0].replace(/-.*/, ''))), // THE FOREMAN by foreman
    who: (s, on, m) => on.filter((x) => x.level >= m[1]), say: (s, x, m) => phaseLine(m[0]) },
  { id: 'item', p: 0.75, test: (s, t) => UNI().find((u) => t.includes(u.name.toLowerCase())), who: (s, on, u) => on.filter((x) => x.level >= u.level),
    say: (s, x, u) => { const src = (u.sources || []).find((y) => SOURCE[y.kind]); return src ? `[${u.name}] drops ${SOURCE[src.kind]}${src.floor ? ` on floor ${src.floor}` : ''}. level ${u.level}` : `[${u.name}]? never seen one drop`; },
    extra: (u) => ({ items: [u.name] }) },
  { id: 'price', p: 0.8, test: (s, t) => /\b(price|prices|sell|selling|sells|buy|buying|worth|pays?|cheap)\b/.test(t) && WARE_WORD.find(([k]) => t.includes(k)),
    say: (s, x, [, w], t) => {
      const hubs = hubsOf(s).map((h) => h.faction);
      if (!hubs.length) return 'find a hub first';
      const buying = /\b(buy|buying|cheap)\b/.test(t) && !WARES[w].sellOnly, q = hubs.map((f) => [f, quote(s, f, w)]);
      const [f, best] = q.sort((a, b) => (buying ? a[1].buy - b[1].buy : b[1].sell - a[1].sell))[0], ware = (MATERIALS[w]?.short || WARES[w].name).toLowerCase();
      return buying ? [`cheapest ${ware} is at ${short(f)}, ${best.buy} a unit`, `${short(f)}. ${best.buy} for ${ware}`] : [`${short(f)} pays best for ${ware}, ${best.sell} a unit`, `${ware} sells at ${short(f)}. ${best.sell}`];
    } },
  { id: 'lfg', re: /\b(lfg|lfm|need (a |an )?(help|hand|healer|tank|breaker|bastion|infiltrator|operator)|help me|anyone free|who'?s free|group up)\b/, p: 0.7,
    who: (s, on, m, t) => { const c = CLASS_WORD(t), fit = c ? on.filter((x) => x.cls === c) : on; return fit.filter(free).length ? fit.filter(free) : fit; },
    say: (s, x) => (free(x) ? [`free. ${whereSaid(s, x)}. ${clsName(x.cls)} ${x.level}`, `${clsName(x.cls)} ${x.level}, free. ${whereSaid(s, x)}`] : [`busy. ${whereSaid(s, x)}`, `can't, ${whereSaid(s, x)}`]) },
  { id: 'where', re: /\b(where|wya|wru|whereabouts)\b/, p: 0.75, say: (s, x) => whereSaid(s, x) },
  { id: 'level', re: /\b(lvl|level|what class|which class)\b/, p: 0.7, say: (s, x) => [`${clsName(x.cls)} ${x.level}`, `${x.level}. ${clsName(x.cls)}`] },
  { id: 'goal', re: /\b(what are you after|what you after|what'?s your goal|your trade|why are you)\b/, p: 0.75, who: (s, on) => on.filter((x) => runnerOf(s, x.handle)),
    say: (s, x) => { const { trade } = stateOf(s, runnerOf(s, x.handle)); return [`${trade.what}. frozen on floor ${trade.floor}. ${Math.round(trade.part * 100)}% of the way`, `floor ${trade.floor}. ${trade.what} is stuck there`]; } },
  { id: 'news', re: /\b(what'?s (up|good|going on|happening)|any news|news\?|anything (good|happening|going on))\b/, p: 0.7,
    say: (s) => {
      const ev = (s.events || []).find((e) => ['feud', 'hunt', 'courier', 'bounty', 'outbreak', 'shock'].includes(e.card));
      if (!ev) return ['quiet tonight', 'nothing much'];
      const at = placeName(s, ev.loc);
      if (ev.card === 'feud') return `${short(ev.sides[0])} and ${short(ev.sides[1])} fighting over ${at}`;
      if (ev.card === 'outbreak') return `${fam(ev.family)} outbreak. double code`;
      if (ev.card === 'shock') return ev.mult > 1 ? `${short(ev.hub)} paying ${ev.mult}x for ${WARE[ev.ware]}` : `${WARE[ev.ware]} cheap at ${short(ev.hub)}`;
      return `${ev.name} on ${at}`;
    } },
  { id: 'thanks', re: /\b(ty|thx|tyvm|thanks|thank you)\b/, p: 0.5, say: () => ['np', 'anytime', 'yw'] },
  { id: 'gg', re: /\b(gg|gz|grats|congrats)\b/, p: 0.5, say: () => ['gg', 'ty'] },
  { id: 'bye', re: /^(bye|gn|later|cya|o7|night|logging off|off for)\b/, p: 0.6, say: (s) => [`later ${you(s)}`, `o7 ${you(s)}`, 'gn'] },
  { id: 'hello', re: /^(o\/|hi|hey|hello|yo|evening|morning|sup)\b/, p: 0.6, say: (s, x, m, t, named) => (named ? [`hey ${you(s)}`, `${you(s)}: what's up`, x.place.kind === 'sprawl' ? `busy in ${room(x.place.folder)}, one sec` : 'one sec'] : [`o/ ${you(s)}`, `hey ${you(s)}`]) },
  { id: 'lol', re: /\b(lol|lmao|haha+|rofl)\b/, p: 0.25, say: () => ['lol', 'lmao'] },
];
// say <text> (or 'text): your line, with your handle and title. Who it names or what it asks may get an answer (TALK).
export function say(s, raw) {
  const text = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return { error: 'Say what?' };
  if (/[^\x20-\x7e]/.test(text)) return { error: 'Plain keyboard characters only.' };
  if (text.length > CHANNEL.say) return { error: `${CHANNEL.say} characters a line at most.` };
  const line = post(s, { kind: 'you', from: you(s), title: shownTitle(s)?.name || null, text }), on = sims(s), re = { re: line.id };
  const t = text.toLowerCase(), named = on.find((x) => new RegExp(`\\b${x.handle.replace(/[^\w]/g, '\\$&')}\\b`, 'i').test(text));
  if (!on.length) return { line };
  for (const k of TALK) {
    const m = k.test ? k.test(s, t) : k.re.exec(t);
    if (!m) continue;
    const pool = named ? [named] : k.who ? k.who(s, on, m, t) : on;
    if (!pool.length) continue; // nobody it suits: the next topic may still answer
    if (roll(s) >= (named ? Math.max(k.p, 0.8) : k.p)) return { line, topic: k.id };
    const x = pick(s, pool), said = k.say(s, x, m, t, !!named);
    if (said) later(s, x.handle, said, { ...re, ...(k.extra?.(m) || {}) });
    return { line, topic: k.id };
  }
  if (named && roll(s) < 0.8) later(s, named.handle, [`hey ${you(s)}`, `${you(s)}: what's up`, 'one sec'], re);
  else if (/\?$/.test(text) && roll(s) < 0.35) later(s, pick(s, on).handle, ['no idea', '?', 'dunno', 'ask at a hub'], re);
  return { line };
}
export const channelLines = (s) => channelOf(s).lines;
