# Térkép: súlyozott iparág-nézet – implementációs terv

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/terkep` iparág-nézete az ország összes kiemelt iparágát és azok helyezését mutassa, ne csak az elsőt.

**Architecture:** A helyezés-fokozatok, a fokozat szerinti csoportok, az „első / összes” darabszámok és a fokozat-színek tiszta függvényként a `lib/terkep-mutatok.ts`-be kerülnek. A felület (lista, jelmagyarázat, térkép, tooltip, adatlap) ezeket hívja. Adatbázis és űrlap nem változik.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind v4, shadcn/ui (Base UI), d3-geo. Nincs új csomag.

**Spec:** `docs/superpowers/specs/2026-12-14-terkep-iparag-sulyozott-design.md`. Ág: `design-frissites`.

**Tesztkeretrendszer nincs** (`CLAUDE.md`). Ellenőrzés: `npx tsc --noEmit`, a tiszta logikához egy eldobható `tsx` assert-script (nem commitoljuk), a felülethez böngészős ellenőrzés a futó dev szerveren (a 2. és a 3. task után a koordinátor végzi).

## Global Constraints

- Változhat: `lib/terkep-mutatok.ts`, `app/(app)/terkep/components/{OrszagLista,Jelmagyarazat,VilagTerkep,TerkepTooltip,ProfilKivonat}.tsx`, `CLAUDE.md` (csak a Térkép-bekezdés és a `/terkep` route-leírás). Más fájl nem; nincs DB-, séma- vagy űrlap-változás.
- `git add` csak a taskban felsorolt fájlokra. `git add -A`, `git commit -a`, `git stash`, `git checkout -- …`, `git reset` tilos. Push tilos. `.gitignore`, `.claude/` és `data/tet.db` nem kerül commitba.
- A munkafában `npm run build`, `npm run dev` és `npm run db:*` nem futhat. A dev szervert a felhasználó futtatja a 3000-es porton, ne állítsd le.
- Színek: tématokenek vagy a térképpel közös szótár (`AGAZAT_SZINEK`, `TERKEP_SZINEK`) inline style-ban; beégetett Tailwind-paletta vagy új hex szín nem kerülhet be. `buttonVariants` csak `cn()`-nel. Görgethető doboz `relative`.
- Felületi szövegek szó szerint: „1. helyen”, „2–3. helyen”, „4. helytől”, „nem emeli ki”, „nincs kiemelt iparág”, „N ország emeli ki ezt az iparágat, M első helyen”, a tooltipben „<iparág>: K. a N kiemelt iparágból” és „Nem emeli ki: <iparág>”, az adatlapon „+N további”.
- Relatív importok, magyar kommentek, amelyek az okot írják le.
- A commit-üzenetek vége: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Review Focus

1. **Kiemelt iparág nélküli ország kiválasztott iparágnál:** halvány a térképen, egyik fokozat-csoportban sincs benne, a listasorában nincs pöttysor, a tooltipben „Nem emeli ki: …” áll (1. task: assert; 3. task: tooltip).
2. **Olyan iparág kiválasztása, amelyet senki sem emel ki első helyen** (pl. Kvantumtechnológia): nincs üres „1. helyen” csoport, a chip „0 / N”, a szűrő a chipről és az X gombbal is kikapcsolható (1. task: assert; 2. task: böngésző).
3. **Iparág-szűrő Régió/Állapot/Mutató nézetben:** a térkép a nézet színeit tartja, a nem kiemelők halványak, a lista a nézet csoportjait mutatja, nem fokozatokat (1. task: assert).
4. **Sötét téma:** a „4. helytől” fokozat ne olvadjon a szárazföld és a „nem emeli ki” színébe (2. task: böngésző, sötét téma).
5. **Kereső és összehasonlítás-mód a fokozat-csoportokkal:** a kereső a fokozat-csoportokon belül is szűr; összehasonlítás-módban a pöttysoros sor „+” gombja a helyén marad (2. task: böngésző).

---

### Task 1: Tiszta logika – helyezés-fokozatok

**Files:**
- Modify: `lib/terkep-mutatok.ts`
- Modify: `app/(app)/terkep/components/OrszagLista.tsx` (csak a csoportcím szűrhetősége: `cs.szuro`)
- Modify: `app/(app)/terkep/components/Jelmagyarazat.tsx` (csak a chip szűrhetősége: `cs.szuro`)
- Test (eldobható, nem commitoljuk): `scripts/_iparag-sulyozott-teszt.ts`

**Interfaces:**
- Produces (a `lib/terkep-mutatok.ts`-ből exportálva):
  - `HELY_FOKOZATOK: readonly HelyFokozat[]` – sorrendben `{ kulcs: 'elso', cimke: '1. helyen', ig: 1, arany: 100 }`, `{ kulcs: 'kozep', cimke: '2–3. helyen', ig: 3, arany: 60 }`, `{ kulcs: 'hatso', cimke: '4. helytől', ig: Infinity, arany: 30 }`; `interface HelyFokozat { kulcs: 'elso' | 'kozep' | 'hatso'; cimke: string; ig: number; arany: number }` (az `arany` a 2. taskban hangolható).
  - `iparagHely(o: TerkepOrszag, iparag: string): number | null` – 1-alapú helyezés a `o.iparagak`-ban; `null`, ha nincs benne vagy `iparag === ''`.
  - `helyFokozat(hely: number): HelyFokozat` – az első fokozat, amelynek `ig`-je ≥ `hely`.
  - `fokozatSzin(alap: string, f: HelyFokozat): string` – `f.arany === 100` → `alap`, különben `color-mix(in oklab, ${alap} ${f.arany}%, var(--card))`.
  - `interface IparagSzam { iparag: string; szin: string; elso: number; osszes: number }`, `interface IparagSzamok { iparagok: IparagSzam[]; nincs: number }`, `iparagSzamok(adatok: readonly TerkepOrszag[]): IparagSzamok` – az `AGAZATOK` sorrendjében, csak `osszes > 0`; `nincs` = a kiemelt iparág nélküli országok száma. Mindig a kapott (szűretlen) adatból.
  - `Csoport` új mezője: `szuro: string | null` – az iparág, amelyre a csoportcím szűr; `null` = nem szűrőgomb.
- Változó viselkedés:
  - `csoportok(adatok, m, iparag)`: ha `m.kulcs === 'iparag'` és `iparag !== ''`, akkor a szűrt országokat a `HELY_FOKOZATOK` szerint csoportosítja (`kategoria` = a fokozat `kulcs`-a, `cimke` = a fokozat `cimke`-je, `szin` = `fokozatSzin(m.szinek[iparag] ?? TERKEP_SZINEK.semleges, f)`, `szuro: null`, az üres fokozat kimarad), a csoporton belül helyezés, majd név szerint. Egyébként a mostani csoportok, `szuro` = a kategória, ha `m.kulcs === 'iparag'` és a kategória nem `null`, különben `null`.
  - `orszagSzin(o, m, iparag, skala)`: ha `m.kulcs === 'iparag'` és `iparag !== ''`, a fokozat színe (nem kiemelőnél `TERKEP_SZINEK.halvany`); a többi ág változatlan.
  - `szamlaloSzoveg`: iparág-szűrőnél `` `${osszes} ország emeli ki ezt az iparágat, ${elso} első helyen` ``.
- A két komponens a `mutato.kulcs === 'iparag' && cs.kategoria !== null` feltétel helyett `cs.szuro !== null`-t néz, és `onIparag(be ? '' : cs.szuro)`-t hív.

- [ ] **Step 1: Írd meg a teszt-scriptet** (`scripts/_iparag-sulyozott-teszt.ts`, `node:assert/strict`, a `TerkepOrszag`-okat `as unknown as TerkepOrszag`-gal, csak `kod`, `nev`, `geo: ''`, `lonlat`, `attasek: []`, `allapot: 'friss'`, `iparagak` mezővel). Adat: `A` = `['Energetika és fenntarthatóság', 'Űripar']`, `B` = `['Űripar', 'Agrár- és élelmiszeripar', 'Energetika és fenntarthatóság']`, `C` = `['Űripar', 'Agrár- és élelmiszeripar', 'Anyagtudomány', 'Energetika és fenntarthatóság']`, `D` = `[]`. E = Energetika, m = `mutatoByKulcs('iparag')`. Assertek:
  - `iparagHely(A, E) === 1`, `iparagHely(C, E) === 4`, `iparagHely(D, E) === null`, `iparagHely(A, '') === null`
  - `helyFokozat(1).kulcs === 'elso'`, `helyFokozat(3).kulcs === 'kozep'`, `helyFokozat(9).kulcs === 'hatso'`
  - `csoportok([A,B,C,D], m, E)` kulcsai `['elso','kozep','hatso']`, az országaik `[['A'],['B'],['C']]`, minden `szuro === null`
  - `csoportok([B,C], m, 'Anyagtudomány')` kulcsai `['kozep']` (az üres „1. helyen” kimarad)
  - `csoportok([A,B,C,D], m, '')`: az Energetika-csoport `szuro === E`, a `null` kategóriájú csoport (`D`) `szuro === null`
  - `csoportok([A,B], mutatoByKulcs('regio'), E)`: minden `szuro === null`, és egyik `kategoria` sem `'elso'|'kozep'|'hatso'`
  - `orszagSzin(D, m, E, null) === TERKEP_SZINEK.halvany`, `orszagSzin(A, m, E, null) === AGAZAT_SZINEK[E]`, `orszagSzin(C, m, E, null)` tartalmazza: `'30%'`
  - `iparagSzamok([A,B,C,D])`: Energetika `{ elso: 1, osszes: 3 }`, Űripar `{ elso: 2, osszes: 3 }`, Anyagtudomány `{ elso: 0, osszes: 1 }`, `nincs === 1`, és nincs benne `osszes === 0` sor
  - `szamlaloSzoveg([A,B,C,D], null, E, 2026) === '3 ország emeli ki ezt az iparágat, 1 első helyen'`

- [ ] **Step 2: Futtasd, és nézd meg, hogy elbukik**

Run: `npx tsx scripts/_iparag-sulyozott-teszt.ts`
Expected: FAIL (a `iparagHely` és a többi export még nem létezik).

- [ ] **Step 3: Valósítsd meg a fenti interfészeket a `lib/terkep-mutatok.ts`-ben**, és igazítsd a két komponens szűrhetőség-feltételét a `cs.szuro`-hoz. A `kiemeli`/`szures` megmarad. A fájl fejkommentje szerint a bemenetet ne mutáld (rendezés előtt másolat).

- [ ] **Step 4: Futtasd a tesztet és a típusellenőrzést**

Run: `npx tsx scripts/_iparag-sulyozott-teszt.ts && npx tsc --noEmit`
Expected: kimenet nélkül, 0-s kilépési kóddal fut le.

- [ ] **Step 5: Töröld a teszt-scriptet, és commitolj**

```bash
rm scripts/_iparag-sulyozott-teszt.ts
git add lib/terkep-mutatok.ts "app/(app)/terkep/components/OrszagLista.tsx" "app/(app)/terkep/components/Jelmagyarazat.tsx"
git commit -m "feat(terkep): helyezés-fokozatok az iparág-nézethez (tiszta logika)"
```

---

### Task 2: Lista pöttysora és a jelmagyarázat

**Files:**
- Modify: `app/(app)/terkep/components/OrszagLista.tsx`
- Modify: `app/(app)/terkep/components/Jelmagyarazat.tsx`
- Modify: `app/(app)/terkep/components/VilagTerkep.tsx`

**Interfaces:**
- Consumes: `HELY_FOKOZATOK`, `iparagHely`, `iparagSzamok`, `IparagSzamok`, `Csoport.szuro` (Task 1); `AGAZAT_SZINEK` (`lib/orszagprofil-szotar.ts`).
- Produces: `Jelmagyarazat` új propja: `iparagSzamok: IparagSzamok | null` (csak iparág-nézetben nem `null`). A `VilagTerkep` `useMemo(() => iparagSzamok(adatok), [adatok])`-val számolja.

- [ ] **Step 1: Pöttysor az `OrszagSor`-ban.** Új, opcionális propok: `iparagak?: readonly string[]`, `kiemelt?: string`. Az `OrszagLista` csak `mutato.kulcs === 'iparag'` esetén adja át (`o.iparagak`, illetve `iparag`). Ha a lista nem üres, a név alatt második sorban egy `aria-hidden` pöttysor áll. Minden iparág egy `size-1.5` kerek pötty a saját `AGAZAT_SZINEK` színével, inline style-ban. A konténer `title`-je: `Kiemelt iparágak: 1. X, 2. Y, …`. Ha a `kiemelt` be van állítva, annak pöttye `size-2` és `ring-1 ring-foreground`, a többi `opacity-40`. A név `truncate`-je és a `title={o.nev}` marad, a sor magassága legfeljebb a második sorral nőhet.
- [ ] **Step 2: Jelmagyarázat iparág-nézetben** (`mutato.kulcs === 'iparag'`):
  - Kiválasztott iparágnál elöl egy sor a fokozat-csoportokkal. Ezek a kapott `csoportok`, és nem gombok: pötty, felirat, darabszám. Utánuk egy „nem emeli ki” chip a `TERKEP_SZINEK.halvany` színnel.
  - Utánuk minden esetben az `iparagSzamok.iparagok` chipjei szűrőgombként (`aria-pressed`, `onIparag`), a tartalmuk: pötty + név + `<b>{elso} / {osszes}</b>`. A `title`: bekapcsolt chipnél „Szűrés kikapcsolása”, egyébként `` `${elso} ország első helyen, ${osszes} bármely helyen emeli ki · kattints a szűréshez` ``. Ha `nincs > 0`, egy nem kattintható „nincs kiemelt iparág {nincs}” chip.
  - A címsor szűrő nélkül: „Kiemelt iparág · szám: első helyen / bármely helyen · kattints a szűréshez · a térkép húzható és görgethető”. Kiválasztott iparágnál: „{iparág} – helyezés az országok kiemelt iparágai között”.
  - Iparág-nézetben a közös rész „nem felel meg a szűrőnek” chipje nem jelenik meg, mert a „nem emeli ki” helyettesíti. A „nincs attasé és profil” chip marad. A többi nézet jelmagyarázata nem változik. A görgethető chip-doboz (`max-h-[7.5rem] … relative`) marad.
- [ ] **Step 3: A csoportcím az `OrszagLista`-ban** csak `cs.szuro !== null` esetén gomb, ez már az 1. taskban készen van. Fokozat-csoportoknál a cím sima `<p>`, a csoport színes pöttyével és darabszámával. Ellenőrizd, hogy a `be` (lenyomott) állapot kódja nem maradt holtan.
- [ ] **Step 4: Típusellenőrzés**

Run: `npx tsc --noEmit`
Expected: 0-s kilépési kód.

- [ ] **Step 5: Commit**

```bash
git add "app/(app)/terkep/components/OrszagLista.tsx" "app/(app)/terkep/components/Jelmagyarazat.tsx" "app/(app)/terkep/components/VilagTerkep.tsx"
git commit -m "feat(terkep): pöttysor a listában, első/összes számok és fokozatok a jelmagyarázatban"
```

- [ ] **Step 6 (koordinátor): Böngészős ellenőrzés** admin felhasználóval, 1440 px-en, világos és sötét témában. Ha a fokozat-színek nem jól különülnek el, a koordinátor a `HELY_FOKOZATOK` `arany`-értékeit hangolja, és külön commitban rögzíti. Ellenőrzendő:
  - Energetika kiválasztása: a térkép három fokozata, a lista „1. helyen (8)”, „2–3. helyen (3)”, „4. helytől (10)” csoportja, a chip „8 / 21”;
  - Kvantumtechnológia kiválasztása: nincs „1. helyen” csoport, kikapcsolás a chipről és az X gombbal;
  - kereső a fokozat-csoportokban;
  - összehasonlítás-mód a pöttysoros sorokkal;
  - Régió nézet aktív szűrővel.

---

### Task 3: Tooltip, adatlap és CLAUDE.md

**Files:**
- Modify: `app/(app)/terkep/components/TerkepTooltip.tsx`
- Modify: `app/(app)/terkep/components/VilagTerkep.tsx` (a tooltip `iparag` propja)
- Modify: `app/(app)/terkep/components/ProfilKivonat.tsx`
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: `iparagHely` (Task 1).
- Produces: `TerkepTooltip` új propja: `iparag: string`.

- [ ] **Step 1: Tooltip.**
  - Ha `iparag !== ''` (bármely nézetben), az iparág-sor helyén a súly áll: `` `${iparag}: ${hely}. a ${o.iparagak.length} kiemelt iparágból` ``, nem kiemelőnél `` `Nem emeli ki: ${iparag}` ``.
  - Szűrő nélkül: `Kiemelt: ` és az első három iparág vesszővel, utána ` +N`, ha több van.
  - Kiemelt iparág nélkül és szűrő nélkül nincs sor (mint most).
- [ ] **Step 2: Adatlap (`ProfilKivonat`).**
  - A tényezőcsempén az első iparág alatt, ha több van: `+{n-1} további` (`text-[12px] text-muted-foreground`).
  - A „Kiemelt iparágak” szakasz `<ol>` lesz. Minden tétel `flex-wrap`-es sorban áll: kis, halvány sorszám („1.”), mellette a meglévő `AgazatBadge`.
- [ ] **Step 3: CLAUDE.md.**
  - A Térkép-bekezdésbe és a `/terkep` route-leírásba írd be a súlyozott iparág-nézetet:
    - a fokozatokat (`HELY_FOKOZATOK`, `iparagHely`, `helyFokozat`, `fokozatSzin`, `iparagSzamok`, `Csoport.szuro`);
    - hogy kiválasztott iparágnál a térkép és a lista helyezés szerint fokoz, de csak az Iparág nézetben;
    - a jelmagyarázat „első / összes” chipjeit;
    - a lista pöttysorát;
    - a tooltip súly-sorát.
  - A Jelmagyarázat mostani mondatát („…a számuk viszont az első helyen kiemelőké”) írd át az új viselkedésre.
- [ ] **Step 4: Típusellenőrzés**

Run: `npx tsc --noEmit`
Expected: 0-s kilépési kód.

- [ ] **Step 5: Commit**

```bash
git add "app/(app)/terkep/components/TerkepTooltip.tsx" "app/(app)/terkep/components/VilagTerkep.tsx" "app/(app)/terkep/components/ProfilKivonat.tsx" CLAUDE.md
git commit -m "feat(terkep): iparág-helyezés a tooltipben, számozott iparágak az adatlapon; CLAUDE.md"
```

- [ ] **Step 6 (koordinátor): Böngészős ellenőrzés:**
  - a tooltip Energetika-szűrővel: Németország „Energetika és fenntarthatóság: 6. a 7 kiemelt iparágból”;
  - kiemelt iparág nélküli országnál a „Nem emeli ki: …” sor;
  - az adatlap számozott listája és a „+6 további” Németországnál;
  - 390 px-es mobil nézet.
