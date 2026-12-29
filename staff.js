// Dizek çizimi (SVG). Sol anahtarı ve nota işaretleri: Noto Music (SIL OFL).
const CLEF = 'M314 801Q300 854 291 906Q282 958 282 1012Q282 1059 288 1100Q295 1142 307 1177Q320 1217 341 1252Q362 1288 386 1311Q409 1334 427 1334Q451 1334 493 1249Q514 1206 524 1156Q534 1106 534 1049Q534 978 515 908Q496 837 460 775Q423 713 372 666L407 498Q422 500 432 501Q442 502 447 502Q508 502 556 468Q604 433 632 377Q661 321 661 254Q661 177 622 116Q582 54 503 25Q508 8 532 -117Q538 -147 541 -164Q544 -182 545 -195Q546 -208 546 -225Q546 -275 522 -314Q497 -354 456 -376Q414 -398 363 -398Q311 -398 271 -378Q231 -359 208 -324Q185 -290 185 -245Q185 -197 212 -165Q238 -133 287 -133Q329 -133 356 -164Q382 -194 382 -236Q382 -272 357 -299Q332 -326 292 -326H282Q308 -365 364 -365Q433 -365 472 -320Q511 -275 511 -205Q511 -188 507 -160Q503 -131 493 -91Q483 -51 478 -25Q472 1 470 12Q436 2 390 2Q304 2 222 52Q142 102 96 184Q50 266 50 361Q50 451 91 530Q132 609 192 675Q253 741 314 801ZM341 826Q364 838 390 870Q416 903 440 945Q464 987 479 1030Q494 1072 494 1106Q494 1142 483 1163Q472 1184 445 1184Q421 1184 398 1162Q376 1140 358 1104Q341 1067 331 1022Q321 977 321 930Q321 898 328 872Q334 846 341 826ZM495 55Q593 97 593 227Q593 270 571 306Q549 341 512 362Q475 383 429 383ZM398 379Q371 373 347 354Q323 334 308 306Q294 279 294 248Q294 223 307 196Q320 170 339 154Q352 142 365 136Q380 129 380 123Q380 120 370 117Q332 126 302 151Q271 176 254 212Q236 247 236 287Q236 330 254 370Q271 410 302 442Q334 474 374 490L345 641Q229 547 174 456Q120 366 120 277Q120 212 154 156Q188 100 247 66Q306 31 380 31Q400 31 420 35Q441 39 464 45Z';
// Notaların öbür işaretleri de aynı yazı tipinden, aynı ölçekte: 1000 birim dizeğin boyu
const ISARET = {
  1: 'M147 878 307 683Q257 624 230 581Q203 538 203 494Q203 457 227 416Q251 376 303 314L287 292Q243 320 205 320Q177 320 163 302Q149 283 149 257Q149 225 162 196Q176 168 199 142L186 123Q117 173 84 214Q51 255 51 303Q51 346 78 366Q105 386 143 386Q173 386 221 363V365L67 570Q168 659 168 736Q168 797 104 878Z',
  0.5: 'M155 269 251 609Q230 590 204 582Q177 574 151 574Q108 574 79 597Q50 620 50 663Q50 691 70 710Q90 730 121 730Q150 730 168 712Q187 693 187 662Q187 640 177 623Q177 617 189 617Q244 617 294 703H312L191 269Z',
  0.25: 'M155 147 251 487Q230 468 204 460Q177 452 151 452Q108 452 79 475Q50 498 50 541Q50 569 70 588Q89 608 121 608Q150 608 168 590Q187 571 187 540Q187 518 177 501Q177 495 189 495Q230 495 267 541L319 731Q298 712 272 704Q245 696 219 696Q176 696 147 719Q118 742 118 785Q118 813 138 832Q158 852 189 852Q219 852 237 833Q255 814 255 784Q255 774 252 764Q249 753 245 745Q245 739 257 739Q312 739 362 825H380L191 147Z',
  cengel: 'M0 1009H26Q33 968 42 936Q50 905 66 876Q83 846 112 812L152 765Q178 736 202 704Q274 611 274 511Q274 407 186 259H170Q199 318 221 378Q243 437 243 491Q243 518 235 546Q227 575 212 605Q181 666 125 704Q69 743 0 743Z',
  cengel2: 'M0 1009H26Q30 974 38 950Q47 927 60 907Q77 882 98 866Q120 849 146 823Q176 794 206 757Q235 720 254 674Q274 629 274 573Q274 551 271 528Q268 504 260 478Q286 440 286 368Q286 320 274 272Q261 225 235 191H219Q266 283 266 351Q266 416 220 471Q190 508 150 537Q111 566 72 586Q32 605 0 613ZM32 823Q32 798 38 774Q45 749 56 727Q64 713 88 683Q111 653 145 619Q181 585 212 552Q242 519 247 505Q251 520 251 547Q251 623 202 690Q153 757 32 823Z',
  '♯': 'M97 46V189L50 177V277L97 290V486H128V298L195 314V509H226V322L275 333V234L226 220V77L275 89V-14L226 -26V-214H195V-34L128 -52V-247H97V-59L50 -71V32ZM195 70V214L128 197V54Z',
  '♭': 'M50 615H81V225Q118 262 165 262Q197 262 223 240Q249 219 249 178Q249 146 230 119Q211 92 179 65L110 6Q91 -10 76 -26Q61 -41 50 -55ZM81 12Q107 40 125 64Q143 87 153 105Q164 124 170 140Q175 156 175 170Q175 198 162 210Q149 223 134 223Q118 223 102 212Q87 200 81 180Z',
};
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

