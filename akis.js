// Akan dizek: ortadaki çizgi sabit durur, notalar sola akar. Sıradaki nota çizgiye gelip çalınmayı bekler.
import { drawFlow } from './staff.js';

const OLCEK = 1.3;     // dizek biriminden piksele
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
    this.#surukle(dokun);
  }

  ciz(notalar) {
    const { xs, en, boy } = drawFlow(this.zemin, this.serit, notalar);
    this.xs = xs.map((x) => x * OLCEK);
    this.el.style.height = this.serit.style.height = `${boy * OLCEK}px`;
    this.serit.style.width = `${en * OLCEK}px`;
    this.nt = [...this.serit.querySelectorAll('.nt')];
    this.#koy(0);
  }

  /** at: sıradaki nota. at === nota sayısı: hepsi çalındı */
  boya(at) {
    const bitti = at >= this.nt.length;
    this.nt.forEach((g, i) => g.setAttribute('class', `nt ${bitti || i === at ? 'now' : i < at ? 'done' : ''}`));
  }

  /** i. notayı ms içinde çizgiye getirir. takip: örnek çalarken; o sırada elle bakılıyorsa karışmaz */
  git(i, ms, takip = false) {
    if (takip && performance.now() - this.elde < BAKIS_MS) return;
    const bas = this.yer, son = this.xs[Math.max(0, Math.min(this.xs.length - 1, i))], t0 = performance.now();
    cancelAnimationFrame(this.kare);
    if (!(ms > 0) || matchMedia('(prefers-reduced-motion: reduce)').matches) return this.#koy(son);
    const adim = (t) => {
      const p = Math.max(0, Math.min(1, (t - t0) / ms));
      this.#koy(bas + (son - bas) * p);
      if (p < 1) this.kare = requestAnimationFrame(adim);
    };
    this.kare = requestAnimationFrame(adim);
  }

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
