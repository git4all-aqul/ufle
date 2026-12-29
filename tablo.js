// Parmak tablosu: flüt ve karakterin iki eli, çalanın gözünden. Sol el karşıdan, sağ el çalanın yanından uzanır.
import { f, l, g, firca, TABLO_DOKU } from './resim.js';
const svg = (w, h, body) => `<svg class="art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

// Bir elin sırtı ve parmakları aynı ışıkta durur: gren bütün elin üstünden tek yönde koyulaşır, ek yeri belli olmaz
const isik = (ad, x1, y1, x2, y2) => `<linearGradient id="tablo-g${ad}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#222"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="tablo-m${ad}" maskUnits="userSpaceOnUse" x="-10" y="-60" width="420" height="340"><path d="M-10-60H410V280H-10z" fill="url(#tablo-g${ad})"/></mask>`;
const ISIK = `<defs>${isik('pencere', 60, 170, 130, 230)}${isik('sol', 56, 60, 180, 30)}${isik('sag', 222, 150, 326, 196)}</defs>`;
const deri = (d, renk, el) => `${f(d, renk)}<path d="${d}" fill="url(#tabloKoyu)" opacity="${renk === 'ten' ? 0.34 : 0.45}" mask="url(#tablo-m${el})"/>`;

/* Parmağın yarı eni kökten uca, w'nin katı: [yer, en]. Boğumlarda azıcık genişler, kemik aralarında incelir */
const PARMAK_EN = [[0, 0.52], [0.24, 0.475], [0.5, 0.5], [0.64, 0.43], [0.77, 0.445], [0.9, 0.42], [1, 0.39]];
const BAS_EN = [[0, 0.62], [0.3, 0.5], [0.46, 0.45], [0.64, 0.46], [0.74, 0.43], [0.88, 0.5], [1, 0.42]];
const ara = (tablo, u) => {
  const i = Math.max(1, tablo.findIndex(([k]) => k >= u)), [a, p] = tablo[i - 1], [b, q] = tablo[i], v = (u - a) / (b - a);
  return p + (q - p) * (1 - Math.cos(Math.PI * v)) / 2;
};
/** Üç boğumlu parmak. n: kök, orta boğum, üst boğum, uç [x, y]. w: en. bogum: orta ve üst boğumun yeri. Gölge sağda, her kemikte ayrı bir parça */
function parmak(el, n, w, en = PARMAK_EN, bogum = [0.5, 0.77], gorunur = true) {
  const N = 60, orta = [], p = [n[0], ...n, n.at(-1)], parca = n.length - 1;
  for (let i = 0; i <= N; i++) {
    const s = Math.min(parca - 1e-9, (i / N) * parca), k = Math.floor(s), v = s - k, [a, b, c, d] = p.slice(k, k + 4);
    const h = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * v + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * v * v + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v ** 3);
    orta.push([h(0), h(1)]);
  }
  const yol = [0];
  for (let i = 1; i <= N; i++) yol.push(yol[i - 1] + Math.hypot(orta[i][0] - orta[i - 1][0], orta[i][1] - orta[i - 1][1]));
  const boy = yol[N];
  /** Parmağın üstünde bir yer: u boyuna (0 kök, 1 uç), k enine (-1 sol kenar, 1 sağ kenar) */
  const yer = (u, k) => {
    const i = Math.max(1, yol.findIndex((y) => y >= u * boy - 1e-6)), v = (u * boy - yol[i - 1]) / (yol[i] - yol[i - 1]), a = orta[i - 1], b = orta[i];
    const o = orta[Math.max(0, i - 2)], s = orta[Math.min(N, i + 1)], tx = s[0] - o[0], ty = s[1] - o[1], h = Math.hypot(tx, ty), yon = ty > 0 ? -1 : 1;
    const uc = Math.min(1, ((1 - u) * boy) / (w * 0.42)), dip = Math.min(1, (u * boy) / (w * 0.5)), r = w * ara(en, u) * (1 - (1 - uc) ** 2.3) ** 0.5 * (1 - (1 - dip) ** 2) ** 0.5;
    return [a[0] + (b[0] - a[0]) * v - (ty / h) * yon * r * k, a[1] + (b[1] - a[1]) * v + (tx / h) * yon * r * k];
  };
  const yaz = (u, k) => yer(u, k).map((v) => v.toFixed(1)).join(' '), us = Array.from({ length: 41 }, (_, i) => 1 - (1 - i / 40) ** 1.6);
  const kenar = (k) => us.map((u) => yaz(u, k)), [b1, b2] = bogum;
  // Gölge payı: kemiklerin ortasında geniş, boğumda dar
  const pay = (u) => { if (u < 0.14) return 0; const [a, b, g] = u < b1 ? [0.14, b1, 0.6] : u < b2 ? [b1, b2, 0.62] : [b2, 1, 0.5], v = (u - a) / (b - a); return Math.max(u < b1 / 2 ? 0 : 0.12, g * Math.sin(Math.PI * v) ** 0.75); };
  const kivrim = (u, d, k1, k2, kalin) => l(`M${yaz(u, k1)}Q${yaz(u + d, (k1 + k2) / 2)} ${yaz(u, k2)}`, 'cizgiTen', kalin);
  const parla = (u1, u2) => f(`M${yaz(u1, -0.62)}Q${yaz((u1 + u2) / 2, -0.78)} ${yaz(u2, -0.6)}Q${yaz((u1 + u2) / 2, -0.3)} ${yaz(u1, -0.62)}Z`, 'tenIsik');
  const [tx, ty] = yer(1, 0), [ox, oy] = yer(1 - (w * 0.5) / boy, 0), aci = (Math.atan2(ty - oy, tx - ox) * 180) / Math.PI - 90, z = (...k) => k.map((v) => (v * w).toFixed(2)).join(' ');
  const tirnak = `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${aci.toFixed(1)})">${f(`M${z(-0.25, -0.2)}C${z(-0.2, -0.03)} ${z(0.2, -0.03)} ${z(0.25, -0.2)}C${z(0.29, -0.4)} ${z(0.28, -0.58)} ${z(0.22, -0.7)}C${z(0.13, -0.84)} ${z(-0.13, -0.84)} ${z(-0.22, -0.7)}C${z(-0.28, -0.58)} ${z(-0.29, -0.4)} ${z(-0.25, -0.2)}Z`, 'kirmizi')}${l(`M${z(-0.11, -0.6)}V${z(-0.36)}`, 'krem', 1)}</g>`;
  return `${deri(`M${kenar(1).join('L')}L${kenar(-1).reverse().join('L')}Z`, 'ten', el)}${deri(`M${kenar(1).join('L')}L${us.map((u) => yaz(u, 1 - 2 * pay(u) * 0.62)).reverse().join('L')}Z`, 'golge', el)}
    ${parla(b1 * 0.45, b1 * 0.92)}${parla(b1 * 1.1, b2 * 0.96)}${kivrim(b1, 0.03, -0.42, 0.34, 1)}${gorunur ? tirnak : ''}`;
}

