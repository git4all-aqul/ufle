// Uygulama simgelerini afişten üretir: npm run simge. Playwright ve Chromium gerekir.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afis } from '../resim.js';
const { chromium } = createRequire(process.env.PLAYWRIGHT_KOK ?? import.meta.url)('playwright');
const kok = join(import.meta.dirname, '..');
const css = readFileSync(join(kok, 'style.css'), 'utf8').match(/:root[^{]*\{[^}]*\}/g).join('\n');
// Sayfanın adresi yok: dokular içine gömülür
const gom = (s) => s.replace(/img\/[\w-]+\.png/g, (yol) => `data:image/png;base64,${readFileSync(join(kok, yol), 'base64')}`);
const b = await chromium.launch();
for (const [yol, n] of [['ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', 1024], ['icon-512.png', 512], ['icon-180.png', 180]]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(gom(`<style>${css} body{margin:0;background:var(--bg) var(--kagit)}svg{position:absolute;inset:0;width:100vw;height:100vh}</style>${afis(true).replaceAll('21 24 390 446', '112 50 290 290')}`), { waitUntil: 'load' });
  await p.screenshot({ path: join(kok, yol) });
}
await b.close();
