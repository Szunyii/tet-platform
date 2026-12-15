/**
 * Az Áttekintés kezdőlap tiszta segédfüggvényei (framework-mentes: React és DB nélkül). A számolt értékek
 * mind a meglévő adatból jönnek; a postok városainak koordinátái földrajzi tények (nem mintaadat), és
 * csak a térkép pinjeinek helyéhez kellenek – ismeretlen városnál a pin az ország fővárosára (a szótár
 * `lonlat`-jára) kerül, és a felirata ilyenkor az ország neve, nem a város.
 */
import type { AdminAttekintes, AttaseAttekintes } from '../db/queries/attekintes';
import type { TerkepOrszag } from '../db/queries/orszagprofil';
import { felevBefejezodott, felevNapok, futoFelev, type Felev } from './ertekeles-idoszak';
import { szuroUrl } from './ertekeles-szuro';
import { CEL_MAX, CEL_MIN } from './munkaterv-szotar';
import { munkatervUrl } from './munkaterv-szuro';
import { listaUrl } from './ticket-szotar';
import { szakaszCimke } from './tevekenyseg-szotar';
import { tevekenysegUrl } from './tevekenyseg-szuro';
import { AGAZAT_SZINEK, type Agazat } from './orszagprofil-szotar';
import { ORSZAG_REGIOK, orszagNev, orszagRegio, type RegioKulcs } from './orszagok';
import { huOsszevet } from './rendezes';
import { ekezetNelkul } from './slug';

/**
 * A megszólításhoz a keresztnév: magyar névsorrendnél a vezetéknév utáni első tag („Sipos Katalin” →
 * „Katalin”, „Balogh András Zoltán” → „András”). A ponttal végződő tagok (titulus, pl. „dr.”) kimaradnak;
 * egytagú névnél maga a név.
 */
export function keresztnev(nev: string): string {
  const tagok = nev.trim().split(/\s+/).filter((t) => t !== '' && !t.endsWith('.'));
  return tagok[1] ?? tagok[0] ?? '';
}

/** Két `YYYY-MM-DD` naptári nap különbsége napokban (`b - a`), időzóna nélkül. */
export function napokKozott(a: string, b: string): number {
  const ms = (d: string) => {
    const [ev, ho, nap] = d.split('-').map(Number);
    return Date.UTC(ev, ho - 1, nap);
  };
  return Math.round((ms(b) - ms(a)) / 86_400_000);
}

export interface FelevAllas {
  felev: Felev;
  utolsoNap: string;
  /** A félév utolsó napjáig hátralévő napok (az utolsó napon 0). */
  hatra: number;
  /** A félév eltelt része 0 és 1 között (a mai nap is elteltnek számít). */
  eltelt: number;
}

/** A naptári félév (január–június, július–december) állása a `ma` naptári napon, Europe/Budapest szerint. */
export function felevAllas(ma: string): FelevAllas {
  const felev = futoFelev(ma);
  const { elsoNap, utolsoNap } = felevNapok(felev);
  const hossz = napokKozott(elsoNap, utolsoNap) + 1;
  const eltelt = Math.min(1, Math.max(0, (napokKozott(elsoNap, ma) + 1) / hossz));
  return { felev, utolsoNap, hatra: Math.max(0, napokKozott(ma, utolsoNap)), eltelt };
}

const HONAPOK = [
  'január', 'február', 'március', 'április', 'május', 'június',
  'július', 'augusztus', 'szeptember', 'október', 'november', 'december',
];

/** `YYYY-MM-DD` → „december 31.” (év nélkül). */
export function honapNap(nap: string): string {
  return `${HONAPOK[Number(nap.slice(5, 7)) - 1]} ${Number(nap.slice(8, 10))}.`;
}

/** Relatív időpont a hírfolyamhoz: „ma”, „tegnap”, „N napja” (egy héten belül), különben `YYYY. MM. DD.`. */
export function relativNap(nap: string, ma: string): string {
  const n = napokKozott(nap, ma);
  if (n <= 0) return 'ma';
  if (n === 1) return 'tegnap';
  if (n < 7) return `${n} napja`;
  return `${nap.slice(0, 4)}. ${nap.slice(5, 7)}. ${nap.slice(8, 10)}.`;
}

