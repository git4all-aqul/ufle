import test from 'node:test';
import assert from 'node:assert/strict';
import { midiToHz } from '../pitch.js';
import { NoteListener } from '../listener.js';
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
test('nota avı art arda aynı notayı vermez', () => {
  const n = pickNotes(LEVELS[0].notes, 200);
  assert.ok(n.every((m, i) => m !== n[i - 1]));
});
