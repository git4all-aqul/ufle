// Günlük çalışma: yedi günlük içerik, hangi günde olunduğu ve çalınanı izleme. Tarayıcıya bağlı değil.
import { asamalar } from './dil.js';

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

/**
 * Günün parçası ve kaç satırı. Parça kar topu gibi büyür: her gün baştan çalınır, üstüne yeni satır eklenir.
 * ezgi null ise çalan kendi seçer. karisik: Geçiş'te notalar sırasız gelir. İki haftada bir başa döner
 */
export const HAFTALAR = [
  [{ ezgi: 'tembel', satir: 2 }, { ezgi: 'tembel', satir: 3 }, { ezgi: 'tembel', satir: 5 }, { ezgi: 'nese', satir: 2 }, { ezgi: 'nese', satir: 3 }, { ezgi: 'nese', satir: 4 }, { ezgi: null, karisik: true }],
  [{ ezgi: 'dun', satir: 2 }, { ezgi: 'dun', satir: 3 }, { ezgi: 'dun', satir: 4 }, { ezgi: 'dun', satir: 5 }, { ezgi: 'dun', satir: 6 }, { ezgi: 'tembel', satir: 5 }, { ezgi: null, karisik: true }],
];
export const GUN_SAYISI = 7;
export const gunu = (p) => HAFTALAR[p.hafta % HAFTALAR.length][p.gun];
export const NEFES = 3, GECIS_BOY = 8, DAKIKA_MS = 60000;
export const HIZLAR = [['Yavaş', 1200], ['Orta hız', 60000 / 70], ['Gerçek hız', 600]]; // bir vuruşun süresi (ms)
export const HIZ_TEKRAR = 2; // parça her hızda bu kadar çalınır
export const OLCU = 71; // ilk ve son günün karşılaştırılan notası: Si4
/** Hedef nefes (ms): ilk hafta 4 saniye, her hafta 2 saniye uzar */
export const nefesHedefi = (hafta) => Math.min(12, 4 + 2 * hafta) * 1000;

/* ---- parçadan egzersiz ---- */
export const bolum = ({ ezgi, satir }) => EZGILER[ezgi].satirlar.slice(0, satir);
/** Isınma: bölümdeki her nota bir kez. Rahat olan Si'den aşağı iner, sonra yukarı çıkar */
export function notalari(satirlar) {
  const hepsi = [...new Set(satirlar.flat().map(([m]) => m))];
  return [...hepsi.filter((m) => m <= OLCU).sort((a, b) => b - a), ...hepsi.filter((m) => m > OLCU).sort((a, b) => a - b)];
}
/** Bölümde yan yana gelen farklı nota çiftleri, parçadaki sırayla. Satır arasında nefes alınır, orası sayılmaz */
export function gecisleri(satirlar) {
  const cift = new Map();
  for (const s of satirlar) s.forEach(([m], i) => { const o = s[i - 1]?.[0]; if (o && o !== m) cift.set(`${Math.min(o, m)}-${Math.max(o, m)}`, cift.get(`${Math.min(o, m)}-${Math.max(o, m)}`) ?? [o, m]); });
  return [...cift.values()];
}
/** Geçiş satırları: her çift gidip gelerek çalınır. Zor geçiş sonda bir satır daha gelir */
export const gecisSatirlari = (satirlar, zor) => [...gecisleri(satirlar), ...(zor ? [zor] : [])].map((c) => Array.from({ length: GECIS_BOY }, (_, i) => [c[i % 2], 0]));

/* ---- günün adımları ---- */
export const ADIMLAR = { ufle: 'Üfle', dil: 'Dil vuruşu', gecis: 'Geçiş', parca: 'Parça', gorev: 'Meydan okuma' };
export const SIRA = Object.keys(ADIMLAR);
export const GOREVLER = ['nefes', 'dakika', 'hatasiz'];
export const gorevi = (p) => GOREVLER[(p.hafta * GUN_SAYISI + p.gun) % GOREVLER.length];
/** Günün parçası: { ezgi, satir, eski }; son gün çalan henüz seçmediyse null. eski: dünden bilinen satırlar, yenisi yoksa hepsi */
export function parcasi(p) {
  const g = gunu(p), ezgi = g.ezgi ?? p.ezgi, dun = p.gun ? gunu({ ...p, gun: p.gun - 1 }) : null;
  if (!ezgi) return null;
  const satir = g.satir ?? EZGILER[ezgi].satirlar.length;
  return { ezgi, satir, eski: dun?.ezgi === ezgi ? dun.satir : g.satir ? 0 : satir };
}

export const TAMAM = 1;
/** adim: biten adımlar { ad: 1 }. zor: o gün eklenen geçiş.  ezgi: son gün seçilen parça */
export const bosKayit = () => ({ hafta: 0, gun: 0, tarih: null, adim: {}, ilk: 0, son: 0, bitti: {}, zor: null, ezgi: null });
export const bittiMi = (p) => SIRA.every((a) => p.adim[a] === TAMAM);

