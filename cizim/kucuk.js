import { yumusak as y, sekil as s, cizgi as c, teller, rng, ton } from './arac.js';
import { RENK as R, yaprak, dal, SOL_EL, BAS_ON } from './sahne.js';

const zemin = (w, h, renk) => ['renk', `<path d="M0 0H${w}V${h}H0Z" fill="${renk}"/>`];
const daire = (x, yy, r, renk) => ['renk', `<ellipse cx="${x}" cy="${yy}" rx="${r}" ry="${r * 0.985}" fill="${renk}" transform="rotate(20 ${x} ${yy})"/>`];

/** Plak: yivleri kazınmış, ışığı iki yana vurur */
function plak(x, yy, r) {
  let yiv = ''; const q = rng(8);
  for (let k = r * 0.42; k < r * 0.96; k += r * 0.03) yiv += `<circle cx="${x}" cy="${yy}" r="${k.toFixed(2)}" fill="none" stroke="${ton(0.02 + q() * 0.3)}" stroke-width="${(r * 0.013).toFixed(2)}"/>`;
  const dilim = (a, b, v) => { const p = (g) => `${(x + Math.cos(g) * r).toFixed(1)} ${(yy + Math.sin(g) * r).toFixed(1)}`; return s(`M${x} ${yy}L${p(a)}L${p((a + b) / 2)}L${p(b)}Z`, v, 0.55); };
  return `<clipPath id="pl"><circle cx="${x}" cy="${yy}" r="${r}"/></clipPath><circle cx="${x}" cy="${yy}" r="${r}" fill="${ton(0.1)}"/><g clip-path="url(#pl)">${yiv}${y(r * 0.07, dilim(-2.5, -1.9, 0.85) + dilim(0.64, 1.24, 0.7))}</g>`;
}
/** Tüy: tek nefes */
function tuy() {
  const sag = [], sol = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = 40 - t * 4 + Math.sin(t * 2) * 6, yy = 96 - t * 78, b = 20 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.13)) + 1; sag.push([x, yy, x + b * 0.5, yy - 5, x + b * 0.9, yy - 12, x + b, yy - 19]); sol.push([x, yy, x - b * 0.5, yy - 2, x - b * 0.9, yy - 7, x - b, yy - 14]); }
  return `<g transform="rotate(24 40 55)">${teller(sag, 330, { seed: 81, lo: 0.3, hi: 1, w: [0.5, 1.2], sap: 1 })}${teller(sol, 330, { seed: 82, lo: 0.06, hi: 0.6, w: [0.5, 1.2], sap: 1 })}
    ${c('M39 112C41 90 46 60 36 16', 0.03, 2.2)}${c('M39 112C41 90 46 60 36 16', 0.95, 0.8)}</g>`;
}
const boru = (x0, x1, yy, r, id) => `${s(`M${x0} ${yy - r}H${x1}V${yy + r}H${x0}Z`, 0.6)}${y(r * 0.16, s(`M${x0} ${yy - r * 0.75}H${x1}V${yy - r * 0.3}H${x0}Z`, 1, 0.95))}${y(r * 0.2, s(`M${x0} ${yy + r * 0.4}H${x1}V${yy + r}H${x0}Z`, 0.06, 0.85))}${c(`M${x0} ${yy - r}H${x1}M${x0} ${yy + r}H${x1}`, 0.04, r * 0.07)}`;
const kapak = (r, basili) => `<circle cx="${r + 2}" cy="${r + 2}" r="${r}" fill="${ton(basili ? 0.5 : 0.13)}" stroke="${ton(basili ? 0.95 : 0.85)}" stroke-width="1.6"/>
  ${y(1.6, `<path d="M${r * 0.45 + 2} ${r * 1.1 + 2}A${r * 0.62} ${r * 0.62} 0 0 1 ${r * 1.3 + 2} ${r * 0.42 + 2}" fill="none" stroke="${ton(basili ? 1 : 0.5)}" stroke-width="2.6"/>`)}<circle cx="${r + 2}" cy="${r + 2}" r="${r * 0.6}" fill="${ton(basili ? 0.74 : 0.07)}" stroke="${ton(basili ? 0.1 : 0.35)}" stroke-width=".8"/>`;
