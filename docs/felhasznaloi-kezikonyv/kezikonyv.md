# Bevezetés

A **Science and Technology Network** (korábban TéT Platform) a TéT attasé hálózat közös, belső munkafelülete. Egy helyen van benne minden, amivel egy attasé és a központ dolgozik: országprofilok, jelentések, üzenetváltás, tevékenységek és eredmények, éves munkaterv és a TéT Tudástár.

Ez a kézikönyv röviden bemutatja, mit találsz az egyes menüpontok alatt, mire valók, és hogyan működnek. A képernyőképek a bemutató adatbázisból készültek; a „[Minta]” kezdetű bejegyzések kitalált példák.

## Szerepkörök

A felületen kétféle fiók van:

- **TéT attasé** – egy posztért (székhely) felel, és egy vagy több országot lefed. A saját adatait rögzíti: jelentéseket, tevékenységeket, eredményeket és az éves munkatervét.
- **Admin (központ)** – a hálózatot koordinálja: kéréseket küld, igazol, jóváhagy, értékel, és kezeli a felhasználókat. A felületen „TTM admin” vagy „TTM” jelzéssel látszik.

Az attasék között van egy fontos jelölés is: a **relációs vezető**. Országonként egy attasé lehet relációs vezető, ő felel az adott ország **országprofiljáért**, csak ő szerkesztheti (az adminon kívül).

## Ki mit lát

| Menüpont | TéT attasé | Admin |
| --- | --- | --- |
| Áttekintés | saját teendők, saját poszt | a hálózat teendői, döntések |
| Országprofilok | minden profil olvasása; relációs vezetőként a saját ország szerkesztése | minden profil olvasása és szerkesztése |
| Jelentések | csak a saját bejegyzései; új bejegyzés | minden bejegyzés; intézkedés, minősítés |
| Tevékenységek és eredmények | saját rögzítés | igazolás, visszaküldés, kifogás |
| Kommunikáció | a neki címzett ticketek, válasz | ticket nyitása, lezárása, körlevél |
| Éves munkaterv | saját terv | központi célok, jóváhagyás |
| Monitoring és értékelés | nem látja | félévi értékelés |
| TéT Tudástár | olvasás | olvasás és szerkesztés |
| Felhasználók | nem látja | fiókok kezelése |

# Belépés és a felület

## Belépés

A platformot böngészőből éred el. A belépés e-mail címmel és jelszóval történik. Regisztráció nincs: a fiókot a központ hozza létre, és ő ad új jelszót is, ha elfelejtetted („Nem tudsz belépni? Fordulj a platform adminisztrátorához.”).

![A belépő oldal](kepek/belepes.png){width=75%}

Belépés után az **Áttekintés** oldal nyílik meg. Ha egy linkről érkeztél (például egy bejegyzés címéről), belépés után oda jutsz vissza.

Kijelentkezni az oldalsáv alján lévő **Kijelentkezés** gombbal vagy a jobb felső fiókmenüből lehet.

## Az oldalsáv

Bal oldalon az oldalsáv a navigáció:

- **Kereső** („Ország, attasé, oldal…”) – gyorsan ugorhatsz egy oldalra, egy ország profiljára, vagy egy attaséra név vagy város szerint (attasénak az attasé országprofiljára visz, adminnak a Felhasználók lapra). Kis- és nagybetűtől, ékezettől függetlenül talál, a nyilakkal és Enterrel is kezelhető.
- **Menü** csoportokban: Áttekintés; *Hálózat* (Országprofilok, Jelentések, Tevékenységek és eredmények, Kommunikáció); *Tervezés* (Éves munkaterv, adminnak Monitoring és értékelés); *Tudás* (TéT Tudástár, adminnak Felhasználók).
- **Sárga számlálók** a menüpontok mellett: a Kommunikációnál az olvasatlan ticketek, a Tevékenységeknél és a Munkatervnél a rád váró teendők száma.
- **Országprofil-kártya** alul: attasénak a saját országa (országai) és a profil állapota a választott évre („Adott évi profil”, „Elavult profil”, „Nincs profil”). Relációs vezetőnek innen egy kattintás a **Szerkesztés**, másnak a **Megnyitás**. Adminnak a hálózat összesítése és a **Térkép** link.
- Legalul a neved, a szerepköröd és a Kijelentkezés.

