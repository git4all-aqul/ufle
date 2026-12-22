import { mic } from './mic.js';
import { NoteListener } from './listener.js';
import { Tracker, advice } from './tracker.js';
import { noteName, register, octave, midiToHz, FLUTE_LOW, FLUTE_HIGH } from './pitch.js';
import { drawStaff } from './staff.js';
import { TUNES, LEVELS, pickNotes } from './tunes.js';

const $ = (id) => document.getElementById(id);
const text = (id, s) => { if ($(id).textContent !== s) $(id).textContent = s; };
const say = (id, s, cls = '') => { text(id, s); $(id).className = `say ${cls}`; };
const num = (x, d = 0) => x.toFixed(d).replace('.', ',');
const GOOD = 10; // ±sent: akortta sayılan bant
const full = (m) => `${register(m)} ${noteName(m)}`;

/* ---------- kayıtlar ---------- */
const KEY = 'ufle.v1';
const store = { target: 71, a4: 440, debug: false, level: 0, takes: [], days: {}, hunt: {}, tunes: {} };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY))); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const bestOf = (note) => store.takes.reduce((m, t) => (t.note === note && t.ms > m ? t.ms : m), 0);

/* ---------- ana sayfa ---------- */
function paintHome() {
  const ms = store.days[dayKey()] ?? 0, min = Math.floor(ms / 60000);
  text('today', ms < 1000 ? 'Flütünü al, bir ses ver.' : min < 1 ? `Bugün ${Math.round(ms / 1000)} saniye üfledin.` : `Bugün ${min} dakika üfledin.`);
  const best = store.takes.reduce((m, t) => Math.max(m, t.ms), 0);
  text('infoUzun', best ? `En uzunun ${num(best / 1000, 1)} saniye` : 'Tek nefeste ne kadar tutarsın?');
  const h = store.hunt[store.level];
  text('infoAv', h ? `${LEVELS[store.level].name} seviyede en iyin 10'da ${h}` : 'Gördüğün notayı çal');
  const done = TUNES.filter((t) => store.tunes[t.id]).length;
  text('infoEzgi', done ? `${TUNES.length} ezgiden ${done} tanesini çaldın` : 'Nota nota seni beklerim');
  paintFlute();
}

// Flütün yedi perdesi haftanın yedi günü: çalıştığın gün altına döner
function paintFlute() {
  const names = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
  const now = new Date(), today = (now.getDay() + 6) % 7;
  let keys = '', count = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - today + i);
    const on = (store.days[dayKey(d)] ?? 0) >= 1000, x = 128 + i * 34;
    count += on;
    keys += `<circle cx="${x}" cy="30" r="13" fill="${on ? '#ffca6e' : '#141d3f'}" stroke="${on ? '#ffca6e' : i === today ? '#ffca6e' : '#8c98c4'}" stroke-width="${i === today ? 3 : 2}"/>
      <text x="${x}" y="64" class="${i === today ? 'now' : ''}">${names[i]}</text>`;
  }
  $('flute').setAttribute('viewBox', '0 10 370 58');
  $('flute').setAttribute('aria-label', `Bu hafta ${count} gün çalıştın`);
  $('flute').innerHTML = `<g stroke="none"><rect x="0" y="20" width="420" height="20" rx="6" fill="#c9d1e6"/><rect x="0" y="23" width="420" height="4" fill="#fff" opacity=".75"/>
    <rect x="9" y="20" width="4" height="20" fill="#8c98c4"/><rect x="92" y="18" width="9" height="24" rx="2" fill="#dfe5f2"/>
    <ellipse cx="50" cy="29" rx="25" ry="14" fill="#ffca6e"/><ellipse cx="50" cy="28" rx="8" ry="5" fill="#141d3f"/></g>${keys}`;
}

/* ---------- ekranlar ---------- */
const listener = new NoteListener(store.a4);
const TITLES = { dinle: 'Dinle', uzun: 'Uzun ses', av: 'Nota avı', ezgi: 'Ezgi' };
const views = { dinle: { enter: dEnter, frame: dFrame }, uzun: { enter: uEnter, frame: uFrame, leave: () => tracker.finish() }, av: { enter: aEnter, frame: aFrame, leave: () => clearTimeout(hunt?.timer) }, ezgi: { enter: eEnter, frame: eFrame, leave: stopTune } };
let view = null;

