import test from 'node:test';
import assert from 'node:assert/strict';
import { calisHizi, Tutma } from '../akis.js';

test('çalış hızı son beş notanın ortancasıdır, duraklama sayılmaz', () => {
  const o = [];
  assert.deepEqual([2, 1, 9, 1.6].map((x) => calisHizi(o, x)), [2, 1.5, 1.5, 1.6]);
  assert.equal([1, 1, 1, 1, 1].map((x) => calisHizi(o, x)).at(-1), 1);
  assert.equal(calisHizi([], 0.1), 0.7);
});
test('yavaş çalanda notalar da yavaş akar, başka notaya dönülünce hız unutulmaz', () => {
  const git = [], akis = { boya() {}, doldur() {}, git: (...a) => git.push(a) }, t = new Tutma(akis);
  [0, 1000, 2000, 3000].forEach((ms, i) => t.basla(i, 71, 500, 0, ms));
  assert.deepEqual(git.map(([i, ms]) => [i, ms]), [[1, 400], [2, 900], [3, 900], [4, 900]]);
  t.birak(); t.basla(2, 71, 500, 0, 9000);
  assert.deepEqual([t.tempo, git.at(-1)[1]], [2, 900]);
  t.sifirla(); t.basla(0, 71, 500, 0, 9000);
  assert.equal(git.at(-1)[1], 400);
});
