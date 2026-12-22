import test from 'node:test';
import assert from 'node:assert/strict';
import { hafta, seri, ay, sure, gunAnahtari } from '../takip.js';

const simdi = new Date(2026, 11, 23, 1, 9); // çarşamba
const gunler = (...n) => Object.fromEntries(n.map((g) => [gunAnahtari(new Date(2026, 11, 23 - g)), 150000]));

test('hafta pazartesi başlar, hedefin dolan payını verir', () => {
  const h = hafta(gunler(0, 1), 5, simdi);
  assert.deepEqual(h.map((g) => g.oran), [0, 0.5, 0.5, 0, 0, 0, 0]);
  assert.equal(h.findIndex((g) => g.bugun), 2);
  assert.equal(h.filter((g) => g.gelecek).length, 4);
});
test('seri: bugün henüz çalışılmadıysa bozulmaz, atlanan günde biter', () => {
  assert.equal(seri(gunler(1, 2, 3, 5), simdi), 3);
  assert.equal(seri(gunler(0, 1, 2), simdi), 3);
  assert.equal(seri(gunler(2, 3), simdi), 0);
  assert.equal(seri({}, simdi), 0);
});
test('seri ay ve yıl sınırını geçer', () => {
  const o = new Date(2027, 0, 2);
  assert.equal(seri({ '2027-1-2': 5000, '2027-1-1': 5000, '2026-12-31': 5000 }, o), 3);
});
test('ay takvimi', () => {
  const a = ay(gunler(0), 5, 2026, 11, simdi);
  assert.equal(a.length, 1 + 31); // 1 Aralık 2026 salı
  assert.equal(a.find((g) => g?.bugun).d.getDate(), 23);
  assert.equal(ay({}, 5, 2028, 1, simdi).filter(Boolean).length, 29);
});
test('süre yazısı', () => assert.deepEqual([45000, 720000, 7200000, 12000000].map(sure), ['45 sn', '12 dk', '2 sa', '3 sa 20 dk']));