async function route() {
  const id = location.hash.slice(1);
  if (view) { views[view].leave?.(); $(view).hidden = true; flushDay(); }
  view = id in views ? id : null;
  $('home').hidden = !!view;
  $('work').hidden = !view;
  scrollTo(0, 0);
  if (!view) { mic.stop(); paintHome(); return; }
  text('title', TITLES[view]);
  views[view].enter();
  await listen();
}

async function listen() {
  const id = view;
  $('notice').hidden = true;
  $(id).hidden = false;
  listener.reset();
  try { await mic.start(); } catch (e) {
    if (view !== id) return;
    pause(e.name === 'NotAllowedError' ? 'Seni duyabilmem için mikrofona izin vermen gerekiyor.' : 'Mikrofonu açamadım. Başka bir uygulama kullanıyor olabilir.');
  }
}

function pause(msg = 'Dinlemeyi durdurdum.') {
  if (!view) return;
  views[view].leave?.();
  flushDay();
  mic.stop();
  $(view).hidden = true;
  text('noticeText', msg);
  $('notice').hidden = false;
  $('ear').style.setProperty('--on', 0);
}

/* ---------- ses akışı ---------- */
let heard = 0, prevT = 0;
function flushDay() {
  if (heard < 300) return;
  store.days[dayKey()] = Math.round((store.days[dayKey()] ?? 0) + heard);
  heard = 0;
  save();
}

mic.onStop = () => pause();
mic.onFrame = (f, t) => {
  if (!view) return;
  const r = listener.push(f, t);
  if (r.cents !== null && !player) heard += Math.min(50, t - prevT);
  prevT = t;
  const ear = $('ear').style;
  ear.setProperty('--on', r.cents !== null ? 1 : 0.35);
  ear.setProperty('--lv', (1 + Math.min(1.6, Math.sqrt(f.level) * 3)).toFixed(2));
  if (store.debug) text('raw', `${f.hz ? num(f.hz, 1) : '–'} Hz, netlik ${num(f.clarity * 100)}, şiddet ${num(20 * Math.log10(f.rms + 1e-6))} dB`);
  if (!player) views[view].frame(r, f, t);
};

/* ---------- Dinle ---------- */
let trail = [], smooth = 0;
function dEnter() {
  trail = []; smooth = 0;
  text('dName', '♪'); text('dReg', '');
  $('dName').parentElement.classList.add('quiet');
  $('dTuner').firstChild.style.opacity = 0;
  say('dSay', 'Bir ses ver');
  drawStaff($('dStaff'), []);
}
function dFrame(r) {
  $('dName').parentElement.classList.toggle('quiet', r.note === null);
  const dot = $('dTuner').firstChild;
  if (r.note === null) { dot.style.opacity = 0; if (trail.length) say('dSay', ''); return; }
  if (r.played) {
    smooth = r.cents;
    trail.push(r.note);
    if (trail.length > 8) trail = trail.slice(-1); // dizek doldu, yeni satır
    text('dName', noteName(r.note)); text('dReg', register(r.note));
    drawStaff($('dStaff'), trail.map((m, i) => ({ m, label: noteName(m), cls: i === trail.length - 1 ? 'now' : '' })));
  }
  if (r.cents === null) return;
  smooth += (r.cents - smooth) * 0.08;
  const ok = Math.abs(smooth) <= GOOD;
  dot.style.opacity = 1;
  dot.style.left = `${50 + Math.max(-48, Math.min(48, smooth))}%`;
  dot.className = ok ? 'ok' : '';
  say('dSay', ok ? 'Tam yerinde' : smooth < 0 ? 'Biraz pes' : 'Biraz tiz', ok ? 'good' : 'off');
}

/* ---------- Uzun ses ---------- */
const tracker = new Tracker({ target: store.target, a4: store.a4, onEnd: uEnd });
let shown = null;
function uEnter() { setTarget(store.target ?? 71); }

