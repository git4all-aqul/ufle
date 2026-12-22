// [MIDI, vuruş]. Ezgiler telifsiz (geleneksel ya da 19. yüzyıl ve öncesi).
const [D, G, A, B, C, D5, E5] = [62, 67, 69, 71, 72, 74, 76];
const line = (...n) => n.map((x) => (Array.isArray(x) ? x : [x, 1]));

export const TUNES = [
  { id: 'kuzu', name: 'Küçük Kuzu', info: '4 nota', notes: line(
    B, A, G, A, B, B, [B, 2], A, A, [A, 2], B, D5, [D5, 2],
    B, A, G, A, B, B, B, B, A, A, B, A, [G, 4]) },
  { id: 'nese', name: 'Neşeye Övgü', info: 'Beethoven, 5 nota', notes: line(
    B, B, C, D5, D5, C, B, A, G, G, A, B, [B, 1.5], [A, 0.5], [A, 2],
    B, B, C, D5, D5, C, B, A, G, G, A, B, [A, 1.5], [G, 0.5], [G, 2]) },
  { id: 'daha', name: 'Daha Dün Annemizin', info: '6 nota', notes: line(
    G, G, D5, D5, E5, E5, [D5, 2], C, C, B, B, A, A, [G, 2],
    D5, D5, C, C, B, B, [A, 2], D5, D5, C, C, B, B, [A, 2],
    G, G, D5, D5, E5, E5, [D5, 2], C, C, B, B, A, A, [G, 2]) },
];

export const LEVELS = [
  { name: 'Kolay', notes: [67, 69, 71, 72, 74] },                          // Sol La Si Do Re
  { name: 'Orta', notes: [64, 65, 67, 69, 71, 72, 74, 76, 77, 79] },       // Mi4 - Sol5
  { name: 'Zor', notes: [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84] }, // Do4 - Do6
];

/** Art arda aynı notayı vermeden n nota seçer. */
export function pickNotes(pool, n, rnd = Math.random) {
  const out = [];
  while (out.length < n) {
    const m = pool[Math.floor(rnd() * pool.length)];
    if (m !== out[out.length - 1]) out.push(m);
  }
  return out;
}
