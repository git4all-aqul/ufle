// iPhone ve Android derlemesi için uygulama dosyalarını www/ klasörüne toplar. www/ repoya girmez.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { extname, join } from 'node:path';
const root = join(import.meta.dirname, '..'), out = join(root, 'www');
const kinds = ['.html', '.css', '.js', '.svg', '.png', '.webmanifest'];
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of readdirSync(root)) if (kinds.includes(extname(f)) && f !== 'dev-server.js') cpSync(join(root, f), join(out, f));
for (const d of ['fonts', 'flute', 'img']) cpSync(join(root, d), join(out, d), { recursive: true });
