// Uygulamanın küçük resimleri: düz renkli, elle yazılmış SVG. Renkler style.css'teki --r-* değişkenlerinden.
import { f, l, g, firca, gk, PARMAK_SIMGE, TABLO_DOKU } from './resim.js';
const svg = (w, h, body, extra = '') => `<svg class="art" viewBox="0 0 ${w} ${h}" ${extra}>${body}</svg>`;
const daire = (x, y, r, renk) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--r-${renk})"/>`;

/** Bölüm resimleri, 80x80: renkli leke, üstünde tek nesne */
export const TILES = {
  // Metronom: her günün çalışması
  bugun: svg(80, 80, f('M12 22C24 4 58 2 70 20C80 36 78 62 60 72C40 82 14 76 8 56C4 42 4 34 12 22Z', 'altin') + f('M32 12H49L61 68H19Z', 'deniz') + f('M42 12H49L61 68H50Z', 'yunK') + f('M34 19H46L52 50H28Z', 'krem') + l('M40 54L55 14', 'murekkep', 3) + f('M45 25L56 29L53 38L42 34Z', 'kirmizi') + f('M16 64H64V72H16Z', 'murekkep')),
  // Tek nefes: uzayan bir tüy
  uzun: svg(80, 80, f('M12 22C24 4 58 2 70 20C80 36 78 62 60 72C40 82 14 76 8 56C4 42 4 34 12 22Z', 'lila') + f('M20 74C22 48 34 20 62 8C66 34 50 58 26 66Z', 'krem') + f('M20 74C34 54 48 34 62 8C66 34 50 58 26 66Z', 'altin') + l('M16 78C26 56 42 34 58 14M27 58L24 46M37 44L36 32M35 52L46 50M45 38L56 35', 'murekkep', 2.2)),
  // Bir nota
  av: svg(80, 80, f('M10 28C16 8 46 2 62 14C78 26 78 54 64 68C48 80 18 76 10 58C4 46 6 40 10 28Z', 'mercan') + f('M47 14C50 26 66 28 64 46C60 38 54 36 51 36V58A12 9 -18 1 1 45 51V14Z', 'murekkep')),
  // Dil vuruşu: art arda kısa notalar
  dil: svg(80, 80, f('M10 28C16 8 46 2 62 14C78 26 78 54 64 68C48 80 18 76 10 58C4 46 6 40 10 28Z', 'altin') + [16, 34, 52].map((x) => f(`M${x + 11} 20L${x + 15} 20V52A7.500 5.800 -18 1 1 ${x + 11} 47Z`, 'murekkep') + daire(x + 8, 65, 2.6, 'kirmizi')).join('')),
  // Kupa: günün meydan okuması
  gorev: svg(80, 80, f('M12 22C24 4 58 2 70 20C80 36 78 62 60 72C40 82 14 76 8 56C4 42 4 34 12 22Z', 'deniz') + l('M27 24C12 22 14 42 31 42M53 24C68 22 66 42 49 42', 'altinK', 4) + f('M25 16H55C56 34 52 46 43 49V58H37V49C28 46 24 34 25 16Z', 'altin') + f('M44 16H55C56 34 52 46 43 49L40 50C46 42 46 28 44 16Z', 'altinK') + f('M27 58L54 57L56 66L25 67Z', 'murekkep')),
  // Perdelere basan parmaklar
  parmak: svg(80, 80, f('M8 34C8 12 36 2 56 10C76 18 80 46 70 62C58 78 26 78 14 62C8 54 8 44 8 34Z', 'altin') + PARMAK_SIMGE),
  // Notaların yazıldığı defter
  ezgi: svg(80, 80, f('M14 18C30 2 62 6 72 26C80 44 70 70 50 74C28 78 8 66 6 46C6 34 8 26 14 18Z', 'deniz') + `<g transform="rotate(-8 40 40)">${f('M22 15H57C60 15 61 16 61 19V63C61 66 60 67 57 67H22Z', 'kirmizi')}${f('M22 15H29V67H22Z', 'kirmiziK')}${f('M34 24H56V46H34Z', 'krem')}${l('M36 30H54M36 35H54M36 40H54', 'gumusKK', 1.1)}${f('M46 26C47 30 51 30 51 34C49 32 48 32 47.500 32V39A3.600 2.800 -18 1 1 45.500 36.700V26Z', 'murekkep')}${l('M19 23H25M19 32H25M19 41H25M19 50H25M19 59H25', 'gumus', 2.2)}</g>`),
};

