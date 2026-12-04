// The pager (pager.mjs, pager-view.mjs): which lines are pages, what one tap does, the order, the counts, the tray.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fresh } from './dist/combat.mjs';
import { play } from './dist/run.mjs';
import { benchCommand } from './dist/bench.mjs';
import { logComms, commsOf, seeAll, markDone } from './dist/comms.mjs';
import { MAIL, offers, jobs } from './dist/mail.mjs';
import * as PG from './dist/pager.mjs';
import * as PGV from './dist/pager-view.mjs';

// A level 12 character with a realistic pager: developer pager fill (a letter, an offer, a ready contract, a courier, a
// bounty, and six lines of news), run the way the game runs it.
function filled() {
  const s = fresh();
  benchCommand(s, 'bench demolitionist 12', { bench: 'pager-test' });
  logComms(s, play(s, 'developer pager fill'));
  return s;
}
const line = (s, type, message, detail = {}) => logComms(s, [{ type, message, ...detail }])[0];

test('pages are the lines you can act on; news only tells you something', () => {
  const s = fresh();
  const pages = [
    line(s, 'mail', 'New mail from wick: hi.', { letter: 1, from: 'wick', subject: 'hi' }),
    line(s, 'board', 'New offer on the board: a job.', { offer: 7 }),
    line(s, 'contract-ready', 'Contract ready: a job. Deliver it from Mail.', { contract: 7 }),
    line(s, 'world-event', 'A courier crosses X.', { card: 'courier', event: 3, location: 'x' }),
    line(s, 'thread-start', 'THREAD: a thread.', { thread: 't1' }),
    line(s, 'consortium-invite', 'dana invites you. consortium accept, or consortium decline.'),
  ];
  const threats = [
    line(s, 'wall-breach', 'cryptjack reached HOME.'),
    line(s, 'invader', 'Invasion: lapsejack left X. At HOME in 4 min.', { invader: 1 }),
  ];
  const news = [
    line(s, 'retainer', 'Halcyon retainer: +38 credits.'),
    line(s, 'store', 'x'),
    line(s, 'standing-up', 'Halcyon standing +5.'),
    line(s, 'hot-strain', 'Keylogger is running hot.'),
    line(s, 'invasion-cleared', 'lapsejack is gone from HOME.'),
    line(s, 'located', 'Located: ORIN-CACHE-57.', { location: 'x' }),
    line(s, 'harvest', 'Your outpost harvested 3 Cipher.', { location: 'x' }),
    line(s, 'thread', 'A step on.', { thread: 't1' }),
    line(s, 'world-event', 'An outbreak of worms.', { card: 'outbreak', event: 4 }),
    line(s, 'achievement', 'Achievement: Uncrowned.', { achievements: ['uncrowned'] }),
  ];
  for (const c of pages) assert.equal(PG.classOf(c), 'page', c.label);
  for (const c of threats) assert.equal(PG.classOf(c), 'threat', c.label);
  for (const c of news) assert.equal(PG.classOf(c), 'news', `${c.label}: ${c.text}`);
});

test('the act runs the right thing: Deliver, Take, Intercept and Hunt are the real commands, a letter is Read', () => {
  const s = filled();
  const by = (kind) => PG.pages(s).find((c) => c.kind === kind);
  const ready = by('ready'), offer = by('offer'), letter = by('mail');
  assert.deepEqual(PG.actOf(s, ready), { label: 'Deliver', cmd: `mail deliver ${ready.ref}` });
  assert.deepEqual(PG.actOf(s, offer), { label: 'Take', cmd: `mail accept ${offer.ref}` });
  assert.deepEqual(PG.actOf(s, letter), { label: 'Read', go: letter.go });
  const courier = PG.pages(s).find((c) => c.card === 'courier'), bounty = PG.pages(s).find((c) => c.card === 'bounty');
  assert.deepEqual(PG.actOf(s, courier), { label: 'Intercept', cmd: `event fight ${courier.event}` });
  assert.equal(PG.actOf(s, bounty).label, 'Hunt');
  for (const c of PG.news(s)) assert.equal(PG.actOf(s, c), null, `${c.label} is news: no act`);
  // Running them does it: the contract delivered, the offer taken, the courier engaged.
  play(s, PG.actOf(s, ready).cmd);
  assert.ok(jobs(s).find((j) => j.id === ready.ref).done, 'delivered');
  assert.ok(!PG.pages(s).includes(ready), 'and its page is gone');
  play(s, PG.actOf(s, offer).cmd);
  assert.ok(!offers(s).some((o) => o.id === offer.ref) && jobs(s).some((j) => j.id === offer.ref), 'taken');
  play(s, PG.actOf(s, courier).cmd);
  assert.equal(s.encounter?.phase, 'active', 'the courier is engaged');
  assert.ok(!PG.pages(s).includes(courier), 'the page you are fighting is in hand, not waiting');
  assert.deepEqual(PG.actOf(s, bounty), { label: 'Show', go: bounty.go }, 'mid-fight, a fight page shows you where it is');
});

