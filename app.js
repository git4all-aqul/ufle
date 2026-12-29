import { mic } from './mic.js';
import { playNotes, playKey, stopNotes, isPlaying, loadFlute } from './player.js';
import { NoteListener } from './listener.js';
import { Tracker, advice } from './tracker.js';
import { noteName, notaAdi, fullName, midiToHz, oktavAdi, octave, FLUTE_LOW, FLUTE_HIGH } from './pitch.js';
import { drawStaff, drawSayfa, EN_BUYUK, SATIR, sayfaBasi, sinirlar } from './staff.js';
import { Akis } from './akis.js';
import { Metronom } from './metronom.js';
import { pressed, fingers } from './fingering.js';
import { fluteChart, TILES, COVERS } from './art.js';
import { afis, KAPAK_DOKU } from './resim.js';
import { calmayaBasla, calmaBitir } from './calan.js';
import { HEDEFLER, gunAnahtari as dayKey, hafta, seri, ay, sure } from './takip.js';
import { EZGILER, HAFTA, NEFES, TEKRAR, EZGI_TEKRAR, OLCU, TAMAM, nefesHedefi, bosKayit, gecisDizisi, bittiMi, siradaki, bugune, isaretle, Izleyici } from './calisma.js';
import { yedekle, yedekOku } from './yedek.js';
import { parcaOku, parcaEkle } from './parca.js';
import { GecisOlcer, gecisEkle, zorGecis, zorMu } from './gecis.js';
import { TUNES, LEVELS, pickNotes } from './tunes.js';

const $ = (id) => document.getElementById(id);
const text = (id, s) => { if ($(id).textContent !== s) $(id).textContent = s; };
const say = (id, s, cls = '') => { text(id, s); $(id).className = `say ${cls}`; };
const num = (x, d = 0) => x.toFixed(d).replace('.', ',');
const GOOD = 10; // ±sent: akortta sayılan bant
const ad = (m) => (view === 'ezgi' ? notaAdi(m, tune?.diyez) : noteName(m)); // parçanın kendi yazımıyla
const full = (m) => `${ad(m)}${octave(m)}, ${oktavAdi(m)}`;

/* ---------- kayıtlar ---------- */
const KEY = 'ufle.v1';
const ilkKayit = () => ({ target: 71, a4: 440, debug: false, level: 0, takes: [], days: {}, hunt: {}, tunes: {}, songs: {}, lens: {}, parcalar: [], hat: true, finger: 71, goal: 5, pratik: bosKayit(), gecisler: {}, yedek: null });
const store = ilkKayit(); // yedek: son yedeğin zamanı
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY))); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
const bestOf = (note) => store.takes.reduce((m, t) => (t.note === note && t.ms > m ? t.ms : m), 0);

/* ---------- ana sayfa ---------- */
const KISA = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
const GUN = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const bugunMs = () => store.days[dayKey()] ?? 0;
const kalan = () => (store.pratik.bitti[dayKey()] ? 0 : Math.ceil(store.goal - bugunMs() / 60000)); // hedefe kalan dakika; günlük çalışma bittiyse hedef de tamam
const doluluk = (g) => (g.oran >= 1 ? 'hedef tamam' : g.on ? 'çalıştın' : g.gelecek ? '' : g.bugun ? 'bugün' : 'boş');

function paintHome() {
  const ms = bugunMs(), h = hafta(store.days, store.goal, new Date(), store.pratik.bitti);
  bGuncelle();
  text('heroAlt', bittiMi(store.pratik) ? 'Bugünkü tamam, yarın devam' : `${store.pratik.gun + 1}. gün, yaklaşık 5 dakika`);
  $('scene').innerHTML = afis(store.hat);
  calmayaBasla($('scene'));
  text('today', ms < 1000 ? 'Bugün bir ses ver' : `Bugün ${sure(ms)} çaldın`);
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
  const p = left <= 0 ? 1 : Math.min(1, ms / (store.goal * 60000));
  $('tArc').style.strokeDasharray = `${p * 100} 100`;
  $('tArc').style.opacity = p ? 1 : 0;
  $('tRing').classList.toggle('tam', p >= 1);
  text('tMin', ms && ms < 60000 ? sure(ms) : String(Math.floor(ms / 60000)));
  text('tOf', store.pratik.bitti[dayKey()] && ms < store.goal * 60000 ? (ms < 60000 ? 'çaldın' : 'dakika çaldın') : `/ ${store.goal} dakika`);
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
  $('calDays').replaceChildren(...KISA.map((g) => kutu(g, 'ad')), ...ay(store.days, store.goal, calAt.getFullYear(), calAt.getMonth(), now, store.pratik.bitti).map((g) => {
    if (!g) return kutu('', '');
    const e = kutu(g.d.getDate(), `${g.oran >= 1 ? 'tam' : g.on ? 'az' : ''} ${g.bugun ? 'bugun' : ''} ${g.gelecek ? 'gelecek' : ''}`, `${g.d.getDate()} ${doluluk(g)}`);
    return e;
  }));
}
function setGoal(d) { store.goal = HEDEFLER[Math.max(0, Math.min(HEDEFLER.length - 1, HEDEFLER.indexOf(store.goal) + d))]; save(); tShow(); }

/* ---------- ekranlar ---------- */
const listener = new NoteListener(store.a4);
const TITLES = { uzun: 'Üfle', av: 'Nota avı', parmak: 'Parmaklar', ezgi: 'Defterim', takip: 'Çalışma', bugun: 'Bugünün çalışması' };
const views = { bugun: { enter: bEnter, frame: bFrame, leave: bLeave }, uzun: { enter: uEnter, frame: uFrame, leave: () => tracker.finish() }, av: { enter: aEnter, frame: aFrame, leave: () => clearTimeout(hunt?.timer) }, parmak: { enter: pEnter, leave: stopNotes }, takip: { enter: tEnter }, ezgi: { enter: eEnter, frame: eFrame, leave: () => { eSilence(); ritimBitir(); } } };
let view = null;
const sessiz = () => view === 'parmak' || view === 'takip' || (view === 'bugun' && !adim); // mikrofonsuz ekranlar

async function route() {
  const id = location.hash.slice(1);
  takilKapat();
  $('sayfa').close();
  olcerYaz();
  if (view) { views[view].leave?.(); $(view).hidden = true; flushDay(); }
  adim = null;
  view = id in views ? id : null;
  $('home').hidden = !!view;
  $('work').hidden = !view;
  scrollTo(0, 0);
  if (!view) { mic.stop(); paintHome(); return; }
  calmaBitir();
  text('title', TITLES[view]);
  views[view].enter();
  if (!sessiz()) return listen();
  // Burada dinlemez, yalnızca gösterir ve çalar
  $('notice').hidden = true;
  $(view).hidden = false;
  $('ear').style.setProperty('--on', 0);
}

async function listen() {
  if ($('sayfa').open) return; // kâğıda bakarken dinlemez
  const id = view;
  $('notice').hidden = true;
  $(id).hidden = false;
  listener.reset();
  olcer.kes();
  try { await mic.start(); } catch (e) {
    if (view !== id) return;
    pause(e.name === 'NotAllowedError' ? 'Seni duyabilmem için mikrofona izin vermen gerekiyor.' : 'Mikrofonu açamadım. Başka bir uygulama kullanıyor olabilir.');
  }
}

