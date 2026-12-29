// Ana sayfadaki karakter: kısa bir ezgiyi gerçek parmaklarıyla çalar gibi oynar, dinlenir, yeniden başlar. Ses çıkmaz.
import { pressed } from './fingering.js';

// Neşeye Övgü'nün ilk cümlesi: [nota, vuruş]
const EZGI = [[76, 1], [76, 1], [77, 1], [79, 1], [79, 1], [77, 1], [76, 1], [74, 1], [72, 1], [72, 1], [74, 1], [76, 1], [76, 1.5], [74, 0.5], [74, 2]];
const VURUS = 400, ILK = 1200, DINLEN = 9000;
const PARMAK = { Eb: 'Eb', R3: 'R3', R2: 'R2', R1: 'R1', L1: 'L1', L2: 'L2', L3: 'L3', Gis: 'G#' };
let kutu = null, zaman = 0, no = -1;

const sonra = (ms, is) => { clearTimeout(zaman); zaman = setTimeout(is, ms); };
/** nota null ise eller dinlenir: bütün parmaklar perdede */
function poz(nota) {
  const basili = nota && pressed(nota);
  for (const [sinif, perde] of Object.entries(PARMAK)) kutu.querySelector(`.${sinif}`)?.classList.toggle('kalkik', !!basili && !basili.has(perde));
  kutu.querySelector('.agiz')?.classList.toggle('ufler', !!basili);
}
function adim() {
  if (++no >= EZGI.length) { no = -1; poz(null); if (!az()) sonra(DINLEN, adim); return; }
  const [nota, vurus] = EZGI[no], agiz = kutu.querySelector('.agiz');
  poz(nota);
  agiz?.classList.add('dil'); // her notada dil vuruşu
  setTimeout(() => agiz?.classList.remove('dil'), 70);
  sonra(vurus * VURUS, adim);
}
const az = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Resim her çizildiğinde çağrılır. Hareketi azaltan ayarda kendiliğinden başlamaz, dokununca çalar */
export function calmayaBasla(el) {
  calmaBitir();
  kutu = el;
  el.onclick = () => { if (no < 0) adim(); };
  if (!az()) sonra(ILK, adim);
}
export function calmaBitir() {
  clearTimeout(zaman);
  no = -1;
  if (kutu) poz(null);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) calmaBitir(); }); // dönünce app.js resmi yeniden çizer