const YAZILIR = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 3.5, 4]; // tek işaretle yazılan süreler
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

const OLCU_YER = 24; // parça içinde değişen ölçünün sayılarına ayrılan yer
const ES_YER = 14, CIZGI_YER = 9; // bir es işaretine ve ölçü çizgisine ayrılan yer
/** Esin işaretleri: 1.5 -> dörtlük ve sekizlik es. yer: vuruşun neresinde başladığı; önce vuruş tamamlanır */
export function esler(es, yer = 0) {
  const isaret = [];
  while (es >= 0.25) {
    const b = [4, 2, 1, 0.5, 0.25].find((d) => es >= d && (yer % Math.min(d, 1)) === 0);
    if (!b) break;
    isaret.push(b); es -= b; yer += b;
  }
  return isaret;
}
/** Ölçüsü bilinmeyen parçada ilk notanın vuruşun neresinde başladığı: vuruşları en az nota aşsın */
function girisBul(notes) {
  let en = 0, az = Infinity;
  for (const g of [0, 0.5, 0.25, 0.75]) {
    let yer = g, asan = 0;
    for (const n of notes) { if (n.sure < 1 ? (yer % 1) + n.sure > 1 : yer % 1) asan++; yer += n.sure + (n.es ?? 0); }
    if (asan < az) { az = asan; en = g; }
  }
  return en;
}
/** Notaların nasıl yazılacağı. olcu: [3, 4] gibi, yoksa ölçü çizgisi konmaz. giris: ilk notadan önceki vuruş.
    olculer: parça içinde ölçü değişiyorsa [[kaçıncı notadan başlar, [2, 4]]]. devam: parçanın yalnızca başı çalınıyor, bitiş çizgisi konmaz.
    Her nota için: { kiris (kirişle bağlı notaların sıraları), bagli ([ilk, ikinci] süre), bolen (bağın ortasından ölçü çizgisi geçer), ard: [es süresi | 'cizgi' | 'son'], olcu: burada başlayan yeni ölçü } */
