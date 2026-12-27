// Dizek çizimi (SVG). Sol anahtarı: Noto Music (SIL OFL).
const CLEF = 'M314 801Q300 854 291 906Q282 958 282 1012Q282 1059 288 1100Q295 1142 307 1177Q320 1217 341 1252Q362 1288 386 1311Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524 1156Q534 1106 534 1049Q534 978 515 908Q496 837 460 775Q423 713 372 666L407 498Q422 500 432 501Q442 502 447 502Q508 502 556 468Q604 433 632 377Q661 321 661 254Q661 177 622 116Q582 54 503 25Q508 8 532 -117Q538 -147 541 -164Q544 -182 545 -195Q546 -208 546 -225Q546 -275 522 -314Q497 -354 456 -376Q414 -398 363 -398Q311 -398 271 -378Q231 -359 208 -324Q185 -290 185 -245Q185 -197 212 -165Q238 -133 287 -133Q329 -133 356 -164Q382 -194 382 -236Q382 -272 357 -299Q332 -326 292 -326H282Q308 -365 364 -365Q433 -365 472 -320Q511 -275 511 -205Q511 -188 507 -160Q503 -131 493 -91Q483 -51 478 -25Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96 184Q50 266 50 361Q50 451 91 530Q132 609 192 675Q253 741 314 801ZM341 826Q364 838 390 870Q416 903 440 945Q464 987 479 1030Q494 1072 494 1106Q494 1142 483 1163Q472 1184 445 1184Q421 1184 398 1162Q376 1140 358 1104Q341 1067 331 1022Q321 977 321 930Q321 898 328 872Q334 846 341 826ZM495 55Q593 97 593 227Q593 270 571 306Q549 341 512 362Q475 383 429 383ZM398 379Q371 373 347 354Q323 334 308 306Q294 279 294 248Q294 223 307 196Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 302 151Q271 176 254 212Q236 247 236 287Q236 330 254 370Q271 410 302 442Q334 474 374 490L345 641Q229 547 174 456Q120 366 120 277Q120 212 154 156Q188 100 247 66Q306 31 380 31Q400 31 420 35Q441 39 464 45Z';
const NS = 'http://www.w3.org/2000/svg';
const STEP = [0, 0, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];            // pitch.js'teki adlarla aynı
const ACC = ['', '♯', '', '♭', '', '', '♯', '', '♭', '', '♭', ''];
const GAP = 10;

/** diyez: bemol yerine diyez yazılıyorsa nota bir basamak aşağıda durur */
const pos = (m, diyez) => (Math.floor(m / 12) - 5) * 7 + STEP[m % 12] - (diyez ? 1 : 0) - 6; // Si4 = 0, yukarı artar
const make = (tag, attrs, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.append(e);
  return e;
};

const BAGLI = { 2.5: [2, 0.5], 7.5: [4, 3.5], 8: [4, 4] }; // tek işaretle yazılamayan süreler
const CARPMA = 20; // bir çarpmaya ayrılan yer
export const SATIR = 8; // bir satırdaki nota
/** Satırlar sayfa gibi ikişer görünür: 1-2, 3-4... Verilen satırın sayfasındaki ilk satır */
export const sayfaBasi = (satir) => satir - (satir % 2);
/** Notaların sığdığı en üst ve en alt konum. Bütün satırlara aynısı verilirse satırlar eşit yükseklikte olur */
export function sinirlar(notes) {
  const ps = notes.map((n) => pos(n.m, n.diyez));
  return [Math.max(8, ...ps) + 3, Math.min(-7, ...ps) - 2];
}

/** notes: [{ m, beats?, plain? (sapsız), diyez? (bemol yerine diyez), bag? (bağlı ikinci notanın uzaklığı), cls?, nefes? (ardında nefes işareti), label?, i? (dokunulabilir) }]; slots: genişliğin kaç notaya bölüneceği */
export function drawStaff(svg, notes, slots = SATIR, [hi, lo] = sinirlar(notes)) {
  const left = 40, slot = slots === 1 ? 70 : 34, w = left + slot * slots + 6;
  const labels = notes.some((n) => n.label !== undefined);
  const top = (-hi * GAP) / 2, bottom = (-lo * GAP) / 2 + (labels ? 20 : 0);
  svg.setAttribute('viewBox', `0 ${top} ${w} ${bottom - top}`);
  svg.replaceChildren();
  for (let i = -2; i <= 2; i++) make('line', { x1: 0, x2: w, y1: i * GAP, y2: i * GAP, class: 'ln' }, svg);
  make('path', { d: CLEF, class: 'clef', transform: `translate(4 ${GAP * 2}) scale(.04 -.04)` }, svg);
  notes.forEach((n, i) => nota(svg, n, left + slot * (i + 0.5), slot / 2, slot / 2, top, bottom));
}

