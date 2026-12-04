// The bar's keys (combat.mjs placeBar, equip): 11 keys, any ability on any of them, each staying where you put it;
// Spike and SIGINT move but stay on; at most 7 skills (8 at 22, 9 at 30) beside them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, command, barKeys, placeBar, equippedSkills, knownSkills, spikeWord, wordAbility } from './dist/combat.mjs';
import { isRunSkill } from './dist/data.mjs';
import { defaultSub } from './dist/data.mjs';
import { toolkitMarkup } from './dist/skills-view.mjs';

const at = (lv, sub = false) => { const s = fresh(); s.hackers = { breaker: { level: lv, xp: 0 } }; if (sub) s.loadout.sub = { breaker: defaultSub('breaker') }; return s; };
const bar = (s) => barKeys(s).map(([k, id]) => `${k}:${id}`).join(' ');
const said = (s, c) => { const n = s.logs.length; command(s, c); return s.logs.slice(n).map((l) => l.message).join(' '); };

test('a bar never changed sits as it always did', () => {
  assert.equal(bar(at(8)), '1:spike 2:overload 3:flood 4:exploit 5:crack');
  assert.equal(bar(at(12, true)).split(' ').at(-1), '-:sigint');
});

test('an ability goes on any key and stays; what was there takes its old key; nothing else moves', () => {
  const s = at(8);
  assert.match(said(s, 'equip crack 8'), /Crack on key 8\./);
  assert.equal(bar(s), '1:spike 2:overload 3:flood 4:exploit 8:crack');
  assert.match(said(s, 'equip bash 5'), /Bash on key 5\./, 'Bash moves, by its class word');
  assert.match(said(s, 'equip overload 5'), /Overload on key 5, Bash to key 2\./, 'a swap');
  assert.equal(bar(s), '2:spike 3:flood 4:exploit 5:overload 8:crack');
  said(s, 'unequip flood');
  assert.equal(bar(s), '2:spike 4:exploit 5:overload 8:crack', 'the rest keep their keys');
  assert.match(said(s, 'equip flood'), /Flood on key 3\./, 'no key named: the first free one from 2');
});

test('Spike and SIGINT stay on the bar', () => {
  const s = at(12, true), was = bar(s);
  assert.match(said(s, 'unequip bash'), /Bash stays on your bar, on key 1/);
  assert.match(said(s, 'unequip sigint'), /SIGINT stays on your bar/);
  assert.equal(bar(s), was);
  assert.match(said(s, 'equip sigint 1'), /SIGINT on key 1, Bash to key -\./);
  const low = at(8);
  assert.match(said(low, 'equip sigint 3'), /SIGINT unlocks at level 10/);
});

test('the cap holds: 7 skills until 22; a skill dropped on a filled key sends that one to the shelf', () => {
  const s = at(18, true), eq = equippedSkills(s, 'breaker');
  assert.equal(eq.length, 7);
  const off = knownSkills(s, 'breaker').find((id) => !eq.includes(id) && !isRunSkill(id));
  assert.ok(off, 'a known skill off the bar');
  assert.match(said(s, `equip ${off}`), /All 7 skill slots are full \(another at level 22\)\. Unequip one first\./);
  assert.match(said(s, `equip ${off} 9`), /full/, 'an empty key takes no eighth skill');
  const key = barKeys(s).find(([, id]) => id === eq[0])[0];
  assert.match(said(s, `equip ${off} ${key}`), new RegExp(`on key ${key}; .* goes to the shelf\\.`));
  assert.equal(equippedSkills(s, 'breaker').length, 7);
  assert.ok(!equippedSkills(s, 'breaker').includes(eq[0]));
});

test('a skill dropped on Spike\'s key moves Spike to a free one', () => {
  const s = at(8);
  said(s, 'unequip crack');
  assert.match(said(s, 'equip crack 1'), /Crack on key 1, Bash to key 5\./);
  assert.equal(bar(s), '1:crack 2:overload 3:flood 4:exploit 5:spike');
});

test('a new skill takes the first free key from 2, around keys you set', () => {
  const s = at(8);
  said(s, 'equip bash 2');
  s.loadout.equipped.breaker = equippedSkills(s, 'breaker').filter((id) => id !== 'crack');
  assert.equal(placeBar(s, 'breaker', [...equippedSkills(s, 'breaker'), 'crack'])['1'], 'overload', 'Overload took 1 in the swap');
  const k = Object.entries(placeBar(s, 'breaker', [...equippedSkills(s, 'breaker'), 'crack'])).find(([, id]) => id === 'crack')[0];
  assert.equal(k, '5');
});

test('the Toolkit\'s bar: 11 open keys, Spike and SIGINT among them, the skills loaded of the most', () => {
  const s = at(12, true), html = toolkitMarkup(s, 'breaker');
  assert.equal((html.match(/class="tk-slot[^"]*" data-tk-key="/g) || []).length, 11);
  assert.doesNotMatch(html, /tk-slot closed/);
  assert.match(html, /data-tk-key="1" data-tk-skill="spike" draggable="true"/, 'Bash drags');
  assert.match(html, /Bar <b>\d\/7<\/b>/);
});

test("key 1's class word names the spike, so a second tap on it fires (app.js's tray, phPicked)", () => {
  const s = fresh();
  for (const cls of ['breaker', 'bastion', 'infiltrator', 'operator']) {
    s.loadout.archetype = cls;
    assert.equal(wordAbility(s, spikeWord(s)), 'spike', cls);
  }
  assert.equal(wordAbility(s, 'spike'), 'spike');
  assert.equal(wordAbility(s, 'firewall'), 'firewall');
});
