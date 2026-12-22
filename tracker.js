// Kare kare gelen perde bilgisinden "uzun ses" denemelerini çıkarır.
import { hzToMidi } from './pitch.js';
import { MIN_RMS, MIN_CLARITY } from './listener.js';

const ONSET_MS = 120;   // nota bu kadar sürerse deneme başlar
const GAP_MS = 220;     // ses bu kadar kesilirse deneme biter
const ATTACK_MS = 150;  // değerlendirmeye katılmayan giriş kısmı
const TAIL_MS = 100;    // ve bitiş kısmı
const MIN_TAKE_MS = 700;

export class Tracker {
  constructor({ target = null, a4 = 440, onEnd = () => {} } = {}) {
    Object.assign(this, { target, a4, onEnd });
    this.reset();
  }

  reset() { this.take = null; this.cand = null; }

  setTarget(target) { this.reset(); this.target = target; }

  /** Dönen durum: silent | wrong | octave | on */
  push({ hz, clarity, rms }, t) {
    const voiced = hz > 0 && rms > MIN_RMS && clarity > MIN_CLARITY;
    const midi = voiced ? hzToMidi(hz, this.a4) : null;

    if (this.take) {
      const cents = voiced ? (midi - this.take.note) * 100 : null;
      if (voiced && Math.abs(cents) < 80) {
        this.take.points.push({ t: t - this.take.t0, cents, rms });
        this.take.last = t;
        return { state: 'on', note: this.take.note, cents, ms: t - this.take.t0 };
      }
      if (t - this.take.last <= GAP_MS) {
        return { state: 'on', note: this.take.note, cents: null, ms: this.take.last - this.take.t0 };
      }
      this.finish();
    }

    if (!voiced) {
      if (this.cand && t - this.cand.last > 60) this.cand = null;
      return { state: 'silent' };
    }

    const note = this.target !== null && Math.abs(midi - this.target) < 0.6 ? this.target : Math.round(midi);
    if (!this.cand || this.cand.note !== note) this.cand = { note, t0: t, points: [] };
    const cents = (midi - note) * 100;
    this.cand.last = t;
    this.cand.points.push({ t: t - this.cand.t0, cents, rms });
    if (t - this.cand.t0 < ONSET_MS) return { state: 'silent' };

    if (this.target !== null && note !== this.target) {
      this.cand.points.length = 0;
      return { state: (note - this.target) % 12 === 0 ? 'octave' : 'wrong', note, cents };
    }
    this.take = { ...this.cand };
    this.cand = null;
    return { state: 'on', note, cents, ms: t - this.take.t0 };
  }

  finish() {
    const take = this.take;
    this.reset();
    if (!take) return;
    const ms = take.last - take.t0;
    if (ms < MIN_TAKE_MS) return this.onEnd(null, take);
    this.onEnd({ note: take.note, ms, ...measure(take.points, ms) }, take);
  }
}

export function measure(points, ms) {
  const body = points.filter((p) => p.t >= ATTACK_MS && p.t <= ms - TAIL_MS);
  const c = (body.length > 4 ? body : points).map((p) => p.cents);
  const mean = avg(c);
  const spread = Math.sqrt(avg(c.map((x) => (x - mean) ** 2)));
  const q = Math.max(1, Math.floor(c.length / 4));
  return { mean, spread, drift: avg(c.slice(-q)) - avg(c.slice(0, q)) };
}
const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/** Denemeyi tek cümlede özetler. En belirgin sorunu söyler. */
export function advice({ ms, mean, spread, drift }) {
  const r = Math.round;
  if (ms < 3000) return 'Kısa kaldı. Daha derin nefes al, daha az havayla üfle.';
  if (drift < -15) return `Sona doğru ${r(-drift)} sent pesleşti. Nefes azalırken karnınla desteği sürdür.`;
  if (drift > 15) return `Sona doğru ${r(drift)} sent tizleşti. Dudaklarını sıkmamaya çalış.`;
  if (spread > 12) return 'Ses dalgalandı. Havayı ince ve eşit bir akış gibi düşün.';
  if (mean < -12) return `Ses düzgün ama ${r(-mean)} sent pes. Hava akışını biraz yukarı yönelt.`;
  if (mean > 12) return `Ses düzgün ama ${r(mean)} sent tiz. Hava akışını biraz aşağı yönelt.`;
  return ms < 8000 ? 'Temiz ve sabit. Şimdi aynısını daha uzun tut.' : 'Uzun, temiz ve sabit bir ses.';
}