// A postok gyakori városai (WGS84, [hosszúság, szélesség]). A kulcs ékezet nélküli kisbetűs név; a magyar és
// a helyi írásmód is szerepelhet. Csak a pin helyéhez kell: ami nincs benne, az az ország fővárosára kerül.
const VAROSOK: Record<string, [number, number]> = {
  abudzabi: [54.37, 24.45], ankara: [32.85, 39.93], athen: [23.73, 37.98], bangkok: [100.5, 13.75],
  belgrad: [20.46, 44.82], berlin: [13.4, 52.52], bern: [7.45, 46.95], becs: [16.37, 48.21],
  boston: [-71.06, 42.36], braziliavaros: [-47.88, -15.79], brasilia: [-47.88, -15.79], brusszel: [4.35, 50.85],
  bukarest: [26.1, 44.43], buenosaires: [-58.38, -34.6], canberra: [149.13, -35.28], chicago: [-87.63, 41.88],
  dubaj: [55.27, 25.2], dublin: [-6.26, 53.35], frankfurt: [8.68, 50.11], genf: [6.14, 46.2],
  haga: [4.3, 52.08], helsinki: [24.94, 60.17], hongkong: [114.17, 22.32], isztambul: [28.98, 41.01],
  jakarta: [106.85, -6.21], kairo: [31.24, 30.04], kijev: [30.52, 50.45], koppenhaga: [12.57, 55.68],
  london: [-0.13, 51.51], losangeles: [-118.24, 34.05], madrid: [-3.7, 40.42], mexikovaros: [-99.13, 19.43],
  milano: [9.19, 45.46], montreal: [-73.57, 45.5], moszkva: [37.62, 55.76], mumbai: [72.88, 19.08],
  munchen: [11.58, 48.14], nairobi: [36.82, -1.29], newyork: [-74.01, 40.71], osaka: [135.5, 34.69],
  oslo: [10.75, 59.91], ottawa: [-75.7, 45.42], parizs: [2.35, 48.86], peking: [116.4, 39.9],
  pozsony: [17.11, 48.15], praga: [14.42, 50.08], pretoria: [28.19, -25.75], rijad: [46.68, 24.71],
  roma: [12.5, 41.9], sanfrancisco: [-122.42, 37.77], sanghaj: [121.47, 31.23], santiago: [-70.67, -33.45],
  saopaulo: [-46.63, -23.55], stockholm: [18.07, 59.33], stuttgart: [9.18, 48.78], sydney: [151.21, -33.87],
  szingapur: [103.82, 1.35], szoul: [126.98, 37.57], tajpej: [121.56, 25.03], telaviv: [34.78, 32.09],
  tokio: [139.69, 35.69], toronto: [-79.38, 43.65], ujdelhi: [77.21, 28.61], varso: [21.01, 52.23],
  washington: [-77.04, 38.9], zagrab: [15.98, 45.81], zurich: [8.54, 47.38], bangalore: [77.59, 12.97],
  ljubljana: [14.51, 46.06], sofia: [23.32, 42.7], szofia: [23.32, 42.7], lisszabon: [-9.14, 38.72],
};

function varosKulcs(varos: string): string {
  return ekezetNelkul(varos).toLowerCase().replace(/[^a-z]/g, '');
}

/** Egy poszt a térképen: a székhely-ország és a város. */
export interface Poszt {
  attaseId: string;
  attaseNev: string;
  kod: string;
  varos: string | null;
}

export interface PosztPont {
  /** A pin egyedi kulcsa (a hely kerekítve). */
  kulcs: string;
  kod: string;
  lonlat: [number, number];
  /** A pin felirata: a város(ok), ha a hely a város koordinátája; különben az ország neve. */
  felirat: string;
  /** A pinhez tartozó attasék azonosítói (a döntés-kártya ehhez igazodik). */
  attaseIdk: string[];
}

