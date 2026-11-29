// Ability brews: an armed skill (its key pressed or its tap, its command not yet entered) plays its brew in your Now chip
// until you fire it or drop it (view.mjs boardMarkup, brews.css). Each is its own piece from its ability effect, in teal,
// drawn in light; Spike by its class's word. Built from the designer's seven galleries, one batch a scope; a brew's
// scatter is seeded by its id and its markup built once, so a board redraw puts the same markup back.
let rand = Math.random;
const R = (a, b) => a + rand() * (b - a);
// mulberry32 on the id's hash
const seed = (str) => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = (h + 0x6d2b79f5) | 0; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---- batch 1 ----
function batch1() {
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const gather = (cx, cy, n, chars, r = 26, d = 1.1) => rep(n, (i) => {
  const a = (i / n) * Math.PI * 2 + R(-.3, .3), rr = r * R(.8, 1.2);
  return `<i class="bit g" style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a) * rr).toFixed(0)}px;--y:${(Math.sin(a) * rr * .55).toFixed(0)}px;--d:${d}s;--dl:${(-i * d / n).toFixed(2)}s">${chars[i % chars.length]}</i>`;
});
// a jagged line from (x1,y1) to (x2,y2), built once
const jag = (x1, y1, x2, y2, n = 6) => rep(n + 1, (i) => { const t = i / n, j = i && i < n ? R(-4, 4) : 0; return `${(x1 + (x2 - x1) * t + j * .4).toFixed(1)},${(y1 + (y2 - y1) * t + j).toFixed(1)} `; });
const GLINT = '<svg viewBox="-5 -5 10 10" width="100%" height="100%"><path d="M0-5 .9-.9 5 0 .9.9 0 5-.9.9-5 0-.9-.9z" fill="#e9fffb"/></svg>';
const BREWS = [
  { id: 'bash', name: 'Bash', kind: 'Breaker · key 1 · Hit', note: 'The ram draws back and shudders at full stretch; shock flickers at its head and sparks are pulled in.',
    stage: () => `<span class="ram g">&lt;┤███├══</span><span class="shock w">(</span><span class="shock g">(</span>${gather(16, 12, 6, '··*', 22, 1.5)}` },
  { id: 'ovl', name: 'Overload', kind: 'Breaker · Hit · 3 cycle cooldown', note: 'A white core pulses while arcs strike in at it from the edges, and 1s and 0s are drawn in.',
    stage: () => `<span class="halo"></span>${rep(6, (i) => { const a = (i / 6) * Math.PI * 2 + R(-.4, .4), x = 45 + Math.cos(a) * 42, y = 17 + Math.sin(a) * 17, p = jag(x, y, 45, 17); return `<svg class="arc" viewBox="0 0 90 34" style="--d:${R(.6, 1).toFixed(2)}s;--dl:${(-R(0, 1)).toFixed(2)}s"><polyline class="h" points="${p}"/><polyline class="k" points="${p}"/></svg>`; })}<span class="core"><i class="w">*</i></span>${gather(45, 14, 8, '10', 30, .9)}` },
  { id: 'crk', name: 'Crack', kind: 'Breaker · Debuff · Breaks 3 ◆', note: 'A steel ◆ trembles while cracks run across it one by one; it flares and shards flake off, then it takes the strain again.',
    stage: () => `<span class="flare"></span><span class="gem st">◆</span>${rep(5, (i) => { const a = R(0, 6.28); return `<svg class="cr" viewBox="0 0 90 34" style="--dl:${(i * .18).toFixed(2)}s"><polyline points="${jag(45, 17, 45 + Math.cos(a) * 9, 17 + Math.sin(a) * 9, 3)}"/></svg>`; })}${rep(7, (i) => `<i class="sh st" style="--x:${R(-24, 24).toFixed(0)}px;--y:${R(-14, 14).toFixed(0)}px;--r:${R(-200, 200).toFixed(0)}deg;--dl:${(i * .02).toFixed(2)}s">◇</i>`)}` },
  { id: 'thr', name: 'Thermal Runaway', kind: 'Breaker · Burn · 4 cycle cooldown', note: 'A fire of carets and tildes flickers over a hot floor, white-hot at its foot, embers lifting off it.',
    stage: () => `<span class="floor"></span>${rep(36, (i) => { const row = i < 14 ? 0 : i < 26 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 14 : i - 26, n = [14, 12, 10][row], x = 8 + (k + (row % 2) * .5) * (74 / n) + R(-1.5, 1.5); return `<i class="fc ${row === 0 && k % 3 ? 'w' : 'g'}" style="left:${x.toFixed(0)}px;top:${[22, 14, 6][row] + R(-1, 1)}px;--o:${[1, .8, .45][row]};--d:${R(.25, .6).toFixed(2)}s;--dl:${(-R(0, .6)).toFixed(2)}s">${row === 2 ? "~'"[k % 2] : '^^~'[k % 3]}</i>`; })}${rep(5, (i) => `<i class="em" style="left:${R(14, 76).toFixed(0)}px;top:14px;--x:${R(-6, 6).toFixed(0)}px;--d:${R(.9, 1.4).toFixed(2)}s;--dl:${(-i * .3).toFixed(2)}s"></i>`)}` },
  { id: 'ban', name: 'Ban', kind: 'Bastion · key 1 · Hit', note: 'The hammer rises back on its handle and holds; a glint flares on its head and dust falls off it.',
    stage: () => `<span class="hm g">[##]=====o</span><span class="gl">${GLINT}</span>${rep(4, (i) => `<i class="du g" style="--x:${R(-6, 10).toFixed(0)}px;--dl:${(i * .05).toFixed(2)}s">.</i>`)}` },
  { id: 'fw', name: 'Firewall', kind: 'Bastion · Shield · on you', note: 'Bricks drop into a wall row by row from the bottom; the finished wall lights, holds a moment, and builds again.',
    stage: () => `<span class="lit"></span>${rep(9, (i) => { const row = 2 - Math.floor(i / 3), col = i % 3, off = row % 2 ? 9 : 0; return `<i class="bk ${i % 3 === 1 ? 'w' : 'g'}" style="left:${16 + col * 18 + off}px;top:${4 + row * 9}px;--dl:${(i * .12).toFixed(2)}s">[==]</i>`; })}` },
  { id: 'pat', name: 'Patch', kind: 'Bastion · Heal · on you', note: 'The [+] breathes, a ring of light swells out of it, and small pluses rise around it.',
    stage: () => `<span class="ring"></span><span class="pk c w">[+]</span>${rep(6, (i) => `<i class="pl g" style="left:${[22, 64, 30, 58, 16, 70][i]}px;top:${[16, 14, 20, 20, 12, 18][i]}px;--d:${R(1, 1.5).toFixed(2)}s;--dl:${(-i * .23).toFixed(2)}s">+</i>`)}` },
  { id: 'pok', name: 'Poke', kind: 'Infiltrator · key 1 · Hit', note: 'The needle draws back; a glint runs down its length to the point, and the point flashes.',
    stage: () => `<span class="nd g">─────────<b class="w" style="position:static">&gt;</b></span><span class="run"></span><span class="tip">${GLINT}</span>` },
  { id: 'hk', name: 'Hook', kind: 'Operator · Debuff', note: 'The hook swings on its line, a glint catching its barb at each end of the swing.',
    stage: () => `<span class="hook"><svg viewBox="0 0 18 36" width="18" height="36"><path d="M9 0V22a5 5 0 0 1-10 0"/><path class="bt" d="M-1 22l3-4"/></svg><span class="gl">${GLINT}</span></span>` },
  { id: 'png', name: 'Ping', kind: 'Operator · key 1 · Hit', note: 'Arcs roll out from a bright point one after another, and fainter echoes come back.',
    stage: () => `<span class="src"></span>${rep(3, (i) => `<i class="out g" style="--dl:${(-i * .47).toFixed(2)}s">)</i>`)}${rep(2, (i) => `<i class="echo g" style="--dl:${(-i * .7).toFixed(2)}s">(</i>`)}` },
  { id: 'dep', name: 'Deploy', kind: 'Operator · Burn · a helper', note: 'The bot boots: a scan line passes down it, its legs step in place and its eyes come on.',
    stage: () => `<span class="scan"></span><span class="bot g f1">[o_o]<br>/' '\\</span><span class="bot g f2">[o_o]<br>&nbsp;| |</span>` },
  { id: 'sig', name: 'SIGINT', kind: 'Everyone · Stun · 8 cycle cooldown', note: '^C blinks over scan lines; a cut line sweeps across and flashes, ready to fall on a cast.',
    stage: () => `<span class="lines"></span><span class="cut"></span><span class="cc c w">^C</span>` },
];
  return BREWS;
}

