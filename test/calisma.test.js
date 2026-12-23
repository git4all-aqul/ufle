import test from 'node:test';
import assert from 'node:assert/strict';
import { EZGILER, HAFTA, bosKayit, bugune, isaretle, bittiMi, nefesHedefi, Izleyici, TAMAM, GECILDI } from '../calisma.js';
import { hafta, gunAnahtari } from '../takip.js';

const bitir = (p) => [0, 1, 2].reduce((q, i) => isaretle(q, i, TAMAM), p);

test('biten günün ertesinde sıradaki gün gelir, yarım kalan gün baştan başlar', () => {
  let p = bitir(bugune(bosKayit(), 'a'));
  assert.ok(bittiMi(p) && p.bitti.a);
  assert.equal(bugune(p, 'a').gun, 0); // aynı gün ilerlemez
  p = isaretle(bugune(p, 'b'), 0, TAMAM);
  assert.equal(p.gun, 1);
  p = bugune(p, 'e'); // günler atlandı
  assert.deepEqual([p.gun, p.adim], [1, [0, 0, 0]]);
});
test('yedi günden sonra yeni hafta başlar, nefes hedefi uzar', () => {
  let p = bosKayit();
  for (let i = 0; i < 7; i++) p = bitir(bugune(p, `g${i}`));
  p = bugune(p, 'g7');
  assert.deepEqual([p.hafta, p.gun], [1, 0]);
  assert.deepEqual([0, 1, 9].map(nefesHedefi), [4000, 6000, 12000]);
});
test('bir adım geçilse de gün biter; hepsi geçilirse bitmez', () => {
  const p = bugune(bosKayit(), 'a');
  assert.ok(bittiMi(isaretle(isaretle(isaretle(p, 0, TAMAM), 1, GECILDI), 2, GECILDI)));
  const q = [0, 1, 2].reduce((x, i) => isaretle(x, i, GECILDI), p);
  assert.ok(!bittiMi(q) && !q.bitti.a);
});
test('içerik flütün rahat bölgesinde, ezgi ölçüleri dörtlük', () => {
  for (const g of HAFTA) for (const m of [...g.uzun, ...(g.gecis === 'av' ? [] : g.gecis)]) assert.ok(m >= 64 && m <= 76);
  for (const { satirlar } of Object.values(EZGILER)) for (const s of satirlar) assert.equal(s.reduce((a, [, b]) => a + b, 0), 8);
});
test('izleyici: tekrar eden nota dil ister, öncekinin uzaması yanlış değildir', () => {
  const z = new Izleyici([67, 67, 69]);
  const r = (note, held, played = false) => ({ note, held, played });
  assert.equal(z.push(r(67, 80, true), 0), 'ileri');
  assert.equal(z.push(r(67, 500), 500), null);
  assert.equal(z.push(r(67, 0, true), 700), 'ileri');
  assert.equal(z.push(r(67, 400), 1100), null);
  assert.equal(z.push(r(71, 200), 1300), 'yanlis');
  assert.equal(z.push(r(69, 80, true), 1500), 'ileri');
  assert.ok(z.bitti);
});
test('izleyici: geçişte nota yarım saniye tutulur', () => {
  const z = new Izleyici([72, 74], 500);
  assert.equal(z.push({ note: 72, held: 80, played: true }, 0), null);
  assert.equal(z.push({ note: 72, held: 520, played: false }, 440), 'ileri');
});
test('biten çalışma, dakika hedefi dolmasa da günü tamamlar', () => {
  const d = new Date(2026, 11, 23), k = gunAnahtari(d);
  assert.equal(hafta({ [k]: 90000 }, 5, d, { [k]: 1 })[2].oran, 1);
  assert.equal(hafta({ [k]: 90000 }, 5, d)[2].oran, 0.3);
});