/** Defterim'deki küçük metronom, 90x100. Kolu ve ağırlığı metronom.js oynatır */
export const METRONOM = svg(90, 100, `${gk('M35 6H55C57 6 58 7 58.500 9L74 92C74 94 73 95 71 95H19C17 95 16 94 16 92L31.500 9C32 7 33 6 35 6Z', 'yun')}${f('M50 6H55C57 6 58 7 58.500 9L74 92C74 94 73 95 71 95H61Z', 'yunK')}
  ${f('M37 14H52L60 70H29Z', 'krem')}${l('M41 24H49M40 34H50M39 44H51M37 54H53', 'gumusK', 1.6)}
  <g class="kol">${l('M45 78L45 3', 'murekkep', 7.8)}${l('M45 78L45 3', 'altin', 4.4)}<g class="agir">${f('M34 13H56L52.500 31H37.500Z', 'altin', 'stroke="var(--r-murekkep)" stroke-width="2"')}</g></g>${f('M24 74H66L68 84H22Z', 'yunK')}${daire(45, 79, 2.6, 'altin')}`);

/** Parmaklar: gerçek flütün perde düzeni, çalanın gözünden, ağız tarafı solda. on: fingering.js'teki basılan perdeler. 390x132
    Sedefli perdelere parmak basar, basılan altın olur. Düz gümüş kapaklar mekanizmayla kendiliğinden iner kalkar.
    Üst kenar çalandan uzak yan (Sol♯ kolu orada), alt kenar çalana yakın yan (çubuklar, baş parmak, tril ve ayak kolları).
    ad: iki çizim aynı sayfada dursun diye beneklerin adı */