// ---- batch 2 ----
function batch2() {
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const gather = (cx, cy, n, chars, r = 26, d = 1.1) => rep(n, (i) => {
  const a = (i / n) * Math.PI * 2 + R(-.3, .3), rr = r * R(.8, 1.2);
  return `<i class="bit g" style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a) * rr).toFixed(0)}px;--y:${(Math.sin(a) * rr * .55).toFixed(0)}px;--d:${d}s;--dl:${(-i * d / n).toFixed(2)}s">${chars[i % chars.length]}</i>`;
});
// a jagged line from (x1,y1) to (x2,y2), built once
const jag = (x1, y1, x2, y2, n = 6) => rep(n + 1, (i) => { const t = i / n, j = i && i < n ? R(-4, 4) : 0; return `${(x1 + (x2 - x1) * t + j * .4).toFixed(1)},${(y1 + (y2 - y1) * t + j).toFixed(1)} `; });
const GLINT = '<svg viewBox="-5 -5 10 10" width="100%" height="100%"><path d="M0-5 .9-.9 5 0 .9.9 0 5-.9.9-5 0-.9-.9z" fill="#e9fffb"/></svg>';
const BREWS = [
  { id: 'fld', name: 'Flood', kind: 'Breaker · Hit · 6 cycle cooldown', note: 'The water rises, two rows rolling against each other; at the top a crest forms and throws droplets.',
    stage: () => `<span class="water"><i class="body"></i><i class="wv a g">~~~~~~~~~~~~~~~~</i><i class="wv b g">~~~~~~~~~~~~~~~~</i><i class="crest w">.~~~.</i>${rep(5, (i) => `<i class="drop g" style="left:${30 + i * 6}px;--x:${R(-10, 10).toFixed(0)}px;--dl:${(i * .03).toFixed(2)}s">'</i>`)}</span>` },
  { id: 'xpl', name: 'Exploit', kind: 'Breaker · Debuff · 2 cycle cooldown', note: 'The crosshair searches the chip, then locks: brackets snap on and its centre blinks.',
    stage: () => `<span class="ch"><svg viewBox="-13 -13 26 26" width="26" height="26"><path class="ln" d="M0-12V-6M0 6V12M-12 0H-9M9 0H12M-3.6-5A6 6 0 0 0-3.6 5M3.6-5A6 6 0 0 1 3.6 5"/><circle class="pt" r="1.7"/></svg><span class="lk"><i></i><i></i><i></i><i></i></span></span>` },
  { id: 'rlm', name: 'Rate Limit', kind: 'Bastion · Hit · 3 cycle cooldown', note: 'The two halves of the clamp close in, hold and shudder, and sparks squeeze out of the gap.',
    stage: () => `<span class="l g">&gt;|</span><span class="r g">|&lt;</span>${rep(6, (i) => `<i class="sq" style="--x:${R(-6, 6).toFixed(0)}px;--y:${(i % 2 ? 1 : -1) * R(8, 15).toFixed(0)}px;--dl:${(i * .04).toFixed(2)}s"></i>`)}` },
  { id: 'pur', name: 'Purge', kind: 'Bastion · Burn · 4 cycle cooldown', note: 'A cleansing fire of stars and pluses rises, and a bright band sweeps the chip, burning off the glitches in it.',
    stage: () => `${rep(7, (i) => `<i class="gx" style="left:${10 + i * 11}px;top:${[6, 20, 10, 24, 4, 16, 22][i]}px;--dl:${(-(1 - (10 + i * 11) / 90 * .55) * 1.8 + .9).toFixed(2)}s">${'x#%&x§#'[i]}</i>`)}<span class="sw"></span>${rep(12, (i) => `<i class="fc ${i % 3 ? 'g' : 'w'}" style="left:${(10 + i * 6.4).toFixed(0)}px;top:22px;--x:${R(-3, 3).toFixed(0)}px;--d:${R(.8, 1.3).toFixed(2)}s;--dl:${(-R(0, 1.2)).toFixed(2)}s">${'*+'[i % 2]}</i>`)}` },
  { id: 'ret', name: 'Retaliate', kind: 'Bastion · Hit · No cooldown', note: 'The blow comes in and holds, turns round to face out, and swells twice.',
    stage: () => `<span class="ar g">&lt;==</span><span class="ring" style="--dl:0s"></span><span class="ring" style="--dl:.18s"></span>` },
  { id: 'inj', name: 'Inject', kind: 'Infiltrator · Burn · 3 cycle cooldown', note: 'The plunger draws and pushes, the dose drains through the barrel, and a drop beads at the needle and falls.',
    stage: () => `<span class="plg g">=|</span><span class="brl"><i class="fill"></i></span><span class="ndl g">──&gt;</span><span class="dr"></span>` },
  { id: 'bkd', name: 'Backdoor', kind: 'Infiltrator · Hit · 4 cycle cooldown', note: 'The dart slides past a steel ◆ without touching it, ghosting as it passes, its afterimages behind it.',
    stage: () => `${[2, 12.5, 23].map((y, i) => `<span class="gem st${i === 1 ? ' m' : ''}" style="top:${y}px">◆</span>`).join('')}${rep(3, (i) => `<i class="dt ${i ? 'g' : 'w'}" style="--o:${[1, .45, .2][i]};--dl:${(i * .07).toFixed(2)}s">===&gt;</i>`)}` },
  { id: 'kpa', name: 'Keepalive', kind: 'Infiltrator · Utility · 3 cycle cooldown', note: 'The (+) beats twice, like a pulse, and each beat stokes the little fire under it.',
    stage: () => `<span class="hb w">(+)</span>${rep(8, (i) => `<i class="fl ${i % 3 ? 'g' : 'w'}" style="left:${(18 + i * 7).toFixed(0)}px;--dl:${(-i * .04).toFixed(2)}s">${'^~^'[i % 3]}</i>`)}` },
  { id: 'tag', name: 'Tag', kind: 'Infiltrator · Debuff · 3 cycle cooldown', note: 'The tag stamps down with a ring of light, and a flame catches its corner.',
    stage: () => `<span class="ring"></span><span class="tg w">[#]</span><span class="fl g">^</span>` },
  { id: 'spn', name: 'Spawn', kind: 'Operator · Burn · a helper', note: 'The bot\'s pieces fly together, it lights its eye, holds, and builds again.',
    stage: () => `${[['[', 34, 6, -14, -8], ['o', 40, 6, 0, -14], [']', 46, 6, 14, -8], ['/', 35, 17, -12, 10], ['\\', 45, 17, 12, 10]].map(([c, x, y, dx, dy], i) => `<i class="pc g" style="left:${x}px;top:${y}px;--x:${dx}px;--y:${dy}px;--dl:${(i * .06).toFixed(2)}s">${c}</i>`).join('')}<span class="eye"></span>` },
  { id: 'bn', name: 'Botnet', kind: 'Operator · Burn · 3 helpers', note: 'Three bots stand on a line, data running along it, their eyes lighting one after another.',
    stage: () => `<svg class="bots" viewBox="0 0 90 34"><path class="ln" d="M14 26H76"/>${[20, 45, 70].map((x, i) => `<path class="hd" d="M${x - 3} 5H${x - 5.5}V14H${x - 3}M${x + 3} 5H${x + 5.5}V14H${x + 3}"/><circle class="ey" cx="${x}" cy="9.5" r="1.9"/><circle class="lit" cx="${x}" cy="9.5" r="1.9" style="--dl:${(i * .4).toFixed(1)}s"/><path class="lg l" d="M${x - 2} 16L${x - 5} 22" style="--dl:${(-i * .17).toFixed(2)}s"/><path class="lg r" d="M${x + 2} 16L${x + 5} 22" style="--dl:${(-i * .17).toFixed(2)}s"/>`).join('')}</svg>${rep(2, (i) => `<i class="dt" style="--dl:${(-i * .6).toFixed(1)}s"></i>`)}` },
  { id: 'zd', name: 'Zero-day', kind: 'Breaker · Hit · Once per fight', note: '<0> turns slowly in a halo, bits circling it, and flashes white at the end of each turn.',
    stage: () => `<span class="halo"></span><span class="ring"></span><span class="orb">${rep(6, (i) => { const a = i / 6 * Math.PI * 2; return `<i class="g" style="left:${(Math.cos(a) * 30 - 3).toFixed(0)}px;top:${(Math.sin(a) * 13 - 4).toFixed(0)}px">${'10'[i % 2]}</i>`; })}</span><span class="core"><b class="w">&lt;0&gt;</b></span>` },
];
  return BREWS;
}

// ---- batch 3 ----
function batch3() {
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const gather = (cx, cy, n, chars, r = 26, d = 1.1) => rep(n, (i) => {
  const a = (i / n) * Math.PI * 2 + R(-.3, .3), rr = r * R(.8, 1.2);
  return `<i class="bit g" style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a) * rr).toFixed(0)}px;--y:${(Math.sin(a) * rr * .55).toFixed(0)}px;--d:${d}s;--dl:${(-i * d / n).toFixed(2)}s">${chars[i % chars.length]}</i>`;
});
// a jagged line from (x1,y1) to (x2,y2), built once
const jag = (x1, y1, x2, y2, n = 6) => rep(n + 1, (i) => { const t = i / n, j = i && i < n ? R(-4, 4) : 0; return `${(x1 + (x2 - x1) * t + j * .4).toFixed(1)},${(y1 + (y2 - y1) * t + j).toFixed(1)} `; });
const GLINT = '<svg viewBox="-5 -5 10 10" width="100%" height="100%"><path d="M0-5 .9-.9 5 0 .9.9 0 5-.9.9-5 0-.9-.9z" fill="#e9fffb"/></svg>';
const BOT = (cls) => `<svg class="bot ${cls}" viewBox="0 0 16 22"><path class="ln" d="M5 1H2.5V10H5M11 1H13.5V10H11M6 12L3 18M10 12L13 18"/><circle cx="8" cy="5.5" r="1.9" fill="#e9fffb"/></svg>`;
const BREWS = [
  { id: 'sht', name: 'Shatter', kind: 'Demolitionist · Hit · after its moment', note: 'The ◇ turns, swells and bursts into steel shards, then turns in again.',
    stage: () => `<span class="fl"></span><span class="gem st">◇</span>${rep(8, (i) => { const a = i / 8 * Math.PI * 2; return `<i class="sh st" style="--x:${(Math.cos(a) * R(20, 30)).toFixed(0)}px;--y:${(Math.sin(a) * R(10, 15)).toFixed(0)}px;--r:${R(-300, 300).toFixed(0)}deg">◇</i>`; })}` },
  { id: 'shc', name: 'Shaped Charge', kind: 'Demolitionist · Debuff · 5 cycle cooldown', note: 'A spark runs the fuse into the charge, its == heats white, and it flashes.',
    stage: () => `<span class="fl"></span><span class="chg g">[==]</span><span class="heat w">==</span><span class="fuse"></span><span class="sp"></span>` },
  { id: 'hl', name: 'Hot Loop', kind: 'Overclocker · Hit · 2 cycle cooldown', note: 'The @ spins inside a running ring of light, and Momentum pips light under it one by one.',
    stage: () => `<span class="orb"></span><span class="spin"><b class="at w">@</b></span>${rep(3, (i) => `<span class="pip" style="left:${35.5 + i * 7}px"><i style="--dl:${(-2.1 + i * .7).toFixed(2)}s"></i></span>`)}` },
  { id: 'ovv', name: 'Overvolt', kind: 'Overclocker · Hit · 4 cycle cooldown', note: 'Two terminals hum; a bolt jumps between them, and a moment later jumps again.',
    stage: () => `<span class="tm" style="left:10px"></span><span class="tm" style="left:75px"></span>${rep(4, (i) => { const p = jag(13, 16.5, 77, 16.5, 8); return `<svg class="arc sv" viewBox="0 0 90 34" style="--dl:${[0, .16, .6, .76][i]}s"><polyline class="h" points="${p}"/><polyline class="k" points="${p}"/></svg>`; })}` },
  { id: 'rej', name: 'Reject', kind: 'Warden · Hit · 2 cycle cooldown', note: 'The [X] shoves out, and a shield arc forms in front of it, holds, and fades.',
    stage: () => `<span class="x w">[X]</span><svg class="shd glow" viewBox="0 0 12 28" width="12" height="28" style="position:absolute"><path class="ln" d="M2 2Q10 14 2 26"/></svg>` },
  { id: 'sus', name: 'Suspend', kind: 'Warden · Stun · 4 cycle cooldown', note: 'The pause bars wait over a dial whose light steps round, then halts.',
    stage: () => `<span class="tk">${rep(12, (i) => `<i style="transform:rotate(${i * 30}deg);--dl:${(i < 8 ? (-1.6 + i * .12) : 9).toFixed(2)}s"></i>`)}</span><span class="ps c w">||</span>` },
  { id: 'cks', name: 'Checksum', kind: 'Sysop · Hit · 2 cycle cooldown', note: 'A scan line reads across a row of bits, lighting each, then [ok] lights and a plus rises off it.',
    stage: () => `${rep(8, (i) => { const x = 14 + i * 8.5; return `<span class="cell" style="left:${x}px"><i style="--dl:${(.144 + (x / 86) * .846).toFixed(3)}s"></i></span>`; })}<span class="ok w">[ok]</span><span class="pl g">+</span><span class="scan"></span>` },
  { id: 'rcl', name: 'Reclaim', kind: 'Sysop · Hit · 3 cycle cooldown', note: 'The <+> draws bits in from the edges, swelling with each.',
    stage: () => `${gather(45, 14, 10, '10+', 34, 1.1)}<span class="pk c w">&lt;+&gt;</span>` },
  { id: 'wrm', name: 'Wormable', kind: 'Payload · Burn · 3 cycle cooldown', note: 'The worm wriggles, its body in a wave, crawling back and forth.',
    stage: () => `<span class="body">${['~', '~', '~', 'o'].map((c, i) => `<i class="seg ${i === 3 ? 'w' : 'g'}" style="left:${i * 7}px;--dl:${(-i * .15).toFixed(2)}s">${c}</i>`).join('')}</span>` },
  { id: 'det', name: 'Detonate', kind: 'Payload · Hit · 4 cycle cooldown', note: 'The blast stirs frame to frame, held inside a ring that tightens round it; embers lift off.',
    stage: () => `<span class="ring hold"></span><span class="fr">${[['', '*', ''], [' \\ | / ', '-- # --', ' / | \\ '], ['.  :  .', '- ### -', "'  :  '"]].map((f, i) => `<b class="${i === 1 ? 'w' : 'g'}" style="--dl:${(-.45 + i * .15).toFixed(2)}s">${f.join('\n')}</b>`).join('')}</span>${rep(6, (i) => `<i class="em" style="left:${[33, 57, 38, 52, 30, 60][i]}px;top:${[10, 10, 6, 6, 18, 18][i]}px;--x:${[-5, 5, -3, 3, -7, 7][i]}px;--d:1.2s;--dl:${(-i * .2).toFixed(2)}s"></i>`)}` },
  { id: 'fgp', name: 'Fingerprint', kind: 'Phantom · Hit · 3 cycle cooldown', note: 'Its whorls sit still while a scan line passes down them; at the bottom, the @ at their centre flares.',
    stage: () => `<svg class="glow" viewBox="0 0 34 32" style="position:absolute">${[4, 7.5, 11, 14.5].map((r) => `<path class="wh" d="M${17 - r} 16A${r} ${r * .9} 0 1 1 ${17 + r * .7} ${16 + r * .7}"/>`).join('')}</svg><span class="at w">@</span><span class="scan"></span>` },
  { id: 'nul', name: 'Null Route', kind: 'Phantom · Shield · on you', note: 'Dots come in from the right and vanish into the (/).',
    stage: () => `<span class="ns c w">(/)</span>${rep(4, (i) => `<i class="in" style="left:46px;--dl:${(-i * .35).toFixed(2)}s"></i>`)}` },
  { id: 'fo', name: 'Fan-out', kind: 'Herder · Burn · a helper on every part', note: 'One bot splits into three that fan out, hold, and come back together.',
    stage: () => `${BOT('b1 glow')}${BOT('b2 glow')}${BOT('b0 glow')}` },
  { id: 'noh', name: 'nohup', kind: 'Herder · Hit · 2 cycle cooldown', note: 'The & holds still while a dot circles it on a faint ring, a process left running.',
    stage: () => `<span class="ring"></span><span class="amp"><b class="w">&amp;</b></span><span class="orbit"><i></i></span>` },
  { id: 'snf', name: 'Sniff', kind: 'Hijacker · Hit · 2 cycle cooldown', note: 'Dots flow along a line to its head, which twitches, testing the air.',
    stage: () => `${rep(5, (i) => `<i class="dt" style="left:14px;--dl:${(-i * .2).toFixed(2)}s"></i>`)}<span class="hd w">&gt;</span>` },
  { id: 'rpl', name: 'Replay', kind: 'Hijacker · Hit · 5 cycle cooldown', note: 'A faint << rewinds out of the |>>, then the |>> plays forward with a pulse.',
    stage: () => `${rep(2, (i) => `<i class="rw g" style="--o:${[.55, .25][i]};--dl:${(i * .1).toFixed(1)}s">&lt;&lt;</i>`)}<span class="pl w">|&gt;&gt;</span>` },
];
  return BREWS;
}

// ---- batch 4 ----
function batch4() {
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const gather = (cx, cy, n, chars, r = 26, d = 1.1) => rep(n, (i) => {
  const a = (i / n) * Math.PI * 2 + R(-.3, .3), rr = r * R(.8, 1.2);
  return `<i class="bit g" style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a) * rr).toFixed(0)}px;--y:${(Math.sin(a) * rr * .55).toFixed(0)}px;--d:${d}s;--dl:${(-i * d / n).toFixed(2)}s">${chars[i % chars.length]}</i>`;
});
// a jagged line from (x1,y1) to (x2,y2), built once
const jag = (x1, y1, x2, y2, n = 6) => rep(n + 1, (i) => { const t = i / n, j = i && i < n ? R(-4, 4) : 0; return `${(x1 + (x2 - x1) * t + j * .4).toFixed(1)},${(y1 + (y2 - y1) * t + j).toFixed(1)} `; });
const GLINT = '<svg viewBox="-5 -5 10 10" width="100%" height="100%"><path d="M0-5 .9-.9 5 0 .9.9 0 5-.9.9-5 0-.9-.9z" fill="#e9fffb"/></svg>';
const BOT = (cls) => `<svg class="bot glow ${cls}" viewBox="0 0 16 22"><path class="ln" d="M5 1H2.5V10H5M11 1H13.5V10H11M6 12L3 18M10 12L13 18"/><circle cx="8" cy="5.5" r="1.9" fill="#e9fffb"/></svg>`;
const ARC = (cls) => `<svg class="${cls} glow" viewBox="0 0 12 28" width="12" height="28"><path class="ln" d="M2 2Q10 14 2 26"/></svg>`;
const BREWS = [
  { id: 'fkb', name: 'Fork Bomb', kind: 'Demolitionist · Hit · 4 cycle cooldown', note: 'The :|: forks into three copies side by side, each shedding a steel shard, then folds back into one.',
    stage: () => `<span class="cp">${[[-25, 0], [0, 1], [25, 0]].map(([x, o]) => `<b class="${x ? 'g' : 'w'}" style="--x:${x}px;--o0:${o}">:|:</b>`).join('')}</span>${[20, 45, 70].map((x, i) => `<i class="sh st" style="left:${x}px;--dx:${[-4, 0, 4][i]}px">◇</i>`).join('')}` },
  { id: 'dbf', name: 'Debris Field', kind: 'Demolitionist · Shield · on you', note: 'Steel shards orbit you in an ellipse, brighter as they pass in front.',
    stage: () => `<span class="core c g">·</span>${rep(6, (i) => `<i class="sh st" style="--dl:${(-i * .4).toFixed(1)}s">◇</i>`)}` },
  { id: 'sgf', name: 'Segfault', kind: 'Overclocker · Hit · 3 cycle cooldown', note: 'The 0x0 tears: its halves jump apart in steps, and a white ghost of it flickers to one side.',
    stage: () => `<span class="base g">0x0</span><span class="gh w">0x0</span><span class="tw"><b class="top">0x0</b><b class="bot">0x0</b></span>` },
  { id: 'tth', name: 'Thermal Throttle', kind: 'Overclocker · Hit · 3 cycle cooldown', note: 'The >~> rattles harder as a three-step heat gauge fills under it, one step a Momentum.',
    stage: () => `<span class="ar w">&gt;~&gt;</span>${rep(3, (i) => `<span class="seg" style="left:${33 + i * 9}px"><i style="--dl:${(-2.1 + i * .7).toFixed(2)}s"></i></span>`)}` },
  { id: 'bkh', name: 'Bulkhead', kind: 'Warden · Shield · on you', note: 'Two doors slide shut, the seal between them flashes, and they hold before they part.',
    stage: () => `<span class="seal"></span><span class="dl g">[|</span><span class="dr g">|]</span>` },
  { id: 'blb', name: 'Blowback', kind: 'Warden · Hit · 3 cycle cooldown', note: 'The <~~ coils back, flips round and gusts out, wind streaming off it.',
    stage: () => `<span class="ar w">&lt;~~</span>${rep(3, (i) => `<i class="wl" style="left:${44}px;top:${[9, 16, 23][i]}px;width:${[16, 22, 14][i]}px;--dl:${(i * .05).toFixed(2)}s"></i>`)}` },
  { id: 'hbt', name: 'Heartbeat', kind: 'Sysop · Heal · on you', note: 'The beat runs along ___/\\___, lighting each character in turn, and lifts a plus at the peak.',
    stage: () => { const t = '___/\\___'; return [...t].map((c, i) => `<i class="ch g" style="left:${21 + i * 7.2}px">${c}</i><i class="on w" style="left:${21 + i * 7.2}px;--dl:${(i * 1.4 * .09).toFixed(3)}s">${c}</i>`).join('') + '<span class="pl w">+</span>'; } },
  { id: 'scb', name: 'Scrub', kind: 'Sysop · Heal · on you', note: 'The ~~~ scrubs back and forth, the grime fading where it passes, pluses popping off it.',
    stage: () => `${rep(10, (i) => { const x = 12 + i * 7; return `<i class="gr" style="left:${x}px;top:${[8, 22, 14, 26, 10, 20, 7, 24, 15, 11][i]}px;--dl:${(-(1 - (x - 10) / 66) * 1.6).toFixed(2)}s"></i>`; })}<span class="br w">~~~</span>${rep(3, (i) => `<i class="pl g" style="left:${[20, 46, 66][i]}px;top:8px;--dl:${(-i * .5).toFixed(1)}s">+</i>`)}` },
  { id: 'fuz', name: 'Fuzz', kind: 'Payload · Burn · 4 cycle cooldown', note: 'Three slots cycle through junk at their own rates; the middle one locks on ! and holds.',
    stage: () => `${[32, 41, 50].map((x, s) => `<span class="sl${s === 1 ? ' mid' : ''}" style="left:${x}px">${['?!#%', '!?&$', '?%@!'][s].split('').map((c, i) => `<i class="${i % 2 ? 'g' : 'w'}" style="--d:${[.36, .48, .44][s]}s;--dl:${(-i * [.09, .12, .11][s]).toFixed(2)}s">${c}</i>`).join('')}</span>`).join('')}<span class="lock w">!</span>` },
  { id: 'imp', name: 'Implant', kind: 'Payload · Burn · once per fight', note: 'The [:] drops onto the surface and pushes in, the surface rippling; roots spread from where it went in, and pulses run down them to the tips.',
    stage: () => `<span class="sc"><span class="surf"></span>${[['M45 15L40 20L34 26M40 20L38.5 24', 0], ['M45 15V28', .04], ['M45 15L50 20L56 26M50 20L51.5 24', .08]].map(([d, t]) => `<svg class="rt glow" viewBox="0 0 90 34" width="90" height="34" style="--dl:${t}s"><path class="ln" style="stroke-width:1.1" d="${d}"/></svg>`).join('')}${[[34, 26, 'b4-rootL'], [45, 28, 'b4-rootC'], [56, 26, 'b4-rootR']].map(([x, y, k], i) => `<i class="tip" style="left:${x - 1.5}px;top:${y - 1.5}px;--dl:${(i * .04).toFixed(2)}s"></i><i class="pu" style="--k:${k};--dl:${(i * .04).toFixed(2)}s"></i>`).join('')}<span class="clip"><span class="pc w">[:]</span></span>${[-12, 12].map((x) => `<i class="rip" style="left:43px;--x:${x}px"></i>`).join('')}</span>` },
  { id: 'opn', name: 'Opening', kind: 'Phantom · Hit · after a miss', note: 'A gap opens ahead, and the arrow lines up on it, its tip glinting.',
    stage: () => `<span class="gl"></span><span class="gr2"></span><span class="ar g">──────&gt;&gt;</span><span class="tg">${GLINT}</span>` },
  { id: 'bks', name: 'Backstab', kind: 'Phantom · Hit · 2 cycle cooldown', note: 'The dagger creeps in faint, then a glint runs its blade and it sharpens.',
    stage: () => `<span class="dg w">-|==&gt;</span><span class="run"></span>` },
  { id: 'ksw', name: 'Kill Switch', kind: 'Herder · Hit · 3 cycle cooldown', note: 'The ! in its [ ] blinks faster and faster, then flashes and a ring goes out: every helper cashes in at once.',
    stage: () => `<span class="fl"></span><span class="ring"></span><span class="br w">[ ]</span><span class="ex w">!</span>` },
  { id: 'lds', name: 'Load Shed', kind: 'Herder · Shield · on you', note: 'Two bots step in side by side, and a shield arc forms in front of them.',
    stage: () => `${BOT('b1')}${BOT('b2')}${ARC('shd')}` },
  { id: 'sak', name: 'Spoofed ACK', kind: 'Hijacker · Stun · 5 cycle cooldown', note: 'A ghost ACK slides in and settles onto the real one, which flashes.',
    stage: () => `<span class="ak w">ACK</span><span class="gh g">ACK</span>` },
  { id: 'hij', name: 'Hijack', kind: 'Hijacker · Stun · 6 cycle cooldown', note: 'The brackets close on a red !, and it turns teal: the tell is yours.',
    stage: () => `<span class="bl g">&gt;[</span><span class="br g">]&lt;</span><span class="t red">!</span><span class="t mine w">!</span>` },
];
  return BREWS;
}

// ---- batch 5 ----
function batch5() {
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const gather = (cx, cy, n, chars, r = 26, d = 1.1) => rep(n, (i) => {
  const a = (i / n) * Math.PI * 2 + R(-.3, .3), rr = r * R(.8, 1.2);
  return `<i class="bit g" style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a) * rr).toFixed(0)}px;--y:${(Math.sin(a) * rr * .55).toFixed(0)}px;--d:${d}s;--dl:${(-i * d / n).toFixed(2)}s">${chars[i % chars.length]}</i>`;
});
// a jagged line from (x1,y1) to (x2,y2), built once
const jag = (x1, y1, x2, y2, n = 6) => rep(n + 1, (i) => { const t = i / n, j = i && i < n ? R(-4, 4) : 0; return `${(x1 + (x2 - x1) * t + j * .4).toFixed(1)},${(y1 + (y2 - y1) * t + j).toFixed(1)} `; });
const GLINT = '<svg viewBox="-5 -5 10 10" width="100%" height="100%"><path d="M0-5 .9-.9 5 0 .9.9 0 5-.9.9-5 0-.9-.9z" fill="#e9fffb"/></svg>';
const cg = (t, cls = 'w', extra = '') => `<span class="cg ${extra}"><b class="${cls}">${t}</b></span>`;
const row = (t, x0, cls, w = 7.2) => [...t].map((c, i) => `<i class="${cls}" style="left:${(x0 + i * w).toFixed(1)}px">${c === ' ' ? '&nbsp;' : c}</i>`).join('');
const BREWS = [
  { id: 'bkf', name: 'Backfire', kind: 'Demolitionist · Hit · 4 cycle cooldown', note: 'The (*) burns hot; on each kick it recoils and sparks shoot out the back of it.',
    stage: () => `<span class="kick" style="position:absolute;inset:0">${cg('( )', 'g')}<span class="hot"><b class="w">*</b></span></span>${rep(4, (i) => `<i class="sp dot" style="--x:${-R(12, 20).toFixed(0)}px;--y:${[-7, -2, 3, 8][i]}px"></i>`)}` },
  { id: 'lgb', name: 'Logic Bomb', kind: 'Demolitionist · Hit · 5 cycle cooldown', note: 'Inside its braces it counts down 3, 2, 1, then {!} flashes.',
    stage: () => `<span class="fl"></span>${cg('{ }', 'g br')}<span class="n">${['3', '2', '1', '!'].map((c, i) => `<b class="w" style="--dl:${(-2.4 + i * .6).toFixed(1)}s">${c}</b>`).join('')}</span>` },
  { id: 'tbb', name: 'Turbo Boost', kind: 'Overclocker · Buff · 15 cycle cooldown', note: 'The >>>> chases left to right, light running through it.',
    stage: () => [...'>>>>'].map((c, i) => `<i class="ch w" style="left:${(30.6 + i * 7.2).toFixed(1)}px;--dl:${(-.9 + i * .14).toFixed(2)}s">&gt;</i>`).join('') },
  { id: 'vnt', name: 'Vent', kind: 'Overclocker · Heal · 5 cycle cooldown', note: 'On its side: steam blows out of an upright grate to the right in three jets.',
    stage: () => `<span class="grc"><b class="g">[===]</b></span>${[9, 15, 21].map((y, c) => rep(2, (i) => `<i class="st g" style="left:39px;top:${y - 2}px;--y:${R(-2, 2).toFixed(1)}px;--dl:${(-c * .45 - i * .7).toFixed(2)}s">~</i>`)).join('')}` },
  { id: 'hdn', name: 'Harden', kind: 'Warden · Shield · on you', note: 'A steel ◆ sets, a glint passing over it, and settles hard.',
    stage: () => `${cg('◆', 'st')}<span class="gl">${GLINT}</span>` },
  { id: 'qtn', name: 'Quarantine', kind: 'Warden · Stun · 6 cycle cooldown', note: 'Wide brackets close round a red threat, which dims once it\'s inside them.',
    stage: () => `<span class="th"></span><span class="bl g">[</span><span class="br g">]</span>` },
  { id: 'mlc', name: 'Multicast', kind: 'Sysop · Heal · 4 cycle cooldown', note: 'The + sends three pluses out, left, up and right.',
    stage: () => `${cg('+', 'w', 'c')}<span class="out">${[[-22, 0], [0, -11], [22, 0]].map(([x, y]) => `<b class="g" style="--x:${x}px;--y:${y}px">+</b>`).join('')}</span>` },
  { id: 'rlb', name: 'Rollback', kind: 'Sysop · Heal · 6 cycle cooldown', note: 'The << sits inside an arrow that turns backwards round it.',
    stage: () => `<svg class="arr glow" viewBox="-14 -14 28 28"><path class="ln" d="M-11.3 3.5A11.8 11.8 0 1 1 -3.5 11.3"/><path class="ln" d="M-14.5 1.5L-11.3 3.5L-9.5 0"/></svg>${cg('&lt;&lt;')}` },
  { id: 'skm', name: 'Skim', kind: 'Payload · Burn · 3 cycle cooldown', note: '1s and 0s are drawn in from the right into a + that swells with them.',
    stage: () => `${rep(4, (i) => { const x = 62 + (i % 2) * 6, y = [8, 20, 13, 24][i]; return `<i class="bt g" style="left:${x}px;top:${y}px;--x:${36 - x - 2}px;--y:${17 - y - 4}px;--dl:${(-i * .3).toFixed(2)}s">${'10'[i % 2]}</i>`; })}<span class="pl"><b class="w">+</b></span>` },
  { id: 'plm', name: 'Polymorph', kind: 'Payload · Burn · 3 cycle cooldown', note: 'It turns o, O, 0, @ and round again, a ring breathing round it.',
    stage: () => `<span class="ring"></span>${['o', 'O', '0', '@'].map((c, i) => cg(c, 'w').replace('<b ', `<b style="--dl:${(-.56 + i * .14).toFixed(2)}s" `)).join('')}` },
  { id: 'sdc', name: 'Side Channel', kind: 'Phantom · Hit · 2 cycle cooldown', note: 'A dot slips round under a steel ◆ along a dotted channel, and out the far side.',
    stage: () => `<svg viewBox="0 0 90 34" width="90" height="34" style="position:absolute"><path class="ch" d="M22 14Q30 27 45 27Q60 27 68 14"/></svg><span class="cg" style="top:12px"><b class="st">◆</b></span><i class="dot"></i>` },
  { id: 'shc2', name: 'Shadow Copy', kind: 'Phantom · Shield · on you', note: '[o] sends a ghost of itself out to one side, holds it there, and takes it back.',
    stage: () => `<span class="gh g">[o]</span><span class="me w">[o]</span>` },
  { id: 'frk', name: 'Fork', kind: 'Herder · Buff · 6 cycle cooldown', note: 'Pulses run down the stem of -< and out along both tines.',
    stage: () => `${cg('-&lt;', 'g')}<i class="dot p1"></i><i class="dot p2"></i>` },
  { id: 'msh', name: 'Mesh', kind: 'Herder · Buff · 8 cycle cooldown', note: 'A pulse runs -+-+-+- lighting each node, then the whole mesh flashes.',
    stage: () => { const t = '-+-+-+-', x0 = 45 - t.length * 3.6; return row(t, x0, 'ch g') + [...t].map((c, i) => `<i class="on w" style="left:${(x0 + i * 7.2).toFixed(1)}px;--dl:${(i * 1.8 * .08).toFixed(2)}s">${c}</i>`).join('') + row(t, x0, 'all w'); } },
  { id: 'jam', name: 'Jam', kind: 'Hijacker · Hit · 2 cycle cooldown', note: 'A ~~~ signal comes in and breaks up on the ###.',
    stage: () => `<span class="sig g">~~~</span><span class="wl w">###</span>${rep(5, (i) => `<i class="bit" style="--x:${R(-10, -2).toFixed(0)}px;--y:${[-9, -4, 0, 4, 9][i]}px"></i>`)}` },
  { id: 'bar', name: 'Barrier', kind: 'Hijacker · Shield · on a part', note: 'A helper glows and splits into [= and =], which open out into a shield.',
    stage: () => `<span class="hp"></span><span class="cg"><b class="g" style="--x:-12px">[=</b></span><span class="cg"><b class="g" style="--x:12px">=]</b></span>` },
];
  return BREWS;
}

// ---- batch 6 ----
function batch6() {
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const gather = (cx, cy, n, chars, r = 26, d = 1.1) => rep(n, (i) => {
  const a = (i / n) * Math.PI * 2 + R(-.3, .3), rr = r * R(.8, 1.2);
  return `<i class="bit g" style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a) * rr).toFixed(0)}px;--y:${(Math.sin(a) * rr * .55).toFixed(0)}px;--d:${d}s;--dl:${(-i * d / n).toFixed(2)}s">${chars[i % chars.length]}</i>`;
});
// a jagged line from (x1,y1) to (x2,y2), built once
const jag = (x1, y1, x2, y2, n = 6) => rep(n + 1, (i) => { const t = i / n, j = i && i < n ? R(-4, 4) : 0; return `${(x1 + (x2 - x1) * t + j * .4).toFixed(1)},${(y1 + (y2 - y1) * t + j).toFixed(1)} `; });
const GLINT = '<svg viewBox="-5 -5 10 10" width="100%" height="100%"><path d="M0-5 .9-.9 5 0 .9.9 0 5-.9.9-5 0-.9-.9z" fill="#e9fffb"/></svg>';
const cg = (t, cls = 'w', extra = '') => `<span class="cg ${extra}"><b class="${cls}">${t}</b></span>`;
const CW = { 11: 6.6, 12: 7.2, 13: 7.8, 14: 8.4, 15: 9 };
// a row of characters centred on x 45, each its own span: [html, i, x]
const chars = (t, size, f) => { const w = CW[size], x0 = 45 - t.length * w / 2; return [...t].map((c, i) => f(c === ' ' ? '&nbsp;' : c.replace('<', '&lt;').replace('>', '&gt;'), i, +(x0 + i * w).toFixed(1))).join(''); };
const BREWS = [
  { id: 'rmr', name: 'rm -rf', kind: 'Demolitionist · Buff · 10 cycle cooldown', note: 'The command types itself out, holds, and then each character drops away.',
    stage: () => chars('rm -rf', 12, (c, i, x) => `<i class="k m12 w" style="left:${x}px;--dl:${(-2.6 + i * .1).toFixed(2)}s">${c}</i>`) },
  { id: 'chr', name: 'Chain Reaction', kind: 'Demolitionist · Hit · 5 cycle cooldown', note: 'Each o in o-o-o pops in turn down the chain, a ring off each.',
    stage: () => chars('o-o-o', 12, (c, i, x) => `<i class="ch m12 g" style="left:${x}px">${c}</i>` + (c === 'o' ? `<i class="o m12 w" style="left:${x}px;--dl:${(i * .15).toFixed(2)}s">o</i><i class="rg" style="left:${(x + 3.6 - 6).toFixed(1)}px;top:11px;--dl:${(i * .15).toFixed(2)}s"></i>` : '')) },
  { id: 'sts', name: 'Stack Smash', kind: 'Overclocker · Hit · 3 cycle cooldown', note: 'Three [=] stacked; the top one lifts and slams down, the stack jolting and chips flying.',
    stage: () => `<span class="sc"><span class="base" style="position:absolute;inset:0"><span class="blk" style="top:19px"><b class="g">[=]</b></span><span class="blk" style="top:28px"><b class="g">[=]</b></span></span><span class="top" style="position:absolute;inset:0"><span class="blk" style="top:10px"><b class="w">[=]</b></span></span>${rep(4, (i) => `<i class="sp" style="--x:${[-12, -8, 8, 12][i]}px;--y:${[-3, 2, 2, -3][i]}px"></i>`)}</span>` },
  { id: 'fij', name: 'Fault Injection', kind: 'Overclocker · Hit · 10 cycle cooldown', note: 'The x on the shaft glitches: it flickers and jumps, and pixels spring off it.',
    stage: () => `${chars('──', 12, (c, i, x) => `<i class="m12 g" style="left:${(x - 14.4).toFixed(1)}px;top:11px">${c}</i>`)}${chars('──>', 12, (c, i, x) => `<i class="m12 g" style="left:${(x + 18).toFixed(1)}px;top:11px">${c}</i>`)}<span class="x"><b class="w">x</b></span>${rep(4, (i) => `<i class="px" style="left:${[42, 48, 44, 47][i]}px;top:${[8, 9, 24, 25][i]}px;--dl:${(-i * .05).toFixed(2)}s"></i>`)}` },
  { id: 'thr2', name: 'Throttle', kind: 'Warden · Debuff · 4 cycle cooldown', note: 'The X in =[X]= turns like a valve, a quarter turn at a time.',
    stage: () => `<span class="cg m13" style="left:34px"><b class="g">=[</b></span><span class="cg m13" style="left:56px"><b class="g">]=</b></span><svg class="vx glow" viewBox="-3.5 -3.5 7 7"><path d="M-2.4-2.4L2.4 2.4M-2.4 2.4L2.4-2.4"/></svg>` },
  { id: 'ckb', name: 'Circuit Breaker', kind: 'Warden · Shield · on you', note: 'The -/ - snaps shut to --- and open again, a spark across the gap each time.',
    stage: () => `<span class="op"><b class="g open">-/ -</b><b class="g shut">----</b></span><span class="sp"></span>` },
  { id: 'mwn', name: 'Maintenance Window', kind: 'Sysop · Buff · 12 cycle cooldown', note: 'The pane in |=| slides up, pluses rise out of it, and it slides shut.',
    stage: () => `<span class="fr"><b class="g">| |</b></span><span class="pn"><b class="w">=</b></span>${rep(1, (i) => `<i class="pl g" style="left:43px;--dl:${(i * .2).toFixed(1)}s">+</i>`)}` },
  { id: 'rvk', name: 'Revoke', kind: 'Sysop · Hit · 4 cycle cooldown', note: 'The X stamps down on -X-, and drips fall from it.',
    stage: () => `${chars('- -', 14, (c, i, x) => `<i class="m15 g" style="left:${x}px;top:8px;font-size:14px">${c}</i>`)}<span class="x"><b class="w">X</b></span>${rep(3, (i) => `<i class="dr" style="left:${42 + i * 3}px;top:21px;--dl:${(i * .12).toFixed(2)}s"></i>`)}` },
  { id: 'lgt', name: 'Logic Trap', kind: 'Payload · Shield · on you', note: 'The [?] waits, its ? rocking from side to side.',
    stage: () => `${cg('[ ]', 'g', 'm15')}<span class="q"><b class="w">?</b></span>` },
  { id: 'prp', name: 'Propagate', kind: 'Payload · Utility · 5 cycle cooldown', note: 'The ~ hops copies of itself out to the left and the right.',
    stage: () => `<span class="src"><b class="w">~</b></span>${[-22, 22].map((x, i) => `<span class="hop" style="--x:${x}px;--dl:${(i * .1).toFixed(1)}s"><b class="g">~</b></span>`).join('')}` },
  { id: 'rtk', name: 'Rotate Keys', kind: 'Phantom · Shield · on you', note: 'The <-> turns a half turn, holds, and turns again.',
    stage: () => `<span class="k"><b class="w">&lt;-&gt;</b></span>` },
  { id: 'lgw', name: 'Log Wipe', kind: 'Phantom · Buff · 6 cycle cooldown', note: 'The #### is wiped from the right, one at a time, then writes back in.',
    stage: () => chars('####', 13, (c, i, x) => `<i class="h m13 w" style="left:${x}px;--dl:${(-(3 - i) * .2).toFixed(2)}s">#</i>`) },
  { id: 'gc', name: 'Garbage Collect', kind: 'Herder · Hit · 3 cycle cooldown', note: 'Junk falls into [x] from above, and its x flashes as it takes each piece.',
    stage: () => `<span class="bin"><b class="g">[ ]</b></span><span class="bin"><b class="g" style="opacity:.6">&nbsp;x&nbsp;</b></span><span class="x"><b class="w">&nbsp;x&nbsp;</b></span>${rep(3, (i) => `<i class="jk" style="left:${[36, 45, 52][i]}px;--x:${[6, 0, -6][i]}px;--dl:${(-i * .4).toFixed(1)}s">${'.,\''[i]}</i>`)}` },
  { id: 'mlo', name: 'malloc', kind: 'Herder · Buff · 5 cycle cooldown', note: 'The [+] grows to [++] and [+++], making room, then frees back.',
    stage: () => `<span class="s">${['[+]', '[++]', '[+++]'].map((t, i) => `<b class="w" style="--dl:${(-2.1 + i * .7).toFixed(1)}s">${t}</b>`).join('')}</span>` },
  { id: 'cps', name: 'Cache Poison', kind: 'Hijacker · Debuff · 4 cycle cooldown', note: 'The x_x, and drips falling off it.',
    stage: () => `${cg('x_x', 'w', 'm13')}${rep(3, (i) => `<i class="dr" style="left:${[38.5, 45, 51.5][i]}px;top:21px;--dl:${(-i * .43).toFixed(2)}s"></i>`)}` },
  { id: 'tko', name: 'Takeover', kind: 'Hijacker · Stun · 12 cycle cooldown', note: 'The <@> turns its brackets round to >@<, and the @ turns slowly.',
    stage: () => `<span class="bl" style="left:32px"><b class="g">&lt;</b></span><span class="at"><b class="w">@</b></span><span class="br" style="left:58px"><b class="g">&gt;</b></span>` },
];
  return BREWS;
}

// ---- batch 7 ----
function batch7() {
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const gather = (cx, cy, n, chars, r = 26, d = 1.1) => rep(n, (i) => {
  const a = (i / n) * Math.PI * 2 + R(-.3, .3), rr = r * R(.8, 1.2);
  return `<i class="bit g" style="left:${cx}px;top:${cy}px;--x:${(Math.cos(a) * rr).toFixed(0)}px;--y:${(Math.sin(a) * rr * .55).toFixed(0)}px;--d:${d}s;--dl:${(-i * d / n).toFixed(2)}s">${chars[i % chars.length]}</i>`;
});
// a jagged line from (x1,y1) to (x2,y2), built once
const jag = (x1, y1, x2, y2, n = 6) => rep(n + 1, (i) => { const t = i / n, j = i && i < n ? R(-4, 4) : 0; return `${(x1 + (x2 - x1) * t + j * .4).toFixed(1)},${(y1 + (y2 - y1) * t + j).toFixed(1)} `; });
const GLINT = '<svg viewBox="-5 -5 10 10" width="100%" height="100%"><path d="M0-5 .9-.9 5 0 .9.9 0 5-.9.9-5 0-.9-.9z" fill="#e9fffb"/></svg>';
const W = (size) => size * .6;
// a glyph in its own box, centred on (x, y): it turns on its own centre
const gb = (t, x, y, size, cls = 'w', extra = '', style = '') => { const w = W(size) * [...t].length; return `<b class="gb ${cls} ${extra}" style="left:${(x - w / 2).toFixed(2)}px;top:${(y - size / 2).toFixed(2)}px;width:${w.toFixed(2)}px;height:${size}px;font:700 ${size}px/${size}px var(--mono);${style}">${t}</b>`; };
// a row of glyphs, each its own box, centred on x
const row = (t, x, y, size, f) => { const w = W(size), x0 = x - [...t].length * w / 2; return [...t].map((c, i) => f(c, x0 + w * (i + .5), i)).join(''); };
const BOT = (cls, style = '') => `<svg class="bot glow ${cls}" viewBox="0 0 16 22" style="${style}"><path d="M5 1H2.5V10H5M11 1H13.5V10H11M6 12L3 18M10 12L13 18"/><circle cx="8" cy="5.5" r="1.9" fill="#e9fffb"/></svg>`;
const esc = (c) => (c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === ' ' ? ' ' : c);
const BREWS = [
  { id: 'btr', name: 'Bit Rot', kind: 'Demolitionist · Debuff · 5 cycle cooldown', note: 'The %#% decays a character at a time, and drips fall off it.',
    stage: () => row('%#%', 45, 15, 14, (c, x, i) => gb(c, x, 15, 14, 'w ok', '', `--dl:${(-i * .8).toFixed(1)}s`) + gb(['.', ':', ','][i], x, 15, 14, 'g rt', '', `--dl:${(-i * .8).toFixed(1)}s`)) + rep(2, (i) => `<i class="dr" style="left:${[40, 49][i]}px;top:22px;--dl:${(-i * .7).toFixed(1)}s"></i>`) },
  { id: 'sdo', name: 'Sudo', kind: 'Overclocker · Buff · 8 cycle cooldown', note: 'The $ prompt flips into a root #, with a flash, and the steel ◆ either side turn to ghosts while it holds: your hits ignore them.',
    stage: () => `<span class="fl"></span>${gb('◆', 29, 17, 10, 'st gem')}${gb('◆', 61, 17, 10, 'st gem')}${gb('$', 45, 17, 15, 'g usr')}${gb('#', 45, 17, 15, 'w root')}` },
  { id: 'dmz', name: 'DMZ', kind: 'Warden · Shield · on you', note: 'The |: and :| stand apart round the zone, their dots lighting in turn like a fence.',
    stage: () => gb('|', 30, 17, 16, 'w') + gb('|', 60, 17, 16, 'w') + [[35, 13], [35, 21], [55, 21], [55, 13]].map(([x, y], i) => `<i class="dt" style="left:${x}px;top:${y}px;--dl:${(-1.6 + i * .4).toFixed(1)}s"></i>`).join('') },
  { id: 'hpt', name: 'Honeypot', kind: 'Warden · Shield · on you', note: 'A drop falls into the pot, and the pot glows a moment.',
    stage: () => `<span class="in"></span><span class="dp"></span>${gb('(\\_/)', 45, 20, 12, 'g')}` },
  { id: 'fov', name: 'Failover', kind: 'Warden · Hit · 5 cycle cooldown', note: 'The << fades as a second << slides in from the right and takes its place.',
    stage: () => gb('&lt;&lt;', 45, 17, 14, 'g a').replace('width:', 'width:') + gb('&lt;&lt;', 45, 17, 14, 'w b') },
  { id: 'hsb', name: 'Hot Standby', kind: 'Sysop · Shield · once per fight', note: 'The [1] breathes, warm, waiting.',
    stage: () => gb('[', 37, 17, 15, 'g') + gb('1', 45, 17, 15, 'w one') + gb(']', 53, 17, 15, 'g') },
  { id: 'rbl', name: 'Rebalance', kind: 'Sysop · Heal · 6 cycle cooldown', note: 'The two bars of = = bob against each other, then level, a line of light along them.',
    stage: () => gb('=', 38, 17, 15, 'w l') + gb('=', 52, 17, 15, 'w r') + `<span class="lvl" style="left:32px;top:17px"></span>` },
  { id: 'ths', name: 'Thrash', kind: 'Payload · Debuff · 5 cycle cooldown', note: 'The @@ spin against each other.',
    stage: () => gb('@', 38, 17, 14, 'w p') + gb('@', 52, 17, 14, 'g q') },
  { id: 'obk', name: 'Outbreak', kind: 'Payload · Burn · 10 cycle cooldown', note: 'The * bursts copies of itself outward in six directions.',
    stage: () => gb('*', 45, 18, 15, 'w c') + rep(6, (i) => { const a = i / 6 * Math.PI * 2 + .5; return gb('*', 45, 18, 9, 'g o', '', `--x:${(Math.cos(a) * 20).toFixed(0)}px;--y:${(Math.sin(a) * 11).toFixed(0)}px`); }) },
  { id: 'irq', name: 'IRQ Storm', kind: 'Payload · Hit · 4 cycle cooldown', note: '!s strike here and there, quick, one after another.',
    stage: () => [[30, 12], [52, 22], [41, 17], [60, 11], [36, 24], [48, 9]].map(([x, y], i) => gb('!', x, y, 12, i % 2 ? 'g s' : 'w s', '', `--dl:${(-i * .2).toFixed(1)}s`)).join('') },
  { id: 'unm', name: 'Unmask', kind: 'Phantom · Hit · 4 cycle cooldown', note: 'The braces of {o.o} slide off, the eyes blink open, and the braces close back.',
    stage: () => gb('{', 32, 17, 14, 'g bl') + gb('o.o', 45, 17, 13, 'w eyes') + gb('}', 58, 17, 14, 'g br') },
  { id: 'vns', name: 'Vanish', kind: 'Phantom · Shield · 12 cycle cooldown', note: 'The . . . fades out a dot at a time, then comes back.',
    stage: () => [36, 45, 54].map((x, i) => gb('.', x, 15, 16, 'w d', '', `--dl:${(i * .67).toFixed(2)}s`)).join('') },
  { id: 'crt', name: 'Crontab', kind: 'Herder · Burn · once per fight', note: 'A bot with a clock on its head, the hand ticking round.',
    stage: () => `${BOT('')}<span class="clk"></span><span class="hand"></span>` },
  { id: 'oom', name: 'OOM Kill', kind: 'Herder · Heal · 6 cycle cooldown', note: 'Three x turn to + one by one, and the pluses rise.',
    stage: () => [35, 45, 55].map((x, i) => gb('x', x, 19, 12, 'g x', '', `--dl:${(-2.1 + i * .3).toFixed(1)}s`) + gb('+', x, 19, 12, 'w p', '', `--dl:${(-2.1 + i * .3).toFixed(1)}s`)).join('') },
  { id: 'cst', name: 'Cron Storm', kind: 'Herder · Hit · 6 cycle cooldown', note: 'Three @ in a row, each pulsing twice in quick turn.',
    stage: () => [33, 45, 57].map((x, i) => gb('@', x, 17, 12, 'w a', '', `--dl:${(i * .25).toFixed(2)}s`)).join('') },
  { id: 'ecc', name: 'Echo Cancel', kind: 'Hijacker · Hit · 4 cycle cooldown', note: '))) come in from the left and ((( from the right; they meet in the middle and cancel in a flash.',
    stage: () => `<span class="fl"></span>${rep(2, (i) => gb(')', 22, 17, 14, 'g w', '', `--x:21px;--dl:${(-i * .2).toFixed(1)}s`) + gb('(', 68, 17, 14, 'g w', '', `--x:-21px;--dl:${(-i * .2).toFixed(1)}s`))}` },
  { id: 'rrt', name: 'Reroute', kind: 'Hijacker · Utility · 4 cycle cooldown', note: 'Two bots walk toward one point, then start again.',
    stage: () => `${BOT('', 'left:22px')}${BOT('', 'left:37px;animation-delay:-.15s')}<span class="tg"></span>` },
  { id: 'bkh2', name: 'Blackhole', kind: 'Hijacker · Stun · 6 cycle cooldown', note: 'Bits spiral into the (O), which pulls in and pulses.',
    stage: () => `<span class="sw">${gather(0, -4, 6, '10', 26, 1.2)}</span>${gb('(O)', 45, 17, 15, 'w o')}` },
];
  return BREWS;
}

// ---- batch 8 ----
function batch8() {
  return [{ id: 'brc', name: 'Brace', stage: () => `<b class="bl g">{</b><b class="br g">}</b><i class="sp" style="left:30px;--x:-14px"></i><i class="sp" style="left:58px;--x:14px"></i>` }];
}

// [ability id, or spike:<its class's word>; batch; the brew's key in its batch]
const MAP = [["spike:bash",1,"bash"],["overload",1,"ovl"],["crack",1,"crk"],["thermal-runaway",1,"thr"],["spike:ban",1,"ban"],["firewall",1,"fw"],["patch",1,"pat"],["spike:poke",1,"pok"],["hook",1,"hk"],["spike:ping",1,"png"],["deploy",1,"dep"],["sigint",1,"sig"],["flood",2,"fld"],["exploit",2,"xpl"],["rate-limit",2,"rlm"],["purge",2,"pur"],["retaliate",2,"ret"],["inject",2,"inj"],["backdoor",2,"bkd"],["keepalive",2,"kpa"],["tag",2,"tag"],["spawn",2,"spn"],["botnet",2,"bn"],["zero-day",2,"zd"],["shatter",3,"sht"],["shaped-charge",3,"shc"],["hot-loop",3,"hl"],["overvolt",3,"ovv"],["reject",3,"rej"],["suspend",3,"sus"],["checksum",3,"cks"],["reclaim",3,"rcl"],["wormable",3,"wrm"],["detonate",3,"det"],["fingerprint",3,"fgp"],["null-route",3,"nul"],["fan-out",3,"fo"],["nohup",3,"noh"],["sniff",3,"snf"],["replay",3,"rpl"],["fork-bomb",4,"fkb"],["debris-field",4,"dbf"],["segfault",4,"sgf"],["thermal-throttle",4,"tth"],["bulkhead",4,"bkh"],["blowback",4,"blb"],["heartbeat",4,"hbt"],["scrub",4,"scb"],["fuzz",4,"fuz"],["implant",4,"imp"],["opening",4,"opn"],["backstab",4,"bks"],["kill-switch",4,"ksw"],["load-shed",4,"lds"],["spoofed-ack",4,"sak"],["hijack",4,"hij"],["backfire",5,"bkf"],["logic-bomb",5,"lgb"],["turbo-boost",5,"tbb"],["vent",5,"vnt"],["harden",5,"hdn"],["quarantine",5,"qtn"],["multicast",5,"mlc"],["rollback",5,"rlb"],["skim",5,"skm"],["polymorph",5,"plm"],["side-channel",5,"sdc"],["shadow-copy",5,"shc2"],["fork",5,"frk"],["mesh",5,"msh"],["jam",5,"jam"],["barrier",5,"bar"],["rm-rf",6,"rmr"],["chain-reaction",6,"chr"],["stack-smash",6,"sts"],["fault-injection",6,"fij"],["throttle",6,"thr2"],["circuit-breaker",6,"ckb"],["maintenance-window",6,"mwn"],["revoke",6,"rvk"],["logic-trap",6,"lgt"],["propagate",6,"prp"],["rotate-keys",6,"rtk"],["log-wipe",6,"lgw"],["garbage-collect",6,"gc"],["malloc",6,"mlo"],["cache-poison",6,"cps"],["takeover",6,"tko"],["bit-rot",7,"btr"],["sudo",7,"sdo"],["dmz",7,"dmz"],["honeypot",7,"hpt"],["failover",7,"fov"],["hot-standby",7,"hsb"],["rebalance",7,"rbl"],["thrash",7,"ths"],["outbreak",7,"obk"],["irq-storm",7,"irq"],["unmask",7,"unm"],["vanish",7,"vns"],["crontab",7,"crt"],["oom-kill",7,"oom"],["cron-storm",7,"cst"],["echo-cancel",7,"ecc"],["reroute",7,"rrt"],["blackhole",7,"bkh2"],["brace",8,"brc"]];
const BATCHES = [batch1(), batch2(), batch3(), batch4(), batch5(), batch6(), batch7(), batch8()];
const ENTRY = new Map(MAP.map(([id, b, key]) => [id, BATCHES[b - 1].find((e) => e.id === key)]));
export const brewKey = (id, word = 'bash') => (id === 'spike' ? `spike:${word}` : id);
export const hasBrew = (id, word) => ENTRY.has(brewKey(id, word));
const cache = new Map();
// The brew's markup for an ability ('' for one without): its classes bw-*, built once.
export function brewMarkup(id, word) {
  const key = brewKey(id, word);
  if (cache.has(key)) return cache.get(key);
  const e = ENTRY.get(key);
  if (!e) return '';
  rand = seed(key);
  const inner = e.stage().replace(/class="([^"]*)"/g, (m, c) => `class="${c.split(/\s+/).filter(Boolean).map((t) => 'bw-' + t).join(' ')}"`);
  rand = Math.random;
  const html = `<span class="bw-stage bw-${e.id}" aria-hidden="true">${inner}</span>`;
  cache.set(key, html);
  return html;
}