export function yazim(notes, { olcu, giris, olculer = [], devam } = {}) {
  const boyu = (o) => (o ? (o[0] * 4) / o[1] : Infinity), vurusu = (o) => (o?.[1] === 8 ? 1.5 : 1);
  let boy = boyu(olcu), vurus = vurusu(olcu);
  let yer = (giris ?? (olcu ? 0 : girisBul(notes))) % boy;
  const y = notes.map((n, i) => {
    const yeni = olculer.find(([k]) => k === i)?.[1];
    if (yeni) { boy = boyu(yeni); vurus = vurusu(yeni); yer = 0; }
    const bas = yer, ard = [], bol = bas + n.sure > boy && !n.plain ? boy - bas : 0;
    const bagli = bol && YAZILIR.includes(bol) && YAZILIR.includes(n.beats - bol) ? [bol, n.beats - bol] : (!n.plain && BAGLI[n.beats]) || null;
    yer += n.sure;
    let es = n.es ?? 0;
    const cizgi = () => { if (yer >= boy) { if (yer % boy === 0 && (devam || i < notes.length - 1)) ard.push('cizgi'); yer %= boy; } };
    cizgi();
    while (es >= 0.25) { const e = Math.min(es, boy - yer); ard.push(...esler(e, yer)); es -= e; yer += e; cizgi(); }
    if (i === notes.length - 1 && !devam) ard.push('son');
    return { bas, ard, bagli, bolen: !!bol && bagli?.[0] === bol, kiris: null, olcu: yeni, boy, vurus };
  });
  // Kiriş: aynı vuruşa düşen, arasında es olmayan kısa notalar
  let gruplar = [];
  notes.forEach((n, i) => {
    if (n.plain || !(n.beats < 1)) return;
    const son = gruplar.at(-1), o = i - 1;
    if (son?.at(-1) === o && !y[o].ard.length && Math.floor(y[o].bas / y[i].vurus) === Math.floor(y[i].bas / y[i].vurus) && y[i].bas > y[o].bas) son.push(i);
    else gruplar.push([i]);
  });
  // Yarım ölçüyü dolduran dört sekizlik tek kirişte
  gruplar = gruplar.reduce((t, g) => {
    const o = t.at(-1), sekiz = (a) => a.length === 2 && a.every((i) => notes[i].beats === 0.5);
    if (o && sekiz(o) && sekiz(g) && o[1] === g[0] - 1 && y[g[0]].vurus === 1 && y[g[0]].boy % 2 === 0 && y[o[0]].bas % 2 === 0 && y[g[0]].bas === y[o[0]].bas + 1 && !y[o[1]].ard.length) o.push(...g); else t.push(g);
    return t;
  }, []);
  for (const g of gruplar) if (g.length > 1) for (const i of g) y[i].kiris = g;
  return y;
}
const SAP = 32, KIRIS_SAP = 28;
/** Kirişli notaların sap yönü: ortadan uzak olanlara göre */
const yukari = (notes, g) => g.reduce((t, i) => t + pos(notes[i].m, notes[i].diyez), 0) < 0;
/** Kirişlerin çıkabileceği en üst ve en alt yer */
function kirisSiniri(notes, y, bas = 0, son = notes.length) {
  const yer = [0, 0];
  for (let i = bas; i < son; i++) if (y[i].kiris) {
    const up = yukari(notes, y[i].kiris), ys = y[i].kiris.map((k) => -pos(notes[k].m, notes[k].diyez) * 5);
    if (up) yer[0] = Math.min(yer[0], Math.min(...ys) - KIRIS_SAP - 10); else yer[1] = Math.max(yer[1], Math.max(...ys) + KIRIS_SAP + 10);
  }
  return yer;
}
/** Grubun kirişi, x'leri belli olunca. Her nota kendi sapını ve sıradakine kadar olan parçayı çizer: { up, uc, parca: [[x1, y1, x2, y2]] } */
function kirisle(notes, g, xs) {
  const up = yukari(notes, g), k = up ? 1 : -1, x = xs.map((v) => v + k * 5.6), ys = g.map((i) => -pos(notes[i].m, notes[i].diyez) * 5);
  const en = x.at(-1) - x[0], egim = Math.max(-7, Math.min(7, (ys.at(-1) - ys[0]) * 0.5)) / en;
  const pay = ys.map((v, j) => v - k * KIRIS_SAP - egim * (x[j] - x[0])), a = up ? Math.min(...pay) : Math.max(...pay), y = (v) => a + egim * (v - x[0]);
  const kisa = (j) => j >= 0 && j < g.length && notes[g[j]].beats < 0.5;
  return g.map((_, j) => {
    const parca = [], ekle = (x1, x2, kat) => parca.push([x1, y(x1) + kat * k * 7, x2, y(x2) + kat * k * 7]);
    if (j < g.length - 1) ekle(x[j], x[j + 1], 0);
    if (kisa(j) && kisa(j + 1)) ekle(x[j], x[j + 1], 1);
    else if (kisa(j) && !kisa(j - 1)) j ? ekle(x[j] - 8, x[j], 1) : ekle(x[j], x[j] + 8, 1);
    return { up, uc: y(x[j]), kalin: k * 4.5, parca };
  });
}
const isaret = (g, ad, x, y, olcek = 0.04) => make('path', { d: ISARET[ad], transform: `translate(${x} ${y}) scale(${olcek} ${-olcek})`, class: 'head' }, g);
/** Ölçü çizgisi; son: parça sonunun çift çizgisi */
function cizgiCiz(g, x, son) {
  make('line', { x1: x, x2: x, y1: -20, y2: 20, class: 'olcuCizgi' }, g);
  if (son) make('line', { x1: x + 5, x2: x + 5, y1: -19, y2: 19, class: 'olcuCizgi kalin' }, g);
}
const ardCiz = (g, x, a) => (typeof a === 'number' ? esCiz(g, x, a) : cizgiCiz(g, x, a === 'son'));
const ardYer = (ard) => ard.reduce((t, a) => t + (typeof a === 'number' ? ES_YER : CIZGI_YER), 0);
/** Ölçü sayıları, x: ortası */
function olcuCiz(g, x, olcu) { olcu.forEach((s, k) => { make('text', { x, y: k * 20 - 1, class: 'olcu' }, g).textContent = s; }); }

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