test('a page that takes on a task asks first: its quest with Take or Cancel; the rest are one tap', () => {
  const s = filled();
  const by = (f) => PG.pages(s).find(f);
  const offer = by((c) => c.kind === 'offer'), courier = by((c) => c.card === 'courier'), ready = by((c) => c.kind === 'ready'), letter = by((c) => c.kind === 'mail');
  assert.equal(PG.askOf(s, offer), 'offer');
  assert.equal(PG.askOf(s, courier), 'event');
  assert.equal(PG.askOf(s, ready), null, 'Deliver is one tap');
  assert.equal(PG.askOf(s, letter), null, 'Read is one tap');
  const o = offers(s).find((x) => x.id === offer.ref), html = PGV.askMarkup(s, offer);
  assert.ok(html.includes(o.subject) && html.includes('data-ask-yes') && html.includes('data-ask-no') && /Take<\/button>/.test(html) && /Cancel<\/button>/.test(html), 'the offer: its subject, Take and Cancel');
  assert.ok(html.includes('class="rw-chips"'), 'and its pay, as icons');
  const ev = PGV.askMarkup(s, courier);
  assert.ok(/Intercept<\/button>/.test(ev) && ev.includes('evc-courier'), 'the courier: its card, Intercept and Cancel');
  assert.equal(PGV.askMarkup(s, ready), '');
  assert.ok(offers(s).some((x) => x.id === offer.ref), 'asking takes nothing');
});

test('acts follow the game: a full hand reads the offer, a contract not done opens it, an invasion offers Intercept', () => {
  const s = filled();
  const offer = PG.pages(s).find((c) => c.kind === 'offer');
  s.mail.jobs.push(...Array.from({ length: MAIL.take }, (_, i) => ({ id: 900 + i, type: 'kill', count: 3, got: 0, reward: {} })));
  assert.equal(PG.actOf(s, offer).go, offer.go, 'no room for another contract: read it in Mail');
  const ready = PG.pages(s).find((c) => c.kind === 'ready');
  jobs(s).find((j) => j.id === ready.ref).got = 0;
  assert.equal(PG.actOf(s, ready).go, ready.go, 'not done after all: open it');
  const t = fresh();
  const inv = line(t, 'invader', 'Invasion: lapsejack left X.', { invader: 1 });
  t.invasion = { id: 1, name: 'lapsejack', state: 'travel', kind: 'raider' };
  assert.deepEqual(PG.actOf(t, inv), { label: 'Intercept', cmd: 'intercept' }, 'on its way: catch it');
  t.invasion.state = 'breach';
  assert.deepEqual(PG.actOf(t, inv), { label: 'Intercept', cmd: 'intercept' }, 'at HOME: the same');
});

test('the count is the pages; the order is threat, clock, pay, the rest, letters, offers', () => {
  const s = filled();
  const p = PG.pages(s);
  assert.equal(p.length, 5, 'a letter, an offer, a ready contract, a courier, a bounty');
  assert.ok(PG.news(s).length >= 5, 'and the news under them');
  assert.deepEqual(p.map((c) => c.kind === 'net' ? c.card : c.kind), ['courier', 'bounty', 'ready', 'mail', 'offer'], 'the courier has less time left than the bounty');
  assert.deepEqual(PG.lampOf(s), { on: true, blink: true, threat: false, n: 5 });
  seeAll(s);
  assert.deepEqual(PG.lampOf(s), { on: true, blink: false, threat: false, n: 5 }, 'looking stops the blink, not the count');
  line(s, 'invader', 'Invasion: cryptjack left X. At HOME in 2 min.', { invader: 2 });
  s.invasion = { id: 2, name: 'cryptjack', state: 'breach' };
  assert.equal(PG.pages(s)[0].label, 'Invasion', 'a threat goes first');
  assert.deepEqual(PG.lampOf(s), { on: true, blink: true, threat: true, n: 6 });
  line(s, 'wall-breach', 'cryptjack reached HOME.', { invader: 2 });
  assert.equal(PG.pages(s).filter((c) => c.from === 'HOME').length, 1, 'one invasion at HOME is one page');
  assert.equal(PG.pages(s)[0].label, 'Invasion', 'the newest line says where it is now');
  for (const c of commsOf(s).filter((x) => x.from === 'HOME')) markDone(s, c.id);
  assert.equal(PG.lampOf(s).n, 5, 'handled: off the count');
  const letter = PG.pages(s).find((c) => c.kind === 'mail');
  s.mail.list.find((m) => `mail:l${m.id}` === letter.go).read = true;
  assert.ok(!PG.pages(s).includes(letter), 'a letter read in Mail is off the pager too');
  PG.clearNews(s);
  assert.ok(PG.pages(s).length === 4 && commsOf(s).every((c) => PG.pages(s).includes(c) || !c.seen), 'Clear takes the seen news and leaves the pages');
  play(s, 'developer pager clear');
  assert.deepEqual(PG.lampOf(s), { on: false, blink: false, threat: false, n: 0 });
});

