import test from 'node:test';
import assert from 'node:assert/strict';
import { midiToHz, detectPitch, bufferNeeded } from '../pitch.js';
import { NoteListener, loudness } from '../listener.js';
import { LEVELS, pickNotes } from '../tunes.js';

// [midi | null, ms, şiddet]
function play(parts) {
  const l = new NoteListener(), out = [];
  let t = 0;
  for (const [m, ms, lv = 0.1] of parts) for (const end = t + ms; t < end; t += 16) {
    const r = l.push({ hz: m ? midiToHz(m) : 0, clarity: m ? 0.95 : 0, rms: m ? 0.1 : 0, level: m ? lv : 0 }, t);
    if (r.played) out.push(r.note);
  }
  return out;
}

test('ardışık notalar bir kez sayılır', () => assert.deepEqual(play([[67, 400], [69, 400], [null, 200], [69, 400]]), [67, 69, 69]));
test('dil vuruşu aynı notayı yeniden sayar', () => assert.deepEqual(play([[71, 400], [71, 40, 0.02], [71, 400]]), [71, 71]));
test('vibrato ve geçiş sesi yeni nota sayılmaz', () => assert.deepEqual(play([[71, 200], [71.3, 60, 0.07], [70.7, 60], [71, 200], [80, 48], [72, 300]]), [71, 72]));
// Tek uzun nota; her 200 ms'de bir ms süren çukur (titreşim) veya kesinti (dil vuruşu)
function hearDips(midi, ms, every = 0.2) {
  const rate = 48000, n = bufferNeeded(rate), x = new Float32Array(rate * 1.1), l = new NoteListener();
  for (let i = 0; i < x.length; i++) {
    const t = i / rate, off = Math.abs((t % every) - every / 2) * 1000;
    x[i] = 0.2 * Math.sin(2 * Math.PI * midiToHz(midi) * t) * (t > 0.25 && off < ms / 2 ? 0.08 : 1);
  }
  let count = 0;
  for (let at = 0; at + n <= x.length; at += rate / 60) {
    const buf = x.subarray(at, at + n);
    if (l.push({ ...detectPitch(buf, rate), ...loudness(buf, rate) }, (at / rate) * 1000).played) count++;
  }
  return count;
}
test('ince notada titreşim çukuru yeni nota sayılmaz', () => { for (const m of [89, 93, 96]) assert.equal(hearDips(m, 20), 1); });
test('ince notada dil vuruşu sayılır', () => { for (const m of [89, 93, 96]) assert.equal(hearDips(m, 40), 5); });
test('hafif flüt duyulur, hafif nefes ve oda gürültüsü duyulmaz', () => {
  const rate = 48000, n = bufferNeeded(rate);
  let seed = 7;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const hear = (amp, breath) => {
    const l = new NoteListener(), out = [], x = Float32Array.from({ length: rate }, (_, i) => amp * Math.sin((2 * Math.PI * midiToHz(69) * i) / rate) + breath * noise());
    for (let at = 0; at + n <= x.length; at += rate / 60) {
      const buf = x.subarray(at, at + n), r = l.push({ ...detectPitch(buf, rate), ...loudness(buf, rate) }, (at / rate) * 1000);
      if (r.played) out.push(r.note);
    }
    return out;
  };
  assert.deepEqual(hear(0.0017, 0.0004), [69]); // -58 dB
  for (const breath of [0.0004, 0.003, 0.03]) assert.deepEqual(hear(0, breath), []);
});
test('nota avı art arda aynı notayı vermez', () => {
  const n = pickNotes(LEVELS[0].notes, 200);
  assert.ok(n.every((m, i) => m !== n[i - 1]));
});
