// Çizim yardımcıları: tohumlu rastgelelik, saç/yün telleri, yumuşak gölge.
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => +n.toFixed(2);
/** 0-1 arası gri ton */
export const ton = (v) => { const n = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${n},${n},${n})`; };
/** Yumuşak gölge: b = bulanıklık */
export const yumusak = (b, icerik, ek = '') => `<g style="filter:blur(${b}px)" ${ek}>${icerik}</g>`;
export const sekil = (d, v, o = 1, ek = '') => `<path d="${d}" fill="${ton(v)}" opacity="${o}" ${ek}/>`;
export const cizgi = (d, v, w, o = 1) => `<path d="${d}" fill="none" stroke="${ton(v)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const ara = (a, b, t) => a + (b - a) * t;
const bez = (p, t) => { const q = 1 - t, i = (k) => q * q * q * p[k] + 3 * q * q * t * p[k + 2] + 3 * q * t * t * p[k + 4] + t * t * t * p[k + 6]; return [i(0), i(1)]; };
/** Eğrinin t0-t1 parçası */
function parca(p, t0, t1) { const n = 9; let d = ''; for (let i = 0; i <= n; i++) { const [x, y] = bez(p, ara(t0, t1, i / n)); d += `${i ? 'L' : 'M'}${f(x)} ${f(y)}`; } return d; }
/** Kılavuz eğriler [x0,y0,x1,y1,x2,y2,x3,y3] arasını tellerle doldurur. */
export function teller(kilavuz, n, { seed = 1, lo = 0.05, hi = 0.3, w = [1, 2.4], sap = 4, kisa = 0, o = 1, isik = null } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const u = r() * (kilavuz.length - 1), k = Math.min(kilavuz.length - 2, Math.floor(u)), t = u - k;
    const p = kilavuz[k].map((v, j) => ara(v, kilavuz[k + 1][j], t) + (r() - 0.5) * sap * (j > 5 ? 2.2 : 1));
    const a = isik ? isik[0] + (r() - 0.5) * 0.3 : kisa ? r() * (1 - kisa) : 0, b = isik ? isik[1] + (r() - 0.5) * 0.3 : kisa ? a + kisa : 1;
    s += `<path d="${parca(p, Math.max(0, a), Math.min(1, b))}" stroke="${ton(ara(lo, hi, r() ** 1.5))}" stroke-width="${f(ara(w[0], w[1], r()))}"/>`;
  }
  return `<g fill="none" stroke-linecap="round" opacity="${o}">${s}</g>`;
}
/** Yünlü doku: şeklin içine kısa kıvrımlar */
export function yun(kutu, n, { seed = 3, lo = 0.35, hi = 0.85, boy = 7, w = 1.4 } = {}) {
  const r = rng(seed), [x, y, g, h] = kutu; let s = '';
  for (let i = 0; i < n; i++) { const a = r() * 6.28, b = boy * (0.5 + r()), c = (r() - 0.5) * boy * 1.6;
    s += `<path d="M${f(x + r() * g)} ${f(y + r() * h)}q${f(Math.cos(a) * b / 2 - Math.sin(a) * c)} ${f(Math.sin(a) * b / 2 + Math.cos(a) * c)} ${f(Math.cos(a) * b)} ${f(Math.sin(a) * b)}" stroke="${ton(ara(lo, hi, r()))}" stroke-width="${f(w * (0.6 + r() * 0.8))}"/>`; }
  return `<g fill="none" stroke-linecap="round">${s}</g>`;
}
