import test from 'node:test';
import assert from 'node:assert/strict';
import { esler, sayfaBasi, sayfaDuzeni } from '../staff.js';

test('satırlar ikişer görünür: üçüncü satıra geçince üçüncü ve dördüncü gelir', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(sayfaBasi), [0, 0, 2, 2, 4]);
});

test('nota kâğıdı: bütün notalar sayfaya sığar, sırayla ve taşmadan dizilir', () => {
  for (const [adet, en, boy] of [[12, 366, 740], [110, 366, 740], [240, 351, 560]]) {
    const notalar = Array.from({ length: adet }, (_, i) => ({ m: 60 + ((i * 7) % 32), beats: [0.25, 0.5, 1, 2.5][i % 4], sure: [0.25, 0.5, 1, 2.5][i % 4], es: i % 9 ? 0 : 1, nefes: !(i % 9) }));
    const d = sayfaDuzeni(notalar, en, boy), yerler = d.satirlar.flatMap((s) => s.yer);
    assert.equal(yerler.length, adet);
    assert.ok(d.boy * d.olcek <= boy, `${adet} nota ${d.boy * d.olcek} px`);
    for (const s of d.satirlar) {
      assert.ok((s.yer.at(-1).x + s.yer.at(-1).ard) * d.olcek <= en + 0.01);
      s.yer.forEach((y, k) => assert.ok(!k || y.x > s.yer[k - 1].x + 12));
    }
  }
});

test('esler işaretlere bölünür', () => {
  assert.deepEqual([0, 0.5, 0.75, 1.5, 2.5, 3].map(esler), [[], [0.5], [0.5, 0.25], [1, 0.5], [2, 0.5], [2, 1]]);
});
