// The picked voices (dist/cues.mjs) and where they play (docs/sound-map.md). Played against a stand-in AudioContext
// that records when each source starts, on a stand-in player (sound.mjs player()).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { kit } from './dist/abilitysound.mjs';
import { CUES, PALETTE, DROP, dropRarity, achGrade, payTimeline, depthOf, raceTimes, TELL, TELL_KINDS, ARRIVE } from './dist/cues.mjs';
import { BEDS, STREET_OF, MOVERS } from './dist/windowsound.mjs';

function fakeContext() {
  const starts = [];
  const param = () => { const p = { value: 0 }; for (const k of ['setValueAtTime', 'exponentialRampToValueAtTime', 'linearRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues']) p[k] = (v, t) => { assert.ok(Number.isFinite(v) && (t == null || (Number.isFinite(t) && t >= 0)), `${k}(${v}, ${t})`); return p; }; return p; };
  const node = (extra = {}) => ({ connect: (d) => d, disconnect() {}, ...extra });
  const buffer = (ch, len, sr) => ({ numberOfChannels: ch, length: len, sampleRate: sr, duration: len / sr, getChannelData: () => new Float32Array(len) });
  const source = (kind) => node({ kind, start: (t) => { assert.ok(Number.isFinite(t) && t >= 0, 'start time'); starts.push({ kind, t }); }, stop() {} });
  const ctx = {
    sampleRate: 8000, starts, currentTime: 0,
    createGain: () => node({ gain: param() }),
    createBiquadFilter: () => node({ frequency: param(), Q: param(), gain: param() }),
    createWaveShaper: () => node({}),
    createDelay: () => node({ delayTime: param() }),
    createStereoPanner: () => node({ pan: param() }),
    createConvolver: () => node({}),
    createOscillator: () => ({ ...source('osc'), frequency: param(), detune: param() }),
    createBufferSource: () => ({ ...source('buf'), playbackRate: param() }),
    createBuffer: buffer,
  };
  return { ctx, sample: () => buffer(1, 4000, 8000) };
}
// The player a cue plays on, recording what it asks for.
function fakePlayer() {
  const { ctx, sample } = fakeContext(), log = { takes: [], plays: [], voices: [], keys: [] };
  const P = {
    ctx, log,
    take(fn, t, opts = {}, space = {}) { log.takes.push({ t, space }); fn(kit(ctx, sample), { dry: ctx.createGain(), room: ctx.createGain(), sends: ctx.createGain() }, t, opts, ctx); },
    play(t, fn, opts = {}) { log.plays.push({ t, opts }); fn(kit(ctx, sample), { dry: ctx.createGain(), room: ctx.createGain() }, t); return { cut() { log.cut = true; } }; },
    space: () => ctx.createConvolver(),
    voice(name, t, opts, trim, pan) { log.voices.push({ name, t, trim, pan }); },
    key(t, kind) { log.keys.push(kind); },
  };
  return P;
}
const OPTS = { drop: [{ rarity: 'stock' }, { rarity: 'tuned' }, { rarity: 'custom' }, { rarity: 'zeroday' }, { rarity: 'set' }], achievement: [{ points: 5 }, { points: 10 }, { points: 25 }, { points: 50 }],
  lift: [{ from: 1, to: 2 }, { from: 3, to: 4 }, { from: 7, to: 8 }], step: [1, 2, 3, 4, 5, 6, 7, 8].flatMap((floor) => [{ floor }, { floor, virus: true }]),
  horizon: ['tube', 'spread', 'land', 'edge', 'leak', 'key'].map((part) => ({ part, i: 2 })),
  // text into space: each moment's beats (s from t), as textspace.mjs and worldfx.mjs time them
  'ts-entry': [{ wire: [0, 0.42], reads: [0.6, 0.64, 0.68], lands: [{ t: 1.6, depth: 0, x: 0.5 }, { t: 2.1, depth: 1, x: 0.2 }, { t: 2.1, depth: 1, x: 0.8 }], arrive: 2.3 }],
  'ts-trace': [{ reads: [0.25, 0.33, 0.41], node: 0.87, outs: [{ t: 1.1, pan: -0.3 }, { t: 1.2, pan: 0.3 }], pan: 0.1 }],
  'ts-drawn': [{ pull: [0, 0.5], reads: [0.6, 0.64], lands: [{ t: 1.4, pan: -0.3 }, { t: 1.45, pan: 0.3 }], settle: 1.7 }],
  'ts-mapped': [{ reads: [0.2, 0.24, 0.28], ticks: [{ t: 0.8, i: 0, pan: 0 }, { t: 0.9, i: 1, pan: 0.2 }], stamp: 2, n: 2 }],
  'ts-hidden': [{ reads: [0.1, 0.15, 0.2], lock: [0.6, 1.1], drop: 1.2, land: 1.5, pan: 0.2 }],
  arrive: [{ from: 1, to: 2 }, { from: 7, to: 8 }],
  threat: ['depart', 'arrive', 'wake', 'lost', 'vault', 'seal', 'radio'].map((what) => ({ what })).concat([0, 1, 2, 3].flatMap((dist) => [{ what: 'step', dist }, { what: 'pack', dist }]), [3, 2, 1].map((left) => ({ what: 'tick', left }))),
  tell: ['announce', 'turn', 'windup', 'land', 'off'].flatMap((phase) => TELL_KINDS.map((kind) => ({ phase, kind, left: 1 }))) };

