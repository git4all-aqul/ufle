import test from 'node:test';
import assert from 'node:assert/strict';
import { TUNES } from '../tunes.js';

const hazir = TUNES.filter((t) => t.notalar);

test('hazır parçalar flütün ses alanında, süreleri çizilebilen nota değerleri', () => {
  assert.equal(hazir.length, 10);
  for (const t of hazir) for (const [m, b] of t.notalar) {
    assert.ok(m >= 60 && m <= 90, `${t.id} ${m}`);
    assert.ok([0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].includes(b), `${t.id} ${b}`);
  }
});
test('ölçüler tam: hiçbir nota ölçü çizgisini aşmaz', () => {
  // [ölçüdeki vuruş, baştaki eksik ölçü, sondaki es]
  const olcu = { greensleeves: [6, 1, 3], gymnopedie: [3, 2, 0], kugu: [4, 0, 1], katibim: [4, 0, 1], gulnihal: [3, 0, 0], ari: [4, 0, 2], bint: [2, 1.5, 0], elise: [1.5, 0.5, 0.5], gece: [4, 0, 2], tuna: [3, 0, 2] };
  for (const t of hazir) {
    const [n, bas, son] = olcu[t.id];
    let at = (n - bas) % n;
    t.notalar.forEach(([, b, es = 0], i) => { assert.ok((at % n) + b <= n || b > n, `${t.id} ${i}. nota`); at += b + es; });
    assert.equal((at + son) % n, 0, `${t.id} ${at}`);
  }
});