/** A postok pinjei: azonos helyen (ugyanaz a város, vagy több ismeretlen város ugyanabban az országban) egy pin. */
export function posztPontok(posztok: readonly Poszt[], orszagLonlat: (kod: string) => [number, number] | null): PosztPont[] {
  const pontok = new Map<string, PosztPont & { feliratok: Set<string> }>();
  for (const p of posztok) {
    const ismert = p.varos ? VAROSOK[varosKulcs(p.varos)] : undefined;
    const lonlat = ismert ?? orszagLonlat(p.kod);
    if (!lonlat) continue;
    const kulcs = ismert ? `v:${varosKulcs(p.varos ?? '')}` : `o:${p.kod}`;
    const felirat = ismert && p.varos ? p.varos : orszagNev(p.kod);
    const meglevo = pontok.get(kulcs);
    if (meglevo) {
      meglevo.attaseIdk.push(p.attaseId);
      meglevo.feliratok.add(felirat);
    } else {
      pontok.set(kulcs, { kulcs, kod: p.kod, lonlat, felirat, attaseIdk: [p.attaseId], feliratok: new Set([felirat]) });
    }
  }
  return [...pontok.values()].map(({ feliratok, ...p }) => ({ ...p, felirat: [...feliratok].join(' · ') }));
}

/** Az aktív attasék postjai a térkép-adatból: attasénként egy, a székhely-országuk sorából. */
export function posztokTerkepbol(adatok: readonly TerkepOrszag[]): Poszt[] {
  const lattak = new Set<string>();
  const posztok: Poszt[] = [];
  for (const o of adatok) {
    for (const a of o.attasek) {
      if (a.szekhelyKod !== o.kod || lattak.has(a.userId)) continue;
      lattak.add(a.userId);
      posztok.push({ attaseId: a.userId, attaseNev: a.nev, kod: o.kod, varos: a.varos });
    }
  }
  return posztok;
}

export interface RegioCsoport {
  kulcs: RegioKulcs;
  cimke: string;
  /** A postok városai (város nélkül az ország neve), magyar ábécérendben, ismétlés nélkül. */
  helyek: string[];
  attaseDb: number;
}

/** Az aktív attasék a székhely régiója szerint, az `ORSZAG_REGIOK` sorrendjében; az üres régió kimarad. */
export function regionkent(posztok: readonly Poszt[]): RegioCsoport[] {
  return ORSZAG_REGIOK.flatMap(({ kulcs, cimke }) => {
    const sajat = posztok.filter((p) => orszagRegio(p.kod) === kulcs);
    if (sajat.length === 0) return [];
    const helyek = [...new Set(sajat.map((p) => p.varos || orszagNev(p.kod)))].sort(huOsszevet);
    return [{ kulcs, cimke, helyek, attaseDb: sajat.length }];
  });
}

export interface IparagDarab {
  agazat: Agazat;
  szin: string;
  db: number;
}

/** Az országok száma az első kiemelt iparáguk szerint (a térkép „Kiemelt iparág” mutatójának színezése), csökkenő sorrendben. */
export function iparagSzamok(adatok: readonly TerkepOrszag[]): IparagDarab[] {
  const szam = new Map<Agazat, number>();
  for (const o of adatok) {
    const elso = o.iparagak[0];
    if (elso) szam.set(elso, (szam.get(elso) ?? 0) + 1);
  }
  return [...szam]
    .map(([agazat, db]) => ({ agazat, db, szin: AGAZAT_SZINEK[agazat] }))
    .sort((a, b) => b.db - a.db || huOsszevet(a.agazat, b.agazat));
}

/** A teendő címkéjének színe: a design állapotszín-párjai, az `out` körvonalas (még el sem indult). */
export type TeendoTonus = 'warn' | 'ok' | 'bad' | 'info' | 'out';

export interface Teendo {
  kulcs: string;
  tag: { szoveg: string; tonus: TeendoTonus };
  cim: string;
  /** A cím linkje: a teendő oldala. */
  href: string;
  leiras: string;
  gomb: { felirat: string; href: string };
  /** Hány teendőt jelent (az összevont sor többet): a számláló és az összefoglaló mondat ezek összege. */
  db: number;
  surgos: boolean;
}

/** Összevonás előtt ennyi elem kap saját sort (pl. igazoláskérés, ügy); a többi egy „További N …” sorba kerül. */
export const EGYEDI_SOR_MAX = 3;