const mandal = (basili) => `<rect x="2" y="2" width="44" height="26" rx="11" fill="${ton(basili ? 0.5 : 0.13)}" stroke="${ton(basili ? 0.95 : 0.85)}" stroke-width="1.6"/>${y(1.6, c('M12 9H34', basili ? 1 : 0.5, 3))}${y(2, c('M12 23H36', 0, 3, 0.6))}`;

function mikrofon() {
  let tel = ''; for (let i = -4; i <= 4; i++) tel += `<path d="M${100 + i * 7.6} 22Q${100 + i * 9.4} 66 ${100 + i * 7.6} 112" stroke="${ton(i < 0 ? 0.72 : 0.42)}" stroke-width="2.4" fill="none"/>`;
  const g = 'M100 14C124 14 138 32 138 58V80C138 106 122 122 100 122C78 122 62 106 62 80V58C62 32 76 14 100 14Z';
  return `<clipPath id="mk"><path d="${g}"/></clipPath>${s('M95 120H105V176H95Z', 0.35)}${y(1.6, s('M96 120H99V176H96Z', 1))}
    ${s('M66 182C66 172 80 170 100 170C120 170 134 172 134 182Z', 0.3)}${y(2, c('M74 176Q92 172 104 173', 0.95, 2.4))}
    ${c('M56 62V84C56 112 74 130 100 130C126 130 144 112 144 84V62', 0.1, 6)}${c('M55 62V84C55 112 73 129 99 129', 0.7, 1.4)}
    ${s(g, 0.12)}<g clip-path="url(#mk)">${tel}${y(10, s('M112 10C130 40 130 100 108 126H146V10Z', 0, 0.6))}${y(8, s('M72 26C64 50 66 90 78 110L88 104C80 80 80 50 88 24Z', 1, 0.35))}${s('M56 60H144V78H56Z', 0.62)}${y(3, s('M56 72H144V79H56Z', 0.06, 0.8))}${y(2, s('M60 61H112V65H60Z', 1, 0.9))}${c('M56 60H144M56 78H144', 0.03, 1.4)}</g>${c(g, 0.03, 2.4)}`;
}

function piyano(w, yy, h, n) { // engravürlü tuşlar
  const b = w / n; let g = s(`M0 ${yy}H${w}V${yy + h}H0Z`, 0.93), q = rng(9);
  for (let i = 0; i < n; i++) g += `${y(1.4, c(`M${(i + 1) * b - 1.6} ${yy}V${yy + h}`, 0.45, 2.4, 0.7))}${c(`M${(i + 1) * b} ${yy}V${yy + h}`, 0.03, 0.9)}`;
  for (let i = 0; i < n; i++) if (![2, 6].includes(i % 7)) { const x = (i + 1) * b; g += `${s(`M${x - b * 0.31} ${yy}H${x + b * 0.31}V${yy + h * 0.6}H${x - b * 0.31}Z`, 0.05)}${y(0.7, s(`M${x - b * 0.2} ${yy}H${x - b * 0.06}V${yy + h * 0.52}H${x - b * 0.2}Z`, 0.42 + q() * 0.1))}`; }
  return g + y(3, s(`M0 ${yy - 2}H${w}V${yy + 4}H0Z`, 0, 0.8));
}
const kusak = (r, renk, k = 9) => `<path d="M${50 - r} 78A${r} ${r} 0 0 1 ${50 + r} 78" fill="none" stroke="${renk}" stroke-width="${k}"/>`;

