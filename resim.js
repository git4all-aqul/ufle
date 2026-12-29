// Ana sayfa afişi: elle yazılmış SVG, üstünde baskı greni (img/gren*.png). Renkler style.css'teki --r-* değişkenlerinden gelir.
export const f = (d, renk, ek = '') => `<path d="${d}" fill="var(--r-${renk})" ${ek}/>`;
export const l = (d, renk, w = 1.6, ek = '') => `<path d="${d}" fill="none" stroke="var(--r-${renk})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ek}/>`;

/** Kuru uçlu fırça: noktalardan geçen, basıncı değişen tek çizgi. n: [x, y, x, y, ...], uc: uçta kalan kalınlık oranı */
export function firca(n, renk, w = 3, uc = 0.15, ek = '') {
  const p = [];
  for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1]]);
  const orta = [], adim = 7;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    for (let k = 0; k < adim + (i === p.length - 2); k++) {
      const u = k / adim, h = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3);
      orta.push([h(0), h(1)]);
    }
  }
  const son = orta.length - 1, sol = [], sag = [];
  orta.forEach(([x, y], i) => {
    const o = orta[Math.max(0, i - 1)], s = orta[Math.min(son, i + 1)], dx = s[0] - o[0], dy = s[1] - o[1], b = Math.hypot(dx, dy) || 1, u = i / son;
    const basinc = uc + (1 - uc) * Math.sin(Math.PI * u ** 0.75), titre = 1 + 0.12 * Math.sin(i * 0.55 + n[0]) + 0.06 * Math.sin(i * 1.3 + n[1]), r = (w / 2) * basinc * titre;
    sol.push(`${(x - (dy / b) * r).toFixed(1)} ${(y + (dx / b) * r).toFixed(1)}`);
    sag.unshift(`${(x + (dy / b) * r).toFixed(1)} ${(y - (dx / b) * r).toFixed(1)}`);
  });
  return f(`M${sol.join('L')}L${sag.join('L')}Z`, renk, ek);
}
const fircalar = (dizi, renk, w, uc) => dizi.map((n) => firca(n, renk, w, uc)).join('');

/* Gren: rengin üstüne benekli gölge ya da ışık. [doku, yön, güç]; yön boşsa her yere eşit */
const GREN = {
  mont: [['Koyu', 'alt', 0.7], ['Isik', 'ust', 0.16]], montA: [['Isik', 'ust', 0.3], ['Koyu', 'alt', 0.55]], eldiven: [['Koyu', 'alt', 0.7], ['Isik', 'ust', 0.22]],
  ten: [['Koyu', 'sag', 0.45]], golge: [['Koyu', 'sag', 0.6]], sac: [['Koyu', 'alt', 0.4], ['Isik', 'ust', 0.3]], kas: [['Koyu', 'sag', 0.4]], kirpik: [['Isik', 'sol', 0.26]],
  yun: [['Koyu', 'alt', 0.55], ['Isik', 'sol', 0.32]], yunK: [['Koyu', 'sag', 0.7]],
  kirmizi: [['Koyu', 'alt', 0.55], ['Isik', 'ust', 0.18]], kirmiziK: [['Koyu', 'alt', 0.7]],
  altin: [['Koyu', 'alt', 0.55]], altinK: [['Koyu', '', 0.25]], gumus: [['Koyu', 'alt', 0.22]], gumusK: [['Koyu', '', 0.14]],
};
/** Grenli dolgu. buyuk: baş kendi büyük ölçüsünde çizildiği için oradaki benek de büyür */
export const g = (d, renk, buyuk = '') => f(d, renk) + GREN[renk].map(([doku, yon, guc]) => `<path d="${d}" fill="url(#gren${doku}${buyuk})" opacity="${guc}" ${yon ? `mask="url(#gren-${yon})"` : ''}/>`).join('');
const G = (d, renk) => g(d, renk, 'B');
/** Plak kapaklarının grenli dolgusu; benekleri KAPAK_DOKU'dan alır */
export const gk = (d, renk) => g(d, renk).replaceAll('#gren', '#kapak');
const yonlu = (ad, x1, y1, x2, y2) => `<linearGradient id="gg-${ad}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset=".12" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="gren-${ad}" maskContentUnits="objectBoundingBox"><path d="M-.1-.1H1.1V1.1H-.1Z" fill="url(#gg-${ad})"/></mask>`;
const benek = (ad, dosya, n, olcek = '') => `<pattern id="${ad}" width="${n}" height="${n}" patternUnits="userSpaceOnUse" ${olcek}><image href="img/${dosya}.png" width="${n}" height="${n}"/></pattern>`;
const DOKU = `<defs>${benek('grenKoyu', 'gren', 128)}${benek('grenIsik', 'gren-isik', 128)}${benek('grenKoyuB', 'gren', 128, 'patternTransform="scale(2.7)"')}${benek('grenIsikB', 'gren-isik', 128, 'patternTransform="scale(2.7)"')}${benek('kagit', 'kagit', 200)}
  ${yonlu('sag', 0, 0.2, 1, 0.6)}${yonlu('sol', 1, 0.6, 0, 0.1)}${yonlu('alt', 0.4, 0, 0.6, 1)}${yonlu('ust', 0.6, 1, 0.3, 0)}</defs>`;
/** Gizli ekrandaki afişin benekleri başka çizime yaramaz; kapaklar kendi kopyasını, daha ince benekle kullanır */
export const KAPAK_DOKU = `<svg class="art" width="0" height="0" style="position:absolute" aria-hidden="true">${DOKU.replaceAll('id="gren', 'id="kapak').replaceAll('gg-', 'kgg-').replaceAll('width="128" height="128"', 'width="70" height="70"')}</svg>`;
/** Parmak tablosunun kendi kopyası */
export const TABLO_DOKU = DOKU.replaceAll('id="gren', 'id="tablo').replaceAll('gg-', 'tgg-');

