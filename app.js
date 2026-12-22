import { mic } from './mic.js';
import { playNotes, stopNotes, isPlaying, loadFlute } from './player.js';
import { NoteListener } from './listener.js';
import { Tracker, advice } from './tracker.js';
import { noteName, fullName, midiToHz, register, octave, FLUTE_LOW, FLUTE_HIGH } from './pitch.js';
import { drawStaff } from './staff.js';
import { pressed, fingers } from './fingering.js';
import { fluteChart, TILES, COVERS, MIC } from './art.js';
import { afis } from './resim.js';
import { HEDEFLER, gunAnahtari as dayKey, hafta, seri, ay, sure } from './takip.js';
import { TUNES, LEVELS, pickNotes } from './tunes.js';

const $ = (id) => document.getElementById(id);
const text = (id, s) => { if ($(id).textContent !== s) $(id).textContent = s; };
const say = (id, s, cls = '') => { text(id, s); $(id).className = `say ${cls}`; };
const num = (x, d = 0) => x.toFixed(d).replace('.', ',');
const GOOD = 10; // ±sent: akortta sayılan bant
const full = (m) => `${register(m)} ${noteName(m)}`;

/* ---------- kayıtlar ---------- */
const KEY = 'ufle.v1';
const store = { target: 71, a4: 440, debug: false, level: 0, takes: [], days: {}, hunt: {}, tunes: {}, songs: {}, lens: {}, hat: true, finger: 71, goal: 5 };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY))); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const bestOf = (note) => store.takes.reduce((m, t) => (t.note === note && t.ms > m ? t.ms : m), 0);

/* ---------- ana sayfa ---------- */
const KISA = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
const GUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const bugunMs = () => store.days[dayKey()] ?? 0;
const kalan = () => Math.ceil(store.goal - bugunMs() / 60000); // hedefe kalan dakika
const doluluk = (g) => (g.oran >= 1 ? 'hedef tamam' : g.on ? 'çalıştın' : g.gelecek ? '' : g.bugun ? 'bugün' : 'boş');

function paintHome() {
  const ms = bugunMs(), h = hafta(store.days, store.goal);
  $('scene').innerHTML = afis(store.hat);
  $('today').innerHTML = ms < 1000 ? 'Bugün bir <b>üfle</b>' : `Bugün ${sure(ms)} <b>üfle</b>din`;
  $('today').classList.toggle('sigdir', ms >= 3600000); // saatli yazı uzun
  text('goalLeft', kalan() <= 0 ? 'Hedef tamam' : `Hedef ${store.goal} dk`);
  $('days').replaceChildren(...h.map((g, i) => {
    const li = document.createElement('li');
    li.className = `${g.bugun ? 'bugun' : ''} ${g.gelecek ? 'gelecek' : ''} ${g.oran >= 1 ? 'tam' : ''}`;
    li.style.setProperty('--p', g.on ? Math.max(0.12, g.oran) : 0);
    li.textContent = KISA[i];
    li.setAttribute('aria-label', `${GUN[i]} ${doluluk(g)}`);
    return li;
  }));
}

