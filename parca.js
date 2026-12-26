// Dosyadan eklenen parça: denetleyip kayda uygun hale getirir. Eklenen parça yalnızca telefonda durur. Tarayıcıya bağlı değil.
// Dosya: { uygulama: 'ufle-parca', ad, vurus, diyez?, notalar }, alanlar tunes.js'teki gibi.
import { FLUTE_LOW, FLUTE_HIGH } from './pitch.js';

const VURUS = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4]; // çizilebilen nota değerleri; 2.5 bağlı yazılır
const sayi = (x, en, cok) => Number.isFinite(x) && x >= en && x <= cok;
const nota = (n) => Array.isArray(n) && (n.length === 2 || n.length === 3) && Number.isInteger(n[0]) && sayi(n[0], FLUTE_LOW, FLUTE_HIGH)
  && VURUS.includes(n[1]) && (n.length === 2 || sayi(n[2], 0, 16));

export const parcaMi = (p) => !!p && typeof p === 'object' && typeof p.ad === 'string' && p.ad.trim() === p.ad && p.ad.length > 0 && p.ad.length <= 24
  && sayi(p.vurus, 150, 2000) && (p.diyez === undefined || (Array.isArray(p.diyez) && p.diyez.every((d) => [3, 8, 10].includes(d))))
  && Array.isArray(p.notalar) && p.notalar.length > 0 && p.notalar.length <= 2000 && p.notalar.every(nota);

/** Dosya metnini okur: { ad, vurus, diyez?, notalar }. Üfle parçası değilse null */
export function parcaOku(metin) {
  let p;
  try { p = JSON.parse(metin); } catch { return null; }
  if (p?.uygulama !== 'ufle-parca' || !parcaMi(p)) return null;
  const { ad, vurus, diyez, notalar } = p;
  return { ad, vurus, ...(diyez && { diyez }), notalar };
}

/** Listeye ekler; aynı adlısı varsa onun yerine geçer */
export const parcaEkle = (liste, p) => (liste.some((x) => x.ad === p.ad) ? liste.map((x) => (x.ad === p.ad ? p : x)) : [...liste, p]);
