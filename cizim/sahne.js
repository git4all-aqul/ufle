import { yumusak as y, sekil as s, cizgi as c, teller, yun, rng, ton } from './arac.js';
import { bas } from './yuz.js';

// Ana sayfa sahnesi, 390x520. Her katman ayrı basılır; zemin rengi uygulamadan gelir.
export const RENK = { mavi: '#1b3479', krem: '#efdcb2', kirmizi: '#c42f24', koyuKirmizi: '#8f1d19', hardal: '#d78b17', deniz: '#1f8f80', murekkep: '#15120f', zeytin: '#8c9468' };
const R = RENK;
const BAS = 'translate(166 82) scale(.372) rotate(-7 230 445)';

/** Yaprak: sapı (x,y)'de, a yönüne uzanır */
export function yaprak(x, yy, a, b, renk = R.kirmizi, damar = R.koyuKirmizi) {
  return `<g transform="translate(${x} ${yy}) rotate(${a}) scale(${b / 40})"><path d="M0 0C6 -11 20 -14 28 -7C33 -5 37 -2 42 1C35 3 31 8 24 9C14 12 5 8 0 0Z" fill="${renk}"/><path d="M1 0C12 -3 24 -2 38 1M10 -2L16 -8M17 -2L24 -6M12 -1L17 6M20 -1L26 5" fill="none" stroke="${damar}" stroke-width="1.1" stroke-linecap="round"/></g>`;
}
/** Dal: eğri boyunca yapraklar */
export const dal = (d, yapraklar, kalin = 2.6) => `<path d="${d}" fill="none" stroke="${R.zeytin}" stroke-width="${kalin}" stroke-linecap="round"/>${yapraklar.map((p) => yaprak(...p)).join('')}`;

export const DAIRE = `<path d="M268 50C346 47 405 108 404 186C404 266 342 322 266 321C190 320 131 262 132 184C133 110 192 52 268 50Z" fill="${R.krem}"/>`;

// Saksafonun ağzından büyüyen dal
const DAL = dal('M48 234C46 218 56 206 48 190C44 182 42 176 44 168', [[48, 218, -168, 30], [52, 205, -24, 34], [47, 188, -160, 32], [48, 192, -36, 28], [44, 169, -72, 28]], 2.6)
  + dal('M66 234C72 216 90 210 98 194C103 184 103 176 102 166', [[79, 214, -116, 24], [89, 206, 10, 30], [99, 191, -156, 24], [102, 181, -14, 24], [102, 167, -98, 28]], 2);

