import 'server-only';
import { and, count, desc, eq, inArray, isNotNull, or, sql, type SQL } from 'drizzle-orm';
import { db } from '../index';
import {
  attaseErtekeles, eredmeny, eredmenyEsemeny, kozpontiCel, munkaterv, munkatervEv, riport, szempontMinosites, tevekenyseg,
  ticket, ticketUzenet, user,
} from '../schema';
import { getIdoszak } from './ertekeles';
import { getMunkatervEv, getTerv, listTervAttekintes } from './munkaterv';
import { countTevekenysegTeendo, listIgazolasraVar } from './tevekenyseg';
import { countOlvasatlan, type Nezo } from './ticket';
import { naptariNap } from '../../lib/datum';
import { hatekonyFokozatok } from '../../lib/ertekeles-osszesites';
import { elozoFelev, futoFelev, type Felev } from '../../lib/ertekeles-idoszak';
import { isFokozat, isSzempontKulcs, SZEMPONT_KULCSOK, type Fokozat, type SzempontKulcs } from '../../lib/ertekeles-szotar';
import type { TervStatusz } from '../../lib/munkaterv-szotar';
import type { EsemenyTipus, Szakasz, TevekenysegTipus } from '../../lib/tevekenyseg-szotar';

// Az Áttekintés kezdőlap olvasó lekérdezései. Csak olvasnak (a monitoring `listHalozat`-ja szándékosan nincs
// meghívva, mert a hiányzó értékelési sorokat pótolja, azaz ír), és olcsók: COUNT, LIMIT, vagy a meglévő,
// a többi oldal által is használt lekérdezések. A szerepkör szerinti szétválasztás a hívó (page) dolga: az admin
// függvényei hálózati adatot adnak, ezért attasé útján nem hívhatók; az attasé függvényei csak a saját adatát
// olvassák. Jelentés-minősítést (riport_minosites) egyik sem olvas.

/** Ticketek: a nem lezártak és az összes, a néző láthatósága szerint (attasé: csak a neki címzettek). */
function ticketDarabok(nezo: Nezo): { aktiv: number; osszes: number } {
  const sor = db
    .select({ osszes: count(), aktiv: sql<number>`coalesce(sum(${ticket.statusz} <> 'lezart'), 0)` })
    .from(ticket)
    .where(nezo.role === 'admin' ? undefined : eq(ticket.cimzettId, nezo.userId))
    .get();
  return { aktiv: sor?.aktiv ?? 0, osszes: sor?.osszes ?? 0 };
}

export interface IgazolasKeres {
  id: string;
  megnevezes: string;
  attaseId: string;
  attaseNev: string;
  varos: string | null;
  orszagKod: string;
  szakasz: Szakasz;
  kertSzakasz: Szakasz | null;
  /** A kérés napja (`YYYY-MM-DD`, Europe/Budapest). */
  keresNap: string;
}

export interface ErtekelesAllas {
  felev: Felev;
  kesz: number;
  osszes: number;
}

export interface AdminAttekintes {
  /** A függő igazoláskérések a legrégebbitől. */
  keresek: IgazolasKeres[];
  kozpontiCelok: { kozzeteve: boolean; celDb: number };
  /** Az év munkatervei az aktív attasék körében. */
  tervek: { jovahagyott: number; attaseDb: number };
  /** Jóváhagyásra váró tervek és nyitott módosítási kérések (minden évből), és a legkorábbi ilyen év. */
  tervTeendo: { db: number; ev: number | null };
  /** A nyitott félév értékelése, ha van ilyen (az előző félév elsőbbséget kap: annak az értékelése sürget). */
  ertekeles: ErtekelesAllas | null;
  ticketek: { aktiv: number; osszes: number };
  olvasatlan: number;
}