/** Akan dizek (akis.js). zemin: yerinde duran çizgiler ve anahtar; serit: yan yana bütün notalar. Altta her notanın uzunluğu kadar bir şerit durur. n.sure: vuruş, n.es: ardındaki es */
export function drawFlow(zemin, serit, notes) {
  const [hi, lo] = sinirlar(notes), top = -hi * 5, bottom = -lo * 5 + 34, boy = bottom - top, bas = 30; // bas: ilk notanın solu
  // Sıradaki notanın diyezi ya da bemolü öncekine değmesin diye önünde yer kalır
  const ara = notes.map((n, i) => Math.max(ACC[notes[i + 1]?.m % 12] ? 36 : 26, 16 + 24 * Math.min(6, n.sure + n.es)) + CARPMA * (notes[i + 1]?.carpma?.length ?? 0));
  const xs = ara.map(((x) => (a) => (x += a) - a)(bas));
  const en = (xs.at(-1) ?? 0) + Math.max(60, ara.at(-1) ?? 0); // son nota bağlıysa bağı da sığsın
  zemin.setAttribute('viewBox', `0 ${top} 2000 ${boy}`);
  serit.setAttribute('viewBox', `0 ${top} ${en} ${boy}`);
  zemin.replaceChildren(); serit.replaceChildren();
  for (let i = -2; i <= 2; i++) make('line', { x1: 0, x2: 2000, y1: i * GAP, y2: i * GAP, class: 'ln' }, zemin);
  make('path', { d: CLEF, class: 'clef', transform: `translate(14 ${GAP * 2}) scale(.04 -.04)` }, zemin);
  notes.forEach((n, i) => nota(serit, n, xs[i], (ara[i - 1] ?? 40) / 2, ara[i] / 2, top, bottom));
  const dolgu = notes.map((n, i) => {
    const w = (ara[i] * n.sure) / (n.sure + n.es) - 4, yer = { x: xs[i], y: bottom - 27, height: 7, rx: 3.5 };
    make('rect', { ...yer, width: w, class: 'sure' }, serit);
    return { e: make('rect', { ...yer, width: 0, class: 'dolu' }, serit), w };
  });
  return { xs, en, boy, dolgu };
}

export const EN_BUYUK = 1.3; // en büyük ölçek
const SOL = 34, SAG = 6; // sayfadaki satırın başında anahtara, sonunda boşluğa ayrılan yer
const ES_YER = 14; // bir es işaretine ayrılan yer
/** Esin işaretleri: 1.5 -> dörtlük ve sekizlik es */
export function esler(es) {
  const isaret = [];
  for (const b of [4, 2, 1, 0.5, 0.25]) while (es >= b) { isaret.push(b); es -= b; }
  return isaret;
}
/** Tek es işareti, x: ortası */
function esCiz(g, x, b) {
  if (b >= 2) return make('rect', { x: x - 5, y: b === 4 ? -10 : -5, width: 10, height: 5, class: 'head' }, g);
  if (b === 1) return make('path', { d: `M${x - 2.5} -14L${x + 3} -7Q${x - 3} -2 ${x + 3.5} 5Q${x - 5} 2 ${x} 12`, class: 'es' }, g);
  for (let k = 0; k < (b === 0.5 ? 1 : 2); k++) {
    make('circle', { cx: x - 3 - k * 1.8, cy: -5.5 + k * 8, r: 2.1, class: 'head' }, g);
    make('path', { d: `M${x - 3 - k * 1.8} ${-4.5 + k * 8}q4 2.500 ${7 - k * 0.4} -2`, class: 'es' }, g);
  }
  make('path', { d: `M${x + 4} -6.500L${x - (b === 0.5 ? 0 : 1.5)} ${b === 0.5 ? 9 : 14}`, class: 'es' }, g);
}

/** Bütün notaları en x boy (px) sayfaya sığdırır: her satıra sığdığı kadar nota, bütün satırlara aynı ölçek.
    Döner: { olcek (dizek biriminden piksele), boy (dizek birimiyle), satirlar: [{ bas, y, top, bottom, xs, ara }] } */