/** ad: { w, h, olcek, zemin?, kat: [[tur, svg]] } */
export const KUCUK = {
  // Bölüm afişleri, 80x104
  'afis-uzun': { w: 80, h: 104, olcek: 3, kat: [zemin(80, 104, R.hardal), daire(42, 48, 29, R.krem), ['gri', tuy()]] },
  'afis-av': { w: 80, h: 104, olcek: 3, kat: [zemin(80, 104, R.krem), daire(38, 58, 27, R.mavi),
    ['gri', `<g transform="rotate(6 40 52)">${s('M43.500 74V22H47V74Z', 0.06)}<ellipse cx="33" cy="75" rx="14.500" ry="10.500" transform="rotate(-20 33 75)" fill="${ton(0.12)}"/>${y(3, `<ellipse cx="29" cy="71" rx="6" ry="3.500" transform="rotate(-24 29 71)" fill="${ton(0.95)}"/>`)}</g>`],
    ['renk', yaprak(48, 22, 34, 34) + yaprak(48, 34, 38, 26)]] },
  'afis-parmak': { w: 80, h: 104, olcek: 3, kat: [zemin(80, 104, R.kirmizi), daire(40, 40, 29, R.krem), ['gri', `<g transform="translate(-198 -292) scale(1.17)">${SOL_EL}</g>`]] },
  'afis-ezgi': { w: 80, h: 104, olcek: 3, kat: [zemin(80, 104, R.deniz), ['gri', plak(40, 56, 32)], daire(40, 56, 11.5, R.hardal), ['gri', `<circle cx="40" cy="56" r="1.800" fill="${ton(0)}"/>`], ['renk', dal('M74 6C72 26 66 38 54 48', [[73, 18, 150, 22], [70, 28, 40, 18], [66, 36, 170, 20]], 2.2)]] },
  // Plak kapağı, 100x100: yağmur, gökkuşağı, piyano
  'kapak-valse': { w: 100, h: 100, olcek: 6, kat: [zemin(100, 100, R.krem), ['renk', `<path d="M10 8l-4 15M27 20l-4 15M46 5l-4 15M64 14l-4 12M84 5l-4 15M95 26l-4 14M10 46l-4 14" stroke="${R.mavi}" stroke-width="1.300" stroke-linecap="round"/>`],
    ['renk', kusak(42, R.kirmizi) + kusak(33.2, R.hardal) + kusak(24.4, R.deniz) + kusak(15.6, R.mavi)], ['gri', piyano(100, 74, 26, 9)]] },
  // Dinle beklerken, 200x200
  mikrofon: { w: 200, h: 200, olcek: 3, kat: [daire(100, 96, 92, R.krem), ['renk', dal('M56 196C40 168 34 136 46 100', [[52, 188, -170, 30], [46, 172, -20, 28], [41, 152, -160, 34], [41, 128, -24, 30], [46, 101, -92, 36]], 2.6)], ['gri', mikrofon()], ['renk', yaprak(104, 150, -28, 30)]] },
  // Parmaklar: flütün gövdesi, basılı ve boş perdeler
  'flut-govde': { w: 390, h: 90, olcek: 2.4, kat: [['gri', `${boru(-6, 292, 45, 23)}${boru(292, 396, 45, 21)}
    ${[[42, 50], [287, 297]].map(([a, b]) => s(`M${a} 19H${b}V71H${a}Z`, 0.42) + y(1.4, s(`M${a} 24H${b}V33H${a}Z`, 1, 0.9)) + y(2, s(`M${a} 58H${b}V71H${a}Z`, 0.03, 0.8)) + c(`M${a} 19V71M${b} 19V71`, 0.03, 1.2)).join('')}
    <path d="M-10 12Q16 5 34 18Q42 42 32 62Q14 76 -10 68Z" fill="${ton(0.72)}" stroke="${ton(0.04)}" stroke-width="1.400"/>${y(3, s('M-10 56Q14 60 34 48L32 62Q14 76 -10 68Z', 0.1, 0.8))}${y(2, c('M-6 18Q16 12 30 22', 1, 3.5))}<ellipse cx="9" cy="37" rx="11" ry="7" fill="${ton(0.02)}"/>`]] },
  'perde-0': { w: 37, h: 37, olcek: 3, kat: [['gri', kapak(16.5, false)]] },
  'perde-1': { w: 37, h: 37, olcek: 3, kat: [['pirinc', kapak(16.5, true)]] },
  'mandal-0': { w: 48, h: 30, olcek: 3, kat: [['gri', mandal(false)]] },
  'mandal-1': { w: 48, h: 30, olcek: 3, kat: [['pirinc', mandal(true)]] },
  // Uygulama simgesi, kare
  simge: { w: 200, h: 200, olcek: 5.12, bicim: 'png', kat: [zemin(200, 200, R.mavi), daire(110, 84, 80, R.krem), ...BAS_ON] },
};
