// Ezgiyi WAV'a çevirip <audio> ile, yani telefonun müzik kanalından çalar.
// Web Audio, iPhone'da mikrofon kullanıldıktan sonra kısık kalabiliyor.
import { midiToHz } from './pitch.js';

const RATE = 22050, LEAD_S = 0.35; // baştaki sessizlik: kanal değişirken ilk nota kaybolmasın
let now = null;
const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };

/** Notaları tek seferde hesaplar; dokunuş anında çalabilmek için eşzamanlıdır. */
export function render(notes, a4, lead = LEAD_S) {
  const total = lead + notes.reduce((s, n) => s + n.ms / 1000, 0) + 0.1;
  const pcm = new Int16Array(Math.ceil(total * RATE)), marks = [];
  let at = lead;
  for (const { m, ms } of notes) {
    marks.push(at);
    const len = ms / 1000, w = (2 * Math.PI * midiToHz(m, a4)) / RATE, from = Math.floor(at * RATE), n = Math.floor((len - 0.025) * RATE);
    // Telefon hoparlörünün güçlü olduğu 1-3 kHz'e enerji ver
    const amp = [1, 0.8, 0.6, 0.4, 0.22].map((a, k) => (w * (k + 1) < 2.6 ? a : 0));
    for (let i = 0; i < n; i++) {
      const env = Math.min(1, i / (0.02 * RATE), (n - i) / (0.05 * RATE));
      let s = 0;
      for (let k = 0; k < 5; k++) if (amp[k]) s += amp[k] * Math.sin(w * (k + 1) * i + k * 1.7);
      pcm[from + i] = Math.tanh(s * 1.3) * env * 32000;
    }
    at += len;
  }
  return { pcm, marks };
}

function wav(pcm) {
  const v = new DataView(new ArrayBuffer(44)), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + pcm.byteLength, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, pcm.byteLength, true);
  return new Blob([v, pcm], { type: 'audio/wav' });
}

/** notes: [{ m, ms }]. onStep(i) her notada, onEnd() sona varınca ya da çalınamazsa çağrılır. */
export function playNotes(notes, a4, onStep, onEnd, lead) {
  stopNotes();
  session('playback'); // sessiz anahtarı açıkken de duyulsun
  const { pcm, marks } = render(notes, a4, lead), url = URL.createObjectURL(wav(pcm)), el = new Audio(url);
  el.volume = 1;
  let i = -1;
  const me = (now = { el, url, id: setInterval(() => {
    let k = i;
    while (k + 1 < marks.length && marks[k + 1] <= el.currentTime) k++;
    if (k !== i) onStep((i = k));
  }, 40) });
  const done = () => { if (now === me) { stopNotes(); onEnd(); } };
  el.onended = el.onerror = done;
  el.play().catch(done);
}

export const isPlaying = () => !!now;
export function stopNotes() {
  if (!now) return;
  const { el, url, id } = now;
  now = null;
  clearInterval(id);
  el.onended = el.onerror = null;
  el.pause();
  el.removeAttribute('src');
  URL.revokeObjectURL(url);
  session('auto');
}