/** Akan dizek (akis.js). zemin: yerinde duran çizgiler ve anahtar; serit: yan yana bütün notalar. Altta her notanın uzunluğu kadar bir şerit durur.
    n.sure: vuruş, n.es: ardındaki es. olcu: { olcu, giris }, yazim'daki gibi */
export function drawFlow(zemin, serit, notes, olcu = {}) {
  const yz = yazim(notes, olcu), [hi, lo] = sinirlar(notes), [ust, alt] = kirisSiniri(notes, yz);
  const top = Math.min(-hi * 5, ust - 2), bottom = Math.max(-lo * 5, alt - 4) + 34, boy = bottom - top, bas = olcu.olcu ? 62 : 30; // bas: ilk notanın solu
  const onda = (i) => CARPMA * (notes[i]?.carpma?.length ?? 0) + (yz[i]?.olcu ? OLCU_YER : 0); // notanın önünde duranların yeri
  // Sıradaki notanın diyezi ya da bemolü öncekine değmesin diye önünde yer kalır
  const ara = notes.map((n, i) => Math.max((ACC[notes[i + 1]?.m % 12] ? 36 : 26) + ardYer(yz[i].ard), 16 + 24 * Math.min(6, n.sure + n.es), yz[i].bagli ? 58 : 0) + onda(i + 1));
  const xs = ara.map(((x) => (a) => (x += a) - a)(bas));
  const en = (xs.at(-1) ?? 0) + Math.max(70, (ara.at(-1) ?? 0) + 10); // son nota bağlıysa bağı da sığsın
  zemin.setAttribute('viewBox', `0 ${top} 2000 ${boy}`);
  serit.setAttribute('viewBox', `0 ${top} ${en} ${boy}`);
  zemin.replaceChildren(); serit.replaceChildren();
  for (let i = -2; i <= 2; i++) make('line', { x1: 0, x2: 2000, y1: i * GAP, y2: i * GAP, class: 'ln' }, zemin);
  make('path', { d: CLEF, class: 'clef', transform: `translate(14 ${GAP * 2}) scale(.04 -.04)` }, zemin);
  if (olcu.olcu) olcuCiz(serit, 14, olcu.olcu);
  const kirisler = kirisleri(notes, yz, xs);
  notes.forEach((n, i) => {
    const { ard, bagli, bolen } = yz[i], x = xs[i], a = ara[i];
    nota(serit, { ...n, nefes: false }, x, (ara[i - 1] ?? 40) / 2, (a - onda(i + 1)) / 2, top, bottom, { bagli, bolen, kiris: kirisler[i] });
    // Esler notanın süresinden sonraki boşluğa yayılır, ölçü çizgisi sıradaki notanın hemen önünde
    const sag = i < notes.length - 1 ? x + a - (ACC[notes[i + 1].m % 12] ? 26 : 13) - onda(i + 1) : x + Math.max(50, a);
    const sonda = typeof ard.at(-1) === 'string', orta = sonda ? ard.slice(0, -1) : ard, sol = x + Math.max(12, ((a - onda(i + 1)) * n.sure) / (n.sure + n.es) - 4), yer = sag - (sonda ? 3 : 0) - sol;
    orta.forEach((e, k) => ardCiz(serit, sol + (yer * (k + 0.5)) / orta.length, e));
    if (sonda) ardCiz(serit, sag, ard.at(-1));
    if (yz[i + 1]?.olcu) olcuCiz(serit, sag + 14, yz[i + 1].olcu);
  });
  const dolgu = notes.map((n, i) => {
    const w = (ara[i] * n.sure) / (n.sure + n.es) - 4, yer = { x: xs[i], y: bottom - 27, height: 7, rx: 3.5 };
    make('rect', { ...yer, width: w, class: 'sure' }, serit);
    return { e: make('rect', { ...yer, width: 0, class: 'dolu' }, serit), w, x: yer.x, y: yer.y - top, h: yer.height };
  });
  return { xs, en, boy, dolgu };
}