export function teendoOsszeg(teendok: readonly Teendo[]): { osszes: number; surgos: number } {
  return teendok.reduce(
    (s, t) => ({ osszes: s.osszes + t.db, surgos: s.surgos + (t.surgos ? t.db : 0) }),
    { osszes: 0, surgos: 0 },
  );
}

/** „N napja vár”, a kérés napján „ma érkezett”. */
export function varakozas(keresNap: string, ma: string): string {
  const n = napokKozott(keresNap, ma);
  return n <= 0 ? 'ma érkezett' : `${n} napja vár`;
}

export function eredmenyUrl(id: string): string {
  return `/tevekenysegek/eredmeny/${encodeURIComponent(id)}`;
}

function olvasatlanTeendo(n: number): Teendo[] {
  if (n === 0) return [];
  return [{
    kulcs: 'olvasatlan',
    tag: { szoveg: 'Olvasatlan', tonus: 'info' },
    cim: `${n} ticketben új üzenet`,
    href: listaUrl('aktiv'),
    leiras: 'A legutóbbi megtekintésed óta új üzenet érkezett.',
    gomb: { felirat: 'Kommunikáció', href: listaUrl('aktiv') },
    db: n,
    surgos: false,
  }];
}

/**
 * Az admin teendői a valós adatból: a függő igazoláskérések (a legrégebbi sürgős, a többi az `EGYEDI_SOR_MAX`
 * után összevonva), az év központi céljainak közzététele, a nyitott félév értékelése, a döntésre váró munkatervek
 * és az olvasatlan ticketek. `attaseDb`: az aktív, székhellyel rendelkező attasék száma.
 */
export function adminTeendok(a: AdminAttekintes, ev: number, ma: string, attaseDb: number): Teendo[] {
  const t: Teendo[] = [];
  a.keresek.slice(0, EGYEDI_SOR_MAX).forEach((k, i) => {
    const hely = k.varos || orszagNev(k.orszagKod);
    const szakasz = k.kertSzakasz ? `${szakaszCimke(k.szakasz)} → ${szakaszCimke(k.kertSzakasz)}` : szakaszCimke(k.szakasz);
    t.push({
      kulcs: `keres-${k.id}`,
      tag: { szoveg: 'Döntésre vár', tonus: 'warn' },
      cim: `Eredmény igazolása – ${hely}`,
      href: eredmenyUrl(k.id),
      leiras: `${k.megnevezes} · ${k.attaseNev} · ${szakasz} · ${varakozas(k.keresNap, ma)}`,
      gomb: { felirat: 'Döntés', href: tevekenysegUrl({}) },
      db: 1,
      // A legrégebbi kérés a sürgős (a lista a legrégebbitől jön).
      surgos: i === 0,
    });
  });
  const tobbi = a.keresek.length - EGYEDI_SOR_MAX;
  if (tobbi > 0) {
    t.push({
      kulcs: 'keres-tobbi',
      tag: { szoveg: 'Döntésre vár', tonus: 'warn' },
      cim: `További ${tobbi} igazoláskérés`,
      href: tevekenysegUrl({}),
      leiras: a.keresek.slice(EGYEDI_SOR_MAX, EGYEDI_SOR_MAX + 2).map((k) => k.megnevezes).join(' · ') + (tobbi > 2 ? ' · …' : ''),
      gomb: { felirat: 'Megnyitás', href: tevekenysegUrl({}) },
      db: tobbi,
      surgos: false,
    });
  }
  if (!a.kozpontiCelok.kozzeteve) {
    const { celDb } = a.kozpontiCelok;
    t.push({
      kulcs: 'kozponti-celok',
      tag: celDb > 0 ? { szoveg: `${celDb} cél · vázlat`, tonus: 'out' } : { szoveg: 'Nincs elindítva', tonus: 'out' },
      cim: `A ${ev}. évi központi célok közzététele`,
      href: munkatervUrl(ev),
      leiras: `Amíg nincs közzétéve, az attasék (${attaseDb} fő) nem kezdhetik el az éves munkatervüket.`,
      gomb: { felirat: celDb > 0 ? 'Közzététel' : 'Célok megadása', href: munkatervUrl(ev) },
      db: 1,
      surgos: false,
    });
  }
  // A nyitott félév értékelése teendő, amíg van minősítetlen attasé, vagy ha minden kész és a félév véget ért
  // (lezárható); a félév vége előtt teljesen minősített félévvel nincs teendő.
  const ertekelesTeendo = a.ertekeles && (a.ertekeles.kesz < a.ertekeles.osszes || felevBefejezodott(a.ertekeles.felev, ma));
  if (a.ertekeles && ertekelesTeendo) {
    const { felev, kesz, osszes } = a.ertekeles;
    const vege = felevBefejezodott(felev, ma);
    const keszE = kesz === osszes;
    const url = szuroUrl({ felev: felev.felev });
    t.push({
      kulcs: 'ertekeles',
      tag: keszE ? { szoveg: vege ? 'Lezárható' : 'Minősítve', tonus: 'ok' } : { szoveg: 'Folyamatban', tonus: 'info' },
      cim: `Félévi értékelés – ${felev.ev}/${felev.felev}. félév`,
      href: url,
      leiras: `${kesz} / ${osszes} attasé értékelve · ${vege ? 'a félév véget ért' : `a félév vége: ${honapNap(felevNapok(felev).utolsoNap)}`}`,
      gomb: { felirat: 'Értékelés', href: url },
      db: 1,
      surgos: false,
    });
  }
  if (a.tervTeendo.db > 0) {
    const url = munkatervUrl(a.tervTeendo.ev ?? ev);
    t.push({
      kulcs: 'munkatervek',
      tag: { szoveg: 'Döntésre vár', tonus: 'warn' },
      cim: `${a.tervTeendo.db} munkaterv vár döntésre`,
      href: url,
      leiras: 'Jóváhagyásra beküldött tervek és nyitott módosítási kérések.',
      gomb: { felirat: 'Munkatervek', href: url },
      db: a.tervTeendo.db,
      surgos: false,
    });
  }
  return [...t, ...olvasatlanTeendo(a.olvasatlan)];
}

