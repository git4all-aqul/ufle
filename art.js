// Kâğıt kolaj caz görselleri. Resimler cizim/ klasöründeki çizimlerden basılır (npm run cizim).
const INK = '#15120f', CREAM = '#f5e8c8', BRASS = '#f2ac3c', DIM = '#c3c5cc';
const svg = (w, h, body, extra = '') => `<svg class="art" viewBox="0 0 ${w} ${h}" ${extra}>${body}</svg>`;

/** Ana sayfa. keys: [{ label, on, today }] x 7. Günler flütün perdeleri; flüt 7 derece eğik (cizim/sahne.js). */
export function clubScene(keys, hat = true) {
  const k = keys.map(({ label, on, today }, i) => {
    const x = 15 + i * 25.500, y = 272.500;
    return `<circle cx="${x}" cy="${y}" r="11.500" fill="${on ? BRASS : INK}" stroke="${today ? CREAM : on ? INK : '#8d8574'}" stroke-width="${today ? 2.600 : 1}"/>
      <text x="${x}" y="${y + 4}" transform="rotate(7 ${x} ${y})" fill="${on ? INK : CREAM}" font-weight="${today ? 800 : 600}">${label}</text>`;
  }).join('');
  return `<div class="art"><img src="img/sahne${hat ? '-bere' : ''}.webp" alt="">${svg(390, 520, `<g transform="rotate(-7 252 271)">${k}</g>`)}</div>`;
}

/** Parmaklar: flüt çalanın gözünden, ağızlık solda. on: fingering.js'teki basılan perdeler. 390x210 */
export function fluteChart(on) {
  const pic = (ad, id, x, y, w, h, ek = '') => `<image href="img/${ad}-${on.has(id) ? 1 : 0}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${ek}/>`;
  const stem = (x, y, h) => `<path d="M${x - 2.500} ${y}h5v${h}h-5z" fill="#8d8574" stroke="${INK}" stroke-width=".8"/>`;
  const cup = (id, x) => pic('perde', id, x - 18, 80, 36, 36);
  const trill = (id, x) => stem(x, 70, 18) + pic('mandal', id, x - 16, 48, 32, 19, `transform="rotate(90 ${x} 57.500)"`);
  const lever = (id, x, w, r = 0) => stem(x + w / 2, 116, 20) + pic('mandal', id, x - 1, 130, w + 2, 30, `transform="rotate(${r} ${x + w / 2} 145)"`);
  const word = (x, y, s, lit) => `<text x="${x}" y="${y}" style="font-size:14px" fill="${lit ? BRASS : DIM}">${s}</text>`;
  return svg(390, 210, `<image href="img/flut-govde.webp" x="0" y="53" width="390" height="90"/>
    ${trill('D', 214)}${trill('D#', 249)}
    ${lever('T', 66, 52, -3)}${lever('G#', 148, 36, 4)}${lever('Eb', 298, 28, -3)}${lever('C#', 329, 27)}${lever('C', 359, 27, 3)}
    ${cup('L1', 73)}${cup('L2', 112)}${cup('L3', 149)}${cup('R1', 196)}${cup('R2', 233)}${cup('R3', 270)}
    ${word(111, 30, 'Sol el')}${word(231, 30, 'Sağ el')}
    ${word(92, 180, 'baş parmak', on.has('T'))}${word(92, 197, '(arkada)', on.has('T'))}${word(166, 180, 'serçe', on.has('G#'))}${word(342, 180, 'serçe', on.has('Eb') || on.has('C#'))}`);
}

const pic = (ad) => `<img class="art" src="img/${ad}.webp" alt="">`;
/** Ezgilerin plak kapakları; anahtar tunes.js'teki id */
export const COVERS = { valse: pic('kapak-valse') };
/** Dinle ekranı beklerken */
export const MIC = pic('mikrofon');
