import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOW, flowCd } from './dist/data.mjs';

test('flow: key 1 has its own 2 s cooldown, other skills 0.6 of their cycles', () => {
  assert.equal(flowCd('spike', 0) * FLOW.ms, 2000);
  assert.equal(flowCd('overload', 3), 3 * FLOW.cd);
});
