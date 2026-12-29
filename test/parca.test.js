import test from 'node:test';
import assert from 'node:assert/strict';
import { parcaOku, parcaEkle } from '../parca.js';

const p = { ad: 'Deneme', vurus: 600, notalar: [[60, 1], [62, 2.5, 1], [64, 0.5]] };
const yaz = (x) => JSON.stringify({ uygulama: 'ufle-parca', ...p, ...x });

test('parça dosyası okunur, tanınmayan alan atlanır', () => {
  assert.deepEqual(parcaOku(yaz({ baska: 1 })), p);
  assert.deepEqual(parcaOku(yaz({ diyez: [3] })), { ...p, diyez: [3] });
});
test('çarpma, hız değişimi ve uzun bağlı nota okunur', () => {
  const n = { hizlar: [[1, 700]], notalar: [[60, 3.5], [62, 8, 0, [64, 65]]] };
  assert.deepEqual(parcaOku(yaz(n)), { ...p, ...n });
});
test('ölçü, giriş vuruşu ve parça içinde değişen ölçü okunur', () => {
  const o = { olcu: [3, 8], giris: 1, olculer: [[2, [4, 4]]] };
  assert.deepEqual(parcaOku(yaz(o)), { ...p, ...o });
});
test('bozuk ya da başka dosya kabul edilmez', () => {
  for (const m of ['', 'merhaba', 'null', '[]', yaz().slice(0, 40), yaz({ uygulama: 'ufle' })]) assert.equal(parcaOku(m), null);
  for (const kotu of [{ ad: '' }, { ad: 5 }, { vurus: 0 }, { diyez: [1] }, { notalar: [] }, { notalar: [[59, 1]] }, { notalar: [[60, 0.3]] }, { notalar: [['60', 1]] }, { notalar: [[60, 1, -1]] }, { notalar: [[60, 1, 0, [20]]] }, { hizlar: [[0, 5]] }, { olcu: [3] }, { olcu: [4, 3] }, { giris: 1 }, { olculer: [[1, [2, 4]]] }, { olcu: [4, 4], olculer: [[0, 1]] }]) assert.equal(parcaOku(yaz(kotu)), null, JSON.stringify(kotu));
});
test('aynı adlı parça yenisiyle değişir, diğerleri kalır', () => {
  const b = { ...p, ad: 'Başka' }, yeni = { ...p, vurus: 500 };
  assert.deepEqual(parcaEkle([p, b], yeni), [yeni, b]);
  assert.deepEqual(parcaEkle([p], b), [p, b]);
});