Keskeny ablakban és telefonon az oldalsáv helyett felső sáv látszik, a menü a menügombbal oldalról nyílik.

![Az Áttekintés oldal attasé szemmel: bal oldalt az oldalsáv, fent a fejléc](kepek/felulet-attekintes.png){width=full}

## A fejléc

A lap tetején, balra a mai dátum és a futó félév, alatta az oldal címe. Jobbra:

- **Ciklus** – az év, amelyet a platform mutat. Az Országprofilok, a térkép, a profil-szerkesztő és a Tevékenységek ezt az évet használják. Attasé a folyó és az előző év közül választhat (és azokból az évekből, amelyekben saját bejegyzése van), admin 2020-tól bármelyik évből.
- **Hold/nap ikon** – világos vagy sötét téma.
- **Csengő** – értesítések: a menü teendő-számlálói egy helyen, linkkel.
- **Fiókmenü** – név, e-mail, szerepkör; *Megjelenés*: Világos, Sötét vagy A rendszer szerint; Kijelentkezés.

# Az attasé munkája

## Áttekintés

A kezdőlap, amely egy pillantással megmutatja, mi vár rád:

- **Üdvözlés és összegzés**: hány teendő vár rád, ebből hány sürgős. Mellette gyorsgombok: **Új jelentés**, **Éves munkaterv**.
- **Hálózati térkép**: ívek Budapestről a posztokig. A saját posztod és országaid sárgán kiemelve; ha van visszaküldött vagy kifogásolt ügyed, annak kártyája a poszt mellett áll, **Ügy megnyitása** gombbal.
- **Mutatók**: saját országprofil aktuális-e, a munkaterv céljaiból hány teljesült, hány aktív ticketed van.
- **Teendők**: a kifogásolt és visszaküldött ügyek, a kifogásolt tevékenységek, az olvasatlan ticketek. Mindegyik linkkel visz a megoldás helyére.
- **A félév**: hány nap van hátra, és hol tartasz (profilfrissítés, központi célok, éves munkaterv).
- **Hálózat régiónként**, **Legutóbbi mozgások** (új jelentések, ügyek, üzenetek) és **Kiemelt iparágak** (link a térképre).

Az Áttekintés mindig a folyó évet mutatja, a fejléc Ciklusától függetlenül.

## Országprofilok (térkép)

Az országprofilok a hálózat országainak évenkénti KFI-körképe. A menüpont egy interaktív térképpel nyílik.

![Az Országprofilok térképe a kiválasztott ország adatlapjával](kepek/orszagprofilok.png){width=full}

**Bal oldalt a lista:**

- *Ország keresése* – a listát szűri.
- Nézetek: **Mutató** (számszerű adat, pl. GDP, lakosság, rangsorban), **Iparág** (kiemelt iparágak szerint), **Régió**, **Állapot** (adott évi / elavult / nincs profil).
- *Iparág* szűrő – csak az adott iparágat kiemelő országok maradnak. Iparág nézetben a lista a helyezés szerint csoportosít: elsődleges (1. hely), másodlagos (2–3.), kiegészítő (4.-től).
- A sorok jobb oldalán az attasék száma („2 attasé”, „régiós”, Magyarországnál „központ”). A színes pöttyök az ország kiemelt iparágai a prioritás sorrendjében.

**Középen a térkép:** régiógombok (Világ, Európa, Ázsia, Amerika, Afrika, Közel-Kelet), nagyítás (+/−, visszaállítás), húzással mozgatható. Ha az egeret egy ország fölé viszed, megjelennek az attasék és a mutató értéke. Alatta a jelmagyarázat, amelynek iparág-címkéi szűrőként is működnek.

**Az ország adatlapja** (kattintásra nyílik): attasék (a relációs vezető jelölve, a lefedett területtel), alapadatok, kiemelt iparágak, összegzés. Gombok: **Teljes profil megnyitása**, **Üzenet az attasénak** (a Kommunikáció oldalra visz), **Összehasonlítás**, és ha jogosult vagy, **Szerkesztés**.

