# Bejelentkező oldal: új megjelenés – implementációs terv

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bejelentkező oldal kapjon címet, letisztult kártyát és Budapest-középpontú, pontokból rajzolt világtérképet háttérnek, miközben a belépés működése nem változik.

**Architecture:** Egy egyszeri script állítja elő a commitolt, animált SVG-t. A `Vilagterkep` Server Component `<picture>`-ben jeleníti meg, csökkentett mozgásnál a `#allo` töredékkel, animáció nélkül. A page új elrendezést kap, és a shadcn tokeneket csak ezen az oldalon írja felül; a `LoginForm`-nak csak a megjelenése változik.

**Tech Stack:** Next.js 16.4 App Router (Turbopack), React 19, TypeScript 7, Tailwind CSS v4, shadcn/ui (base-nova), lucide-react; a scriptben d3-geo, topojson-client, world-atlas, tsx. Mind már telepítve van.

**Spec:** `docs/superpowers/specs/2026-12-01-login-dizajn-design.md`. Ág: `login-dizajn`.

**Tesztkeretrendszer nincs** (`CLAUDE.md`): a taskok ellenőrzése az `npx tsc --noEmit`, a generált fájl ellenőrzőösszege és a 3. task böngészős ellenőrzése. A terv értékei a projekt eldobható másolatában már kipróbáltak (35 sikeres böngészős ellenőrzés).

## Global Constraints

- **Csak ez az öt kódfájl változhat:** `scripts/login-vilagterkep.ts`, `app/login/components/vilagterkep.svg`, `app/login/components/Vilagterkep.tsx` (újak), `app/login/page.tsx`, `app/login/components/LoginForm.tsx`.
- **Nem változhat:** `app/globals.css`, `components/ui/*`, `app/layout.tsx`, `proxy.ts`, `lib/*`, `db/*`, `package.json`, `CLAUDE.md`. Nincs új csomag.
- A `CLAUDE.md`-ben a felhasználó nem commitolt szerkesztései vannak: `git add` csak a felsorolt fájlokra; `git add -A`, `git commit -a`, `git stash`, `git checkout -- …`, `git reset` tilos. Push tilos.
- A munkafában `npm run build`, `npm run dev` és `npm run db:*` **nem futhat** (a követett `data/tet.db`-hez nyúlnának). A build a 3. taskban, eldobható másolatban fut.
- Felületi szövegek szó szerint: „Nemzeti Innovációs Ügynökség”, „TéT Platform” (az egyetlen `h1`), „A tudományos és technológiai attasék belső munkakörnyezete”. A címkék, a gomb felirata („Bejelentkezés”, küldéskor „Bejelentkezés…”), a hibaüzenetek és a `metadata` (`title: 'Bejelentkezés'`) változatlanok.
- A `LoginForm` logikája (állapotok, `onSubmit`, `hibaSzoveg`, `signIn.email`, `router.replace(next)`, `disabled={pending}`) és a mezők attribútumai (`id`, `type`, `autoComplete`, `autoFocus`, `required`, `aria-*`) változatlanok. A mezők **nem kaphatnak `name`-et**: hidratálás előtti natív beküldésnél a jelszó a címsorba kerülne.
- A page session-ellenőrzése, a `biztonsagosNext` hívás és a hozzájuk tartozó kommentek változatlanok.
- Relatív importok, magyar kommentek; a kommentek az okot írják le, nem a kódot ismétlik.
- A commit-üzenetek vége: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Review Focus

A spec által nem említett helyzetek, a legvalószínűbbel kezdve. Mindet a 3. task 4. lépése ellenőrzi (zárójelben az ottani pont):

1. **Beküldés a JavaScript betöltődése előtt** (lassú hálózat): az űrlap látszik, és a natív beküldés nem teszi az e-mailt vagy a jelszót az URL-be (f/1).
2. **200%-os nagyítás vagy nagyon alacsony ablak** (640×320): a kártya teteje nem vágódik le, a gombig le lehet görgetni (f/2).
3. **Ugyanaz a szerverhiba kétszer egymás után:** a `role="alert"` elem új DOM-elem, ezért a képernyőolvasó újra felolvassa (f/3).
4. **A rajz nem töltődik be:** a kártya a helyén marad, nincs törött-kép ikon (f/4).
5. **Kényszerített színek** (Windows nagy kontraszt): a mezőknek és a gombnak látható kerete van (f/5).