/**
 * A nyitott félév értékelésének állása, csak olvasva. A monitoring állapotsávjához képest egyszerűsít: a még
 * pótolatlan (a nézet megnyitásakor pótlódó) attasé nem számít bele, a már nem aktív attasé hiányos sora igen,
 * és az automatikus Országismeretet a sor tárolt országaiból nézi. A szokásos esetben ugyanazt adja.
 */
function ertekelesAllas(f: Felev): ErtekelesAllas | null {
  const idoszak = getIdoszak(f);
  if (!idoszak || idoszak.statusz !== 'nyitott') return null;
  const sorok = db
    .select({
      id: attaseErtekeles.id,
      orszagok: attaseErtekeles.orszagok,
      kimarad: attaseErtekeles.kimarad,
      osszFokozat: attaseErtekeles.osszFokozat,
    })
    .from(attaseErtekeles)
    .where(and(eq(attaseErtekeles.idoszakId, idoszak.id), eq(attaseErtekeles.kimarad, false)))
    .all();
  const fokozatok = new Map<string, Partial<Record<SzempontKulcs, Fokozat>>>();
  if (sorok.length > 0) {
    const mentett = db
      .select({ ertekelesId: szempontMinosites.ertekelesId, szempont: szempontMinosites.szempont, fokozat: szempontMinosites.fokozat })
      .from(szempontMinosites)
      .where(inArray(szempontMinosites.ertekelesId, sorok.map((s) => s.id)))
      .all();
    for (const m of mentett) {
      if (!isSzempontKulcs(m.szempont) || !isFokozat(m.fokozat)) continue;
      fokozatok.set(m.ertekelesId, { ...fokozatok.get(m.ertekelesId), [m.szempont]: m.fokozat });
    }
  }
  const kesz = sorok.filter((s) => {
    const hatekony = hatekonyFokozatok(fokozatok.get(s.id) ?? {}, s.orszagok);
    return s.osszFokozat !== null && SZEMPONT_KULCSOK.every((k) => hatekony[k] !== undefined);
  }).length;
  return { felev: f, kesz, osszes: sorok.length };
}

/** Az admin kezdőlapjának adatai. Hálózati adat: CSAK adminnak hívható. */
export function adminAttekintes(nezo: Nezo, ev: number, ma: string): AdminAttekintes {
  const keresek: IgazolasKeres[] = listIgazolasraVar().map((k) => ({
    id: k.id,
    megnevezes: k.megnevezes,
    attaseId: k.attaseId,
    attaseNev: k.attaseNev,
    varos: k.varos,
    orszagKod: k.orszagKod,
    szakasz: k.szakasz,
    kertSzakasz: k.kertSzakasz,
    keresNap: naptariNap(k.keres.createdAt),
  }));

  const celDb = db.select({ db: count() }).from(kozpontiCel).where(eq(kozpontiCel.ev, ev)).get()?.db ?? 0;
  const attekintes = listTervAttekintes(ev);
  const tervTeendoSorok = db
    .select({ ev: munkaterv.ev, db: count() })
    .from(munkaterv)
    .where(or(eq(munkaterv.statusz, 'jovahagyasra_var'), isNotNull(munkaterv.modositasiKerelem)))
    .groupBy(munkaterv.ev)
    .orderBy(munkaterv.ev)
    .all();

  const futo = futoFelev(ma);
  return {
    keresek,
    kozpontiCelok: { kozzeteve: getMunkatervEv(ev) !== null, celDb },
    tervek: { jovahagyott: attekintes.filter((t) => t.statusz === 'jovahagyott').length, attaseDb: attekintes.length },
    tervTeendo: { db: tervTeendoSorok.reduce((s, r) => s + r.db, 0), ev: tervTeendoSorok[0]?.ev ?? null },
    ertekeles: ertekelesAllas(elozoFelev(futo)) ?? ertekelesAllas(futo),
    ticketek: ticketDarabok(nezo),
    olvasatlan: countOlvasatlan(nezo),
  };
}

