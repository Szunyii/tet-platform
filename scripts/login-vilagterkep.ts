/**
 * A bejelentkező oldal háttérrajzának előállítása: a szárazföld pontrácsa Budapest-középpontú,
 * távolságtartó azimutális vetületben. A pontok koncentrikus gyűrűkön állnak (egy gyűrű a Budapesttől
 * azonos távolságra lévő pontok sora), minden gyűrű egy `<path>`, hogy az SVG CSS-e gyűrűnként tudja
 * halványítani.
 *
 *   npx tsx scripts/login-vilagterkep.ts   – átírja az app/login/components/vilagterkep.svg-t
 *
 * A fájlt a script írja, kézzel nem szerkesztendő. A `/login` nyilvános, ezért a rajz kizárólag a
 * world-atlas szárazföldi partvonalából készül: nincs benne adatbázis, poszt, attasé, országnév vagy
 * országhatár – egyedül Budapest (a `lib/orszagok.ts` hazai országa) a vetület középpontja. A kimenet
 * determinisztikus (kerekített egész koordináták, rögzített rács), ezért az újrafuttatás ugyanazt a fájlt adja.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { geoAzimuthalEquidistant, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import atlasz from 'world-atlas/land-110m.json';
import { HAZAI_KOD, orszagByKod } from '../lib/orszagok';

const KIMENET = resolve(process.cwd(), 'app/login/components/vilagterkep.svg');

/** A Budapesttel átellenes pont távolsága (20 015 km) az SVG egységeiben, vagyis a vetület sugara. */
const SUGAR = 2000;
/**
 * A gyűrűk távolsága (260 km). A rajzon nagyjából ennyi egy gyűrűn a szomszédos pontok köze is; a
 * valóságban ez kifelé csökken (a szélső gyűrűn kb. 30 km).
 */
const KOZ = 26;
/** Az utolsó gyűrű a sugár ennyiszerese; e fölött a széli halványulás miatt már nem látszana pont. */
const SZEL = 0.9;

const hazai = orszagByKod(HAZAI_KOD);
if (!hazai) throw new Error(`Nincs „${HAZAI_KOD}” az országszótárban (lib/orszagok.ts).`);
const [hosszusag, szelesseg] = hazai.lonlat;

const topo = atlasz as unknown as Topology<{ land: GeometryCollection }>;
const szarazfold = feature(topo, topo.objects.land);
const vetulet = geoAzimuthalEquidistant()
  .rotate([-hosszusag, -szelesseg])
  .scale(SUGAR / Math.PI)
  .translate([0, 0]);

/** A gyűrű átlátszatlansága a sugár `t` arányánál: 25%-ig teljes, 60%-nál 0,55, 92%-nál eltűnik. */
function atlatszatlansag(t: number): number {
  if (t <= 0.25) return 1;
  if (t <= 0.6) return 1 - ((t - 0.25) / 0.35) * 0.45;
  return 0.55 * Math.max(0, 1 - (t - 0.6) / 0.32);
}

/** Két egész szám a lehető legrövidebben: a negatív előjel maga is elválaszt. */
const par = (x: number, y: number) => (y < 0 ? `${x}${y}` : `${x} ${y}`);

const gyuruk: string[] = [];
let pontok = 0;
for (let k = 0; (k + 1) * KOZ <= SUGAR * SZEL; k++) {
  const r = (k + 1) * KOZ;
  const n = Math.round((2 * Math.PI * r) / KOZ);
  let d = '';
  let elozo: [number, number] = [0, 0];
  for (let i = 0; i < n; i++) {
    // Minden második gyűrű fél lépéssel elforgatva, hogy a pontok ne rendeződjenek sugarakba.
    const szog = ((i + (k % 2) / 2) / n) * 2 * Math.PI;
    const x = Math.round(Math.sin(szog) * r);
    const y = Math.round(-Math.cos(szog) * r);
    const hely = vetulet.invert?.([x, y]);
    if (!hely || !geoContains(szarazfold, hely)) continue;
    // Egy pont = nulla hosszú szakasz kerek vonalvéggel. A relatív lépés a kerekített helyek
    // különbsége, ezért a kerekítési hiba nem halmozódik.
    d += d ? `m${par(x - elozo[0], y - elozo[1])}h0` : `M${par(x, y)}h0`;
    elozo = [x, y];
    pontok++;
  }
  if (d) gyuruk.push(`<path style="--i:${k}" stroke-opacity="${+atlatszatlansag(r / SUGAR).toFixed(2)}" d="${d}"/>`);
}

// A gyűrűk Budapesttől kifelé, egymás után halványodnak be. A #allo töredékkel betöltve (:target) nincs
// animáció; ezt kéri a Vilagterkep.tsx csökkentett mozgásnál (ott van az indok is).
const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" id="allo" viewBox="${-SUGAR} ${-SUGAR} ${2 * SUGAR} ${2 * SUGAR}" fill="none" stroke="#aab6c8" stroke-width="8.8" stroke-linecap="round">`,
  '<style>path{animation:be .7s calc(var(--i)*14ms) ease both}@keyframes be{from{opacity:0}}:target path{animation:none}</style>',
  ...gyuruk,
  '</svg>',
].join('\n');

writeFileSync(KIMENET, `${svg}\n`);
console.log(`${KIMENET}: ${pontok} pont, ${gyuruk.length} gyűrű, ${(svg.length / 1024).toFixed(1)} KB`);
