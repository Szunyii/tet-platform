/**
 * A térkép-oldal mutatói (színezés, rangsor, összehasonlítás), a színskála, a térkép fix
 * színei és a régió-gyorsválasztó. Framework-mentes: a TerkepOrszag csak típusként jön a
 * server-only query-modulból; a d3-scale/d3-interpolate tiszta függvénykönyvtár, DOM nélkül.
 * A függvények a kapott `TerkepOrszag` példányokat adják vissza (a `listTerkepAdat` cache-elt,
 * megosztott objektumait): egyik sem mutálja a bemenetet, és a hívó se tegye.
 */
import { interpolateLab, piecewise } from 'd3-interpolate';
import { scaleLinear, scaleSymlog } from 'd3-scale';
import { formatSzam } from './szam';
import { huOsszevet } from './rendezes';
import type { TerkepOrszag } from '../db/queries/orszagprofil';
import { AGAZATOK, AGAZAT_SZINEK, ALLAPOTOK, ALLAPOT_CIMKE, ALLAPOT_SZINEK, BLOKK_KULCSOK } from './orszagprofil-szotar';
import { hazaiE, ORSZAG_REGIOK, orszagRegio, type RegioKulcs } from './orszagok';

const MUTATO_KULCSOK = [
  'iparag', 'regio', 'allapot',
  'gdpEgyFore', 'gdp', 'gdpNovekedes', 'lakossag', 'gerd', 'kitoltottseg', 'rendezvenyDb',
] as const;
export type MutatoKulcs = (typeof MUTATO_KULCSOK)[number];

export interface SzamMutato {
  kulcs: MutatoKulcs;
  tipus: 'szam';
  /** Rövid felirat egység nélkül; az egységet az `utotag` viszi. */
  cimke: string;
  /** Közvetlenül a szám után (pl. ' %'); a formatSzam második paramétere. */
  utotag: string;
  /** `log`: nagyságrendeket átfogó mutató (GDP, lakosság) – a szín és a rangsor-sáv symlog skálán. */
  skala: 'linearis' | 'log';
  /**
   * Az összehasonlítás sáv-skálájának teteje legalább ennyi (a kitöltöttségnél a blokkok száma, hogy a
   * 9/9 teli sáv legyen); nélküle a tető a megjelenített értékek legnagyobbika (de legalább 0).
   */
  felsoHatar?: number;
  ertek: (o: TerkepOrszag) => number | null;
}
export interface KategoriaMutato {
  kulcs: MutatoKulcs;
  tipus: 'kategoria';
  cimke: string;
  /** null = nincs kategória (pl. nincs kiemelt iparág). */
  kategoria: (o: TerkepOrszag) => string | null;
  /** A csoportok és a jelmagyarázat sorrendje. */
  sorrend: readonly string[];
  szinek: Readonly<Record<string, string>>;
  cimkek: Readonly<Record<string, string>>;
  /** true: csak a használt kategóriák jelennek meg (iparág); false: mind, üresen is (állapot). */
  csakHasznalt: boolean;
  /** A null (vagy a `sorrend`-ben nem szereplő) kategória csoportjának felirata. */
  nincsCimke: string;
}
export type Mutato = SzamMutato | KategoriaMutato;

/** Az iparágnál a kategória neve maga a felirat; az egységes `cimkek` mező kedvéért azonosság-térkép. */
export const IPARAG_CIMKEK: Readonly<Record<string, string>> = Object.fromEntries(AGAZATOK.map((i) => [i, i]));

/** A régió szerinti csoportosítás színei (a design.html `REGF`-je); kulcs = `RegioKulcs`. */
export const REGIO_SZINEK: Readonly<Record<RegioKulcs, string>> = {
  europa: '#6F9BE8',
  azsia: '#4FB6C9',
  kozelKelet: '#E07A6E',
  afrika: '#CDB25A',
  amerika: '#A48BE0',
};
const REGIO_CIMKEK: Readonly<Record<string, string>> = Object.fromEntries(ORSZAG_REGIOK.map((r) => [r.kulcs, r.cimke]));

