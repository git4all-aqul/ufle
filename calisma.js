// Günlük çalışma: yedi günlük içerik, hangi günde olunduğu ve çalınanı izleme. Tarayıcıya bağlı değil.
export const EZGILER = {
  // Çocuk şarkıları ve Beethoven: telifsiz. Her satır bir ekran satırı: [nota, vuruş]
  tembel: { ad: 'Tembel Çocuk', bilgi: 'Frère Jacques melodisi', satirlar: [
    [[67, 1], [69, 1], [71, 1], [67, 1], [67, 1], [69, 1], [71, 1], [67, 1]], [[71, 1], [72, 1], [74, 2], [71, 1], [72, 1], [74, 2]],
    [[74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1], [67, 1]], [[74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1], [67, 1]],
    [[67, 1], [62, 1], [67, 2], [67, 1], [62, 1], [67, 2]]] },
  nese: { ad: 'Neşeye Övgü', bilgi: 'Beethoven', satirlar: [
    [[71, 1], [71, 1], [72, 1], [74, 1], [74, 1], [72, 1], [71, 1], [69, 1]], [[67, 1], [67, 1], [69, 1], [71, 1], [71, 1.5], [69, 0.5], [69, 2]],
    [[71, 1], [71, 1], [72, 1], [74, 1], [74, 1], [72, 1], [71, 1], [69, 1]], [[67, 1], [67, 1], [69, 1], [71, 1], [69, 1.5], [67, 0.5], [67, 2]]] },
  dun: { ad: 'Daha Dün Annemizin', bilgi: 'Çocuk şarkısı', satirlar: [
    [[67, 1], [67, 1], [74, 1], [74, 1], [76, 1], [76, 1], [74, 2]], [[72, 1], [72, 1], [71, 1], [71, 1], [69, 1], [69, 1], [67, 2]],
    [[74, 1], [74, 1], [72, 1], [72, 1], [71, 1], [71, 1], [69, 2]], [[74, 1], [74, 1], [72, 1], [72, 1], [71, 1], [71, 1], [69, 2]],
    [[67, 1], [67, 1], [74, 1], [74, 1], [76, 1], [76, 1], [74, 2]], [[72, 1], [72, 1], [71, 1], [71, 1], [69, 1], [69, 1], [67, 2]]] },
};

/** uzun: notalar. gecis: sırayla tekrarlanan notalar; 'av' ise karışık nota. ezgi: anahtar ve satır sayısı; null ise kendi seçer */
export const HAFTA = [
  { uzun: [71, 69], gecis: [71, 69, 67, 69], ezgi: 'tembel', satir: 2 },
  { uzun: [69, 67], gecis: [67, 69, 71, 72], ezgi: 'tembel', satir: 3 },
  { uzun: [71, 72], gecis: [72, 74], ezgi: 'nese', satir: 2 },
  { uzun: [67, 65], gecis: [71, 72, 74, 72], ezgi: 'nese' },
  { uzun: [74, 76], gecis: [74, 76], ezgi: 'dun', satir: 2 },
  { uzun: [67, 64], gecis: [67, 74], ezgi: 'dun' },
  { uzun: [71], gecis: 'av', ezgi: null },
];
export const NEFES = 3, TEKRAR = 4, EZGI_TEKRAR = 2;
export const OLCU = 71; // ilk ve son günün karşılaştırılan notası: Si4
/** Hedef nefes (ms): ilk hafta 4 saniye, her hafta 2 saniye uzar */
export const nefesHedefi = (hafta) => Math.min(12, 4 + 2 * hafta) * 1000;

export const YOK = 0, TAMAM = 1; // adımın hâli; Sürüm 19 ve öncesinde 2: geçildi
export const bosKayit = () => ({ hafta: 0, gun: 0, tarih: null, adim: [YOK, YOK, YOK], ilk: 0, son: 0, bitti: {}, zor: null }); // zor: o gün eklenen geçiş
/** Günün geçiş dizisi; zor geçiş varsa arkasına iki kez eklenir */
export const gecisDizisi = (gecis, zor) => (zor && gecis !== 'av' ? [...gecis, ...zor, ...zor] : gecis);
export const bittiMi = (p) => p.adim.every((a) => a === TAMAM);

/** Sıradaki adım; gün bittiyse -1. Adımlar sırayla açılır, bitenlere dönülebilir */
export const siradaki = (p) => p.adim.findIndex((a) => a !== TAMAM);

/** Kaydı bugüne getirir: biten günün ertesinde sıradaki güne geçer, yarım kalan gün baştan başlar */
export function bugune(p, tarih) {
  if (p.tarih === tarih) return p.adim.some((a) => a > TAMAM) ? { ...p, adim: p.adim.map((a) => (a === TAMAM ? a : YOK)) } : p;
  const q = { ...p, tarih, adim: [YOK, YOK, YOK] };
  if (p.adim.every(Boolean) && ++q.gun === HAFTA.length) { q.gun = 0; q.hafta++; }
  if (q.gun === 0) q.ilk = 0;
  if (q.gun === HAFTA.length - 1) q.son = 0;
  return q;
}

/** Bir adımı tamamlar; üçü de bitince gün tamamlanmış sayılır */
export function isaretle(p, i) {
  const q = { ...p, adim: p.adim.map((a, k) => (k === i ? TAMAM : a)) };
  return bittiMi(q) ? { ...q, bitti: { ...p.bitti, [p.tarih]: 1 } } : q;
}

/** Çalınanı nota sırasıyla karşılaştırır. tut: nota bu kadar sürünce geçer (0: duyulur duyulmaz) */
const TEKRAR_MS = 1800; // aynı nota arka arkaya gelince dil vuruşu duyulmasa da bu kadar sonra geçer
export class Izleyici {
  constructor(notalar, tut = 0) { Object.assign(this, { notalar, tut, i: 0, onceki: null, t: 0 }); }
  get bitti() { return this.i >= this.notalar.length; }
  /** Beklenen nota çalındı ama duyulmadı: ilerler */
  gec(t) { this.onceki = this.notalar[this.i]; this.t = t; this.i++; }
  /** r: NoteListener çıktısı. Döner: 'ileri' | 'yanlis' | null */
  push(r, t) {
    if (this.bitti || r.note === null) return null;
    const want = this.notalar[this.i];
    // Önceki notanın uzaması yanlış sayılmaz
    if (r.note !== want) return r.held > 150 && r.note !== this.onceki ? 'yanlis' : null;
    const ayni = this.onceki === want;
    if (!(ayni ? r.played || t - this.t > TEKRAR_MS : r.played ? !this.tut : r.held > this.tut)) return null;
    this.onceki = want; this.t = t; this.i++;
    return 'ileri';
  }
}
