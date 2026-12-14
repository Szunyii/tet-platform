// Egyszeri / frissítő script: a `flag-icons` (MIT, devDependency) 4:3-as SVG-zászlói közül a
// `lib/orszagok.ts` szótárának országaié a `public/zaszlok/<kod>.svg` alá (kisbetűs ISO-kód), a
// licenccel együtt. A térkép országadatlapja innen tölti a zászlót: nincs CDN, és csak a kiválasztott
// ország képe töltődik le. Futtatás: `node scripts/zaszlok.mjs` (a repó gyökeréből); a kimenet commitolandó.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const forras = 'node_modules/flag-icons';
const cel = 'public/zaszlok';
const kodok = [...readFileSync('lib/orszagok.ts', 'utf8').matchAll(/kod: '([A-Z]{2})'/g)].map((m) => m[1].toLowerCase());
if (kodok.length === 0) throw new Error('Nem található országkód a lib/orszagok.ts-ben.');

rmSync(cel, { recursive: true, force: true });
mkdirSync(cel, { recursive: true });
const hianyzik = [];
for (const k of new Set(kodok)) {
  const f = join(forras, 'flags/4x3', `${k}.svg`);
  if (existsSync(f)) copyFileSync(f, join(cel, `${k}.svg`));
  else hianyzik.push(k);
}
copyFileSync(join(forras, 'LICENSE'), join(cel, 'LICENSE'));
console.log(`${readdirSync(cel).length - 1} zászló másolva → ${cel}${hianyzik.length ? `; nincs zászló: ${hianyzik.join(', ')}` : ''}`);
