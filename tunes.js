/*
 * Defterim'deki parçalar. Hepsinin ezgisi telifsiz: bestecisi öleli 70 yılı geçmiş ya da anonim. Tek ses için kendimiz sadeleştirdik.
 * notalar: [nota, vuruş, ardındaki es (vuruş)?]. vurus: bir vuruşun süresi (ms).
 * olcu: yazıldığı ölçü, [3, 4] gibi. giris: ilk nota ölçü başında değilse ondan önceki vuruş.
 * diyez: bemol yerine diyez yazılacak sesler (3: Re♯, 8: Sol♯, 10: La♯).
 * notalar yoksa çalan kişi parçayı bir kez çalar (ya da elle girer), telefonunda saklanır.
 */
const tekrar = (n, ...dizi) => Array.from({ length: n }, () => dizi).flat();

// Greensleeves, İngiliz halk ezgisi, 1580'ler (William Ballet'nin lavta defteri), sol minör
const G1 = [[70, 2], [72, 1], [74, 1.5], [76, 0.5], [74, 1], [72, 2], [69, 1], [65, 1.5], [67, 0.5], [69, 1]];
const G2 = [[77, 3], [77, 1.5], [76, 0.5], [74, 1], [72, 2], [69, 1], [65, 1.5], [67, 0.5], [69, 1]];
const G_ARA = [[70, 2], [67, 1], [67, 1.5], [66, 0.5], [67, 1], [69, 2], [66, 1]];
const G_SON = [[70, 1.5], [69, 0.5], [67, 1], [66, 1.5], [64, 0.5], [66, 1]];
const GREENSLEEVES = [[67, 1], ...G1, ...G_ARA, [62, 2], [67, 1], ...G1, ...G_SON, [67, 3, 3], ...G2, ...G_ARA, [62, 3], ...G2, ...G_SON, [67, 3]];

// Satie, Gymnopédie No. 1 (1888), özgün tonunda. Eşliksiz çalındığı için ölçülerce uzayan sesler birer ölçüye indi, tekrar yok, ikinci bitiş.
const S1 = [[78, 1], [81, 1], [79, 1], [78, 1], [73, 1], [71, 1], [73, 1], [74, 1], [69, 3]];
const GYMNOPEDIE = [...S1, [66, 3, 1], ...S1, [73, 3], [78, 3], [64, 3],
  [69, 1], [71, 1], [72, 1], [76, 1], [74, 1], [71, 1], [74, 1], [72, 1], [71, 1], [74, 3, 2],
  [74, 1], [76, 1], [77, 1], [79, 1], [81, 1], [72, 1], [74, 1], [76, 1], [74, 1], [71, 1], [74, 3, 2], [74, 1],
  [79, 3], [77, 3], [71, 1], [72, 1], [77, 1], [76, 1], [74, 1], [72, 1], [76, 1], [74, 1], [72, 1], [65, 3], [72, 3], [74, 3]];

// Çaykovski, Kuğu Gölü (1876), 2. perde, 10. sahne: obuanın çaldığı tema, özgün tonunda (si minör)
const K1 = [[78, 2], [71, 0.5], [73, 0.5], [74, 0.5], [76, 0.5], ...tekrar(2, [78, 1.5], [74, 0.5]), [78, 1.5], [71, 0.5], [74, 0.5], [71, 0.5], [67, 0.5], [74, 0.5]];
const K2 = [[73, 1], [74, 1], [76, 1], [78, 0.5], [79, 0.5], [81, 1.5], [79, 0.5], [78, 1], [79, 0.5], [81, 0.5], [83, 1.5], [81, 0.5], [79, 1], [81, 0.5], [83, 0.5], [85, 1.5], [83, 0.5], [78, 2]];
const KUGU = [...K1, [71, 2, 0.5], [76, 0.5], [74, 0.5], [73, 0.5], ...K1, [71, 3], [71, 1], ...tekrar(2, ...K2).slice(0, -3),
  [84, 1.5], [79, 0.5], [76, 1], [79, 0.5], [84, 0.5], [85, 1.5], [80, 0.5], [85, 1.5], [78, 0.5], ...K1, [71, 3]];

// Kâtibim (Üsküdar'a Gider İken), anonim İstanbul türküsü. Bir vuruş, yazılı sekizlik; saz araları yok.
const U1 = [[67, 1.5], [74, 0.5], [74, 1], [74, 1], [75, 0.5], [74, 0.5], [75, 0.5], [77, 0.5], [74, 1], [74, 1], [72, 1], [72, 0.5], [72, 0.5], [70, 1], [72, 1], [74, 3, 1]];
const U2 = [[67, 1.5], [69, 0.5], [70, 1], [72, 1], [74, 0.5], [75, 0.5], [74, 0.5], [72, 0.5], [70, 0.5], [69, 0.5], [67, 1], [69, 0.5], [72, 0.5], [70, 0.5], [69, 0.5], [69, 0.5], [67, 0.5]];
const KATIBIM = [...U1, ...U1, ...U2, [66, 0.5], [67, 0.5], [69, 2, 2], ...U2, [67, 0.5], [66, 0.5], [67, 3]];

