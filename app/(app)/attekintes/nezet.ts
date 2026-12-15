import 'server-only';
import { adminAttekintes, attaseAttekintes } from '../../../db/queries/attekintes';
import type { TerkepOrszag } from '../../../db/queries/orszagprofil';
import {
  adminTeendok, attaseTeendok, eredmenyUrl, napokKozott, type FelevAllas, type HianyzoProfil, type PosztPont, type Teendo,
} from '../../../lib/attekintes';
import { szuroUrl } from '../../../lib/ertekeles-szuro';
import { TERV_STATUSZ_CIMKE } from '../../../lib/munkaterv-szotar';
import { munkatervUrl } from '../../../lib/munkaterv-szuro';
import { orszagByKod, orszagNev } from '../../../lib/orszagok';
import type { AppSession } from '../../../lib/session';
import { szakaszCimke } from '../../../lib/tevekenyseg-szotar';
import { tevekenysegUrl } from '../../../lib/tevekenyseg-szuro';
import { listaUrl } from '../../../lib/ticket-szotar';
import type { Csempe } from './components/Csempek';
import type { Merfoldko } from './components/FelevKartya';
import type { DontesKartya } from './components/HalozatTerkep';

// A kezdőlap szerepkör szerinti tartalma. A két ág külön függvény, és a page a szerepkör ellenőrzése UTÁN hívja
// az egyiket: a hálózati és a monitoring-adat (az értékelt attasék száma, a függő igazoláskérések, a munkatervek
// állapota) csak az admin ágban kerül lekérdezésre, így attasé útján sem a HTML-be, sem az RSC-adatba nem jut.

export interface Nezet {
  teendok: Teendo[];
  csempek: Csempe[];
  merfoldkovek: Merfoldko[];
  profilMondat: string;
  linkek: { href: string; felirat: string; kiemelt?: boolean }[];
  /**
   * A térkép kártyái: adminnál a függő igazoláskérések (legfeljebb `DONTES_MAX`) a legrégebbivel kezdve, attasénál
   * a legutóbb módosított saját visszaküldött vagy kifogásolt ügye (`SAJAT_KARTYA_MAX`).
   */
  dontesek: DontesKartya[];
  /** Attasénál a saját posztja (pinje) és országai, amelyeket a térkép külön színnel emel ki; adminnál `null`. */
  kiemeles: { pinKulcsok: string[]; geok: string[] } | null;
}

/** Ennyi függő igazoláskérés kap egyszerre döntés-kártyát a térképen. */
const DONTES_MAX = 2;
/** Attasénál egy kártya: mind a saját pinje mellé kerülne, kettő egymás alatt kilógna a térképről. */
const SAJAT_KARTYA_MAX = 1;

/** A design csempeszínei (gyűrű-ív): profil, munkaterv, értékelés, ticket. */
const SZIN = { profil: '#5BD08F', terv: '#8FB6FF', ertekeles: '#FFC845', ticket: '#B79CFF' };

interface Kozos {
  ev: number;
  ma: string;
  adatok: readonly TerkepOrszag[];
  posztDb: number;
  pontok: readonly PosztPont[];
  allas: FelevAllas;
}