test('the tray draws the pages: an icon each, most urgent first, +n when more wait; Comms lists them with buttons', () => {
  const s = filled(), p = PG.pages(s);
  const tray = PGV.trayMarkup(s, 4);
  assert.equal((tray.match(/class="pg-tile/g) || []).length, 3, 'three icons and +2');
  assert.match(tray, />\+2</);
  assert.match(tray, new RegExp(`class="pg-tile new" data-pact="${p[0].id}" title="COURIER-\\d+: [^"]+\n▸ Intercept"`), 'the courier first: a tap intercepts it, the tooltip is the line and its ▸ act');
  assert.equal((PGV.trayMarkup(s, 3).match(/class="pg-tile/g) || []).length, 2, 'a tight bar: two icons and +3');
  assert.equal((PGV.trayMarkup(s, 6).match(/class="pg-tile/g) || []).length, 5, 'room for all five: no +n');
  assert.doesNotMatch(PGV.trayMarkup(s, 6), /pg-more/);
  seeAll(s);
  assert.doesNotMatch(PGV.trayMarkup(s), /pg-tile[^"]* new/, 'seen: no glow');
  const inbox = PGV.inboxMarkup(s);
  assert.equal((inbox.match(/class="pgi[ "]/g) || []).length, 5, 'Comms lists the pages');
  assert.equal((inbox.match(/data-pact=/g) || []).length, 5, 'each with its button');
  assert.match(inbox, /<details class="pg-hist"><summary>News <b>\d+<\/b>/, 'and folds the news under them');
  const empty = fresh();
  assert.doesNotMatch(PGV.trayMarkup(empty) + PGV.inboxMarkup(empty), /data-pact/, 'nothing to do: nothing to press');
  assert.match(PGV.trayMarkup(empty), /class="pg-lamp" data-pg-open/, 'the lamp always opens Comms');
});

test('one pager, no switch: the classic list, its filters and the trial styles are gone', () => {
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('./dist/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /params\.get\('pager'\)|pagerCommand|commsMarkup|data-cfilter/);
  assert.doesNotMatch(html, /pager-lcd|id="pg"/);
  assert.equal(PG.pagerStyle, undefined);
  const s = fresh();
  play(s, 'pager b');
  assert.equal(s.settings.pager, undefined, 'pager b is no command');
});

test('the pager keeps the rules: no teal, only a light sweep moves, the same chirp, only for a page', () => {
  const css = readFileSync(new URL('./dist/pager.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /--you|#7fd1c7/, 'teal is only ever you');
  // The only motion: a light sweeping a new page's tile, and the tray once as a page arrives (both off with motion off).
  // The tile's sweep is a band slid by a transform (docs/performance-plan.md); nothing else moves.
  assert.doesNotMatch(css.replace(/text-transform/g, '').replace(/@keyframes pgsweep \{[^@]*?\} \}/, ''), /transform|translate|rotate/, 'nothing moves but the light');
  assert.deepEqual([...css.matchAll(/@keyframes (\S+)/g)].map((m) => m[1]), ['pagerflash', 'pgsweep', 'pgsweep-tray'], 'a sweep on a tile and once on the tray, the lamp flashing with a new fact, nothing else animates');
  assert.match(css, /\.no-motion \.pg-tile\.new::after \{ animation: none/, 'the sweep stops with motion off');
  assert.match(css, /\.no-motion \.pager\.fx-pager::after \{ animation: none/, 'and the tray\'s');
  const app = readFileSync(new URL('./dist/app.js', import.meta.url), 'utf8');
  assert.match(app, /logComms\(campaign, events\)\.filter\(PG\.isPage\)/, 'news never chirps');
  assert.match(app, /feel\.add\('pager', pingTarget\(\), null, \{ alert, wait \}\)/, 'the pager chirp is the one it always had (a beat late behind a louder voice)');
});
