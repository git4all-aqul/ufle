import test from 'node:test';
import assert from 'node:assert/strict';
import { pencere } from '../staff.js';

test('iki satır görünür: üçüncü satıra geçince birinci kaybolur', () => {
  let ust = 0;
  assert.deepEqual([0, 1, 2, 3, 4].map((s) => (ust = pencere(ust, s, 5))), [0, 0, 1, 2, 3]);
});
test('görünen satıra dokununca satırlar yerinde kalır, geriye gidince geri kayar', () => {
  assert.equal(pencere(1, 1, 5), 1);
  assert.equal(pencere(3, 0, 5), 0);
  assert.equal(pencere(4, 4, 5), 3); // son satır hep bir önceki ile
  assert.equal(pencere(0, 0, 1), 0);
  assert.equal(pencere(2, 0, 0), 0);
});