export const EN_BUYUK = 1.3; // en büyük ölçek
const SOL = 34, SAG = 6; // sayfadaki satırın başında anahtara, sonunda boşluğa ayrılan yer
/** Tek es işareti, x: ortası */
function esCiz(g, x, b) {
  if (b >= 2) return make('rect', { x: x - 5, y: b === 4 ? -10 : -5, width: 10, height: 5, class: 'head' }, g);
  isaret(g, b, x - { 1: 7, 0.5: 7.2, 0.25: 8.6 }[b], 20);
}

/** Bütün notaları en x boy (px) sayfaya sığdırır: her satıra sığdığı kadar nota, bütün satırlara aynı ölçek.
    Döner: { olcek (dizek biriminden piksele), boy (dizek birimiyle), satirlar: [{ bas, y, top, bottom, xs, ara }] } */
export function sayfaDuzeni(notes, en, boy, olcu = {}, enCok = EN_BUYUK) {
  const yz = yazim(notes, olcu);
  const on = notes.map((n, i) => 11 + (ACC[n.m % 12] ? 11 : 0) + CARPMA * (n.carpma?.length ?? 0) + (yz[i].olcu ? OLCU_YER : 0)); // notanın solunda gereken yer
  const ard = notes.map((n, i) => Math.max(yz[i].bagli ? (yz[i].bolen ? 50 : 44) : n.beats < 1 && !yz[i].kiris && yz[i].ard.length ? 18 : 13, 9 + 5 * Math.min(4, n.sure + n.es)) + ardYer(yz[i].ard));
  const dene = (olcek) => {
    const satirlar = [];
    for (let i = 0, y = 0; i < notes.length;) {
      const sol = SOL + (!i && olcu.olcu ? 20 : 0), w = en / olcek - sol - SAG;
      let k = i, dolu = 0;
      while (k < notes.length && (k === i || dolu + on[k] + ard[k] <= w)) { dolu += on[k] + ard[k]; k++; }
      // Satır, olabiliyorsa ölçü sonunda biter; kirişli notalar da ayrılmaz
      if (k < notes.length) for (let j = k, d = dolu; j > i && d > w * 0.35; j--, d -= on[j] + ard[j]) if (yz[j - 1].ard.at(-1) === 'cizgi' || (!olcu.olcu && (!yz[j].kiris || yz[j].kiris[0] === j))) { k = j; dolu = d; break; }
      const s = notes.slice(i, k), ps = s.map((n) => pos(n.m, n.diyez));
      const hi = Math.max(6, ...ps.map((p) => p + 2), ...s.flatMap((n) => (n.carpma ?? []).map((c) => pos(c.m) + 5)));
      const [ust, alt] = kirisSiniri(notes, yz, i, k), top = Math.min(-hi * 5, ust - 2), bottom = Math.max(-Math.min(-7, ...ps.map((p) => p - 2)) * 5, alt) + 16;
      const pay = k < notes.length || dolu > w * 0.8 ? Math.max(0, w - dolu) / s.length : 0; // son satır kısaysa yayılmaz
      let x = sol;
      const yer = s.map((_, j) => { const [a, b] = [on[i + j] + pay / 2, ard[i + j] + pay / 2]; x += a + b; return { x: x - b, on: a, ard: b }; });
      satirlar.push({ bas: i, y: y - top, top, bottom, yer });
      y += bottom - top + 4;
      i = k;
    }
    const son = satirlar.at(-1);
    return { olcek, boy: son ? son.y + son.bottom : 0, satirlar, yz };
  };
  let olcek = enCok, d = dene(olcek);
  while (d.boy * olcek > boy && olcek > 0.3) d = dene((olcek -= 0.01));
  return d;
}