// Yine Bir Gülnihal, Hammâmîzâde İsmail Dede Efendi (1778-1846), rast, vals ölçüsünde
const D1 = [[67, 2], [71, 1], [69, 3], [62, 1], [64, 1], [66, 1], [67, 2, 1]];
const D2 = [[69, 1], [71, 1], [72, 1], [71, 2, 1]];
const D3 = [[79, 1], [78, 1], [76, 1]];
const D4 = [[75, 1], [76, 1], [78, 1], [76, 2, 1]];
const GULNIHAL = [...tekrar(3, ...D1), [67, 2], [71, 1], [69, 3], ...D2, [72, 2], [76, 1], [74, 1], [72, 1], [71, 1], ...D2, ...D1,
  ...D3, ...D3, ...D4, ...D3, ...D3, [83, 2], [83, 1], [83, 2, 1], ...D3, ...D3, ...D4, ...D3, ...D3, ...D4,
  [72, 2], [76, 1], [74, 2], [72, 0.5], [71, 0.5], ...D2, ...D1.slice(0, -1), [67, 3]];

// Rimski-Korsakov, Arının Uçuşu (1900), özgün tonunda (la minör). Tema ve bitiş, ortadaki bölüm yok.
// Yazılı onaltılıklar sekizlik oldu: çizimdeki her satır bir ölçü.
const sekizlik = (...n) => n.map((m) => [m, 0.5]);
const AR1 = [76, 75, 74, 73, 72, 77, 76, 75, 76, 75, 74, 73, 72, 73, 74, 75];
const AR2 = [76, 75, 74, 73, 74, 73, 72, 71, 72, 73, 74, 75, 76];
const dortlu = (dizi) => dizi.map((m) => m + 5); // aynı tema tam dörtlü yukarıda
const ARI = [...sekizlik(...AR1, ...AR1, ...AR2, 77, 76, 75, ...AR2, 78, 79, 80,
  ...dortlu([...AR1, ...AR1, ...AR2, 77, 76, 75, ...AR2, 77, 76, 75]),
  81, 80, 79, 78, 79, 78, 77, 76, 77, 76, 75, 74, 73, 72, 71, 70, 69, 70, 69, 68, 69, 70, 69, 68, 69, 70, 69, 68, 69, 71, 72, 74,
  76, 77, 76, 75, 76, 77, 76, 75, 76, 77, 76, 75, 76, 78, 79, 80), [81, 2]];

// Bint el Şalabiya, Levant halk ezgisi (nihavent); bizde "Böyle Gelmiş Böyle Geçer". Yalnızca halk ezgisi: 1950'lerde eklenen ara bölüm ve saz cevapları yok.
// Yazılı do minörden tam beşli yukarı, sol minöre alındı: aslı flütün en pes sesinin altına iniyor.
const B1 = [[74, 0.5], [74, 0.5], [74, 0.5], [75, 0.25], [74, 0.25], [72, 0.25], [75, 0.25], [74, 0.5, 1], [74, 0.5], [75, 0.5], [79, 0.5],
  [78, 0.25], [75, 0.25], [75, 0.25], [74, 0.25], [72, 0.5, 1]];
const B2 = [[75, 0.5], [75, 0.5], [74, 0.5], [74, 0.5], [72, 0.25], [70, 0.25], [72, 0.5], [70, 0.25], [69, 0.25],
  [67, 0.5], [69, 0.25], [70, 0.25], [72, 0.25], [70, 0.25], [70, 0.25], [69, 0.25], [69, 0.25], [67, 0.25], [67, 0.25], [66, 0.25]];
const BINT = [...B1, ...B2, [67, 1, 0.5], ...B2, [67, 0.5, 1], ...B1, ...B2, [67, 1, 0.5], ...B2, [67, 1]];

// Beethoven, Für Elise (1810), özgün tonunda: ana bölüm, tekrarıyla
const L1 = [[76, 0.25], [75, 0.25], [76, 0.25], [75, 0.25], [76, 0.25], [71, 0.25], [74, 0.25], [72, 0.25], [69, 0.5, 0.25], [60, 0.25], [64, 0.25], [69, 0.25], [71, 0.5, 0.25]];
const L2 = [...L1, [64, 0.25], [68, 0.25], [71, 0.25], [72, 0.5, 0.25], [64, 0.25], ...L1, [64, 0.25], [72, 0.25], [71, 0.25]];
const ELISE = [...L2, [69, 1], ...L2, [69, 0.5, 0.25], [71, 0.25], [72, 0.25], [74, 0.25], [76, 0.75], [67, 0.25], [77, 0.25], [76, 0.25],
  [74, 0.75], [65, 0.25], [76, 0.25], [74, 0.25], [72, 0.75], [64, 0.25], [74, 0.25], [72, 0.25], [71, 0.5],
  ...[64, 64, 76, 64, 76, 76, 88, 75, 76, 75, 76, 75, 76, 75].map((m) => [m, 0.25]), ...L2, [69, 1]];