/** Sıradaki adım; gün bittiyse null. Adımlar sırayla açılır, bitenlere dönülebilir */
export const siradaki = (p) => SIRA.find((a) => p.adim[a] !== TAMAM) ?? null;

/** Sürüm 46 ve öncesi: adim [uzun ses, geçiş, parça], değerler 0, 1 ya da 2 (geçildi) */
function yeniBicim(p, tarih) {
  if (!Array.isArray(p.adim)) return p;
  const tam = (a) => a === TAMAM || (a && p.tarih !== tarih);
  const biten = p.adim.every(tam) ? SIRA : ['ufle', 'gecis', 'parca'].filter((_, i) => tam(p.adim[i]));
  return { ...p, ezgi: null, adim: Object.fromEntries(biten.map((a) => [a, TAMAM])) };
}

/** Kaydı bugüne getirir: biten günün ertesinde sıradaki güne geçer, yarım kalan gün baştan başlar */
export function bugune(kayit, tarih) {
  const p = yeniBicim(kayit, tarih);
  if (p.tarih === tarih) return p;
  const q = { ...p, tarih, adim: {} };
  if (!bittiMi(p)) return q;
  Object.assign(q, { gun: p.gun + 1, ezgi: null });
  if (q.gun === GUN_SAYISI) { q.gun = 0; q.hafta++; }
  if (q.gun === 0) q.ilk = 0;
  if (q.gun === GUN_SAYISI - 1) q.son = 0;
  return q;
}

/** Bir adımı tamamlar; hepsi bitince gün tamamlanmış sayılır */
export function isaretle(p, ad) {
  const q = { ...p, adim: { ...p.adim, [ad]: TAMAM } };
  return bittiMi(q) ? { ...q, bitti: { ...p.bitti, [p.tarih]: 1 } } : q;
}

const vurusu = (satirlar) => satirlar.flat().reduce((t, [, b]) => t + b, 0);
/** Çalışmanın kabaca kaç dakika süreceği. Nefes, düşünme ve satır başı payı içinde */
export function dakikasi(p) {
  const bugun = parcasi(p) ?? { ezgi: 'nese' }, s = bolum(bugun);
  let ms = notalari(s).length * NEFES * (nefesHedefi(p.hafta) + 5000);
  ms += [0, 65, 125, 140][asamalar(p).length - 1] * 1000;
  ms += gunu(p).karisik ? 25000 : gecisSatirlari(s, p.zor).length * (GECIS_BOY * 900 + 2500);
  ms += HIZLAR.reduce((t, [, h]) => t + vurusu(s) * h * PAY + 3000, 0) * HIZ_TEKRAR;
  return Math.round((ms + 70000 + SIRA.length * 5000) / 60000);
}
const PAY = 1.3;

/** Çalınanı nota sırasıyla karşılaştırır. tut: nota bu kadar sürünce geçer (0: duyulur duyulmaz) */
const TEKRAR_MS = 1800; // aynı nota arka arkaya gelince dil vuruşu duyulmasa da bu kadar sonra geçer
export class Izleyici {
  /** uzunluk(i): parçada i. notadan önceki notanın yazılı süresi (ms); çalışın başında null. Tekrar notası o kadar tutulunca da geçer */
  constructor(notalar, tut = 0, uzunluk = () => null) { Object.assign(this, { notalar, tut, uzunluk, i: 0, onceki: null, t: 0 }); }
  get bitti() { return this.i >= this.notalar.length; }
  /** Beklenen nota çalındı ama duyulmadı: ilerler */
  gec(t) { this.onceki = this.notalar[this.i]; this.t = t; this.i++; }
  /** r: NoteListener çıktısı. Döner: 'ileri' | 'yanlis' | null */
  push(r, t) {
    if (this.bitti || r.note === null) return null;
    let want = this.notalar[this.i];
    const uzun = this.uzunluk(this.i);
    // Hızlı tekrarda dil vuruşu duyulmayabilir: sonraki nota geldiyse tekrar da çalınmıştır
    if (uzun !== null && this.onceki === want && r.played && r.note !== want && r.note === this.notalar[this.i + 1]) want = this.notalar[++this.i];
    // Önceki notanın uzaması yanlış sayılmaz
    if (r.note !== want) return r.held > 150 && r.note !== this.onceki ? 'yanlis' : null;
    const ayni = this.onceki === want;
    if (!(ayni ? r.played || t - this.t > (uzun === null ? TEKRAR_MS : Math.max(500, uzun + 100)) : r.played ? !this.tut : r.held > this.tut)) return null;
    this.onceki = want; this.t = t; this.i++;
    return 'ileri';
  }
}
