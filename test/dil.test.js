import test from 'node:test';
import assert from 'node:assert/strict';
import { DilSayar, asamalar, ilkHiz, sonrakiHiz, tekrarlari } from '../dil.js';
import { NoteListener, loudness } from '../listener.js';
import { detectPitch, bufferNeeded, midiToHz } from '../pitch.js';
import { EZGILER, bolum } from '../calisma.js';

/** Si4'te ses: her vuruşta en ms süren, db kadar inen çukur; titre: saniyede 5 kez şiddet dalgası */
function say({ bpm = 60, vurus = 4, db = 0, en = 35, titre = 0 }) {
  const rate = 48000, n = bufferNeeded(rate), v = 60000 / bpm, x = new Float32Array(Math.round(rate * (0.3 + (vurus * v) / 1000)));
  for (let i = 0; i < x.length; i++) {
    const t = (i / rate) * 1000 - 250;
    let g = t > 0 ? 0.2 * (1 + titre * Math.sin((2 * Math.PI * 5 * t) / 1000)) : 0;
    for (let k = 1; k < vurus; k++) if (Math.abs(t - k * v) < en / 2) g *= 10 ** (-db / 20);
    x[i] = g * Math.sin((2 * Math.PI * midiToHz(71) * i) / rate);
  }
  const l = new NoteListener(), d = new DilSayar(v);
  for (let at = 0; at + n <= x.length; at += rate / 60) {
    const buf = x.subarray(at, at + n), t = ((at + n) / rate) * 1000, f = { ...detectPitch(buf, rate), ...loudness(buf, rate) }, r = l.push(f, t, 71);
    if (d.push({ caliyor: r.cents !== null && r.note === 71, basladi: r.played && r.note === 71, ...f }, t).bitti) break;
  }
  return d.sayi;
}
test('dört vuruş dört sayılır, yumuşak olsa da', () => { for (const bpm of [60, 100, 160]) for (const db of [9, 20]) assert.equal(say({ bpm, db }), 4, `${bpm} ${db}`); });
test('tutulan ses tek vuruştur, hafif titreşim vuruş sayılmaz', () => { for (const titre of [0, 0.1, 0.2]) assert.equal(say({ titre }), 1, titre); });
test('beşinci vuruş beklenmez, üç vuruş üç sayılır', () => { assert.equal(say({ vurus: 6, db: 12 }), 4); assert.equal(say({ vurus: 3, db: 12 }), 3); });
test('aşamalar sırayla açılır, hız dört vuruş tamamsa artar', () => {
  assert.deepEqual([0, 1, 2, 4].map((gun) => asamalar({ hafta: 0, gun }).length), [2, 2, 3, 4]);
  assert.equal(asamalar({ hafta: 1, gun: 0 }).length, 4);
  assert.deepEqual([ilkHiz(), ilkHiz(120), sonrakiHiz(70, true), sonrakiHiz(70, false), sonrakiHiz(160, true)], [70, 90, 80, 70, 160]);
});
test('her parçada tekrar eden nota vardır', () => {
  for (const ezgi of Object.keys(EZGILER)) assert.ok(tekrarlari(bolum({ ezgi, satir: 2 })).length);
  assert.deepEqual(tekrarlari(bolum({ ezgi: 'nese', satir: 1 })), [[...Array(4).fill([71, 1]), ...Array(4).fill([74, 1])]]);
});
