import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPitch, bufferNeeded, midiToHz, hzToMidi, FLUTE_LOW, FLUTE_HIGH, fullName } from '../pitch.js';
import { Tracker, advice } from '../tracker.js';

// Tekrarlanabilir gürültü
let seed = 1;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

const tone = (hz, sr, n, amps = [1, 0.6, 0.3, 0.1], breath = 0.05) =>
  Float32Array.from({ length: n }, (_, i) =>
    0.1 * (amps.reduce((s, a, k) => s + a * Math.sin((2 * Math.PI * hz * (k + 1) * i) / sr + k), 0) + breath * noise()));

for (const sr of [44100, 48000]) {
  test(`flütün bütün notaları ±3 sent içinde bulunur (${sr} Hz)`, () => {
    for (let m = FLUTE_LOW; m <= FLUTE_HIGH; m++) for (const off of [-40, 0, 30]) {
      const want = m + off / 100;
      const { hz } = detectPitch(tone(midiToHz(want), sr, bufferNeeded(sr)), sr);
      assert.ok(Math.abs(hzToMidi(hz) - want) * 100 < 3, `${fullName(m)} ${off}: ${hz}`);
    }
  });
}

test('ikinci armoniği baskın kalın notada oktav hatası olmaz', () => {
  for (let m = 60; m <= 72; m++) {
    const { hz } = detectPitch(tone(midiToHz(m), 48000, 4096, [0.5, 1, 0.4, 0.2], 0.2), 48000);
    assert.equal(Math.round(hzToMidi(hz)), m);
  }
});

test('gürültü ve sessizlik nota sayılmaz', () => {
  for (let i = 0; i < 50; i++) {
    const r = detectPitch(Float32Array.from({ length: 4096 }, () => noise() * 0.1), 48000);
    assert.ok(r.hz === 0 || r.clarity < 0.7);
  }
  assert.equal(detectPitch(new Float32Array(4096), 48000).hz, 0);
});

const run = (tr, midiAt, ms, t0 = 0) => {
  let s;
  for (let t = 0; t <= ms; t += 16) {
    const m = midiAt(t);
    s = tr.push(m === null ? { hz: 0, clarity: 0, rms: 0 } : { hz: midiToHz(m), clarity: 0.95, rms: 0.1 }, t0 + t);
  }
  return s;
};

test('deneme süresi, kısa kesinti ve bitiş', () => {
  const ends = [];
  const tr = new Tracker({ target: 71, onEnd: (r) => ends.push(r) });
  run(tr, (t) => (t > 2000 && t < 2150 ? null : 71.05), 5000);
  assert.equal(ends.length, 0);
  run(tr, () => null, 400, 5016);
  assert.equal(ends.length, 1);
  assert.ok(Math.abs(ends[0].ms - 5000) < 40);
  assert.ok(Math.abs(ends[0].mean - 5) < 0.5 && ends[0].spread < 0.5);
});

test('oktav ve yanlış nota ayrılır, süre saymaz', () => {
  const tr = new Tracker({ target: 71 });
  assert.equal(run(tr, () => 83, 500).state, 'octave');
  assert.equal(run(tr, () => 69, 500, 600).state, 'wrong');
  assert.equal(tr.take, null);
});

test('sona doğru pesleşme yakalanır', () => {
  let res;
  const tr = new Tracker({ target: 71, onEnd: (r) => (res = r) });
  run(tr, (t) => 71 - (t / 6000) * 0.4, 6000);
  tr.finish();
  assert.match(advice(res), /pesleşti/);
});
