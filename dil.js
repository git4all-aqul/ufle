// Dil vuruşu eğitimi: vuruşları sayar, aşamaları ve hızı belirler. Tarayıcıya bağlı değil.
// Beklenen nota ve hız belli olduğu için genel nota dinleyicisinden daha yumuşak vuruşu da duyar.
// Dil ani bir çukur açar; titreşimde ses ağır ağır azalıp çoğalır. O yüzden hemen önceki şiddetle karşılaştırılır.
const ONCE_MS = 100;  // çukurdan önceki şiddet bu aralıktan alınır
const DUSUS = 0.5;    // şiddet bunun altına inerse dil değmiştir
const DONUS = 0.65;   // yeniden bunun üstüne çıkınca vuruş sayılır
const DONUS_MS = 120; // çukurdan bu kadar geç dönen ses vuruş değildir
const ARA = 0.4;      // iki vuruş arası en az bu kadar vuruş; titreşim ikinci kez sayılmaz

export const VURUS = 4;
export const BPM = 60, BPM_ADIM = 10, BPM_COK = 160;
export const DENEME = { tek: 4, hiz: 8 };
/** O gün açık olan aşamalar: önce flütsüz ve tek nota, iki gün sonra hızlanma, iki gün sonra parçada */
export const asamalar = ({ hafta, gun }) => { const n = hafta * 7 + gun; return ['fisilti', 'tek', ...(n >= 2 ? ['hiz'] : []), ...(n >= 4 ? ['parcada'] : [])]; };
/** Hızlanma rekorun biraz altından başlar ki yeni rekora yol kalsın */
export const ilkHiz = (rekor = 0) => Math.max(BPM + BPM_ADIM, Math.min(BPM_COK, rekor) - 3 * BPM_ADIM);
export const sonrakiHiz = (bpm, tamam) => (tamam ? Math.min(BPM_COK, bpm + BPM_ADIM) : bpm);

/** Parçada art arda gelen notalar, her biri dört kez; iki nota bir satır */
export function tekrarlari(satirlar, enCok = 4) {
  const notalar = [...new Set(satirlar.flatMap((s) => s.filter(([m], i) => s[i - 1]?.[0] === m).map(([m]) => m)))].slice(0, enCok);
  const satir = [];
  for (let i = 0; i < notalar.length; i += 2) satir.push(notalar.slice(i, i + 2).flatMap((m) => Array.from({ length: VURUS }, () => [m, 1])));
  return satir;
}

/** Bir nefeste dört vuruş. push her karede çağrılır; döner: { yeni: vuruş duyuldu, bitti } */
export class DilSayar {
  constructor(vurusMs) { Object.assign(this, { vurusMs, sayi: 0, t0: null, son: -Infinity, once: [], cukur: null }); }
  /** caliyor: beklenen nota duyuluyor. basladi: dinleyici notayı yeni duydu. dip: şiddetin son kareden beri indiği en alt yer */
  push({ caliyor, basladi, level, dip }, t) {
    // Dördüncü vuruş da duyulsun, beşincisi sayılmasın
    if (this.t0 !== null && t - this.t0 > (VURUS - 0.5) * this.vurusMs) return { yeni: false, bitti: true };
    if (!caliyor && !this.cukur) return { yeni: false, bitti: false };
    this.once = this.once.filter((o) => t - o.t <= ONCE_MS);
    const taban = this.cukur?.taban ?? Math.max(0, ...this.once.map((o) => o.level));
    this.once.push({ t, level });
    let dondu = false;
    if (dip < taban * DUSUS) this.cukur = { taban, t };
    else if (this.cukur) {
      dondu = caliyor && level > taban * DONUS;
      if (dondu || t - this.cukur.t > DONUS_MS) this.cukur = null;
    }
    if (!basladi && !(this.t0 !== null && dondu)) return { yeni: false, bitti: false };
    if (t - this.son < ARA * this.vurusMs) return { yeni: false, bitti: false };
    this.t0 ??= t;
    this.son = t; this.sayi++;
    return { yeni: true, bitti: false };
  }
}
