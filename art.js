// Kesme kâğıt tarzında caz görselleri. Hepsi bu uygulama için çizildi.
const C = { ink: '#0d1128', night: '#141a38', plum: '#3a2352', red: '#e4533b', brass: '#ffca6e', teal: '#1f6d78', mint: '#4fb3a5', cream: '#f8ecd4',
  sky: '#a9cdea', skin: '#f6c5a1', skinDk: '#e3a37f', blush: '#ee9c80', hair: '#4a2e26', hairDk: '#2e1b19', hairLt: '#7a5140', glove: '#2a2140', wool: '#c79a98', woolDk: '#a97b7e', woolLt: '#e3c0ba' };
const svg = (w, h, body, extra = '') => `<svg class="art" viewBox="0 0 ${w} ${h}" ${extra}>${body}</svg>`;

const HAT = `<g>
      <path d="M233 208c-3-40 22-60 57-60s62 20 60 58q-58-22-117 2z" fill="${C.wool}"/>
      <path d="M310 151c25 7 41 25 40 55q-15-6-30-8c1-17-2-33-10-47z" fill="${C.woolDk}"/>
      <path d="M228 206q62-34 128-3 5 3 3 10l-2 9q-2 6-8 3-57-24-113 2-6 3-8-4l-2-9q-1-6 2-8z" fill="${C.woolLt}"/>
      <path d="M240 203l3 16M253 198l2 16M267 194l1 16M281 192v16M296 191l-1 16M311 193l-2 16M325 196l-3 16M339 200l-4 16" stroke="${C.woolDk}" stroke-width="2" stroke-linecap="round"/>
      <path d="M250 180l5-4M262 164l5-2M274 176l6-2M290 160h6M300 178l6 1M258 190l5-3" stroke="${C.woolLt}" stroke-width="3" stroke-linecap="round"/>
      <path d="M241 172q10-5 16-5M343 172q-8-5-14-5M287 163q6-4 12 0" stroke="${C.ink}" stroke-width="4" fill="none"/>
      <path d="M254 156l33-3 1 10q-1 15-15 16-15 0-18-14zM299 153l32 3-1 9q-3 14-17 14-14-1-15-16z" fill="${C.ink}"/><path d="M260 160l10-1-6 13q-4-4-4-12zM304 158l10 1-7 12q-4-5-3-13z" fill="#6f8fb8"/></g>`;