const BAS = 'translate(166 82) scale(.372) rotate(-7 230 445)';
const GOZLUK = ['M146 92C160 80 190 78 208 86C214 104 210 128 198 138C184 146 166 144 156 134C147 122 142 106 146 92Z', 'M244 84C270 72 320 72 350 86C356 108 348 134 330 144C308 154 280 152 264 140C250 126 242 104 244 84Z'];

/* Kâhkül: saç ayrımından iner, alında ince tutamlara ayrılır. Tutam: kök x, y, uç x, y, ucun yana kıvrımı (- sol, + sağ), genişlik */
const tutamYolu = ([x, y, a, b, k], u) => { const v = 1 - u, o = a - k, h = b - y; return [v ** 3 * x + 3 * v * v * u * (x + (o - x) * 0.5) + 3 * v * u * u * o + u ** 3 * a, v ** 3 * y + 3 * v * v * u * (y + h * 0.42) + 3 * v * u * u * (y + h * 0.86) + u ** 3 * b]; };
/** Dipte geniş, uca doğru incelen tutam */
function tutam(n, renk) {
  const sol = [], sag = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12, [x, y] = tutamYolu(n, u), [qx, qy] = tutamYolu(n, u + 0.02), m = Math.hypot(qx - x, qy - y), r = (n[5] / 2) * (1 - u) ** 0.75, dx = ((qy - y) / m) * r, dy = ((qx - x) / m) * r;
    sol.push(`${(x - dx).toFixed(1)} ${(y + dy).toFixed(1)}`);
    sag.unshift(`${(x + dx).toFixed(1)} ${(y - dy).toFixed(1)}`);
  }
  return f(`M${sol.join('L')}L${sag.join('L')}Z`, renk);
}
const tutamlar = (dizi, renk) => dizi.map((n) => tutam(n, renk)).join('');
/** Ayrımdan tutamın içine süzülen tek tel */
const tel = (n, renk, w) => firca([268 + (n[0] - 268) * 0.12, 142, 268 + (n[0] - 268) * 0.68, 166, n[0], n[1], ...tutamYolu(n, 0.4), ...tutamYolu(n, 0.8)], renk, w, 0.1);
const TUTAM = [[183, 196, 152, 302, -13, 15], [194, 196, 168, 286, -11, 12], [206, 195, 184, 293, -12, 12], [217, 195, 198, 274, -11, 10], [228, 195, 208, 285, -13, 11], [238, 195, 232, 266, 9, 9], [248, 195, 232, 282, -11, 10], [262, 195, 268, 270, 10, 9], [272, 195, 268, 284, -9, 9], [284, 195, 302, 277, 13, 11], [296, 195, 304, 264, -7, 9], [306, 196, 328, 286, 14, 11], [318, 196, 340, 272, 12, 10], [329, 197, 356, 292, 15, 12], [341, 198, 370, 282, 13, 11], [357, 202, 397, 322, 15, 20]];
const KAHKUL = `${tutamlar([[196, 196, 178, 278, -9, 9], [222, 194, 212, 272, 8, 8], [250, 194, 246, 272, -8, 8], [278, 194, 286, 274, 9, 8], [306, 196, 316, 270, -7, 8], [334, 198, 358, 284, 11, 9]], 'sacK')}
  ${G('M268 134C222 142 192 164 174 204C184 200 194 206 204 201C216 206 226 200 238 204C250 200 262 205 274 201C286 205 298 200 310 204C322 201 334 207 346 206C356 208 364 214 372 226C362 188 326 146 268 134Z', 'sac')}
  ${tutamlar(TUTAM, 'sac')}${[1, 5, 8, 10, 14].map((i) => tel(TUTAM[i], 'sacK', 2.8)).join('')}${[0, 3, 6, 9, 11, 13].map((i) => tel(TUTAM[i], 'sacIsik', 3.4)).join('')}
  ${tutamlar([[200, 200, 192, 300, 10, 2.6], [234, 200, 246, 288, 12, 2.4], [290, 200, 280, 290, -12, 2.4], [324, 200, 322, 296, -10, 2.4], [346, 204, 384, 300, 18, 2.6]], 'sac')}`;

