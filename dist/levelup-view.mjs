// The level-up (GAME_RULES.md "Levels"): a firmware update flashed on the screen. A compact panel under the top bar
// (over the prompt on a phone): an amber kicker strip, the level in big phosphor digits (the old level under it, dim,
// until the flash locks) beside the flash's progress line, then [ OK ] per unlock as the flash finishes, the next level that brings something, and Continue (Enter).
// It lists what the level brings on every track: each gain of the level, the power line, the server's Integrity and the
// next level. Each row's detail is its tooltip (Name: sentence), never on the row. Pure markup builders: no DOM
// (levelup-ui.mjs puts it on the page).
import { ABILITIES, ARCHETYPES, SUBS, FLOORS, CANTRIPS, CONFIG, own } from './data.mjs';
import { kitTalent, specRule } from './combat.mjs';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const andList = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] || '');
const basesTip = (names) => `Protocol bases: ${andList(names)} ${names.length === 1 ? 'starts' : 'start'} to drop.`;
const archOf = (e) => (ARCHETYPES[e.arch] ? e.arch : Object.keys(ARCHETYPES).find((a) => new RegExp(`^LEVEL \\d+ ${ARCHETYPES[a].name}\\b`, 'i').test(e.message || '')) || 'breaker');

// The kinds of unlock. Counted kinds add up when several levels come at once.
export const KINDS = {
  skill: {}, sigint: {}, subclass: {}, edge: {}, talent: { count: true }, capstone: {}, slot: { count: true },
  bases: { count: true }, floor: {}, kit: {}, program: {}, daemon: { count: true }, memory: { count: true }, power: {}, integrity: {},
};
const skillRule = (arch, id) => ARCHETYPES[arch]?.skills.find((x) => x.id === id)?.rule || String(ABILITIES[id]?.help || '').replace(/^[^—]*— /, '') || '';
const skillId = (arch, name, ids) => [...ids, ...Object.keys(ABILITIES)].find((id) => (ARCHETYPES[arch]?.skills.find((x) => x.id === id)?.name || ABILITIES[id]?.name || CANTRIPS.find((c) => c.id === id)?.name) === name);

// One gain of a level (combat.mjs levelUpGains' words) as a row: { kind, label, value, tip, n }.
// keys: [[key, skill id]] (combat.mjs barKeys), so a new skill's tooltip names the key it went on (its row says new ability).
export function gainItem(g, e, keys = []) {
  const arch = archOf(e), A = ARCHETYPES[arch], sub = e.sub && SUBS[e.sub] ? e.sub : null;
  let m;
  if (g === 'a subclass to pick') { const subs = Object.values(A.subs).map((x) => x.name); return { kind: 'subclass', label: 'Subclass', value: 'pick one', subs, tip: `Subclass: Choose ${subs.join(' or ')} on the Loadout. Until you do, you play the ${A.name} core.` }; }
  if (sub && g === SUBS[sub].edge.name) return { kind: 'edge', label: g, value: 'edge', tip: `${g}: ${SUBS[sub].edge.rule}` };
  if (g === 'a talent tier (pick one of three)') return { kind: 'talent', label: 'Talent tier', value: '+1', n: 1, tip: 'Talent tier: Pick one of its three talents on the Loadout, under Skills and talents.' };
  if (/^a capstone point/.test(g)) return { kind: 'capstone', label: 'Capstone point', value: '+1', tip: 'Capstone point: Pick one of your subclass\'s two capstones on the Loadout.' };
  if (g === "your capstone's second rank") return { kind: 'capstone', label: 'Capstone', value: 'rank 2', tip: 'Capstone: Your capstone reaches rank 2.' };
  if (/^a protocol slot \(Implant\)/.test(g)) return { kind: 'slot', label: 'Implant slot', value: '+1', n: 1, tip: 'Implant slot: You load one more protocol, an Implant. Implants start to drop.' };
  if (g === 'a protocol slot') return { kind: 'slot', label: 'Protocol slot', value: '+1', n: 1, tip: 'Protocol slot: You load one more protocol.' };
  if ((m = g.match(/^new protocol bases: (.+)$/))) { const names = m[1].split(', '); return { kind: 'bases', label: 'Protocol bases', value: `+${names.length}`, n: names.length, names, tip: basesTip(names) }; }
  if ((m = g.match(/^The full game \(floor (\d+)\)$/))) return { kind: 'floor', label: 'The full game', value: `floor ${m[1]}`, tip: `The full game: Floor ${m[1]} and below. The demo ends on floor ${m[1] - 1}.` };
  if ((m = g.match(/^(.+) \(floor (\d+)\)$/))) { const f = FLOORS[Number(m[2]) - 1]; return { kind: 'floor', label: m[1], value: `floor ${m[2]}`, tip: `${m[1]}: Floor ${m[2]}. Its viruses are level ${f?.band[0]} to ${f?.band[1]}.` }; }
  if ((m = g.match(/^(.+) in your kit$/))) return { kind: 'kit', label: m[1], value: 'kit talent', tip: `${m[1]}: ${specRule(kitTalent(arch))} Part of your kit.` };
  if (g === 'a daemon slot') return { kind: 'daemon', label: 'Daemon slot', value: '+1', n: 1, tip: 'Daemon slot: One more daemon runs on your server.' };
  if (g === 'your program') return { kind: 'program', label: 'Program', value: 'on', tip: 'Program: When the timer runs out and you typed nothing, your program moves instead of repeating your last hit. Set it up under Loadout, Program.' };
  if (g === 'Wait in your program') return { kind: 'program', label: 'Wait', value: 'program action', tip: 'Wait: An action for your program that fires nothing that cycle, to sit out a replay.' };
  if (/^server memory \+1$/.test(g)) return { kind: 'memory', label: 'Server memory', value: '+1', n: 1, tip: 'Server memory: One more server fits on your network.' };
  const id = skillId(arch, g, e.unlocked || []), key = keys.find(([, x]) => x === id)?.[0] || (id === 'sigint' ? '-' : null);
  // SIGINT says what it is: an interrupt, on its row and its tooltip's kind line (WoW's grammar).
  if (id === 'sigint') { const cd = ABILITIES.sigint.cooldown; return { kind: 'sigint', id, label: `${g} · interrupt`, value: 'new ability', ttKind: `Interrupt · ${cd} cycle cooldown${key ? ` · Key ${key}` : ''}`, tip: `${g}: ${skillRule(arch, id).replace(/ \d+ cycle cooldown\.$/, '')}` }; }
  return { kind: 'skill', id, label: g, value: 'new ability', tip: `${g}: ${skillRule(arch, id) || 'A new skill.'}${key ? ` Key ${key}.` : ''}` };
}

