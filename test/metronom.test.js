import test from 'node:test';
import assert from 'node:assert/strict';
import { uyum } from '../metronom.js';

const yakin = ([a, b], [c, d]) => { assert.equal(a + 0, c); assert.ok(Math.abs(b - d) < 1e-9, `${b} ${d}`); };
test('metronom küçük kaymada yerini korur, büyük kaymada çalana uyar', () => {
  yakin(uyum(4.2, 1, 3), [0, 0]);
  yakin(uyum(4.4, 1, 3), [0, -0.4]);
  yakin(uyum(2.9, 0, 3), [0, 0]);
  yakin(uyum(5, 0.4, 3), [1, 0.4]);
  yakin(uyum(7.1, 7, 4, 0), [0, -0.1]);
});
test('göze kayan kısım yarım vuruşu geçmez', () => {
  for (let f = 0; f < 4; f += 0.13) for (let y = 0; y < 4; y += 0.17) assert.ok(Math.abs(uyum(f, y, 4)[1]) <= 0.5 + 1e-9);
});