/* ---------- Çalışma takibi ---------- */
let calAt = null;
function tEnter() {
  const now = new Date();
  calAt = new Date(now.getFullYear(), now.getMonth(), 1);
  tShow();
}
function tShow() {
  const ms = bugunMs(), left = kalan(), n = seri(store.days), now = new Date();
  const p = Math.min(1, ms / (store.goal * 60000));
  $('tArc').style.strokeDasharray = `${p * 100} 100`;
  $('tArc').style.opacity = p ? 1 : 0;
  $('tRing').classList.toggle('tam', p >= 1);
  text('tMin', ms && ms < 60000 ? sure(ms) : String(Math.floor(ms / 60000)));
  text('tOf', `/ ${store.goal} dakika`);
  say('tSay', left <= 0 ? 'Bugünkü hedef tamam, eline sağlık!' : ms < 1000 ? (n ? `${n} günlük serin seni bekliyor` : 'Bir iki dakika bile yeter') : `Hedefe ${left} dakika kaldı`, left <= 0 ? 'good' : '');
  text('tStreak', `${n} gün`);
  text('tMonthName', 'Bu ay');
  text('tMonth', `${ay(store.days, store.goal, now.getFullYear(), now.getMonth()).filter((g) => g?.on).length} gün`);
  text('tAll', sure(Object.values(store.days).reduce((a, b) => a + b, 0)));
  text('goal', `${store.goal} dk`);
  const at = HEDEFLER.indexOf(store.goal);
  $('goalDown').disabled = at === 0;
  $('goalUp').disabled = at === HEDEFLER.length - 1;
  text('calName', calAt.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }));
  $('calNext').disabled = calAt.getFullYear() === now.getFullYear() && calAt.getMonth() === now.getMonth();
  const kutu = (etiket, sinif, ad) => { const e = document.createElement('span'); e.textContent = etiket; e.className = sinif; if (ad) { e.setAttribute('role', 'img'); e.setAttribute('aria-label', ad); } return e; };
  $('calDays').replaceChildren(...KISA.map((g) => kutu(g, 'ad')), ...ay(store.days, store.goal, calAt.getFullYear(), calAt.getMonth()).map((g) => {
    if (!g) return kutu('', '');
    const e = kutu(g.d.getDate(), `${g.oran >= 1 ? 'tam' : g.on ? 'az' : ''} ${g.bugun ? 'bugun' : ''} ${g.gelecek ? 'gelecek' : ''}`, `${g.d.getDate()} ${doluluk(g)}`);
    return e;
  }));
}
function setGoal(d) { store.goal = HEDEFLER[Math.max(0, Math.min(HEDEFLER.length - 1, HEDEFLER.indexOf(store.goal) + d))]; save(); tShow(); }

/* ---------- ekranlar ---------- */
const listener = new NoteListener(store.a4);
const TITLES = { dinle: 'Dinle', uzun: 'Üfle', av: 'Nota avı', parmak: 'Parmaklar', ezgi: 'Defterim', takip: 'Çalışma' };
const views = { dinle: { enter: dEnter, frame: dFrame }, uzun: { enter: uEnter, frame: uFrame, leave: () => tracker.finish() }, av: { enter: aEnter, frame: aFrame, leave: () => clearTimeout(hunt?.timer) }, parmak: { enter: pEnter, leave: stopNotes }, takip: { enter: tEnter }, ezgi: { enter: eEnter, frame: eFrame, leave: eSilence } };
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
  if (view !== 'parmak' && view !== 'takip') return listen();
  // Burada dinlemez, yalnızca gösterir ve çalar
  $('notice').hidden = true;
  $(view).hidden = false;
  $('ear').style.setProperty('--on', 0);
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
  if ($('notes').open) $('notes').close();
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
  if (r.cents !== null) heard += Math.min(50, t - prevT);
  prevT = t;
  const ear = $('ear').style;
  ear.setProperty('--on', r.cents !== null ? 1 : 0.35);
  ear.setProperty('--lv', (1 + Math.min(1.6, Math.sqrt(f.level) * 3)).toFixed(2));
  if (store.debug) text('raw', `${f.hz ? num(f.hz, 1) : '–'} Hz, netlik ${num(f.clarity * 100)}, şiddet ${num(20 * Math.log10(f.rms + 1e-6))} dB`);
  views[view].frame(r, f, t);
};