function pause(msg = 'Dinlemeyi durdurdum.') {
  if (!view) return;
  olcerYaz();
  views[view].leave?.();
  flushDay();
  mic.stop();
  $(view).hidden = true;
  text('noticeText', msg);
  $('notice').hidden = false;
  if ($('notes').open) $('notes').close();
  takilKapat();
  $('ear').style.setProperty('--on', 0);
}

/* ---------- zorlanılan geçişler ---------- */
let olcer = new GecisOlcer(); // günlük çalışma ve Defterim'de çalınanı izler
function olcerYaz() {
  if (olcer.ornek.length) { store.gecisler = gecisEkle(store.gecisler, olcer.ornek); save(); }
  olcer = new GecisOlcer();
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
  const r = listener.push(f, t, view === 'ezgi' ? beklenen() : undefined); // Defterim'de sıradaki nota biraz tiz ya da pes de olsa sayılır
  if (r.cents !== null) heard += Math.min(50, t - prevT);
  prevT = t;
  const ear = $('ear').style;
  ear.setProperty('--on', r.cents !== null ? 1 : 0.35);
  ear.setProperty('--lv', (1 + Math.min(1.6, Math.sqrt(f.level) * 3)).toFixed(2));
  if (store.debug) text('raw', `${f.hz ? num(f.hz, 1) : '–'} Hz, netlik ${num(f.clarity * 100)}, şiddet ${num(20 * Math.log10(f.rms + 1e-6))} dB`);
  views[view].frame(r, f, t);
};

/* ---------- Üfle: uzun ses ---------- */
const tracker = new Tracker({ target: store.target, a4: store.a4, onEnd: uEnd });
let shown = null, smooth = 0;
function uEnter() { setTarget(store.target ?? 71); }

/** Uzun ses dairesi: Sol4, 1. oktav, 392 Hz. cents: çalınan sesin farkı, çalınmıyorken notanın kendi değeri */
let daireT = 0;
function daire(on, m, cents = 0, t = null) {
  if (t !== null && t - daireT < 200) return; // okunabilsin diye saniyede 5 kez
  daireT = t ?? 0;
  text(`${on}Name`, fullName(m)); text(`${on}Reg`, oktavAdi(m));
  text(`${on}Hz`, `${num(midiToHz(m + cents / 100, store.a4))} Hz`);
}

