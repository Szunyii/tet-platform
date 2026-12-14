/**
 * Az oldalsáv gyorskeresője (components/app-shell/Kereso.tsx): tiszta jelölt-építő és rangsoroló
 * függvények, ékezet- és kisbetű-érzéketlenül. Három csoport: az oldalak (a szerepkörnek látható
 * menüpontok), az országok (a teljes szótár) és az aktív attasék (a `keresoAttasekAction` adja).
 * Framework-mentes: nincs benne React és DB-hívás.
 */
import type { Szerepkor } from './felhasznalo-validacio';
import { ORSZAGOK, orszagNev } from './orszagok';
import { huOsszevet } from './rendezes';
import { ekezetNelkul } from './slug';

/** Egy aktív attasé a keresőnek: csak a név, a székhely városa és országkódja (elérhetőség nem). */
export interface KeresoAttase {
  nev: string;
  varos: string | null;
  /** A székhely országkódja. */
  kod: string;
}

export type KeresoCsoport = 'oldal' | 'orszag' | 'attase';

export const KERESO_CSOPORT_CIM: Record<KeresoCsoport, string> = {
  oldal: 'Oldalak',
  orszag: 'Országok',
  attase: 'Attasék',
};

const CSOPORT_SORREND: readonly KeresoCsoport[] = ['oldal', 'orszag', 'attase'];

/** A találatok felső határa (az összes csoportban együtt). */
export const KERESO_MAX = 8;
/** A keresőkifejezés hossza ezen felül nem számít. */
const KERDES_MAX = 100;

export interface KeresoJelolt {
  /** A csoporton belül egyedi azonosító (a React `key`-hez). */
  kulcs: string;
  csoport: KeresoCsoport;
  /** A találat sora (pl. az ország neve). */
  felirat: string;
  /** A sor jobb oldali halvány típusjelölése (pl. „attasé · Berlin”). */
  jelolo: string;
  href: string;
  /** A kereshető mezők normalizálva, fontossági sorrendben (az első a felirat). */
  mezok: string[];
}

export interface KeresoTalalatCsoport {
  csoport: KeresoCsoport;
  cim: string;
  talalatok: KeresoJelolt[];
}

/** Ékezet nélküli, kisbetűs, egyszerű szóközös alak. */
export function normalizal(s: string): string {
  return ekezetNelkul(s).toLowerCase().replace(/\s+/g, ' ').trim();
}

/** A kifejezés szavai normalizálva, a szavak szélén álló írásjelek nélkül („dr.” → „dr”). */
export function kerdesSzavai(q: string): string[] {
  return normalizal(q.slice(0, KERDES_MAX))
    .split(' ')
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter(Boolean);
}

/** Igaz, ha a mezőben valamelyik szó (betű vagy szám előtti határ) a `szo`-val kezdődik. */
function szoElejen(mezo: string, szo: string): boolean {
  let i = mezo.indexOf(szo);
  while (i !== -1) {
    if (i === 0 || !/[\p{L}\p{N}]/u.test(mezo[i - 1])) return true;
    i = mezo.indexOf(szo, i + 1);
  }
  return false;
}

/**
 * A jelölt pontszáma (kisebb a jobb), vagy `null`, ha valamelyik szó egyik mezőben sem szerepel. Szavanként
 * a legjobb mező számít: a mező eleje 0, egy szó eleje 1, a szó belseje 2 pont (ez utóbbi csak a
 * feliratban), a másodlagos mezők (pl. a város, az ország) +3.
 */
export function pontszam(jelolt: KeresoJelolt, szavak: readonly string[]): number | null {
  let osszeg = 0;
  for (const szo of szavak) {
    let legjobb: number | null = null;
    jelolt.mezok.forEach((mezo, i) => {
      if (!mezo.includes(szo)) return;
      const alap = mezo.startsWith(szo) ? 0 : szoElejen(mezo, szo) ? 1 : 2;
      // A másodlagos mezőkben csak a szó eleje számít (a „ki” ne hozza a Pekingben élő attasét).
      if (i > 0 && alap === 2) return;
      const p = alap + (i === 0 ? 0 : 3);
      if (legjobb === null || p < legjobb) legjobb = p;
    });
    if (legjobb === null) return null;
    osszeg += legjobb;
  }
  return osszeg;
}