// One or more level-ups that came together (a big XP gain, developer level) as one moment:
// { level, from, cls, items (gains, then power and Integrity), next: { level, text, tip }, skill (a way to the Loadout) }.
export function levelUpSummary(events, keys = []) {
  const evs = [].concat(events).filter((e) => e && e.level);
  if (!evs.length) return null;
  const last = evs.at(-1), arch = archOf(last), items = [];
  for (const e of evs) for (const g of e.gains || []) {
    const it = gainItem(g, e, keys), same = KINDS[it.kind].count && items.find((x) => x.kind === it.kind && x.label === it.label);
    if (same) { same.n += it.n; same.value = `+${same.n}`; if (it.names) { same.names = [...same.names, ...it.names]; same.tip = basesTip(same.names); } }
    else items.push({ ...it });
  }
  const pct = Math.round((own(last.level) / own(evs[0].level - 1) - 1) * 100), // your own line (data.mjs own): none past level 6, gear carries you
    srv = evs.findLast((e) => e.server)?.server, was = evs[0].was; // was: the max before (an older event has none: shown)
  if (pct > 0) items.push({ kind: 'power', label: 'Damage', value: `+${pct}%`, tip: `Damage: Your skills deal ${pct}% more damage, and your Integrity grows with them.` }); // power isn't a stat you see: it's named for what it does
  if (srv && (srv !== was || !items.length)) items.push({ kind: 'integrity', label: 'Integrity', value: String(srv), tip: `Integrity: Your max Integrity is now ${srv}.` }); // shown when it grows, or when the level brings nothing else
  const nx = last.next, nItems = nx ? nx.gains.map((g) => gainItem(g, { ...last, level: nx.level })) : [];
  const short = (it) => (['skill', 'sigint', 'floor', 'kit', 'edge', 'program'].includes(it.kind) ? it.label : `${it.label} ${it.value}`);
  return {
    level: last.level, from: evs[0].level - 1, cls: ARCHETYPES[arch]?.name || '', arch, items,
    next: nx ? { level: nx.level, items: nItems, text: nItems.map(short).join(' · '), tip: `Level ${nx.level}: ${nItems.map((it) => `${short(it)}.`).join(' ')}` } : null,
    skill: evs.some((e) => (e.unlocked || []).some((id) => id !== 'edge')) || items.some((x) => ['subclass', 'talent', 'capstone'].includes(x.kind)),
    preview: evs.some((e) => e.preview),
  };
}
const row = (it, i, inner) => `<li class="lu-row k-${it.kind}" data-lu="${i}" title="${esc(it.tip)}"${it.ttKind ? ` data-tt-kind="${esc(it.ttKind)}"` : ''} style="--i:${i}">${inner}</li>`;
// A row's value: the two subclasses by name on the Subclass row, else its value.
const valueOf = (it) => (it.subs ? `<span class="lu-subs">${it.subs.map((n) => `<i>${esc(n)}</i>`).join('')}</span>` : `<b class="lu-v">${esc(it.value)}</b>`);
const ariaOf = (sum) => `Level ${sum.level} ${sum.cls}: ${sum.items.map((it) => `${it.label} ${it.value}`).join(', ')}${sum.next ? `. Next, level ${sum.next.level}: ${sum.next.text}` : ''}`;