---

### Task 1: A rajz (script, SVG, komponens)

**Files:**
- Create: `scripts/login-vilagterkep.ts`
- Create: `app/login/components/vilagterkep.svg` (a script írja, kézzel ne szerkeszd)
- Create: `app/login/components/Vilagterkep.tsx`

**Interfaces:**
- Consumes: `HAZAI_KOD`, `orszagByKod(kod)` (`lib/orszagok.ts`; az ország `lonlat`-ja `[hosszúság, szélesség]`).
- Produces: `export function Vilagterkep()` a `app/login/components/Vilagterkep.tsx`-ben, propok nélkül, Server Component (nincs `'use client'`). A szülőtől `relative isolate overflow-clip`-et vár, abszolút pozícióval annak közepére kerül.

- [ ] **Step 1: A generáló script**

`scripts/login-vilagterkep.ts`. Az algoritmus a jóváhagyott rajzot rögzíti, ezért pontosan ez legyen; a fejkomment írja le a célt, a futtatást (`npx tsx scripts/login-vilagterkep.ts`), és hogy a nyilvános oldal miatt a rajz csak partvonaladatból készül (nincs adatbázis, poszt, attasé, országnév vagy országhatár):

```ts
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
```

- [ ] **Step 2: A rajz előállítása és ellenőrzése**

```bash
npx tsx scripts/login-vilagterkep.ts && shasum app/login/components/vilagterkep.svg
npx tsx scripts/login-vilagterkep.ts && shasum app/login/components/vilagterkep.svg
xmllint --noout app/login/components/vilagterkep.svg && echo "érvényes XML"
```

Elvárt: mindkét futás `3309 pont, 68 gyűrű, 29.9 KB`, mindkét ellenőrzőösszeg `342ffdaf355b53a865098689887b0317b775b75e`, végül `érvényes XML`.

- [ ] **Step 3: A `Vilagterkep` komponens**

A statikusan importált SVG típusa a Nextben `any`, ezért az `src`-t típusosan vedd ki: `const { src }: StaticImageData = svg;` (`import type { StaticImageData } from 'next/image'`). A jelölés:

```tsx
<picture
  aria-hidden
  className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[max(1500px,118vw)] -translate-1/2 select-none forced-colors:hidden"
>
  <source media="(prefers-reduced-motion: reduce)" srcSet={`${src}#allo`} />
  <img src={src} alt="" fetchPriority="low" decoding="async" className="size-full max-w-none" />