function setTarget(m) {
  tracker.finish();
  store.target = m; save();
  tracker.setTarget(m);
  shown = null;
  text('uName', noteName(m)); text('uReg', register(m)); text('uSecs', '0,0');
  say('uSay', 'Derin nefes al ve üfle');
  const best = bestOf(m);
  text('uTip', best ? `Bu notada en uzunun ${num(best / 1000, 1)} saniye.` : '');
  $('prev').disabled = m <= FLUTE_LOW;
  $('next').disabled = m >= FLUTE_HIGH;
  drawRibbon();
}

function uFrame(_, f, t) {
  const s = tracker.push(f, t);
  if (s.state === 'on') {
    if (shown !== tracker.take) { shown = tracker.take; smooth = s.cents ?? 0; text('uTip', ''); }
    text('uSecs', num(s.ms / 1000, 1));
    if (s.cents !== null) smooth += (s.cents - smooth) * 0.06;
    const ok = Math.abs(smooth) <= GOOD;
    say('uSay', ok ? 'Güzel, böyle tut' : smooth < 0 ? 'Biraz pes' : 'Biraz tiz', ok ? 'good' : 'off');
    drawRibbon();
  } else if (s.state === 'octave') say('uSay', octaveHint(s.note, store.target), 'off');
  else if (s.state === 'wrong') say('uSay', `Bu ${noteName(s.note)} sesi`, 'off');
}
const octaveHint = (got, want) => `Nota doğru, daha ${got > want ? 'kalın' : 'ince'} üfle`;

function uEnd(result, take) {
  if (!result) { shown = null; text('uSecs', '0,0'); say('uSay', 'Derin nefes al ve üfle'); drawRibbon(); return; }
  const best = bestOf(result.note);
  store.takes.push({ d: Date.now(), ...result });
  store.takes = store.takes.slice(-1000);
  save();
  shown = take;
  text('uSecs', num(result.ms / 1000, 1));
  const record = best && result.ms > best;
  say('uSay', record ? 'Yeni rekor!' : 'Hazır olunca yeniden üfle', record ? 'good' : '');
  text('uTip', advice(result));
  drawRibbon();
}

const cv = $('ribbon'), g = cv.getContext('2d');
function drawRibbon() {
  const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight, RANGE = 60;
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const y = (c) => h / 2 - (Math.max(-RANGE, Math.min(RANGE, c)) / RANGE) * (h / 2 - 8);
  g.fillStyle = '#212d5c';
  g.fillRect(0, y(GOOD), w, y(-GOOD) - y(GOOD));
  const pts = shown?.points;
  if (!pts || pts.length < 2) return;
  const x = (t) => (t / Math.max(8000, pts[pts.length - 1].t * 1.05)) * w; // 8 sn; uzarsa daralır
  const peak = pts.reduce((m, p) => Math.max(m, p.rms), 0);
  g.lineCap = 'round';
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (b.t - a.t > 80) continue;
    g.strokeStyle = Math.abs(b.cents) <= GOOD ? '#ffca6e' : '#ff9a7b';
    g.lineWidth = 1.5 + 3.5 * Math.sqrt(b.rms / peak);
    g.beginPath(); g.moveTo(x(a.t), y(a.cents)); g.lineTo(x(b.t), y(b.cents)); g.stroke();
  }
}

function openNotes() {
  const names = { 4: 'Kalın', 5: 'Orta', 6: 'İnce', 7: 'En ince' };
  $('grid').replaceChildren();
  let box;
  for (let m = FLUTE_LOW; m <= FLUTE_HIGH; m++) {
    if (m % 12 === 0) {
      const t = document.createElement('h4');
      t.textContent = names[octave(m)];
      box = document.createElement('div');
      $('grid').append(t, box);
    }
    const b = document.createElement('button');
    b.textContent = noteName(m);
    b.setAttribute('aria-label', full(m));
    b.classList.toggle('sel', m === store.target);
    b.onclick = () => { setTarget(m); $('notes').close(); };
    box.append(b);
  }
  $('notes').showModal();
}