function bas(bere) {
  const yuz = 'M196 146C164 190 148 236 150 268C151 284 156 294 152 310C146 330 144 346 148 366C152 400 164 436 182 470C198 502 224 526 250 528C282 528 316 500 346 464C374 428 388 390 392 340L402 200C360 120 240 100 196 146Z';
  const arka = G('M262 84C360 60 450 118 470 230C482 320 466 400 488 450C504 484 536 500 576 492C556 526 516 538 480 530C440 540 390 530 350 500L180 520C150 520 116 510 96 494C112 488 118 480 118 464C104 440 112 400 110 350C108 230 140 110 262 84Z', 'sac');
  const on = `${G(yuz, 'ten')}
    ${G('M336 150C320 226 356 280 348 332C340 384 302 416 290 466C284 494 270 516 250 528C282 528 316 500 346 464C374 428 388 390 392 340L402 180Z', 'golge')}
    ${G('M233 268C230 304 238 348 249 376C255 392 244 404 227 403C236 396 236 385 231 370C224 334 224 300 233 268Z', 'golge')}
    ${G('M160 300C174 284 200 286 212 306C200 318 172 318 160 300ZM250 306C274 278 322 280 350 302C326 326 278 326 250 306Z', 'golge')}
    ${G('M152 300C166 318 194 322 214 307C200 330 166 330 152 300ZM248 305C274 326 322 326 356 296C340 334 276 342 248 305Z', 'kirpik')}
    ${l('M156 312L142 320M164 320L153 332M340 320L354 330M349 311L366 317', 'kirpik', 4)}
    ${G('M150 268C164 246 190 242 214 254L213 262C192 254 170 256 150 268ZM242 258C274 232 326 232 368 266C328 248 282 250 244 268Z', 'kas')}
    ${l('M205 326C204 348 200 364 197 377C194 391 199 401 209 403', 'golge', 3.6)}${l('M205 403Q211 408 218 404.500M230 405Q237 408 243 403.500', 'kirpik', 3)}
    ${G('M388 318C402 302 424 312 420 340C416 366 402 382 388 380Z', 'ten')}${l('M398 330C408 324 414 334 408 348', 'golge', 4)}
    <circle cx="402" cy="412" r="27" fill="none" stroke="var(--r-altin)" stroke-width="9"/>
    ${G('M262 76C196 84 150 124 130 192C114 252 116 340 118 400C120 444 106 476 62 488C100 504 136 496 146 474C138 446 132 410 138 350C142 292 148 236 184 196C206 172 240 152 266 142C296 168 330 196 352 236C372 270 380 292 392 312C412 300 432 316 424 346C418 372 404 388 398 400C424 440 420 480 440 506C470 534 530 536 584 494C540 500 506 484 494 440C474 380 486 300 470 224C446 114 360 54 262 76Z', 'sac')}
    ${fircalar([[300, 96, 372, 134, 420, 206, 436, 290, 448, 376, 452, 440, 478, 492], [432, 340, 434, 390, 444, 440, 464, 482, 494, 514], [140, 210, 126, 280, 124, 350, 130, 420, 122, 470], [470, 300, 470, 360, 480, 430, 508, 480]], 'sacK', 9, 0.3)}
    ${fircalar([[284, 90, 384, 126, 440, 200, 458, 290, 464, 370, 474, 440, 506, 488], [340, 176, 382, 236, 408, 292], [222, 118, 170, 158, 140, 210, 128, 270], [120, 330, 124, 400, 116, 452, 90, 484]], 'sacIsik', 6, 0.3)}
    `;
  const agiz = `${f('M184 456C196 445 207 440 215 445C224 440 242 445 266 453C242 460 212 461 184 456Z', 'dudak')}${G('M191 460C212 465 244 464 260 458C252 477 236 483 220 482C205 480 195 471 191 460Z', 'kirmizi')}`;
  const sapka = bere ? `${G('M122 226C100 130 160 36 292 22C420 10 496 96 478 232C400 160 200 150 122 226Z', 'yun')}
    ${G('M330 22C436 30 494 110 478 232C462 214 442 200 416 190C434 120 404 52 330 22Z', 'yunK')}
    ${l('M176 156C180 104 212 64 256 44M236 140C240 100 262 66 296 46M300 136C306 100 314 74 330 52M362 144C370 110 372 86 366 62', 'yunK', 5)}
    ${G('M114 212C162 128 418 120 486 220C495 238 492 260 480 274C473 282 463 281 456 273C396 202 208 202 144 268C136 276 124 275 119 263C110 246 107 228 114 212Z', 'yun')}
    ${G('M410 160C442 172 468 192 486 220C495 238 492 260 480 274C473 282 463 281 456 273C440 255 422 241 400 231C414 208 418 184 410 160Z', 'yunK')}
    ${l('M142 194L152 238M174 174L183 216M210 161L216 204M249 153L251 197M290 151V195M331 153L327 197M370 161L362 205M405 175L393 218M437 194L424 234M464 218L450 252', 'yunK', 5)}
    ${G('M344 84C392 84 446 128 482 206L470 210C438 150 394 112 346 106Z', 'kirpik')}
    ${GOZLUK.map((d) => `${f(d, 'cam')}${l(d, 'kirpik', 11)}`).join('')}${l('M208 98Q226 82 246 94', 'kirpik', 11)}
    ${f('M156 96L178 92L160 124C154 116 153 104 156 96ZM268 92L300 88L272 132C262 122 260 104 268 92ZM312 88L322 89L288 139L280 137Z', 'lila', 'opacity=".7"')}` : '';
  return Object.fromEntries(Object.entries({ arka, on, kahkul: KAHKUL, sapka, agiz: `<g class="agiz">${agiz}</g>` }).map(([ad, ic]) => [ad, `<g transform="${BAS}">${ic}</g>`]));
}

/* Eller gerçek tutuşa göre: sağ elin (uzaktaki) avucu bize bakar, parmaklar arkadan gelip perdelere basar, başparmak boruyu alttan taşır.
   Sol elin (yüze yakın) sırtı görünür, parmaklar borunun üstünden sola uzanır. Görünen parmak uçlarında kırmızı ojeli tırnak var. */