/** Kulcsonként egy mutató; a kimerítő kulcs-térkép miatt egy kihagyott kulcs fordítási hiba. */
const MUTATO_TABLA: { [K in MutatoKulcs]: Mutato & { kulcs: K } } = {
  iparag: {
    kulcs: 'iparag', tipus: 'kategoria', cimke: 'Kiemelt iparág',
    kategoria: (o) => o.iparagak[0] ?? null,
    sorrend: AGAZATOK, szinek: AGAZAT_SZINEK, cimkek: IPARAG_CIMKEK, csakHasznalt: true,
    nincsCimke: 'nincs kiemelt iparág',
  },
  regio: {
    kulcs: 'regio', tipus: 'kategoria', cimke: 'Régió',
    kategoria: (o) => orszagRegio(o.kod) ?? null,
    sorrend: ORSZAG_REGIOK.map((r) => r.kulcs), szinek: REGIO_SZINEK, cimkek: REGIO_CIMKEK, csakHasznalt: true,
    nincsCimke: 'nincs régió',
  },
  allapot: {
    kulcs: 'allapot', tipus: 'kategoria', cimke: 'Profil állapota',
    kategoria: (o) => o.allapot,
    sorrend: ALLAPOTOK, szinek: ALLAPOT_SZINEK, cimkek: ALLAPOT_CIMKE, csakHasznalt: false,
    nincsCimke: 'nincs adat',
  },
  gdpEgyFore: { kulcs: 'gdpEgyFore', tipus: 'szam', cimke: 'Egy főre jutó GDP', utotag: ' USD', skala: 'log', ertek: (o) => o.alapadatok?.gdpEgyFore ?? null },
  gdp: { kulcs: 'gdp', tipus: 'szam', cimke: 'GDP', utotag: ' mrd USD', skala: 'log', ertek: (o) => o.alapadatok?.gdp ?? null },
  gdpNovekedes: { kulcs: 'gdpNovekedes', tipus: 'szam', cimke: 'GDP-növekedés', utotag: ' %', skala: 'linearis', ertek: (o) => o.alapadatok?.gdpNovekedes ?? null },
  lakossag: { kulcs: 'lakossag', tipus: 'szam', cimke: 'Lakosság', utotag: ' fő', skala: 'log', ertek: (o) => o.alapadatok?.lakossag ?? null },
  gerd: { kulcs: 'gerd', tipus: 'szam', cimke: 'K+F ráfordítás (GERD)', utotag: ' %', skala: 'linearis', ertek: (o) => o.gerd },
  kitoltottseg: {
    kulcs: 'kitoltottseg', tipus: 'szam', cimke: 'Kitöltöttség (mentett blokk)', utotag: `/${BLOKK_KULCSOK.length}`, skala: 'linearis',
    felsoHatar: BLOKK_KULCSOK.length,
    ertek: (o) => (o.allapot === 'nincs' ? null : o.mentettDb),
  },
  rendezvenyDb: {
    kulcs: 'rendezvenyDb', tipus: 'szam', cimke: 'Rendezvények száma', utotag: '', skala: 'linearis',
    ertek: (o) => (o.allapot === 'nincs' ? null : o.rendezvenyDb),
  },
};

/** A mutatók a `MUTATO_KULCSOK` sorrendjében (a Select és az összehasonlítás mutatókártyáinak sorrendje). */
export const MUTATOK: readonly Mutato[] = MUTATO_KULCSOK.map((k) => MUTATO_TABLA[k]);
export const SZAM_MUTATOK: readonly SzamMutato[] = MUTATOK.filter((m): m is SzamMutato => m.tipus === 'szam');
export const KATEGORIA_MUTATOK: readonly KategoriaMutato[] = MUTATOK.filter((m): m is KategoriaMutato => m.tipus === 'kategoria');

export const ALAP_MUTATO: MutatoKulcs = 'iparag';
/** Az első számszerű mutató: a lista „Mutató” szegmense erre vált, ha addig kategorikus mutató volt kiválasztva. */
export const ALAP_SZAM_MUTATO: MutatoKulcs = 'gdpEgyFore';

function isMutatoKulcs(v: string): v is MutatoKulcs {
  return (MUTATO_KULCSOK as readonly string[]).includes(v);
}

/** Ismeretlen kulcsra az alapértelmezett mutatót adja (a hívónak nem kell külön kezelnie). */
export function mutatoByKulcs(k: string): Mutato {
  return isMutatoKulcs(k) ? MUTATO_TABLA[k] : MUTATO_TABLA[ALAP_MUTATO];
}

const nevSzerint = (a: TerkepOrszag, b: TerkepOrszag) => huOsszevet(a.nev, b.nev);