export interface SajatUgy {
  id: string;
  megnevezes: string;
  szakasz: Szakasz;
  visszakuldott: boolean;
  kifogasolt: boolean;
  /** Az ügy utolsó módosításának budapesti naptári napja (a térkép-kártya „N napja” felirata). */
  modositvaNap: string;
}

export interface AttaseAttekintes {
  /** A saját visszaküldött vagy kifogásolt ügyek, legutóbb módosított elöl. */
  ugyek: SajatUgy[];
  /** A saját kifogásolt, még rendezhető (nem lezárt félévbe eső) tevékenységek száma. */
  kifogasoltTevekenysegDb: number;
  terv: { statusz: TervStatusz; celDb: number; teljesultDb: number; modositasKerve: boolean } | null;
  /** A következő év terve visszaküldött (a menü-számláló is számolja: a folyó és a következő év tervét lehet javítani). */
  kovetkezoTervVisszakuldott: boolean;
  kozpontiCelokKozzeteve: boolean;
  ticketek: { aktiv: number; osszes: number };
  olvasatlan: number;
}

/** Az attasé kezdőlapjának adatai: csak a saját ügyei, terve és a neki címzett ticketek. */
export function attaseAttekintes(session: Nezo, ev: number): AttaseAttekintes {
  const ugyek = db
    .select({
      id: eredmeny.id, megnevezes: eredmeny.megnevezes, szakasz: eredmeny.szakasz, igazolas: eredmeny.igazolas,
      kifogas: eredmeny.kifogas, updatedAt: eredmeny.updatedAt,
    })
    .from(eredmeny)
    .where(
      and(
        eq(eredmeny.attaseId, session.userId),
        or(eq(eredmeny.igazolas, 'visszakuldott'), isNotNull(eredmeny.kifogas)),
      ),
    )
    .orderBy(desc(eredmeny.updatedAt), desc(eredmeny.id))
    .all()
    .map((u) => ({
      id: u.id,
      megnevezes: u.megnevezes,
      szakasz: u.szakasz,
      visszakuldott: u.igazolas === 'visszakuldott',
      kifogasolt: u.kifogas !== null,
      modositvaNap: naptariNap(u.updatedAt),
    }));
  // A menü-számláló ugyanezeket az ügyeket és a rendezhető kifogásolt tevékenységeket számolja: a különbség a tevékenységeké.
  const kifogasoltTevekenysegDb = Math.max(0, countTevekenysegTeendo(session) - ugyek.length);
  const t = getTerv(session.userId, ev);
  return {
    ugyek,
    kifogasoltTevekenysegDb,
    terv: t
      ? {
          statusz: t.statusz,
          celDb: t.celok.length,
          teljesultDb: t.celok.filter((c) => c.allapot === 'teljesult').length,
          modositasKerve: t.modositasiKerelem !== null,
        }
      : null,
    kovetkezoTervVisszakuldott: getTerv(session.userId, ev + 1)?.statusz === 'visszakuldott',
    kozpontiCelokKozzeteve: getMunkatervEv(ev) !== null,
    ticketek: ticketDarabok(session),
    olvasatlan: countOlvasatlan(session),
  };
}

export type MozgasTonus = 'warn' | 'ok' | 'bad' | 'msg' | 'info';

export type Mozgas =
  | { fajta: 'uzenet'; id: string; ido: Date; ticketId: string; targy: string; szerzoNev: string }
  | { fajta: 'jelentes'; id: string; ido: Date; riportId: string; targy: string; szerzoNev: string }
  | { fajta: 'esemeny'; id: string; ido: Date; eredmenyId: string; tipus: EsemenyTipus; megnevezes: string; szerzoNev: string }
  | { fajta: 'tevekenyseg'; id: string; ido: Date; tipus: TevekenysegTipus; megnevezes: string; szerzoNev: string }
  | { fajta: 'kozzetetel'; id: string; ido: Date; ev: number; szerzoNev: string };