export function adminNezet(session: AppSession, k: Kozos): Nezet {
  const { ev, ma, adatok, posztDb, pontok } = k;
  const a = adminAttekintes(session, ev, ma);
  // A profilok állása a térkép és az oldalsáv körén: minden ország, ahol aktív attasé vagy profil van (a hazai is).
  const profilDb = adatok.length;
  const friss = adatok.filter((o) => o.allapot === 'friss').length;
  const ertekelesUrl = a.ertekeles ? szuroUrl({ felev: a.ertekeles.felev.felev }) : '/monitoring';

  const csempek: Csempe[] = [
    { kulcs: 'profil', cimke: 'Országprofil aktuális', ertek: friss, osszes: profilDb, szin: SZIN.profil, href: '/terkep' },
    {
      kulcs: 'terv', cimke: 'Munkaterv jóváhagyva', ertek: a.tervek.jovahagyott, osszes: a.tervek.attaseDb,
      szin: SZIN.terv, href: munkatervUrl(ev),
    },
    ...(a.ertekeles
      ? [{
          kulcs: 'ertekeles', cimke: 'Attasé értékelve', ertek: a.ertekeles.kesz, osszes: a.ertekeles.osszes,
          szin: SZIN.ertekeles, href: ertekelesUrl,
        }]
      : []),
    { kulcs: 'ticket', cimke: 'Aktív ticket', ertek: a.ticketek.aktiv, osszes: a.ticketek.osszes, szin: SZIN.ticket, href: listaUrl('aktiv') },
  ];

  const merfoldkovek: Merfoldko[] = [
    {
      kulcs: 'profil', cimke: 'Profilfrissítés', ertek: `${friss}/${profilDb} kész`,
      allapot: profilDb > 0 && friss === profilDb ? 'kesz' : 'most',
    },
    {
      kulcs: 'celok', cimke: 'Központi célok', ertek: a.kozpontiCelok.kozzeteve ? 'közzétéve' : 'nincs közzétéve',
      allapot: a.kozpontiCelok.kozzeteve ? 'kesz' : 'most',
    },
    {
      kulcs: 'tervek', cimke: 'Munkatervek jóváhagyva', ertek: `${a.tervek.jovahagyott}/${a.tervek.attaseDb}`,
      allapot:
        a.tervek.attaseDb > 0 && a.tervek.jovahagyott === a.tervek.attaseDb
          ? 'kesz'
          : a.kozpontiCelok.kozzeteve ? 'most' : 'nyitott',
    },
    a.ertekeles
      ? {
          kulcs: 'ertekeles', cimke: `Félévi értékelés (${a.ertekeles.felev.ev}/${a.ertekeles.felev.felev})`,
          ertek: `${a.ertekeles.kesz}/${a.ertekeles.osszes} értékelve`,
          allapot: a.ertekeles.osszes > 0 && a.ertekeles.kesz === a.ertekeles.osszes ? 'kesz' : 'most',
        }
      : { kulcs: 'ertekeles', cimke: 'Félévi értékelés', ertek: 'nincs megnyitva', allapot: 'nyitott' },
  ];

  // A térképen a legrégebbi DONTES_MAX függő kérés áll, mindegyik a kérő posztjának pinje mellett; a pin nélküli
  // kérést (pl. székhely nélküli attasé) a következő váltja.
  const dontesek: DontesKartya[] = a.keresek
    .flatMap((k) => {
      const pont = pontok.find((p) => p.attaseIdk.includes(k.attaseId));
      if (!pont) return [];
      const n = napokKozott(k.keresNap, ma);
      return [{
        id: k.id,
        pinKulcs: pont.kulcs,
        fejlec: `${k.varos || orszagNev(k.orszagKod)} · igazolásra vár`,
        varakozas: n <= 0 ? 'ma' : `${n} napja`,
        cim: k.megnevezes,
        reszlet: k.kertSzakasz
          ? `${k.attaseNev} · ${szakaszCimke(k.szakasz)} → ${szakaszCimke(k.kertSzakasz)}`
          : k.attaseNev,
        href: tevekenysegUrl({}),
        gomb: 'Döntés megnyitása',
      }];
    })
    .slice(0, DONTES_MAX);

  const linkek: Nezet['linkek'] = [];
  if (a.keresek.length > 0) linkek.push({ href: tevekenysegUrl({}), felirat: 'Döntés megnyitása', kiemelt: true });
  if (!a.kozpontiCelok.kozzeteve) linkek.push({ href: munkatervUrl(ev), felirat: 'Központi célok' });

  const profilMondat =
    profilDb === 0
      ? ''
      : friss === profilDb
        ? `Minden országprofil ${ev}. évi (${profilDb} ország).`
        : `${friss} ország profilja ${ev}. évi, ${profilDb - friss} még frissítésre vár.`;

  return { teendok: adminTeendok(a, ev, ma, posztDb), csempek, merfoldkovek, profilMondat, linkek, dontesek, kiemeles: null };
}

