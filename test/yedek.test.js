import test from 'node:test';
import assert from 'node:assert/strict';
import { yedekle, yedekOku } from '../yedek.js';
import { bosKayit } from '../calisma.js';

const kayit = { target: 71, a4: 440, debug: false, level: 1, takes: [{ d: 1, note: 71, ms: 5200, spread: 4 }], days: { '2026-1-5': 60000 }, hunt: { 0: 9 }, tunes: { valse: 2 }, rekor: { dakika: 23, 'hata-tembel-2': 0 }, gecisler: { '67-74': { n: 4, z: 0.6 } }, songs: { valse: [67, 69] }, lens: { valse: [500, null] }, parcalar: [{ ad: 'Deneme', vurus: 600, notalar: [[60, 1]] }], hat: true, finger: 71, goal: 5, pratik: bosKayit() };

test('yedek geri okununca kayıt aynı kalır', () => {
  const y = yedekOku(yedekle(kayit, new Date('2026-12-23T09:00:00Z')));
  assert.deepEqual(y.kayit, kayit);
  assert.equal(y.tarih.toISOString(), '2026-12-23T09:00:00.000Z');
});
test('eski yedekte olmayan alan sorun değil, tanınmayan alan atlanır', () => {
  assert.deepEqual(yedekOku(yedekle({ goal: 10, baska: 1 })).kayit, { goal: 10 });
});
test('bozuk ya da başka dosya kabul edilmez', () => {
  for (const m of ['', 'merhaba', 'null', '[]', '{"kayit":{}}', yedekle(kayit).slice(0, 80)]) assert.equal(yedekOku(m), null);
  for (const kotu of [{ finger: 200 }, { finger: '<b>' }, { goal: 7 }, { songs: { valse: ['a'] } }, { takes: {} }, { parcalar: [{ ad: 'x' }] }, { days: { a: 'x' } }, { gecisler: { '<b>': { n: 1, z: 1 } } }, { pratik: { ...bosKayit(), zor: [1, 2] } }, { pratik: { ...bosKayit(), gun: 9 } }, { pratik: { ...bosKayit(), adim: { x: 1 } } }, { pratik: { ...bosKayit(), ezgi: 'yok' } }, { rekor: { dakika: -1 } }]) assert.equal(yedekOku(yedekle({ ...kayit, ...kotu })), null, JSON.stringify(kotu));
});
test('Sürüm 46 yedeği de açılır', () => {
  assert.ok(yedekOku(yedekle({ ...kayit, pratik: { hafta: 0, gun: 2, tarih: 'a', adim: [1, 0, 0], ilk: 0, son: 0, bitti: {}, zor: null } })));
});