/** Kiemeli-e az ország az iparágat (az iparág-szűrő feltétele). */
function kiemeli(o: TerkepOrszag, iparag: string): boolean {
  return (o.iparagak as readonly string[]).includes(iparag);
}

/** Az iparág-szűrő: '' = nincs szűrő; a kiemelt iparágak listájában keres. Új tömböt ad. */
function szures(adatok: readonly TerkepOrszag[], iparag: string): TerkepOrszag[] {
  return iparag ? adatok.filter((o) => kiemeli(o, iparag)) : [...adatok];
}

/** Az iparág helyezés-fokozata: az iparág az ország kiemelt iparágai közül hányadik helyen áll. */
export interface HelyFokozat {
  kulcs: 'elso' | 'kozep' | 'hatso';
  cimke: string;
  /** A fokozat legnagyobb helyezése (a következő fokozat az ennél nagyobbakat kapja). */
  ig: number;
  /**
   * A színerősség százalékban: 100 = az iparág teljes színe, kevesebb = a `--terkep-fokozat-alap` tokennel kevert,
   * halványabb. Az arányok böngészőben, mindkét témában hangolva: a leghalványabb fokozat se olvadjon a szárazföldbe
   * és a „nem emeli ki” színbe.
   */
  arany: number;
}

/** Sorrendben az első, a középső és a hátsó fokozat; az utolsó `ig`-je végtelen, így minden helyezés kap fokozatot. */
export const HELY_FOKOZATOK: readonly HelyFokozat[] = [
  { kulcs: 'elso', cimke: 'elsődleges', ig: 1, arany: 100 },
  { kulcs: 'kozep', cimke: 'másodlagos', ig: 3, arany: 65 },
  { kulcs: 'hatso', cimke: 'kiegészítő', ig: Infinity, arany: 40 },
];

/** Az iparág 1-alapú helyezése az ország kiemelt iparágai között; null, ha nincs benne (vagy nincs iparág). */
export function iparagHely(o: TerkepOrszag, iparag: string): number | null {
  if (iparag === '') return null;
  const i = (o.iparagak as readonly string[]).indexOf(iparag);
  return i < 0 ? null : i + 1;
}

/** A helyezés fokozata: az első, amelynek `ig`-je legalább a helyezés. */
export function helyFokozat(hely: number): HelyFokozat {
  return HELY_FOKOZATOK.find((f) => f.ig >= hely) ?? HELY_FOKOZATOK[HELY_FOKOZATOK.length - 1];
}

/**
 * Az iparág színe a fokozat erősségével: az első helyen maga a szín, lejjebb a `--terkep-fokozat-alap`-pal kevert
 * (világosban a kártya fehérje, sötétben a világos szürkéskék felé fakul – globals.css).
 * CSS-érték (`color-mix`), a `TERKEP_SZINEK`-hez hasonlóan csak CSS-ként használható.
 */
export function fokozatSzin(alap: string, f: HelyFokozat): string {
  return f.arany === 100 ? alap : `color-mix(in oklab, ${alap} ${f.arany}%, var(--terkep-fokozat-alap))`;
}

/** Súlyozott nézet: iparág szerinti mutató + kiválasztott iparág – ilyenkor a szín és a csoportok a helyezés-fokozatok. */
function fokozatNezet(m: Mutato, iparag: string): boolean {
  return m.kulcs === 'iparag' && iparag !== '';
}

export interface RangsorSor { o: TerkepOrszag; ertek: number; hely: number }
export interface Rangsor { sorok: RangsorSor[]; adatNelkul: TerkepOrszag[] }

/**
 * A szűrt országok csökkenő érték szerint (azonos értéknél név szerint); a helyezés „1224"-típusú:
 * azonos érték azonos hely. Az `adatNelkul` a szűrt, de érték nélküli országok név szerint.
 */
export function rangsor(adatok: readonly TerkepOrszag[], m: SzamMutato, iparag: string): Rangsor {
  const ertekes: { o: TerkepOrszag; ertek: number }[] = [];
  const adatNelkul: TerkepOrszag[] = [];
  for (const o of szures(adatok, iparag)) {
    const v = m.ertek(o);
    if (v === null) adatNelkul.push(o);
    else ertekes.push({ o, ertek: v });
  }
  ertekes.sort((a, b) => b.ertek - a.ertek || nevSzerint(a.o, b.o));
  const sorok: RangsorSor[] = [];
  for (let i = 0; i < ertekes.length; i++) {
    const hely = i > 0 && ertekes[i].ertek === ertekes[i - 1].ertek ? sorok[i - 1].hely : i + 1;
    sorok.push({ ...ertekes[i], hely });
  }
  return { sorok, adatNelkul: adatNelkul.sort(nevSzerint) };
}

