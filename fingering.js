// Boehm sistemi yan flütün temel parmakları, Do4-Do7. Woodwind Fingering Guide yazımıyla (wfg.woodwind.org/flute);
// MuseScore'un flüt tablosuyla da karşılaştırıldı. Sol el | sağ el: T baş parmak, 1 işaret, 2 orta, 3 yüzük, - kalkık.
// D ve D#: sağ elin tuşları arasındaki küçük tril perdeleri. Eb, C#, C: serçe parmak.
const LOW = ['T 123|123C', 'T 123|123C#', 'T 123|123', 'T 123|123Eb'];
const MID = ['T 123|12-Eb', 'T 123|1--Eb', 'T 123|--3Eb', 'T 123|---Eb', 'T 123G#|---Eb', 'T 12-|---Eb', 'T 1--|1--Eb', 'T 1--|---Eb'];
const OPEN = ['1--|---Eb', '---|---Eb']; // Do ve Do♯
const HIGH = ['T -23|---Eb', 'T 123G#|123Eb', 'T 12-|12-Eb', 'T 1-3|1--Eb', 'T 1-3|--3Eb', '123|---Eb', '-23G#|---Eb', 'T -2-|1--Eb', 'T ---|1D--', 'T 1-3|--D#-', '123G#|1--'];
const CHART = [...LOW, ...MID, ...OPEN, 'T -23|123', 'T -23|123Eb', ...MID, ...OPEN, ...HIGH];
const FIRST = 60; // Do4

/** Basılan perdeler: T, L1-L3, G#, R1-R3, D, D#, Eb, C#, C */
export function pressed(m) {
  const [left, right] = CHART[m - FIRST].split('|'), on = new Set();
  if (left[0] === 'T') on.add('T');
  for (const n of left.match(/\d/g) ?? []) on.add(`L${n}`);
  if (left.endsWith('G#')) on.add('G#');
  for (const n of right.match(/\d/g) ?? []) on.add(`R${n}`);
  const extra = right.match(/Eb|C#|C|D#|D/)?.[0];
  if (extra) on.add(extra);
  if (extra === 'C') on.add('C#'); // Do perdesi, Do♯ perdesiyle birlikte iner
  return on;
}

const LEFT = [['T', 'baş'], ['L1', 'işaret'], ['L2', 'orta'], ['L3', 'yüzük'], ['G#', 'serçe']];
const RIGHT = [['R1', 'işaret'], ['D', 'küçük perde'], ['R2', 'orta'], ['D#', 'küçük perde'], ['R3', 'yüzük'], ['Eb', 'serçe'], ['C#', 'serçe']];
/** { left, right }: basan parmakların adları */
export function fingers(m) {
  const on = pressed(m), names = (hand) => hand.filter(([k]) => on.has(k)).map(([, n]) => n);
  return { left: names(LEFT), right: names(RIGHT) };
}