**Összehasonlítás:** a fenti **Összehasonlítás** kapcsolóval legfeljebb négy országot tehetsz egymás mellé. Magyarország mindig viszonyítási alapként szerepel. A térkép alatt mutatónként sávdiagram, és a kiemelt iparágak, KFI-prioritások és nemzetközi tagságok listája („közös”, „részben közös”, „egyedi”) jelenik meg.

Relációs vezetőként az eszközsávon **Saját országprofil** gomb is van.

### A teljes profil

A profil oldalán az ország adatai blokkonként:

- Alapadatok és gazdasági háttér
- 1. KFI-rendszer és szakpolitika
- 2. KFI intézmény- és kutatási ökoszisztéma
- 3. Innovációs és vállalati ökoszisztéma
- 4. KFI programok és finanszírozási lehetőségek
- 5. Jelentősebb KFI rendezvények
- 6.1. Két- és többoldalú kapcsolatok
- 6.2. Magyar–fogadó országbeli kapcsolatok
- 7. Magyar szempontú értékelés, lehetőségek és javaslatok

Minden bejelentkezett felhasználó minden ország profilját olvashatja. A profil a fejlécben választott év adatait mutatja.

### A profil szerkesztése

Szerkeszteni a **relációs vezető** tudja a saját országát, **csak a folyó évre**. A Szerkesztés gomb a profil oldalán, a térkép adatlapján és az oldalsáv kártyáján is ott van. Ha a fejlécben korábbi év van kiválasztva, a gomb „Szerkesztés (2026)” feliratú, és átvált a folyó évre.

![A profil-szerkesztő: minden blokk külön menthető](kepek/profil-szerkeszto.png){width=full}

- **Minden blokk külön menthető** a saját **Mentés** gombjával; a mentett blokk azonnal megjelenik a térképen és a profil oldalon. A blokk fejlécében látod, mikor mentették utoljára.
- A mezőnevek melletti **kérdőjel** megmutatja, mit kell oda írni, milyen formátumban, és ad egy példát.
- Számokat magyar formában írj: ezres tagolás szóközzel, tizedesvessző (pl. `3,2`).
- A rendezvényeket (5. blokk) soronként veszed fel; a teljesen üres sor kimarad.
- A **Megtekintés** gomb az olvasó nézetre visz.

## Jelentések

Információs bejegyzések a fogadó ország KFI-fejleményeiről. **Attaséként a saját bejegyzéseidet látod**; a központ mindet látja.

**A lista** szűrhető: *Keresés*, *Kategória*, *Kulcsszó*, *Beadva ettől–eddig*. Oszlopai: Beadva, Kategória, Tárgy, Állomáshely, Kulcsszavak és Intézkedés (amit a központ a bejegyzés nyomán tett). Alatta a *Bejegyzések kategóriánként* összesítő.

### Új bejegyzés

A Jelentések lap **Új bejegyzés** gombjával (vagy az Áttekintés **Új jelentés** gombjával) nyílik.

![Új bejegyzés: kategóriák, jobbra a korábbi bejegyzéseid](kepek/uj-jelentes.png){width=full}

1. **Kategória** – hét közül egy: KFI szabályozás; Intézményi környezet; KFI finanszírozás, támogatások; KFI ökoszisztéma – aktualitások, hírek; Rendezvény, találkozó, delegáció; Pályázati felhívás, rendezvény részvételi lehetőség; Együttműködési lehetőségek, partnerkeresés.
2. **Tárgy** – egy sorban, miről szól.
3. **Vezetői Összefoglaló** – a lényeg, kontextus (legfeljebb 5000 karakter).
4. **Fő üzenet, Mo. számára átvehető jó gyakorlat, javaslat** – opcionális.
5. **Kulcsszavak** – 1–5 darab.
6. Rendezvény kategóriánál az **esemény dátuma és helyszíne** kötelező.
7. **Kapcsolódó feladat, kérés** – opcionális szöveges mező.
8. **Csatolmány** – legfeljebb 5 fájl, egyenként 8 MB (PDF, Word, Excel, PowerPoint, PNG, JPG).

Ha több országot fedsz le, egy **Ország** választó is megjelenik (alapértéke a székhely). A bejegyzés a beadás után a neveddel kerül a listába. Jobb oldalon a **Korábbi bejegyzéseid** látszik; ezek új lapon nyílnak, így a félig kitöltött űrlap nem vész el.