/**
 * „3,3 % · 1./14": az érték az utótaggal, mellette a helyezés, ha az ország a (szűrt) rangsorban
 * szerepel; null = nincs érték. A térkép tooltipje és a kivonat ugyanezt írja. `helyezett`: az ország a
 * (szűrt) rangsorban van.
 */
export function ertekEsHely(o: TerkepOrszag, m: SzamMutato, r: Rangsor | null): { szoveg: string; helyezett: boolean } | null {
  const v = m.ertek(o);
  if (v === null) return null;
  const sor = r?.sorok.find((s) => s.o.kod === o.kod);
  return { szoveg: `${formatSzam(v, m.utotag)}${sor && r ? ` · ${sor.hely}./${r.sorok.length}` : ''}`, helyezett: !!sor };
}

export interface Csoport {
  kategoria: string | null;
  cimke: string;
  szin: string;
  orszagok: TerkepOrszag[];
  /** Az iparág, amelyre a csoportcím szűr; null = nem szűrőgomb (nem iparág szerinti nézet, kategória nélküli csoport vagy helyezés-fokozat). */
  szuro: string | null;
}

/**
 * A szűrt országok kategóriánként a mutató `sorrend`-je szerint, végül a kategória nélküliek
 * (a null és a `sorrend`-ben nem szereplő kategória is ide kerül – ugyanúgy, ahogy az
 * `orszagSzin` is a semleges színt adja rá). Kiválasztott iparágnál az iparág szerinti nézet
 * ehelyett helyezés-fokozatokba (`HELY_FOKOZATOK`) csoportosít, az üres fokozat nélkül.
 */
export function csoportok(adatok: readonly TerkepOrszag[], m: KategoriaMutato, iparag: string): Csoport[] {
  if (fokozatNezet(m, iparag)) {
    const alap = m.szinek[iparag] ?? TERKEP_SZINEK.semleges;
    // A kiválasztott iparágat kiemelők helyezés, majd név szerint; a kiemelők helyezése mindig ≥ 1.
    const helyezett = szures(adatok, iparag).map((o) => ({ o, hely: iparagHely(o, iparag) ?? 0 }));
    helyezett.sort((a, b) => a.hely - b.hely || nevSzerint(a.o, b.o));
    return HELY_FOKOZATOK
      .map((f) => ({
        kategoria: f.kulcs, cimke: f.cimke, szin: fokozatSzin(alap, f), szuro: null,
        orszagok: helyezett.filter((x) => helyFokozat(x.hely) === f).map((x) => x.o),
      }))
      .filter((cs) => cs.orszagok.length > 0);
  }
  const vodrok = new Map<string, TerkepOrszag[]>(m.sorrend.map((k) => [k, []]));
  const nincs: TerkepOrszag[] = [];
  for (const o of szures(adatok, iparag).sort(nevSzerint)) {
    const k = m.kategoria(o);
    const vodor = k === null ? undefined : vodrok.get(k);
    if (vodor) vodor.push(o);
    else nincs.push(o);
  }
  const eredmeny: Csoport[] = [];
  for (const k of m.sorrend) {
    const orszagok = vodrok.get(k) ?? [];
    if (m.csakHasznalt && orszagok.length === 0) continue;
    eredmeny.push({
      kategoria: k, cimke: m.cimkek[k] ?? k, szin: m.szinek[k] ?? TERKEP_SZINEK.semleges, orszagok,
      szuro: m.kulcs === 'iparag' ? k : null,
    });
  }
  if (nincs.length > 0) eredmeny.push({ kategoria: null, cimke: m.nincsCimke, szin: TERKEP_SZINEK.semleges, orszagok: nincs, szuro: null });
  return eredmeny;
}

export interface IparagSzam {
  iparag: string;
  szin: string;
  /** Az iparágat első helyen kiemelő országok száma. */
  elso: number;
  /** Az iparágat bárhol a listájában kiemelő országok száma. */
  osszes: number;
}
export interface IparagSzamok {
  /** Az `AGAZATOK` sorrendjében, csak a legalább egy országban kiemelt iparágak. */
  iparagok: IparagSzam[];
  /** A kiemelt iparág nélküli országok száma. */
  nincs: number;
}

