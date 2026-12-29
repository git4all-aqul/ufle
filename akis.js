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
    el.innerHTML = '<svg class="staff zemin" preserveAspectRatio="xMinYMid slice" aria-hidden="true"></svg><b></b><div><svg class="staff serit" aria-hidden="true"></svg></div>';
    [this.zemin, this.serit] = el.querySelectorAll('svg');
    this.dolgu = [];
    this.#surukle(dokun);
  }

  /** olcu: { olcu, giris }, tunes.js'teki gibi; yoksa ölçü çizgisi çıkmaz */
  ciz(notalar, olcu) {
    const { xs, en, boy, dolgu } = drawFlow(this.zemin, this.serit, notalar, olcu);
    this.xs = xs.map((x) => x * OLCEK);
    this.dolgu = dolgu;
    this.el.style.height = this.serit.style.height = `${boy * OLCEK}px`;
    this.serit.style.width = `${en * OLCEK}px`;
    this.nt = [...this.serit.querySelectorAll('.nt')];
    this.dur();
    this.#koy(0);
  }

  /** at: sıradaki nota. calan: ondan önceki nota hâlâ ses veriyor. at === nota sayısı: hepsi çalındı */
  boya(at, calan = false) {
    const n = this.nt.length, simdi = calan ? at - 1 : at;
    this.nt.forEach((g, i) => g.setAttribute('class', `nt ${simdi >= n || i === simdi ? 'now' : i < simdi ? 'done' : ''}`));
    if (!calan) for (let i = at; i < n; i++) this.doldur(i, 0);
  }

  /** i. notanın şeridini boyar. oran: 0-1 */
  doldur(i, oran) { const d = this.dolgu[i]; d?.e.setAttribute('width', d.w * Math.min(1, oran)); }

  /** i. notayı ms içinde çizgiye getirir. tut: bu sırada bir önceki notanın şeridi bu sürede dolar (ms) */
  git(i, ms, tut = 0) {
    const bas = this.yer, son = this.xs[Math.max(0, Math.min(this.xs.length - 1, i))], t0 = performance.now(), hareket = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.dur();
    if (!(ms > 0)) return this.#koy(son);
    if (!hareket) this.#koy(son);
    const adim = (t) => {
      const gecen = Math.max(0, t - t0), p = Math.min(1, gecen / ms);
      if (hareket) this.#koy(bas + (son - bas) * p);
      if (tut) this.doldur(i - 1, gecen / tut);
      if (p < 1 && (hareket || tut)) this.kare = requestAnimationFrame(adim);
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
/** Çalanın tuttuğu nota: şeridi dolar, sıradaki nota onun süresi kadar sonra çizgiye varır */
export class Tutma {
  constructor(akis) { this.akis = akis; this.nota = null; }
  birak() { this.nota = null; }
  /** i. nota (m) t anında duyuldu. ms: yazılı süresi, es: ardındaki es (ms) */
  basla(i, m, ms, es, t) {
    this.nota = { i, m, t, ms, son: t };
    this.akis.boya(i + 1, true);
    this.akis.git(i + 1, Math.max(60, ms + es - DUYMA_MS), Math.max(60, ms - DUYMA_MS));
  }
  /** Ses sürdükçe şerit dolar; erken kesilirse yarım kalır ve sıradaki nota beklemeden çizgiye gelir */
  kare(r, t, sira) {
    const n = this.nota;
    if (!n) return;
    // Ses bir an oktavına sıçrar ya da kaybolursa nota kesilmiş sayılmaz
    if (r.note !== null && (r.note - n.m) % 12 === 0) n.son = t;
    const oran = (n.son - n.t + DUYMA_MS) / n.ms;
    if (oran < 1 && t - n.son < KOPMA_MS) return;
    this.nota = null;
    if (oran < 0.8) this.akis.git(sira, 200);
    this.akis.doldur(n.i, oran < 0.8 ? oran : 1);
    this.akis.boya(sira);
  }
}
