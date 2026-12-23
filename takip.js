// Çalışma takibi: günlük süre, hedef, art arda günler. days: { '2026-1-5': ms }
export const HEDEFLER = [2, 5, 10, 15, 20, 30, 45, 60]; // dakika
const SAYILIR = 1000; // bu kadar ses çıkan gün çalışılmış sayılır

export const gunAnahtari = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const kaydir = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const calisti = (days, d) => (days[gunAnahtari(d)] ?? 0) >= SAYILIR;
/** Hedefin ne kadarı doldu, 0-1. bitti: günlük çalışması tamamlanan günler, onlar dolu sayılır */
export const oran = (days, d, hedef, bitti = {}) => (bitti[gunAnahtari(d)] ? 1 : calisti(days, d) ? Math.min(1, days[gunAnahtari(d)] / (hedef * 60000)) : 0);

/** Bu haftanın yedi günü, pazartesiden */
export function hafta(days, hedef, simdi = new Date(), bitti = {}) {
  const bugun = (simdi.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => { const d = kaydir(simdi, i - bugun); return { d, on: calisti(days, d), oran: oran(days, d, hedef, bitti), bugun: i === bugun, gelecek: i > bugun }; });
}

/** Art arda çalışılan gün. Bugün henüz çalışılmadıysa dünden sayar, seri bozulmuş görünmez. */
export function seri(days, simdi = new Date()) {
  let d = calisti(days, simdi) ? simdi : kaydir(simdi, -1), n = 0;
  while (calisti(days, d)) { n++; d = kaydir(d, -1); }
  return n;
}

/** Ayın takvimi: baştaki boş kutular null */
export function ay(days, hedef, yil, a, simdi = new Date(), bitti = {}) {
  const bos = (new Date(yil, a, 1).getDay() + 6) % 7, son = new Date(yil, a + 1, 0).getDate(), bugun = gunAnahtari(simdi);
  return [...Array(bos).fill(null), ...Array.from({ length: son }, (_, i) => { const d = new Date(yil, a, i + 1); return { d, on: calisti(days, d), oran: oran(days, d, hedef, bitti), bugun: gunAnahtari(d) === bugun, gelecek: d > simdi }; })];
}

/** 45 sn, 12 dk, 3 sa 20 dk */
export function sure(ms) {
  const dk = Math.floor(ms / 60000);
  return ms < 60000 ? `${Math.floor(ms / 1000)} sn` : dk < 60 ? `${dk} dk` : `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''}`;
}
