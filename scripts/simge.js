// Uygulama simgelerini afişten üretir: npm run simge. Playwright ve Chromium gerekir.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afis } from '../resim.js';
const { chromium } = createRequire(process.env.PLAYWRIGHT_KOK ?? import.meta.url)('playwright');
const kok = join(import.meta.dirname, '..');
const css = readFileSync(join(kok, 'style.css'), 'utf8').match(/:root[^{]*\{[^}]*\}/g).join('\n');
const gunler = Array.from({ length: 7 }, () => ({ on: true }));
const b = await chromium.launch();
for (const [yol, n] of [['ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', 1024], ['icon-512.png', 512], ['icon-180.png', 180]]) {
  const p = await b.newPage({ viewport: { width: n, height: n } });
  await p.setContent(`<style>${css} body{margin:0;background:var(--bg)}${readFileSync(join(kok, 'style.css'), 'utf8').match(/\.gun[^{]*\{[^}]*\}/g).join('')}svg{width:100vw;height:100vh;display:block}</style>${afis(gunler, true).replace('0 0 390 470', '112 50 290 290')}`);
  await p.screenshot({ path: join(kok, yol) });
}
await b.close();
