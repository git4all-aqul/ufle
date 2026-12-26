import test from 'node:test';
import assert from 'node:assert/strict';
import { TUNES } from '../tunes.js';

const hazir = TUNES.filter((t) => t.notalar);

test('hazır parçalar flütün rahat bölgesinde, süreleri çizilebilen nota değerleri', () => {
  assert.equal(hazir.length, 6);
  for (const t of hazir) for (const [m, b] of t.notalar) {
    assert.ok(m >= 62 && m <= 85, `${t.id} ${m}`);
    assert.ok([0.5, 1, 1.5, 2, 3].includes(b), `${t.id} ${b}`);
  }
});
test('ölçüler tam: hiçbir nota ölçü çizgisini aşmaz', () => {
  // [ölçüdeki vuruş, baştaki eksik ölçü, sondaki es]
  const olcu = { greensleeves: [6, 1, 3], gymnopedie: [3, 2, 0], kugu: [4, 0, 1], katibim: [4, 0, 1], gulnihal: [3, 0, 0], ari: [4, 0, 2] };
  for (const t of hazir) {
    const [n, bas, son] = olcu[t.id];
    let at = (n - bas) % n;
    t.notalar.forEach(([, b, es = 0], i) => { assert.ok((at % n) + b <= n, `${t.id} ${i}. nota`); at += b + es; });
    assert.equal((at + son) % n, 0, `${t.id} ${at}`);
  }
});
test('çizgi rahat bir hızda yanar', () => {
  for (const t of hazir) { const ms = t.vurus * (t.nabiz?.[0] ?? 1); assert.ok(ms >= 450 && ms <= 1500, `${t.id} ${ms}`); }
});
