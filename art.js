// Uygulamanın küçük resimleri: düz renkli, elle yazılmış SVG. Renkler style.css'teki --r-* değişkenlerinden.
import { f, l, firca, gk, EL_UC } from './resim.js';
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
  // Perdelere basan parmaklar
  parmak: svg(80, 80, f('M8 34C8 12 36 2 56 10C76 18 80 46 70 62C58 78 26 78 14 62C8 54 8 44 8 34Z', 'altin') + `<g transform="translate(-76 -252) scale(1.05)">${f('M72 286.500L149 277.100V294.100L72 303.500Z', 'gumus')}${f('M72 298L149 288.600V294.100L72 303.500Z', 'gumusK')}${[[88.2, 291], [102.1, 289.3], [116, 287.6], [131.9, 285.6]].map(([x, y]) => daire(x, y + 1, 7, 'gumusKK') + daire(x, y, 7, 'gumus')).join('')}${EL_UC}</g>`),
  // Kulak veren mikrofon
  dinle: svg(80, 80, f('M12 22C24 4 58 2 70 20C80 36 78 62 60 72C40 82 14 76 8 56C4 42 4 34 12 22Z', 'lila') + l('M25 36V42C25 52 31 58 40 58C49 58 55 52 55 42V36M40 58V69M30 70H50', 'murekkep', 3) + f('M40 12C47 12 51 17 51 24V40C51 47 47 52 40 52C33 52 29 47 29 40V24C29 17 33 12 40 12Z', 'kirmizi') + f('M42 12C48 13 51 18 51 24V40C51 47 47 51 42 52C47 42 47 22 42 12Z', 'kirmiziK') + l('M34 21H44M33 27H43', 'krem', 1.8) + f('M28 33H52V40H28Z', 'krem')),
  // Notaların yazıldığı defter
  ezgi: svg(80, 80, f('M14 18C30 2 62 6 72 26C80 44 70 70 50 74C28 78 8 66 6 46C6 34 8 26 14 18Z', 'deniz') + `<g transform="rotate(-8 40 40)">${f('M22 15H57C60 15 61 16 61 19V63C61 66 60 67 57 67H22Z', 'kirmizi')}${f('M22 15H29V67H22Z', 'kirmiziK')}${f('M34 24H56V46H34Z', 'krem')}${l('M36 30H54M36 35H54M36 40H54', 'gumusKK', 1.1)}${f('M46 26C47 30 51 30 51 34C49 32 48 32 47.500 32V39A3.600 2.800 -18 1 1 45.500 36.700V26Z', 'murekkep')}${l('M19 23H25M19 32H25M19 41H25M19 50H25M19 59H25', 'gumus', 2.2)}</g>`),
};

/** Parmaklar: flüt çalanın gözünden, ağızlık solda. on: fingering.js'teki basılan perdeler. 390x210 */
export function fluteChart(on) {
  const ton = (id) => `fill="var(--r-${on.has(id) ? 'altin' : 'krem'})" stroke="var(--r-cizgi)" stroke-width="2"`;
  const nokta = (id, x, y) => (on.has(id) ? `<circle cx="${x}" cy="${y}" r="4.500" fill="var(--r-murekkep)"/>` : '');
  const cup = (id, x) => `<circle cx="${x}" cy="98" r="16.500" ${ton(id)}/>${nokta(id, x, 98)}`;
  const trill = (id, x) => `<path d="M${x - 2} 72h4v18h-4z" fill="var(--r-gumusK)"/><rect x="${x - 8}" y="46" width="16" height="28" rx="8" ${ton(id)}/>${nokta(id, x, 60)}`;
  const lever = (id, x, w, r = 0) => `<path d="M${x + w / 2 - 3} 118h6v18h-6z" fill="var(--r-gumusK)"/><rect x="${x}" y="131" width="${w}" height="28" rx="12" transform="rotate(${r} ${x + w / 2} 145)" ${ton(id)}/>${nokta(id, x + w / 2, 145)}`;
  const word = (x, y, s, lit) => `<text x="${x}" y="${y}" fill="var(--${lit ? 'text' : 'dim'})" font-weight="${lit ? 700 : 500}">${s}</text>`;
  return svg(390, 210, `
    <path d="M-6 75H292v46H-6zM292 77H396v42H292z" fill="var(--r-gumus)"/><path d="M-6 109H292v12H-6zM292 108H396v11H292z" fill="var(--r-gumusK)"/>
    <path d="M287 71h10v54h-10zM42 71h8v54h-8z" fill="var(--r-gumusK)"/><path d="M50 75H287M297 77H396" stroke="var(--r-gumusK)" stroke-width="2"/>
    <path d="M-10 69Q14 62 34 73q6 23-4 44-18 11-40 5z" fill="var(--r-krem)" stroke="var(--r-gumusK)" stroke-width="2"/><ellipse cx="9" cy="90" rx="11" ry="7" fill="var(--r-murekkep)"/>
    ${trill('D', 214)}${trill('D#', 249)}
    ${lever('T', 66, 52, -3)}${lever('G#', 148, 36, 4)}${lever('Eb', 298, 28, -3)}${lever('C#', 329, 27)}${lever('C', 359, 27, 3)}
    ${cup('L1', 73)}${cup('L2', 112)}${cup('L3', 149)}${cup('R1', 196)}${cup('R2', 233)}${cup('R3', 270)}
    ${word(111, 30, 'Sol el')}${word(231, 30, 'Sağ el')}
    ${word(92, 180, 'baş parmak', on.has('T'))}${word(92, 197, '(arkada)', on.has('T'))}${word(166, 180, 'serçe', on.has('G#'))}${word(342, 180, 'serçe', on.has('Eb') || on.has('C#'))}`);
}