/* ---------- Nota avı ---------- */
const HINT_MS = 6000;
let hunt = null;
function aEnter() {
  $('levels').replaceChildren(...LEVELS.map((l, i) => {
    const b = document.createElement('button');
    b.textContent = l.name;
    b.setAttribute('aria-pressed', i === store.level);
    b.onclick = () => { store.level = i; save(); aEnter(); };
    return b;
  }));
  clearTimeout(hunt?.timer);
  hunt = { notes: pickNotes(LEVELS[store.level].notes, 10), i: 0, marks: [], from: null, hinted: false, wait: false };
  $('aAgain').hidden = true;
  $('aDots').hidden = false;
  listener.reset();
  aShow();
}
function aShow(cls = '') {
  const m = hunt.notes[hunt.i];
  drawStaff($('aStaff'), [{ m, cls, label: cls || hunt.hinted ? noteName(m) : '' }], 1);
  $('aStaff').setAttribute('aria-label', full(m));
  $('aDots').replaceChildren(...hunt.notes.map((_, i) => Object.assign(document.createElement('i'), { className: hunt.marks[i] ?? '' })));
  if (!cls) say('aSay', hunt.hinted ? `Bu ${full(m)}` : 'Bu notayı çal');
}
function aFrame(r, _, t) {
  const h = hunt;
  if (h.wait || h.i >= 10) return;
  h.from ??= t;
  const want = h.notes[h.i];
  if (!h.hinted && t - h.from > HINT_MS) { h.hinted = true; aShow(); }
  if (r.note === null || r.held < 120) return;
  if (r.note !== want) {
    say('aSay', (r.note - want) % 12 === 0 ? octaveHint(r.note, want) : `Bu ${noteName(r.note)} sesi`, 'off');
    return;
  }
  h.marks[h.i] = h.hinted ? 'hint' : 'ok';
  h.wait = true;
  aShow('good');
  say('aSay', noteName(want), 'good');
  h.timer = setTimeout(() => {
    h.i++; h.from = null; h.hinted = false; h.wait = false;
    if (h.i < 10) return aShow();
    const ok = h.marks.filter((x) => x === 'ok').length;
    store.hunt[store.level] = Math.max(store.hunt[store.level] ?? 0, ok);
    save();
    say('aSay', ok === 10 ? (store.level < 2 ? `Hepsini bildin. ${LEVELS[store.level + 1].name} seviyeyi dene.` : 'Hepsini bildin!') : `10 notanın ${ok} tanesini ipucusuz buldun.`, 'good');
    $('aAgain').hidden = false;
  }, 650);
}

/* ---------- Ezgi ---------- */
let tune = null, step = 0, player = null, tuneT = 0;
function eEnter() {
  stopTune();
  tune = null;
  $('tune').hidden = true;
  $('tunes').hidden = false;
  $('tunes').replaceChildren(...TUNES.map((t) => {
    const b = document.createElement('button'), s = document.createElement('small');
    s.textContent = store.tunes[t.id] ? `${t.info}, çaldın` : t.info;
    b.append(t.name, s);
    b.onclick = () => { tune = t; text('eName', t.name); $('tunes').hidden = true; $('tune').hidden = false; eReset(); };
    return b;
  }));
}
function eReset() { stopTune(); step = 0; listener.reset(); eShow(); say('eSay', 'İlk notayla başla'); }
function eShow(at = step) {
  const from = Math.floor(Math.min(at, tune.notes.length - 1) / 8) * 8;
  drawStaff($('eStaff'), tune.notes.slice(from, from + 8).map(([m, beats], i) => ({ m, beats, label: noteName(m), cls: at >= tune.notes.length ? 'now' : from + i < at ? 'done' : from + i === at ? 'now' : '' })));
  $('eStaff').setAttribute('aria-label', at < tune.notes.length ? `Sıradaki nota ${full(tune.notes[at][0])}` : 'Ezgi bitti');
  $('eBar').style.width = `${(at / tune.notes.length) * 100}%`;
}
function eFrame(r, _, t) {
  if (!tune || step >= tune.notes.length || r.note === null) return;
  const want = tune.notes[step][0], repeat = step > 0 && tune.notes[step - 1][0] === want;
  if (r.note !== want) {
    // Önceki notanın uzaması yanlış sayılmaz
    if (r.held > 150 && !(step > 0 && r.note === tune.notes[step - 1][0])) say('eSay', (r.note - want) % 12 === 0 ? octaveHint(r.note, want) : `Bu ${noteName(r.note)}, sıradaki ${noteName(want)}`, 'off');
    return;
  }
  // Tekrar eden nota: yeniden dil vur ya da biraz daha tut
  if (!(r.played || (!repeat && r.held > 0) || (repeat && t - tuneT > 1000))) return;
  tuneT = t;
  step++;
  eShow();
  if (step < tune.notes.length) return say('eSay', '');
  store.tunes[tune.id] = (store.tunes[tune.id] ?? 0) + 1;
  save();
  say('eSay', 'Ezgiyi bitirdin!', 'good');
}