export function sayfaDuzeni(notes, en, boy, enCok = EN_BUYUK) {
  const on = notes.map((n) => 11 + (ACC[n.m % 12] ? 11 : 0) + CARPMA * (n.carpma?.length ?? 0)); // notanın solunda gereken yer
  const ard = notes.map((n) => Math.max(BAGLI[n.beats] ? 44 : 13, 9 + 5 * Math.min(4, n.sure + n.es)) + ES_YER * esler(n.es).length);
  const dene = (olcek) => {
    const w = en / olcek - SOL - SAG, satirlar = [];
    for (let i = 0, y = 0; i < notes.length;) {
      let k = i, dolu = 0;
      while (k < notes.length && (k === i || dolu + on[k] + ard[k] <= w)) { dolu += on[k] + ard[k]; k++; }
      const s = notes.slice(i, k), ps = s.map((n) => pos(n.m, n.diyez));
      const hi = Math.max(6, ...ps.map((p) => p + 2), ...s.flatMap((n) => (n.carpma ?? []).map((c) => pos(c.m) + 5)));
      const top = -hi * 5, bottom = -Math.min(-7, ...ps.map((p) => p - 2)) * 5 + 16;
      const pay = k < notes.length || dolu > w * 0.8 ? Math.max(0, w - dolu) / s.length : 0; // son satır kısaysa yayılmaz
      let x = SOL;
      const yer = s.map((_, j) => { const [a, b] = [on[i + j] + pay / 2, ard[i + j] + pay / 2]; x += a + b; return { x: x - b, on: a, ard: b }; });
      satirlar.push({ bas: i, y: y - top, top, bottom, yer });
      y += bottom - top + 4;
      i = k;
    }
    const son = satirlar.at(-1);
    return { olcek, boy: son ? son.y + son.bottom : 0, satirlar };
  };
  let olcek = enCok, d = dene(olcek);
  while (d.boy * olcek > boy && olcek > 0.3) d = dene((olcek -= 0.01));
  return d;
}

/** Bütün notalar tek sayfada. en, boy: sayfanın yeri (px). Kullanılan ölçeği döner */
export function drawSayfa(svg, notes, en, boy) {
  const d = sayfaDuzeni(notes, en, boy), w = en / d.olcek;
  svg.setAttribute('viewBox', `0 0 ${w} ${d.boy}`);
  svg.style.width = `${en}px`; svg.style.height = `${d.boy * d.olcek}px`;
  svg.replaceChildren(...d.satirlar.map(({ bas, y, top, bottom, yer }) => {
    const g = make('g', { transform: `translate(0 ${y})` }, svg);
    for (let i = -2; i <= 2; i++) make('line', { x1: 0, x2: w, y1: i * GAP, y2: i * GAP, class: 'ln' }, g);
    make('path', { d: CLEF, class: 'clef', transform: `translate(4 ${GAP * 2}) scale(.04 -.04)` }, g);
    yer.forEach(({ x, on, ard }, k) => {
      const n = notes[bas + k], es = esler(n.es);
      nota(g, { ...n, i: undefined, nefes: false, bag: 28 }, x, on, ard, top, bottom);
      es.forEach((b, j) => esCiz(g, x + ard - ES_YER * (es.length - j - 0.5), b));
    });
    return g;
  }));
  return d.olcek;
}

