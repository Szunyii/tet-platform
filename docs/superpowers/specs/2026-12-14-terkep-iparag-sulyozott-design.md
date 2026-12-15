# Térkép: súlyozott iparág-nézet – rövid terv

2026-12-14 · a `/terkep` (Országprofilok) atlasz-elrendezésének folytatása

## Cél és ok

Egy ország KFI-profiljában több kiemelt iparág szerepel (a 2026-os demóban 2–8, jellemzően 6–7, fontossági
sorrendben), a térkép és a lista viszont csak az elsőt használja: Németország „Mobilitás és autóipar”, a mögötte
álló hat iparág nem látszik. A felhasználó azt kérte, hogy a nézet ezt összetettebben mutassa. A választott
irány a „súlyozott nézet”: az iparág helyezése is számít.

## Célok

1. **Az ország összes iparága látszik a listában.** Iparág szerinti csoportosításnál minden országsorban egy kis
   pöttysor mutatja az ország összes kiemelt iparágát, sorrendben, az iparág színével (a név alatt, második
   sorban; `aria-hidden`, a `title` sorolja fel a neveket). Kiválasztott iparágnál ennek a pöttye kiemelt
   (kontúros), a többi halványabb, így a helyezés ránézésre látszik.
2. **A jelmagyarázat két számot ad:** „első helyen / összesen”, pl. „Energetika és fenntarthatóság 8 / 21”
   (a chip `title`-je kiírja: „8 ország első helyen, 21 bármely helyen emeli ki”). A chipek között minden olyan
   iparág szerepel, amelyet legalább egy ország bármely helyen kiemel – az első helyen sehol nem szereplő is
   (0 / N), mert szűrni arra is lehet. Ezzel megszűnik a chip száma és a szűrés eredménye közötti félreérthető
   eltérés.
3. **Kiválasztott iparágnál a térkép az iparág súlyát mutatja** (csak az Iparág csoportosításban): az iparág
   színének három fokozata –
   - **1. helyen**: telt szín,
   - **2–3. helyen**: közepes,
   - **4. helytől**: halvány,
   - nem emeli ki: a mostani „nem felel meg a szűrőnek” szín.

   A jelmagyarázat ilyenkor a három fokozatot is mutatja darabszámmal.
4. **Kiválasztott iparágnál a lista helyezés szerint csoportosít:** „1. helyen (8)”, „2–3. helyen (3)”,
   „4. helytől (10)”; a csoporton belül helyezés, majd név szerint.
5. **A súly a tooltipben is látszik:** kiválasztott iparágnál „Energetika: 2. a 7 kiemelt iparágból”,
   anélkül az első három iparág és „+N”.
6. **Az adatlap** (`ProfilKivonat`) „Kiemelt iparágak” szakasza számozva, sorrendben mutatja őket; a tényezőcsempe
   az első mellett „+N további”-t ír.

## Nem cél

- Adatbázis- vagy űrlap-változás: a sorrend már most tárolva van („A sorrend számít” – a mező súgója).
- Országok közötti összesített iparág-pontszám vagy rangsor.
- A Régió / Állapot / Mutató nézet változása: ott az iparág-szűrő marad, ami volt (bármely helyen kiemelő
  országok, a többi halvány).
- Az összehasonlítás panel (`ListaMatrix`) és az Áttekintés iparág-paneljének változása.

## Megközelítések

- **A) Súlyozott nézet – választva.** A meglévő szűrőre épül, és arra felel, hogy hol fontos egy iparág és
  mennyire; szűrő nélkül a térkép megmarad egyszínűnek (első iparág), az összetettséget a lista és a
  jelmagyarázat hordozza.
- B) Csíkos térkép (az első 2–3 iparág színeiből): ránézésre mutatja az összetételt, de 21 színnel és a kis
  európai országokon zajos, és nehezen összevethető.
- C) Külön iparág-mátrix panel: a legtöbb információ, de újabb nagy panel, a térkép nem változik.

## A megvalósítás az én döntéseim szerint (javítható)

- A tiszta logika a `lib/terkep-mutatok.ts`-be kerül: helyezés-fokozat (`1` / `2–3` / `4+`), fokozat szerinti
  csoportok, iparágankénti „első / összes” darabszám (a **szűretlen** adathalmazból, mint a színskála
  tartománya), és az `orszagSzin` kiválasztott iparágnál a fokozat színét adja.
- A fokozatok színe CSS `color-mix(in oklab, <iparág színe> X%, var(--card))` (kb. 100 / 60 / 30 %), hogy
  világos és sötét témában is működjön; a pontos arányt böngészőben hangolom, hogy a leghalványabb fokozat se
  olvadjon a szárazföld és a „nem felel meg” színébe.
- A pöttysor a lista sorában és a fokozat-színek a térkép pinjeinél is ugyanebből jönnek.
- A CLAUDE.md Térkép- és /terkep-leírását frissítem.

## Ellenőrzés

`npx tsc --noEmit`, majd böngészőben (admin, világos és sötét téma, 1440 és 390 px): Energetika kiválasztása →
a térkép három fokozata, a lista három csoportja (a demóadatokon 8 / 3 / 10), a
chip „8 / 21”, a tooltip helyezése, a pöttysor kiemelt pöttye; a szűrő törlése után a mostani nézet.