function setTarget(m) {
  tracker.finish();
  store.target = m; save();
  tracker.setTarget(m);
  shown = null;
  daire('u', m); text('uSecs', '0,0');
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
    daire('u', s.note, smooth, t);
    const ok = Math.abs(smooth) <= GOOD;
    say('uSay', ok ? 'Güzel, böyle tut' : smooth < 0 ? 'Biraz pes' : 'Biraz tiz', ok ? 'good' : 'off');
    drawRibbon();
  } else if (s.state === 'octave') say('uSay', octaveHint(s.note, store.target), 'off');
  else if (s.state === 'wrong') say('uSay', `Bu ${fullName(s.note)} sesi`, 'off');
}
const octaveHint = (got, want) => `Bu ${oktavAdi(got)}, ${oktavAdi(want)}ı çal`;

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
  $('grid').replaceChildren();
  let box;
  for (let m = FLUTE_LOW; m <= FLUTE_HIGH; m++) {
    if (m % 12 === 0) {
      const t = document.createElement('h4');
      t.textContent = oktavAdi(m);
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
  $('aTakil').hidden = false;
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
  takilKapat();
  aShow('good');
  say('aSay', noteName(want), 'good');
  h.timer = setTimeout(aSonraki, 650);
}
function aSonraki() {
  const h = hunt;
  h.i++; h.from = null; h.hinted = false; h.wait = false;
  if (h.i < 10) return aShow();
  const ok = h.marks.filter((x) => x === 'ok').length;
  store.hunt[store.level] = Math.max(store.hunt[store.level] ?? 0, ok);
  save();
  $('aDots').lastChild.className = h.marks[9];
  say('aSay', ok === 10 ? (store.level < 2 ? `Hepsini bildin. ${LEVELS[store.level + 1].name} seviyeyi dene.` : 'Hepsini bildin!') : `10 notanın ${ok} tanesini ipucusuz buldun.`, 'good');
  $('aTakil').hidden = true;
  $('aAgain').hidden = false;
}

/* ---------- Parmaklar ---------- */
function pEnter() {
  loadFlute();
  klavye('pKeys', pTap);
  pShow(store.finger);
  ortala('pKeys', store.finger);
}
/** Do4'ten Do7'ye tek klavye, parmakla sağa sola kayar; ilk çağrıda kurulur */
function klavye(id, tap) {
  const tuslar = $(id).firstChild;
  if (tuslar.children.length) return;
  let beyaz = 0;
  for (let m = FLUTE_LOW; m <= FLUTE_HIGH; m++) {
    const b = document.createElement('button'), siyah = [1, 3, 6, 8, 10].includes(m % 12);
    b.className = siyah ? 'bk' : 'wk';
    if (siyah) b.style.left = `calc(var(--tus) * ${beyaz})`; else beyaz++;
    b.textContent = m % 12 ? noteName(m) : fullName(m);
    b.setAttribute('aria-label', full(m));
    b.dataset.m = m;
    b.onclick = () => tap(m);
    tuslar.append(b);
  }
}
/** Notanın tuşunu ortaya getirir. Bölüm bu sırada açılıyor olabilir, görünmesini bekler */
function ortala(id, m) {
  requestAnimationFrame(() => { const b = $(id).querySelector(`[data-m="${m}"]`); $(id).scrollLeft = b.offsetLeft + b.offsetWidth / 2 - $(id).clientWidth / 2; });
}
function pShow(m) {
  store.finger = m; save();
  const { left, right } = fingers(m);
  $('pName').innerHTML = `${noteName(m)}<small>${octave(m)}</small>`;
  drawStaff($('pStaff'), [{ m, plain: true }], 1);
  $('pFlute').innerHTML = fluteChart(pressed(m));
  $('pFlute').setAttribute('aria-label', `Sol el: ${left.join(', ') || 'boş'}. Sağ el: ${right.join(', ') || 'boş'}`);
  for (const b of $('pKeys').firstChild.children) b.setAttribute('aria-pressed', +b.dataset.m === m);
}
function pTap(m) { playKey(m, store.a4, 900); pShow(m); }

/* ---------- Defterim: ezgiler ---------- */
let tune = null, step = 0, gecilen = 0, tuneT = 0, teaching = false;
// Hazır parçanın notaları tunes.js'ten, kendi eklediğin parçanınki kayıttan gelir
const song = () => (tune.notalar ? tune.notalar.map(([m]) => m) : (store.songs[tune.id] ??= []));
const lens = () => (tune.notalar ? tune.notalar.map(([, b], i) => b * hizi(i)) : (store.lens[tune.id] ??= [])); // her notanın süresi (ms), öğretirken ölçülür
const vurusu = (i, l) => (tune.notalar ? tune.notalar[i][1] : beatsOf(l[i]));
const es = (i) => tune.notalar?.[i][2] ?? 0; // notadan sonraki es (vuruş)
const hizi = (i) => tune.hizlar?.findLast(([bas]) => i >= bas)?.[1] ?? tune.vurus ?? 0; // o notadaki bir vuruşun süresi (ms)
const carpma = (i) => tune.notalar?.[i]?.[3] ?? []; // notanın önündeki çarpmalar: örnekte çalınır, çalandan beklenmez
const CARPMA_MS = 90;
let lastT = null;
function eEnter() {
  if (tune && !mic.on) listen();
  eSilence();
  loadFlute();
  tune = null;
  ritimBitir();
  olcerYaz();
  $('tune').hidden = true;
  $('tunes').hidden = $('tunesAlt').hidden = false;
  $('kapakDoku').innerHTML = KAPAK_DOKU;
  $('pDurum').textContent = '';
  $('tunes').replaceChildren(...[...TUNES, ...store.parcalar.map((p) => ({ ...p, id: `ek:${p.ad}`, name: p.ad, ek: true }))].map((t) => {
    const b = document.createElement('button'), ad = document.createElement('span');
    ad.textContent = t.name;
    b.className = 'plak';
    b.innerHTML = `<i>${COVERS[t.id] ?? COVERS.ek}</i>`;
    if (!t.notalar) { const s = document.createElement('small'); s.textContent = store.songs[t.id]?.length ? 'Senin notaların' : 'Notalarını sen ekle'; ad.append(s); }
    b.append(ad);
    b.onclick = () => { tune = t; text('eName', t.name); $('tunes').hidden = $('tunesAlt').hidden = true; $('tune').hidden = false; $('eEdit').hidden = !!t.notalar; $('eKaldir').hidden = !t.ek; text('eKaldir', 'Kaldır'); song().length ? ePractice() : eTeach(); };
    return b;
  }));
}

/* Dosyadan parça ekleme: parça yalnızca bu telefonda durur */
$('pEkle').onclick = () => $('pDosya').click();
$('pDosya').onchange = async (e) => {
  const dosya = e.target.files[0];
  e.target.value = '';
  if (!dosya) return;
  const p = parcaOku(await dosya.text().catch(() => ''));
  if (!p) return text('pDurum', 'Bu dosya bir Üfle parçası değil');
  store.parcalar = parcaEkle(store.parcalar, p);
  save();
  if (view !== 'ezgi' || tune) return;
  eEnter();
  text('pDurum', `${p.ad} eklendi`);
  [...$('tunes').querySelectorAll('.plak')].find((b) => b.lastChild.textContent === p.ad)?.scrollIntoView({ block: 'center' });
};
/** İlk dokunuş sorar, ikincisi kaldırır */
$('eKaldir').onclick = () => {
  if ($('eKaldir').textContent === 'Kaldır') return text('eKaldir', 'Kaldırılsın mı?');
  store.parcalar = store.parcalar.filter((p) => p.ad !== tune.ad);
  delete store.tunes[tune.id];
  save();
  eEnter();
};

// Nota girişi: dokunarak (mikrofon kapalı) ya da çalarak. Yeni nota, seçili notanın arkasına yazılır.
const BEAT = 500; // dokunarak girilen dörtlük (ms)
const DURS = [[0.5, 'Sekizlik'], [1, 'Dörtlük'], [1.5, 'Noktalı dörtlük'], [2, 'İkilik'], [3, 'Noktalı ikilik']];
const beatsOf = (ms) => DURS.find(([b]) => b * BEAT === ms)?.[0]; // çalarak ölçülen sürelerin nota değeri yoktur
let hearing = false, sel = -1, tapping = true, dur = 1;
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
  if (tap) { mic.stop(); $('ear').style.setProperty('--on', 0); ePads(); ortala('eKeys', song()[sel] ?? 76); } else listen();
  eShow();
}
const durIcon = (b) => `<svg viewBox="0 0 26 34"><ellipse cx="10" cy="26" rx="5.500" ry="4" transform="rotate(-20 10 26)" ${b < 2 ? 'class="f"' : ''}/><path d="M15 24V5${b < 1 ? 'q2 7 7 10' : ''}"/>${b === 1.5 || b === 3 ? '<circle cx="21" cy="26" r="1.600" class="f"/>' : ''}</svg>`;
function ePads() {
  pills('eDurs', DURS.map(([b, n]) => [b, n, durIcon(b)]), dur, (b) => {
    dur = b;
    if (sel >= 0) { lens()[sel] = b * BEAT; save(); eShow(); }
    ePads();
  });
  klavye('eKeys', (m) => { if (isPlaying()) eSilence(); playKey(m, store.a4, Math.min(700, dur * BEAT)); eInsert(m, dur * BEAT); });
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
function eGo(n) { olcerYaz(); tut = null; oto = -1; eKonum(n); listener.reset(); eShow(); say('eSay', `${ad(song()[n])} ile başla`); }

function eKonum(n) { gecilen = n ? gecilen + Math.max(0, n - step) : 0; step = n; } // atlanan notalar çalınmış sayılmaz
/** Dizekte dokunulan notaya gider; örnek çalıyorsa oradan çalmayı sürdürür */
function eDokun(i) {
  if (!isPlaying()) return eGo(i);
  eSilence();
  eKonum(i);
  ePlay();
}
const GERI = 4;
const eGeri = () => eGo(Math.max(0, Math.min(step, song().length) - GERI));

// Bana çal: mikrofon kapanır (yoksa iPhone sesi kısar), bitince dinleme yeniden başlar
function ePlay() {
  const s = song(), l = lens();
  if (step >= s.length) step = 0;
  const from = step;
  mic.stop();
  flushDay();
  $('ear').style.setProperty('--on', 0);
  text('ePlay', 'Durdur');
  say('eSay', 'Önce bir dinle');
  eShow(from);
  const calinan = [];
  for (let i = from; i < s.length; i++) {
    const c = carpma(i), once = calinan.at(-1), pay = c.length * CARPMA_MS;
    if (once) once[once.es > pay ? 'es' : 'ms'] -= pay; // çarpma vaktini önündekinden alır
    calinan.push(...c.map((m) => ({ m, ms: CARPMA_MS, es: 0 })), { m: s[i], ms: l[i] ?? 450, es: es(i) * hizi(i), i });
  }
  playNotes(calinan, store.a4, (k) => { if (calinan[k].i !== undefined) eOrnek(calinan[k].i); }, () => eHush(() => eGo(from), true));
}
function eOrnek(i) {
  const ms = lens()[i] ?? 450;
  eShow(i, 0);
  if (tune.notalar) metronom.esitle(vurusYeri(i), 0);
  akis.doldur(i - 1, 1);
  if (!akis.bakiyor) akis.git(i + 1, ms + es(i) * hizi(i), ms);
}
function eSilence() { hearing = false; tut = null; stopNotes(); text('ePlay', 'Bana çal'); text('eHear', 'Dinle'); }
function eHush(then, ended = false) {
  const was = ended || isPlaying();
  eSilence();
  then();
  if (was) listen();
}

/* Parçanın ölçüsü ve hızı başlığın altında, silik metronom çizgileri arkada (metronom.js) */
const metronom = new Metronom($('eMetro').firstChild);
const HIZLAR = [[70, 'Ağır'], [100, 'Sakin'], [140, 'Orta hız'], [170, 'Canlı'], [Infinity, 'Çok hızlı']]; // dakikadaki vuruş
const NOTA = (b) => `<svg viewBox="0 0 20 30"><ellipse cx="7" cy="24" rx="5.200" ry="3.800" transform="rotate(-20 7 24)"/><path d="M11.500 22V3${b < 1 ? 'q2 6 6 9' : ''}"/></svg>`;
const birim = () => 4 / (tune.olcu?.[1] ?? 4); // metronomun bir vuruşu, dörtlük cinsinden
let ritimli = ''; // şu an gösterilen parça ve hız
function ritimBitir() { ritimli = ''; $('eRitim').hidden = true; metronom.dur(); }
/** i. nota ölçünün kaçıncı vuruşunda başlar */
const vurusYeri = (i) => tune.notalar.slice(0, i).reduce((x, [, b, e = 0]) => x + b + e, tune.giris ?? 0) / birim();
function eRitim() {
  const i = Math.min(step, song().length - 1), hiz = !teaching && tune?.notalar ? hizi(i) : 0, anahtar = hiz ? `${tune.id} ${hiz}` : '';
  if (anahtar === ritimli) return;
  ritimli = anahtar;
  $('eRitim').hidden = !hiz;
  if (!hiz) return metronom.dur();
  const dk = Math.round(60000 / hiz / birim()), [ust, alt] = tune.olcu ?? [], soz = HIZLAR.find(([son]) => dk < son)[1];
  $('eRitim').innerHTML = `${ust ? `<b><span>${ust}</span><span>${alt}</span></b>` : ''}<span>${NOTA(birim())}= ${dk}</span><span>${soz}</span>`;
  $('eRitim').setAttribute('aria-label', `${ust ? `Ölçü ${ust} bölü ${alt}, ` : ''}dakikada ${dk} vuruş, ${soz}`);
  $('eMetro').style.setProperty('--sayi', `${$('eAkis').getBoundingClientRect().top}px`);
  metronom.basla(hiz * birim(), ust ?? 0, vurusYeri(i));
}

/* Çalarken: notalar ortadaki çizgiye akar (akis.js). ms: sıradaki notanın çizgiye varma süresi, 0 ise yerinde kalır */
const akis = new Akis($('eAkis'), (i) => eDokun(i));
let akan = ''; // dizekte şu an akan
const eNotalar = () => { const l = lens(); return song().map((m, i) => { const beats = vurusu(i, l); return { m, beats, plain: !beats, diyez: tune.diyez?.includes(m % 12), nefes: es(i) > 0, label: ad(m), i, sure: tune.notalar ? beats : (l[i] ?? BEAT) / BEAT, es: es(i), carpma: carpma(i).map((c) => ({ m: c, label: ad(c) })) }; }); };
function eAkit(at, ms) {
  const anahtar = JSON.stringify([tune.id, song(), lens()]);
  if (anahtar !== akan) { akan = anahtar; akis.ciz(eNotalar()); }
  akis.boya(at);
  if (ms) akis.git(at, ms);
}
const KOPMA_MS = 150; // bundan uzun kesilen ses bitmiştir
const DUYMA_MS = 100; // notanın başlamasıyla duyulması arası
let oto = -1; // dil vuruşu duyulmadan, uzayan sesle geçilen tekrar notası
let tut = null; // çalanın şu an tuttuğu nota: { i, t, ms }
/** i. nota t anında duyuldu: şeridi dolmaya, sıradaki nota onun süresi kadar sonra çizgiye varmak üzere akmaya başlar */
function eTutBasla(i, t) {
  const ms = lens()[i] ?? 450;
  tut = { i, t, ms, son: t };
  akis.boya(i + 1, true);
  akis.git(i + 1, Math.max(60, ms + es(i) * hizi(i) - DUYMA_MS), Math.max(60, ms - DUYMA_MS));
}
/** Ses sürdükçe şerit dolar; erken kesilirse yarım kalır ve sıradaki nota beklemeden çizgiye gelir */
function eTut(r, t) {
  if (!tut) return;
  // Ses bir an oktavına sıçrar ya da kaybolursa nota kesilmiş sayılmaz
  if (r.note !== null && (r.note - song()[tut.i]) % 12 === 0) tut.son = t;
  const oran = (tut.son - tut.t + DUYMA_MS) / tut.ms;
  if (oran < 1 && t - tut.son < KOPMA_MS) return;
  const { i } = tut;
  tut = null;
  if (oran < 0.8) akis.git(step, 200);
  akis.doldur(i, oran < 0.8 ? oran : 1);
  akis.boya(step);
}

/* Nota yazarken: bütün satırlar alt alta durur, ikisi görünür (tuşlar varken biri). Parmakla kaydırmak seçili notayı değiştirmez. */
const ARA = 9; // satır arası, dizek biriminde
let cizili = ''; // defterde şu an çizili olan
function eCiz() {
  const s = song(), l = lens(), n = Math.max(1, Math.ceil(s.length / SATIR)), gor = editing() ? 1 : Math.min(2, n);
  const anahtar = JSON.stringify([tune.id, gor, s, l]);
  if (anahtar === cizili) return;
  cizili = anahtar;
  const notalar = eNotalar();
  const [hi, lo] = sinirlar(notalar);
  $('eDefter').replaceChildren(...Array.from({ length: n }, (_, k) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'staff');
    drawStaff(svg, notalar.slice(k * SATIR, (k + 1) * SATIR), SATIR, [hi, lo]);
    return svg;
  }));
  const { width: en, height: boy } = $('eDefter').firstChild.viewBox.baseVal, stil = $('eDefter').style;
  stil.setProperty('--en', en); stil.setProperty('--boy', boy); stil.setProperty('--ara', ARA); stil.setProperty('--gor', gor);
  if (gor === 2 && n % 2) $('eDefter').append(document.createElement('i')); // son satır da sayfanın başına gelebilsin
}
/** Satır ekranda değilse sayfasını açar */
function eGetir(satir) {
  const d = $('eDefter'), satirlar = d.querySelectorAll('.staff'), ilk = d.scrollTop, y = (k) => satirlar[k].getBoundingClientRect().top - satirlar[0].getBoundingClientRect().top;
  if (y(satir) >= ilk - 2 && y(satir) + satirlar[satir].getBoundingClientRect().height <= ilk + d.clientHeight + 2) return;
  d.scrollTop = y(editing() ? satir : sayfaBasi(satir));
}

