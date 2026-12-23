import test from 'node:test';
import assert from 'node:assert/strict';
import { GecisOlcer, gecisEkle, zorGecis, zorMu } from '../gecis.js';

/** dizi: [nota, vuruş]; yavas: 'a-b' geçişi üç kat sürer */
function cal(dizi, { vurus = 700, yavas, yanlis, tur = 3 } = {}) {
  const o = new GecisOlcer();
  let t = 0;
  for (let k = 0; k < tur; k++) {
    o.kes();
    dizi.forEach(([m, b], i) => {
      const g = i && `${dizi[i - 1][0]}-${m}`;
      if (i) t += dizi[i - 1][1] * vurus * (g === yavas ? 3 : 1);
      if (g && g === yanlis) o.zorlandi();
      o.nota(m, t, b);
    });
    t += 3000; // nefes
  }
  return gecisEkle({}, o.ornek);
}
const EZGI = [[67, 1], [67, 1], [74, 2], [72, 1], [71, 0.5], [69, 1.5], [67, 1]];

test('düzgün çalınca zor geçiş çıkmaz, ağır ya da hızlı çalmak fark etmez', () => {
  for (const vurus of [350, 700, 2500]) assert.equal(zorGecis(cal(EZGI, { vurus }), [71, 72]), null);
});
test('yavaşlanan ya da yanlış ses çıkan geçiş bulunur', () => {
  assert.deepEqual(zorGecis(cal(EZGI, { yavas: '67-74' }), [71, 72]), [67, 74]);
  assert.deepEqual(zorGecis(cal(EZGI, { yanlis: '72-71' }), [67, 69]), [71, 72]);
});
test('iki denemenin ikisi de zorsa yeter, biri yetmez', () => {
  const k = '67-71', o = (zor) => ({ k, oran: 1, zor });
  assert.ok(zorMu(gecisEkle({}, [o(true), o(true)]), [67, 71]));
  assert.ok(!zorMu(gecisEkle({}, [o(true), o(false)]), [67, 71]));
});
test('tek sefer takılmak yetmez; gün zaten çalıştırıyorsa eklenmez', () => {
  assert.equal(zorGecis(cal(EZGI, { yavas: '67-74', tur: 1 }), [71, 72]), null);
  assert.equal(zorGecis(cal(EZGI, { yavas: '67-74' }), [67, 74]), null);
  assert.equal(zorGecis(cal(EZGI, { yavas: '67-74' }), 'av'), null);
});
test('düzelen geçiş listeden çıkar', () => {
  let k = cal(EZGI, { yavas: '67-74' });
  const o = new GecisOlcer();
  for (let i = 0; i < 12; i++) o.nota(i % 2 ? 74 : 67, i * 800);
  k = gecisEkle(k, o.ornek);
  assert.ok(!zorMu(k, [67, 74]));
});
test('mola zorlanmak sayılmaz', () => {
  const o = new GecisOlcer();
  o.nota(67, 0); o.nota(69, 60000);
  assert.equal(o.ornek.length, 0);
});