const tirnak = (d, isik) => `${f(d, 'kirmizi')}${l(isik, 'krem', 0.9)}`;
const eldiven = (x) => `${g(`M${x} 325C${x - 3} 338 ${x - 1} 352 ${x + 5} 362L${x + 41} 358C${x + 47} 344 ${x + 49} 328 ${x + 46} 316Q${x + 22} 312 ${x} 325Z`, 'eldiven')}${l(`M${x} 325Q${x + 22} 312 ${x + 46} 316`, 'eldivenC', 2.2)}${l(`M${x + 12} 333l1.500 14M${x + 23} 330l0 14M${x + 34} 328l-1.500 14`, 'eldivenC', 1.2)}`;
/** Sağ elin parmağı: flütün arkasından gelir, üstten öne bükülür, ucu perdeye basar. x,y: parmak ucu */
const basan = (x, y, a, b, w, ad = '') => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="parmak ${ad}">${g(`M${-w * 0.42} -3C${-w * 0.44} 2.500 ${w * 0.4} 3 ${w * 0.43} -3C${w * 0.54} ${-b * 0.45} ${w * 0.56} ${-b * 0.75} ${w * 0.4} ${-b * 0.95}C${w * 0.2} ${-b * 1.12} ${-w * 0.3} ${-b * 1.1} ${-w * 0.44} ${-b * 0.9}C${-w * 0.56} ${-b * 0.7} ${-w * 0.5} ${-b * 0.4} ${-w * 0.42} -3Z`, 'ten')}${g(`M${w * 0.12} 1C${w * 0.3} 1 ${w * 0.42} -0.500 ${w * 0.43} -3C${w * 0.54} ${-b * 0.45} ${w * 0.56} ${-b * 0.75} ${w * 0.4} ${-b * 0.95}C${w * 0.3} ${-b * 0.7} ${w * 0.26} ${-b * 0.3} ${w * 0.12} 1Z`, 'golge')}${tirnak(`M${-w * 0.27} -1.200C${-w * 0.2} 0.700 ${w * 0.16} 0.800 ${w * 0.25} -1.200C${w * 0.3} -3.500 ${w * 0.3} ${-w * 0.6} ${w * 0.2} ${-w * 0.76}C${w * 0.08} ${-w * 0.9} ${-w * 0.14} ${-w * 0.9} ${-w * 0.23} ${-w * 0.76}C${-w * 0.32} ${-w * 0.6} ${-w * 0.32} -3.500 ${-w * 0.27} -1.200Z`, `M${-w * 0.14} ${-w * 0.62}V${-w * 0.36}`)}</g></g>`;
// Sağ el, flütün arkasında kalan kısım: avuç, bilek ve boruyu alttan taşıyan başparmak
const EL_ARKA = `${g('M97 342C93 328 89 314 90 297L146 289C148 306 148 324 143 340Z', 'ten')}${g('M90 298L147 290.500L147.500 297C132 299 122 303 114 309C107 306 98 307 90.500 311Z', 'golge')}${g('M112 342C109 328 113 316 122 308C129 302 136 298 142 296L137 302C126 308 119 318 121 342Z', 'golge')}
  ${fircalar([[96, 318, 101, 325, 103, 336], [103, 312, 108, 320, 109, 332]], 'cizgiTen', 1.3)}
  ${g('M121 342C117 325 122 314 131 306C137 301 142 296 146 291C150 287 158 286 161 291.500C163.500 298 159 304 153 307C148 311 148 326 144 342Z', 'ten')}${g('M161.800 294.500C159 299.500 154 301.500 150 304C143 308 141 318 140 341L144 342C148 326 148 311 153 307C158 304 162.500 300 161.800 294.500Z', 'golge')}${firca([141, 299, 144, 302, 148, 303.500], 'cizgiTen', 1.3)}
  <g transform="translate(-28 15)">${eldiven(125)}</g>`;
// Sağ el, flütün önünde kalan kısım: serçe kuyruktaki Mi♭ yaprağında; yüzük, orta ve işaret gövdedeki perdelerde
const EL_UC_ONDEN = `${[[89.7, 284.8, 3, 15.5, 9.6], [102.5, 290.5, -9, 22, 11.4], [116.5, 289, -7, 26, 11.8], [132, 286.5, -3, 22, 11.4]].map((p) => basan(...p)).join('')}`;
// Flüt yandan dururken aynı parmaklar biraz yukarıda, perdelerin üstünde
const EL_UC = `${[[90, 281.8, 3, 14, 9.6, 'Eb'], [102.5, 284.4, -9, 18.5, 11.4, 'R3'], [116.5, 282.8, -7, 22.5, 11.8, 'R2'], [132, 280.6, -3, 18.5, 11.4, 'R1']].map((p) => basan(...p)).join('')}`;
// Sol el, flütün önünde. Bilek sağ alttan gelir, elin sırtı borunun önünde ve altında kalır.
// Arkadan öne: başparmak, işaret, orta, el sırtı, yüzük, serçe. Parmaklar üst kenardan aşıp sola, perdelere uzanır.
const EL_ON = `${g('M200 344C192 336 188 327 186 318C185.200 314 184.600 311 183.500 308L192 299L204 318Z', 'golge')}
  <g class="parmak sol L1">${g('M228 292C226.500 283 227.500 274 226.500 267.500C221 264.500 209 260 202.500 260.500C196 261 191 265.500 189 269L198 276C201 273 204 273 206 275.500C211 281 215 287 217 294Z', 'ten')}${g('M190 267C194 264.500 200 263.500 206 265.500C212 267.500 216 270 217.500 273C218 280 217 287 216 294L205 290L189 275Z', 'golge')}</g>
  <g class="parmak sol L2">${g('M216.500 301C216 290 211 279 204.500 271.500C200 267 195.500 266 190.500 265.500C183 264 177 264 172 265.500C167 267 161.500 270 160 273C159.500 276.500 163 278.500 167 277.500C175 275 183 275 189 277C195 281 200 287 204 296Z', 'ten')}${g('M160.500 274C168 272.500 180 270 188.500 271.500C197 274 205 284 211 298L204 300C198 292 192 285 184 281C176 278 168 278.500 163 278Z', 'golge')}</g>
  ${g('M226 284C227 297 230 308 232.500 321L234 338L199 343C196 331 191 320 186 311C191 299 200 291 209 287.500C213 286 215.500 284 217 281C219 278 222 275 226.200 272C225.500 277 225.500 281 226 284Z', 'ten')}${g('M226.300 268C225.500 276 225.500 281 226 285C227 297 230 308 232.500 321L234 338L224 340C226 322 225 306 223 293C222 284 223.500 275 226.300 268Z', 'golge')}
  <g class="parmak sol L3">${g('M212 299C206 290 196 280.500 186 277.500C176 274.500 166 273.500 158 271.500C153 271 151 276 153 279.500C155 282.500 160 283 165 283C173 283.500 181 286.500 188 293C194 299 199 304 202 309Z', 'ten')}${tirnak('M152.300 276.300C152.500 274 155 272.700 158 273.200C160.800 273.700 162.600 275 162.200 276.800C161.800 278.600 159.500 279.500 157 279.300C154.200 279.100 152.300 278.200 152.300 276.300Z', 'M155.200 275.300L158 275.400')}${firca([176, 275.500, 188, 278, 198, 284.500, 206, 292, 211, 300], 'cizgiTen', 2.4)}</g>
  <g class="parmak sol Gis">${g('M207 306C200 297 192 290 183 286.500C176 284.500 168 284.500 162.500 285.500C158.500 287.500 159 292 162.500 293.500C167.500 294 172.500 296 177 300.500C183 306 187 312 193 321L206 324Z', 'ten')}${g('M160.500 291C168 290.500 176.500 293 183 299.500C190 306 194 314 199 322.500L193 321C187 312 183 307 177 300.500C172.500 296 167.500 294 162.500 293.500C161.500 293 160.800 292 160.500 291Z', 'golge')}${tirnak('M160.200 288.800C160.700 286.900 163.300 286.200 166 286.500C168.600 286.800 170 288 169.500 289.600C169 291.200 166.800 291.800 164.500 291.600C161.800 291.400 159.800 290.600 160.200 288.800Z', 'M163 288.300L165.600 288.200')}${firca([166, 283.500, 176, 284.500, 186, 288.500, 196, 296.500, 206, 309], 'cizgiTen', 2.4)}</g>
  ${fircalar([[191, 266, 199, 267, 206, 273, 212, 282, 215.500, 292]], 'cizgiTen', 1.5)}
  ${g('M192 332C203 325 218 321 232.500 321C236 326 240 331 244 337L206 373C200 360 194 346 192 332Z', 'eldiven')}${l('M192 332Q210 322 232.500 321', 'eldivenC', 2.2)}${l('M205 335L210 349M215 332L220 345M225 330L230 341', 'eldivenC', 1.2)}`;

/* Flütün kuyruk tarafı önden, Parmaklar simgesi için. Boru y=254-271, perdeler bize bakar.
   Kuyruğun mili ortadan geçer: Do ile Do♯ kapakları üst kenarda, Mi♭ kapağı altta, serçenin iki yaprağı ek yerinin üstünde; gövdede Re, Mi, Fa, Fa♯, Sol, Sol, sonrası sol elin altında. */
const oval = (x, y, rx, ry, renk) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--r-${renk})"/>`;
const direk = (x, y = 251) => `${f(`M${x - 0.9} ${y}h1.800l.7 6h-3.200z`, 'gumusKK')}${oval(x, y, 1.6, 1.6, 'gumusK')}${oval(x - 0.4, y - 0.5, 0.7, 0.7, 'parlak')}`;
const mil = (a, b, y = 251.8) => `${l(`M${a} ${y}H${b}`, 'gumusKK', 2.4)}${l(`M${a} ${y - 0.5}H${b}`, 'gumus', 1)}`;
const perde = (x, y = 262, r = 6.7) => `${oval(x + 0.4, y + 1.5, r + 0.5, r + 0.4, 'gumusKK')}${oval(x, y, r, r, 'gumus')}<circle cx="${x}" cy="${y}" r="${r - 0.6}" fill="none" stroke="var(--r-parlak)" stroke-width="1.100"/><circle cx="${x}" cy="${y}" r="${r * 0.56}" fill="none" stroke="var(--r-gumusK)" stroke-width="1.300"/>${f(`M${x - 2.4} 252h4.800L${x + 1} ${y - 1.5}Q${x} ${y + 0.5} ${x - 1} ${y - 1.5}Z`, 'gumusK')}${l(`M${x - 0.7} 253V${y - 2}`, 'parlak', 0.9)}`;
/** Kuyruktaki Do ve Do♯: üst kenarda durur, yandan görünür */
const ustKapak = (x) => `<g transform="rotate(-6 ${x} 252)">${f(`M${x - 4.6} 252h9.200v5h-9.200z`, 'gumusKK')}${f(`M${x - 3} 253h2v4h-2zM${x + 1} 253h1.400v4h-1.400z`, 'gumus')}${oval(x, 252.6, 6.4, 3.2, 'gumusKK')}${oval(x, 251.4, 6.4, 3.1, 'parlak')}${oval(x, 251.5, 4.6, 2, 'gumusK')}${oval(x, 251.8, 4.2, 1.6, 'gumus')}</g>`;
const kulakcik = (d, isik) => `<g transform="translate(0.300 1.300)">${f(d, 'gumusKK')}</g>${g(d, 'gumus')}${l(isik, 'parlak', 1.1)}`;
const FLUT_ONDEN = `${g('M34 254H176V271H34Z', 'gumus')}${f('M34 255.800H176V258.300H34Z', 'parlak')}${g('M34 264.500H176V271H34Z', 'gumusK')}${f('M34 268.700H176V271H34Z', 'gumusKK')}
  ${oval(34, 262.5, 2.6, 8.5, 'gumusKK')}${oval(33.6, 262.5, 1.5, 6, 'murekkep')}
  ${f('M35.500 252.800h3.500v19.400h-3.500z', 'gumusK')}${f('M35.500 255.300h3.500v3.200h-3.500z', 'parlak')}${f('M35.500 267.500h3.500v4.700h-3.500z', 'gumusKK')}
  ${f('M90.500 252.500h4v20h-4z', 'gumusK')}${f('M90.500 254.800h4v3.700h-4z', 'parlak')}${f('M90.500 267.500h4v5h-4z', 'gumusKK')}
  ${ustKapak(51.5)}${ustKapak(66)}
  ${kulakcik('M71.800 262V252.500C72 250.500 73 249.800 74.500 249.500C76.500 249 77 245.500 79.300 244.600C81.700 243.800 83 246 82.600 248.800C82.300 251 80.700 252 78.500 252.200L75.200 252.600V262Z', 'M77 248.600C77.700 247 79 246.200 80.300 246.500')}
  ${mil(45, 90, 261.2)}${[45, 59.5, 75.8, 89.8].map((x) => `${f(`M${x - 1} 261h2l1 6h-4z`, 'gumusKK')}${oval(x, 261, 2, 2, 'gumusK')}${oval(x - 0.5, 260.4, 0.9, 0.9, 'parlak')}`).join('')}
  ${f('M81.700 260h3l2.300 6h-7.600z', 'gumusK')}${oval(83.4, 269.4, 6.5, 5.6, 'gumusKK')}${oval(83.1, 268.2, 6.3, 5.3, 'gumus')}<ellipse cx="83.100" cy="268.200" rx="5.700" ry="4.700" fill="none" stroke="var(--r-parlak)" stroke-width="1.100"/><ellipse cx="83.100" cy="268.200" rx="3.500" ry="2.700" fill="none" stroke="var(--r-gumusK)" stroke-width="1.200"/>
  ${kulakcik('M84.800 262.500C85.300 257.500 83.300 252.500 84 248.300C85 244 94 243.500 96 248C97.600 252.500 95.800 257.800 91.500 259.400C89.400 260.200 88.400 261 88.300 262.500Z', 'M86.300 252C86.300 256 88.500 258.300 91.500 257.300')}
  ${mil(94, 176, 251.5)}${[101, 115, 131, 146, 160.5, 175].map((x) => perde(x)).join('')}${[108, 123, 138.5, 153.3].map((x) => direk(x, 250)).join('')}
  ${kulakcik('M160.500 267C168.500 264 176 267 177 272.500C172 277 163 275.500 159 271.500Z', 'M162.500 268.500C167 266.800 171.500 268 174 270.500')}`;

