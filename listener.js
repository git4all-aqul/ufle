// Sürekli perde akışını tek tek "çalınan nota" olaylarına çevirir.
import { hzToMidi } from './pitch.js';

const STABLE_MS = 80;   // yeni notanın sayılması için gereken süre
const GAP_MS = 45;      // bundan uzun sessizlik: nota bitti
const MIN_RMS = 0.002;
const MIN_CLARITY = 0.7;

export class NoteListener {
  constructor(a4 = 440) { this.a4 = a4; this.reset(); }

  reset() { this.note = null; this.cand = null; this.lastVoiced = -1e9; this.peak = 0; this.dipped = false; this.t0 = 0; }

  /**
   * frame: { hz, clarity, rms, level } (level: son ~10 ms'nin şiddeti)
   * Döner: { note, cents, played, held }. played yalnızca nota yeni çalındığında true olur.
   */
  push({ hz, clarity, rms, level = rms }, t) {
    const midi = hz > 0 && rms > MIN_RMS && clarity > MIN_CLARITY ? hzToMidi(hz, this.a4) : null;

    // Dil vuruşu: şiddet kısa süre çöküp geri gelirse aynı nota yeniden çalınmıştır
    this.peak = Math.max(level, this.peak * 0.99);
    if (this.note !== null && level < this.peak * 0.25) this.dipped = true;

    if (midi === null) {
      if (t - this.lastVoiced > GAP_MS) { this.note = null; this.cand = null; }
      return { note: this.note, cents: null, played: false, held: 0 };
    }
    this.lastVoiced = t;

    const same = this.note !== null && Math.abs(midi - this.note) < 0.65;
    if (same) {
      this.cand = null;
      let played = false;
      if (this.dipped && level > this.peak * 0.55) { this.dipped = false; this.t0 = t; played = true; }
      return { note: this.note, cents: (midi - this.note) * 100, played, held: t - this.t0 };
    }

    const near = Math.round(midi);
    if (this.cand?.note !== near) this.cand = { note: near, t };
    if (t - this.cand.t < STABLE_MS) return { note: this.note, cents: null, played: false, held: 0 };
    this.note = near;
    this.t0 = this.cand.t;
    this.cand = null;
    this.dipped = false;
    this.peak = level;
    return { note: near, cents: (midi - near) * 100, played: true, held: t - this.t0 };
  }
}