/** Tek nota. on, ard: solunda ve sağında ona ayrılan yer */
function nota(svg, n, x, on, ard, top, bottom) {
  const p = pos(n.m, n.diyez), y = (-p * GAP) / 2;
  const g = make('g', { class: `nt ${n.cls ?? ''}` }, svg);
  for (let l = 6; l <= p; l += 2) make('line', { x1: x - 11, x2: x + 11, y1: -l * 5, y2: -l * 5, class: 'ln' }, g);
  for (let l = -6; l >= p; l -= 2) make('line', { x1: x - 11, x2: x + 11, y1: -l * 5, y2: -l * 5, class: 'ln' }, g);
  const b = n.beats ?? 1;
  const [b1, b2] = (!n.plain && BAGLI[b]) || [];
  if (b1) {
    // Bağlanan ikinci nota, süresinin düştüğü yerde ama sıradakine değmeden; bağ sapların öbür yanında
    const x2 = x + (n.bag ?? Math.min((ard * 2 * b1) / (b + (n.es ?? 0)), ard * 2 - 30)), yon = p < 0 ? 1 : -1;
    kafa(g, x, y, p, b1); kafa(g, x2, y, p, b2);
    make('path', { d: `M${x + 3} ${y + yon * 8}Q${(x + x2) / 2} ${y + yon * 17} ${x2 - 3} ${y + yon * 8}`, class: 'bag' }, g);
    for (let l = 6; l <= Math.abs(p); l += 2) make('line', { x1: x2 - 11, x2: x2 + 11, y1: -Math.sign(p) * l * 5, y2: -Math.sign(p) * l * 5, class: 'ln' }, g);
  } else kafa(g, x, y, p, b, n.plain);
  if (n.carpma?.length) carpmalar(g, n.carpma, x - (ACC[n.m % 12] ? 30 : 20), bottom);
  if (n.i !== undefined) make('rect', { x: x - on, y: top, width: on + ard, height: bottom - top, class: 'hit', 'data-i': n.i }, g);
  if (ACC[n.m % 12]) make('text', { x: x - 17, y: y + 5, class: 'acc' }, g).textContent = n.diyez ? '♯' : ACC[n.m % 12];
  if (n.nefes) make('path', { d: `M${x + ard - 2} -49q4 6 -2 11`, class: 'nefes' }, g);
  if (n.label) make('text', { x, y: bottom - 5, class: 'lbl' }, g).textContent = n.label;
}

/** Notanın önündeki küçük notalar: tekse sapı çizik sekizlik, çoksa birbirine bağlı. son: sonuncusunun yeri */
function carpmalar(g, notalar, son, bottom) {
  const xs = notalar.map((_, k) => son - CARPMA * (notalar.length - 1 - k)), ys = notalar.map((c) => -pos(c.m) * 5), tepe = Math.min(...ys) - 20;
  notalar.forEach((c, k) => {
    const x = xs[k], y = ys[k];
    make('ellipse', { cx: x, cy: y, rx: 3.9, ry: 2.8, transform: `rotate(-20 ${x} ${y})`, class: 'head' }, g);
    make('line', { x1: x + 3.5, x2: x + 3.5, y1: y - 1, y2: tepe, class: 'stem' }, g);
    if (ACC[c.m % 12]) make('text', { x: x - 10, y: y + 3, class: 'acc kucuk' }, g).textContent = ACC[c.m % 12];
    make('text', { x, y: bottom - 5, class: 'lbl kucuk' }, g).textContent = c.label;
  });
  if (notalar.length === 1) make('path', { d: `M${son + 3.5} ${tepe}q1.5 5 5.500 8M${son - 1} ${tepe + 11}l9 -7`, class: 'flag' }, g);
  else for (const d of [0, 4]) make('line', { x1: xs[0] + 3.5, x2: son + 3.5, y1: tepe + d, y2: tepe + d, class: 'flag' }, g);
}

/** Notanın başı, sapı, çengeli ve noktası. b: vuruş */
function kafa(g, x, y, p, b, plain) {
  const up = p < 0;
  make('ellipse', { cx: x, cy: y, rx: b >= 2 ? 5.6 : 6.2, ry: b >= 2 ? 3.8 : 4.4, transform: `rotate(-20 ${x} ${y})`, class: b >= 2 ? 'open' : 'head' }, g);
  if (b < 4 && !plain) {
    const sx = up ? x + 5.6 : x - 5.6, ey = y + (up ? -32 : 32);
    make('line', { x1: sx, x2: sx, y1: y + (up ? -1.5 : 1.5), y2: ey, class: 'stem' }, g);
    if (b < 1) make('path', { d: up ? `M${sx} ${ey}q2 8 8 13` : `M${sx} ${ey}q2 -8 8 -13`, class: 'flag' }, g);
    if (b < 0.5) make('path', { d: up ? `M${sx} ${ey + 7}q2 8 8 13` : `M${sx} ${ey - 7}q2 -8 8 -13`, class: 'flag' }, g);
    if (b === 0.75 || b === 1.5 || b === 3 || b === 3.5) make('circle', { cx: x + 11, cy: y - (p % 2 ? 0 : 5), r: 1.7, class: 'head' }, g);
    if (b === 3.5) make('circle', { cx: x + 16, cy: y - (p % 2 ? 0 : 5), r: 1.7, class: 'head' }, g);
  }
}