/**
 * Iparáganként az első helyen és az összesen kiemelő országok száma, a kapott adatból (a hívó a szűretlen
 * halmazt adja, hogy a számok ne változzanak a szűrővel). A `VilagTerkep` számolja, és csak a `Jelmagyarazat`
 * iparág-chipjei használják; az Iparág-választó nem: az az `AGAZATOK` teljes listáját mutatja, a számoktól függetlenül.
 */
export function iparagSzamok(adatok: readonly TerkepOrszag[]): IparagSzamok {
  const elso = new Map<string, number>();
  const osszes = new Map<string, number>();
  let nincs = 0;
  for (const o of adatok) {
    if (o.iparagak.length === 0) nincs++;
    o.iparagak.forEach((i, idx) => {
      osszes.set(i, (osszes.get(i) ?? 0) + 1);
      if (idx === 0) elso.set(i, (elso.get(i) ?? 0) + 1);
    });
  }
  const iparagok = AGAZATOK
    .filter((i) => (osszes.get(i) ?? 0) > 0)
    .map((i) => ({ iparag: i, szin: AGAZAT_SZINEK[i], elso: elso.get(i) ?? 0, osszes: osszes.get(i) ?? 0 }));
  return { iparagok, nincs };
}

export interface Tartomany { min: number; max: number }