/**
 * A legutóbbi mozgások a néző láthatósága szerint, időrendben visszafelé, legfeljebb `limit` darab. Admin: a hálózat
 * ticket-üzenetei, jelentései, ügy-eseményei és tevékenységei; attasé: a neki címzett ticketek üzenetei, a saját
 * jelentései, ügyei és tevékenységei. Mindkettőnél a központi célok közzététele. Forrásonként `limit` sor jön.
 */
export function legutobbiMozgasok(nezo: Nezo, limit: number): Mozgas[] {
  const admin = nezo.role === 'admin';
  const sajat = (oszlop: Parameters<typeof eq>[0]): SQL | undefined => (admin ? undefined : eq(oszlop, nezo.userId));

  const uzenetek: Mozgas[] = db
    .select({
      id: ticketUzenet.id,
      ido: ticketUzenet.createdAt,
      ticketId: ticket.id,
      targy: ticket.targy,
      szerzoNev: ticketUzenet.szerzoNev,
    })
    .from(ticketUzenet)
    .innerJoin(ticket, eq(ticket.id, ticketUzenet.ticketId))
    .where(sajat(ticket.cimzettId))
    .orderBy(desc(ticketUzenet.createdAt))
    .limit(limit)
    .all()
    .map((r) => ({ fajta: 'uzenet', ...r }));

  const jelentesek: Mozgas[] = db
    .select({ id: riport.id, ido: riport.createdAt, targy: riport.targy, szerzoNev: user.name })
    .from(riport)
    .innerJoin(user, eq(user.id, riport.szerzoId))
    .where(sajat(riport.szerzoId))
    .orderBy(desc(riport.createdAt))
    .limit(limit)
    .all()
    .map((r) => ({ fajta: 'jelentes', riportId: r.id, ...r }));

  const esemenyek: Mozgas[] = db
    .select({
      id: eredmenyEsemeny.id,
      ido: eredmenyEsemeny.createdAt,
      eredmenyId: eredmeny.id,
      tipus: eredmenyEsemeny.tipus,
      megnevezes: eredmeny.megnevezes,
      szerzoNev: eredmenyEsemeny.szerzoNev,
    })
    .from(eredmenyEsemeny)
    .innerJoin(eredmeny, eq(eredmeny.id, eredmenyEsemeny.eredmenyId))
    .where(sajat(eredmeny.attaseId))
    .orderBy(desc(eredmenyEsemeny.createdAt))
    .limit(limit)
    .all()
    .map((r) => ({ fajta: 'esemeny', ...r }));

  const tevekenysegek: Mozgas[] = db
    .select({
      id: tevekenyseg.id,
      ido: tevekenyseg.createdAt,
      tipus: tevekenyseg.tipus,
      megnevezes: tevekenyseg.megnevezes,
      szerzoNev: user.name,
    })
    .from(tevekenyseg)
    .innerJoin(user, eq(user.id, tevekenyseg.attaseId))
    .where(sajat(tevekenyseg.attaseId))
    .orderBy(desc(tevekenyseg.createdAt))
    .limit(limit)
    .all()
    .map((r) => ({ fajta: 'tevekenyseg', ...r }));

  const kozzetetelek: Mozgas[] = db
    .select({ ev: munkatervEv.ev, ido: munkatervEv.kozzeteveAt, szerzoNev: munkatervEv.kozzetetteNev })
    .from(munkatervEv)
    .orderBy(desc(munkatervEv.kozzeteveAt))
    .limit(limit)
    .all()
    // A közzétevő neve csak az admin felületén látszik (a munkaterv-oldal központi célok kártyája), az attasénak nem.
    .map((r) => ({ fajta: 'kozzetetel', id: `kozzetetel-${r.ev}`, ...r, szerzoNev: admin ? r.szerzoNev : 'A központ' }));

  return [...uzenetek, ...jelentesek, ...esemenyek, ...tevekenysegek, ...kozzetetelek]
    .sort((a, b) => b.ido.getTime() - a.ido.getTime())
    .slice(0, limit);
}
