import test from 'node:test';
import assert from 'node:assert/strict';
import { pressed, fingers } from '../fingering.js';
import { FLUTE_LOW, FLUTE_HIGH } from '../pitch.js';

const keys = (m) => [...pressed(m)].join(' ');

test('üç oktavdaki her notanın parmağı var', () => {
  for (let m = FLUTE_LOW; m <= FLUTE_HIGH; m++) {
    const { left, right } = fingers(m);
    assert.ok(pressed(m).size > 0, `${m}`);
    assert.equal(new Set(left).size, left.length, `${m}: bir parmak iki yerde`);
    assert.equal(new Set(right).size, right.length, `${m}: bir parmak iki yerde`);
  }
});
test('Mi-Do♯ arası ilk iki oktavda aynı, Re ve Mi♭ farklı', () => {
  for (let m = 64; m <= 73; m++) assert.equal(keys(m), keys(m + 12), `${m}`);
  assert.equal(keys(62), 'T L1 L2 L3 R1 R2 R3');
  assert.equal(keys(74), 'T L2 L3 R1 R2 R3');
  assert.equal(keys(75), 'T L2 L3 R1 R2 R3 Eb');
});
test('üçüncü oktav', () => {
  const want = { 86: 'T L2 L3 Eb', 87: 'T L1 L2 L3 G# R1 R2 R3 Eb', 88: 'T L1 L2 R1 R2 Eb', 89: 'T L1 L3 R1 Eb', 90: 'T L1 L3 R3 Eb', 91: 'L1 L2 L3 Eb',
    92: 'L2 L3 G# Eb', 93: 'T L2 R1 Eb', 94: 'T R1 D', 95: 'T L1 L3 D#', 96: 'L1 L2 L3 G# R1' };
  for (const m in want) assert.equal(keys(+m), want[m], m);
});
test('uçlar', () => {
  assert.equal(keys(60), 'T L1 L2 L3 R1 R2 R3 C C#');
  assert.equal(keys(61), 'T L1 L2 L3 R1 R2 R3 C#');
  assert.equal(keys(73), 'Eb');
});
