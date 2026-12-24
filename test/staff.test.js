import test from 'node:test';
import assert from 'node:assert/strict';
import { sayfaBasi } from '../staff.js';

test('satırlar ikişer görünür: üçüncü satıra geçince üçüncü ve dördüncü gelir', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(sayfaBasi), [0, 0, 2, 2, 4]);
});