/** Az ÖSSZES (szűretlen) adattal rendelkező ország min–max-a – a színskála tartománya; nincs adat → null. */
export function tartomany(adatok: readonly TerkepOrszag[], m: SzamMutato): Tartomany | null {
  let min = Infinity;
  let max = -Infinity;
  for (const o of adatok) {
    const v = m.ertek(o);
    if (v === null) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return min === Infinity ? null : { min, max };
}

/**
 * Az összehasonlításhoz felkínált országok (a `kizart` kódok nélkül): számszerű mutatónál érték
 * szerint csökkenő, az érték nélküliek a végén név szerint; kategorikusnál név szerint.
 */
export function jeloltek(adatok: readonly TerkepOrszag[], kizart: readonly string[], m: Mutato): TerkepOrszag[] {
  const lista = adatok.filter((o) => !kizart.includes(o.kod));
  if (m.tipus === 'kategoria') return lista.sort(nevSzerint);
  return lista.sort((a, b) => {
    const va = m.ertek(a);
    const vb = m.ertek(b);
    if (va === null && vb === null) return nevSzerint(a, b);
    if (va === null) return 1;
    if (vb === null) return -1;
    return vb - va || nevSzerint(a, b);
  });
}

/** A rangsor-panel alcíme: számszerű mutatónál az adattal / adat nélküli országok, iparág-szűrőnél a találatok, különben az országok és az adott évi profilok száma. */
export function szamlaloSzoveg(adatok: readonly TerkepOrszag[], r: Rangsor | null, iparag: string, ev: number): string {
  if (r) return `${r.sorok.length} ország adattal · ${r.adatNelkul.length} adat nélkül`;
  if (iparag) {
    const kiemelok = szures(adatok, iparag);
    return `${kiemelok.length} ország emeli ki ezt az iparágat, ${kiemelok.filter((o) => iparagHely(o, iparag) === 1).length} elsődlegesként`;
  }
  return `${adatok.length} ország · ${adatok.filter((o) => o.allapot === 'friss').length} profil (${ev})`;
}

/**
 * Az országlista sorának jobb oldali felirata (a design `.crow small`-ja): a hazai országnál „központ”,
 * székhelyes attasénál „N attasé”, csak regionális lefedésnél „régiós”, attasé nélkül „–”.
 */
export function posztFelirat(o: TerkepOrszag): string {
  if (hazaiE(o.kod)) return 'központ';
  const sajat = o.attasek.filter((a) => a.szekhelyKod === o.kod).length;
  if (sajat > 0) return `${sajat} attasé`;
  return o.attasek.length > 0 ? 'régiós' : '–';
}

/** A csoport React-kulcsa (a kategória nélküli csoporté fix). */
export function csoportKulcs(cs: Csoport): string {
  return cs.kategoria ?? '__nincs';
}

/**
 * Az érték 0–1 helye a tartományon belül a mutató skálája szerint (lineáris vagy symlog),
 * a tartományra vágva; min === max esetén mindenre 0,5. A szín (`szinSkala`) és a rangsor
 * sávja ugyanezt használja, hogy a kettő együtt mozogjon.
 */
export function arany(m: SzamMutato, t: Tartomany): (v: number) => number {
  if (t.min === t.max) return () => 0.5;
  if (m.skala === 'log') {
    const s = scaleSymlog().domain([t.min, t.max]).range([0, 1]).clamp(true);
    return (v) => s(v);
  }
  const s = scaleLinear().domain([t.min, t.max]).range([0, 1]).clamp(true);
  return (v) => s(v);
}

export const SKALA_SZINEK = ['#e3f1ec', '#8fcbbd', '#2f9a82', '#0f6b57', '#053f33'] as const;
const SKALA_INTERPOLATOR = piecewise(interpolateLab, [...SKALA_SZINEK]);

/** Folytonos zöld szín a tartományon belül (az `arany` szerint); mindig `rgb(r, g, b)` alakban. */
export function szinSkala(m: SzamMutato, t: Tartomany): (v: number) => string {
  const a = arany(m, t);
  return (v) => SKALA_INTERPOLATOR(a(v));
}

/**
 * A térkép fix színei a téma tokenjeiből (CSS-érték, nem hex): világos és sötét témában is működnek. Ezért
 * csak CSS-ként használhatók (inline `style`, SVG `style`-ban a `fill`/`stroke`), JS-szín-számításba nem
 * kerülhetnek.
 */
export const TERKEP_SZINEK = {
  ocean: 'color-mix(in oklab, var(--card) 50%, var(--background))',
  gombKontur: 'var(--input)',
  racs: 'var(--border)',
  /** Ország aktív attasé és profil nélkül. */
  szarazfold: 'var(--border)',
  hatar: 'var(--card)',
  /**
   * Az iparág-szűrő által kizárt (attasés vagy profilos) ország – világosban a szárazföldnél érezhetően
   * sötétebb, sötétben a szárazföld és az óceán közé süllyed (a világosabb a sötét ágazatszínekkel – pl.
   * Űripar – összemosódna).
   */
  halvany: 'var(--terkep-halvany)',
  /** Kategória nélküli (pl. nincs kiemelt iparág). */
  semleges: 'var(--muted-foreground)',
  /** A sraffozás csíkja (számszerű mutató, nincs érték). */
  nincsAdat: 'var(--input)',
  kontur: 'var(--foreground)',
} as const;

/**
 * Egy attasés vagy profilos ország kitöltési színe. `null` = számszerű mutató érték nélkül (a térképen
 * sraffozás, a pinen `nincsAdat`). A `skala` a `szinSkala(m, tartomany)` eredménye, vagy null,
 * ha nincs tartomány.
 */
export function orszagSzin(o: TerkepOrszag, m: Mutato, iparag: string, skala: ((v: number) => string) | null): string | null {
  if (iparag && !kiemeli(o, iparag)) return TERKEP_SZINEK.halvany;
  if (m.tipus === 'kategoria' && fokozatNezet(m, iparag)) {
    // Az iparág színe a helyezés erősségével; a kiemelő országnak mindig van helyezése (a fenti ág a többit kiszűrte).
    return fokozatSzin(m.szinek[iparag] ?? TERKEP_SZINEK.semleges, helyFokozat(iparagHely(o, iparag) ?? 1));
  }
  if (m.tipus === 'kategoria') {
    const k = m.kategoria(o);
    return k === null ? TERKEP_SZINEK.semleges : (m.szinek[k] ?? TERKEP_SZINEK.semleges);
  }
  const v = m.ertek(o);
  return v === null || !skala ? null : skala(v);
}

export interface Regio {
  kulcs: string;
  cimke: string;
  /** `[[nyugat, dél], [kelet, észak]]` fokban; null = a teljes térkép (visszaállítás). */
  bbox: [[number, number], [number, number]] | null;
}
export const REGIOK: readonly Regio[] = [
  { kulcs: 'vilag', cimke: 'Világ', bbox: null },
  { kulcs: 'europa', cimke: 'Európa', bbox: [[-25, 34], [45, 72]] },
  { kulcs: 'azsia', cimke: 'Ázsia', bbox: [[40, -10], [150, 60]] },
  { kulcs: 'amerika', cimke: 'Amerika', bbox: [[-170, -56], [-30, 72]] },
  { kulcs: 'afrika', cimke: 'Afrika', bbox: [[-20, -36], [55, 38]] },
  { kulcs: 'kozelKelet', cimke: 'Közel-Kelet', bbox: [[25, 12], [65, 42]] },
];
