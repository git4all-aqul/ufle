// Sürekli perde akışını tek tek "çalınan nota" olaylarına çevirir.
import { hzToMidi } from './pitch.js';

const STABLE_MS = 80;   // yeni notanın sayılması için gereken süre
const GAP_MS = 45;      // bundan uzun sessizlik: nota bitti
export const MIN_RMS = 0.0007;   // yaklaşık -63 dB; bundan hafif ses duyulmaz
export const MIN_CLARITY = 0.7;  // düşürülürse nefes sesi nota sanılıyor
export const PAY = 0.523;  // sıradaki nota belliyse perdenin sapabileceği yarım ses: Si4 için 480-509 Hz
const TITREK_MS = 40;   // perde bir an bandın dışına kaçarsa sayım baştan başlamaz
const HIGH = 89;        // Fa6 ve üstü: titreşim sesi bir an yok edebilir, yalnızca uzun çöküş dil vuruşudur
const QUIET_MS = 28;    // titreşim çukuru en çok ~23 ms, dil vuruşu daha uzun

const DIP_MS = 9;       // yumuşak dil vuruşu bu kadar kısa olabilir (dil.js)

/** level: son ~10 ms'nin şiddeti. quiet: tampondaki QUIET_MS'lik en sessiz aralığın en yüksek şiddeti. dip: DIP_MS'lik olanınki */
export function loudness(buf, sampleRate) {
  let e = 0;
  for (let i = buf.length - 512; i < buf.length; i++) e += buf[i] * buf[i];
  const size = Math.round(sampleRate * 0.003);
  const parts = [];
  for (let end = buf.length; end >= size; end -= size) {
    let s = 0;
    for (let i = end - size; i < end; i++) s += buf[i] * buf[i];
    parts.push(Math.sqrt(s / size));
  }
  const enSessiz = (ms) => {
    const need = Math.ceil((ms / 1000) * sampleRate / size);
    let quiet = Infinity;
    for (let i = 0; i + need <= parts.length; i++) quiet = Math.min(quiet, Math.max(...parts.slice(i, i + need)));
    return quiet;
  };
  return { level: Math.sqrt(e / 512), quiet: enSessiz(QUIET_MS), dip: enSessiz(DIP_MS) };
}

export class NoteListener {
  constructor(a4 = 440) { this.a4 = a4; this.reset(); }

  reset() { this.note = null; this.cand = null; this.lastVoiced = -1e9; this.peak = 0; this.dipped = false; this.t0 = 0; this.ref = 0; this.sayilan = null; }

  /**
   * frame: { hz, clarity, rms, level, quiet } (son ikisi loudness'tan)
   * want: çalınması beklenen nota (varsa). Ona PAY kadar yakın ses o nota sayılır, en yakın notaya yuvarlanmaz.
   * Döner: { note, cents, played, held }. played yalnızca nota yeni çalındığında true olur.
   */
  push({ hz, clarity, rms, level = rms, quiet = level }, t, want = null) {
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

    const beklenen = want !== null && Math.abs(midi - want) <= PAY;
    // Hep tiz ya da pes çalanda yarım ses yandaki nota öncekine de yakın durur: ses, sayılmış önceki notanın gerçek perdesinden ayrıldıysa yeni notadır.
    // Önceki nota sayılmamışsa, yani bu nota bir an komşusu sanıldıysa, ya da dil vurulduysa banda girmesi yeter
    const gecti = beklenen && this.note !== null && this.note !== want && (this.dipped || this.note !== this.sayilan || Math.abs(midi - want) < Math.abs(this.ref - want) - 0.5);
    const same = this.note !== null && Math.abs(midi - this.note) < 0.65 && !gecti;
    if (same) {
      if (t - (this.cand?.son ?? -1e9) > TITREK_MS) this.cand = null;
      this.ref += (midi - this.ref) * 0.15;
      let played = false;
      if (this.dipped && level > this.peak * 0.55) { this.dipped = false; this.t0 = t; played = true; }
      return { note: this.note, cents: (midi - this.note) * 100, played, held: t - this.t0 };
    }

    const near = beklenen ? want : Math.round(midi);
    if (this.cand?.note !== near && !(this.cand?.note === want && t - this.cand.son <= TITREK_MS)) this.cand = { note: near, t };
    if (this.cand.note === near) this.cand.son = t;
    else return { note: this.note, cents: null, played: false, held: 0 };
    if (t - this.cand.t < STABLE_MS) return { note: this.note, cents: null, played: false, held: 0 };
    this.note = near;
    if (near === want) this.sayilan = near;
    this.t0 = this.cand.t;
    this.ref = midi;
    this.cand = null;
    this.dipped = false;
    this.peak = level;
    return { note: near, cents: (midi - near) * 100, played: true, held: t - this.t0 };
  }
}
