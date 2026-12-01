import type { StaticImageData } from 'next/image';
import svg from './vilagterkep.svg';

// A statikusan importált SVG típusa a Nextben `any`; az explicit típus teszi ellenőrizhetővé az `src`-t.
const { src }: StaticImageData = svg;

/**
 * A bejelentkező oldal háttere: a szárazföldek pontrajza Budapest-középpontú vetületben, a gyűrűk
 * Budapesttől kifelé halványulnak be. A képet a `scripts/login-vilagterkep.ts` írja (kézzel ne szerkeszd).
 *
 * Tiszta dekoráció: a képernyőolvasó elől rejtett, az egérkezelést nem fogja el. A szülőtől
 * `relative isolate overflow-hidden`-t vár: a rajz abszolút pozícióval a szülő közepére kerül, a `-z-10`
 * a tartalom mögé teszi, az `isolate` pedig nem engedi a szülő mögé, a lap hátterébe.
 *
 * Az `<img>` `fetchPriority="low"`: az űrlap legyen kész előbb, a háttér ráér utána betöltődni.
 *
 * Az animáció az SVG-ben van (a fájl saját `<style>`-ja), mert képként betöltve is a betöltéskor indul,
 * nem kell hozzá kliens-kód, és a komponens Server Component maradhat. Csökkentett mozgásnál viszont az
 * oldal választ álló változatot: a képként betöltött SVG-ben a `prefers-reduced-motion` szabályt a
 * Chromium figyelmen kívül hagyja, ezért a `<source media>` az `#allo` töredékkel hivatkozott változatot
 * adja, amelyben a `:target` miatt nincs animáció.
 */
export function Vilagterkep() {
  return (
    <picture
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[max(1500px,118vw)] -translate-1/2 select-none"
    >
      <source media="(prefers-reduced-motion: reduce)" srcSet={`${src}#allo`} />
      <img src={src} alt="" fetchPriority="low" decoding="async" className="size-full max-w-none" />
    </picture>
  );
}