export function fluteChart(on, ad) {
  const yuvar = (x, y, r, renk, ek = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--r-${renk})" ${ek}/>`;
  const halka = (x, y, r, renk, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="var(--r-${renk})" stroke-width="${w}"/>`;
  const golge = (d) => `<g transform="translate(1 3)" opacity=".34">${f(d, 'murekkep')}</g>`;
  // Kapak: mile sivri uçlu kolla bağlanır (mil: milin y'si, kapağın altında ya da üstünde), parlak kenar ve ortasındaki sedef
  const kapak = (id, x, y = 98, r = 11.2, my = 123) => {
    const bas = on.has(id), s = my > y ? 1 : -1, b = y + s * r * 0.72;
    const kol = `M${x - 6.5} ${b}C${x - 3.5} ${b + s * 5} ${x - 2} ${my - s * 9} ${x - 1.9} ${my - s * 4}L${x - 2.8} ${my}L${x} ${my + s * 5}L${x + 2.8} ${my}L${x + 1.9} ${my - s * 4}C${x + 2} ${my - s * 9} ${x + 3.5} ${b + s * 5} ${x + 6.5} ${b}Z`;
    const isik = `M${x - r * 0.62} ${y - r * 0.42}A${r * 0.75} ${r * 0.75} 0 0 1 ${x + r * 0.1} ${y - r * 0.74}`;
    return `${f(kol, 'gumusKK')}${f(`M${x - 4.6} ${b}C${x - 2.4} ${b + s * 5} ${x - 1.2} ${my - s * 9} ${x - 1.1} ${my - s * 3}L${x - 1.6} ${my}L${x - 0.2} ${my + s * 3}V${b}Z`, 'gumus')}${yuvar(x + 0.6, y + 2.2, r, 'murekkep', 'opacity=".38"')}${yuvar(x, y, r, bas ? 'altinK' : 'gumusKK')}${yuvar(x, y - 0.7, r - 0.9, bas ? 'altin' : 'gumus')}${
      id ? `${yuvar(x, y - 0.2, r * 0.6, bas ? 'altinK' : 'gumusK')}${yuvar(x, y + 0.5, r * 0.53, bas ? 'altin' : 'krem')}` : halka(x, y - 0.2, r * 0.56, 'gumusK', 1.1)}${l(isik, bas ? 'krem' : 'parlak', 1.7)}`;
  };
  /** Kulakçık: d şekli, koyu yansıyan karanlık parça, isik üstündeki parlak çizgi */
  const kulak = (id, d, koyu, isik, w = 1.5) => { const bas = on.has(id); return `${golge(d)}<g transform="translate(0 1.300)">${f(d, bas ? 'altinK' : 'gumusKK')}</g>${f(d, bas ? 'altin' : 'gumus')}${f(koyu, bas ? 'altinK' : 'gumusK')}${l(isik, bas ? 'krem' : 'parlak', w)}`; };
  const top = (x, y, r = 3.2) => `${yuvar(x, y, r, 'gumusKK')}${yuvar(x - 0.3, y - 0.4, r - 0.8, 'gumusK')}${yuvar(x - 0.9, y - 1, r * 0.36, 'parlak')}`;
  const direk = (x, y = 123, u = 112) => `${f(`M${x - 1.8} ${u}h3.600l.8 ${y - u}h-5.200z`, 'gumusKK')}${top(x, y)}`;
  const mil = (a, b, y = 123) => `${l(`M${a} ${y}H${b}`, 'gumusKK', 3.6)}${l(`M${a} ${y - 0.3}H${b}`, 'gumusK', 2.2)}${l(`M${a} ${y - 0.9}H${b}`, 'parlak', 0.9)}`;
  const boru = (a, b, ust, alt) => `${g(`M${a} ${ust}H${b}V${alt}H${a}Z`, 'gumus')}${f(`M${a} ${ust}H${b}V${ust + 1.600}H${a}ZM${a} ${alt - 3}H${b}V${alt}H${a}Z`, 'gumusKK')}${f(`M${a} ${ust + 5}H${b}V${ust + 9}H${a}Z`, 'parlak')}${g(`M${a} ${alt - 10}H${b}V${alt - 3}H${a}Z`, 'gumusK')}`;
  const bilezik = (x, w = 8) => `${g(`M${x} 78H${x + w}V120H${x}Z`, 'gumus')}${f(`M${x} 111H${x + w}V120H${x}Z`, 'gumusKK')}${f(`M${x + 1.500} 78h1.800v42h-1.800zM${x + w - 2.600} 78h1.200v42h-1.200z`, 'gumusK')}${f(`M${x} 84H${x + w}V88H${x}Z`, 'parlak')}`;
  // Tril dokunuşu: iki kapağın arasında küçük bir badem
  const tril = (id, x) => `${f(`M${x - 1.5} 112h3V127l-1.500 2-1.500-2z`, 'gumusKK')}<g transform="translate(0 5) rotate(10 ${x} 103)">${kulak(id, `M${x} 93C${x + 4.4} 93 ${x + 4.6} 99 ${x + 4} 104C${x + 3.4} 110 ${x + 2} 113 ${x} 113C${x - 2} 113 ${x - 3.4} 110 ${x - 4} 104C${x - 4.6} 99 ${x - 4.4} 93 ${x} 93Z`, `M${x + 3.7} 101C${x + 3.6} 108 ${x + 2} 112 ${x} 112.500C${x + 1.6} 108 ${x + 1.4} 104 ${x + 3.7} 101Z`, `M${x - 1.8} 103Q${x - 2} 97 ${x} 95.500`, 1.3)}</g>`;
  return svg(390, 132, `${TABLO_DOKU}<g transform="translate(0 -44)">
    ${golge('M-6 86H392V118H-6Z')}${boru(-6, 278, 84, 114)}${boru(280, 386, 84, 114)}
    ${kapak('', 69, 135, 12, 137)}
    ${mil(-6, 272)}${[58, 117.5, 167, 270].map((x) => direk(x)).join('')}
    ${kapak('', 12, 97, 9.1)}${kapak('L1', 53, 97, 9.6)}${kapak('', 78.3)}${kapak('L2', 105.5)}${kapak('L3', 131.8, 91.5)}${kapak('', 156.8, 91.5)}${kapak('', 182)}${kapak('R1', 209)}${kapak('R2', 235.5)}${kapak('R3', 262)}
    ${f('M170 117h3.400l1 3.400H192V123H171z', 'gumusKK')}${kulak('', 'M188 119.500C190 116.500 197 115.500 198.500 118C199.800 120.500 197.500 125.500 193.500 126C190 126.300 186.500 122.500 188 119.500Z', 'M198.500 118C199.800 120.500 197.500 125.500 193.500 126C195 124 196.500 121 198.500 118Z', 'M190.200 120.500Q191.500 118 194 118', 1.2)}
    ${tril('D', 222.6)}${tril('D#', 249)}
    ${kulak('', 'M157 130.500H76C67 130 61.500 133 61.500 142V150C61.500 156 64 159.500 68.500 159.500C73.500 159.500 75.500 156 75.500 150V143C75.500 137.500 78 135.500 83 135.500H157Z', 'M75.500 144V150C75.500 156 73.500 159.500 69 159.500C72.500 154 70 146 72 140C73.500 136 78 134.500 83 134.500H157V135.500H83C78 135.500 75.500 138 75.500 144Z', 'M65 152V142Q65 134 73 133.200H104')}
    ${kulak('T', 'M157 138.500H84C80.500 138.500 79 140.500 79 144C79 153 82.500 160 91 160C102 160 106 151 112.500 146C116 143.500 121 142.500 127 142.500H157Z', 'M82 153C84.500 159 90 160.500 95 159.400C103 157.500 107 150 112.500 146C105 147 101 149.500 95 153C90 156 85 156 82 153Z', 'M83 148Q82.500 142 87 141.500H116')}
    ${l('M120 127V148', 'gumusKK', 3.4)}${l('M119.400 128V147', 'parlak', 0.9)}${top(120, 127.5)}${top(120, 148.5)}${f('M152 124h7v21h-7z', 'gumusKK')}${f('M153 126h2.600v18h-2.600z', 'gumus')}
    ${kulak('G#', 'M145.800 104.500L143.600 106L141.700 104.500L142.300 88C142.300 83 141.500 80 138 78.800C133.500 77.800 128 78 124 75.500C119 72 119.500 65.500 125 63.500C132 61.500 139.500 65 143 70.500C145.800 75 146.300 80 146.200 88Z', 'M124 74.500C129 77 135 75.500 139.500 77.500C143 79.500 143.800 83 143.800 88L143.600 106L145.800 104.500L146.200 88C146.300 80 145.800 75 143 70.500C142.500 74 140 75.500 136 75C132 74.500 128 75.500 124 74.500Z', 'M123.500 69.500Q124.500 66.200 129 66.200Q135 66.500 138.500 70')}
    ${bilezik(273)}${bilezik(384, 7)}
    ${mil(283, 383, 103)}${kapak('', 312, 86, 11, 103)}${[287, 319, 359, 382].map((x) => top(x, 103)).join('')}
    ${kapak('', 347, 122, 11, 103)}${kapak('', 373, 122, 11, 103)}
    ${kulak('Eb', 'M302.500 101V140C302.500 145 298 147.500 292.500 147C285 146.500 281.500 140 282.500 131.500C283.500 122 292 119.500 298 116.500V101Z', 'M302.500 104V140C302.500 145 298 147.500 293 147C298 143 298.500 134 298.500 126L299.800 116V103Z', 'M286 136Q286 126 294 122.500')}
    ${kulak('C#', 'M334 101V123.500H329C325.500 124 325.500 131 323.500 137C321 145 316 147.500 311 147C306 146.500 305 142 305 137V118.500H324L329.500 119.500V101Z', 'M306 140C312 143 318 137 325.500 127C324 136 322.500 147.500 311 147C307.500 146.500 306 144 306 140ZM332.500 101H334V123.500H329L332.500 122Z', 'M308.500 135V122H320')}
    ${f('M323 101h4.500v14.500h-4.500z', 'gumusKK')}${f('M323.800 101h1.600v14h-1.600z', 'gumus')}${kulak('C', 'M309 107H320C322.500 107 324 108.500 324 111C324 113.500 322.500 115 320 115H309C306.500 115 305 113.500 305 111C305 108.500 306.500 107 309 107Z', 'M306 112.800H323.200C322.500 114.500 321.500 115 320 115H309C307.500 115 306.500 114.500 306 112.800Z', 'M308.500 109.400H320.500')}</g>`.replaceAll('#gren', '#tablo').replaceAll('tablo', ad));
}

const kusak = (r, renk) => l(`M${50 - r} 72A${r} ${r} 0 0 1 ${50 + r} 72`, renk, 8.4, 'style="stroke-linecap:butt"');
/** Ezgilerin plak kapakları, 100x100; anahtar tunes.js'teki id. Valse: yağmur, gökkuşağı, piyano */
export const COVERS = {
  tembel: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-murekkep)"/>${f('M60 14C38 14 24 32 26 52C28 74 48 86 68 80C52 74 42 62 42 46C42 32 48 20 60 14Z', 'altin')}${f('M0 84C24 72 46 92 70 82C84 76 92 80 100 78V100H0Z', 'deniz')}${f('M74 26l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z', 'krem')}`),
  nese: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-kirmizi)"/>${l('M50 8V26M20 20L31 34M80 20L69 34M5 48L22 52M95 48L78 52', 'krem', 5)}${f('M22 70C20 48 34 36 51 36C68 36 80 50 78 70Z', 'altin')}${f('M0 70C30 62 66 76 100 66V100H0Z', 'murekkep')}`),
  dun: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-deniz)"/>${f('M50 36C40 28 24 26 10 30V76C24 72 40 74 50 82Z', 'krem')}${f('M50 36C60 28 76 26 90 30V76C76 72 60 74 50 82Z', 'leke')}${l('M50 36V82', 'murekkep', 2)}${f('M50 6l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z', 'altin')}`),
  // Geniş ağızlı yeşil kol, elinde bir çiçek
  greensleeves: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-altin)"/><g transform="translate(-9 8)">
    ${l('M76 50C80 40 82 32 82 24', 'yunK', 2.6)}${gk('M82 6C87 5 90 10 88 14C94 14 96 21 91 24C92 30 85 33 82 29C78 33 71 30 73 24C67 21 70 14 76 14C74 9 77 5 82 6Z', 'kirmizi')}${daire(82, 19, 4, 'krem')}
    ${f('M62 40C70 38 80 40 88 47C91 50 88 53 84 52L78 51C82 54 82 58 78 58C72 58 66 56 62 53Z', 'ten')}${l('M78 51L72 49', 'golge', 1.6)}
    ${gk('M-2 2C20 6 48 18 68 36C73 44 72 54 70 62C66 78 58 90 46 102C42 86 30 70 14 64C8 62 2 61 -2 61Z', 'yun')}${gk('M68 36C73 44 72 54 70 62C66 78 58 90 46 102C48 84 54 60 62 46Z', 'yunK')}
    ${firca([67, 36, 56, 58, 49, 78, 46, 100], 'krem', 4.5, 0.6)}${firca([4, 16, 24, 26, 42, 42, 50, 58], 'yunK', 2.6)}${firca([2, 36, 18, 42, 32, 54, 40, 70], 'yunK', 2.6)}</g>`),
  // Yağmur dinmiş, tek bir şemsiye
  gymnopedie: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-mercan)"/>${daire(56, 42, 33, 'leke')}${gk('M-2 80C20 74 44 82 64 78C80 75 92 79 102 77V102H-2Z', 'altinK')}
    <g transform="rotate(-14 50 50)">${l('M50 14V80C50 90 62 90 62 81', 'murekkep', 3.4)}${gk('M50 16C28 17 12 32 10 54C16 48 25 48 30 54C35 47 45 47 50 54C55 47 65 47 70 54C75 48 84 48 90 54C88 32 72 17 50 16Z', 'mont')}
    ${firca([50, 17, 38, 30, 30, 53], 'montC', 2)}${firca([50, 17, 62, 30, 70, 53], 'montC', 2)}${l('M50 9V16', 'murekkep', 3.4)}</g>`),
  // Ay ışığında kuğu
  kugu: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-mont)"/>${daire(60, 38, 29, 'altin')}${gk('M-2 72C16 66 34 74 54 70C72 67 86 72 102 68V102H-2Z', 'yun')}
    ${gk('M24 70C22 58 38 47 56 50C70 52 80 48 92 38C92 60 80 80 54 81C36 82 26 78 24 70Z', 'gumus')}${gk('M42 62C54 54 72 58 86 48C82 64 70 74 54 73C46 72 40 68 42 62Z', 'gumusK')}
    ${f('M25 72C17 58 35 47 34 32C33 24 25 24 22 30C20 33 16 33 15 30C16 20 26 14 34 18C44 23 43 36 38 46C35 53 36 60 42 66Z', 'gumus')}
    ${f('M23 24L7 33L20 34Z', 'kirmizi')}${daire(25, 24, 1.7, 'murekkep')}${firca([8, 88, 26, 85, 44, 89, 60, 86], 'lila', 2.4)}${firca([52, 94, 70, 91, 90, 94], 'lila', 2.4)}`),
  // Kız Kulesi ve Üsküdar'ın yağmuru
  katibim: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-lila)"/>${l('M14 12l-4 13M30 6l-4 13M80 8l-4 13M94 26l-4 13M20 40l-4 13M78 40l-4 13M8 62l-3 9M92 56l-3 10', 'krem', 2.4)}
    ${gk('M20 74C30 66 76 66 84 74L88 84H16Z', 'mont')}${gk('M26 60H62V76H26Z', 'altin')}${gk('M24 60L30 52H60L64 60Z', 'kirmiziK')}${gk('M54 34H74V76H54Z', 'gumus')}${f('M66 34H74V76H66Z', 'gumusK')}
    ${gk('M50 30H78V35H50Z', 'kirmiziK')}${f('M57 20H71V30H57Z', 'krem')}${gk('M54 21C56 13 61 11 64 6C67 11 72 13 74 21Z', 'kirmizi')}${l('M64 7V1', 'murekkep', 2)}
    ${f('M60 44Q64 38 68 44V52H60ZM32 65h6v8h-6zM43 65h6v8h-6z', 'murekkep')}${gk('M-2 82C14 76 28 86 48 81C68 76 82 85 102 80V102H-2Z', 'yun')}${firca([8, 92, 26, 89, 44, 93, 58, 90], 'krem', 2.2)}`),
  // Tek gül
  gulnihal: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-leke)"/>${firca([50, 52, 47, 70, 52, 86, 50, 104], 'yunK', 5, 0.7)}${gk('M49 80C38 82 24 76 18 62C34 60 46 66 49 80Z', 'yun')}${gk('M51 90C54 76 66 68 84 70C80 84 66 92 51 90Z', 'yun')}${firca([22, 65, 34, 70, 48, 80], 'yunK', 2)}${firca([80, 73, 66, 79, 53, 89], 'yunK', 2)}
    ${gk('M50 8C62 4 74 12 75 22C84 28 84 42 74 48C68 60 54 62 48 57C36 62 22 54 24 42C14 34 18 20 29 18C32 8 42 4 50 8Z', 'kirmizi')}${gk('M50 16C60 14 68 22 66 32C64 44 52 48 43 43C34 38 34 26 40 20C43 17 46 16 50 16Z', 'kirmiziK')}
    ${firca([44, 33, 47, 26, 55, 26, 57, 33, 51, 38, 41, 37, 37, 28], 'mercan', 3)}${firca([26, 40, 34, 50, 48, 54, 62, 50], 'kirmiziC', 2.6)}${firca([74, 24, 76, 36, 70, 46], 'kirmiziC', 2.6)}${firca([30, 21, 38, 13, 48, 12], 'mercan', 2.4)}`),
  // Dönerek uçan arı, arkasında izi
  ari: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-deniz)"/>${gk('M-2 84C18 74 40 86 60 80C78 75 90 80 102 76V102H-2Z', 'yunK')}
    ${l('M10 60C20 76 40 78 46 68C51 58 38 52 32 60C26 70 44 84 62 78C80 72 82 58 72 50', 'krem', 2.4, 'stroke-dasharray="4.500 5"')}
    <g transform="translate(59 35) rotate(-16) scale(.94)">${gk('M-2 -9C-14 -14 -22 -26 -14 -31C-6 -35 2 -22 3 -9Z', 'gumus')}${gk('M2 -9C0 -22 6 -34 14 -31C21 -27 14 -14 6 -8Z', 'gumus')}${firca([-1, -11, -6, -19, -12, -25], 'gumusKK', 1.6)}${firca([4, -11, 7, -19, 12, -25], 'gumusKK', 1.6)}
    ${f('M-20 -2L-29 2L-19 5Z', 'murekkep')}${gk('M-22 1C-21 -9 -9 -13 2 -12C13 -11 18 -6 18 1C18 9 11 13 1 13C-11 13 -21 9 -22 1Z', 'altin')}
    ${f('M-15 -8.500C-12 -3 -12 5 -14.500 9.500L-8.500 12C-6 5 -6 -5 -9 -11ZM-3 -12C0 -5 0 6 -2.500 13L4 13C6.500 6 6.500 -5 3.500 -12Z', 'murekkep')}
    ${daire(18, 0, 8.5, 'murekkep')}${daire(20.5, -1.5, 2, 'krem')}${l('M20 -7C21 -13 25 -15 28 -14M23 -5C26 -10 30 -10 32 -8', 'murekkep', 1.8)}${l('M-4 13L-6 18M4 13L4 18M10 11L13 16', 'murekkep', 1.8)}</g>`),
  // Nar ağacının altında: açılmış bir nar
  bint: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-altin)"/>${firca([-2, 22, 18, 18, 38, 20, 58, 12, 80, 16], 'yunK', 4, 0.5)}${gk('M22 18C16 28 18 36 28 40C32 30 30 22 22 18Z', 'yun')}${gk('M74 15C84 18 90 28 86 38C76 34 72 24 74 15Z', 'yun')}${gk('M34 19C40 24 46 24 50 14C44 10 38 12 34 19Z', 'yun')}
    ${gk('M54 26L50 17L57 20L60 13L64 20L71 17L67 27C82 31 88 44 86 58C84 76 72 88 56 88C38 88 24 76 22 58C21 40 34 28 54 26Z', 'kirmizi')}${f('M38 62C34 48 46 38 60 40C74 42 80 54 76 66C72 78 60 82 50 78C43 75 39 69 38 62Z', 'krem')}
    ${[[46, 60], [51, 69], [60, 73], [68, 67], [71, 58], [65, 49], [56, 47], [48, 51], [61, 60]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="4.200" ry="5" transform="rotate(${i * 40} ${x} ${y})" fill="var(--r-${i % 3 ? 'kirmiziK' : 'mercan'})"/>`).join('')}${firca([29, 62, 30, 48, 38, 37, 47, 33], 'mercan', 3)}`),
  // Elise'ye mühürlü mektup ve tüy kalem
  elise: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-kirmiziK)"/><g transform="rotate(-9 50 56)">${gk('M14 38H80V82H14Z', 'gumus')}${f('M14 38H80V82H14Z', 'krem', 'opacity=".82"')}${l('M15 81L40 58M79 81L55 58', 'leke', 2)}${f('M14 38H80L50 65C48 67 46 67 44 65Z', 'leke')}${l('M14 38L44 65C46 67 48 67 50 65L80 38', 'altinK', 1.6)}</g>
    ${gk('M42 58C46 54 54 55 56 60C60 65 56 72 50 72C43 73 38 65 42 58Z', 'kirmizi')}
    ${gk('M94 6C78 8 64 22 60 42L57 56C66 52 74 46 80 38L74 38C80 34 86 28 88 22L83 23C88 18 92 12 94 6Z', 'mont')}${firca([92, 9, 78, 24, 66, 42, 52, 69], 'montC', 2.4)}`),
  // Geceleyin keman
  gece: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-montA)"/>${gk('M30 12C20 16 14 26 17 36C20 46 32 50 41 44C32 44 25 38 24 29C23 22 25 16 30 12Z', 'altin')}${[[52, 14, 2], [88, 52, 2], [14, 62, 1.6], [84, 78, 1.6], [26, 80, 2]].map(([x, y, r]) => daire(x, y, r, 'krem')).join('')}
    <g transform="translate(52 56) rotate(38)">${f('M-2.500 -52H2.500V-16H-2.500Z', 'murekkep')}${gk('M-3 -54C-6 -58 -2 -63 2 -60C6 -58 4 -53 2.500 -51H-2.500Z', 'altinK')}${l('M-7 -56H7M-6 -51H6', 'murekkep', 2)}
    ${gk('M0 -21C10 -22 17 -16 16 -8C15 -3 10 -2 11 3C12 7 19 9 19 18C19 29 10 33 0 33C-10 33 -19 29 -19 18C-19 9 -12 7 -11 3C-10 -2 -15 -3 -16 -8C-17 -16 -10 -22 0 -21Z', 'altinK')}
    ${l('M-9 4C-6 7 -10 11 -7 14M9 4C6 7 10 11 7 14', 'murekkep', 2)}${f('M-3 -20H3L4 -2H-4ZM-3 18H3L5 30H-5Z', 'murekkep')}${l('M-7 10H7', 'krem', 2.4)}${l('M-1.500 -48V20M1.500 -48V20', 'krem', 0.7)}</g>
    ${firca([12, 50, 40, 66, 66, 80, 90, 92], 'krem', 2.4, 0.6)}`),
  // Tepelerin arasından kıvrılan nehir
  tuna: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-krem)"/>${daire(66, 28, 13, 'kirmizi')}${gk('M-2 46C12 28 28 28 42 42C54 34 70 34 82 42C90 38 96 38 102 42V102H-2Z', 'yun')}${gk('M-2 60C14 50 30 56 40 64C30 80 18 92 -2 96Z', 'yunK')}${gk('M102 56C88 52 74 58 68 66C74 82 86 92 102 98Z', 'yunK')}
    ${f('M47 42C56 46 66 48 62 55C57 62 36 62 32 72C28 84 34 94 30 104H92C90 92 84 84 70 78C58 73 62 68 70 62C80 54 66 45 52 41Z', 'cam')}${firca([54, 47, 60, 51, 54, 57, 42, 63], 'lila', 2.2)}${firca([40, 76, 46, 84, 60, 88, 72, 86], 'lila', 2.8)}${firca([44, 92, 56, 97, 74, 95], 'lila', 2.4)}
    ${f('M18 46h7v-12l-3.500 -9l-3.500 9zM25 40h9v8h-9z', 'altin')}${f('M18 34L21.500 23L25 34ZM24 41L29.500 36L35 41Z', 'kirmiziK')}`),
  // Dosyadan eklenen parça: rulo açılmış nota kâğıdı
  ek: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-kirmizi)"/>${daire(50, 50, 38, 'altin')}<g transform="rotate(8 50 50)">${gk('M20 22C40 18 60 26 80 21V74C60 79 40 71 20 76Z', 'gumus')}
    ${firca([24, 33, 42, 31, 60, 35, 76, 33], 'leke', 2)}${firca([24, 65, 42, 63, 60, 67, 76, 65], 'leke', 2)}${gk('M20 76C40 71 60 79 80 74C86 74 86 84 80 84C60 89 40 81 20 86C14 86 14 76 20 76Z', 'gumusK')}
    ${f('M42 32L66 28V35L42 39Z', 'murekkep')}${l('M43.500 34V57M64.500 31V53', 'murekkep', 3)}${f('M44.500 57C43 63 33 65 32 60C32 54 41 51 44.500 55ZM65.500 53C64 59 54 61 53 56C53 50 62 47 65.500 51Z', 'murekkep')}</g>`),
  valse: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-lila)"/>${f('M0 62C16 40 30 60 48 42C66 24 84 34 100 18V0H0Z', 'krem')}${l('M14 10l-3 11M32 18l-3 11M52 8l-3 11M72 14l-3 9M14 34l-3 10M90 6l-3 9', 'murekkep', 1.6)}
    ${kusak(38, 'kirmizi')}${kusak(29.800, 'altin')}${kusak(21.600, 'deniz')}${kusak(13.400, 'murekkep')}<path d="M0 72H100V100H0Z" fill="var(--r-krem)"/>
    <path d="M14.300 72v28M28.600 72v28M42.900 72v28M57.200 72v28M71.500 72v28M85.800 72v28" stroke="var(--r-murekkep)" stroke-width="1"/>
    ${[10, 24.3, 53, 67.3, 81.5].map((x) => f(`M${x} 72h8.500v16q0 1.500-1.500 1.500h-5.500q-1.500 0-1.500-1.500z`, 'murekkep')).join('')}`),
};
