// Defterim'in arkasındaki sessiz metronom: silik çizgiler parçanın hızında ekran boyunca sağdan sola geçer,
// her vuruşta bir çizgi ortaya varır. Çalan beklese de durmaz; çalan vuruştan çok kayarsa ona uyar.
const HIZ = 0.15;           // çizgilerin hızı (px/ms): her parçada aynı, ağır parçada araları açılır
const PAY = 0.25;           // çalan bu kadar vuruş kaysa da çizgiler yerini korur
const KAY_MS = 300;         // çalana uyarken yerine oturma süresi

/** fark: çizgilerin kayacağı vuruş. Tam vuruşlar yalnızca sayıyı değiştirir, göze kayan kısım en çok yarım vuruştur. Döner: [sayının atlaması, kayma] */
export function uyum(faz, yer, sayi, pay = PAY) {
  let fark = (((yer - faz) % sayi) + sayi) % sayi;
  if (fark > sayi / 2) fark -= sayi;
  if (Math.abs(fark) <= pay) return [0, 0];
  const tam = Math.round(fark);
  return [tam, fark - tam];
}

export class Metronom {
  constructor(el) { this.el = el; this.kare = 0; this.vurus = 0; }

  /** vurus: iki çizgi arası (ms). sayi: ölçüdeki vuruş; 0 ise ölçü bilinmiyor, çizgiler eş ve sayısızdır */
  basla(vurus, sayi, faz = 0) {
    this.dur();
    if (!(vurus > 0) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.vurus = vurus; this.sayi = sayi || 1; this.kalan = 0;
    this.ara = Math.max(48, vurus * HIZ);
    const yan = this.sayi * Math.ceil((this.el.clientWidth / 2 / this.ara + 1) / this.sayi);
    this.el.replaceChildren(...Array.from({ length: 2 * yan + this.sayi + 1 }, (_, i) => {
      const c = document.createElement('i'), k = i - yan, no = ((k % this.sayi) + this.sayi) % this.sayi;
      c.style.left = `${k * this.ara}px`;
      if (sayi) { c.textContent = no + 1; if (!no) c.className = 'bas'; }
      return c;
    }));
    this.faz = faz;
    this.t = performance.now();
    const adim = (t) => {
      const gecen = Math.max(0, t - this.t);
      this.t = t;
      const kay = this.kalan * Math.min(1, gecen / KAY_MS * 3);
      this.kalan -= kay;
      this.faz += gecen / this.vurus + kay;
      this.#koy();
      this.kare = requestAnimationFrame(adim);
    };
    this.#koy();
    this.kare = requestAnimationFrame(adim);
  }

  /** yer: şu an ölçünün kaçıncı vuruşunda olunduğu (0'dan). pay: 0 ise tam oturur */
  esitle(yer, pay) {
    if (!this.kare) return;
    const [tam, kay] = uyum(this.faz + this.kalan, yer, this.sayi, pay);
    this.faz += tam;
    this.kalan += kay;
  }

  dur() { cancelAnimationFrame(this.kare); this.kare = 0; this.vurus = 0; this.el.replaceChildren(); }

  #koy() { this.el.style.transform = `translate3d(${-(((this.faz % this.sayi) + this.sayi) % this.sayi) * this.ara}px, 0, 0)`; }
}