test('every picked voice plays: its sources start at real times, from the samples and the synth', () => {
  for (const [name, cue] of Object.entries(CUES)) for (const o of OPTS[name] || [{}]) {
    const P = fakePlayer();
    cue(P, 1, o);
    const did = P.ctx.starts.length + P.log.voices.length + P.log.keys.length;
    assert.ok(did > 0, `${name} ${JSON.stringify(o)} plays something`);
    for (const s of P.ctx.starts) assert.ok(s.t >= 0.3 && s.t < 9, `${name}: a source at ${s.t}`); // a swell starts at most 0.7 s before t
  }
});

test('the palette: eight voices, lightest first, each at its measured level', () => {
  assert.deepEqual(Object.keys(PALETTE), ['ack', 'news', 'pack', 'opening', 'bonus', 'mend', 'fresh', 'earned']);
  const targets = Object.values(PALETTE).map((v) => v.target);
  assert.deepEqual(targets, [-38, -34, -32, -30, -29, -28, -25, -19]);
  for (const v of Object.values(PALETTE)) assert.ok(Number.isFinite(v.space.level) && v.space.room >= 0 && v.space.hall >= 0);
  const light = fakePlayer(), heavy = fakePlayer();
  CUES.ack(light, 1); CUES.earned(heavy, 1);
  assert.ok(heavy.ctx.starts.length > 4 * light.ctx.starts.length, 'Earned has the bass, the brass and the hall; Ack a relay and a knock');
});

test('a drop sounds by its rarity, a rare one swelling before it lands; an achievement grows with its points', () => {
  assert.deepEqual(Object.keys(DROP), ['stock', 'tuned', 'custom', 'zeroday', 'set']);
  assert.equal(dropRarity('nonsense'), 'stock');
  assert.ok(DROP.zeroday.lead > DROP.custom.lead && DROP.custom.lead > DROP.stock.lead);
  const P = fakePlayer();
  CUES.drop(P, 1, { rarity: 'zeroday' });
  assert.equal(P.log.takes[0].t, 1 + DROP.zeroday.lead, 'the unique lands lead s after it was asked for');
  assert.ok(Math.min(...P.ctx.starts.map((s) => s.t)) < P.log.takes[0].t, 'its swell starts before it lands');
  assert.deepEqual([5, 9, 10, 24, 25, 49, 50].map(achGrade), [0, 0, 1, 1, 2, 2, 3]);
  const n = [5, 50].map((points) => { const Q = fakePlayer(); CUES.achievement(Q, 1, { points }); return Q.ctx.starts.length; });
  assert.ok(n[1] > n[0]);
});

test('the payout: the drawer, six coins counted and landed, the drawer shut as the last lands; one set of buses', () => {
  const T = payTimeline();
  assert.equal(T.steps.length, 6);
  assert.ok(T.close >= T.steps[5].land - 1e-9 && T.close < 2.1, 'about 2 s');
  const P = fakePlayer();
  CUES.coins(P, 1);
  assert.equal(P.log.takes.length, 1, 'the parts share one set of buses');
});

test('the floor lift answers later, darker and quieter the deeper the floor; the step never repeats a take twice running', () => {
  const a = depthOf(2, 1), b = depthOf(8, 1);
  assert.ok(b.at > a.at + 0.6 && b.lp < a.lp / 5 && b.g < a.g * 0.45);
  const takes = [];
  for (let i = 0; i < 3; i++) { const P = fakePlayer(); CUES.step(P, 1, { floor: 4 }); takes.push(P.log.plays[0]); }
  assert.ok(takes.every((x) => x.opts.ring <= 1.6 && x.t === 1), 'gone within 1.6 s');
  assert.ok(ARRIVE > 0.4 && ARRIVE < 0.5);
  // Into a live virus's room, the Hum lands with the touch-down, at one level on every floor.
  for (const floor of [1, 6]) {
    const P = fakePlayer(), Q = fakePlayer();
    CUES.step(P, 1, { floor }); CUES.step(Q, 1, { floor, virus: true });
    assert.equal(P.log.takes.length, 0);
    assert.deepEqual(Q.log.takes.map((x) => [x.t, x.space.level]), [[1, -8]]);
    assert.ok(Q.ctx.starts.length > P.ctx.starts.length);
  }
});

