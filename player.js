// Ezgiyi WAV'a çevirip <audio> ile, yani telefonun müzik kanalından çalar.
// Web Audio, iPhone'da mikrofon kullanıldıktan sonra kısık kalabiliyor.
import { midiToHz, FLUTE_LOW, FLUTE_HIGH } from './pitch.js';

const RATE = 44100, LEAD_S = 0.35; // baştaki sessizlik: kanal değişirken ilk nota kaybolmasın
let now = null;
const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };

// Gerçek flüt kayıtları (MIDI numarası = dosya adı). Aradaki notalar en yakın kayıttan kaydırılır.
const NOTES = [60, 64, 69, 72, 76, 81, 84, 88, 93, 96];
export const bank = new Map();
let loading = null;
export function loadFlute() {
  return (loading ??= Promise.all(NOTES.map(async (m) => {
    const data = await (await fetch(`flute/${m}.mp3`)).arrayBuffer();
    const ctx = new OfflineAudioContext(1, 1, RATE);
    const x = (await ctx.decodeAudioData(data)).getChannelData(0);
    let from = 0;
    while (from < x.length && Math.abs(x[from]) < 0.004) from++; // mp3'ün baştaki boşluğu
    bank.set(m, x.slice(from));
  })).catch(() => { loading = null; }));
}

/** Notaları tek seferde hesaplar; dokunuş anında çalabilmek için eşzamanlıdır. */
export function render(notes, a4, lead = LEAD_S) {
  const total = lead + notes.reduce((s, n) => s + (n.ms + (n.es ?? 0)) / 1000, 0) + 0.7;
  const mix = new Float32Array(Math.ceil(total * RATE)), marks = [];
  let at = lead, prev = null;
  for (const { m, ms, es = 0 } of notes) {
    marks.push(at);
    const len = ms / 1000, slur = prev !== null && prev !== m; // aynı nota yeniden dillenir, farklı nota bağlanır
    if (bank.size === NOTES.length) flute(mix, at, len, m, a4, slur);
    else synth(mix, at, len, m, a4);
    at += len + es / 1000;
    prev = es ? null : m;
  }
  room(mix);
  const pcm = new Int16Array(mix.length);
  for (let i = 0; i < mix.length; i++) pcm[i] = Math.tanh(mix[i] * 2.6) * 32000;
  return { pcm, marks };
}

function flute(mix, at, len, m, a4, slur) {
  const near = NOTES.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a)), x = bank.get(near);
  const rate = (2 ** ((m - near) / 12) * a4) / 440;
  const skip = slur ? 0.05 * RATE : 0, up = (slur ? 0.03 : 0.008) * RATE, down = 0.07 * RATE;
  const from = Math.floor(at * RATE), n = Math.floor((len + (len > 0.3 ? 0.03 : 0.01)) * RATE);
  for (let i = 0; i < n && from + i < mix.length; i++) {
    const p = skip + i * rate, k = p | 0, f = p - k;
    if (k + 2 >= x.length) break;
    // Kübik ara değer: kaydırılan notada cızırtı olmasın
    const a = x[k - 1] ?? 0, b = x[k], c = x[k + 1], d = x[k + 2];
    const v = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
    mix[from + i] += v * Math.min(1, i / up, (n - i) / down);
  }
}

// Kayıtlar henüz inmediyse yedek ses
function synth(mix, at, len, m, a4) {
  const w = (2 * Math.PI * midiToHz(m, a4)) / RATE, from = Math.floor(at * RATE), n = Math.floor((len - 0.025) * RATE);
  for (let i = 0; i < n; i++) mix[from + i] += 0.2 * (Math.sin(w * i) + 0.5 * Math.sin(2 * w * i) + 0.2 * Math.sin(3 * w * i)) * Math.min(1, i / (0.02 * RATE), (n - i) / (0.05 * RATE));
}

// Küçük oda yankısı
function room(mix) {
  const wet = new Float32Array(mix.length);
  for (const [ms, g] of [[29.7, 0.72], [37.1, 0.7], [41.1, 0.68], [43.7, 0.66]]) {
    const buf = new Float32Array(Math.round((ms / 1000) * RATE));
    let lp = 0;
    for (let i = 0, p = 0; i < mix.length; i++) {
      const y = buf[p];
      lp += (y - lp) * 0.45;
      buf[p] = mix[i] + lp * g;
      wet[i] += y;
      if (++p === buf.length) p = 0;
    }
  }
  for (let i = 0; i < mix.length; i++) mix[i] += wet[i] * 0.07;
}

function wav(pcm) {
  const v = new DataView(new ArrayBuffer(44)), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + pcm.byteLength, true); str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, pcm.byteLength, true);
  return new Blob([v, pcm], { type: 'audio/wav' });
}

/** notes: [{ m, ms, es? (ardındaki sessizlik, ms) }]. onStep(i) her notada, onEnd() sona varınca ya da çalınamazsa çağrılır. */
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

/* Klavye tuşları. Peş peşe basınca gecikmesin: notanın sesi bir kez hesaplanır, basılanın komşuları önden yüklenir
   ve ses kanalı iki tuş arasında kapanıp açılmaz. Telefon çok sayıda <audio> taşıyamaz, en çok KOMSU * 2 + 1 tane açık durur. */
const KOMSU = 4;
const sesler = new Map(), acik = new Map(); // nota -> dosya adresi, nota -> <audio>
let calan = null, imza = '', isit = 0;
function tusSesi(m, a4, ms) {
  if (!sesler.has(m)) sesler.set(m, URL.createObjectURL(wav(render([{ m, ms }], a4, 0.01).pcm)));
  if (!acik.has(m)) {
    const el = new Audio(sesler.get(m));
    el.preload = 'auto';
    el.load();
    acik.set(m, el);
  }
  return acik.get(m);
}
function kapat(el) { el.pause(); el.removeAttribute('src'); }

/** Tuşun notasını hemen çalar; önceki tuşun sesi kesilir */
export function playKey(m, a4, ms) {
  if (now) stopNotes();
  const yeni = `${a4} ${ms} ${bank.size === NOTES.length}`; // akort, süre ya da kayıtlar değiştiyse eskiler geçersiz
  if (yeni !== imza) {
    tuslariBirak();
    for (const url of sesler.values()) URL.revokeObjectURL(url);
    sesler.clear();
    imza = yeni;
  }
  if (!calan) session('playback'); // sessiz anahtarı açıkken de duyulsun
  else calan.pause();
  calan = tusSesi(m, a4, ms);
  calan.currentTime = 0;
  calan.play().catch(() => {});
  clearTimeout(isit);
  isit = setTimeout(() => komsular(m, a4, ms, 1), 30);
}
/** Yakındaki notaları sırayla hazırlar; her adım kısa sürer ki dokunuşu bekletmesin */
function komsular(m, a4, ms, k) {
  if (k > KOMSU) return;
  for (const [n, el] of acik) if (Math.abs(n - m) > KOMSU && el !== calan) { kapat(el); acik.delete(n); }
  for (const n of [m + k, m - k]) if (n >= FLUTE_LOW && n <= FLUTE_HIGH) tusSesi(n, a4, ms);
  isit = setTimeout(() => komsular(m, a4, ms, k + 1), 10);
}
function tuslariBirak() {
  clearTimeout(isit);
  for (const el of acik.values()) kapat(el);
  acik.clear();
  if (calan) session('auto');
  calan = null;
}

export const isPlaying = () => !!now;
export function stopNotes() {
  tuslariBirak();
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