/** Egy saját ország, amelynek az attasé a relációs vezetője, de az évre még nincs profilja. */
export interface HianyzoProfil {
  kod: string;
  /** A legutóbbi mentett profil éve, ha van. */
  utolsoEv: number | null;
}

/**
 * Az attasé teendői: a visszaküldött (sürgős) vagy kifogásolt ügyei, a kifogásolt tevékenységei, a munkaterve,
 * a relációs vezetőként gondozott, az évre még hiányzó országprofiljai és az olvasatlan ticketjei.
 */
export function attaseTeendok(a: AttaseAttekintes, ev: number, hianyzoProfilok: readonly HianyzoProfil[]): Teendo[] {
  const t: Teendo[] = [];
  for (const u of a.ugyek.slice(0, EGYEDI_SOR_MAX)) {
    t.push({
      kulcs: `ugy-${u.id}`,
      tag: u.visszakuldott ? { szoveg: 'Visszaküldve', tonus: 'bad' } : { szoveg: 'Kifogásolva', tonus: 'warn' },
      cim: u.megnevezes,
      href: eredmenyUrl(u.id),
      leiras: u.visszakuldott
        ? 'A központ visszaküldte az igazoláskérést; a megjegyzése az ügy adatlapján olvasható.'
        : 'A központ kifogást fűzött az ügyhöz; módosítással rendezhető.',
      gomb: { felirat: 'Megnyitás', href: eredmenyUrl(u.id) },
      db: 1,
      surgos: u.visszakuldott,
    });
  }
  const tobbi = a.ugyek.slice(EGYEDI_SOR_MAX);
  if (tobbi.length > 0) {
    t.push({
      kulcs: 'ugy-tobbi',
      tag: { szoveg: 'Rendezendő', tonus: 'warn' },
      cim: `További ${tobbi.length} ügy`,
      href: tevekenysegUrl({}),
      leiras: tobbi.slice(0, 2).map((u) => u.megnevezes).join(' · ') + (tobbi.length > 2 ? ' · …' : ''),
      gomb: { felirat: 'Eredmények', href: tevekenysegUrl({}) },
      db: tobbi.length,
      surgos: tobbi.some((u) => u.visszakuldott),
    });
  }
  if (a.kifogasoltTevekenysegDb > 0) {
    const url = tevekenysegUrl({ ful: 'tevekenysegek' });
    t.push({
      kulcs: 'tevekenyseg-kifogas',
      tag: { szoveg: 'Kifogásolva', tonus: 'warn' },
      cim: `${a.kifogasoltTevekenysegDb} kifogásolt tevékenység`,
      href: url,
      leiras: 'A központ megjegyzést fűzött hozzájuk; módosítással rendezhetők.',
      gomb: { felirat: 'Tevékenységek', href: url },
      db: a.kifogasoltTevekenysegDb,
      surgos: false,
    });
  }
  const tervUrl = munkatervUrl(ev);
  if (a.terv === null && a.kozpontiCelokKozzeteve) {
    t.push({
      kulcs: 'terv',
      tag: { szoveg: 'Nincs elkezdve', tonus: 'out' },
      cim: `A ${ev}. évi munkaterv elkészítése`,
      href: tervUrl,
      leiras: `A központi célok megjelentek. A terv ${CEL_MIN}–${CEL_MAX} célból áll, köztük a rád vonatkozó központi célokkal.`,
      gomb: { felirat: 'Munkaterv', href: tervUrl },
      db: 1,
      surgos: false,
    });
  } else if (a.terv?.statusz === 'piszkozat') {
    t.push({
      kulcs: 'terv',
      tag: { szoveg: 'Nincs beküldve', tonus: 'out' },
      cim: `A ${ev}. évi munkaterv beküldése`,
      href: tervUrl,
      leiras: `${a.terv.celDb} cél rögzítve; jóváhagyásra ${CEL_MIN}–${CEL_MAX} céllal küldhető be.`,
      gomb: { felirat: 'Munkaterv', href: tervUrl },
      db: 1,
      surgos: false,
    });
  } else if (a.terv?.statusz === 'visszakuldott') {
    t.push({
      kulcs: 'terv',
      tag: { szoveg: 'Visszaküldve', tonus: 'bad' },
      cim: `A ${ev}. évi munkaterv javítása`,
      href: tervUrl,
      leiras: 'A központ visszaküldte a tervet; a megjegyzése a munkaterv oldalán olvasható.',
      gomb: { felirat: 'Munkaterv', href: tervUrl },
      db: 1,
      surgos: true,
    });
  }
  if (a.kovetkezoTervVisszakuldott) {
    const url = munkatervUrl(ev + 1);
    t.push({
      kulcs: 'terv-kovetkezo',
      tag: { szoveg: 'Visszaküldve', tonus: 'bad' },
      cim: `A ${ev + 1}. évi munkaterv javítása`,
      href: url,
      leiras: 'A központ visszaküldte a tervet; a megjegyzése a munkaterv oldalán olvasható.',
      gomb: { felirat: 'Munkaterv', href: url },
      db: 1,
      surgos: true,
    });
  }
  for (const p of hianyzoProfilok) {
    const url = `/orszagprofil/${encodeURIComponent(p.kod)}/szerkesztes`;
    t.push({
      kulcs: `profil-${p.kod}`,
      tag: { szoveg: 'Frissítendő', tonus: 'warn' },
      cim: `Országprofil ${ev} – ${orszagNev(p.kod)}`,
      href: url,
      leiras: p.utolsoEv !== null
        ? `A legutóbbi mentett profil ${p.utolsoEv}. évi; relációs vezetőként te frissíted.`
        : 'Ehhez az országhoz még nincs profil; relációs vezetőként te készíted el.',
      gomb: { felirat: 'Szerkesztés', href: url },
      db: 1,
      surgos: false,
    });
  }
  return [...t, ...olvasatlanTeendo(a.olvasatlan)];
}

/**
 * A napszaknak megfelelő köszönés az óra (0–23) szerint: 4–9 óra „Jó reggelt”, 9–18 óra „Jó napot”,
 * különben „Jó estét” (a „Jó éjszakát” búcsúzás, nem köszönés).
 */
export function napszakKoszones(ora: number): string {
  if (ora >= 4 && ora < 9) return 'Jó reggelt';
  if (ora >= 9 && ora < 18) return 'Jó napot';
  return 'Jó estét';
}