function eShow(at = teaching ? sel : step, ms = 250) {
  const s = song(), end = !teaching && at >= s.length;
  $('eDefter').hidden = !teaching;
  $('eAkis').hidden = teaching;
  $('ePrev').hidden = $('eNext').hidden = !teaching;
  if (teaching) {
    eRitim();
    eCiz();
    $('eDefter').querySelectorAll('.nt').forEach((g, i) => g.setAttribute('class', `nt ${i === at ? 'now' : ''}`));
    eGetir(Math.floor(Math.max(0, Math.min(at, s.length - 1)) / SATIR));
    $('ePrev').disabled = sel < 0;
    $('eNext').disabled = sel >= s.length - 1;
    $('eUndo').disabled = sel < 0;
    $('eDone').disabled = $('eHear').disabled = !s.length;
    say('eSay', !s.length ? (tapping ? 'Kâğıda bak, tuşlara dokun' : 'Ağır ağır çal, notalarını yazayım') : sel < 0 ? 'En başa ekle' : `${sel + 1} / ${s.length}`);
    $('eDefter').setAttribute('aria-label', sel < 0 ? 'Seçili nota yok' : `Seçili nota ${full(s[sel])}`);
    return;
  }
  eAkit(at, ms);
  eRitim();
  $('eTakil').disabled = end;
  $('eAkis').setAttribute('aria-label', end ? `${s.length} nota` : `Sıradaki nota ${full(s[at])}`);
  $('eBar').style.width = `${s.length ? (at / s.length) * 100 : 0}%`;
}
function eFrame(r, _, t) {
  if (!tune) return;
  if (!teaching) eTut(r, t);
  if (r.note === null) return;
  const s = song();
  if (teaching) { if (r.played && r.note >= FLUTE_LOW && r.note <= FLUTE_HIGH) eHeard(r.note, t); return; }
  if (step >= s.length) return;
  const want = s[step], repeat = step > 0 && s[step - 1] === want;
  // Hızlı tekrarda dil vuruşu duyulmayabilir: sonraki nota geldiyse tekrar da çalınmıştır
  if (repeat && r.played && r.note !== want && r.note === s[step + 1]) { eSonraki(t); eSonraki(t); akis.doldur(step - 3, 1); akis.doldur(step - 2, 1); return; }
  // Uzayan sesle geçilen tekrar şimdi gerçekten çalındı: baştan say
  if (r.played && oto === step - 1 && r.note === s[step - 1]) { oto = -1; tuneT = t; akis.git(step - 1, 0); akis.doldur(step - 1, 0); return eTutBasla(step - 1, t); }
  if (r.note !== want) {
    // Önceki notanın uzaması yanlış sayılmaz
    if (r.held > 150 && !(step > 0 && r.note === s[step - 1])) { olcer.zorlandi(); say('eSay', (r.note - want) % 12 === 0 ? octaveHint(r.note, want) : `Bu ${ad(r.note)}, sıradaki ${ad(want)}`, 'off'); }
    return;
  }
  // Tekrar eden nota: yeniden dil vur ya da biraz daha tut. Arada es varsa uzayan ses tekrar değildir, daha çok beklenir
  if (!(r.played || (!repeat && r.held > 0) || (repeat && t - tuneT > (es(step - 1) ? lens()[step - 1] + es(step - 1) * hizi(step - 1) + 1000 : Math.max(500, (lens()[step - 1] ?? 0) + 100))))) return;
  olcer.nota(want, t, lens()[step] ?? 450);
  if (repeat && !r.played) oto = step;
  eSonraki(t);
}
function eSonraki(t) {
  const s = song();
  tuneT = t;
  step++;
  takilKapat();
  eShow(step, 0);
  eTutBasla(step - 1, t);
  if (tune.notalar) metronom.esitle(vurusYeri(step - 1) + DUYMA_MS / hizi(step - 1) / birim());
  if (step < s.length) return say('eSay', '');
  olcerYaz();
  if (gecilen * 2 <= s.length) store.tunes[tune.id] = (store.tunes[tune.id] ?? 0) + 1;
  save();
  say('eSay', `${tune.name} bitti, eline sağlık!`, 'good');
}

