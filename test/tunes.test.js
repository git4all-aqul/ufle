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
  const sonEs = { greensleeves: 0, gymnopedie: 0, kugu: 1, katibim: 1, gulnihal: 0, ari: 2, bint: 0, elise: 0.5, gece: 2, tuna: 2 };
  for (const t of hazir) {
    const n = (t.olcu[0] * 4) / t.olcu[1], son = sonEs[t.id];
    let at = t.giris ?? 0;
    t.notalar.forEach(([, b, es = 0], i) => { assert.ok((at % n) + b <= n || b > n, `${t.id} ${i}. nota`); at += b + es; });
    assert.equal((at + son) % n, 0, `${t.id} ${at}`);
  }
});