</picture>
```

A komponens doc-kommentje írja le: mit ábrázol, és melyik script írja; hogy tiszta dekoráció, és mit vár a szülőtől; miért alacsony prioritású (az űrlap legyen kész előbb); miért az SVG-ben van az animáció (mindig a betöltéskor indul); és miért az oldal választ álló változatot (a DevTools és a Playwright szimulált csökkentett-mozgás beállítása nem jut el a képként betöltött SVG-be, ezért az SVG-n belüli szabály szimulációval nem ellenőrizhető; a böngésző valódi beállítását a Chromium az SVG-ben is érvényesíti).

- [ ] **Step 4: Típusellenőrzés**

Run: `npx tsc --noEmit` – elvárt: nincs kimenet, kilépési kód 0.

- [ ] **Step 5: Commit**

```bash
git add scripts/login-vilagterkep.ts app/login/components/vilagterkep.svg app/login/components/Vilagterkep.tsx
git commit -m "feat(login): Budapest-középpontú pontrajz a bejelentkező oldalhoz"
```

---

### Task 2: Az oldal és az űrlap megjelenése

**Files:**
- Modify: `app/login/page.tsx` (az import és a `return` ága)
- Modify: `app/login/components/LoginForm.tsx` (az import, egy osztály-konstans és a `return` ága)

**Interfaces:**
- Consumes: `Vilagterkep()` a `./components/Vilagterkep`-ből (Task 1).
- Produces: a `LoginForm({ next }: { next: string })` aláírása változatlan.

- [ ] **Step 1: A page elrendezése**

A `<main>` gyerekei sorrendben: `Card`, utána `<Vilagterkep />` (a DOM-ban az űrlap után, hogy az érkezzen előbb). Az osztályok:

| Elem | Osztályok |
| --- | --- |
| `main` | `relative isolate grid min-h-svh place-items-center overflow-clip px-6 py-8` + a helyi tokenek: `[--card-foreground:#10151d] [--input:#c5ccd6] [--muted-foreground:#566171] [--primary:var(--sidebar-primary)] [--ring:#1f4e9c]` |
| `Card` | `w-full max-w-[396px] gap-8 rounded-2xl pt-8 shadow-[0_1px_2px_rgb(16_21_29/0.04),0_18px_44px_-20px_rgb(16_21_29/0.16)] [--card-spacing:--spacing(6)] sm:pt-10 sm:[--card-spacing:--spacing(9)]` |
| `CardHeader` | `justify-items-center gap-2 text-center` |
| `p` (szervezet, a `CardHeader` első gyereke) | `text-[13px] text-muted-foreground` |
| `h1` (a `CardTitle`-ben) | `text-[min(2.25rem,12vw)] leading-[1.05] font-semibold tracking-[-0.035em]` |
| `CardDescription` (alcím) | `mt-1 max-w-[280px] text-[15px] leading-normal text-balance` |

A `<main>` fölötti komment indokolja a helyi felülírást: csak ezen az oldalon érvényes, a komponensek maguktól követik, és a `globals.css` nem változik.

- [ ] **Step 2: Az űrlap megjelenése**

- A két `Input` ugyanazt a konstanst kapja: `const MEZO = 'h-11 px-3.5 transition-[border-color,box-shadow] duration-150 focus-visible:ring-ring/20 md:text-[15px]';` A fölötte lévő komment mondja el, hogy 768 px alatt az `Input` 16 px-es betűje marad, mert kisebbnél az iOS fókuszkor ránagyít.
- `form`: `flex flex-col`; a két mezőcsoport: `flex flex-col gap-2`, a másodiké elé `mt-4`.
- A hibaüzenet a jelszómező és a gomb között, **mindig jelen lévő** `<div className="flex min-h-9 items-center py-2">`-ben áll (a komment írja le, hogy így egysoros hibánál a középre zárt kártya nem mozdul). Maga a `<p id="login-hiba" role="alert">` továbbra is csak hibánál kerül a DOM-ba, osztályai: `text-sm text-destructive transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:-translate-y-1`
- A gomb osztályai: `relative h-11 bg-clip-border text-[15px] transition-[scale,background-color] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#234a86] active:not-aria-[haspopup]:translate-y-0 disabled:opacity-100 motion-safe:active:scale-[0.98] motion-reduce:active:bg-[#16305a]`. A felirat után, csak `pending` alatt: `<Loader2Icon aria-hidden className="absolute right-4 animate-spin [animation-duration:600ms] motion-reduce:hidden" />` (`lucide-react`; az abszolút pozíció miatt a felirat középen marad).
- Miért kell két nem magától értetődő osztály: a `bg-clip-border` nélkül a közös gomb `bg-clip-padding`-je két oldalt 1-1 px-szel keskenyebb gombot ad a mezőknél; a `hover:bg-[#234a86]` nélkül a közös `hover:bg-primary/80` kifakítja a kéket.

- [ ] **Step 3: Ellenőrzés**

```bash
npx tsc --noEmit
grep -n 'name=' app/login/components/LoginForm.tsx || echo "nincs name attribútum"
git diff --stat
```

Elvárt: a `tsc` hiba nélkül fut; `nincs name attribútum`; a `git diff --stat` csak `app/login/page.tsx`-et, `app/login/components/LoginForm.tsx`-et és a felhasználó `CLAUDE.md`-jét mutatja.

- [ ] **Step 4: Commit**

```bash
git add app/login/page.tsx app/login/components/LoginForm.tsx
git commit -m "feat(login): új bejelentkező oldal címmel, kártyával és pontrajzzal"
```

---

### Task 3: Végponti ellenőrzés (a controller végzi)

**Files:** kód nem változik, csak a spec „Állapot” sora és szükség esetén a „Megvalósítási eltérések” szakasz.

- [ ] **Step 1:** A projekt eldobható másolata az ág csúcsáról, másolt `node_modules`-szal és adatbázissal; a `DATABASE_URL` a másolat abszolút, `pwd -P` szerinti útvonala. A követett `data/tet.db` ellenőrzőösszege előtte és utána azonos legyen.
- [ ] **Step 2:** `npm run build` a másolatban – elvárt: sikeres, típushiba nélkül.
- [ ] **Step 3:** `next start` egy szabad porton, hozzá igazított `BETTER_AUTH_URL`-lel. `curl -sI` a HTML-ben szereplő `/_next/static/media/vilagterkep.*.svg`-re, süti nélkül – elvárt: 200, `image/svg+xml`, `immutable` gyorsítótárazás.
- [ ] **Step 4:** Böngészős ellenőrzés (Chromium, éles build). Mind teljesüljön:
  - **a) Alap:** a rajz egyszer, süti nélkül töltődik be; egyetlen `h1`; a lapcím „Bejelentkezés · NIÜ · TéT Platform”; az e-mail mezőn van a fókusz; a Tab-sorrend e-mail → jelszó → gomb; a rajz és a kártya közepe 1 px-en belül egyezik; nincs konzolhiba; minden szöveg kontrasztja ≥ 4,5:1.
  - **b) Méretek:** 320×568, 375×667, 390×844, 820×1180, 1280×640, 1440×900, 1920×1080 – nincs vízszintes görgetés, a kártya középen áll (ha nem fér ki, a tetejétől görgethető), 768 px alatt a mezők betűje 16 px.
  - **c) Hibák:** üres beküldés és valódi hibás jelszó után a kártya helye és mérete 360 px szélességtől nem változik; a kétsoros hibáknál (429, hálózati hiba) 360 px szélességtől legfeljebb egy sorral nő; a mezőkön `aria-invalid="true"` és `aria-describedby="login-hiba"`.
  - **d) Küldés közben** (visszatartott válasz): „Bejelentkezés…”, a gomb tiltott, de nem halvány, szélessége változatlan, a felirat középen van; a jel 0,6 s-os fordulattal pörög, csökkentett mozgásnál rejtett; válasz után újra küldhető.
  - **e) Belépés és mozgás:** sikeres belépés `?next=%2Fjelentesek`-kel → `/jelentesek`; belépve a `/login` a `/terkep`-re visz; csökkentett mozgásnál a rajz a `#allo` változat, különben nem; a gomb lenyomva 0,98-ra zsugorodik és nem csúszik le, csökkentett mozgásnál nem zsugorodik, hanem sötétebb kékre (`#16305a`) vált.
  - **f) Review Focus:** 1. JavaScript nélkül az űrlap látszik, és beküldés után az URL-ben nincs sem e-mail, sem jelszó; 2. 640×320-on a kártya teteje nem vágódik le, a gomb görgetéssel elérhető; 3. két azonos szerverhiba után a `#login-hiba` új DOM-elem; 4. letiltott rajznál a kártya a helyén marad, a kép `alt`-ja üres; 5. `forced-colors: active` mellett a mezőknek és a gombnak látható kerete van.
- [ ] **Step 5:** A végleges SVG a Safari motorjában (a macOS WebKitjében): az animált változat a végére teljesen kirajzolódik, a `#allo` változat az első képtől teljes.
- [ ] **Step 6:** A szerver leállítása, a másolat törlése (a `.env.local` miatt kötelező). A spec „Állapot” sorának frissítése, commit.