/* Her parmak: [kök x, kök y, en, bükümün yana payı, kalkıkken ucun yeri, bastığı perdeler: [perde, uç x, uç y]] */
export const SOL = [
  [82, 26, 21, -2.5, [82, 72], [['L1', 72, 106]]],
  [106, 30, 21.5, 0, [115, 76], [['L2', 123, 109]]],
  [129, 25, 20, 2, [142, 70], [['L3', 149, 104]]],
  [149, 14, 17.500, 3.5, [168, 53], [['G#', 177, 71]]],
];
export const SAG = [
  [239, 188, 21, -2.5, [231, 130], [['R1', 227, 89]]],
  [262, 183, 21.5, 0, [258, 127], [['R2', 256, 88], ['D', 242, 112]]],
  [285, 188, 20, 1.5, [285, 131], [['R3', 284, 89], ['D#', 270, 112]]],
  [304, 200, 17.500, 3, [316, 158], [['Eb', 320, 129], ['C', 376, 133], ['C#', 345, 130]]],
];
/* Sol baş parmak borunun arkasında kalır: flütün arkası, çalanın yanından, küçük bir yuvarlak pencerede görünür. Avuç alttan sarar, baş parmak yukarı uzanıp kulakçığa basar.
   Sağ baş parmak borunun altında, elin arkasında durur, görünmez. */
