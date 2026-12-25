// "Nasıl üflenir?" kartları: çizim, başlık, bir iki cümle. Çizimler 300x300, benekleri KAPAK_DOKU'dan.
import { f, l, firca, gk } from './resim.js';

const kart = (ad, ic) => `<svg class="art" viewBox="0 0 300 300" aria-hidden="true"><clipPath id="nk-${ad}"><path d="M42 58C88 8 206 2 256 66C304 128 296 214 240 260C186 302 96 300 44 246C-2 196 0 104 42 58Z"/></clipPath><g clip-path="url(#nk-${ad})"><path d="M0 0H300V300H0Z" fill="var(--r-leke)"/>${ic}</g></svg>`;
const oval = (x, y, rx, ry, renk, ek = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--r-${renk})" ${ek}/>`;
/** Fırça çizgisi ve ucunda ok. a: okun yönü, derece */
const ok = (n, a, renk, w = 7) => `${firca(n, renk, w, 0.55)}<path d="M9 0L-7 -9L-3 0L-7 9Z" transform="translate(${n.at(-2)} ${n.at(-1)}) rotate(${a})" fill="var(--r-${renk})"/>`;
const yazi = (x, y, s, renk) => `<text x="${x}" y="${y}" style="font:700 19px Bric,sans-serif" fill="var(--r-${renk})">${s}</text>`;

// Ağız karşıdan: alt dudak deliğin üst kenarına biner, altında kalan üçte biri görünmez
const DUDAK = `${gk('M52 -10C34 60 40 150 20 236C60 252 92 246 108 226L196 226C214 246 244 250 284 232C262 150 268 60 250 -10Z', 'sac')}
  ${gk('M112 216H190V310H112Z', 'golge')}${gk('M64 -10C62 60 64 118 76 162C84 196 108 240 151 243C194 240 218 196 226 162C238 118 240 60 238 -10Z', 'ten')}
  ${gk('M238 -10C240 60 238 118 226 162C218 196 194 240 151 243C186 222 206 184 212 142C218 96 214 40 212 -10Z', 'golge')}
  ${gk('M150 20C156 48 170 66 173 80C174 92 164 98 151 98C158 88 154 60 150 20Z', 'golge')}${firca([130, 88, 135, 94, 142, 93], 'cizgiTen', 3.4)}${firca([159, 93, 166, 94, 171, 88], 'cizgiTen', 3.4)}${firca([143, 97, 151, 101, 158, 97], 'cizgiTen', 2.6)}
  ${firca([147, 108, 146, 116, 147, 123], 'golge', 2.6)}
  <g transform="translate(0 -5)">${gk('M-10 180H262V212H-10Z', 'gumus')}${f('M-10 184H262V189H-10Z', 'parlak')}${gk('M-10 199H262V212H-10Z', 'gumusK')}${f('M-10 208H262V212H-10Z', 'gumusKK')}
  ${gk('M256 177H272C279 177 282 186 282 196C282 206 279 215 272 215H256Z', 'altin')}${gk('M256 204H281C280 211 277 215 272 215H256Z', 'altinK')}
  ${gk('M92 193C94 179 108 173 124 171C140 169 162 169 178 171C194 173 208 179 210 193C210 209 192 219 151 219C110 219 92 209 92 193Z', 'altin')}${gk('M92 194C98 207 120 212 151 212C182 212 204 207 210 194C210 209 192 219 151 219C110 219 92 209 92 194Z', 'altinK')}${firca([102, 189, 108, 182, 118, 178], 'krem', 2.6)}
  ${oval(151, 187, 20, 12.5, 'murekkep')}</g>
  <g transform="translate(0 3)">${gk('M114 152.500C127 149 175 149 188 152.500C181 159 172 175 151 175C130 175 121 159 114 152.500Z', 'golge')}
  ${f('M112 152.500C122 149 134 140.500 143 140C147 139.800 149 141.500 151 141.500C153 141.500 155 139.800 159 140C168 140.500 180 149 190 152.500C180 154.500 170 153.500 162 154.500C155 156 147 156 140 154.500C132 153.500 122 154.500 112 152.500Z', 'cizgiTen')}
  ${firca([122, 153.600, 134, 154, 143, 155.200, 151, 155.800, 159, 155.200, 168, 154, 180, 153.600], 'kirmiziC', 1.3, 0.3)}${oval(151, 155.8, 6, 2, 'murekkep')}${firca([137, 162, 144, 164.500, 153, 164.500], 'ten', 2.4)}</g>
  ${gk('M96 268C126 284 176 284 206 268C226 280 236 296 240 312H62C66 296 76 280 96 268Z', 'kirmizi')}${firca([90, 286, 126, 300, 176, 300, 214, 284], 'kirmiziC', 3)}`;

