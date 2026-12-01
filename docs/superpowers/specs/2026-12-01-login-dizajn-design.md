# Bejelentkező oldal: új megjelenés – tervezési spec

Dátum: 2026-12-01
Állapot: megvalósítva és átnézve (2026-12-01; taskonként és a teljes ágra), éles builden 47 böngészős
ellenőrzéssel és WebKitben is kipróbálva; az eltérések a „Megvalósítási eltérések” szakaszban. Terv:
`docs/superpowers/plans/2026-12-01-login-dizajn.md`
Ág: `login-dizajn`
Előzmény: `2026-09-07-login-felhasznalok-design.md` (a belépés működése; az itt nem változik).

## Cél

A felhasználó kérése: a bejelentkező oldal legyen esztétikus, legyen rajta cím és visszafogott
háttér; grafika is készülhet, de **csak a bejelentkező oldal módosulhat**. Ma az oldal egy kis fehér
kártya üres, halványszürke háttéren, 16 px-es címmel.

Nem cél: új funkció (elfelejtett jelszó, jelszó megjelenítése, „maradjak bejelentkezve”), sötét
mód, és az alkalmazás többi oldalának változtatása.

Kudarc lenne: ha a grafika lassítaná vagy zavarná a belépést, ha a nyilvános oldalon a hálózatról
(attasékról, posztokról) bármi kiderülne, vagy ha a hibaüzenetek vagy a belépés működése változna.

## Megközelítések

Közös ötlet: **a világ Budapestről nézve**, távolságtartó azimutális vetületben, ahol a középpontból
(Budapestről) minden irány és távolság valós. Három kidolgozott makett készült (laptopon és
telefonon, mozgással):

| Irány | Mellette | Ellene |
| --- | --- | --- |
| A – Sugarak: világos lap, balra cím és űrlap, jobbra vonalak a fővárosokig | a legegyedibb; ezt javasoltam | a rajz hangsúlyos elem, nem háttér |
| **B – Pontrajz, középen**: fehér kártyán a cím és az űrlap, mögötte halvány pontokból rajzolt világtérkép | a legvisszafogottabb, a kérés („minimális háttér”) szó szerinti teljesítése, és ez áll legközelebb a mai oldalhoz | a kártya Európát takarja |
| C – Sötét panel: balra az oldalsáv színével a vonalak és a cím, jobbra az űrlap | a leglátványosabb | gyakori elrendezés, és ez hat a legsúlyosabbnak |

**A felhasználó a B-t választotta.** A makettben még 46 KB-os rajz tömörebb koordinátákkal 30 KB-os
(gzip: 5,7 KB).

## Megjelenés

- **Háttér:** a `body` színe (`#f4f5f7`), rajta a pontrajz. A rajz közepe, azaz Budapest, a kártya
  közepe mögött van. Szélessége `max(1500px, 118vw)`, a kilógó része nem görgethető. A pontok színe
  `#aab6c8`, a szélek felé halványulnak.
- **Kártya:** a meglévő shadcn `Card`, legfeljebb 396 px széles, 18 px-es lekerekítéssel, halvány
  kerettel és lágy árnyékkal. A belső margó 36 px (felül 40 px), 640 px
  alatt 24 px (felül 32 px).
- **Szövegek, középre zárva:**
  - „Nemzeti Innovációs Ügynökség” – 13 px, halvány
  - **„TéT Platform”** – az oldal `h1`-e, 36 px (legfeljebb a képernyő szélességének 12%-a, hogy
    200%-os betűméretnél telefonon is elférjen), félkövér, −0,035 em betűköz
  - „A tudományos és technológiai attasék belső munkakörnyezete” – 15 px, halvány, kiegyensúlyozott
    sortöréssel
- **Űrlap:** a címkék, a gomb felirata, a hibaüzenetek és a böngésző lapcíme változatlanok. A mezők
  és a gomb 44 px magasak. A mezők betűje keskeny képernyőn (768 px alatt) 16 px, hogy az iOS ne
  nagyítson rá, szélesebben 15 px.
- **Színek:** nem kerül új érték a `globals.css`-be. A bejelentkező oldal `<main>` eleme helyben
  felülír öt meglévő tokent, így a shadcn komponensek maguktól követik: `--card-foreground`
  `#10151d`, `--muted-foreground` `#566171`, `--primary` az oldalsáv kékje
  (`var(--sidebar-primary)`), `--ring` `#1f4e9c` (az alkalmazás linkszíne), `--input` `#c5ccd6`
  (a térkép palettájából). A gomb így kék, a fókuszgyűrű is; egérmutató alatt a gomb `#234a86`,
  mert a közös gomb áttetsző `hover` színe kifakítaná.