const PENCERE = [80, 178, 43];
const arkadan = (basiyor) => {
  const [x, y, r] = PENCERE, halka = `cx="${x}" cy="${y}" r="${r}"`;
  return `<path d="M89 116h12L98 146H80z" fill="var(--r-krem)"/><clipPath id="tablo-pencere"><circle ${halka}/></clipPath><circle ${halka} fill="var(--r-deniz)"/>
    <g clip-path="url(#tablo-pencere)">${deri('M70 226C72 208 88 192 108 190C116 189 122 192 128 196V230H66Z', 'golge', 'pencere')}
      ${g('M30 148H130V186H30Z', 'gumus')}${f('M30 151H130V154.500H30Z', 'parlak')}${g('M30 176H130V186H30Z', 'gumusK')}<path d="M30 145H130" stroke="var(--r-gumusKK)" stroke-width="3.500"/>
      <path d="M52 146h5l1 12h-7zM80 146h6l1 10h-8z" fill="var(--r-gumusKK)"/>
      <path d="M54 154C62 153 65 159 64 167C63 175 58 179 52 178C45 177 43 171 45 164C46 158 49 154 54 154Z" fill="var(--r-gumus)" stroke="var(--r-cizgi)" stroke-width="1.800"/>
      <path d="M84 151C95 151 101 158 102 168C103 179 96 185 85 185C74 185 67 179 68 168C69 158 74 151 84 151Z" fill="var(--r-${basiyor ? 'altin' : 'krem'})" stroke="var(--r-cizgi)" stroke-width="1.800"/>
      ${basiyor ? parmak('pencere', [[106, 246], [96, 212], [87, 184], [84, 157]], 25, BAS_EN, [0.4, 0.7]) : parmak('pencere', [[104, 256], [88, 226], [76, 206], [70, 192]], 25, BAS_EN, [0.4, 0.7])}</g>
    <circle ${halka} fill="none" stroke="var(--r-krem)" stroke-width="3"/>`;
};
const SOL_SIRT = `${deri('M73 32C68.500 14 70 -4 77 -20L74 -50H150L149 -20C156 -8 160 2 158.500 14C156 26 151 34 146 38Q139 41 134 43Q124 49 114 46Q104 47 92 43C84 42 76 42 73 32Z', 'ten', 'sol')}${deri('M149 -20C156 -8 159 0 159 10C153 2 146 -8 136 -21Z', 'golge', 'sol')}
  ${deri('M90 42.500C91 34 93 26 95.500 17C98 26 100 35 103 46Q96 45.500 90 42.500ZM112 46C113.500 36 115 28 117.500 19C120 28 122 36 125 45.500Q118 48 112 46ZM134 43C135.500 32 137 24 139 14C142 22 146 28 150 34Q143 40 134 43Z', 'golge', 'sol')}
  ${g('M70 -52H154L152 -19C130 -26 98 -26 74 -19Z', 'eldiven')}${l('M74 -19Q112 -29 152 -19', 'eldivenC', 2.2)}${l('M92 -27L90 -40M113 -30V-44M134 -28L136 -41', 'eldivenC', 1.3)}`;
const SAG_SIRT = `${deri('M230 188Q237 172 250 171Q262 167 273 170Q286 172 297 181C308 185 313.500 192 313.500 201C313.500 214 309 222 304 231L306 262H236L238 231C231 218 226 204 230 188Z', 'ten', 'sag')}${deri('M313.500 203C313 214 309 222 304 231L306 262H288C290 238 304 222 313.500 203Z', 'golge', 'sag')}
  ${deri('M245 171.500Q251 170 257 169.500C254.500 179 253 187 250.500 197C248.500 188 247 180 245 171.500ZM267 169Q274 170 280 172C277 180 276 187 273.500 196C271 186 269 178 267 169ZM290 176Q297 180 303 184C299 191 297 198 294 206C292 196 291 186 290 176Z', 'golge', 'sag')}
  ${g('M233 230C256 222 288 222 309 230L313 264H231Z', 'eldiven')}${l('M233 230Q271 219 309 230', 'eldivenC', 2.2)}${l('M252 238V252M271 236V251M290 238V252', 'eldivenC', 1.3)}`;