/* ---------- Bugünün çalışması ---------- */
const ADIMLAR = ['Uzun ses', 'Geçiş', 'Parça'];
let adim = null; // çalınan adım: { no, ... }
let tur = false; // biten gün baştan çalınıyor
const bPlan = () => HAFTA[store.pratik.gun];
const satirlar = (id) => EZGILER[id].satirlar.slice(0, bPlan().satir);
const saniye = (ms) => `${num(ms / 1000, 1)} saniye`;
function bGuncelle() { const p = bugune(store.pratik, dayKey()); if (p !== store.pratik) { store.pratik = { ...p, zor: zorGecis(store.gecisler, HAFTA[p.gun].gecis) }; save(); } }
const gecisAdi = (z) => z.map(noteName).join('-');
const bDizi = () => gecisDizisi(bPlan().gecis, store.pratik.zor);

/** Günün üç adımı; bitince günün özeti */
function bEnter() {
  bLeave();
  adim = null;
  mic.stop(); flushDay();
  $('ear').style.setProperty('--on', 0);
  bGuncelle();
  const p = store.pratik, g = bPlan(), bitti = bittiMi(p), son = p.gun === HAFTA.length - 1;
  $('bStep').hidden = $('bPick').hidden = true;
  $('bList').hidden = false;
  text('title', 'Bugünün çalışması');
  text('bDay', bitti ? 'Bugünlük tamam' : `${p.gun + 1}. gün`);
  const alt = [g.uzun.map(noteName).join(', '), g.gecis === 'av' ? '10 karışık nota' : g.gecis.map(noteName).join(' ') + (p.zor ? ` + ${gecisAdi(p.zor)}` : ''), g.ezgi ? `${EZGILER[g.ezgi].ad}${g.satir ? `, ilk ${['', 'iki ', 'üç '][g.satir - 1]}satırı` : ''}` : 'Sevdiğini seç'];
  $('bSteps').replaceChildren(...ADIMLAR.map((ad, i) => {
    const li = document.createElement('li');
    li.className = p.adim[i] === TAMAM ? 'tam' : '';
    li.innerHTML = `<button><i>${[TILES.uzun, TILES.av, COVERS[g.ezgi] ?? TILES.ezgi][i]}</i><p><strong></strong><span></span></p><em></em></button>`;
    li.querySelector('strong').textContent = ad;
    li.querySelector('span').textContent = alt[i];
    li.querySelector('em').setAttribute('aria-label', p.adim[i] === TAMAM ? 'tamam' : '');
    const b = li.firstChild;
    b.disabled = p.adim[i] !== TAMAM && i !== siradaki(p); // sırası gelmeyen adım
    b.onclick = () => { tur = false; bStart(i); };
    return li;
  }));
  const rahat = bitti && p.zor && !zorMu(store.gecisler, p.zor);
  text('bTip', !bitti ? (p.zor ? `${gecisAdi(p.zor)} geçişi biraz zor gelmişti, bugün onu da çalışalım` : '') : son && p.ilk && p.son ? `Si notasında ilk gün ${saniye(p.ilk)}, bugün ${saniye(p.son)} tuttun.` : son ? 'Bir haftayı tamamladın, eline sağlık!' : `${rahat ? `${gecisAdi(p.zor)} geçişi rahatladı` : 'Eline sağlık'}! Yarın ${p.gun + 2}. gün.`);
  text('bGo', bitti ? 'Bir daha çal' : p.adim.some(Boolean) ? 'Devam et' : 'Başla');
}
function bLeave() { olcerYaz(); adim?.tracker?.finish(); clearTimeout(adim?.timer); stopNotes(); }
/** Kesilen adıma dönüş: bitmişse listeye, ara beklemedeyse adımın başına, değilse kaldığı yere */
function bDevam() {
  if (!adim) return bEnter();
  if (!adim.bekle) return listen();
  store.pratik.adim[adim.no] ? bEnter() : bBasla(adim.no, adim.ezgi);
}