const kusak = (r, renk) => l(`M${50 - r} 72A${r} ${r} 0 0 1 ${50 + r} 72`, renk, 8.4, 'style="stroke-linecap:butt"');
/** Ezgilerin plak kapakları, 100x100; anahtar tunes.js'teki id. Valse: yağmur, gökkuşağı, piyano */
export const COVERS = {
  tembel: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-murekkep)"/>${f('M60 14C38 14 24 32 26 52C28 74 48 86 68 80C52 74 42 62 42 46C42 32 48 20 60 14Z', 'altin')}${f('M0 84C24 72 46 92 70 82C84 76 92 80 100 78V100H0Z', 'deniz')}${f('M74 26l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z', 'krem')}`),
  nese: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-kirmizi)"/>${l('M50 8V26M20 20L31 34M80 20L69 34M5 48L22 52M95 48L78 52', 'krem', 5)}${f('M22 70C20 48 34 36 51 36C68 36 80 50 78 70Z', 'altin')}${f('M0 70C30 62 66 76 100 66V100H0Z', 'murekkep')}`),
  dun: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-deniz)"/>${f('M50 36C40 28 24 26 10 30V76C24 72 40 74 50 82Z', 'krem')}${f('M50 36C60 28 76 26 90 30V76C76 72 60 74 50 82Z', 'leke')}${l('M50 36V82', 'murekkep', 2)}${f('M50 6l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z', 'altin')}`),
  // Geniş ağızlı yeşil kol, elinde bir çiçek
  greensleeves: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-altin)"/>
    ${l('M76 50C80 40 82 32 82 24', 'yunK', 2.6)}${gk('M82 6C87 5 90 10 88 14C94 14 96 21 91 24C92 30 85 33 82 29C78 33 71 30 73 24C67 21 70 14 76 14C74 9 77 5 82 6Z', 'kirmizi')}${daire(82, 19, 4, 'krem')}
    ${f('M62 40C70 38 80 40 88 47C91 50 88 53 84 52L78 51C82 54 82 58 78 58C72 58 66 56 62 53Z', 'ten')}${l('M78 51L72 49', 'golge', 1.6)}
    ${gk('M-2 2C20 6 48 18 68 36C73 44 72 54 70 62C66 78 58 90 46 102C42 86 30 70 14 64C8 62 2 61 -2 61Z', 'yun')}${gk('M68 36C73 44 72 54 70 62C66 78 58 90 46 102C48 84 54 60 62 46Z', 'yunK')}
    ${firca([67, 36, 56, 58, 49, 78, 46, 100], 'krem', 4.5, 0.6)}${firca([4, 16, 24, 26, 42, 42, 50, 58], 'yunK', 2.6)}${firca([2, 36, 18, 42, 32, 54, 40, 70], 'yunK', 2.6)}`),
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
  // Arkadan gelin: sarı duvak, uzun örgü
  sarigelin: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-kirmizi)"/>${gk('M50 12C33 12 27 26 28 40C29 58 16 76 6 102H94C84 76 71 58 72 40C73 26 67 12 50 12Z', 'altin')}
    ${firca([33, 44, 31, 62, 20, 82, 14, 100], 'altinK', 3)}${firca([67, 44, 69, 62, 80, 82, 86, 100], 'altinK', 3)}
    ${gk('M50 36C42 36 40 42 42 48C38 52 39 58 43 61C39 65 40 71 44 74C41 78 43 84 47 86L50 97L53 86C57 84 59 78 56 74C60 71 61 65 57 61C61 58 62 52 58 48C60 42 58 36 50 36Z', 'sac')}${l('M43 48L52 54M57 61L48 67M44 74L52 79', 'sacIsik', 1.8)}
    ${f('M28 30C38 36 62 36 72 30L72 39C62 45 38 45 28 39Z', 'krem')}${[34, 42, 50, 58, 66].map((x, i) => daire(x, [37, 39, 39.6, 39, 37][i], 2.2, 'kirmizi')).join('')}${gk('M45 84H55V89H45Z', 'kirmizi')}`),
  // Tek gül
  gulnihal: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-leke)"/>${firca([50, 52, 47, 70, 52, 86, 50, 104], 'yunK', 5, 0.7)}${gk('M49 80C38 82 24 76 18 62C34 60 46 66 49 80Z', 'yun')}${gk('M51 90C54 76 66 68 84 70C80 84 66 92 51 90Z', 'yun')}${firca([22, 65, 34, 70, 48, 80], 'yunK', 2)}${firca([80, 73, 66, 79, 53, 89], 'yunK', 2)}
    ${gk('M50 8C62 4 74 12 75 22C84 28 84 42 74 48C68 60 54 62 48 57C36 62 22 54 24 42C14 34 18 20 29 18C32 8 42 4 50 8Z', 'kirmizi')}${gk('M50 16C60 14 68 22 66 32C64 44 52 48 43 43C34 38 34 26 40 20C43 17 46 16 50 16Z', 'kirmiziK')}
    ${firca([44, 33, 47, 26, 55, 26, 57, 33, 51, 38, 41, 37, 37, 28], 'mercan', 3)}${firca([26, 40, 34, 50, 48, 54, 62, 50], 'kirmiziC', 2.6)}${firca([74, 24, 76, 36, 70, 46], 'kirmiziC', 2.6)}${firca([30, 21, 38, 13, 48, 12], 'mercan', 2.4)}`),
  valse: svg(100, 100, `<path d="M0 0H100V100H0Z" fill="var(--r-lila)"/>${f('M0 62C16 40 30 60 48 42C66 24 84 34 100 18V0H0Z', 'krem')}${l('M14 10l-3 11M32 18l-3 11M52 8l-3 11M72 14l-3 9M14 34l-3 10M90 6l-3 9', 'murekkep', 1.6)}
    ${kusak(38, 'kirmizi')}${kusak(29.800, 'altin')}${kusak(21.600, 'deniz')}${kusak(13.400, 'murekkep')}<path d="M0 72H100V100H0Z" fill="var(--r-krem)"/>
    <path d="M14.300 72v28M28.600 72v28M42.900 72v28M57.200 72v28M71.500 72v28M85.800 72v28" stroke="var(--r-murekkep)" stroke-width="1"/>
    ${[10, 24.3, 53, 67.3, 81.5].map((x) => f(`M${x} 72h8.500v16q0 1.500-1.500 1.500h-5.500q-1.500 0-1.500-1.500z`, 'murekkep')).join('')}`),
};

/** Dinle ekranı beklerken: sahne mikrofonu, 200x190 */
export const MIC = svg(200, 190, `${f('M32 60C44 16 112 2 150 26C188 50 192 118 160 148C126 178 58 172 36 136C22 112 24 86 32 60Z', 'leke')}
  ${f('M30 176C6 150 10 116 40 104C30 128 44 148 62 176Z', 'mercan')}${f('M150 176C186 158 196 128 182 98C168 120 144 128 134 176Z', 'lila')}
  ${f('M95 120h10v52h-10z', 'murekkep')}${f('M66 176C66 166 82 164 100 164C118 164 134 166 134 176Z', 'murekkep')}
  ${l('M58 66V82C58 110 76 128 100 128C124 128 142 110 142 82V66', 'murekkep', 5)}
  ${f('M100 18C122 18 134 34 134 56V80C134 102 120 116 100 116C80 116 66 102 66 80V56C66 34 78 18 100 18Z', 'kirmizi')}${f('M104 18C124 20 134 36 134 56V80C134 100 122 114 104 116C118 90 118 44 104 18Z', 'kirmiziK')}
  ${l('M80 36H120M75 47H125M75 91H125M81 102H119', 'krem', 3)}${f('M64 58H136V78H64Z', 'krem')}`);