/** Ana sayfa. keys: [{ label, on, today }] x 7. Flüt y=290'da; üstten ve alttan kırpılabilir. */
export function clubScene(keys, hat = true) {
  const k = keys.map(({ label, on, today }, i) => {
    const x = 30 + i * 31;
    return `<circle cx="${x}" cy="290" r="13.5" fill="${on ? C.brass : C.ink}" stroke="${today ? C.brass : C.cream}" stroke-width="${today ? 3.5 : 1.5}"/>
      <text x="${x}" y="294.500" fill="${on ? C.ink : C.cream}" font-weight="${today ? 800 : 500}">${label}</text>`;
  }).join('');
  const fingers = (x, n, a, b) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * 15.500}" y="${270 + (i % 2) * 3}" width="11" height="40" rx="5.500" fill="${i % 2 ? b : a}"/>`).join('');
  return svg(390, 520, `
    <path d="M0 0H390V520H0z" fill="${C.night}"/>
    <path d="M0 0h70v96h52v-30h54v454H0z" fill="${C.plum}"/>
    <g fill="${C.brass}" opacity=".85"><path d="M14 112h14v22H14zM14 156h14v22H14zM136 92h12v18h-12zM136 190h12v18h-12z"/></g><path d="M44 112h14v22H44zM44 200h14v22H44zM156 92h12v18h-12zM156 140h12v18h-12zM136 140h12v18h-12z" fill="#533569"/>
    <circle cx="272" cy="206" r="138" fill="${C.brass}"/>
    <path d="M-5 84q90 66 200 22T395 66" stroke="${C.ink}" stroke-width="2.500" fill="none"/>
    ${[[24, 103], [66, 120], [110, 126], [154, 119], [196, 105], [240, 88], [284, 75], [330, 68], [372, 67]].map(([x, y], n) => `<path d="M${x - 3} ${y}h6v5h-6z" fill="${C.ink}"/><circle cx="${x}" cy="${y + 11}" r="6.500" fill="${[C.red, C.cream, C.mint][n % 3]}"/>`).join('')}

    <!-- kontrbas -->
    <g transform="rotate(10 74 320)">
      <path d="M74 306c-34 0-52 22-46 50 3 15 14 22 14 36s-22 26-22 62c0 40 24 66 54 66s54-26 54-66c0-36-22-48-22-62s11-21 14-36c6-28-12-50-46-50z" fill="${C.red}"/>
      <path d="M74 306c34 0 52 22 46 50-3 15-14 22-14 36s22 26 22 62c0 40-24 66-54 66z" fill="#c23f2e"/>
      <path d="M67 190h14l5 220H62z" fill="${C.ink}"/>
      <path transform="translate(0 70)" d="M64 122c-3-20 0-38 12-42 10-3 17 5 14 13-2 6-10 6-11 1-5 6 3 16 3 28z" fill="${C.red}"/>
      <path transform="translate(0 70)" d="M52 96l14 3M50 110l14 2M84 104l14-4M84 116l14-3" stroke="${C.cream}" stroke-width="4"/>
      <path d="M69.500 194l-3 260M74 194v260M78.500 194l3 260" stroke="${C.cream}" stroke-width="1"/>
      <path d="M48 408c-9 14 7 26-2 42M100 408c9 14-7 26 2 42" stroke="${C.ink}" stroke-width="4" fill="none"/>
    </g>

    <!-- saçın arkası -->
    <path d="M288 158c-34 0-56 26-57 66-1 32 4 50-6 76l34 6 64-2 40-2c-14-20-6-42-7-68-1-46-28-76-68-76z" fill="${C.hairDk}"/>

    <!-- mont ve boğazlı kazak -->
    <path d="M232 346l40-18h40l52 16c24 9 34 32 38 62v114H196l6-118c2-30 10-46 30-56z" fill="${C.teal}"/>
    <path d="M312 328l52 16c24 9 34 32 38 62v114h-92z" fill="#185662"/>
    <path d="M262 334h62l-16 186h-28z" fill="${C.ink}"/>
    <path d="M262 332l-22 14 6 52 34 122V400zM324 332l20 13-6 53-30 122V400z" fill="#2c8791"/>

    <!-- boyun, kolye, yüz -->
    <path d="M275 292h34v36q-17 24-34 0z" fill="${C.skinDk}"/>
    <path d="M250 330q42-18 84-2l-8 16h-68z" fill="#a8372a"/><path d="M277 300h32v32q-16 14-32 0z" fill="${C.skinDk}"/>
    <path d="M300 340l30 8 4 92-14 6-6-5-8 6-9-5z" fill="#c23f2e"/><path d="M299 420l35-3M300 408l34-3" stroke="${C.brass}" stroke-width="4"/>
    <path d="M247 326q44 24 90-2 9 12 5 28-52 28-99 2-5-15 4-28z" fill="${C.red}"/><path d="M252 342q42 20 84-2M262 332l-4 26M318 332l6 24" stroke="${C.brass}" stroke-width="3" fill="none"/>
    <path d="M252 214c0-26 16-40 39-40s40 14 40 40v38c0 36-20 66-39 66s-40-30-40-66z" fill="${C.skin}"/>
    <path d="M300 176c18 4 31 17 31 38v38c0 36-20 66-39 66 2-12 14-14 18-32 5-22-2-40-2-60z" fill="${C.skinDk}"/>
    <ellipse cx="266" cy="263" rx="10" ry="6" fill="${C.blush}" opacity=".6"/><ellipse cx="318" cy="263" rx="8" ry="6" fill="${C.blush}" opacity=".7"/>
    <!-- keyifle kapanmış gözler, belirgin kaşlar -->
    <path d="M257 243q11 10 23 1M302 243q11 10 22 0" stroke="${C.hairDk}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M259 245l-4 3M264 248l-2 4M322 245l4 3M317 248l2 4" stroke="${C.hairDk}" stroke-width="2" stroke-linecap="round"/>
    <path d="M254 230q11-7 27-4l1 6q-15-2-27 3zM299 226q17-4 29 5l-2 4q-12-5-27-3z" fill="${C.hairDk}"/>
    <path d="M292 238q-3 13-8 23-2 7 9 6" stroke="#c07a58" stroke-width="2.400" fill="none" stroke-linecap="round"/>

    <!-- saçın önü: yandan ayrık, uçları dışa dönen küt saç -->
    <path d="M276 160c-30 4-47 28-47 62 0 30 3 46-14 66 8 2 14 1 20-2-2 6-6 11-12 15 14 3 27-1 35-10 3-18-4-32-3-50 2-28 9-52 23-68z" fill="${C.hair}"/>
    <path d="M270 164c14-12 48-11 66 10 18 21 20 42 22 62 2 16 9 25 24 27-6 5-12 7-19 6 5 9 13 14 24 15-9 8-19 9-28 5 2 6 6 11 12 14-18 8-36 4-45-7 6-16 5-30 3-48-3-24-16-34-32-46-14-10-23-22-27-38z" fill="${C.hair}"/>
    <path d="M286 168c28 6 50 24 56 60 3 20 1 40 12 58M300 168c26 8 46 28 51 58 2 14 5 28 14 36M243 204c-6 26 2 50-8 78" stroke="${C.hairLt}" stroke-width="2.600" fill="none" stroke-linecap="round"/>

    ${hat ? HAT : ''}

    <!-- kollar: parmaksız eldiven -->
    ${fingers(70, 4, C.skin, '#ffd3b3')}${fingers(176, 4, C.skinDk, C.skin)}
    <path d="M72 298h62l4 13H72z" fill="${C.skin}"/><path d="M178 298h60l4 13h-61z" fill="${C.skinDk}"/>
    <path d="M71 309h67l4 18-6 40-36 4-14-30-15-17z" fill="${C.glove}"/><path d="M71 311q34 6 67 0" stroke="${C.woolDk}" stroke-width="3" fill="none"/>
    <path d="M208 370c-20 22-46 42-68 50l-30-10-14-50 46-6 8 18 54-38z" fill="${C.teal}"/><path d="M94 358l50-9 3 14-50 10z" fill="#2c8791"/>
    <path d="M180 309h62l4 14-8 25-26 20-23-29z" fill="${C.glove}"/><path d="M181 311q31 6 61 0" stroke="${C.woolDk}" stroke-width="3" fill="none"/>
    <path d="M394 380c-20 36-62 68-98 74l-32-14-52-74 28-24 42 46 52-28z" fill="#185662"/><path d="M212 366l52 74 32 14" stroke="${C.ink}" stroke-width="2.500" fill="none" opacity=".5"/><path d="M204 361l35-30 11 13-36 31z" fill="#2c8791"/>

    <!-- flüt -->
    <path d="M-6 281H336q5 0 5 5v8q0 5-5 5H-6z" fill="#c8d0e4"/>
    <path d="M-6 283.500H338v4H-6z" fill="#fff"/>
    <path d="M241 278h9v24h-9zM325 281h5v18h-5z" fill="#8a96bd"/>
    <rect x="267" y="280" width="46" height="17" rx="8.500" fill="#97a3c9"/><rect x="267" y="280" width="46" height="8" rx="4" fill="#e6ebf6"/>
    <path d="M277 276q6 0 9-2 3-1 5 0 2-1 5 0 3 2 9 2-5 6-14 6t-14-6z" fill="#bb4a50"/>
    ${k}`, 'preserveAspectRatio="xMidYMid slice"');
}

