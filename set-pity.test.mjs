// A slow set's own pity (sets.mjs SET_PITY, docs/floor-items.md): Hive Mind and Night Shift add 1% a miss on top of their
// source's while you lack a piece, and the floor 2 lair boss's loot page shows Hive Mind's bar with it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, hackerOf, setChance, bossSetTable } from './dist/combat.mjs';
import { SET_LOOT, SET_PITY, sourceKey } from './dist/sets.mjs';
import { graphOf } from './dist/floors.mjs';

const near = (a, b) => Math.abs(a - b) < 1e-9;

test('Hive Mind and Night Shift: +1% a miss on top of their source', () => {
  assert.deepEqual(SET_PITY, { hivemind: 0.01, nightshift: 0.01 });
  const s = fresh(); hackerOf(s).level = 12;
  for (const [ctx, odds] of [[{ kind: 'lair', floor: 2 }, SET_LOOT.lair], [{ kind: 'thread', floor: 1 }, SET_LOOT.thread]]) {
    (s.pity ||= {})[sourceKey(ctx)] = 3;
    assert.ok(near(setChance(s, ctx), Math.min(1, odds.chance + (odds.pity + 0.01) * 3)), `${ctx.kind}: ${setChance(s, ctx)}`);
  }
  s.pity[sourceKey({ kind: 'lair', floor: 5 })] = 3;
  assert.ok(near(setChance(s, { kind: 'lair', floor: 5 }), SET_LOOT.lair.chance + SET_LOOT.lair.pity * 3), 'another floor\'s lair: its source\'s pity only');
});

test("floor 2's lair boss: its loot page carries Hive Mind's bar, the pity with the set's on top", () => {
  const s = fresh(); hackerOf(s).level = 12;
  const boss = graphOf(s, 2).lairBoss;
  const t = bossSetTable(s, boss);
  assert.ok(t && t.names.includes('Hive Mind'), JSON.stringify(t?.names));
  assert.ok(near(t.pity, SET_LOOT.lair.pity + 0.01));
});
