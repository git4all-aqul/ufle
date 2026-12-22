// Notalar burada durmaz: çalan kişi ezgiyi bir kez çalar (ya da elle girer), telefonunda saklanır.
export const TUNES = [{ id: 'valse', name: 'Valse', info: 'Evgeny Grinko' }];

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