/* Flüt yandan: boru y=256-269, perdeler üstte durur. Kuyruğun Do ve Do♯ kapakları arkada kaldığı için ince görünür. */
const kapak = (x, y = 256) => `${g(`M${x - 6.3} ${y}V${y + 2.4}C${x - 5} ${y + 6.4} ${x + 5} ${y + 6.4} ${x + 6.3} ${y + 2.4}V${y}Z`, 'gumusK')}${f(`M${x - 1.5} ${y + 2}h3v3.300h-3zM${x + 3.2} ${y + 2}l2.200-1v2.200l-2.200 1.400z`, 'gumusKK')}${oval(x, y, 6.4, 2.8, 'parlak')}${oval(x, y + 0.2, 4.5, 1.7, 'gumus')}`;
const donuk = (x, y, r) => `${oval(x + 0.3, y + 1, r + 0.4, r + 0.2, 'gumusKK')}${oval(x, y, r, r, 'gumus')}<circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="none" stroke="var(--r-gumusK)" stroke-width="1.100"/>${f(`M${x - 1.9} ${y - r + 0.8}L${x - 0.7} 250.500h1.600L${x + 1.9} ${y - r + 0.8}Z`, 'gumusK')}${l(`M${x - r * 0.8} ${y + r * 0.15}A${r * 0.82} ${r * 0.82} 0 0 1 ${x - r * 0.45} ${y - r * 0.68}`, 'parlak', 1.1)}`;
const halka = (x, w) => `${f(`M${x} 255.200h${w}Q${x + w + 1} 262.500 ${x + w} 269.800h${-w}Q${x + 1} 262.500 ${x} 255.200Z`, 'gumusK')}${f(`M${x + 0.2} 257h${w}l.3 3h${-w}z`, 'parlak')}${f(`M${x + 0.3} 266.800h${w}l-.3 3h${-w}z`, 'gumusKK')}`;
const boru = (a, b) => `${g(`M${a} 256H${b}V269H${a}Z`, 'gumus')}${f(`M${a} 257.500H${b}V259.500H${a}Z`, 'parlak')}${g(`M${a} 263.500H${b}V269H${a}Z`, 'gumusK')}${f(`M${a} 267.200H${b}V269H${a}Z`, 'gumusKK')}`;
// Ağızlık yandan: levha boruya eyer gibi oturur, üst kenarı ortada hafif çukurdur, üfleme deliği çukurun içinde
const AGIZLIK = `${g('M231.500 256C231.500 252.800 234 251.300 237.500 251.500C243 252 249 253.200 256 253.200C263 253.200 269 252 274.500 251.500C278 251.300 280.500 252.800 280.500 256C280.500 261.500 277.500 266.700 270 266.700H242C234.500 266.700 231.500 261.500 231.500 256Z', 'altinK')}${g('M231.500 255.500C231.500 252.500 234 251.100 237.500 251.300C243 251.800 249 253 256 253C263 253 269 251.800 274.500 251.300C278 251.100 280.500 252.500 280.500 255.500C280 260.300 277 264 270 264H242C235 264 232 260.300 231.500 255.500Z', 'altin')}${oval(256, 255, 7, 1.3, 'murekkep')}${l('M235.500 256.500C236 258.800 237.500 260.500 240 261', 'krem', 1.3)}`;
const FLUT = `${[51.5, 66].map((x) => `${f(`M${x - 3.5} 251h7v6h-7z`, 'gumusKK')}${oval(x, 252, 6.2, 1.9, 'gumusKK')}${oval(x, 251.2, 6.2, 1.7, 'parlak')}${oval(x, 251.4, 4.4, 0.9, 'gumus')}`).join('')}
  ${boru(34, 296)}${oval(34, 262.5, 2, 6.5, 'gumusKK')}${oval(33.7, 262.5, 1.1, 4.6, 'murekkep')}${halka(35.5, 2.4)}${halka(91, 3.6)}
  ${kulakcik('M71.800 256.500V252.500C72 250.800 73 250.200 74.500 249.800C77 249.300 78 247.200 80.500 246.800C82.800 246.500 83.500 248.300 82.600 249.900C81.500 251.700 79 252.200 75.200 252.600V256.500Z', 'M77 249.900C78 248.800 79.500 248.300 81 248.300')}
  ${mil(45, 90, 256)}${[45, 59.5, 75.800, 89].map((x) => `${f(`M${x - 0.9} 256h1.800l.8 5h-3.400z`, 'gumusKK')}${oval(x, 255.8, 1.8, 1.8, 'gumusK')}${oval(x - 0.4, 255.3, 0.8, 0.8, 'parlak')}`).join('')}
  ${f('M81.900 255h3l1.500 4h-6z', 'gumusK')}${oval(83.6, 263.1, 5.9, 5.8, 'gumusKK')}${oval(83.2, 262, 5.7, 5.6, 'gumus')}<circle cx="83.200" cy="262" r="5" fill="none" stroke="var(--r-parlak)" stroke-width="1.100"/><circle cx="83.200" cy="262" r="3" fill="none" stroke="var(--r-gumusK)" stroke-width="1.200"/>
  ${kulakcik('M84.600 257.500C85 254.500 83 252 83.800 249.600C84.800 246.800 93.500 246.500 95.800 249C97.300 251.500 95.500 254 91.500 254.800C89.400 255.200 88.200 256 88 257.500Z', 'M86 251C86.300 253 88.500 253.800 91.500 253.200')}
  ${mil(95, 198, 251.8)}${[108, 123, 138.5, 153.3].map((x) => direk(x, 251.2)).join('')}${[101, 115, 131].map((x) => kapak(x)).join('')}${kapak(146, 255)}${donuk(160.5, 257.5, 5.8)}
  ${kulakcik('M154.500 262.500C156.500 262 158 264 161 264.200C166 264.500 172 265.500 173 268C171 271.500 162 272 157.500 269.500C154.500 267.800 153 263.500 154.500 262.500Z', 'M156 264.500C157.500 267 162 267.800 166 267.600')}
  ${AGIZLIK}
  ${g('M291 254H298C302 254 303.500 258 303.500 262.500C303.500 267 302 271 298 271H291Z', 'altin')}${g('M291 265H303.200C302.300 268.800 300.500 271 298 271H291Z', 'altinK')}${f('M288.700 254.500h2.300v16h-2.300z', 'gumusKK')}`;

