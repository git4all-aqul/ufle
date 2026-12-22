// Mikrofonu açar, her karede perdeyi ölçüp onFrame'e verir.
import { detectPitch, bufferNeeded } from './pitch.js';

let audio = null;
export const mic = { onFrame: () => {}, onStop: () => {}, get on() { return !!audio; }, get ctx() { return audio?.ctx; }, start, stop };

let token = 0;
async function start() {
  if (audio) return true;
  const mine = ++token;
  let ctx, stream;
  try {
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
    });
    if (mine !== token) throw new DOMException('', 'AbortError'); // izin beklerken ekrandan çıkıldı
    // iPhone mikrofon açılınca örnekleme hızını değiştirebilir: bağlamı izinden sonra kur
    ctx = new AudioContext();
    await ctx.resume();
    if (mine !== token) throw new DOMException('', 'AbortError');
    const step = Math.max(1, Math.round(ctx.sampleRate / 48000)); // 96 kHz mikrofonlar için
    const raw = new Float32Array(step > 1 ? 8192 : 4096);
    const analyser = new AnalyserNode(ctx, { fftSize: raw.length });
    const source = ctx.createMediaStreamSource(stream);
    // Bazı WebKit sürümleri çıkışa bağlı olmayan düğümü işlemez; sesi kısık bağla
    source.connect(analyser).connect(new GainNode(ctx, { gain: 0 })).connect(ctx.destination);
    const rate = ctx.sampleRate / step;
    const buf = new Float32Array(Math.min(Math.floor(raw.length / step), bufferNeeded(rate)));
    audio = { ctx, stream, source, analyser, raw, buf, step, rate };
    // Telefon çalması, Siri vb. sesi keserse temiz biçimde dur
    const cut = () => { if (audio?.ctx === ctx) { stop(); mic.onStop(); } };
    stream.getAudioTracks()[0].addEventListener('ended', cut);
    ctx.onstatechange = () => { if (ctx.state !== 'running') cut(); };
    navigator.wakeLock?.request('screen').then((l) => (audio ? (audio.lock = l) : l.release())).catch(() => {});
    requestAnimationFrame(frame);
    return true;
  } catch (e) {
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close();
    if (e.name === 'AbortError' && mine !== token) return false;
    throw e;
  }
}

function stop() {
  token++;
  if (!audio) return;
  const a = audio;
  audio = null;
  a.stream.getTracks().forEach((t) => t.stop());
  a.lock?.release().catch(() => {});
  a.ctx.close();
  try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch {}
}

let last = 0;
function frame(now) {
  if (!audio) return;
  requestAnimationFrame(frame);
  if (now - last < 14) return; // 120 Hz ekranlarda gereksiz hesap yapma
  last = now;
  const { analyser, raw, buf, step, rate } = audio;
  analyser.getFloatTimeDomainData(raw);
  const from = raw.length - buf.length * step;
  for (let i = 0; i < buf.length; i++) {
    let s = 0;
    for (let k = 0; k < step; k++) s += raw[from + i * step + k];
    buf[i] = s / step;
  }
  let e = 0;
  for (let i = buf.length - 512; i < buf.length; i++) e += buf[i] * buf[i];
  mic.onFrame({ ...detectPitch(buf, rate), level: Math.sqrt(e / 512) }, now);
}