- **Kis és alacsony képernyő:** 320 px szélességtől nincs vízszintes görgetés. Ha a kártya nem fér
  ki, az oldal függőlegesen görgethető. A magasság `100svh`-hoz igazodik, ezért a mobilböngésző
  címsora nem takar ki semmit.

## A rajz

- Koncentrikus gyűrűk Budapest körül, 260 km-enként. A gyűrűkön egyenletes közű pontok, de csak ott,
  ahol szárazföld van (`world-atlas` `land-110m`, ugyanabból a csomagból, mint a térkép). Összesen
  3309 pont 68 gyűrűn.
- **Adatvédelem:** a bejelentkező oldal nyilvános, ezért a rajz kizárólag partvonaladatból készül.
  Nem olvas adatbázist, és nincs rajta poszt, attasé, országnév vagy országhatár.
- **Egy generált, commitolt SVG-fájl**, statikus importtal. A Next a `/_next/static/media/` alól,
  tartalomhash-sel, hosszan gyorsítótárazhatóan szolgálja ki. Ezt az útvonalat a `proxy.ts` ma is
  kihagyja, ezért belépés nélkül is betöltődik. A HTML és a kliensoldali JavaScript nem lesz nagyobb
  tőle, futásidőben nincs vetületszámítás, és új csomag sem kell.
- A `scripts/login-vilagterkep.ts` állítja elő, mindig ugyanazzal az eredménnyel. A középpont az
  országszótár Magyarország-koordinátája (`lib/orszagok.ts`).
- Dekoráció: `alt=""`, `aria-hidden`, nem kattintható, és alacsony prioritással, aszinkron
  töltődik, hogy az űrlap legyen kész előbb.

## Mozgás (az `emil-design-eng` elvei szerint)

| Mi | Hogyan | Miért |
| --- | --- | --- |
| Pontrajz | egyszer, gyűrűnként halványodik be Budapesttől kifelé: 700 ms, `ease`, gyűrűnként 14 ms késleltetéssel, összesen kb. 1,7 mp; csak `opacity` | a hálózat központjából indul, és segít megérteni a rajzot; ritkán látott oldal, itt belefér |
| Cím, kártya, űrlap | nem mozog | az e-mail mező rögtön fókuszt kap, azonnal lehessen gépelni |
| Gomb lenyomása | `scale(0.98)`, 160 ms, `cubic-bezier(0.23, 1, 0.32, 1)`; a mai 1 px-es lecsúszás helyett | azonnali visszajelzés |
| Mező fókusza | keret és gyűrű átmenete, 150 ms | ne ugorjon |
| Hibaüzenet | 200 ms alatt halványodik be és 4 px-t lejjebb csúszik, minden sikertelen belépési kérésnél újra (ismételt üres beküldésnél nem) | látszik, hogy az új próbálkozás is sikertelen volt |
| Folyamatban | a gomb jobb szélén pörgő jel (600 ms/fordulat); a felirat középen marad, a gomb nem halványodik el | a gomb dolgozik, nem tiltottnak látszik |

**„Kevesebb mozgás” (`prefers-reduced-motion`):** a rajz az első képkockától teljes, a gomb nem
zsugorodik, hanem sötétebb kékre (`#16305a`) vált, a hibaüzenet csak halványodik, a pörgő jel helyett
csak a „Bejelentkezés…” felirat látszik.

Miért az oldal választja az álló változatot, és miért nem az SVG-n belüli szabály: ha a
`prefers-reduced-motion` szabály az SVG-ben van, és azt egy `<img>` tölti be, a Chromium a böngésző valódi
beállítását figyelembe veszi, a DevTools és a Playwright szimulált beállítása viszont nem jut el az SVG-be
(mérés: a `--force-prefers-reduced-motion` kapcsolóval a rajz az első képen teljes volt, szimulált
beállítással az animáció lefutott). Az oldal választásával a működés szimulált beállítással is
ellenőrizhető: a `<picture>` `(prefers-reduced-motion: reduce)` forrása a fájl `#allo` töredékére mutat,
az SVG-ben pedig a `:target path { animation: none }` szabály kikapcsolja az animációt. Chromiumban mindkét ág
működik (csökkentett mozgásnál 150 ms-nál már a teljes rajz látszott). A Safari motorjában (a macOS
WebKitjében) az animált változat lefutott, a `#allo` változat pedig rögtön teljes volt; magát a
`<picture>`-választást ott nem lehetett csökkentett mozgással kipróbálni. Chromiumban az animáció
alatt a leghosszabb képkocka 16,8 ms volt. Firefoxban nem volt kipróbálva.

## Űrlap-állapotok