/** no: listeden dokunulan adım; yoksa sıradaki */
function bStart(no) {
  bGuncelle(); // ekran gece yarısından beri açık kalmış olabilir
  loadFlute();
  bAdim(no ?? Math.max(0, siradaki(store.pratik)));
}
function bAdim(no) {
  if (no === 2 && !bPlan().ezgi) return bSec();
  bBasla(no);
}
/** Son gün: ezgiyi çalan seçer */
function bSec() {
  adim = null;
  mic.stop(); flushDay();
  $('ear').style.setProperty('--on', 0);
  $('bList').hidden = $('bStep').hidden = true;
  $('bPick').hidden = false;
  text('title', 'Hangisini çalalım?');
  $('bPick').replaceChildren(...Object.entries(EZGILER).map(([id, e]) => {
    const b = document.createElement('button');
    b.innerHTML = COVERS[id];
    const ad = document.createElement('span'), bilgi = document.createElement('small');
    bilgi.textContent = e.bilgi;
    ad.append(e.ad, bilgi);
    b.append(ad);
    b.onclick = () => bBasla(2, id);
    return b;
  }));
}
function bBasla(no, ezgi = bPlan().ezgi) {
  const g = bPlan();
  adim = { no };
  if (no === 0) {
    Object.assign(adim, { nota: 0, nefes: [], tracker: new Tracker({ target: g.uzun[0], a4: store.a4, onEnd: bNefes }) });
  } else if (no === 1) {
    const av = g.gecis === 'av', dizi = av ? pickNotes(LEVELS[0].notes, 10) : bDizi();
    Object.assign(adim, { av, dizi, izle: new Izleyici(av ? dizi : Array(TEKRAR).fill(dizi).flat(), av ? 120 : 500), from: null, ipucu: false });
  } else {
    const s = satirlar(ezgi), bir = s.flat();
    Object.assign(adim, { ezgi, s, bir, izle: new Izleyici(Array(EZGI_TEKRAR).fill(bir.map(([m]) => m)).flat()) });
  }
  listener.reset();
  $('bList').hidden = $('bPick').hidden = true;
  $('bStep').hidden = false;
  $('bDisc').hidden = $('bTime').hidden = no !== 0;
  $('bStaves').hidden = no === 0;
  $('bStaff2').style.display = no === 2 && adim.s.length > 1 ? '' : 'none';
  $('bPlay').hidden = no === 0 || !!adim.av;
  text('bPlay', 'Bana çal');
  text('title', no === 2 ? EZGILER[ezgi].ad : ADIMLAR[no]);
  $('bBar').replaceChildren(...ADIMLAR.map((_, i) => Object.assign(document.createElement('i'), { className: i === no ? 'simdi' : store.pratik.adim[i] === TAMAM ? 'tam' : '' })));
  $('bBar').setAttribute('aria-label', `${no + 1}. adım, toplam 3`);
  say('bSay', no === 0 ? 'Derin nefes al ve üfle' : no === 2 ? `${EZGILER[ezgi].bilgi}. Ağır ağır çal` : adim.av ? 'Bu notayı çal' : 'Her notayı biraz tut');
  bGoster();
  listen();
}

function bNoktalar(n, sinif) { $('bDots').replaceChildren(...Array.from({ length: n }, (_, i) => Object.assign(document.createElement('i'), { className: sinif(i) }))); }
function bGoster() {
  const a = adim;
  if (a.no === 0) {
    const m = bPlan().uzun[a.nota];
    daire('b', m);
    bNoktalar(NEFES, (i) => (a.nefes[i] === undefined ? '' : a.nefes[i] ? 'ok' : 'hint'));
    return $('bDots').setAttribute('aria-label', `${NEFES} nefesin ${a.nefes.length} tanesi tamam`);
  }
  const z = a.izle, i = Math.min(z.i, z.notalar.length - 1);
  if (a.av) {
    const m = z.notalar[i], ok = z.bitti || a.bekle;
    drawStaff($('bStaff'), [{ m, plain: true, cls: ok ? 'good' : '', label: ok || a.ipucu ? noteName(m) : '' }], 1);
    $('bStaff').setAttribute('aria-label', full(m));
    bNoktalar(10, (k) => (k < z.i ? 'ok' : ''));
    return $('bDots').setAttribute('aria-label', `10 notanın ${z.i} tanesi tamam`);
  }
  const boy = a.no === 1 ? a.dizi.length : a.bir.length, tur = Math.floor(i / boy);
  bNoktalar(a.no === 1 ? TEKRAR : EZGI_TEKRAR, (k) => (k < Math.floor(z.i / boy) ? 'ok' : ''));
  $('bDots').setAttribute('aria-label', `${Math.floor(z.i / boy)} tekrar tamam`);
  bDizek(z.bitti ? boy : i - tur * boy);
}
/** Geçişin ya da ezginin at. notasını gösterir */
function bDizek(at) {
  const a = adim, s = a.no === 1 ? [a.dizi.map((m) => [m, 0])] : a.s;
  let bas = 0, k = 0;
  while (k < s.length - 1 && at >= bas + s[k].length) bas += s[k++].length;
  // İki satır birden görünür; son satırda bir önceki de durur
  const ilk = Math.max(0, Math.min(k, s.length - 2)), ciz = (id, n) => {
    const from = s.slice(0, n).reduce((x, y) => x + y.length, 0);
    drawStaff($(id), (s[n] ?? []).map(([m, beats], j) => ({ m, beats, plain: !beats, label: noteName(m), cls: from + j === at ? 'now' : from + j < at ? 'done' : '' })), a.no === 1 ? s[n].length : 8);
  };
  ciz('bStaff', ilk);
  if (s.length > 1) ciz('bStaff2', ilk + 1);
  const nota = s.flat()[at];
  $('bStaff').setAttribute('aria-label', nota ? `Sıradaki nota ${full(nota[0])}` : 'Bitti');
}

