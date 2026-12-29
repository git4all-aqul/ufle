import test from 'node:test';
import assert from 'node:assert/strict';
import { pressed } from '../fingering.js';
import { fluteChart, SOL, SAG } from '../tablo.js';
import { FLUTE_LOW, FLUTE_HIGH } from '../pitch.js';

test('çizimde basılan her perdede tek ve doğru parmak var', () => {
  for (let m = FLUTE_LOW; m <= FLUTE_HIGH; m++) {
    const on = pressed(m), tirnak = (fluteChart(on, 'x').match(/var\(--r-kirmizi\)/g) ?? []).length;
    assert.equal(tirnak, 9, `${m}: sekiz parmak ve sol baş parmak`);
    assert.equal(/M84 151[^>]*--r-altin/.test(fluteChart(on, 'x')), on.has('T'), `${m}: baş parmağın kulakçığı`);
    for (const el of [SOL, SAG]) for (const [,,,,, yerler] of el) {
      const basan = yerler.map(([p]) => p).filter((p) => on.has(p));
      assert.ok(basan.length <= 1 || basan.join() === 'C,C#', `${m}: bir parmak iki yerde (${basan})`); // Do perdesi Do♯'i de indirir
    }
    const parmakli = new Set(['T', ...[...SOL, ...SAG].flatMap(([,,,,, yerler]) => yerler.map(([p]) => p))]);
    for (const p of on) assert.ok(parmakli.has(p), `${m}: ${p} boşta`);
  }
});
test('tril perdelerine boştaki komşu parmak basar', () => {
  const parmagi = (perde) => SAG.findIndex(([,,,,, y]) => y.some(([p]) => p === perde));
  assert.equal(parmagi('D'), 1); // orta
  assert.equal(parmagi('D#'), 2); // yüzük
});
