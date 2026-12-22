// Bütün çizimleri img/ klasörüne basar. Kullanım: npm run cizim [-- ad ...]
// Playwright ve Chromium gerekir (uygulamanın kendisi kullanmaz).
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sahne } from './sahne.js';
import { KUCUK } from './kucuk.js';
const { chromium } = createRequire(process.env.PLAYWRIGHT_KOK ?? import.meta.url)('playwright');

const kok = join(import.meta.dirname, '..'), istenen = process.argv.slice(2);
const HEPSI = { 'sahne-bere': { w: 390, h: 520, olcek: 2.4, kat: sahne(true) }, sahne: { w: 390, h: 520, olcek: 2.4, kat: sahne(false) }, ...KUCUK };
// Kâğıt dokusu: çok hafif, döşenebilir gren
const KAGIT = `(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),i=g.createImageData(256,256);let s=77;const r=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296};
  for(let k=0;k<i.data.length;k+=4){const v=r()+r()-1,a=v>0?255:0;i.data[k]=i.data[k+1]=i.data[k+2]=a;i.data[k+3]=Math.abs(v)*22}g.putImageData(i,0,0);return c.toDataURL('image/png')})()`;

mkdirSync(join(kok, 'img'), { recursive: true });
const b = await chromium.launch(), p = await b.newPage();
const isle = readFileSync(join(import.meta.dirname, 'isle.js'), 'utf8').replace('export ', '');
const yaz = (yol, url) => writeFileSync(join(kok, yol), Buffer.from(url.split(',')[1], 'base64'));
for (const [ad, { w, h, olcek, kat, bicim }] of Object.entries(HEPSI)) {
  if (istenen.length && !istenen.includes(ad)) continue;
  const katlar = kat.map(([tur, g]) => ({ tur, w, h, olcek, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${g}</svg>` }));
  const boylar = bicim ? [1024, 512, 180] : [0];
  const cikan = await p.evaluate(`(async()=>{${isle};const o=document.createElement('canvas');o.width=${Math.round(w * olcek)};o.height=${Math.round(h * olcek)};const g=o.getContext('2d');
    for(const k of ${JSON.stringify(katlar)})g.drawImage(await isle(k),0,0);
    return ${JSON.stringify(boylar)}.map(n=>{if(!n)return o.toDataURL('image/webp',.8);const c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(o,0,0,n,n);return c.toDataURL('image/png')})})()`);
  if (bicim) { yaz('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', cikan[0]); yaz('icon-512.png', cikan[1]); yaz('icon-180.png', cikan[2]); }
  else yaz(`img/${ad}.webp`, cikan[0]);
}
if (!istenen.length || istenen.includes('kagit')) yaz('img/kagit.png', await p.evaluate(KAGIT));
await b.close();
