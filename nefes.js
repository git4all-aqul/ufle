// Flütsüz nefes çalışması: al, tut, ver. Verme süresi yavaş yavaş uzar. Tarayıcıya bağlı değil.
export const AL = 4, TUT = 4;
/** Her nefeste kaç saniyede verileceği */
export const VER = [4, 4, 6, 6, 8, 8];
const SURE = (i) => (AL + TUT + VER[i]) * 1000;
export const TOPLAM = VER.reduce((a, _, i) => a + SURE(i), 0);

/** Başlangıçtan ms sonra ne yapılıyor: { nefes, evre, kalan (sn), dolu (0-1) }. Bittiyse null */
export function nefesAni(ms) {
  let i = 0, t = Math.max(0, ms);
  while (i < VER.length && t >= SURE(i)) t -= SURE(i++);
  if (i === VER.length) return null;
  t /= 1000;
  if (t < AL) return { nefes: i, evre: 'al', kalan: Math.ceil(AL - t), dolu: t / AL };
  t -= AL;
  if (t < TUT) return { nefes: i, evre: 'tut', kalan: Math.ceil(TUT - t), dolu: 1 };
  t -= TUT;
  return { nefes: i, evre: 'ver', kalan: Math.ceil(VER[i] - t), dolu: 1 - t / VER[i] };
}
