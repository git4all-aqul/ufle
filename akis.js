// Akan dizek: ortadaki çizgi sabit durur, notalar sola akar. Sıradaki nota çizgiye gelip çalınmayı bekler.
// Alttaki şerit notanın uzunluğudur, ses tutuldukça dolar.
import { drawFlow } from './staff.js';

const OLCEK = 1.25;    // dizek biriminden piksele
const BAKIS_MS = 2000; // elle bakıldıktan sonra örnek çalarken geri dönme süresi

export class Akis {
  constructor(el, dokun) {
    this.el = el;
    this.xs = [0];   // notaların yeri (px)
    this.yer = 0;    // çizgideki yer (px)
    this.kare = 0;
    this.elde = -Infinity;
    el.innerHTML = '<svg class="staff zemin" preserveAspectRatio="xMinYMid slice" aria-hidden="true"></svg><b></b><div><div class="serit"><svg class="staff" aria-hidden="true"></svg><i><u></u></i></div></div>';
    [this.zemin, this.notalar] = el.querySelectorAll('svg');
    this.serit = el.querySelector('.serit');
    this.akan = el.querySelector('i'); // dolmakta olan şerit; her karede bütün dizek yeniden çizilmesin diye ayrı durur
    this.dolgu = [];
    this.#surukle(dokun);
  }

  /** olcu: { olcu, giris }, tunes.js'teki gibi; yoksa ölçü çizgisi çıkmaz */
  ciz(notalar, olcu) {
    const { xs, en, boy, dolgu } = drawFlow(this.zemin, this.notalar, notalar, olcu);
    this.xs = xs.map((x) => x * OLCEK);
    this.dolgu = dolgu.map((d) => ({ ...d, oran: 0 }));
    this.akanda = -1; this.akan.hidden = true;
    this.el.style.height = this.serit.style.height = `${boy * OLCEK}px`;
    this.serit.style.width = `${en * OLCEK}px`;
    this.nt = [...this.notalar.querySelectorAll('.nt')];
    this.dur();
    this.#koy(0);
  }

  /** at: sıradaki nota. calan: ondan önceki nota hâlâ ses veriyor. at === nota sayısı: hepsi çalındı */
  boya(at, calan = false) {
    const n = this.nt.length, simdi = calan ? at - 1 : at;
    this.nt.forEach((g, i) => { const c = `nt ${simdi >= n || i === simdi ? 'now' : i < simdi ? 'done' : ''}`; if (g.getAttribute('class') !== c) g.setAttribute('class', c); });
    if (!calan) for (let i = at; i < n; i++) this.doldur(i, 0);
  }

  /** i. notanın şeridini boyar. oran: 0-1 */
  doldur(i, oran) {
    const d = this.dolgu[i], o = Math.min(1, oran);
    if (!d) return;
    const doluyor = o > 0 && o < 1;
    if (this.akanda >= 0 && (this.akanda !== i || !doluyor)) { const a = this.dolgu[this.akanda]; this.akanda = -1; this.akan.hidden = true; this.#yaz(a, a.oran); }
    if (!doluyor) return this.#yaz(d, o);
    if (this.akanda !== i) {
      this.akanda = i; this.akan.hidden = false;
      Object.assign(this.akan.style, { left: `${d.x * OLCEK}px`, top: `${d.y * OLCEK}px`, width: `${d.w * OLCEK}px`, height: `${d.h * OLCEK}px` });
    }
    d.oran = o;
    this.akan.firstChild.style.transform = `translate3d(${(o - 1) * 100}%, 0, 0)`;
  }
  #yaz(d, oran) { d.oran = oran; if (d.yazili !== oran) d.e.setAttribute('width', d.w * (d.yazili = oran)); }

  /** i. notayı ms içinde çizgiye getirir. tut: bu sırada bir önceki notanın şeridi bu sürede dolar (ms). yumusak: birden durmaz, çizgiye yaklaşırken yavaşlar */
  git(i, ms, tut = 0, yumusak = false) {
    const bas = this.yer, son = this.xs[Math.max(0, Math.min(this.xs.length - 1, i))], t0 = performance.now(), hareket = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.dur();
    if (!(ms > 0)) return this.#koy(son);
    if (!hareket) this.#koy(son);
    const adim = (t) => {
      const gecen = Math.max(0, t - t0), u = gecen / ms, p = yumusak && u > 0.7 ? (u > 2.5 ? 1 : 1 - 0.3 * Math.exp((0.7 - u) / 0.3)) : Math.min(1, u);
      if (hareket) this.#koy(bas + (son - bas) * p);
      if (tut) this.doldur(i - 1, gecen / tut);
      if ((p < 1 && hareket) || gecen < tut) this.kare = requestAnimationFrame(adim);
    };
    this.kare = requestAnimationFrame(adim);
  }

  /** Örnek çalarken elle bakılıyorsa ekrana karışma */
  get bakiyor() { return performance.now() - this.elde < BAKIS_MS; }

  dur() { cancelAnimationFrame(this.kare); }

  #koy(x) {
    this.yer = Math.max(this.xs[0] ?? 0, Math.min(this.xs.at(-1) ?? 0, x));
    this.serit.style.transform = `translate3d(${-this.yer}px, 0, 0)`;
  }

