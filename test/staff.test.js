import test from 'node:test';
import assert from 'node:assert/strict';
import { esler, sayfaBasi, sayfaDuzeni, yazim } from '../staff.js';
import { TUNES } from '../tunes.js';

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
test('es vuruşun ortasında başlarsa önce vuruş tamamlanır', () => {
  assert.deepEqual([esler(1.5, 0.5), esler(1.25, 0.75), esler(0.75, 0.25)], [[0.5, 1], [0.25, 1], [0.25, 0.5]]);
});

const yaz = (dizi, olcu) => yazim(dizi.map(([m, b, es = 0]) => ({ m, beats: b, sure: b, es })), olcu);
const gruplar = (y) => [...new Set(y.map((n) => n.kiris).filter(Boolean))];
test('kısa notalar vuruşa göre kirişlenir, es ve ölçü çizgisi kirişi böler', () => {
  const k = (...b) => b.map((x) => (Array.isArray(x) ? [71, ...x] : [71, x]));
  assert.deepEqual(gruplar(yaz(k(0.25, 0.25, 0.25, 0.25, 0.5, 0.5, 1), { olcu: [3, 4] })), [[0, 1, 2, 3], [4, 5]]);
  assert.deepEqual(gruplar(yaz(k(0.5, 0.5, 0.5, 0.5), { olcu: [4, 4] })), [[0, 1, 2, 3]]);
  assert.deepEqual(gruplar(yaz(k(0.5, 0.5, 0.5, 0.5), { olcu: [3, 4] })), [[0, 1], [2, 3]]);
  assert.deepEqual(gruplar(yaz(k(0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25), { olcu: [3, 8], giris: 1 })), [[0, 1], [2, 3, 4, 5, 6]]);
  assert.deepEqual(gruplar(yaz(k([0.25, 0.25], 0.25, 0.25), { olcu: [2, 4] })), [[1, 2]]);
  // Ölçü bilinmiyor: ilk sekizlik vuruşun yarısından başlıyor, kiriş sonraki ikişerlerde
  assert.deepEqual(gruplar(yaz(k(0.5, 1, 0.5, 0.5, 1, 1), {})), [[2, 3]]);
});
test('ölçüyü aşan nota bağlı iki nota olur, çizgi aradan geçer', () => {
  const [n] = yaz([[71, 4], [71, 1]], { olcu: [3, 4] });
  assert.deepEqual([n.bagli, n.bolen, n.ard], [[3, 1], true, []]);
});
test('hazır parçalarda her ölçünün sonunda bir çizgi var', () => {
  for (const t of TUNES.filter((x) => x.notalar)) {
    const y = yaz(t.notalar, t), boy = (t.olcu[0] * 4) / t.olcu[1], son = t.notalar.reduce((x, [, b, es = 0]) => x + b + es, t.giris ?? 0);
    const cizgi = y.reduce((x, n) => x + n.ard.filter((a) => a === 'cizgi').length + n.bolen, 0);
    assert.equal(cizgi, Math.ceil(son / boy) - 1, t.id);
    assert.equal(y.at(-1).ard.at(-1), 'son');
  }
});
test('parçanın yalnızca başı çalınırken bitiş çizgisi çıkmaz', () => {
  const son = (n) => yaz(Array(n).fill([71, 1]), { olcu: [4, 4], devam: true }).at(-1).ard;
  assert.deepEqual([son(4), son(5)], [['cizgi'], []]);
});
test('parça içinde ölçü değişince çizgiler ve kirişler yeni ölçüye uyar', () => {
  const y = yaz([...Array(3).fill([71, 0.5]), ...Array(8).fill([72, 0.5]), [71, 1]], { olcu: [3, 8], olculer: [[3, [4, 4]]] });
  assert.deepEqual(gruplar(y), [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9, 10]]);
  assert.deepEqual([y[2].ard, y[3].olcu, y[10].ard, y[4].olcu], [['cizgi'], [4, 4], ['cizgi'], undefined]);
});