/** Bütün notalar tek sayfada. en, boy: sayfanın yeri (px). Kullanılan ölçeği döner */
export function drawSayfa(svg, notes, en, boy, olcu = {}) {
  const d = sayfaDuzeni(notes, en, boy, olcu), w = en / d.olcek;
  svg.setAttribute('viewBox', `0 0 ${w} ${d.boy}`);
  svg.style.width = `${en}px`; svg.style.height = `${d.boy * d.olcek}px`;
  svg.replaceChildren(...d.satirlar.map(({ bas, y, top, bottom, yer }) => {
    const g = make('g', { transform: `translate(0 ${y})` }, svg);
    for (let i = -2; i <= 2; i++) make('line', { x1: 0, x2: w, y1: i * GAP, y2: i * GAP, class: 'ln' }, g);
    make('path', { d: CLEF, class: 'clef', transform: `translate(4 ${GAP * 2}) scale(.04 -.04)` }, g);
    if (!bas && olcu.olcu) olcuCiz(g, SOL + 6, olcu.olcu);
    const xs = Array(bas).fill(null).concat(yer.map((n) => n.x)), kirisler = kirisleri(notes, d.yz, xs);
    yer.forEach(({ x, on, ard }, k) => {
      const { ard: es, bagli, bolen, olcu: yeni } = d.yz[bas + k];
      if (yeni) olcuCiz(g, x - on + 12, yeni);
      nota(g, { ...notes[bas + k], i: undefined, nefes: false, bag: bolen ? 34 : 28 }, x, on, ard, top, bottom, { bagli, bolen, kiris: kirisler[bas + k] });
      let ex = x + ard - ardYer(es);
      for (const e of es) { const en = ardYer([e]); ardCiz(g, ex + en / 2, e); ex += en; }
    });
    return g;
  }));
  return d.olcek;
}

/** Her notanın kiriş parçası. xs'te yeri olmayan (başka satırdaki) notalar bağlanmaz */
function kirisleri(notes, yz, xs) {
  const out = [];
  for (const [i, { kiris }] of yz.entries()) if (kiris && !out[i] && xs[i] != null) {
    const g = kiris.filter((k) => xs[k] != null);
    if (g.length > 1) kirisle(notes, g, g.map((k) => xs[k])).forEach((p, j) => { out[g[j]] = p; });
  }
  return out;
}

