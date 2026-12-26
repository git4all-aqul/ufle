// Perde algılama (YIN). Tarayıcıya bağlı değil; Node'da test edilir.
export const FLUTE_LOW = 60;   // Do4 (MIDI)
export const FLUTE_HIGH = 96;  // Do7

const MIN_HZ = 225, MAX_HZ = 2400;
const INTEGRATION = 1600; // 48 kHz'de ~33 ms

/** Gerekli örnek sayısı: buf en az bu kadar uzun olmalı. */
export const bufferNeeded = (sampleRate) => INTEGRATION + Math.ceil(sampleRate / MIN_HZ) * 2 + 2;

let diff = new Float64Array(0), norm = new Float64Array(0);

/** Tamponun sonundaki sesi inceler. { hz, clarity 0..1, rms }; ses yoksa hz = 0. */
export function detectPitch(buf, sampleRate) {
  const maxLag = Math.ceil(sampleRate / MIN_HZ);
  const minLag = Math.floor(sampleRate / MAX_HZ);
  const lags = maxLag * 2 + 1; // iki kat gecikme, ince seslerde hassasiyet için
  const start = buf.length - INTEGRATION - lags;
  if (start < 0) throw new Error('Tampon kısa');

  let energy = 0;
  for (let i = start; i < buf.length; i++) energy += buf[i] * buf[i];
  const rms = Math.sqrt(energy / (buf.length - start));
  if (rms < 1e-4) return { hz: 0, clarity: 0, rms };

  if (diff.length !== lags) { diff = new Float64Array(lags); norm = new Float64Array(lags); }
  diff[0] = 0; norm[0] = 1;
  let sum = 0;
  for (let lag = 1; lag < lags; lag++) {
    let s = 0;
    for (let i = start, e = start + INTEGRATION; i < e; i++) {
      const d = buf[i] - buf[i + lag];
      s += d * d;
    }
    diff[lag] = s;
    sum += s;
    norm[lag] = sum > 0 ? (s * lag) / sum : 1;
  }

  let best = 1;
  for (let lag = minLag; lag <= maxLag; lag++) if (norm[lag] < best) best = norm[lag];
  if (best > 0.4) return { hz: 0, clarity: 1 - best, rms };

  // En derin çukura yakın ilk çukur: oktav hatasını önler, nefes gürültüsüne dayanır.
  const limit = best + 0.07;
  let lag = 0;
  for (let l = Math.max(2, minLag); l <= maxLag; l++) {
    if (norm[l] <= limit && norm[l] <= norm[l - 1] && norm[l] <= norm[l + 1]) { lag = l; break; }
  }
  if (!lag) return { hz: 0, clarity: 1 - best, rms };

  // Periyodu, sığan en büyük katına kadar adım adım inceltir.
  let period = vertex(lag);
  for (let k = 2; period * k < lags - 3; k++) {
    let c = Math.round(period * k);
    while (c > 1 && diff[c - 1] < diff[c]) c--;
    while (c < lags - 2 && diff[c + 1] < diff[c]) c++;
    if (Math.abs(c / k - period) > period * 0.03) break;
    period = vertex(c) / k;
  }
  return { hz: sampleRate / period, clarity: 1 - best, rms };
}

function vertex(i) {
  const a = diff[i - 1], b = diff[i], c = diff[i + 1];
  const den = a - 2 * b + c;
  return den > 0 ? i + (a - c) / (2 * den) : i;
}

export const hzToMidi = (hz, a4 = 440) => 69 + 12 * Math.log2(hz / a4);
export const midiToHz = (m, a4 = 440) => a4 * 2 ** ((m - 69) / 12);

const NAMES = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
/** Bemol yerine diyez yazılan ad. diyez: hangi sesler (0-11) */
export const notaAdi = (m, diyez) => (diyez?.includes(m % 12) ? { 3: 'Re♯', 8: 'Sol♯', 10: 'La♯' }[m % 12] : noteName(m));
export const noteName = (m) => NAMES[((m % 12) + 12) % 12];
export const octave = (m) => Math.floor(m / 12) - 1;
export const fullName = (m) => noteName(m) + octave(m);
/** Flütün oktavı: Do4'ten başlayan 1. oktav */
export const oktavAdi = (m) => `${octave(m) - 3}. oktav`;