test('the tell\'s heartbeat quickens over its race and can be called off', () => {
  const r = raceTimes(1.5);
  assert.ok(r.length >= 4 && r.every((x, i) => i < 2 || x - r[i - 1] <= r[i - 1] - r[i - 2] + 1e-9), 'the beats close up');
  const P = fakePlayer();
  const h = TELL.windup(P, 1, { kind: 'charge', dur: 1.5 });
  h.cut();
  assert.ok(P.log.cut);
  assert.equal(CUES.tell(fakePlayer(), 1, { phase: 'nonsense' }), undefined);
});

test('the threat outside fights: a step is quieter and duller the further off; the Open vault\'s clunks come nearer', () => {
  const gain = (o) => { const P = fakePlayer(); CUES.threat(P, 1, o); return P.log.plays[0].opts.gain; };
  for (const what of ['step', 'pack']) for (const d of [1, 2, 3]) assert.ok(gain({ what, dist: d }) < gain({ what, dist: d - 1 }), `${what} ${d}`);
  assert.ok(gain({ what: 'tick', left: 1 }) > gain({ what: 'tick', left: 3 }));
  assert.equal(CUES.threat(fakePlayer(), 1, { what: 'nonsense' }), undefined);
});

test('the window: a bed for each district but the Sprawl, its street a little further off, the movers', () => {
  assert.deepEqual(Object.keys(BEDS).sort(), ['backhaul', 'coldline', 'stacks', 'tarbeach']);
  for (const d of Object.keys(BEDS)) assert.ok(STREET_OF[d].lp < STREET_OF.sprawl.lp && STREET_OF[d].level < STREET_OF.sprawl.level, d);
  assert.deepEqual(Object.keys(MOVERS).sort(), ['foghorn', 'ship', 'train']);
  const { ctx, sample } = fakeContext(), K = kit(ctx, sample);
  const W = { ctx, out: ctx.createGain(), S: (d, t, n, o) => K.S(d, t, n, o), far: () => ctx.createGain(), pan: () => ctx.createGain() };
  for (const [d, b] of Object.entries(BEDS)) { const stops = b.start(W, 1); b.block(W, 1); for (const f of stops) f(30); assert.ok(stops.length, d); }
  for (const m of Object.values(MOVERS)) assert.ok(m(W, 1, { dur: 20, ltr: true }) > 1);
});

test('each moment plays its voice (docs/sound-map.md)', () => {
  assert.match(fs.readFileSync('dist/paid.mjs', 'utf8'), /p\.icon === 'medal'\) say\('achievement', \{ points: p\.num \}\)/, 'an achievement\'s Signal plays as its Plate shows (paid.mjs)');
  const app = fs.readFileSync('dist/app.js', 'utf8'), feel = fs.readFileSync('dist/feel.mjs', 'utf8');
  for (const [k, v] of [['ack', 'ack'], ['news', 'news'], ['pack', 'pack'], ['opening', 'opening'], ['bonus', 'bonus'], ['mend', 'mend'], ['fresh', 'fresh'], ['earned', 'earned'], ['coins', 'coins'], ['paid', 'coins-short'], ['caught', 'pack-violet'], ['drop', 'drop']]) assert.match(feel, new RegExp(`\\b${k}: \\{[^}]*voice: '${v}'`), k);
  for (const re of [/case 'contract-done': feel\.add\('coins'/, /case 'contract-taken': feel\.add\('ack'/, /case 'thread-done': feel\.add\('earned'/, /case 'thread-reward': feel\.add\('pack'/, /case 'scan':[^\n]*feel\.add\('opening'/,
    /case 'achievement':[^\n]*paid\.plate/, /case 'table-cancel':[^\n]*'cancel-round'/, /case 'exception':[^\n]*voice: 'yours'/, /voice: 'crew-hit'/, /feel\.say\('reboot'\)/, /feel\.say\('loss-card'/, /voice: 'lift'/, /voice: 'step'/, /heard: first \?/]) assert.match(app, re);
});
