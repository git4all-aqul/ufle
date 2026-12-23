// Hangi iki nota arasında zorlanıldığını bulur. Hız yerine kendi temposuna göre gecikmeye bakar. Tarayıcıya bağlı değil.
const YAVAS = 1.6;     // öbür geçişlerinden bu kat uzun süren geçiş zor sayılır
const ARA_MS = 10000;  // bundan uzun ara zorlanmak değil, mola sayılır
const EN_AZ = 2;       // bir kez takılmak rastlantı olabilir, en az bu kadar zorlanınca karar verilir
const ESIK = 0.4;      // denemelerin bu kadarı zorsa geçiş zordur

export class GecisOlcer {
  constructor() { this.ornek = []; this.kes(); }
  /** Zincir koptu: nefes, satır başı, örnek dinleme, geçilen nota */
  kes() { this.onceki = null; this.zor = false; }
  /** Beklenen nota gelmeden yanlış ses çıktı ya da yardım istendi */
  zorlandi() { this.zor = true; }
  /** m notası t anında doğru çalındı; sure: yazılı uzunluğu */
  nota(m, t, sure = 1) {
    const o = this.onceki;
    if (o && o.m !== m && (this.zor || t - o.t < ARA_MS)) this.ornek.push({ k: anahtar(o.m, m), oran: (t - o.t) / o.sure, zor: this.zor });
    this.onceki = { m, t, sure };
    this.zor = false;
  }
}
const anahtar = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;

/** Örnekleri kayda ekler. kayit: { 'nota-nota': { n: deneme, z: zorluk 0-1 } }; son denemeler daha ağır basar */
export function gecisEkle(kayit, ornek) {
  const temiz = ornek.filter((o) => !o.zor).map((o) => o.oran).sort((a, b) => a - b);
  const sinir = temiz.length < 4 ? Infinity : temiz[Math.floor(temiz.length / 2)] * YAVAS;
  const yeni = { ...kayit };
  for (const { k, oran, zor } of ornek) {
    const { n, z } = yeni[k] ?? { n: 0, z: 0 };
    yeni[k] = { n: n + 1, z: z + ((zor || oran > sinir ? 1 : 0) - z) * Math.max(0.25, 1 / (n + 1)) };
  }
  return yeni;
}

export const zorMu = (kayit, [a, b]) => { const g = kayit[anahtar(a, b)]; return !!g && g.z >= ESIK && Math.round(g.n * g.z) >= EN_AZ; };

/** En zor geçiş: [nota, nota]; yoksa null. dizi'de zaten yan yana olan seçilmez */
export function zorGecis(kayit, dizi) {
  if (!Array.isArray(dizi)) return null; // son gün karışık nota çalınır
  const yanYana = new Set(dizi.map((m, i) => anahtar(m, dizi[(i + 1) % dizi.length])));
  const [en] = Object.keys(kayit).filter((k) => !yanYana.has(k) && zorMu(kayit, k.split('-').map(Number))).sort((a, b) => kayit[b].z - kayit[a].z || kayit[b].n - kayit[a].n);
  return en ? en.split('-').map(Number) : null;
}