### A bejegyzés oldala

- **Szerkesztés** és **Törlés** – a saját bejegyzésedet bármikor javíthatod vagy törölheted.
- **Megtett intézkedés** – ha a központ intézkedett a bejegyzés nyomán, itt olvashatod.
- **Tevékenység rögzítése** – beszámoló és partnerkeresés kategóriájú bejegyzésnél: előtöltött új tevékenységet nyit a bejegyzés adataival (lásd a következő fejezetet).

## Tevékenységek és eredmények

Itt rögzíted, mit tettél, és mi lett belőle. Két dolgot tartasz nyilván:

- **Tevékenység** – egyszeri esemény: *Delegáció*, *B2B-találkozó* vagy *Partnerközvetítés*.
- **Eredmény (ügy)** – több hónapig, akár félévekig tartó folyamat, amely szakaszról szakaszra halad.

![Az eredmények szakaszonként, a kifogásolt és a visszaküldött ügy jelzésével](kepek/tevekenysegek.png){width=full}

### Új tevékenység

**+ Új tevékenység**: Típus, Dátum, Ország, Megnevezés, Partner, Magyar szereplő (opcionális), Leírás (opcionális), Kapcsolódó jelentés és Kapcsolódó eredmény (opcionális). A tevékenységek a **Tevékenységek** fülön, félév szerint szűrhetők. A dátum legkorábban az előző év január 1-je lehet. Ha a félévet a központ már lezárta, az oda eső tevékenység nem módosítható.

### Új eredmény és a szakaszok

**+ Új eredmény**: Megnevezés, Ország, Hozzájárulás (*Közvetlen hozzájárulás* vagy *Közreműködés*), Partner, Magyar szereplő, Leírás, Kezdő szakasz.

Az ügy négy szakaszon halad át:

**Lehetőség → Kapcsolat → Együttműködés → Megállapodás**

- A Lehetőségből a Kapcsolatba azonnal léptetheted.
- Az **Együttműködés** és a **Megállapodás** szakaszhoz a központ igazolása kell: az ügy adatlapján az **Igazolás kérése** gombbal kéred, rövid indoklással (link és saját jelentés csatolható). Döntésig az ügy „Igazolásra vár” jelzéssel a kért szakasz oszlopában áll.
- A központ **igazolja** (az ügy a kért szakaszba lép), vagy megjegyzéssel **visszaküldi** (az ügy marad, javítás után újra kérheted).
- A központ az ügyhöz vagy egy tevékenységhez **kifogást** is fűzhet; ilyenkor „Kifogásolva” jelzést kap, és a megjegyzés szerint módosítva rendezhető. A kifogásolt tétel addig nem számít bele a félév adataiba.

![Az ügy adatlapja: szakaszlánc, a központ megjegyzése, műveletek és előzmények](kepek/eredmeny-adatlap.png){width=full}

**Az ügy adatlapján** a műveletek: *Igazolás kérése*, *Módosítás*, *Megszakítás* (indoklással; a megszakadt ügyek a **Megszakadt ügyek** szűrővel visszakereshetők és újraindíthatók), *Törlés* (csak amíg nincs igazolt szakasza vagy függő kérése). Igazolt szakasz után az ügy alapadatai zárolódnak, a leírás továbbra is módosítható. Az **Előzmények** időrendben mutatják, ki mikor mit tett.

A menüpont melletti számláló a visszaküldött és kifogásolt tételeidet mutatja.

## Kommunikáció

Ticketes üzenetváltás a központ és az attasék között. Ticketet **a központ nyit**; attaséként a neked címzett ticketeket látod, és válaszolsz rájuk.

![Kommunikáció: bal oldalt a ticketek, jobbra az üzenetszál és a válaszmező](kepek/kommunikacio.png){width=full}

