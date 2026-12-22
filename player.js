// Ezgiyi hoparlörden çalar. iPhone mikrofon açıkken sesi kıstığı için çağıran önce mikrofonu kapatır.
import { midiToHz } from './pitch.js';

let now = null;
const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };

/** notes: [{ m, ms }]. onStep(i) her notada, onEnd() yalnızca sona varınca çağrılır. */
export function playNotes(notes, a4, onStep, onEnd) {
  stopNotes();
  session('playback'); // sessiz anahtarı açıkken de duyulsun
  const ctx = new AudioContext();
  ctx.resume();
  const out = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 6, attack: 0.005, release: 0.15 });
  out.connect(new GainNode(ctx, { gain: 1.25 })).connect(ctx.destination);
  const marks = [];
  let at = ctx.currentTime + 0.2;
  for (const { m, ms } of notes) {
    const len = ms / 1000, env = new GainNode(ctx, { gain: 0 });
    // Telefon hoparlörü kalın sesleri zor verir; üst armonikler duyulmasını sağlar
    for (const [k, v] of [[1, 0.42], [2, 0.26], [3, 0.12], [4, 0.05]]) {
      const o = new OscillatorNode(ctx, { frequency: midiToHz(m, a4) * k });
      o.connect(new GainNode(ctx, { gain: v })).connect(env);
      o.start(at);
      o.stop(at + len);
    }
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(1, at + 0.03);
    env.gain.setValueAtTime(1, at + len - 0.07);
    env.gain.linearRampToValueAtTime(0, at + len - 0.02);
    env.connect(out);
    marks.push(at);
    at += len;
  }
  let i = -1;
  now = { ctx, out, id: setInterval(() => {
    const t = ctx.currentTime;
    let k = i;
    while (k + 1 < marks.length && marks[k + 1] <= t) k++;
    if (k !== i) onStep((i = k));
    if (t > at + 0.1) { stopNotes(); onEnd(); }
  }, 40) };
  return ctx;
}

export const isPlaying = () => !!now;
export function stopNotes() {
  if (!now) return;
  clearInterval(now.id);
  now.ctx.close();
  now = null;
  session('auto');
}
