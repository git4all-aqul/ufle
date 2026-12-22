// Tarayıcıda çalışır: gri tonlu çizimi kâğıda basılmış gibi yapar, renkli parçalara kâğıt dokusu verir.
export async function isle({ svg, w, h, olcek, tur }) {
  const W = Math.round(w * olcek), H = Math.round(h * olcek);
  const im = new Image();
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await im.decode();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  let s = 987654321; const r = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
  const n = new Float32Array(W * H); for (let i = 0; i < n.length; i++) n[i] = r() + r() + r() - 1.5;
  const LW = Math.ceil(W / 9) + 2, L = new Float32Array(LW * (Math.ceil(H / 9) + 2)).map(() => r() - 0.5); // iri leke
  const leke = (x, y) => { const a = x / 9, b = y / 9, i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * LW + i; return (L[k] * (1 - u) + L[k + 1] * u) * (1 - v) + (L[k + LW] * (1 - u) + L[k + LW + 1] * u) * v; };
  const DUO = { gri: [[21, 18, 17], [122, 110, 94], [240, 225, 195]], pirinc: [[28, 17, 10], [196, 124, 24], [250, 226, 168]] }[tur];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const k = i * 4; if (!d[k + 3]) continue;
    const gr = (n[i] * 0.62 + n[Math.max(0, i - 1)] * 0.38 + n[Math.max(0, i - W)] * 0.3), lk = leke(x, y);
    if (DUO) {
      let v = d[k] / 255; v = v + 0.35 * (v * v * (3 - 2 * v) - v);
      v += gr * (0.11 + 0.22 * v * (1 - v)) + lk * 0.05; v = Math.max(0, Math.min(1, v));
      const [a, b, t] = v < 0.5 ? [DUO[0], DUO[1], v * 2] : [DUO[1], DUO[2], v * 2 - 1];
      for (let c = 0; c < 3; c++) d[k + c] = a[c] + (b[c] - a[c]) * t;
    } else { const m = 1 + gr * 0.085 + lk * 0.035; for (let c = 0; c < 3; c++) d[k + c] = Math.min(255, d[k + c] * m); }
  }
  g.putImageData(id, 0, 0);
  return cv;
}