/* Karakterin elindeki çalgı. Yeni çalgı eklenince buraya: arka = gövdenin üstünde, ön ellerin altında. */
const TUTUS = (ic) => `<g transform="rotate(-7 252 271) translate(0 10.500)">${ic}</g>`;
const CALGI = { flut: TUTUS(FLUT) };

/** Parmaklar bölümünün simgesi, 80x80: ana sayfadaki sağ elin parmakları ve bastığı perdeler */
export const PARMAK_SIMGE = `<clipPath id="simgeFlut"><path d="M71 236H145V330H71Z"/></clipPath><g transform="translate(-68 -243)"><g clip-path="url(#simgeFlut)">${TUTUS(FLUT_ONDEN)}</g>${EL_UC_ONDEN}</g>`;

/* Gövde: önce renk lekeleri, üstüne fırçayla kıvrım ve dikişler. Şişme montun her boğumu ayrı kabarır. */
const GOVDE = `${g('M250 262C256 288 254 312 243 338L322 348C308 330 300 308 300 272Z', 'ten')}${g('M252 286C268 306 288 306 300 288C301 312 309 330 322 348L290 346C294 326 282 308 253 304Z', 'golge')}
  ${firca([298, 306, 295, 322, 286, 338], 'cizgiTen', 2.6)}${firca([262, 322, 268, 330, 270, 340], 'cizgiTen', 2)}
  ${g('M318 330C340 316 372 324 384 344C388 356 380 366 366 368L316 362Z', 'mont')}${g('M330 332C348 324 368 330 377 344C362 338 346 338 332 344Z', 'montA')}${firca([326, 334, 348, 327, 370, 332, 384, 350], 'montC', 2.6)}
  ${g('M242 342C222 346 204 354 193 366C182 372 176 384 178 396C168 406 164 420 169 432C158 444 156 460 160 474L156 540H424V470C426 450 418 428 408 412C408 392 394 374 374 366C354 354 334 348 318 346Z', 'mont')}
  ${g('M197 372C212 360 232 354 246 356C240 366 216 372 206 384C198 392 188 396 185 392C184 384 190 376 197 372ZM182 412C196 402 216 398 232 398C222 408 200 412 190 424C182 430 174 430 174 424C174 418 178 414 182 412Z', 'montA')}
  ${fircalar([[180, 397, 204, 402, 234, 396, 274, 398], [170, 433, 200, 438, 236, 432, 280, 434], [284, 378, 281, 410, 284, 440, 281, 476]], 'montC', 3)}
  ${fircalar([[206, 401, 212, 392, 215, 384], [226, 398, 228, 389], [218, 402, 222, 412, 221, 420], [208, 437, 210, 446], [290, 392, 296, 394], [289, 412, 296, 414]], 'montC', 2)}`;