function playTune() {
  if (player) { eReset(); return; }
  const ctx = mic.ctx;
  if (!ctx) return;
  const beat = 0.55, out = new GainNode(ctx, { gain: 0.35 });
  out.connect(ctx.destination);
  let at = ctx.currentTime + 0.15;
  const marks = [];
  for (const [m, b] of tune.notes) {
    const len = b * beat, env = new GainNode(ctx, { gain: 0 });
    for (const [k, v] of [[1, 0.7], [2, 0.25], [3, 0.08]]) {
      const o = new OscillatorNode(ctx, { frequency: midiToHz(m, store.a4) * k });
      o.connect(new GainNode(ctx, { gain: v })).connect(env);
      o.start(at); o.stop(at + len);
    }
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(1, at + 0.04);
    env.gain.setValueAtTime(1, at + len - 0.09);
    env.gain.linearRampToValueAtTime(0, at + len - 0.03);
    env.connect(out);
    marks.push(at);
    at += len;
  }
  const end = at + 0.3; // odadaki yankı sayılmasın
  $('ePlay').textContent = 'Durdur';
  say('eSay', 'Önce kulağına yerleşsin');
  let was = -1;
  player = { out, id: setInterval(() => {
    const now = ctx.currentTime, i = marks.findLastIndex ? marks.findLastIndex((x) => x <= now) : marks.filter((x) => x <= now).length - 1;
    if (i !== was && i >= 0) { was = i; eShow(i); }
    if (now > end) eReset();
  }, 40) };
}
function stopTune() {
  if (!player) return;
  clearInterval(player.id);
  player.out.disconnect();
  player = null;
  $('ePlay').textContent = 'Bana çal';
}

/* ---------- ayarlar ve düğmeler ---------- */
function setA4(v) {
  store.a4 = tracker.a4 = listener.a4 = Math.max(435, Math.min(446, v));
  save();
  text('a4', `${store.a4} Hz`);
}
const setDebug = (v) => { store.debug = v; save(); $('raw').hidden = !v; $('debug').checked = v; };

$('settings').onclick = () => $('prefs').showModal();
$('a4down').onclick = () => setA4(store.a4 - 1);
$('a4up').onclick = () => setA4(store.a4 + 1);
$('debug').onchange = (e) => setDebug(e.target.checked);
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
}
$('back').onclick = () => { if (view === 'ezgi' && tune) return eEnter(); location.hash = ''; };
$('retry').onclick = () => { if (view === 'uzun') setTarget(store.target); if (view === 'av') aEnter(); listen(); };
$('uNote').onclick = openNotes;
$('prev').onclick = () => setTarget(store.target - 1);
$('next').onclick = () => setTarget(store.target + 1);
$('aAgain').onclick = aEnter;
$('ePlay').onclick = playTune;
$('eReset').onclick = eReset;
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (!view) paintHome(); });
new ResizeObserver(drawRibbon).observe(cv);

setA4(store.a4);
setDebug(store.debug);
if (location.hash) history.replaceState(null, '', location.pathname); // mikrofon için bir dokunuş gerekir
route();
if ('serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