- **Szűrők**: Aktív, Magas prioritás, Mind.
- **Ticket adatlap**: *Típus* (Adatkérés, Feladatkiosztás, Jelentés-visszajelzés, Egyeztetés), *Prioritás* (Magas, Közepes, Alacsony), *Státusz* (Nyitott, Válaszra vár, Folyamatban, Lezárt), *Határidő* – a lejárt határidő piros.
- **Válasz**: írd be a mezőbe, és **Küldés** (vagy Ctrl+Enter). Lezárt ticketre nem lehet válaszolni.
- Az olvasatlan ticketek száma a menüpont mellett látszik; a ticket megnyitásával olvasottá válik.
- Ha egy kérés több attasénak szól (körlevél), mindenki külön ticketet kap, a válaszodat csak a központ látja.

## Éves munkaterv

Minden attasé évente egy munkatervet készít **3–5 céllal**. Ebből **1–2 központi cél**, amelyet a központ ad meg, és automatikusan bekerül a tervbe.

![Jóváhagyott éves munkaterv a célokkal és az állapotukkal](kepek/munkaterv.png){width=full}

A folyamat:

1. A központ **közzéteszi** az év központi céljait. Addig a lapon „A központi célok még nem jelentek meg.” áll.
2. **Munkaterv elkezdése** – a rád vonatkozó központi célok bekerülnek, a többi célt te veszed fel: megnevezés, ország, szempont, mérce.
3. **Beküldés jóváhagyásra** – 3–5 céllal.
4. A központ **jóváhagyja**, vagy megjegyzéssel **visszaküldi** (ilyenkor javítás után újra beküldöd).
5. Jóváhagyás után céljaid állapotát az **Állapot módosítása** gombbal követed: *Folyamatban*, *Teljesült*, *Részben teljesült*, *Elmaradt*, rövid megjegyzéssel. Az év végi teljesülést januárban is rögzítheted.
6. Ha a jóváhagyott terven változtatni kell, a **Módosítás kérése** gombbal indoklást küldesz; a központ visszanyitja a tervet szerkesztésre, vagy elutasítja a kérést.

A lap tetején az évet (pl. 2026 / 2027) választod, ez a fejléc Ciklusától független. Tervet a folyó és a következő évre lehet készíteni. Ha a központ egy cél állapotát felülírta, azt onnantól csak a központ módosíthatja.

## TéT Tudástár

A magyar innovációs ökoszisztéma szereplői és programjai, eligazító összefoglalókkal és a hivatalos oldalakra mutató linkekkel. Arra való, hogy gyorsan lásd, melyik kérdéssel kihez lehet fordulni itthon.

![A TéT Tudástár nyitólapja a kilenc kategóriával](kepek/tudastar.png){width=full}

- **Kilenc kategória**, pl. Szakpolitikai irányítás és koordináció; Kutatás-fejlesztési és innovációs finanszírozás; Kutatóhálózat és kutatóintézetek; Egyetemek és technológiatranszfer; Nemzetközi programok magyar kapcsolódási pontjai.
- **Keresés** a nyitólapon: a találatok kategóriánként jelennek meg; ékezet nélkül is talál, és minden szónak ugyanabban a kártyában kell szerepelnie.
- **Kártyák**: *Intézmény* (saját részletoldallal: profil, tevékenység, kapcsolat, programok, linkek) vagy *Lista* (több szereplő egy kártyán). A külső linkek új lapon nyílnak. Minden kártyán ott a „Frissítve” dátum.
- Széles ablakban jobb oldalt a kategóriák menüje és az aktuális kategória kártyái; keskenyebb ablakban fölül egy „Ugrás” választó.

# A központ (admin) funkciói

Ez a fejezet azokat a funkciókat írja le, amelyek csak a központ fiókjaiban érhetők el. **Az attasék ezek egy részét szándékosan nem látják** (a jelentések minősítését és a teljes Monitoringot), ezért ha a kézikönyvet attaséknak adod tovább, ezt a fejezetet érdemes kihagyni.

## Áttekintés és teendők

Az admin Áttekintése a hálózat teendőit gyűjti: igazolásra váró eredmények (a legrégebbiek döntés-kártyaként a térképen, **Döntés megnyitása** gombbal), jóváhagyásra váró munkatervek és módosítási kérések, a félévi értékelés állása, olvasatlan ticketek. A csempék: országprofil aktuális, munkaterv jóváhagyva, attasé értékelve, aktív ticket.

## Jelentések: intézkedés és minősítés

Az admin **minden bejegyzést lát**, és további szűrői vannak: *Ország*, *Attasé*, *Minősítés*. A lista alatt a **Beadási állapot** panel mutatja posztonként, ki adott be bejegyzést a félévben.