/* Atkı: göğse sarkan ucu hafifçe süzülür, boyundaki sarımı üstünü örter */
const ATKI_UC = `${g('M316 356C326 352 340 354 344 362C342 384 348 408 358 432L349 428L344 437L336 429L328 437L321 428L312 431C318 406 320 380 316 356Z', 'kirmiziK')}${g('M322 358C332 356 342 358 344 362C342 384 348 408 358 432L349 428L344 437L337 429C332 406 330 382 322 358Z', 'kirmizi')}${firca([330, 372, 334, 392, 341, 414], 'kirmiziC', 2.4)}`;
const ATKI = `${g('M229 326C234 314 246 312 254 319C272 332 302 328 318 306C330 294 350 302 358 318C368 338 358 358 336 368C302 384 250 384 226 366C211 354 214 336 229 326Z', 'kirmizi')}
  ${g('M224 350C250 368 300 368 334 346C346 338 354 328 356 316C368 338 358 358 336 368C302 384 250 384 226 366C218 360 216 354 218 346Z', 'kirmiziK')}
  ${fircalar([[230, 332, 252, 348, 286, 350, 318, 334, 338, 308], [236, 324, 256, 336, 288, 338, 312, 322]], 'kirmiziC', 3)}${fircalar([[228, 358, 250, 369, 282, 372, 312, 366], [320, 354, 336, 344, 348, 328], [262, 352, 272, 358, 288, 359]], 'kirmiziC', 2.4)}
  ${fircalar([[240, 320, 254, 328, 276, 332], [324, 306, 334, 303, 344, 308]], 'mercan', 2.4)}`;