function saksafon() {
  const govde = 'M150 128C146 160 140 220 132 280C124 338 116 388 108 420C102 446 88 462 70 462C48 462 36 444 36 418C36 384 44 340 44 300C44 272 34 250 14 232L108 220C94 240 84 270 80 306C76 344 72 388 71 412C71 422 78 424 82 414C92 380 104 326 114 272C124 216 132 168 136 126Z';
  const tus = (x, yy, r) => `${y(1.2, `<circle cx="${x + 1.5}" cy="${yy + 2}" r="${r}" fill="${ton(0)}" opacity=".7"/>`)}<circle cx="${x}" cy="${yy}" r="${r}" fill="${ton(0.42)}" stroke="${ton(0.06)}" stroke-width="1"/><circle cx="${x}" cy="${yy}" r="${r * 0.62}" fill="${ton(0.72)}"/><path d="M${x - r * 0.5} ${yy - r * 0.2}A${r * 0.6} ${r * 0.6} 0 0 1 ${x + r * 0.2} ${yy - r * 0.55}" stroke="${ton(1)}" stroke-width="1.2" fill="none"/>`;
  return `<g transform="rotate(-3 80 330)"><clipPath id="sx"><path d="${govde}"/></clipPath>
    <path d="M143 134C146 112 158 98 178 96C190 95 200 99 208 104" fill="none" stroke="${ton(0.45)}" stroke-width="10" stroke-linecap="round"/><path d="M141 130C145 110 157 96 178 93.500C190 92.500 198 95 206 100" fill="none" stroke="${ton(0.92)}" stroke-width="2.600" stroke-linecap="round"/>
    <path d="M194 95L222 104L219 114L192 107Z" fill="${ton(0.05)}"/>
    ${s(govde, 0.52)}<g clip-path="url(#sx)">
      ${y(4, c('M138 130C134 200 122 280 98 400C90 440 78 456 62 456C44 454 42 430 44 410C48 370 52 340 54 300C54 270 44 250 26 236', 0.98, 7, 0.95))}
      ${y(5, c('M152 130C148 200 136 290 116 400C108 446 88 466 68 464', 0.05, 9, 0.9))}${y(5, c('M84 300C76 350 72 390 72 414M110 222C94 244 86 270 82 306', 0.06, 12, 0.85))}
      ${y(3, c('M38 300C40 340 34 390 35 420', 0.1, 6, 0.8))}
      ${c('M134 136C130 200 118 284 96 392', 1, 1.6, 0.9)}${c('M50 306C50 340 44 380 43 410', 1, 1.6, 0.9)}
    </g>
    <path d="M132 134L153 136M120 246L137 249M106 330L125 334M36 414L71 414M43 300L82 304" stroke="${ton(0.12)}" stroke-width="3.600"/><path d="M132 132L153 134M120 244L137 247M106 328L125 332M36 412L71 412" stroke="${ton(0.9)}" stroke-width="1.200"/>
    <ellipse cx="61" cy="226" rx="48" ry="10" transform="rotate(-7 61 226)" fill="${ton(0.1)}"/><ellipse cx="61" cy="226" rx="48" ry="10" transform="rotate(-7 61 226)" fill="none" stroke="${ton(0.86)}" stroke-width="2.600"/>
    ${y(3, `<path d="M20 232Q60 240 104 222" stroke="${ton(0.6)}" stroke-width="4" fill="none"/>`)}
    ${c('M146 170C140 230 130 290 112 372', 0.14, 2.4)}${c('M147 170C141 230 131 290 113 372', 0.85, 0.9)}
    ${tus(142, 164, 6)}${tus(139, 182, 6.5)}${tus(136, 201, 7)}${tus(132, 222, 7.5)}${tus(126, 262, 8)}${tus(122, 284, 8.5)}${tus(117, 308, 9)}${tus(110, 352, 10)}${tus(102, 384, 11)}${tus(60, 344, 12)}${tus(56, 384, 13)}</g>`;
}

function mont() {
  const g = 'M196 372C218 348 244 338 262 334L330 334C356 342 378 356 390 372L420 400V530H150L168 440C172 410 180 388 196 372Z';
  const dikis = (d) => `${y(3, c(d, 0, 6, 0.8))}${y(2.5, `<g transform="translate(-1 5)">${c(d, 0.62, 3.5, 0.55)}</g>`)}${c(d, 0.02, 1.3)}`;
  return `<clipPath id="mn"><path d="${g}"/></clipPath>${s(g, 0.17)}<g clip-path="url(#mn)">
    ${y(12, s('M200 380C226 356 250 350 262 356C250 400 214 440 190 470Z', 0.42, 0.7))}${y(14, s('M330 350C366 360 392 390 400 440L370 450C366 410 350 380 326 366Z', 0.36, 0.6))}
    ${dikis('M176 420C210 436 250 440 288 434C330 440 370 436 420 420')}${dikis('M160 470C210 488 250 490 288 484C330 490 380 486 420 470')}
    ${dikis('M196 384C226 396 256 400 288 396C322 400 362 396 400 382')}
    ${c('M291 350L288 530', 0.02, 5)}${c('M291 350L288 530', 0.6, 1)}
    ${teller([[190, 390, 210, 400, 240, 404, 280, 402], [170, 520, 210, 520, 240, 520, 280, 520]], 90, { seed: 61, lo: 0.05, hi: 0.4, w: [0.4, 0.9], sap: 14, kisa: 0.25, o: 0.55 })}
    ${teller([[300, 390, 330, 400, 360, 400, 410, 390], [300, 520, 330, 520, 360, 520, 410, 520]], 90, { seed: 62, lo: 0.05, hi: 0.36, w: [0.4, 0.9], sap: 14, kisa: 0.25, o: 0.55 })}</g>`;
}
const BOYUN = `<clipPath id="by"><path d="M240 282L248 350L322 350L326 282Z"/></clipPath>${s('M240 282L248 350L322 350L326 282Z', 0.34)}<g clip-path="url(#by)">${y(6, s('M286 290L284 344L330 344V286Z', 0.08, 0.9))}${y(6, s('M236 280H330V312Q280 330 236 310Z', 0.04, 0.85))}</g>`;

