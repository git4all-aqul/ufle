import test from 'node:test';
import assert from 'node:assert/strict';
import { EZGILER, HAFTALAR, GUN_SAYISI, bosKayit, bugune, isaretle, bittiMi, nefesHedefi, siradaki, SIRA, gunu, parcasi, bolum, notalari, gecisleri, gecisSatirlari, gorevi, dakikasi, Izleyici } from '../calisma.js';
import { hafta, gunAnahtari } from '../takip.js';

const bitir = (p) => SIRA.reduce((q, a) => isaretle(q, a), p);

test('biten günün ertesinde sıradaki gün gelir, yarım kalan gün baştan başlar', () => {
  let p = bitir(bugune(bosKayit(), 'a'));
  assert.ok(bittiMi(p) && p.bitti.a);
  assert.equal(bugune(p, 'a'), p); // aynı gün ilerlemez
  p = isaretle(bugune(p, 'b'), 'ufle');
  assert.equal(p.gun, 1);
  p = bugune(p, 'e'); // günler atlandı
  assert.deepEqual([p.gun, p.adim], [1, {}]);
});
test('yedi günden sonra yeni hafta başlar, nefes hedefi uzar', () => {
  let p = bosKayit();
  for (let i = 0; i < 7; i++) { p = bugune(p, `g${i}`); if (i === 6) { assert.equal(parcasi(p), null); p.ezgi = 'nese'; } p = bitir(p); }
  p = bugune(p, 'g7');
  assert.deepEqual([p.hafta, p.gun, p.ezgi], [1, 0, null]);
  assert.deepEqual([0, 1, 9].map(nefesHedefi), [4000, 6000, 12000]);
});
test('bütün adımlar çalınmadan gün bitmez, sıradaki adım baştaki eksiktir', () => {
  let p = isaretle(bugune(bosKayit(), 'a'), 'ufle');
  assert.deepEqual(SIRA, ['ufle', 'dil', 'gecis', 'parca', 'gorev']);
  assert.deepEqual([siradaki(p), bittiMi(p), p.bitti.a], ['dil', false, undefined]);
  p = bitir(p);
  assert.deepEqual([siradaki(p), bittiMi(p), p.bitti.a], [null, true, 1]);
  assert.equal(siradaki(isaretle(p, 'ufle')), null); // biten adımı yeniden çalmak bir şey bozmaz
});
test('Sürüm 46 kaydı: biten gün bitmiş kalır, yarım gün kaldığı yerden sürer, geçilen adım yeniden açılır', () => {
  const eski = (gun, adim) => { const { ezgi, ...k } = bosKayit(); return { ...k, gun, tarih: 'a', adim }; };
  assert.ok(bittiMi(bugune(eski(2, [1, 1, 1]), 'a')));
  const y = bugune(eski(2, [1, 1, 1]), 'b');
  assert.deepEqual([y.gun, y.adim], [3, {}]);
  const p = bugune(eski(1, [1, 2, 1]), 'a');
  assert.deepEqual([p.adim, siradaki(p)], [{ ufle: 1, parca: 1 }, 'dil']);
  assert.deepEqual([bugune(eski(1, [1, 0, 0]), 'b').gun, bugune(eski(6, [1, 1, 1]), 'b').hafta], [1, 1]);
});
test('ısınma ve geçiş yalnız o günkü bölümün notalarından, hepsini kapsar', () => {
  for (const ezgi of Object.keys(EZGILER)) for (const satir of [1, 2, undefined]) {
    const s = bolum({ ezgi, satir }), hepsi = new Set(s.flat().map(([m]) => m)), n = notalari(s);
    assert.deepEqual([...n].sort(), [...hepsi].sort());
    for (const satirDizi of gecisSatirlari(s)) for (const [m] of satirDizi) assert.ok(hepsi.has(m));
    for (const r of s) assert.equal(r.reduce((a, [, b]) => a + b, 0) % 4, 0);
  }
  const s = bolum(HAFTALAR[0][0]);
  assert.deepEqual(notalari(s), [71, 69, 67, 72, 74]);
  assert.deepEqual(gecisleri(s), [[67, 69], [69, 71], [71, 67], [71, 72], [72, 74], [74, 71]]);
  assert.deepEqual(gecisSatirlari(s, [67, 74]).at(-1).map(([m]) => m), [67, 74, 67, 74, 67, 74, 67, 74]);
});
test('meydan okuma her gün değişir', () => {
  const g = Array.from({ length: 21 }, (_, i) => gorevi({ hafta: Math.floor(i / 7), gun: i % 7 }));
  g.forEach((x, i) => assert.notEqual(x, g[i + 1]));
  for (const hafta of [0, 1, 2]) for (let gun = 0; gun < GUN_SAYISI; gun++) assert.ok(dakikasi({ ...bosKayit(), hafta, gun }) >= 5);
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
test('parça kar topu gibi büyür: dünkü notalarla başlar, üstüne yenisi eklenir', () => {
  for (const [hafta, gunler] of HAFTALAR.entries()) for (let gun = 1; gun < gunler.length - 1; gun++) {
    const dun = parcasi({ hafta, gun: gun - 1 }), p = parcasi({ hafta, gun });
    if (dun.ezgi !== p.ezgi) { assert.equal(p.eski, 0); assert.equal(dun.satir, EZGILER[dun.ezgi].satirlar.length); continue; } // parça bitmeden yenisi gelmez
    assert.ok(p.satir > dun.satir && p.eski === dun.satir);
    assert.deepEqual(bolum(p).slice(0, p.eski), bolum(dun));
  }
  assert.equal(gunu({ hafta: 2, gun: 0 }), HAFTALAR[0][0]);
  assert.deepEqual(parcasi({ hafta: 0, gun: 6, ezgi: 'nese' }), { ezgi: 'nese', satir: 4, eski: 4 });
});
test('izleyici: parçada duyulmayan tekrar yazılı süresi dolunca ya da sıradaki nota gelince geçer', () => {
  const z = new Izleyici([71, 71, 72, 72, 74], 0, (i) => (i ? 600 : null)), r = (note, held, played = false) => ({ note, held, played });
  assert.equal(z.push(r(71, 80, true), 0), 'ileri');
  assert.equal(z.push(r(71, 600), 600), null);
  assert.equal(z.push(r(71, 720), 720), 'ileri');
  assert.equal(z.push(r(72, 80, true), 900), 'ileri');
  assert.equal(z.push(r(74, 80, true), 1300), 'ileri');
  assert.ok(z.bitti);
});
