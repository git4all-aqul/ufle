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

// Ağız yandan, flüt kesit olarak: delik üstte, karşı kenar solda
const YAN = `${gk('M214 -10C198 12 190 30 180 44C168 62 150 76 146 86C144 95 154 99 166 99C168 104 166 108 160 112C152 116 149 122 153 127L170 129L153 131.500C145 135 144 146 151 152C160 158 168 160 171 168C172 178 166 188 167 202C168 222 186 236 206 238C226 242 236 262 236 310H310V-10Z', 'ten')}
  ${gk('M206 238C226 242 236 262 236 310H310V170C290 210 250 234 206 238Z', 'golge')}${firca([160, 88, 168, 82, 178, 86], 'golge', 4)}
  <g transform="translate(3 -9)"><path d="M94.200 165.200A44 44 0 1 0 151.500 165.800" fill="none" stroke="var(--r-gumusKK)" stroke-width="11"/><path d="M94.200 165.200A44 44 0 1 0 151.500 165.800" fill="none" stroke="var(--r-gumus)" stroke-width="7"/>
  ${gk('M103 150C96 150 84 160 76 174C73 180 79 184 83 179C90 170 98 164 107 161Z', 'altin')}${gk('M143 152C153 150 165 160 172 174C174 180 169 184 165 179C158 170 151 165 141 162Z', 'altin')}</g>
  ${f('M166 104C164 109 163 111 160 112C152 116 149 122 153 127C160 127 170 127 179 130C178 118 173 109 166 104Z', 'cizgiTen')}${gk('M179 130C170 130 161 130 153 131.500C145 135 144 146 151 152C163 153 174 144 179 130Z', 'golge')}${firca([155, 129.500, 166, 129, 179, 130], 'kirmiziC', 1.6)}`;
const HAVA = `${YAN}${firca([149, 131, 130, 137, 107, 146], 'yun', 8, 0.7)}${ok([111, 146, 92, 143, 68, 151, 52, 167], 132, 'yun', 6)}${ok([110, 144, 115, 165, 126, 187, 138, 197], 42, 'yun', 6)}
  <circle cx="108" cy="146" r="13" fill="none" stroke="var(--r-kirmizi)" stroke-width="3.500"/>`;
const OKTAV = `${YAN}${ok([147, 129, 128, 134, 100, 135, 60, 131], 185, 'kirmizi', 6)}${ok([148, 132, 137, 142, 127, 160, 121, 185], 104, 'yun', 10)}${yazi(66, 112, 'ince', 'kirmizi')}${yazi(126, 217, 'kalın', 'yun')}`;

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
  { ad: 'Karşı kenara üfle', yazi: 'Dudaklarının ortasında küçük bir aralık bırak. Havayı hafif aşağı, deliğin karşı kenarına gönder.', resim: kart('hava', HAVA) },
  { ad: 'Kalın ve ince ses', yazi: 'Kalın notada havayı daha aşağı gönder. İnce notada dudak aralığını küçült.', resim: kart('oktav', OKTAV) },
  { ad: 'Gevşek dur', yazi: 'Omuzların aşağıda, boğazın esner gibi açık olsun. Nefes alınca omzun kalkmasın, karnın genişlesin.', resim: kart('durus', DURUS) },
];