/* ---------- Dinle ---------- */
let trail = [], smooth = 0, hzAt = 0;
function dEnter() {
  trail = []; smooth = 0;
  text('dName', ''); text('dHz', '');
  $('dinle').classList.add('idle');
  $('dName').parentElement.classList.add('quiet');
  $('dName').parentElement.classList.remove('good');
  $('dTuner').firstChild.style.opacity = 0;
  say('dSay', 'Bir ses ver');
  drawStaff($('dStaff'), []);
}
function dFrame(r, _, t) {
  const disc = $('dName').parentElement.classList;
  disc.toggle('quiet', r.note === null);
  if (r.note === null) disc.remove('good');
  const dot = $('dTuner').firstChild;
  if (r.note === null) { dot.style.opacity = 0; if (trail.length) say('dSay', ''); return; }
  if (r.played) {
    smooth = r.cents; hzAt = 0;
    $('dinle').classList.remove('idle');
    trail.push(r.note);
    if (trail.length > 8) trail = trail.slice(-1); // dizek doldu, yeni satır
    text('dName', fullName(r.note));
    drawStaff($('dStaff'), trail.map((m, i) => ({ m, label: noteName(m), cls: i === trail.length - 1 ? 'now' : '' })));
  }
  if (r.cents === null) return;
  smooth += (r.cents - smooth) * 0.08;
  if (t - hzAt > 200) { hzAt = t; text('dHz', `${num(midiToHz(r.note + smooth / 100, store.a4))} Hz`); } // okunabilsin diye saniyede 5 kez
  const ok = Math.abs(smooth) <= GOOD;
  dot.style.opacity = 1;
  dot.style.left = `${50 + Math.max(-48, Math.min(48, smooth))}%`;
  dot.className = ok ? 'ok' : '';
  disc.toggle('good', ok);
  say('dSay', ok ? 'Tam yerinde' : smooth < 0 ? 'Biraz pes' : 'Biraz tiz', ok ? 'good' : 'off');
}

/* ---------- Üfle: uzun ses ---------- */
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
  const all = store.takes.reduce((a, t) => Math.max(a, t.ms), 0);
  text('uTip', best ? `Bu notada en uzunun ${num(best / 1000, 1)} saniye.` : all ? `En uzun nefesin ${num(all / 1000, 1)} saniye.` : '');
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