/** Bölüm resimleri, 64x64 */
export const TILES = {
  // Tek nefes: dumanı uzayan ay ışığı
  uzun: svg(64, 64, `<path d="M0 0h64v64H0z" fill="${C.teal}"/><circle cx="44" cy="20" r="12" fill="${C.brass}"/>
    <path d="M0 64V44c12-16 22-16 32-6s20 8 32-4v30z" fill="${C.ink}"/><path d="M0 44c12-16 22-16 32-6s20 8 32-4" stroke="${C.cream}" stroke-width="4" fill="none"/>`),
  // Nota avı: piyano tuşları ve bir nota
  av: svg(64, 64, `<path d="M0 0h64v64H0z" fill="${C.red}"/><g transform="rotate(-9 32 50)"><path d="M-8 38h80v40H-8z" fill="${C.cream}"/>
    <path d="M4 38v34M17 38v34M30 38v34M43 38v34M56 38v34" stroke="${C.ink}" stroke-width="1.500"/><path d="M0 38h8v17H0zM13 38h8v17h-8zM39 38h8v17h-8zM52 38h8v17h-8z" fill="${C.ink}"/></g>
    <ellipse cx="30" cy="25" rx="7.500" ry="5.500" transform="rotate(-20 30 25)" fill="${C.ink}"/><path d="M36.500 23V5l9 7" stroke="${C.ink}" stroke-width="3" fill="none"/>`),
  // Parmaklar: flüt gövdesi ve perdeler
  parmak: svg(64, 64, `<path d="M0 0h64v64H0z" fill="${C.plum}"/><g transform="rotate(-24 32 32)"><path d="M-14 21h92v22h-92z" fill="#c8d0e4"/><path d="M-14 23h92v4h-92z" fill="#fff"/><path d="M-14 38h92v5h-92z" fill="#97a3c9"/>
    <circle cx="10" cy="32" r="8.500" fill="${C.brass}"/><circle cx="32" cy="32" r="8.500" fill="${C.brass}"/><circle cx="54" cy="32" r="8.500" fill="${C.ink}"/></g>`),
  // Ezgi: plak
  ezgi: svg(64, 64, `<path d="M0 0h64v64H0z" fill="${C.brass}"/><circle cx="29" cy="35" r="24" fill="${C.ink}"/><circle cx="29" cy="35" r="18" fill="none" stroke="#39406a" stroke-width="1.500"/><circle cx="29" cy="35" r="13.500" fill="none" stroke="#39406a" stroke-width="1.500"/>
    <circle cx="29" cy="35" r="9" fill="${C.red}"/><circle cx="29" cy="35" r="2" fill="${C.cream}"/><path d="M57 5v24l-12 14" stroke="${C.cream}" stroke-width="4" fill="none"/><circle cx="57" cy="7" r="5" fill="${C.teal}"/>`),
};