![A bejegyzés oldala adminnak: Megtett intézkedés és Központi minősítés](kepek/admin-jelentes.png){width=full}

- **Intézkedés rögzítése** – mit tett a központ a bejegyzés nyomán. Az attasé ezt látja (olvasásra). Üresre mentve törlődik.
- **Minősítés** – Kiemelkedő, Megfelel, Részben megfelel vagy Fejlesztendő, opcionális megjegyzéssel. **Az attasé a minősítést nem látja.** A listában soronként gyorsan megadható, és a Minősítés szűrővel a minősítésre váró bejegyzések is kikereshetők.

## Tevékenységek: igazolás és kifogás

Az admin nézet fülei: **Igazolásra vár** (alapértelmezett), **Eredmények**, **Tevékenységek**.

![Igazolásra váró kérés az admin nézetben](kepek/admin-igazolas.png){width=full}

- Az **Igazolásra vár** fülön a függő kérések a legrégebbitől: **Igazolás** (az ügy a kért szakaszba lép) vagy **Visszaküldés** (kötelező megjegyzéssel).
- Az Eredmények és Tevékenységek fül szűrhető attasé, régió, ország és szakasz szerint.
- A Lehetőség vagy Kapcsolat szakaszú ügyhöz és bármely tevékenységhez **kifogás** fűzhető; a kifogás az attasé módosításával vagy a központ visszavonásával szűnik meg.
- Egy már igazolt szakasz megjegyzéssel **visszavonható** (az ügy egy szakaszt visszalép).
- Rögzíteni csak az attasé tud; az admin az attasé helyett nem vesz fel tételt.

## Kommunikáció: ticket nyitása, körlevél

![Új ticket: címzettek régiónként, típus, prioritás, határidő](kepek/admin-uj-ticket.png){width=60%}

- **Új ticket**: címzettek (gyorsgombok: *Mindenki*, illetve régiónként; vagy egyenként bejelölve), Típus, Prioritás, Határidő (opcionális), Tárgy, Első üzenet.
- **Körlevél**: több címzettnél mindenki külön ticketet kap, saját szállal és státusszal. A listában „Körlevél” jelzés, az adatlapon a körlevél összes ticketje státusszal.
- **Lezárás** és **Újranyitás** a beszélgetés fejlécében.

## Éves munkaterv: központi célok és jóváhagyás

Az admin lapja három lépést mutat: **Központi célok** → **Attasék tervezése** → **Jóváhagyás**.

![Az admin munkaterv-nézete: központi célok és az attasék tervei](kepek/admin-munkaterv.png){width=full}

- **Központi cél felvétele**: megnevezés, szempont, mérce, hatókör (teljes hálózat vagy egy régió). Közzététel előtt szabadon szerkeszthető és törölhető.
- **Közzététel**: egy lépésben, **nem vonható vissza**. Feltétele, hogy minden aktív attaséra 1–2 központi cél vonatkozzon.
- **Attasék munkatervei**: táblázat tervállapottal, célszámmal, teljesült célokkal. Terv nélküli attasénál a **Létrehozás** gombbal a központ is elkezdheti a tervet az attasé helyett, kitöltheti és beküldheti.
- A **részletes nézetben**: jóváhagyás, visszaküldés megjegyzéssel, visszanyitás szerkesztésre, módosítási kérés elutasítása, célállapot felülírása.

## Országprofilok

Az admin bármely ország bármely évi profilját szerkesztheti (a fejléc Ciklusával választott évre), Magyarországét is. A hazai profil a térképen és az összehasonlításban viszonyítási alap.

## Monitoring és értékelés

Az attasék **félévi szakmai értékelése**. Csak a központ látja; az attasé sem az értékelését, sem a fokozatait nem látja.

![A Monitoring hálózati nézete](kepek/admin-monitoring.png){width=full}

**Öt szempont**: 1. Tájékoztatás és elemzés, 2. Országismeret, 3. Kapcsolatépítés, 4. Eredmények, 5. Együttműködés a központtal.