/* Ağız yandan, içi görünür. d: çenenin inişi, dil: dilin çizimi, hava: üstüne gelen oklar.
   Üst dudak ve damak yerinde durur; alt dudak, alt diş, çene ve flüt d kadar iner. */
const yan = ({ d = 0, dil = DIL.duz, hava = '' }) => `
  ${gk('M196 -10C216 40 210 120 196 176C192 204 204 224 226 226C254 230 280 226 310 214V-10Z', 'sac')}
  ${gk(`M176 170C174 210 172 250 160 310H262C250 262 246 214 250 160Z`, 'golge')}
  ${gk(`M160 -10C150 4 142 14 139 27C137 36 137 42 134 49C128 62 116 76 109 89C106 95 110 101 118 102C124 102 128 104 128 109C127 114 125 118 123 121L131 128L131 ${143 + d}L122 ${153 + d}C128 ${156 + d} 133 ${159 + d} 133 ${165 + d}C132 ${171 + d} 128 ${175 + d} 129 ${183 + d}C131 ${194 + d} 142 ${201 + d} 156 ${201 + d}C178 ${200 + d * 0.8} 200 190 216 172C232 130 230 40 222 -10Z`, 'ten')}
  ${gk(`M216 172C200 190 178 ${200 + d * 0.8} 156 ${201 + d}C150 ${201 + d} 145 ${200 + d} 141 ${198 + d}C168 194 192 176 202 146C212 110 212 40 206 -10H222C230 40 232 130 216 172Z`, 'golge')}
  ${gk('M196 -10C206 30 206 84 200 128C206 156 214 172 226 180L240 -10Z', 'sac')}
  ${firca([147, 34, 156, 40, 168, 40, 178, 34], 'sac', 3.6)}${firca([147, 16, 160, 9, 178, 12], 'sac', 4)}${firca([119, 95, 124, 91, 130, 94], 'cizgiTen', 3)}
  <path d="M130 134C134 128 136 121 144 117C156 111 174 112 184 121C192 130 194 146 192 ${176 + d * 0.6}C190 ${186 + d} 176 ${184 + d} 164 ${176 + d}C150 ${170 + d} 140 ${160 + d} 137 ${150 + d}C135 ${144 + d} 133 ${140 + d} 130 ${139 + d}Z" fill="var(--r-montA)"/>
  ${dil(d)}
  ${f('M131 122C135 120 139 121 140 124C140 128 138 132 135 134C132 132 131 127 131 122Z', 'krem')}${f(`M132 ${153 + d}C131 ${148 + d} 132 ${143 + d} 135 ${140 + d}C138 ${142 + d} 140 ${147 + d} 140 ${152 + d}C138 ${155 + d} 134 ${156 + d} 132 ${153 + d}Z`, 'krem')}
  ${f('M124 118C121 123 115 126 114.500 130C114 134.500 119 136.500 124 135.500C128 135 131.500 134 131.500 131V119C129 117 126 116.500 124 118Z', 'cizgiTen')}${gk(`M131.500 ${142 + d}C131.500 ${139.500 + d} 126 ${138.5 + d} 121 ${139.5 + d}C115 ${140.5 + d} 113.500 ${146 + d} 116.500 ${150 + d}C119 ${153 + d} 123 ${154 + d} 125 ${157 + d}C128 ${158 + d} 131 ${156 + d} 131.500 ${153 + d}Z`, 'golge')}
  <g transform="translate(0 ${d})"><path d="M97 157.500A20 20 0 1 0 117.500 157" fill="none" stroke="var(--r-gumusKK)" stroke-width="6.500"/><path d="M97 157.500A20 20 0 1 0 117.500 157" fill="none" stroke="var(--r-gumus)" stroke-width="3.800"/>
  ${gk('M99.500 152.500C94 152 87 157 83 164C81.500 167.500 85 170 87.500 167C91.500 162 96 159.500 101 158.500Z', 'altin')}${gk('M114 154.500C119 153.500 125 157 129 164C130.500 167.500 127 170 124.500 167C121 162 118 160 113.500 159Z', 'altin')}</g>${hava}`;