export function attaseNezet(session: AppSession, k: Kozos): Nezet {
  const { ev, ma, adatok, pontok } = k;
  const a = attaseAttekintes(session, ev);
  const rekord = new Map(adatok.map((o) => [o.kod, o]));
  const sajat = session.orszagok;
  const frissE = (kod: string) => rekord.get(kod)?.allapot === 'friss';
  const vezetett = sajat.filter((o) => o.vezeto);
  const hianyzo: HianyzoProfil[] = vezetett
    .filter((o) => !frissE(o.kod))
    .map((o) => ({ kod: o.kod, utolsoEv: rekord.get(o.kod)?.ev ?? null }));
  const sajatFriss = sajat.filter((o) => frissE(o.kod)).length;
  const tervUrl = munkatervUrl(ev);

  const csempek: Csempe[] = [
    {
      kulcs: 'profil', cimke: 'Saját országprofil aktuális', ertek: sajatFriss, osszes: sajat.length, szin: SZIN.profil,
      href: vezetett[0] ? `/orszagprofil/${encodeURIComponent(vezetett[0].kod)}` : '/terkep',
    },
    a.terv
      ? {
          kulcs: 'terv', cimke: `Munkaterv-cél teljesült · ${TERV_STATUSZ_CIMKE[a.terv.statusz].toLowerCase()}`,
          ertek: a.terv.teljesultDb, osszes: a.terv.celDb, szin: SZIN.terv, href: tervUrl,
        }
      : { kulcs: 'terv', cimke: 'Munkaterv-cél · még nincs terv', ertek: 0, osszes: 0, szin: SZIN.terv, href: tervUrl },
    { kulcs: 'ticket', cimke: 'Aktív ticket', ertek: a.ticketek.aktiv, osszes: a.ticketek.osszes, szin: SZIN.ticket, href: listaUrl('aktiv') },
  ];

  const merfoldkovek: Merfoldko[] = [];
  if (vezetett.length > 0) {
    const kesz = vezetett.length - hianyzo.length;
    merfoldkovek.push({
      kulcs: 'profil', cimke: 'Profilfrissítés', ertek: `${kesz}/${vezetett.length} kész`,
      allapot: hianyzo.length === 0 ? 'kesz' : 'most',
    });
  }
  merfoldkovek.push({
    kulcs: 'celok', cimke: 'Központi célok', ertek: a.kozpontiCelokKozzeteve ? 'közzétéve' : 'még nem jelentek meg',
    allapot: a.kozpontiCelokKozzeteve ? 'kesz' : 'nyitott',
  });
  merfoldkovek.push({
    kulcs: 'terv', cimke: 'Éves munkaterv',
    ertek: a.terv ? TERV_STATUSZ_CIMKE[a.terv.statusz].toLowerCase() : 'nincs elkezdve',
    allapot:
      a.terv?.statusz === 'jovahagyott'
        ? 'kesz'
        : a.terv?.statusz === 'jovahagyasra_var'
          ? 'nyitott'
          : a.terv !== null || a.kozpontiCelokKozzeteve ? 'most' : 'nyitott',
  });

  const profilMondat =
    sajat.length === 0
      ? ''
      : sajatFriss === sajat.length
        ? `Minden országodnak van ${ev}. évi profilja.`
        : `Országaid közül ${sajatFriss}/${sajat.length} profilja ${ev}. évi.`;

  // A térképen a saját poszt pinje és a saját (székhely és regionális) országok külön színt kapnak; a rendezendő
  // ügyek (a teendők közül a legsürgősebbek) kártyaként a saját pin mellett állnak.
  const sajatPont = pontok.find((p) => p.attaseIdk.includes(session.userId));
  const kiemeles = {
    pinKulcsok: sajatPont ? [sajatPont.kulcs] : [],
    geok: sajat.map((o) => orszagByKod(o.kod)?.geo ?? '').filter((g) => g !== ''),
  };
  const dontesek: DontesKartya[] = sajatPont
    ? a.ugyek.slice(0, SAJAT_KARTYA_MAX).map((u) => {
        const n = napokKozott(u.modositvaNap, ma);
        return {
          id: u.id,
          pinKulcs: sajatPont.kulcs,
          fejlec: `${sajatPont.felirat} · ${u.visszakuldott ? 'visszaküldve' : 'kifogásolva'}`,
          varakozas: n <= 0 ? 'ma' : `${n} napja`,
          cim: u.megnevezes,
          reszlet: u.visszakuldott
            ? `${szakaszCimke(u.szakasz)} · a központ visszaküldte az igazoláskérést; a megjegyzése az ügy adatlapján olvasható.`
            : `${szakaszCimke(u.szakasz)} · a központ kifogást fűzött az ügyhöz; módosítással rendezhető.`,
          href: eredmenyUrl(u.id),
          gomb: 'Ügy megnyitása',
        };
      })
    : [];

  return {
    kiemeles,
    dontesek,
    teendok: attaseTeendok(a, ev, hianyzo),
    csempek,
    merfoldkovek,
    profilMondat,
    linkek: [
      { href: '/uj-jelentes', felirat: 'Új jelentés' },
      { href: tervUrl, felirat: 'Éves munkaterv' },
    ],
  };
}