**Fokozatok**: Kiemelkedő, Megfelel, Részben megfelel, Fejlesztendő; szempontnál még *Nem értékelhető* (ez nem gyenge eredmény). Az Országismeret annál az attasénál, aki nem relációs vezető, automatikusan „Nem értékelhető”.

**A félév menete:**

1. **Félév megnyitása** – a futó vagy az előző félévre.
2. **Minősítés** – egy sorra kattintva nyílik az attasé munkalapja: bal oldalt a szempontok, középen a rendszer mérései és a bizonyítékok (jelentések, ticketek, ügyek), jobbra a fokozatok leírása és az indoklás. **Mentés és következő szempont**. Az indoklás kötelező, kivéve a „Megfelel” fokozatot.
3. **Összminősítés** – az öt szempont után, mindig indoklással; „Részben megfelel” és „Fejlesztendő” esetén fejlesztési céllal.
4. **Kihagyás** – indoklással egy attasé kihagyható a félévből (visszavonható).
5. **Félév lezárása** – a félév vége után, ha minden nem kihagyott attasé teljesen minősítve van. Lezáráskor a mérések rögzülnek, később nem változnak.
6. **Újranyitás** – megerősítés után a minősítések újra szerkeszthetők.

![Egy attasé munkalapja: szempontok, mérések, bizonyítékok és a fokozatok](kepek/admin-monitoring-adatlap.png){width=full}

**Fontos:** a rendszer **nem számol fokozatot**, és nem rangsorol. A mérések (pl. beadott jelentések, leghosszabb szünet, válaszidők, ügyek) csak tájékoztatnak, a döntés mindig az értékelőé. A hálózati nézet szűrhető (félév, régió, ország, attasé, szempont, minősítés), összesítőt és hőtérképet mutat; a félévet a szűrő, az évet a fejléc Ciklusa adja.

## Felhasználók

A fiókok kezelése.

![A Felhasználók lap](kepek/admin-felhasznalok.png){width=full}

- **Új felhasználó**: Név, E-mail cím (bejelentkezés), Kezdő jelszó, Szerepkör; attasénál a székhely (Ország, Poszt városa, Részterület), a regionálisan lefedett országok (*+ Ország hozzáadása*), és országonként a **Relációs vezető (országprofil-felelős)** jelölés; Telefon és Kapcsolattartási e-mail.
- **Szerkesztés** – ugyanezek a mezők. Ha egy országnak több attaséja van, de nincs relációs vezetője, a lap figyelmeztet.
- A **„…”** menüben: **Jelszó-visszaállítás**, **Letiltás** / **Tiltás feloldása**, **Törlés**.

Nyilvános regisztráció nincs: új fiók csak itt jön létre.

# Gyakori kérdések

A leggyakoribb kérdések röviden. Ha itt nem találod a választ, fordulj a központhoz.

**Miért nem látom a Szerkesztés gombot az országprofilon?**
Csak az ország relációs vezetője szerkeszt, és csak a folyó évre. Ha más attasé a vezető, vagy a fejlécben korábbi év van kiválasztva, a gomb nem jelenik meg, illetve a folyó évre vált. A relációs vezetőt a központ jelöli ki.

**Miért nem látom a többi attasé jelentéseit?**
Attasé a saját bejegyzéseit látja. A hálózat egészét a központ látja.

**Hogyan írok a központnak?**
Új ticketet csak a központ nyithat; te a neked címzett ticketekben válaszolsz. Egy fejleményről vagy lehetőségről jelentést adhatsz be.

**Mit jelent a „Kifogásolva” és a „Visszaküldve”?**
A *Visszaküldve*: a központ nem igazolta a kért szakaszt; a megjegyzése az ügy adatlapján olvasható, javítás után újra kérheted. A *Kifogásolva*: a központ megjegyzést fűzött egy ügyhöz vagy tevékenységhez; módosítással rendezhető.

**Miért nem módosíthatom egy régebbi tevékenységemet?**
Ha az a félév, amelybe a dátuma esik, már le van zárva, a tevékenység rögzül.

**Elfelejtettem a jelszavam.**
Fordulj a platform adminisztrátorához; ő új jelszót állít be.

**Sötét témát szeretnék.**
A fejléc hold ikonjával, vagy a fiókmenü *Megjelenés* pontjában (Világos, Sötét, A rendszer szerint).