- **Hiba:** az üzenet a jelszómező és a gomb közé kerül, egy mindig fenntartott, legalább 36 px
  magas helyre. Így egysoros üzenetnél a középre zárt kártya nem ugrik meg. 360 px szélességtől csak a
  két hosszú üzenet (túl sok próbálkozás, nem elérhető szerver) kétsoros, ilyenkor a kártya 20 px-t nő.
  320 px-en az üres beküldésé, az általános hibáé és a túl sok próbálkozásé is kétsoros (+20 px), a nem
  elérhető szerveré háromsoros (+40 px).
- **Változatlan:** a `LoginForm` logikája (ellenőrzés, `signIn.email`, hibaszövegek,
  `router.replace(next)`; küldés közben ma is csak a gomb tiltott), az `id`-k, az
  `aria-invalid` / `aria-describedby` / `role="alert"` és az autofókusz, valamint a page
  session-ellenőrzése és a `?next=` validálása.

## Fájlok

| Fájl | Változás |
| --- | --- |
| `app/login/page.tsx` | új elrendezés, szövegek, helyi színek; a session- és `?next=`-logika változatlan |
| `app/login/components/LoginForm.tsx` | csak megjelenés (méretek, hibahely, pörgő jel); a logika változatlan |
| `app/login/components/Vilagterkep.tsx` | új Server Component: a `<picture>` |
| `app/login/components/vilagterkep.svg` | új, generált rajz |
| `scripts/login-vilagterkep.ts` | új, a rajzot előállító script |

Nem változik: `globals.css`, `components/ui/*`, a gyökér layout, `proxy.ts`, az auth és az
adatbázis. A `CLAUDE.md` sem, mert csak a bejelentkező oldal módosulhat, és a fájlban a felhasználó
nem commitolt szerkesztései vannak. A tudnivalók a fájlok kommentjeibe kerülnek.

## Megvalósítási eltérések

A megvalósítás a záró átnézés nyomán a következőkben tér el a fenti leírástól vagy egészíti ki azt;
mindegyik a záró átnézésből származik (a (g) a 2. task átnézéséből), a normál megjelenés nem változott.

- (a) A csökkentett mozgásnál az álló változat választásának indoka helyesbítve: a Chromium a böngésző
  valódi beállítását az SVG-ben is érvényesíti, csak a DevTools és a Playwright szimulált beállítása nem
  jut el a képként betöltött SVG-be (lásd a Mozgás szakasz bekezdését). A működés ugyanaz maradt.
- (b) A `Vilagterkep.tsx` első sora `/// <reference types="next/image-types/global" />`: a `*.svg`
  típusát különben csak a Next által generált, a repóban nem követett `next-env.d.ts` adná, ezért a
  `npx tsc --noEmit` friss klónban elbukna.
- (c) A `<main>` `overflow-hidden` helyett `overflow-clip`: az előbbi mellett kódból (`scrollIntoView`)
  görgethető maradt a kilógó rajz felé, az utóbbi mellett nem.
- (d) A rajz kényszerített színeknél (`forced-colors:hidden`) rejtett: a böngésző a kép pontjait nem színezi
  át, így sötét kontrasztmódban a rajz túl erős lenne.
- (e) Csökkentett mozgásnál a gomb lenyomáskor sötétebb kékre (`#16305a`) vált, mert `scale` nélkül a
  lenyomás nem látszana.
- (f) A cím mérete `text-4xl` helyett `min(2.25rem, 12vw)`: alap betűméretnél 300 px szélességtől
  változatlanul 36 px, 200%-os betűméretnél viszont telefonon sem lóg ki a kártyából.
- (g) A gomb osztályai a `LoginForm`-ban egy `GOMB` konstansban állnak, mert a közös `Button` négy alapját
  írják felül, és a fölötte lévő komment indokolja őket.

## Ellenőrzés

- `npx tsc --noEmit`; `npm run build` a projekt eldobható másolatában, másolt adatbázissal
  (`CLAUDE.md`), hogy a követett `data/tet.db` ne változzon.
- Böngészőben, a másolatból indított szerveren:
  - 320×568, 375×667, 390×844, 820×1180, 1280×640, 1440×900 és 1920×1080: nincs vízszintes
    görgetés, a kártya középen áll (vagy görgethető), a szövegek olvashatók;
  - üres beküldés, hibás jelszó, küldés közbeni állapot, sikeres belépés `?next=`-re;
  - egysoros hibánál a kártya helye és mérete nem változik;
  - billentyűzettel: autofókusz az e-mailen, Tab-sorrend, beküldés Enterrel;
  - a rajz belépés nélkül is betöltődik (200, `image/svg+xml`), és nincs konzolhiba;
  - csökkentett mozgásnál a rajz az első képkockától teljes.
- A szövegek kontrasztja legalább 4,5:1.
- A generáló script kétszeri futtatása bájtra azonos fájlt ad.
