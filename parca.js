// Dosyadan eklenen parça: denetleyip kayda uygun hale getirir. Eklenen parça yalnızca telefonda durur. Tarayıcıya bağlı değil.
// Dosya: { uygulama: 'ufle-parca', ad, vurus, diyez?, hizlar?, notalar }, alanlar tunes.js'teki gibi.
// olcu: [3, 4] gibi, giris: ilk notadan önceki vuruş, olculer: parça içinde ölçü değişiyorsa [[kaçıncı notadan başlar, [2, 4]]]; hepsi isteğe bağlı.
// hizlar: parça içinde hız değişiyorsa [[kaçıncı notadan başlar, vuruş (ms)]]. Notanın dördüncü değeri önündeki çarpmalardır: [nota, vuruş, es, [nota]]
import { FLUTE_LOW, FLUTE_HIGH } from './pitch.js';

const VURUS = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 3.5, 4, 7.5, 8]; // çizilebilen nota değerleri; 2.5, 7.5 ve 8 bağlı yazılır
const sayi = (x, en, cok) => Number.isFinite(x) && x >= en && x <= cok;
const ses = (m) => Number.isInteger(m) && sayi(m, FLUTE_LOW, FLUTE_HIGH);
const nota = (n) => Array.isArray(n) && n.length >= 2 && n.length <= 4 && ses(n[0]) && VURUS.includes(n[1]) && (n.length === 2 || sayi(n[2], 0, 16))
  && (n.length < 4 || (Array.isArray(n[3]) && n[3].length <= 4 && n[3].every(ses)));

const olcuMu = (o) => Array.isArray(o) && o.length === 2 && Number.isInteger(o[0]) && sayi(o[0], 2, 12) && [2, 4, 8].includes(o[1]);

export const parcaMi = (p) => !!p && typeof p === 'object' && typeof p.ad === 'string' && p.ad.trim() === p.ad && p.ad.length > 0 && p.ad.length <= 24
  && sayi(p.vurus, 150, 2000) && (p.diyez === undefined || (Array.isArray(p.diyez) && p.diyez.every((d) => [3, 8, 10].includes(d))))
  && (p.hizlar === undefined || (Array.isArray(p.hizlar) && p.hizlar.every((h) => Array.isArray(h) && Number.isInteger(h[0]) && h[0] >= 0 && sayi(h[1], 150, 2000))))
  && (p.olcu === undefined || olcuMu(p.olcu)) && (p.giris === undefined || (p.olcu && sayi(p.giris, 0, 12) && p.giris % 0.25 === 0))
  && (p.olculer === undefined || (p.olcu && Array.isArray(p.olculer) && p.olculer.every((o) => Array.isArray(o) && Number.isInteger(o[0]) && o[0] > 0 && olcuMu(o[1]))))
  && Array.isArray(p.notalar) && p.notalar.length > 0 && p.notalar.length <= 2000 && p.notalar.every(nota);

/** Dosya metnini okur: { ad, vurus, diyez?, hizlar?, olcu?, giris?, olculer?, notalar }. Üfle parçası değilse null */
export function parcaOku(metin) {
  let p;
  try { p = JSON.parse(metin); } catch { return null; }
  if (p?.uygulama !== 'ufle-parca' || !parcaMi(p)) return null;
  const { ad, vurus, diyez, hizlar, olcu, giris, olculer, notalar } = p;
  return { ad, vurus, ...(diyez && { diyez }), ...(hizlar && { hizlar }), ...(olcu && { olcu }), ...(giris && { giris }), ...(olculer && { olculer }), notalar };
}

/** Listeye ekler; aynı adlısı varsa onun yerine geçer */
export const parcaEkle = (liste, p) => (liste.some((x) => x.ad === p.ad) ? liste.map((x) => (x.ad === p.ad ? p : x)) : [...liste, p]);