// Atkı: düz kırmızı kâğıt, mürekkep kıvrımlar
const ATKI = `<path d="M236 322C262 338 308 338 336 316C348 322 354 336 350 350C322 376 256 378 226 356C222 342 226 330 236 322Z" fill="${R.kirmizi}"/><path d="M304 352C318 354 332 350 342 344C352 384 356 424 350 470L340 464L333 474L325 465L316 473L308 464C314 424 312 386 304 352Z" fill="${R.kirmizi}"/>
  <path d="M304 354C314 392 316 426 309 462C320 430 322 392 318 356ZM336 318C326 330 306 338 286 340C312 344 336 336 344 324Z" fill="${R.koyuKirmizi}"/>
  <path d="M232 334C262 350 312 350 342 330M230 348C262 364 316 364 350 342M326 366C332 398 332 430 328 460M338 362C343 396 344 430 341 458" fill="none" stroke="${R.murekkep}" stroke-width="1.300" stroke-linecap="round" opacity=".75"/>`;

function kol(d, isik, dikis, id) {
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>${s(d, 0.2)}<g clip-path="url(#${id})">${isik}${dikis.map((q) => `${y(2.6, c(q, 0, 6, 0.85))}${c(q, 0.02, 1.3)}`).join('')}</g>${c(d, 0.03, 1.2, 0.8)}`;
}
function parmak(x, yy, a, b, w, v = 0.8) { // ucu yukarıda, hafif bükük
  return `<g transform="translate(${x} ${yy}) rotate(${a})"><path d="M${-w / 2} 0C${-w / 2 - 1} ${-b * 0.4} ${-w / 2 + 0.5} ${-b * 0.7} ${-w * 0.42} ${-b + w * 0.4}A${w * 0.44} ${w * 0.5} 0 0 1 ${w * 0.44} ${-b + w * 0.4}C${w / 2 + 0.5} ${-b * 0.6} ${w / 2 + 1} ${-b * 0.4} ${w / 2} 0Z" fill="${ton(v)}" stroke="${ton(0.08)}" stroke-width=".9"/>
    ${y(1.4, c(`M${w * 0.36} 0L${w * 0.3} ${-b + w * 0.6}`, 0.18, w * 0.34, 0.8))}${y(1, c(`M${-w * 0.2} -3L${-w * 0.16} ${-b + w * 0.7}`, 1, w * 0.24, 0.8))}
    <path d="M${-w * 0.24} ${-b * 0.5}q${w * 0.24} -1.600 ${w * 0.5} 0M${-w * 0.22} ${-b * 0.56}q${w * 0.22} -1.400 ${w * 0.44} 0" stroke="${ton(0.2)}" stroke-width=".7" fill="none"/>
    <path d="M${-w * 0.24} ${-b + w * 0.62}Q${-w * 0.26} ${-b + w * 0.12} 0 ${-b + w * 0.1}Q${w * 0.26} ${-b + w * 0.12} ${w * 0.24} ${-b + w * 0.62}Q0 ${-b + w * 0.78} ${-w * 0.24} ${-b + w * 0.62}Z" fill="${ton(0.93)}" stroke="${ton(0.35)}" stroke-width=".5"/></g>`;
}
const orgu = (d, kutu, id, seed) => `<clipPath id="${id}"><path d="${d}"/></clipPath>${s(d, 0.1)}<g clip-path="url(#${id})">${yun(kutu, 900, { seed, lo: 0.03, hi: 0.4, boy: 3.2, w: 0.7 })}</g>`;

/** Flütün arkasında kalan sağ el ve kol */
function sagKol() {
  return [kol('M196 392C176 408 158 424 140 428C146 408 160 376 170 334L126 322C114 366 98 424 88 452C82 476 98 492 124 488C160 482 196 462 214 440Z',
    y(8, s('M132 356C120 390 104 430 98 456L112 462C124 430 138 396 148 364Z', 0.62, 0.8)) + y(8, s('M120 486C160 478 196 456 214 436V492Z', 0.02, 0.8)), ['M110 398Q132 402 150 408', 'M94 440Q118 440 136 432', 'M150 480Q152 456 142 430'], 'k1'),
    `<g transform="translate(-2 -26)">` + orgu('M126 326C124 336 126 350 130 358C142 366 158 370 170 368C176 354 180 336 178 320C160 314 140 316 126 326Z', [120, 310, 64, 62], 'e1', 71)
    + [[132, 332, -12, 44, 11], [144, 328, -7, 50, 11.5], [156, 325, -2, 51, 11.5], [168, 323, 3, 46, 10.5]].map((p, i) => parmak(...p, 0.72 + (i % 2) * 0.08)).join('') + '</g>'];
}
/** Flütün önünden geçen sol el ve kol */
function solKol() {
  return kol('M366 352C400 366 424 390 424 440C392 478 338 496 296 500C262 500 246 482 238 456C230 432 208 390 189 344L229 334C240 376 270 418 284 440C306 436 330 420 340 396Z',
    y(9, s('M202 366C214 404 232 446 252 474L264 466C248 436 230 398 218 360Z', 0.62, 0.8)) + y(10, s('M300 500C350 492 392 466 404 430V510Z', 0.02, 0.85)) + y(9, s('M300 446C330 440 352 420 366 396L378 410C360 436 330 456 306 462Z', 0.5, 0.6)), ['M218 402Q240 400 260 392', 'M236 446Q260 436 280 428', 'M286 498Q288 470 284 440', 'M340 482Q336 452 324 430'], 'k2')
    + `<g transform="translate(-15 -23)">` + orgu('M198 330C196 348 202 366 210 378C224 380 240 374 250 362C250 346 246 332 240 322C226 316 208 320 198 330Z', [194, 312, 62, 72], 'e2', 72)
    + [[203, 336, -9, 44, 11], [214.5, 332, -5, 50, 11.5], [226, 329, -1, 51, 11.5], [237, 328, 4, 47, 10.5]].map((p, i) => parmak(...p, 0.8 + (i % 2) * 0.06)).join('') + '</g>';
}

// Flüt: ağızlığa göre -7 derece eğik. Perdeleri uygulama üstüne çizer (gün işaretleri).
export const FLUT_EGIM = -7, FLUT_ORTA = [252, 271];
const FLUT = `<g transform="rotate(${FLUT_EGIM} ${FLUT_ORTA}) translate(0 9)">
  ${s('M-40 254H300Q306 254 306 259V268Q306 273 300 273H-40Z', 0.6)}
  ${y(1.6, s('M-40 256H304V260H-40Z', 1, 0.95))}${y(1.8, s('M-40 266H306V273H-40Z', 0.08, 0.85))}${s('M-40 261.500H304V262.600H-40Z', 0.25, 0.7)}
  <path d="M206 251h5v25h-5zM213 252h3v23h-3zM291 253h4v21h-4z" fill="${ton(0.4)}" stroke="${ton(0.05)}" stroke-width=".7"/>
  <path d="M233 257C238 249 270 248 276 256C279 264 274 272 266 273H243C234 272 230 264 233 257Z" fill="${ton(0.72)}" stroke="${ton(0.06)}" stroke-width="1"/>${y(1.5, s('M238 266C250 270 262 270 272 264V273H240Z', 0.12, 0.8))}${y(1, c('M238 256C250 251.500 262 251.500 271 255', 1, 2))}
  <ellipse cx="253" cy="257.500" rx="7.500" ry="2.800" fill="${ton(0.02)}"/>
  <path d="M-40 254H300Q306 254 306 259V268Q306 273 300 273H-40" fill="none" stroke="${ton(0.05)}" stroke-width=".9"/></g>`;

/** Basılacak katmanlar, alttan üste. tur: isle.js'teki baskı türü */
export function sahne(bere) {
  const b = bas(bere);
  return [
    ['renk', DAIRE], ['renk', DAL], ['pirinc', saksafon()],
    ['gri', `<g transform="${BAS}">${b.arka}</g>${sagKol()[0]}${BOYUN}${mont()}`], ['renk', ATKI],
    ['gri', `<g transform="${BAS}">${b.on}${b.bere}</g>${sagKol()[1]}${FLUT}${solKol()}`],
  ];
}

/** Yalnızca sol el ve flüt: Parmaklar afişi */
export const SOL_EL = `${FLUT}${solKol()}`;
/** Simge için yakın plan baş ve flüt */
export const BAS_ON = (() => { const b = bas(true), t = (g) => `<g transform="translate(-92 -62) scale(.75)">${g}</g>`;
  return [['gri', t(`<g transform="${BAS}">${b.arka}</g>${BOYUN}${mont()}`)], ['renk', t(ATKI)], ['gri', t(`<g transform="${BAS}">${b.on}${b.bere}</g>${FLUT}`)]]; })();