  // Parmakla sağa sola bakmak çalınan yeri değiştirmez, notaya dokunmak değiştirir
  #surukle(dokun) {
    let x0 = null, bas = 0, tasindi = false, kayiyor = false, hiz = 0, sonX = 0, sonT = 0;
    this.el.onpointerdown = (e) => { if (!e.isPrimary) return; x0 = sonX = e.clientX; bas = this.yer; sonT = e.timeStamp; hiz = 0; tasindi = false; if (kayiyor) { kayiyor = false; this.dur(); } };
    this.el.onpointermove = (e) => {
      if (x0 === null || !e.isPrimary) return;
      if (!tasindi && Math.abs(e.clientX - x0) < 8) return;
      if (!tasindi) { tasindi = true; this.dur(); x0 = e.clientX; bas = this.yer; this.el.setPointerCapture(e.pointerId); }
      const dt = e.timeStamp - sonT;
      if (dt > 0) hiz = hiz * 0.4 + ((sonX - e.clientX) / dt) * 0.6;
      sonX = e.clientX; sonT = e.timeStamp;
      this.elde = performance.now();
      this.#koy(bas + x0 - e.clientX);
    };
    const birak = (e) => {
      if (x0 === null || !e.isPrimary) return;
      x0 = null;
      if (!tasindi || e.timeStamp - sonT > 80) return; // savrulmadı
      let t = performance.now();
      const kay = (s) => {
        const dt = Math.max(0, s - t);
        t = s;
        this.#koy(this.yer + hiz * dt);
        hiz *= 0.997 ** dt;
        this.elde = performance.now();
        if ((kayiyor = Math.abs(hiz) > 0.03)) this.kare = requestAnimationFrame(kay);
      };
      kayiyor = true;
      this.kare = requestAnimationFrame(kay);
    };
    this.el.onpointerup = this.el.onpointercancel = birak;
    const sec = (e) => { const i = e.target.dataset?.i; if (!tasindi && i !== undefined) { this.elde = -Infinity; dokun(+i); } };
    this.el.onclick = sec;
    // Tarayıcı, savurmanın hemen ardındaki dokunuşa click üretmeyebiliyor
    this.el.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); if (!e.touches.length) sec(e); });
  }
}

const KOPMA_MS = 150; // bundan uzun kesilen ses bitmiştir
export const DUYMA_MS = 100; // notanın başlamasıyla duyulması arası
/** Çalanın hızı: yazılı sürenin kaç katında çaldığı. Son beş notanın ortancası; dörtten uzunu duraklamadır, sayılmaz */
export function calisHizi(oranlar, yeni) {
  if (yeni < 4) oranlar.push(yeni);
  if (oranlar.length > 5) oranlar.shift();
  const s = [...oranlar].sort((a, b) => a - b), k = s.length >> 1;
  return s.length ? Math.max(0.7, Math.min(2.5, s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2)) : 1;
}
/** Notanın yazılı süresinin ne kadarı tutuldu; beşte dördü yeter, tam sayılır */
const tutulan = (n) => { const o = (n.son - n.t + DUYMA_MS) / n.ms; return o < 0.8 ? o : 1; };
/** Çalanın tuttuğu nota: şeridi dolar, sıradaki nota onun süresi kadar sonra çizgiye varır. Süreler çalanın kendi hızına göre uzar */
export class Tutma {
  constructor(akis) { this.akis = akis; this.sifirla(); }
  birak() { this.nota = this.once = null; }
  /** Yeni parça: çalanın hızı henüz bilinmiyor */
  sifirla() { this.birak(); this.oranlar = []; this.tempo = 1; }
  /** i. nota (m) t anında duyuldu. ms: yazılı süresi, es: ardındaki es (ms) */
  basla(i, m, ms, es, t) {
    const n = this.nota, o = this.once;
    if (n) this.akis.doldur(n.i, tutulan(n)); // sıradaki nota erken geldi
    if (o && i === o.i + 1 && t > o.t) this.tempo = calisHizi(this.oranlar, (t - o.t) / o.sure);
    this.once = { i, t, sure: ms + es };
    const gor = ms * this.tempo, ara = (ms + es) * this.tempo;
    this.nota = { i, m, t, ms, gor, ara, son: t };
    this.akis.boya(i + 1, true);
    this.akis.git(i + 1, Math.max(60, ara - DUYMA_MS), Math.max(60, gor - DUYMA_MS), true);
  }
  /** Ses sürdükçe şerit dolar; erken kesilirse yarım kalır, notalar akmayı sürdürür */
  kare(r, t, sira) {
    const n = this.nota;
    if (!n) return;
    // Ses bir an oktavına sıçrar ya da kaybolursa nota kesilmiş sayılmaz
    if (r.note !== null && (r.note - n.m) % 12 === 0) n.son = t;
    const oran = tutulan(n), gecen = t - n.t + DUYMA_MS;
    if (oran < 1 ? t - n.son < KOPMA_MS : gecen < n.gor) return;
    this.nota = null;
    if (oran < 1) this.akis.git(sira, Math.max(200, n.ara - gecen), 0, true);
    this.akis.doldur(n.i, oran);
    this.akis.boya(sira);
  }
}
