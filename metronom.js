// Defterim'in arkasındaki sessiz metronom: tek silik kol parçanın hızında sağa sola sallanır, her vuruşta bir yana varır.
// Çalan beklese de durmaz; çalan vuruştan çok kayarsa ona uyar.
const PAY = 0.25;           // çalan bu kadar vuruş kaysa da kol temposunu korur
const KAY_MS = 100;         // çalana uyarken yerine oturma hızı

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
  constructor(el) { this.el = el; this.kare = 0; }

  /** vurus: bir yandan öbürüne geçme süresi (ms). yer: ağırlığın inebileceği yer (px, kolun ucundan) */
  basla(vurus, faz, yer) {
    this.dur();
    if (!(vurus > 0) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.el.hidden = false;
    // Gerçek metronomdaki gibi: hızlı parçada ağırlık aşağıda durur
    this.el.style.setProperty('--agir', `${12 + Math.max(0, Math.min(1, (1000 - vurus) / 700)) * Math.max(0, yer - 12)}px`);
    const boy = this.el.clientHeight, aci = Math.min(24, (Math.atan((this.el.parentNode.clientWidth / 2 - 26) / boy) * 180) / Math.PI);
    this.kalan = 0;
    let t0 = performance.now();
    const adim = (t) => {
      const gecen = Math.max(0, t - t0), kay = this.kalan * Math.min(1, gecen / KAY_MS);
      t0 = Math.max(t, t0);
      this.kalan -= kay;
      this.faz += gecen / vurus + kay;
      this.el.style.transform = `rotate(${kol(this.faz) * aci}deg)`;
      this.kare = requestAnimationFrame(adim);
    };
    this.faz = faz;
    this.kare = requestAnimationFrame(adim);
  }

  /** yer: şu an kaçıncı vuruşta olunduğu. pay: 0 ise tam oturur */
  esitle(yer, pay) { if (this.kare) this.kalan += uyum(this.faz + this.kalan, yer, pay); }

  dur() { cancelAnimationFrame(this.kare); this.kare = 0; this.el.hidden = true; }
}