/** Parmaklar: flüt çalanın gözünden, ağızlık solda. on: fingering.js'teki basılan perdeler. 390x210 */
export function fluteChart(on) {
  const tone = (id) => `fill="${on.has(id) ? C.brass : C.ink}" stroke="${on.has(id) ? C.brass : C.cream}" stroke-width="1.500"`;
  const cup = (id, x) => `<circle cx="${x}" cy="98" r="16.500" ${tone(id)}/>${on.has(id) ? `<circle cx="${x}" cy="98" r="9" fill="#e0a647"/>` : ''}`;
  const trill = (id, x) => `<path d="M${x - 2} 72h4v18h-4z" fill="#8a96bd"/><rect x="${x - 8}" y="46" width="16" height="28" rx="8" ${tone(id)}/>`;
  const lever = (id, x, w, r = 0) => `<path d="M${x + w / 2 - 3} 118h6v18h-6z" fill="#8a96bd"/><rect x="${x}" y="131" width="${w}" height="28" rx="10" transform="rotate(${r} ${x + w / 2} 145)" ${tone(id)}/>`;
  const word = (x, y, s, lit) => `<text x="${x}" y="${y}" style="font-size:14px" fill="${lit ? C.brass : '#adb8d9'}">${s}</text>`;
  return svg(390, 210, `
    <path d="M-6 75H292v46H-6z" fill="#c8d0e4"/><path d="M292 77H396v42H292z" fill="#c8d0e4"/>
    <path d="M-6 79H292v6H-6zM292 81H396v6H292z" fill="#fff"/><path d="M-6 113H292v8H-6zM292 112H396v7H292z" fill="#97a3c9"/>
    <path d="M287 72h10v52h-10zM42 72h8v52h-8z" fill="#8a96bd"/>
    <path d="M-10 71Q14 64 34 75q6 22-4 42-18 11-40 5z" fill="#97a3c9"/><path d="M-10 67Q14 60 32 71q4 18-4 34-16 9-38 5z" fill="#e6ebf6"/><ellipse cx="9" cy="88" rx="11" ry="7.500" fill="${C.ink}"/>
    ${trill('D', 214)}${trill('D#', 249)}
    ${lever('T', 66, 52, -3)}${lever('G#', 148, 36, 4)}${lever('Eb', 298, 28, -3)}${lever('C#', 329, 27)}${lever('C', 359, 27, 3)}
    ${cup('L1', 73)}${cup('L2', 112)}${cup('L3', 148)}${cup('R1', 196)}${cup('R2', 231)}${cup('R3', 266)}
    ${word(111, 30, 'Sol el')}${word(231, 30, 'Sağ el')}
    ${word(92, 180, 'baş parmak', on.has('T'))}${word(92, 197, '(arkada)', on.has('T'))}${word(166, 180, 'serçe', on.has('G#'))}${word(342, 180, 'serçe', on.has('Eb') || on.has('C#'))}`);
}