// Mozart, Küçük Bir Gece Müziği (1787), 1. bölümün açılışı, birinci keman, özgün tonunda (sol majör)
const onaltilik = (...n) => n.map((m) => [m, 0.25]);
const M1 = [[79, 0.5], [78, 0.5], [78, 1.5], [81, 0.5], [84, 0.5], [78, 0.5]];
const GECE = [[79, 1, 0.5], [74, 0.5], [79, 1, 0.5], [74, 0.5], [79, 0.5], [74, 0.5], [79, 0.5], [83, 0.5], [86, 1, 1],
  [84, 1, 0.5], [81, 0.5], [84, 1, 0.5], [81, 0.5], [84, 0.5], [81, 0.5], [78, 0.5], [81, 0.5], [74, 1, 1],
  [79, 0.5, 0.5], [79, 1.5], [83, 0.5], [81, 0.5], [79, 0.5], ...M1, [81, 0.5], [79, 0.5], [79, 1.5], [83, 0.5], [81, 0.5], [79, 0.5], ...M1,
  [79, 0.5], [79, 0.5], ...onaltilik(79, 78, 76, 78), [79, 0.5], [79, 0.5], ...onaltilik(83, 81, 79, 81), [83, 0.5], [83, 0.5], ...onaltilik(86, 84, 83, 84), [86, 1, 1],
  [74, 2], [76, 2], [74, 0.5], [72, 0.5], [72, 1], [72, 0.5], [71, 0.5], [71, 1], [71, 0.5], [69, 0.5], [69, 1], [67, 0.5], [66, 0.5], [64, 0.5], [66, 0.5],
  [67, 0.5, 0.5], [69, 0.5, 0.5], [71, 0.5, 1.5], [74, 2], [76, 2], [74, 0.5], ...[72, 72, 72, 72, 71, 71, 71, 71, 69, 69, 69, 67, 66, 64, 66].map((m) => [m, 0.5]), [67, 2]];

// J. Strauss II, Mavi Tuna (1866): birinci vals, özgün tonunda (re majör)
const T = (a, b, c, d, e, f) => [[a, 1], [b, 1], [c, 1], [d, 2], [e, 1], [e, 1, 1], [f, 1], [f, 1, 1]];
const TUNA = [...T(62, 66, 69, 69, 81, 78), [62, 1], ...T(62, 66, 69, 69, 81, 79), [61, 1], ...T(61, 64, 71, 71, 83, 79), [61, 1], ...T(61, 64, 71, 71, 83, 78), [62, 1],
  ...T(62, 66, 69, 74, 86, 81), [62, 1], ...T(62, 66, 69, 74, 86, 83), [76, 1], [76, 1], [79, 1], [83, 1], [83, 4], [80, 1], [81, 1], [90, 4], [86, 1], [78, 1],
  [78, 2], [76, 1], [83, 2], [81, 1], [74, 1]];

export const TUNES = [
  { id: 'greensleeves', name: 'Greensleeves', vurus: 420, olcu: [3, 4], giris: 2, notalar: GREENSLEEVES },
  { id: 'gymnopedie', name: 'Gymnopédie', vurus: 740, olcu: [3, 4], giris: 1, notalar: GYMNOPEDIE },
  { id: 'kugu', name: 'Kuğu Gölü', vurus: 720, olcu: [4, 4], diyez: [8], notalar: KUGU },
  { id: 'katibim', name: 'Kâtibim', vurus: 600, olcu: [4, 4], notalar: KATIBIM },
  { id: 'gulnihal', name: 'Gülnihal', vurus: 420, olcu: [3, 4], diyez: [3], notalar: GULNIHAL },
  { id: 'ari', name: 'Arının Uçuşu', vurus: 320, olcu: [4, 4], diyez: [3, 8], notalar: ARI },
  { id: 'bint', name: 'Bint el Şalabiya', vurus: 840, olcu: [2, 4], giris: 0.5, notalar: BINT },
  { id: 'elise', name: 'Für Elise', vurus: 900, olcu: [3, 8], giris: 1, diyez: [3, 8], notalar: ELISE },
  { id: 'gece', name: 'Gece Müziği', vurus: 560, olcu: [4, 4], notalar: GECE },
  { id: 'tuna', name: 'Mavi Tuna', vurus: 400, olcu: [3, 4], diyez: [8], notalar: TUNA },
  { id: 'valse', name: 'Valse', info: 'Evgeny Grinko' },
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