const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
// The level as a 3×5 dot font, each dot two characters wide (a square on a mono line): lit dots █, unlit ones faint.
export function bigDigits(n) {
  const ds = String(n).split('').filter((d) => FONT[d]);
  return [0, 1, 2, 3, 4].map((r) => ds.map((d) => FONT[d].slice(r * 3, r * 3 + 3).split('').map((b) => (b === '1' ? '██' : '<i>██</i>')).join('')).join('  ')).join('\n');
}
// The panel. Its rows (and the next line) take no room until each lands, so it grows a row at a time as the flash
// finishes: never an empty block waiting to fill. Continue and Loadout are there from the start.
export function firmwareMarkup(sum) {
  if (!sum) return '';
  const rom = `${sum.cls.toLowerCase()}.rom`;
  return `<div class="lu-b-head"><span>Firmware update · ${esc(rom)}</span><button type="button" class="lu-x" data-lu-close aria-label="Close">×</button></div>`
    + `<div class="lu-b-top"><div class="lu-b-digits" aria-hidden="true"><pre class="lu-b-big lu-old">${bigDigits(sum.from)}</pre><pre class="lu-b-big">${bigDigits(sum.level)}</pre></div><div class="lu-b-flash"><span class="lu-b-ver">v${sum.from} → <b>v${sum.level}</b> <small>${esc(sum.cls)}</small></span><span class="lu-b-bar" aria-hidden="true"><i></i></span><span class="lu-b-pct" aria-hidden="true">100%</span></div></div>`
    + `<ul class="lu-b-list" aria-label="${esc(ariaOf(sum))}">${sum.items.map((it, i) => row(it, i, `<span class="lu-ok">[ OK ]</span><span class="lu-k">${esc(it.label)}</span>${valueOf(it)}`)).join('')}</ul>`
    // Next: behind a line, NEXT and the level in the same big digits, grey; each thing on a row saying what it is.
    + (sum.next ? `<div class="lu-b-next" title="${esc(sum.next.tip)}" style="--i:${sum.items.length}"><span class="lu-nx-k">Next</span><pre class="lu-b-big lu-nx-big" aria-hidden="true">${bigDigits(sum.next.level)}</pre><ul class="lu-nx-list">${sum.next.items.map((it) => `<li title="${esc(it.tip)}"><span class="lu-nx-at">[ .. ]</span><span>${esc(it.label)}</span><b>${esc(it.subs ? 'pick one' : it.value)}</b></li>`).join('')}</ul></div>` : '')
    + `<div class="lu-b-acts">${sum.items.some((it) => it.kind === 'subclass') ? '<button type="button" class="btn small" data-module="loadout">Pick subclass</button>' : ''}${sum.items.some((it) => it.kind === 'program' && it.label === 'Program') ? '<button type="button" class="btn small" data-command="loadout program">Program</button>' : ''}<button type="button" class="btn small primary lu-go" data-lu-close>Continue <kbd>Enter</kbd></button></div>`;
}

// When the level-up may come up: never during a fight, and not over a card that waits for you (the spoils of a won
// fight, a card that waits for Enter, the boot screen). It waits for the next calm moment.
export const luCalm = ({ fighting = false, ended = false, spoils = false, gainModal = false, booting = false } = {}) => !fighting && !ended && !spoils && !gainModal && !booting;