const css = getComputedStyle(document.documentElement);
const cv = $('ribbon'), g = cv.getContext('2d');
function drawRibbon() {
  const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight, RANGE = 60;
  if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const y = (c) => h / 2 - (Math.max(-RANGE, Math.min(RANGE, c)) / RANGE) * (h / 2 - 8);
  const renk = (n) => css.getPropertyValue(n);
  g.fillStyle = renk('--well');
  g.fillRect(0, y(GOOD), w, y(-GOOD) - y(GOOD));
  const pts = shown?.points;
  if (!pts || pts.length < 2) return;
  const x = (t) => (t / Math.max(8000, pts[pts.length - 1].t * 1.05)) * w; // 8 sn; uzarsa daralır
  const peak = pts.reduce((m, p) => Math.max(m, p.rms), 0);
  g.lineCap = 'round';
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (b.t - a.t > 80) continue;
    g.strokeStyle = Math.abs(b.cents) <= GOOD ? renk('--good') : renk('--off');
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
  const top = store.hunt[store.level];
  text('aBest', top ? `Bu seviyede en iyin 10'da ${top}` : '');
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

/* ---------- Parmaklar ---------- */
let pReg = 5;
function pEnter() {
  loadFlute();
  pReg = Math.min(6, octave(store.finger));
  pShow(store.finger);
}
function pShow(m) {
  store.finger = m; save();
  const { left, right } = fingers(m);
  $('pName').innerHTML = `${noteName(m)}<small>${octave(m)}</small>`;
  drawStaff($('pStaff'), [{ m, plain: true }], 1);
  $('pFlute').innerHTML = fluteChart(pressed(m));
  text('pLeft', left.join(', ') || 'boş');
  text('pRight', right.join(', ') || 'boş');
  pills('pRegs', REGS, pReg, (r) => { const to = m + (r - pReg) * 12; pReg = r; pTap(to); });
  pianoKeys('pKeys', pReg, pTap, m);
}
function pTap(m) { pShow(m); playNotes([{ m, ms: 900 }], store.a4, () => {}, () => {}, 0.01); }

/* ---------- Defterim: ezgiler ---------- */
let tune = null, step = 0, tuneT = 0, teaching = false;
const song = () => (store.songs[tune.id] ??= []);
const lens = () => (store.lens[tune.id] ??= []); // her notanın süresi (ms), öğretirken ölçülür
let lastT = null;
function eEnter() {
  if (tune && !mic.on) listen();
  eSilence();
  loadFlute();
  tune = null;
  $('tune').hidden = true;
  $('tunes').hidden = false;
  $('tunes').replaceChildren(...TUNES.map((t) => {
    const b = document.createElement('button'), s = document.createElement('small');
    s.textContent = t.info;
    const name = document.createElement('span');
    name.append(t.name, s);
    b.innerHTML = COVERS[t.id];
    b.append(name);
    b.onclick = () => { tune = t; text('eName', t.name); $('tunes').hidden = true; $('tune').hidden = false; song().length ? ePractice() : eTeach(); };
    return b;
  }));
}

// Nota girişi: dokunarak (mikrofon kapalı) ya da çalarak. Yeni nota, seçili notanın arkasına yazılır.
const BEAT = 500; // dokunarak girilen dörtlük (ms)
const DURS = [[0.5, 'Sekizlik'], [1, 'Dörtlük'], [1.5, 'Noktalı dörtlük'], [2, 'İkilik'], [3, 'Noktalı ikilik']];
const beatsOf = (ms) => DURS.find(([b]) => b * BEAT === ms)?.[0]; // çalarak ölçülen sürelerin nota değeri yoktur
let hearing = false, sel = -1, tapping = true, dur = 1, reg = 5;
const editing = () => view === 'ezgi' && tune && teaching && tapping;

function eTeach() {
  teaching = true;
  $('ePractice').hidden = true;
  $('eTeach').hidden = $('eMode').hidden = false;
  $('eName').hidden = true;
  sel = song().length - 1;
  eSetMode(tapping);
}
function pills(id, items, on, pick) {
  $(id).replaceChildren(...items.map(([v, label, html]) => {
    const b = document.createElement('button');
    if (html) { b.innerHTML = html; b.setAttribute('aria-label', label); } else b.textContent = label;
    b.setAttribute('aria-pressed', v === on);
    b.onclick = () => pick(v);
    return b;
  }));
}
function eSetMode(tap) {
  tapping = tap;
  lastT = null;
  eSilence();
  pills('eMode', [[true, 'Dokunarak'], [false, 'Çalarak']], tap, eSetMode);
  $('eTap').hidden = $('eHear').hidden = !tap;
  if (tap) { mic.stop(); $('ear').style.setProperty('--on', 0); ePads(); } else listen();
  eShow();
}
const REGS = [[4, 'Kalın'], [5, 'Orta'], [6, 'İnce']];
/** Do'dan Do'ya bir oktav piyano tuşu */
function pianoKeys(id, oct, tap, sel) {
  $(id).replaceChildren(...Array.from({ length: 13 }, (_, k) => {
    const b = document.createElement('button'), m = (oct + 1) * 12 + k, black = [1, 3, 6, 8, 10].includes(k);
    b.className = black ? 'bk' : 'wk';
    if (black) b.style.left = `${({ 1: 1, 3: 2, 6: 4, 8: 5, 10: 6 })[k] * 12.5}%`;
    b.textContent = noteName(m);
    b.setAttribute('aria-label', full(m));
    if (sel !== undefined) b.setAttribute('aria-pressed', m === sel);
    b.onclick = () => tap(m);
    return b;
  }));
}
const durIcon = (b) => `<svg viewBox="0 0 26 34"><ellipse cx="10" cy="26" rx="5.500" ry="4" transform="rotate(-20 10 26)" ${b < 2 ? 'class="f"' : ''}/><path d="M15 24V5${b < 1 ? 'q2 7 7 10' : ''}"/>${b === 1.5 || b === 3 ? '<circle cx="21" cy="26" r="1.600" class="f"/>' : ''}</svg>`;
function ePads() {
  pills('eDurs', DURS.map(([b, n]) => [b, n, durIcon(b)]), dur, (b) => {
    dur = b;
    if (sel >= 0) { lens()[sel] = b * BEAT; save(); eShow(); }
    ePads();
  });
  pills('eRegs', REGS, reg, (r) => { reg = r; ePads(); });
  pianoKeys('eKeys', reg, (m) => { eSilence(); eInsert(m, dur * BEAT); playNotes([{ m, ms: Math.min(700, dur * BEAT) }], store.a4, () => {}, () => {}, 0.01); });
}
function eInsert(m, ms) {
  song().splice(sel + 1, 0, m);
  lens().splice(sel + 1, 0, ms);
  sel++;
  save();
  eShow();
}
function eHeard(m, t) {
  // Bir önceki notanın süresi: iki notanın başlangıcı arası
  if (sel >= 0 && lastT !== null) {
    const ms = Math.round(Math.max(180, Math.min(1600, t - lastT)));
    lens()[sel] = beatsOf(ms) ? ms + 1 : ms;
  }
  lastT = t;
  eInsert(m, 451);
}
function eMove(d) { eSilence(); sel = Math.max(-1, Math.min(song().length - 1, sel + d)); lastT = null; eShow(); }

function ePractice() {
  const was = tapping || isPlaying();
  eSilence();
  teaching = false;
  $('eTeach').hidden = $('eMode').hidden = true;
  $('ePractice').hidden = $('eName').hidden = false;
  eGo(0);
  if (was) listen();
}
function eGo(n) { step = n; listener.reset(); eShow(); say('eSay', `${noteName(song()[n])} ile başla`); }

// Bana çal: mikrofon kapanır (yoksa iPhone sesi kısar), bitince dinleme yeniden başlar
function ePlay() {
  const s = song();
  if (step >= s.length) step = 0;
  const from = step;
  mic.stop();
  flushDay();
  $('ear').style.setProperty('--on', 0);
  text('ePlay', 'Durdur');
  say('eSay', 'Önce bir dinle');
  playNotes(s.slice(from).map((m, i) => ({ m, ms: lens()[from + i] ?? 450 })), store.a4, (i) => eShow(from + i), () => eHush(() => eGo(from), true));
}
function eSilence() { hearing = false; stopNotes(); text('ePlay', 'Bana çal'); text('eHear', 'Dinle'); }
function eHush(then, ended = false) {
  const was = ended || isPlaying();
  eSilence();
  then();
  if (was) listen();
}

function eShow(at = teaching ? sel : step) {
  const s = song(), l = lens(), from = Math.floor(Math.max(0, Math.min(at, s.length - 1)) / 8) * 8, end = !teaching && at >= s.length;
  drawStaff($('eStaff'), s.slice(from, from + 8).map((m, k) => {
    const i = from + k, beats = beatsOf(l[i]);
    return { m, beats, plain: !beats, label: noteName(m), i, cls: end || i === at ? 'now' : !teaching && i < at ? 'done' : '' };
  }));
  $('ePrev').hidden = $('eNext').hidden = !teaching;
  if (teaching) {
    $('ePrev').disabled = sel < 0;
    $('eNext').disabled = sel >= s.length - 1;
    $('eUndo').disabled = sel < 0;
    $('eDone').disabled = $('eHear').disabled = !s.length;
    say('eSay', !s.length ? (tapping ? 'Kâğıda bak, tuşlara dokun' : 'Ağır ağır çal, notalarını yazayım') : sel < 0 ? 'En başa ekle' : `${sel + 1} / ${s.length}`);
    $('eStaff').setAttribute('aria-label', sel < 0 ? 'Seçili nota yok' : `Seçili nota ${full(s[sel])}`);
    return;
  }
  $('eStaff').setAttribute('aria-label', end ? `${s.length} nota` : `Sıradaki nota ${full(s[at])}`);
  $('eBar').style.width = `${s.length ? (at / s.length) * 100 : 0}%`;
}
function eFrame(r, _, t) {
  if (!tune || r.note === null ) return;
  const s = song();
  if (teaching) { if (r.played && r.note >= FLUTE_LOW && r.note <= FLUTE_HIGH) eHeard(r.note, t); return; }
  if (step >= s.length) return;
  const want = s[step], repeat = step > 0 && s[step - 1] === want;
  if (r.note !== want) {
    // Önceki notanın uzaması yanlış sayılmaz
    if (r.held > 150 && !(step > 0 && r.note === s[step - 1])) say('eSay', (r.note - want) % 12 === 0 ? octaveHint(r.note, want) : `Bu ${noteName(r.note)}, sıradaki ${noteName(want)}`, 'off');
    return;
  }
  // Tekrar eden nota: yeniden dil vur ya da biraz daha tut
  if (!(r.played || (!repeat && r.held > 0) || (repeat && t - tuneT > 1000))) return;
  tuneT = t;
  step++;
  eShow();
  if (step < s.length) return say('eSay', '');
  store.tunes[tune.id] = (store.tunes[tune.id] ?? 0) + 1;
  save();
  say('eSay', `${tune.name} bitti, eline sağlık!`, 'good');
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
$('goalDown').onclick = () => setGoal(-1);
$('goalUp').onclick = () => setGoal(1);
for (const [id, d] of [['calPrev', -1], ['calNext', 1]]) $(id).onclick = () => { calAt.setMonth(calAt.getMonth() + d); tShow(); };
$('back').onclick = () => { if (view === 'ezgi' && tune) return eEnter(); location.hash = ''; };
$('retry').onclick = () => { if (view === 'uzun') setTarget(store.target); if (view === 'av') aEnter(); listen(); };
$('uNote').onclick = openNotes;
$('prev').onclick = () => setTarget(store.target - 1);
$('next').onclick = () => setTarget(store.target + 1);
$('aAgain').onclick = aEnter;
$('eReset').onclick = () => eHush(() => eGo(0));
$('ePlay').onclick = () => (isPlaying() ? eHush(() => eGo(step)) : ePlay());
$('eLine').onclick = () => eHush(() => eGo(Math.floor(Math.min(step, song().length - 1) / 8) * 8));
$('eEdit').onclick = () => { eSilence(); eTeach(); };
$('eDone').onclick = ePractice;
$('eUndo').onclick = () => { eSilence(); song().splice(sel, 1); lens().splice(sel, 1); sel = sel === 0 && song().length ? 0 : sel - 1; lastT = null; save(); eShow(); };
$('ePrev').onclick = () => eMove(-1);
$('eNext').onclick = () => eMove(1);
$('eStaff').onclick = (e) => { const i = e.target.dataset?.i; if (teaching && i !== undefined) { eSilence(); sel = +i; lastT = null; const b = beatsOf(lens()[sel]); if (b) { dur = b; ePads(); } eShow(); } };
$('eHear').onclick = () => {
  if (hearing) { eSilence(); return eShow(); }
  hearing = true;
  const from = Math.floor(Math.max(0, sel) / 8) * 8; // bulunduğun satırdan başlar
  text('eHear', 'Durdur');
  playNotes(song().slice(from).map((m, i) => ({ m, ms: lens()[from + i] ?? 450 })), store.a4, (i) => eShow(from + i), () => { eSilence(); eShow(); });
};
$('hat').checked = store.hat;
$('hat').onchange = (e) => { store.hat = e.target.checked; save(); paintHome(); };
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (document.hidden) view === 'takip' ? 0 : view === 'parmak' ? stopNotes() : editing() ? eSilence() : pause(); else if (!view) paintHome(); else if (view === 'takip') tEnter(); });
new ResizeObserver(drawRibbon).observe(cv);

for (const el of document.querySelectorAll('[data-tile]')) el.innerHTML = TILES[el.dataset.tile];
$('dIdle').innerHTML = MIC;
setA4(store.a4);
setDebug(store.debug);
if (location.hash) history.replaceState(null, '', location.pathname); // mikrofon için bir dokunuş gerekir
route();
if ('serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