/** [parmaklar, kök] çizer. don: elin [açısı, kayması]; serçe uzağa giderken sağ el bileğiyle birlikte döner */
const MERKEZ = [272, 236];
const el = (ad, parmaklar, on, [aci, kay] = [0, 0]) => parmaklar.map(([x, y, w, yan, bos, yerler]) => {
  const basan = yerler.find(([p]) => on.has(p)), [px, py] = basan ? basan.slice(1) : bos, c = Math.cos(aci), s = Math.sin(aci), dx = x - MERKEZ[0], dy = y - MERKEZ[1];
  const kx = aci ? MERKEZ[0] + kay + dx * c - dy * s : x, ky = aci ? MERKEZ[1] + dx * s + dy * c : y, b = basan ? [0.5, 0.77] : [0.54, 0.79];
  const nokta = (u, k) => [kx + (px - kx) * u + yan * k, ky + (py - ky) * u];
  return parmak(ad, [[kx, ky], nokta(b[0], 1), nokta(b[1], 0.7), [px, py]], w, PARMAK_EN, b);
}).join('');
const eller = (on) => {
  const don = on.has('C') ? [0.24, 10] : on.has('C#') ? [0.09, 3] : [0, 0];
  const sagda = (ic) => `<g transform="translate(${don[1]}) rotate(${((don[0] * 180) / Math.PI).toFixed(1)} ${MERKEZ.join(' ')})">${ic}</g>`;
  return SOL_SIRT + el('sol', SOL, on) + sagda(SAG_SIRT) + el('sag', SAG, on, don);
};

/** Parmaklar: gerçek flütün perde düzeni, çalanın gözünden, ağız tarafı solda. on: fingering.js'teki basılan perdeler. ad: iki çizim aynı sayfada dursun diye beneklerin adı. 390x292
    Krem perdelere parmak basar, basılan altın olur. Gümüş kapaklar mekanizmayla kendiliğinden iner kalkar.
    Üst kenar çalandan uzak yan (Sol♯ kolu orada), alt kenar çalana yakın yan (çubuklar, tril ve ayak kolları); baş parmağın kulakçığı arkada, pencerede. */
export function fluteChart(on, ad) {
  const ton = (id) => `fill="var(--r-${on.has(id) ? 'altin' : id ? 'krem' : 'gumus'})" stroke="var(--r-cizgi)" stroke-width="1.800"`;
  // Kapak: çubuktan gelen kol, delik kapağı ve ortasındaki çukur
  const kapak = (id, x, y = 98, r = 12.4) => `<path d="M${x - 3} ${y}h6L${x + 2} 124h-4z" fill="var(--r-gumusKK)"/><circle cx="${x}" cy="${y}" r="${r}" ${ton(id)}/><circle cx="${x}" cy="${y}" r="${r * 0.58}" stroke="var(--r-${on.has(id) ? 'altinK' : 'gumusK'})" stroke-width="1.500"/>`;
  const parca = (id, d) => `<path d="${d}" ${ton(id)}/>`;
  const direk = (x) => `<path d="M${x - 2} 112h4v14h-4z" fill="var(--r-gumusKK)"/><circle cx="${x}" cy="124" r="3.400" fill="var(--r-gumusK)"/>`;
  return svg(390, 292, `${TABLO_DOKU}${ISIK}<g transform="translate(0 40)">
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
    ${eller(on)}${arkadan(on.has('T'))}</g>`.replaceAll('#gren', '#tablo').replaceAll('tablo', ad));
}
