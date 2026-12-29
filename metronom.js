// Defterim'deki küçük sessiz metronom: kol parçanın hızında sağa sola sallanır, her vuruşta bir yana varır.
// İlk notayla başlar; çalan beklese de durmaz, çalan vuruştan çok kayarsa ona uyar.
import { METRONOM } from './art.js';

const PAY = 0.25;           // çalan bu kadar vuruş kaysa da kol temposunu korur
const KAY_MS = 100;         // çalana uyarken yerine oturma hızı
const ACILMA_MS = 250;      // dururken ortada bekleyen kolun yana açılma ve ortaya dönme hızı
const ACI = 25;

/** Kolun yeri: tam sayılarda bir yanda (1: sağ, -1: sol). Salınım yanlarda biraz sert döner ki vuruş anı belli olsun */
export function kol(faz) {
  const p = ((faz % 2) + 2) % 2;
  return 0.6 * Math.cos(Math.PI * p) + 0.4 * (2 * Math.abs(p - 1) - 1);
}
/** Kolun çalana uymak için kayacağı vuruş, en çok yarım. yer: çalınan notanın vuruşu */
export function uyum(faz, yer, pay = PAY) {
  const fark = yer - faz - Math.round(yer - faz);
  return Math.abs(fark) <= pay ? 0 : fark;
}

export class Metronom {
  constructor(el) {
    this.el = el;
    el.innerHTML = METRONOM;
    this.kolu = el.querySelector('.kol');
    this.agir = el.querySelector('.agir');
    this.kare = 0; this.calar = false; this.acik = 0;
  }

  /** vurus: bir yandan öbürüne geçme süresi (ms). Gerçeğindeki gibi hızlı parçada ağırlık aşağıda durur */
  kur(vurus) {
    this.vurus = vurus;
    this.agir.setAttribute('transform', `translate(0 ${Math.max(0, Math.min(1, (1000 - vurus) / 700)) * 24})`);
  }

  /** yer: şu an kaçıncı vuruşta olunduğu. Duruyorsa oradan başlar. pay: 0 ise tam oturur */
  vur(yer, pay) {
    if (this.calar) { this.kalan += uyum(this.faz + this.kalan, yer, pay); return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.calar = true; this.faz = yer; this.kalan = 0;
    this.#yuru();
  }

  /** Kol ortaya dönüp bekler */
  dur() { this.calar = false; }

  #yuru() {
    cancelAnimationFrame(this.kare);
    let t0 = performance.now();
    const adim = (t) => {
      const gecen = Math.max(0, t - t0), kay = this.kalan * Math.min(1, gecen / KAY_MS);
      t0 = Math.max(t, t0);
      this.kalan -= kay;
      this.faz += gecen / this.vurus + kay;
      this.acik += ((this.calar ? 1 : 0) - this.acik) * Math.min(1, gecen / ACILMA_MS * 3);
      if (!this.calar && this.acik < 0.01) this.acik = 0;
      this.kolu.style.transform = `rotate(${kol(this.faz) * ACI * this.acik}deg)`;
      if (this.calar || this.acik) this.kare = requestAnimationFrame(adim);
    };
    this.kare = requestAnimationFrame(adim);
  }
}