/** Ezgilerin plak kapakları, 100x100. Valse: yağmurlu pencere, gökkuşağı, piyano */
export const COVERS = {
  valse: svg(100, 100, `<path d="M0 0h100v100H0z" fill="${C.teal}"/><g fill="none" stroke-width="7"><path d="M14 84a46 46 0 0 1 92 0" stroke="${C.red}"/><path d="M21 84a39 39 0 0 1 78 0" stroke="${C.brass}"/><path d="M28 84a32 32 0 0 1 64 0" stroke="${C.cream}"/><path d="M35 84a25 25 0 0 1 50 0" stroke="${C.mint}"/></g>
    <path d="M12 10l-3 11M30 22l-3 11M50 8l-3 11M70 16l-3 11M90 8l-3 11M14 44l-3 11" stroke="${C.sky}" stroke-width="2.500"/>
    <path d="M0 72h100v28H0z" fill="${C.cream}"/><path d="M14.300 72v28M28.600 72v28M42.900 72v28M57.200 72v28M71.500 72v28M85.800 72v28" stroke="${C.ink}" stroke-width="1.500"/>
    <path d="M10 72h8.500v17H10zM24.300 72h8.500v17h-8.500zM53 72h8.500v17H53zM67.300 72h8.500v17h-8.500zM81.500 72H90v17h-8.500z" fill="${C.ink}"/>`),
};

/** Dinle ekranı beklerken: sahne mikrofonu, 200x170 */
export const MIC = svg(200, 170, `<path d="M100-10L190 170H10z" fill="${C.plum}"/><ellipse cx="100" cy="160" rx="62" ry="9" fill="${C.ink}"/>
  <path d="M96 112h8v46h-8z" fill="${C.cream}"/><path d="M76 154h48v7H76z" fill="${C.red}"/>
  <rect x="66" y="16" width="68" height="100" rx="32" fill="${C.brass}"/><path d="M100 16h2a32 32 0 0 1 32 32v36a32 32 0 0 1-32 32h-2z" fill="#e0a647"/>
  <path d="M78 34v64M89 28v76M100 26v80M111 28v76M122 34v64" stroke="${C.ink}" stroke-width="5"/><path d="M62 60h76v13H62z" fill="${C.red}"/><path d="M94 56h12v21H94z" fill="${C.cream}"/>`);