/** Tek nota. yz: yazim'dan gelen { bagli, bolen, kiris }. on, ard: solunda ve sağında ona ayrılan yer */
function nota(svg, n, x, on, ard, top, bottom, yz = { bagli: !n.plain && BAGLI[n.beats] }) {
  const p = pos(n.m, n.diyez), y = (-p * GAP) / 2;
  const g = make('g', { class: `nt ${n.cls ?? ''}` }, svg);
  for (let l = 6; l <= p; l += 2) make('line', { x1: x - 11, x2: x + 11, y1: -l * 5, y2: -l * 5, class: 'ln' }, g);
  for (let l = -6; l >= p; l -= 2) make('line', { x1: x - 11, x2: x + 11, y1: -l * 5, y2: -l * 5, class: 'ln' }, g);
  const b = n.beats ?? 1;
  const [b1, b2] = yz.bagli || [];
  if (b1) {
    // Bağlanan ikinci nota, süresinin düştüğü yerde ama sıradakine değmeden; bağ sapların öbür yanında
    const x2 = x + (n.bag ?? Math.min((ard * 2 * b1) / (b + (n.es ?? 0)), ard * 2 - 30)), yon = p < 0 ? 1 : -1;
    kafa(g, x, y, p, b1); kafa(g, x2, y, p, b2);
    make('path', { d: `M${x + 3} ${y + yon * 8}Q${(x + x2) / 2} ${y + yon * 17} ${x2 - 3} ${y + yon * 8}`, class: 'bag' }, g);
    for (let l = 6; l <= Math.abs(p); l += 2) make('line', { x1: x2 - 11, x2: x2 + 11, y1: -Math.sign(p) * l * 5, y2: -Math.sign(p) * l * 5, class: 'ln' }, g);
    if (yz.bolen) cizgiCiz(g, x2 - 14);
  } else kafa(g, x, y, p, b, n.plain, yz.kiris);
  if (n.carpma?.length) carpmalar(g, n.carpma, x - (ACC[n.m % 12] ? 30 : 20), bottom);
  if (n.i !== undefined) make('rect', { x: x - on, y: top, width: on + ard, height: bottom - top, class: 'hit', 'data-i': n.i }, g);
  if (ACC[n.m % 12]) isaret(g, n.diyez ? '♯' : ACC[n.m % 12], x - 22.5, y + 4.6, 0.036);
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
    if (ACC[c.m % 12]) isaret(g, ACC[c.m % 12], x - 13.5, y + 3.2, 0.025);
    make('text', { x, y: bottom - 5, class: 'lbl kucuk' }, g).textContent = c.label;
  });
  if (notalar.length === 1) make('path', { d: `M${son + 3.5} ${tepe}q1.5 5 5.500 8M${son - 1} ${tepe + 11}l9 -7`, class: 'flag' }, g);
  else for (const d of [0, 4]) make('line', { x1: xs[0] + 3.5, x2: son + 3.5, y1: tepe + d, y2: tepe + d, class: 'flag' }, g);
}

/** Notanın başı, sapı, çengeli ve noktası. b: vuruş */
function kafa(g, x, y, p, b, plain, kiris) {
  const up = kiris ? kiris.up : p < 0;
  make('ellipse', { cx: x, cy: y, rx: b >= 2 ? 5.6 : 6.2, ry: b >= 2 ? 3.8 : 4.4, transform: `rotate(-20 ${x} ${y})`, class: b >= 2 ? 'open' : 'head' }, g);
  if (b < 4 && !plain) {
    const sx = up ? x + 5.6 : x - 5.6, ey = kiris ? kiris.uc : y + (up ? -SAP : SAP);
    make('line', { x1: sx, x2: sx, y1: y + (up ? -1.5 : 1.5), y2: ey, class: 'stem' }, g);
    if (kiris) for (const [x1, y1, x2, y2] of kiris.parca) make('path', { d: `M${x1 - 0.7} ${y1}L${x2 + 0.7} ${y2}v${kiris.kalin}L${x1 - 0.7} ${y1 + kiris.kalin}Z`, class: 'head' }, g);
    else if (b < 1) make('path', { d: ISARET[b < 0.5 ? 'cengel2' : 'cengel'], transform: `translate(${sx - 0.7} ${ey}) scale(.04 ${up ? -0.04 : 0.04}) translate(0 -1009)`, class: 'head' }, g);
    if (b === 0.75 || b === 1.5 || b === 3 || b === 3.5) make('circle', { cx: x + 11, cy: y - (p % 2 ? 0 : 5), r: 1.7, class: 'head' }, g);
    if (b === 3.5) make('circle', { cx: x + 16, cy: y - (p % 2 ? 0 : 5), r: 1.7, class: 'head' }, g);
  }
}