/** Az oldalak: a szerepkörnek látható menüpontok (a hívó adja a `menupontok(szerep)` eredményét). */
export function oldalJeloltek(pontok: readonly { href: string; cim: string; menu: { felirat: string } }[]): KeresoJelolt[] {
  return pontok.map((u) => ({
    kulcs: u.href,
    csoport: 'oldal',
    felirat: u.menu.felirat,
    jelolo: 'oldal',
    href: u.href,
    // A fejléc-cím és az útvonal szava is kereshető (pl. „térkép” → Országprofil).
    mezok: [normalizal(u.menu.felirat), normalizal(u.cim), normalizal(u.href.replace(/^\//, '').replace(/-/g, ' '))],
  }));
}

/** Az országok: a teljes szótár, a profil olvasó nézetére mutatva (minden profilt mindenki olvashat). */
export function orszagJeloltek(): KeresoJelolt[] {
  return ORSZAGOK.map((o) => ({
    kulcs: o.kod,
    csoport: 'orszag',
    felirat: o.nev,
    jelolo: 'ország',
    href: `/orszagprofil/${o.kod}`,
    mezok: [normalizal(o.nev), o.kod.toLowerCase()],
  }));
}

/**
 * Az attasék. A link szerepkörönként más: admin a felhasználó-kezelésre megy, attasé a kolléga
 * székhely-országának profiljára (a felhasználó-kezelés neki nem érhető el).
 */
export function attaseJeloltek(attasek: readonly KeresoAttase[], szerep: Szerepkor): KeresoJelolt[] {
  return attasek.map((a, i) => {
    const hely = a.varos || orszagNev(a.kod);
    return {
      kulcs: `${i}`,
      csoport: 'attase',
      felirat: a.nev,
      jelolo: hely ? `attasé · ${hely}` : 'attasé',
      href: szerep === 'admin' ? '/felhasznalok' : `/orszagprofil/${a.kod}`,
      mezok: [normalizal(a.nev), normalizal(a.varos ?? ''), normalizal(orszagNev(a.kod))],
    };
  });
}

/**
 * A keresés: csoportonként pontszám, majd magyar névsor szerint rendezve. A `max` helyet a csoportok
 * felváltva töltik (körönként csoportonként egy találat), hogy egy rövid kifejezésnél a hosszú
 * országlista ne szorítsa ki az oldalakat és az attasékat; a csoportok a rögzített sorrendben jönnek.
 */
export function keres(kerdes: string, jeloltek: readonly KeresoJelolt[], max = KERESO_MAX): KeresoTalalatCsoport[] {
  const szavak = kerdesSzavai(kerdes);
  if (szavak.length === 0) return [];
  const csoportonkent = new Map<KeresoCsoport, { j: KeresoJelolt; p: number }[]>();
  for (const j of jeloltek) {
    const p = pontszam(j, szavak);
    if (p === null) continue;
    const lista = csoportonkent.get(j.csoport);
    if (lista) lista.push({ j, p });
    else csoportonkent.set(j.csoport, [{ j, p }]);
  }
  const rendezett = CSOPORT_SORREND.map((cs) =>
    (csoportonkent.get(cs) ?? []).sort((a, b) => a.p - b.p || huOsszevet(a.j.felirat, b.j.felirat)).map((x) => x.j),
  );
  const darab = CSOPORT_SORREND.map(() => 0);
  let osszes = 0;
  for (let kor = 0; osszes < max; kor++) {
    let volt = false;
    for (let i = 0; i < rendezett.length && osszes < max; i++) {
      if (kor < rendezett[i].length) {
        darab[i]++;
        osszes++;
        volt = true;
      }
    }
    if (!volt) break;
  }
  return CSOPORT_SORREND.map((cs, i) => ({ csoport: cs, cim: KERESO_CSOPORT_CIM[cs], talalatok: rendezett[i].slice(0, darab[i]) })).filter(
    (g) => g.talalatok.length > 0,
  );
}