// Dilin duruşları
const DIL = {
  duz: (d) => dilCiz(`M143 ${153 + d}C146 ${146 + d} 156 ${142 + d} 168 ${142 + d}C180 ${143 + d} 188 ${152 + d} 191 ${172 + d}C188 ${184 + d} 174 ${182 + d} 163 ${175 + d}C152 ${170 + d} 143 ${162 + d} 143 ${153 + d}Z`),
  yuksek: (d) => dilCiz(`M143 ${152 + d}C146 ${142 + d} 154 ${132 + d} 167 ${131 + d}C181 ${131 + d} 188 ${144 + d} 191 ${172 + d}C188 ${184 + d} 174 ${182 + d} 163 ${175 + d}C152 ${170 + d} 143 ${162 + d} 143 ${152 + d}Z`),
  dokunan: (d) => dilCiz(`M141 134C137 126 142 118.500 148 122C154 127 158 137 169 140C181 142 188 152 191 ${172 + d}C188 ${184 + d} 174 ${182 + d} 163 ${175 + d}C152 ${168 + d} 147 150 141 134Z`),
};
function dilCiz(yol) { return gk(yol, 'mercan'); }

/** İki durum yan yana, yalnız ağız çevresi */
const ikili = (ad, sol, sag) => `<svg class="art genis" viewBox="0 0 300 200" aria-hidden="true">${[sol, sag].map(([soz, ic], i) => `<g transform="translate(${i * 154} 0)"><clipPath id="nk-${ad}${i}"><path d="M18 26C40 0 104 0 128 28C152 58 148 112 122 134C94 156 46 154 20 130C-6 106 -6 54 18 26Z"/></clipPath><g clip-path="url(#nk-${ad}${i})"><path d="M0 0H146V150H0Z" fill="var(--r-leke)"/><g transform="translate(-68 -92) scale(1.100)">${ic}</g></g><text x="73" y="182" style="font:700 19px Bric,sans-serif" fill="var(--text)">${soz}</text></g>`).join('')}</svg>`;

const nefes = (d, w) => firca([186, 150 + d * 0.5, 180, 128, 164, 121 + d * 0.5, 146, 130 + d * 0.5, 128, 136.5 + d / 2], 'lila', w, 0.6);
const HAVA = yan({ d: 2, hava: `${nefes(2, 5)}${firca([128, 137, 114, 145, 99, 155], 'yun', 5, 0.7)}${ok([101, 154, 90, 151, 76, 156, 66, 167], 132, 'yun', 4.5)}${ok([101, 153, 102, 164, 108, 174, 115, 181], 45, 'yun', 4.500)}<circle cx="99" cy="156" r="9" fill="none" stroke="var(--r-kirmizi)" stroke-width="2.800"/>` });
const GENIS = yan({ d: 9, hava: `${nefes(9, 7)}${ok([128, 140, 119, 147, 110, 159, 107, 176], 100, 'yun', 7)}` });
const DAR = yan({ d: -1, dil: DIL.yuksek, hava: `${firca([188, 150, 183, 129, 168, 121.500, 150, 124, 128, 136], 'lila', 3, 0.6)}${firca([128, 136, 116, 140, 100, 147], 'yun', 3, 0.7)}${ok([116, 140, 104, 145, 92, 148, 80, 150], 172, 'yun', 3)}` });
const TU = yan({ d: 2, dil: DIL.dokunan });
const BIRAK = yan({ d: 2, hava: `${nefes(2, 5)}${ok([128, 137, 114, 145, 102, 152, 90, 158], 150, 'yun', 5)}` });

