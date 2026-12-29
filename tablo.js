// Parmak tablosu: flüt ve karakterin iki eli, çalanın gözünden. Sol el karşıdan, sağ el çalanın yanından uzanır.
import { f, l, g, firca, TABLO_DOKU } from './resim.js';
const svg = (w, h, body) => `<svg class="art" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// Bir elin sırtı ve parmakları aynı ışıkta durur: gren bütün elin üstünden tek yönde koyulaşır, ek yeri belli olmaz
const isik = (ad, x1, y1, x2, y2) => `<linearGradient id="tablo-g${ad}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#222"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="tablo-m${ad}" maskUnits="userSpaceOnUse" x="-10" y="-40" width="420" height="300"><path d="M-10-40H410V260H-10z" fill="url(#tablo-g${ad})"/></mask>`;
const ISIK = `<defs>${isik('sol', 66, 60, 176, 30)}${isik('sag', 222, 150, 322, 196)}</defs>`;
const deri = (d, renk, el) => `${f(d, renk)}<path d="${d}" fill="url(#tabloKoyu)" opacity="${renk === 'ten' ? 0.4 : 0.5}" mask="url(#tablo-m${el})"/>`;

/** Kökten (kx, ky) uca (px, py) hafif kavisli, düz ve yumuşak bir parmak. w: en, kavis: yana sapma. Gölge hep sağda, tırnak uçta; kokGolge: gölge elin kenarından kesilmeden sürsün */
function parmak(el, kx, ky, px, py, w, kavis = 0, kokGolge = 0) {
  const dx = px - kx, dy = py - ky, boy = Math.hypot(dx, dy), ox = (kx + px) / 2 - (dy / boy) * kavis, oy = (ky + py) / 2 + (dx / boy) * kavis, N = 34;
  const yon = dy > 0 ? -1 : 1, sol = [], sag = [], ic = [];
  let son;
  for (let i = 0; i <= N; i++) {
    const u = 1 - (1 - i / N) ** 1.7, x = (1 - u) ** 2 * kx + 2 * u * (1 - u) * ox + u * u * px, y = (1 - u) ** 2 * ky + 2 * u * (1 - u) * oy + u * u * py;
    const tx = 2 * (1 - u) * (ox - kx) + 2 * u * (px - ox), ty = 2 * (1 - u) * (oy - ky) + 2 * u * (py - oy), b = Math.hypot(tx, ty), nx = (-ty / b) * yon, ny = (tx / b) * yon;
    const kalan = Math.min(1, ((1 - u) * boy) / (w * 0.46)), r = w * (0.56 - 0.1 * u + 0.025 * Math.sin(u * 9.4)) * Math.sqrt(1 - (1 - kalan) ** 2.2) * Math.sqrt(1 - (1 - Math.min(1, (u * boy + 0.5) / (w * 0.5))) ** 2);
    const yaz = (k) => `${(x + nx * r * k).toFixed(1)} ${(y + ny * r * k).toFixed(1)}`;
    sag.push(yaz(1)); sol.unshift(yaz(-1)); ic.unshift(yaz(1 - Math.max(u < 0.5 ? kokGolge : 0, 0.62 * Math.sin(Math.PI * Math.min(1, u * 0.96)) ** 0.8)));
    son = Math.atan2(ty, tx);
  }
  const n = (...k) => k.map((v) => (v * w).toFixed(2)).join(' ');
  return `${deri(`M${sag.join('L')}L${sol.join('L')}Z`, 'ten', el)}${deri(`M${sag.join('L')}L${ic.join('L')}Z`, 'golge', el)}<g transform="translate(${px} ${py}) rotate(${((son * 180) / Math.PI - 90).toFixed(1)})">${
    f(`M${n(-0.26, -0.24)}C${n(-0.21, -0.04)} ${n(0.21, -0.04)} ${n(0.26, -0.24)}C${n(0.3, -0.45)} ${n(0.29, -0.66)} ${n(0.22, -0.82)}C${n(0.12, -0.95)} ${n(-0.12, -0.95)} ${n(-0.22, -0.82)}C${n(-0.29, -0.66)} ${n(-0.3, -0.45)} ${n(-0.26, -0.24)}Z`, 'kirmizi')}${l(`M${n(-0.11, -0.7)}V${n(-0.42)}`, 'krem', 1)}</g>`;
}

/* Her parmak: [kök x, kök y, en, kavis, kalkıkken ucun yeri, bastığı perdeler: [perde, uç x, uç y]] */
export const SOL = [
  [80, 30, 20, 3, [74, 74], [['L1', 72, 106]]],
  [105, 20, 21, -2, [118, 72], [['L2', 123, 109]]],
  [129, 24, 20, -2, [147, 68], [['L3', 149, 104]]],
  [149, 27, 17, -4, [178, 47], [['G#', 178, 73]]],
];
export const SAG = [
  [235, 188, 20, 2, [229, 130], [['R1', 227, 89]]],
  [262, 184, 21, 0, [257, 129], [['R2', 256, 88], ['D', 242, 112]]],
  [288, 189, 20, -2, [285, 131], [['R3', 284, 89], ['D#', 270, 112]]],
  [308, 202, 17, -3, [319, 162], [['Eb', 320, 129], ['C', 376, 133], ['C#', 345, 130]]],
];
const BAS_PARMAK = parmak('sol', 112, 88, 103, 157, 22.500, 3);
const SOL_SIRT = `${deri('M69.500 40C66 24 71 12 78 -2L74 -30H152L150 -6C157 6 164 16 164 30C160 42 150 44 145 39C138 44 126 42 119 36C110 40 98 42 92 38C86 46 74 46 69.500 40Z', 'ten', 'sol')}${deri('M139 -8C152 4 164 16 164 30C162 36 159 38 155 37C156 26 146 12 130 -6Z', 'golge', 'sol')}
  ${firca([97, 8, 100, 17, 103, 25], 'cizgiTen', 1.8)}${firca([117, 8, 122, 17, 127, 27], 'cizgiTen', 1.8)}
  ${g('M70 -30H156L153 -4C130 -11 100 -11 75 -4Z', 'eldiven')}${l('M75 -4Q113 -14 153 -4', 'eldivenC', 2.2)}`;
const SAG_SIRT = `${deri('M224.500 184C229 172 242 170 249 175C256 168 270 168 276 175C283 172 296 173 301 181C308 182 317 188 317.500 198C317.500 210 313 217 308 224L310 250H238L236 222C228 212 222 198 224.500 184Z', 'ten', 'sag')}${deri('M317.500 200C317.500 210 313 217 308 224L310 250H296C297 228 306 216 308 200Z', 'golge', 'sag')}
  ${firca([264, 190, 265, 200, 267, 209], 'cizgiTen', 1.8)}${firca([288, 193, 286, 202, 285, 210], 'cizgiTen', 1.8)}
  ${g('M234 222C256 215 290 215 312 222L316 250H232Z', 'eldiven')}${l('M234 222Q273 212 312 222', 'eldivenC', 2.2)}`;
const el = (ad, parmaklar, on, kay = 0) => parmaklar.map(([kx, ky, w, kavis, bos, yerler]) => { const [, x, y] = yerler.find(([p]) => on.has(p)) ?? ['', ...bos]; return parmak(ad, kx + kay, ky, x, y, w, kavis, w < 18 ? 0.6 : 0); }).join('');
/** Serçe uzaktaki Do ve Do♯ perdelerine giderken sağ el de o yana kayar */
const eller = (on) => {
  const kay = on.has('C') ? 20 : on.has('C#') ? 9 : 0;
  return `${SOL_SIRT}${el('sol', SOL, on)}<g transform="translate(${kay})">${SAG_SIRT}</g>${el('sag', SAG, on, kay)}`;
};

/** Parmaklar: gerçek flütün perde düzeni, çalanın gözünden, ağız tarafı solda. on: fingering.js'teki basılan perdeler. ad: iki çizim aynı sayfada dursun diye beneklerin adı. 390x258
    Krem perdelere parmak basar, basılan altın olur. Gümüş kapaklar mekanizmayla kendiliğinden iner kalkar.
    Üst kenar çalandan uzak yan (Sol♯ kolu orada), alt kenar çalana yakın yan (çubuklar, tril ve ayak kolları). */
export function fluteChart(on, ad) {
  const ton = (id) => `fill="var(--r-${on.has(id) ? 'altin' : id ? 'krem' : 'gumus'})" stroke="var(--r-cizgi)" stroke-width="1.800"`;
  // Kapak: çubuktan gelen kol, delik kapağı ve ortasındaki çukur
  const kapak = (id, x, y = 98, r = 12.4) => `<path d="M${x - 3} ${y}h6L${x + 2} 124h-4z" fill="var(--r-gumusKK)"/><circle cx="${x}" cy="${y}" r="${r}" ${ton(id)}/><circle cx="${x}" cy="${y}" r="${r * 0.58}" stroke="var(--r-${on.has(id) ? 'altinK' : 'gumusK'})" stroke-width="1.500"/>`;
  const parca = (id, d) => `<path d="${d}" ${ton(id)}/>`;
  const direk = (x) => `<path d="M${x - 2} 112h4v14h-4z" fill="var(--r-gumusKK)"/><circle cx="${x}" cy="124" r="3.400" fill="var(--r-gumusK)"/>`;
  return svg(390, 258, `${TABLO_DOKU}${ISIK}<g transform="translate(0 22)">
    ${parca('', 'M76 128C84 126 88 131 86 139C84 146 73 146 71 139C69 133 70 129 76 128Z')}${parca('T', 'M101 126C112 126 117 133 119 143C121 156 113 163 103 163C93 163 87 156 88 144C89 134 92 126 101 126Z')}${on.has('T') ? BAS_PARMAK : ''}
    <path d="M-6 82H300v34H-6zM300 84H396v30H300z" fill="var(--r-gumus)"/><path d="M-6 107H300v9H-6zM300 106H396v8H300z" fill="var(--r-gumusK)"/><path d="M-6 85H300v3H-6zM300 87H396v3H300z" fill="var(--r-parlak)"/>
    <path d="M296 79h8v40h-8z" fill="var(--r-gumusK)"/>
    <path d="M8 122.500H294M310 122.500H388" stroke="var(--r-gumusKK)" stroke-width="3"/>
    ${[36, 109, 212, 292, 312, 388].map(direk).join('')}
    <path d="M164 74h7l2 14h-9z" fill="var(--r-gumusKK)"/>
    ${kapak('', 11, 112, 7)}${kapak('', 27, 112, 7)}
    ${kapak('', 50, 98, 8.5)}${kapak('L1', 72, 98, 10.800)}${kapak('', 97)}${kapak('L2', 123)}${kapak('L3', 149, 93)}${kapak('', 175, 93)}${kapak('', 201)}${kapak('R1', 227)}${kapak('R2', 256)}${kapak('R3', 284)}
    ${parca('G#', 'M163 78C159 72 160 58 168 56C178 54 190 58 189 65C188 71 176 70 172 78Z')}
    ${parca('D', 'M239 126L238 111C237 103 246 103 245 111L244 126Z')}${parca('D#', 'M267.500 126L266.500 111C265.500 103 274.500 103 273.500 111L272.500 126Z')}
    ${kapak('', 322, 93)}${kapak('', 349, 101)}${kapak('', 376, 101)}
    ${parca('Eb', 'M318 126C326 125 331 130 331 137C331 146 326 151 319 151C311 151 307 145 307 138C307 131 311 127 318 126Z')}${parca('C#', 'M336 127H353C356 127 357 129 357 132V144C357 147 355 149 352 149H339C335 149 334 147 334 144V130Z')}${parca('C', 'M363 127H379C382 127 383 129 383 132V142C383 147 380 149 376 149H364C361 149 360 147 360 144V130Z')}
    ${eller(on)}</g>`.replaceAll('#gren', '#tablo').replaceAll('tablo', ad));
}
