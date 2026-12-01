/// <reference types="next/image-types/global" />
import type { StaticImageData } from 'next/image';
import svg from './vilagterkep.svg';

// A statikusan importált SVG típusa a Nextben `any`; az explicit típus teszi ellenőrizhetővé az `src`-t. A fenti
// hivatkozás azért kell, mert a `*.svg` típusát különben csak a `next-env.d.ts` adná, amelyet a Next generál, és
// nincs a repóban, ezért a `tsc` friss klónban elbukna.
const { src }: StaticImageData = svg;

/**
 * A bejelentkező oldal háttere: a szárazföldek pontrajza Budapest-középpontú vetületben, a gyűrűk
 * Budapesttől kifelé halványulnak be. A képet a `scripts/login-vilagterkep.ts` írja (kézzel ne szerkeszd).
 *
 * Tiszta dekoráció: a képernyőolvasó elől rejtett, az egérkezelést nem fogja el, és a `select-none` kell:
 * nélküle a Ctrl/Cmd+A az egész hátteret kijelölésszínűre festené. Kényszerített színeknél
 * (`forced-colors:hidden`) a rajz eltűnik: a böngésző a kép pontjait nem színezi át, így sötét
 * kontrasztmódban a pontok kontrasztja a háttérrel 1,88:1-ről 10,2:1-re nőne. A szülőtől
 * `relative isolate overflow-clip`-et vár (a `hidden`-nel szemben kódból sem görgethető el a tartalom a
 * kilógó rajz felé): a rajz abszolút pozícióval a szülő közepére kerül, a `-z-10` a tartalom mögé teszi, az
 * `isolate` pedig nem engedi a szülő mögé, a lap hátterébe.
 *
 * Az `<img>` `fetchPriority="low"`: az űrlap legyen kész előbb, a háttér ráér utána betöltődni.
 *
 * Az animáció az SVG-ben van (a fájl saját `<style>`-ja), mert képként betöltve is a betöltéskor indul,
 * nem kell hozzá kliens-kód, és a komponens Server Component maradhat. Csökkentett mozgásnál az oldal
 * választja az álló változatot, nem az SVG-n belüli media query: a DevTools és a Playwright szimulált
 * beállítása nem jut el a képként betöltött SVG-be (a böngésző valódi beállítása a Chromiumban igen), így a
 * működés szimulált beállítással is ellenőrizhető. A `<source media>` az `#allo` töredékkel hivatkozott
 * változatot adja, amelyben a `:target` miatt nincs animáció.
 */
export function Vilagterkep() {
  return (
    <picture
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[max(1500px,118vw)] -translate-1/2 select-none forced-colors:hidden"
    >
      <source media="(prefers-reduced-motion: reduce)" srcSet={`${src}#allo`} />
      <img src={src} alt="" fetchPriority="low" decoding="async" className="size-full max-w-none" />
    </picture>
  );
}