// Duruş karşıdan: gevşek omuzlar
const DURUS = `${gk('M96 118C86 60 116 34 152 34C190 34 216 62 206 118C206 146 214 156 222 164C206 176 98 176 80 164C90 154 96 144 96 118Z', 'sac')}
  ${gk('M130 140H172V190H130Z', 'golge')}${gk('M112 86C112 70 190 70 190 86C194 126 178 158 151 160C124 158 108 126 112 86Z', 'ten')}${gk('M172 74C190 76 192 88 190 100C188 134 172 158 151 160C172 140 178 110 172 74Z', 'golge')}
  ${gk('M100 82C96 44 122 22 152 22C184 22 206 46 202 82C176 70 126 70 100 82Z', 'yun')}${gk('M97 70C126 58 178 58 205 70C210 78 209 88 204 92C176 78 128 78 99 92C93 86 93 78 97 70Z', 'yunK')}${firca([126, 64, 128, 44, 138, 30], 'yunK', 3)}${firca([152, 62, 152, 42, 152, 28], 'yunK', 3)}${firca([178, 64, 176, 44, 166, 30], 'yunK', 3)}
  ${firca([122, 106, 130, 111, 140, 107], 'sac', 3.4)}${firca([162, 107, 172, 111, 180, 106], 'sac', 3.4)}${firca([151, 108, 147, 122, 153, 126], 'golge', 3)}${gk('M140 138C146 134 156 134 163 138C156 146 146 146 140 138Z', 'kirmizi')}
  ${gk('M118 184C84 190 58 204 48 232C40 256 34 280 30 310H272C268 280 262 256 254 232C244 204 218 190 184 184Z', 'mont')}${fircalar([[52, 236, 84, 246, 118, 240], [250, 236, 218, 246, 184, 240], [44, 272, 80, 282, 116, 276], [258, 272, 222, 282, 186, 276], [151, 214, 150, 250, 151, 300]])}
  ${gk('M112 172C128 184 174 184 190 172C202 182 202 200 188 208C164 220 138 220 114 208C100 200 100 182 112 172Z', 'kirmizi')}${firca([112, 190, 136, 202, 168, 202, 190, 188], 'kirmiziC', 3)}${gk('M164 206C176 204 186 206 188 208L196 262L186 256L178 264L170 256Z', 'kirmiziK')}
  ${ok([52, 150, 46, 172, 38, 196], 108, 'altinK', 8)}${ok([250, 150, 256, 172, 264, 196], 72, 'altinK', 8)}`;
function fircalar(d) { return d.map((n) => firca(n, 'montC', 3)).join(''); }

export const KARTLAR = [
  { ad: 'Dudağını yerleştir', yazi: 'Delik, alt dudağının tam ortasında dursun. Dudağın deliğin üçte bir kadarını kapatsın.', resim: kart('dudak', DUDAK) },
  { ad: 'Karşı kenara üfle', yazi: 'Dudaklarının ortasında küçük bir aralık bırak. Havayı hafif aşağı, deliğin karşı kenarına gönder.', resim: kart('hava', `<g transform="translate(-34 -2) scale(1.140)">${HAVA}</g>`) },
  { ad: 'Ağzında yer aç', yazi: 'Kalın notada çeneni indir, ağzının içi genişlesin. İnce notada çenen biraz kalksın, dudak aralığın küçülsün.', resim: ikili('bosluk', ['Kalın: geniş', GENIS], ['İnce: dar', DAR]) },
  { ad: 'Notayı dilinle başlat', yazi: '“Tu” de: dilinin ucu üst dişlerinin arkasına dokunup çekilsin. Hafif dokun, nefesin hiç kesilmesin.', resim: ikili('dil', ['Dokun', TU], ['Bırak', BIRAK]) },
  { ad: 'Gevşek dur', yazi: 'Omuzların aşağıda, boğazın esner gibi açık olsun. Nefes alınca omzun kalkmasın, karnın genişlesin.', resim: kart('durus', DURUS) },
];