function bFrame(r, f, t) {
  const a = adim;
  if (!a || a.bekle) return;
  if (a.no === 0) {
    const s = a.tracker.push(f, t);
    if (adim !== a || a.bekle) return;
    if (s.state === 'on') {
      if (s.ms > 800) takilKapat();
      if (a.take !== a.tracker.take) { a.take = a.tracker.take; smooth = s.cents ?? 0; }
      if (s.cents !== null) smooth += (s.cents - smooth) * 0.06;
      daire('b', s.note, smooth, t);
      text('bSecs', num(s.ms / 1000, 1));
      const hedef = s.ms >= nefesHedefi(store.pratik.hafta);
      say('bSay', hedef ? 'Hedefi geçtin, tutabildiğin kadar tut' : Math.abs(smooth) <= GOOD ? 'Güzel, böyle tut' : smooth < 0 ? 'Biraz pes' : 'Biraz tiz', hedef || Math.abs(smooth) <= GOOD ? 'good' : 'off');
    } else if (s.state === 'octave') say('bSay', octaveHint(s.note, a.tracker.target), 'off');
    else if (s.state === 'wrong') say('bSay', `Bu ${fullName(s.note)} sesi`, 'off');
    return;
  }
  const z = a.izle, want = z.notalar[z.i];
  if (a.av) { a.from ??= t; if (!a.ipucu && t - a.from > HINT_MS) { a.ipucu = true; bGoster(); say('bSay', `Bu ${full(want)}`); } }
  const ne = z.push(r, t);
  if (ne === 'yanlis') { olcer.zorlandi(); say('bSay', (r.note - want) % 12 === 0 ? octaveHint(r.note, want) : `Bu ${noteName(r.note)}${a.av && !a.ipucu ? ' sesi' : `, sıradaki ${noteName(want)}`}`, 'off'); }
  if (ne !== 'ileri') return;
  takilKapat();
  if (!a.av) {
    // Satır başında nefes alınır, oradaki ara geçişten sayılmaz
    const s = a.no === 1 ? [a.dizi.map((m) => [m, 1])] : a.s, k = (z.i - 1) % s.flat().length;
    let bas = 0;
    if (s.some((satir) => { const ilk = bas === k; bas += satir.length; return ilk; })) olcer.kes();
    olcer.nota(want, t, s.flat()[k][1]);
  }
  if (a.av) {
    // Doğru nota bir an görünür kalır
    z.i--; a.bekle = true; bGoster(); say('bSay', noteName(want), 'good');
    a.timer = setTimeout(() => { z.i++; a.bekle = false; bSonraki(); }, 650);
    return;
  }
  bSonraki();
}
/** Nota çalınınca ya da çalan "duymadı" deyince */
function bSonraki() {
  const a = adim, z = a.izle;
  a.from = null; a.ipucu = false;
  bGoster();
  if (z.bitti) return bDone();
  if (a.av) return say('bSay', 'Bu notayı çal');
  const boy = a.no === 1 ? a.dizi.length : a.bir.length;
  say('bSay', z.i % boy ? '' : a.no === 1 ? 'Güzel, bir daha' : 'Güzel, bir kez daha baştan', 'good');
}

function bNefes(sonuc) {
  const a = adim;
  if (!a || a.bekle) return;
  if (!sonuc || sonuc.ms < 1500) { text('bSecs', '0,0'); return say('bSay', 'Biraz daha uzun üfle'); }
  store.takes = [...store.takes, { d: Date.now(), ...sonuc }].slice(-1000);
  const p = store.pratik, k = p.gun === 0 ? 'ilk' : 'son';
  if (sonuc.note === OLCU) p[k] = Math.max(p[k], sonuc.ms);
  save();
  text('bSecs', num(sonuc.ms / 1000, 1));
  bNefesSay(sonuc.ms >= nefesHedefi(p.hafta), advice(sonuc));
}
function bNefesSay(hedef, soz) {
  const a = adim;
  a.nefes.push(hedef);
  bGoster();
  if (a.nefes.length < NEFES) return say('bSay', soz);
  if (a.nota === bPlan().uzun.length - 1) return bDone();
  a.bekle = true;
  const m = bPlan().uzun[a.nota + 1];
  say('bSay', `Güzel. Şimdi ${noteName(m)}`, 'good');
  a.timer = setTimeout(() => { a.nota++; a.nefes = []; a.tracker.setTarget(m); a.bekle = false; text('bSecs', '0,0'); bGoster(); say('bSay', 'Derin nefes al ve üfle'); }, 1800);
}

function bDone() {
  const a = adim;
  if (!a) return;
  olcerYaz();
  clearTimeout(a.timer);
  a.bekle = true;
  stopNotes();
  flushDay();
  store.pratik = isaretle(store.pratik, a.no); save();
  const no = tur ? (a.no + 1) % 3 || -1 : siradaki(store.pratik); // -1: çalınacak adım kalmadı
  const sonraki = () => { if (adim === a) no < 0 ? bEnter() : bAdim(no); };
  say('bSay', no >= 0 ? `Eline sağlık. Sırada: ${ADIMLAR[no]}` : 'Bitti, eline sağlık!', 'good');
  a.timer = setTimeout(sonraki, 2200);
}

// Mikrofon kapanır (yoksa iPhone sesi kısar), bitince dinleme yeniden başlar
function bCal() {
  const a = adim;
  if (a.bekle && !a.caliyor) return;
  const bitir = () => { if (adim !== a) return; a.caliyor = a.bekle = false; stopNotes(); text('bPlay', 'Bana çal'); bGoster(); say('bSay', 'Şimdi sen çal'); listener.reset(); listen(); };
  if (a.caliyor) return bitir();
  a.caliyor = a.bekle = true;
  mic.stop(); flushDay();
  $('ear').style.setProperty('--on', 0);
  text('bPlay', 'Durdur');
  say('bSay', 'Önce bir dinle');
  playNotes(a.no === 1 ? a.dizi.map((m) => ({ m, ms: 900 })) : a.bir.map(([m, b]) => ({ m, ms: b * 600 })), store.a4, bDizek, bitir);
}

/* ---------- Takıldım: beklenen notanın parmakları, istenirse notayı geç ---------- */
/** Çalınması beklenen nota; beklenmiyorsa undefined */
function beklenen() {
  if (view === 'av') return hunt.wait ? undefined : hunt.notes[hunt.i];
  if (view === 'ezgi') return tune && !teaching ? song()[step] : undefined;
  if (view !== 'bugun' || !adim || adim.bekle) return undefined;
  return adim.no === 0 ? bPlan().uzun[adim.nota] : adim.izle.notalar[adim.izle.i];
}
function takildim() {
  // Örnek çalıyorsa önce o durur, dinleme yeniden başlar
  if (view === 'bugun' && adim?.caliyor) bCal();
  if (view === 'ezgi' && isPlaying()) eHush(() => eGo(step));
  const m = beklenen();
  if (m === undefined) return;
  olcer.zorlandi();
  if (view === 'av') { hunt.hinted = true; aShow(); }
  if (view === 'bugun' && adim.av) { adim.ipucu = true; bGoster(); say('bSay', `Bu ${full(m)}`); }
  const flutte = m >= FLUTE_LOW && m <= FLUTE_HIGH, { left, right } = flutte ? fingers(m) : { left: [], right: [] };
  text('kTitle', full(m));
  $('kFlute').innerHTML = flutte ? fluteChart(pressed(m)) : '';
  text('kLeft', left.join(', ') || 'boş');
  text('kRight', right.join(', ') || 'boş');
  text('kGec', view === 'bugun' ? 'Çaldım ama duymadı' : 'Bu notayı geç'); // günlük çalışmada geçmek yok, duyulmayan da ilerler
  $('takil').showModal();
}
function takilKapat() { if ($('takil').open) $('takil').close(); }
function notayiGec() {
  takilKapat();
  if (beklenen() === undefined) return;
  olcer.kes(); // geçilen nota zorlanmak değil, duyulmamak da olabilir
  if (view === 'av') { hunt.marks[hunt.i] = 'hint'; return aSonraki(); }
  if (view === 'ezgi') { gecilen++; return eSonraki(performance.now()); }
  if (adim.no === 0) { adim.tracker.reset(); text('bSecs', '0,0'); return bNefesSay(false, 'Tamam, bir nefes daha'); }
  adim.izle.gec(performance.now());
  bSonraki();
}
for (const id of ['aTakil', 'eTakil', 'bTakil']) $(id).onclick = takildim;
$('kGec').onclick = notayiGec;

