import test from 'node:test';
import assert from 'node:assert/strict';
import { kol, uyum } from '../metronom.js';

const yakin = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
test('metronom kolu her vuruşta bir yandadır, arada ortadan geçer', () => {
  for (let k = -3; k < 5; k++) { yakin(kol(k), k % 2 ? -1 : 1); yakin(kol(k + 0.5), 0); }
});
test('metronom küçük kaymada temposunu korur, büyük kaymada çalana uyar, en çok yarım vuruş kayar', () => {
  assert.equal(uyum(4.2, 1), 0);
  yakin(uyum(4.4, 1), -0.4);
  yakin(uyum(5, 0.4), 0.4);
  yakin(uyum(7.1, 7, 0), -0.1);
  for (let f = 0; f < 3; f += 0.13) assert.ok(Math.abs(uyum(f, 1)) <= 0.5);
});