const KOL_ARKA = `${g('M98 358C86 366 80 380 86 391C72 398 64 412 69 424C55 432 48 448 54 460C42 472 40 492 50 504H196L226 420L198 388C184 404 164 418 146 424C152 414 151 402 144 395C152 385 151 370 144 358Z', 'mont')}
  ${g('M92 374C98 366 110 366 120 370C110 374 98 382 94 388C88 388 88 380 92 374ZM76 410C84 400 100 398 112 402C100 408 86 416 80 422C73 422 72 416 76 410ZM60 446C70 434 88 432 100 436C86 442 72 452 66 458C58 458 56 452 60 446ZM158 430C172 424 186 412 196 400C198 412 188 426 172 436C164 440 154 436 158 430Z', 'montA')}
  ${fircalar([[86, 392, 104, 399, 126, 400, 145, 395], [69, 425, 90, 433, 118, 432, 145, 424], [54, 461, 76, 468, 104, 464, 130, 446, 146, 426], [152, 470, 156, 448, 150, 428]], 'montC', 3)}
  ${fircalar([[104, 398, 108, 389], [124, 400, 126, 391, 125, 385], [96, 433, 100, 423], [116, 432, 121, 420, 120, 412], [88, 466, 92, 456], [106, 463, 113, 450], [138, 436, 130, 430]], 'montC', 2)}`;
// Kol ağzı eldivenin üstüne biner
const KOL_AGZI = `${g('M96 361C110 368 130 367 145 358C150 368 148 380 143 388C124 396 102 394 87 388C84 378 88 368 96 361Z', 'mont')}${g('M97 368C106 372 118 372 126 370C116 376 104 380 95 382C90 380 92 372 97 368Z', 'montA')}${firca([96, 362, 112, 368, 130, 366, 146, 358], 'eldivenC', 4, 0.5)}${fircalar([[108, 369, 107, 376], [122, 369, 123, 377], [134, 366, 137, 374]], 'montC', 2)}`;
const KOL_ON = `${g('M200 367C193 377 195 389 203 396C200 408 207 419 218 422C218 435 228 446 241 449C243 464 252 474 262 478C270 492 290 502 314 495C340 500 376 488 396 466C414 450 419 424 407 408C408 388 392 370 372 365C354 370 343 384 344 398C332 402 324 412 322 423C310 432 296 434 283 429C286 418 280 409 270 406C272 393 266 383 256 380C259 364 252 346 242 331Z', 'mont')}
  ${g('M205 375C215 367 230 358 241 350C236 364 216 376 209 388C201 386 199 381 205 375ZM211 405C223 396 242 392 252 396C238 402 226 410 222 418C212 416 207 411 211 405ZM229 432C241 422 258 418 269 421C255 426 245 435 241 445C231 443 225 438 229 432ZM247 461C257 449 270 442 282 443C269 448 263 459 261 472C251 472 243 467 247 461ZM352 384C360 372 376 370 388 380C398 388 400 398 396 400C384 392 366 390 354 396C348 396 348 390 352 384ZM334 420C350 408 380 406 398 418C406 426 406 436 400 440C384 428 356 426 338 434C328 436 326 428 334 420ZM274 468C284 452 304 444 322 446C304 452 290 466 286 482C274 482 268 476 274 468Z', 'montA')}
  ${fircalar([[203, 396, 221, 398, 241, 390, 256, 380], [218, 422, 237, 422, 257, 415, 270, 406], [241, 449, 257, 447, 273, 440, 283, 429], [262, 478, 274, 467, 286, 452, 291, 433], [314, 495, 324, 470, 326, 444, 322, 423], [344, 398, 364, 402, 388, 404, 407, 408], [396, 466, 378, 448, 350, 432, 322, 423]], 'montC', 3.2)}
  ${fircalar([[215, 397, 215, 387, 219, 379], [235, 393, 237, 383], [231, 422, 231, 432], [241, 422, 242, 411, 247, 404], [259, 414, 263, 404], [257, 447, 261, 436, 267, 429], [282, 458, 294, 455], [324, 470, 334, 464, 340, 456], [326, 446, 338, 446, 348, 450], [364, 402, 366, 412, 364, 420], [384, 404, 388, 394, 386, 386], [366, 440, 372, 430], [350, 432, 350, 444, 344, 454]], 'montC', 2)}
  ${firca([372, 366, 356, 374, 346, 386, 344, 400], 'montC', 2.6)}${firca([199, 369, 214, 366, 231, 351, 243, 331], 'eldivenC', 4, 0.5)}`;

/** Üst üste katmanlar: ay durur, beden hafifçe süzülür; kâhkül ile atkının ucu onu geriden izler, ağız ve parmaklar çalarken oynar.
    Her katman ayrı SVG'dir ki biri oynarken ötekiler yeniden çizilmesin. calgi: CALGI'daki ad */
export function afis(bere, calgi = 'flut') {
  const b = bas(bere), katman = (ic, sinif = '') => `<svg class="art ${sinif}" viewBox="21 24 390 446" preserveAspectRatio="xMidYMax meet">${ic}</svg>`;
  return `<div class="figur">${katman(`${DOKU}<ellipse cx="270" cy="184" rx="134" ry="132" fill="var(--r-leke)"/><ellipse cx="270" cy="184" rx="134" ry="132" fill="url(#kagit)"/>`)}<div class="beden">
    ${katman(`${b.arka}${KOL_ARKA}${GOVDE}${b.on}${EL_ARKA}${KOL_AGZI}`)}${katman(b.kahkul, 'kahkul')}${bere ? katman(b.sapka) : ''}${katman(ATKI_UC, 'atki')}
    ${katman(`${ATKI}${b.agiz}${CALGI[calgi]}${EL_UC}${EL_ON}${KOL_ON}`, 'on')}</div></div>`;
}