/* ---------- yedek ---------- */
const gunAdi = (d) => new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
let gelen = null; // onay bekleyen yedek
function yGoster(durum) {
  $('ySec').hidden = !!gelen;
  $('yOnay').hidden = !gelen;
  text('yDurum', durum ?? (gelen ? `Şimdiki kayıtların silinip ${gunAdi(gelen.tarih)} yedeği gelsin mi?` : store.yedek ? `Son yedek: ${gunAdi(store.yedek)}` : 'Yalnızca bu telefonda duruyor'));
}
async function yedekAl() {
  const ad = `ufle-yedek-${new Date().toLocaleDateString('sv')}.txt`; // .txt her telefonda paylaşılabiliyor
  const { yedek, ...kayit } = store;
  const dosya = new File([yedekle(kayit)], ad, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [dosya] })) {
    try { await navigator.share({ files: [dosya] }); } catch (e) { return e.name === 'AbortError' ? undefined : yGoster('Yedek alınamadı, bir daha dene'); }
  } else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(dosya);
    a.download = ad;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  store.yedek = Date.now(); save();
  yGoster();
}
$('yAl').onclick = yedekAl;
$('yAc').onclick = () => $('yDosya').click();
$('yDosya').onchange = async (e) => {
  const dosya = e.target.files[0];
  e.target.value = '';
  if (!dosya) return;
  gelen = yedekOku(await dosya.text().catch(() => ''));
  yGoster(gelen ? undefined : 'Bu dosya bir Üfle yedeği değil');
};
$('yVazgec').onclick = () => { gelen = null; yGoster(); };
$('yTamam').onclick = () => { Object.assign(store, ilkKayit(), gelen.kayit, { yedek: +gelen.tarih }); save(); location.reload(); };
navigator.storage?.persist?.().catch(() => {}); // telefon yer açarken kayıtları silmesin

/* ---------- ayarlar ve düğmeler ---------- */
function setA4(v) {
  store.a4 = tracker.a4 = listener.a4 = Math.max(435, Math.min(446, v));
  save();
  text('a4', `${store.a4} Hz`);
}
const setDebug = (v) => { store.debug = v; save(); $('raw').hidden = !v; $('debug').checked = v; };

$('settings').onclick = () => { gelen = null; yGoster(); $('prefs').showModal(); };
$('a4down').onclick = () => setA4(store.a4 - 1);
$('a4up').onclick = () => setA4(store.a4 + 1);
$('debug').onchange = (e) => setDebug(e.target.checked);
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
}
$('bGo').onclick = () => { tur = bittiMi(store.pratik); bStart(); };
$('bPlay').onclick = bCal;
$('goalDown').onclick = () => setGoal(-1);
$('goalUp').onclick = () => setGoal(1);
for (const [id, d] of [['calPrev', -1], ['calNext', 1]]) $(id).onclick = () => { calAt.setMonth(calAt.getMonth() + d); tShow(); };
$('back').onclick = () => { if (view === 'bugun' && (adim || !$('bPick').hidden)) return bEnter(); if (view === 'ezgi' && tune) return eEnter(); location.hash = ''; };
$('retry').onclick = () => { if (view === 'uzun') setTarget(store.target); if (view === 'av') aEnter(); if (view === 'bugun') { $('notice').hidden = true; $('bugun').hidden = false; return bDevam(); } listen(); };
$('uNote').onclick = openNotes;
$('prev').onclick = () => setTarget(store.target - 1);
$('next').onclick = () => setTarget(store.target + 1);
$('aAgain').onclick = aEnter;
$('eReset').onclick = () => eHush(() => eGo(0));
$('ePlay').onclick = () => (isPlaying() ? eHush(() => eGo(step)) : ePlay());
$('eGeri').onclick = () => eHush(eGeri);

/* Nota kâğıdı: parçanın bütün notaları tek sayfada. Mikrofon kapanır, ekran açık kalır */
let kagitKilit = null, buyuk = false;
function kagitCiz() {
  const { clientWidth: en, clientHeight: boy } = $('kSayfa');
  const olcek = drawSayfa($('kNotalar'), eNotalar(), en, buyuk ? Infinity : boy);
  text('kBoy', buyuk ? 'Tek sayfa' : 'Büyüt');
  $('kBoy').style.visibility = buyuk || olcek < EN_BUYUK ? '' : 'hidden'; // kısa parça zaten en büyük
}
async function ekranAcik() {
  try {
    const l = await navigator.wakeLock?.request('screen');
    if ($('sayfa').open && !kagitKilit) kagitKilit = l; else l?.release();
  } catch {}
}
$('eKagit').onclick = () => {
  eSilence();
  mic.stop();
  flushDay();
  $('ear').style.setProperty('--on', 0);
  text('kAd', tune.name);
  buyuk = false;
  $('sayfa').showModal();
  kagitCiz();
  $('kSayfa').scrollTop = 0;
  ekranAcik();
};
$('kBoy').onclick = () => { buyuk = !buyuk; kagitCiz(); $('kSayfa').scrollTop = 0; };
$('sayfa').onclose = () => {
  kagitKilit?.release().catch(() => {});
  kagitKilit = null;
  if (view === 'ezgi' && tune && !teaching && !document.hidden) eHush(() => eGo(step), true);
};
addEventListener('resize', () => { if ($('sayfa').open) kagitCiz(); });
$('eEdit').onclick = () => { eSilence(); eTeach(); };
$('eDone').onclick = ePractice;
$('eUndo').onclick = () => { eSilence(); song().splice(sel, 1); lens().splice(sel, 1); sel = sel === 0 && song().length ? 0 : sel - 1; lastT = null; save(); eShow(); };
$('ePrev').onclick = () => eMove(-1);
$('eNext').onclick = () => eMove(1);
$('eDefter').onclick = (e) => { const i = e.target.dataset?.i; if (i === undefined) return; eSilence(); sel = +i; lastT = null; const b = beatsOf(lens()[sel]); if (b) { dur = b; if (tapping) ePads(); } eShow(); };
$('eHear').onclick = () => {
  if (hearing) { eSilence(); return eShow(); }
  hearing = true;
  const from = Math.floor(Math.max(0, sel) / SATIR) * SATIR; // bulunduğun satırdan başlar
  text('eHear', 'Durdur');
  playNotes(song().slice(from).map((m, i) => ({ m, ms: lens()[from + i] ?? 450 })), store.a4, (i) => eShow(from + i), () => { eSilence(); eShow(); });
};
$('hat').checked = store.hat;
$('hat').onchange = (e) => { store.hat = e.target.checked; save(); paintHome(); };
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if ($('sayfa').open) { if (document.hidden) kagitKilit = null; else ekranAcik(); } else if (document.hidden) view === 'takip' || (view === 'bugun' && !adim) ? 0 : view === 'parmak' ? stopNotes() : editing() ? eSilence() : pause(); else if (!view) paintHome(); else if (view === 'takip') tEnter(); else if (view === 'bugun' && !adim) bEnter(); });
new ResizeObserver(drawRibbon).observe(cv);

for (const el of document.querySelectorAll('[data-tile]')) el.innerHTML = TILES[el.dataset.tile];
setA4(store.a4);
setDebug(store.debug);
if (location.hash) history.replaceState(null, '', location.pathname); // mikrofon için bir dokunuş gerekir
route();
if ('serviceWorker' in navigator && !window.Capacitor) navigator.serviceWorker.register('sw.js').catch(() => {});
