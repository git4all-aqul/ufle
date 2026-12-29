// Kayıtların yedeği: dosyaya yazılacak metin ve geri okurken denetim. Tarayıcıya bağlı değil.
import { HEDEFLER } from './takip.js';
import { GUN_SAYISI, EZGILER, ADIMLAR } from './calisma.js';
import { FLUTE_LOW, FLUTE_HIGH } from './pitch.js';
import { LEVELS } from './tunes.js';
import { parcaMi } from './parca.js';

export const yedekle = (kayit, tarih = new Date()) => JSON.stringify({ uygulama: 'ufle', bicim: 1, tarih: tarih.toISOString(), kayit });

const nesne = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const sayi = (x, en = 0, cok = Infinity) => Number.isFinite(x) && x >= en && x <= cok;
const tam = (x, en, cok) => Number.isInteger(x) && sayi(x, en, cok);
const nota = (x) => tam(x, FLUTE_LOW, FLUTE_HIGH);
const ses = (x) => tam(x, 0, 127); // eski kayıtlarda flütün dışında bir nota kalmış olabilir
const hepsi = (denet) => (x) => nesne(x) && Object.values(x).every(denet);
const dizi = (denet) => (x) => Array.isArray(x) && x.every(denet);
const evetHayir = (x) => typeof x === 'boolean';

const ALAN = {
  target: nota, finger: nota, a4: (x) => tam(x, 435, 446), debug: evetHayir, hat: evetHayir,
  level: (x) => tam(x, 0, LEVELS.length - 1), goal: (x) => HEDEFLER.includes(x),
  takes: dizi((t) => nesne(t) && ses(t.note) && sayi(t.ms) && sayi(t.d)),
  days: hepsi((x) => sayi(x)), hunt: hepsi((x) => tam(x, 0, 10)), tunes: hepsi((x) => tam(x, 0)),
  gecisler: (x) => hepsi((g) => nesne(g) && tam(g.n, 1) && sayi(g.z, 0, 1))(x) && Object.keys(x).every((k) => /^\d+-\d+$/.test(k) && k.split('-').every((m) => nota(+m))),
  parcalar: dizi(parcaMi),
  songs: hepsi(dizi(ses)), lens: hepsi(dizi((x) => x === null || sayi(x))),
  pratik: (p) => nesne(p) && tam(p.hafta, 0) && tam(p.gun, 0, GUN_SAYISI - 1) && (p.tarih === null || typeof p.tarih === 'string')
    && (Array.isArray(p.adim) ? p.adim.length === 3 && p.adim.every((a) => tam(a, 0, 2)) : nesne(p.adim) && Object.entries(p.adim).every(([a, x]) => Object.hasOwn(ADIMLAR, a) && x === 1)) // dizi: Sürüm 46 ve öncesi
    && sayi(p.ilk) && sayi(p.son) && nesne(p.bitti)
    && (p.zor == null || (dizi(nota)(p.zor) && p.zor.length === 2)) && (p.ezgi == null || Object.hasOwn(EZGILER, p.ezgi)),
  rekor: (x) => hepsi((n) => tam(n, 0))(x) && Object.keys(x).every((k) => /^[a-z0-9-]+$/.test(k)),
};

/** Yedek metnini okur: { tarih, kayit }. Üfle yedeği değilse ya da bozuksa null; tanımadığı alanı atlar */
export function yedekOku(metin) {
  let y;
  try { y = JSON.parse(metin); } catch { return null; }
  if (!nesne(y) || y.uygulama !== 'ufle' || y.bicim !== 1 || !nesne(y.kayit)) return null;
  const tarih = new Date(y.tarih), kayit = {};
  if (Number.isNaN(+tarih)) return null;
  for (const [ad, denet] of Object.entries(ALAN)) {
    if (!(ad in y.kayit)) continue;
    if (!denet(y.kayit[ad])) return null;
    kayit[ad] = y.kayit[ad];
  }
  return { tarih, kayit };
}
