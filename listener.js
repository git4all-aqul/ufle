// Sürekli perde akışını tek tek "çalınan nota" olaylarına çevirir.
import { hzToMidi } from './pitch.js';

const STABLE_MS = 80;   // yeni notanın sayılması için gereken süre
const GAP_MS = 45;      // bundan uzun sessizlik: nota bitti
export const MIN_RMS = 0.0007;   // yaklaşık -63 dB; bundan hafif ses duyulmaz
export const MIN_CLARITY = 0.7;  // düşürülürse nefes sesi nota sanılıyor
const HIGH = 89;        // Fa6 ve üstü: titreşim sesi bir an yok edebilir, yalnızca uzun çöküş dil vuruşudur
const QUIET_MS = 28;    // titreşim çukuru en çok ~23 ms, dil vuruşu daha uzun

/** level: son ~10 ms'nin şiddeti. quiet: tampondaki QUIET_MS'lik en sessiz aralığın en yüksek şiddeti. */
export function loudness(buf, sampleRate, quietMs = QUIET_MS) {
  let e = 0;
  for (let i = buf.length - 512; i < buf.length; i++) e += buf[i] * buf[i];
  const size = Math.round(sampleRate * 0.003), need = Math.ceil((quietMs / 1000) * sampleRate / size);
  const parts = [];
  for (let end = buf.length; end >= size; end -= size) {
    let s = 0;
    for (let i = end - size; i < end; i++) s += buf[i] * buf[i];
    parts.push(Math.sqrt(s / size));
  }
  let quiet = Infinity;
  for (let i = 0; i + need <= parts.length; i++) quiet = Math.min(quiet, Math.max(...parts.slice(i, i + need)));
  return { level: Math.sqrt(e / 512), quiet };
}

export class NoteListener {
  constructor(a4 = 440) { this.a4 = a4; this.reset(); }

  reset() { this.note = null; this.cand = null; this.lastVoiced = -1e9; this.peak = 0; this.dipped = false; this.t0 = 0; }

  /**
   * frame: { hz, clarity, rms, level, quiet } (son ikisi loudness'tan)
   * Döner: { note, cents, played, held }. played yalnızca nota yeni çalındığında true olur.
   */
  push({ hz, clarity, rms, level = rms, quiet = level }, t) {
    const midi = hz > 0 && rms > MIN_RMS && clarity > MIN_CLARITY ? hzToMidi(hz, this.a4) : null;

    // Dil vuruşu: şiddet kısa süre çöküp geri gelirse aynı nota yeniden çalınmıştır
    this.peak = Math.max(level, this.peak * 0.99);
    const low = this.note >= HIGH ? quiet : level;
    if (this.note !== null && low < this.peak * 0.25) this.dipped = true;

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
