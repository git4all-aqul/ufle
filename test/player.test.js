import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../player.js';
import { detectPitch, hzToMidi } from '../pitch.js';

test('çalınan ses doğru perdede ve yüksek', () => {
  for (const m of [60, 67, 71, 76, 84]) {
    const { pcm } = render([{ m, ms: 900 }], 440);
    const x = Float32Array.from(pcm.subarray(22050, 22050 + 4096), (v) => v / 32768);
    assert.ok(Math.abs(hzToMidi(detectPitch(x, 44100).hz) - m) < 0.05);
    assert.ok(Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length) > 0.3);
  }
});
test('uzun ezgi dokunuş süresi içinde hazırlanır', () => {
  const t = performance.now();
  render(Array.from({ length: 200 }, () => ({ m: 71, ms: 450 })), 440);
  const ms = performance.now() - t;
  console.log('90 sn ezgi:', Math.round(ms), 'ms');
  assert.ok(ms < 1500);
});
