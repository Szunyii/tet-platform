/**
 * Az alkalmazás útvonalai egy táblában: az oldalsáv menüje, a fejléc címe és alcíme, és az admin-only
 * jelzés innen jön – új oldalhoz egy sort kell felvenni. Csak megjelenítés: az `adminOnly` a menüpontot
 * rejti el és a fejléc címét semlegesíti, a valódi védelem a page/action `requireAdmin()`-ja
 * (lib/session.ts).
 */
import type { Szerepkor } from './felhasznalo-validacio';

/** A menüpont melletti teendő-számlálók kulcsai; az értékeket a layout adja. */
export type MenuSzamlalo = 'tevekenyseg' | 'munkaterv';

/** Az oldalsáv menücsoportjai (a design.html szerint); a csoport nélküli menüpont a lista elején áll. */
export type MenuCsoport = 'halozat' | 'tervezes' | 'tudas';

export const MENU_CSOPORT_CIM: Record<MenuCsoport, string> = {
  halozat: 'Hálózat',
  tervezes: 'Tervezés',
  tudas: 'Tudás',
};

export interface Menupont {
  /** Tartalék-ikon (szöveges jel); az oldalsáv az útvonalhoz lucide ikont rendel (components/app-shell/MenuIkon.tsx). */
  ikon: string;
  felirat: string;
  /** További útvonal-prefixek, amelyeken a menüpont aktív (pl. /orszagprofil/* → Országprofil). */
  alHrefek?: readonly string[];
  /** Az olvasatlan ticketek száma megjelenik a menüpont mellett. */
  olvasatlanSzamlalo?: true;
  /** A menüpont mellett megjelenő teendők számlálója. */
  szamlalo?: MenuSzamlalo;
  /** Az oldalsáv csoportja; az azonos csoportú menüpontok egymás után álljanak a táblában. */
  csoport?: MenuCsoport;
}

export interface Utvonal {
  href: string;
  /** A fejléc címe és alcíme ezen az útvonalon és az alútvonalain. */
  cim: string;
  alcim: string;
  adminOnly?: boolean;
  /** Ha van, menüpont az oldalsávban; a menü sorrendje a tábla sorrendje. */
  menu?: Menupont;
}

export const UTVONALAK: readonly Utvonal[] = [
  {
    href: '/attekintes',
    cim: 'Áttekintés',
    alcim: 'A teendőid és a hálózat helyzete egy pillantásra',
    menu: { ikon: '◎', felirat: 'Áttekintés' },
  },
  {
    href: '/terkep',
    cim: 'Országprofilok',
    alcim: 'A választott ciklus profiljai. Válassz országot a térképen vagy a listában.',
    menu: { ikon: '◍', felirat: 'Országprofilok', alHrefek: ['/orszagprofil'], csoport: 'halozat' },
  },
  {
    href: '/orszagprofil',
    cim: 'Országprofil',
    alcim: 'Az ország KFI körképe és alapadatai, évenkénti attasé-beadással',
  },
  {
    href: '/jelentesek',
    cim: 'Jelentések',
    alcim: 'A TéT hálózat információs bejegyzései kategóriák és kulcsszavak szerint',
    // Az új bejegyzés oldala nem külön menüpont: a Jelentések lap gombja visz oda (csak attasénak).
    menu: { ikon: '▦', felirat: 'Jelentések', alHrefek: ['/uj-jelentes'], csoport: 'halozat' },
  },
  {
    href: '/uj-jelentes',
    cim: 'Új bejegyzés',
    alcim: 'Kategória, tárgy, vezetői összefoglaló, kulcsszavak – rendezvénynél dátum és helyszín',
  },
  {
    href: '/tevekenysegek',
    cim: 'Tevékenységek és eredmények',
    alcim: 'Delegációk, találkozók, partnerközvetítések és az elért eredmények',
    menu: { ikon: '◇', felirat: 'Tevékenységek és eredmények', szamlalo: 'tevekenyseg', csoport: 'halozat' },
  },
  {
    href: '/kommunikacio',
    cim: 'Kommunikáció',
    alcim: 'Ticket + üzenetszál az adminok és a TéT attasék között',
    menu: { ikon: '✉', felirat: 'Kommunikáció', olvasatlanSzamlalo: true, csoport: 'halozat' },
  },
  {
    href: '/munkaterv',
    cim: 'Éves munkaterv',
    alcim: 'Az attasék éves céljai és azok teljesülése',
    menu: { ikon: '▤', felirat: 'Éves munkaterv', szamlalo: 'munkaterv', csoport: 'tervezes' },
  },
  {
    href: '/monitoring',
    cim: 'Monitoring és értékelés',
    alcim: 'A TéT attasék félévi szakmai értékelése',
    adminOnly: true,
    menu: { ikon: '◈', felirat: 'Monitoring és értékelés', csoport: 'tervezes' },
  },
  {
    href: '/tudastar',
    cim: 'TéT Tudástár',
    alcim: 'A magyar innovációs ökoszisztéma szereplői és kapcsolódó programok',
    menu: { ikon: '◫', felirat: 'TéT Tudástár', csoport: 'tudas' },
  },
  {
    href: '/felhasznalok',
    cim: 'Felhasználók',
    alcim: 'Admin és TéT attasé fiókok kezelése',
    adminOnly: true,
    menu: { ikon: '☺', felirat: 'Felhasználók', csoport: 'tudas' },
  },
];

const SEMLEGES_CIM: [string, string] = ['Science and Technology Network', ''];

/** Pontos egyezés vagy alútvonal (pl. /jelentesek/abc → /jelentesek). */
function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + '/');
}

/** A menüpont aktív: a saját útvonalán vagy valamelyik `alHrefek` prefixe alatt. */
export function menuAktiv(pathname: string, u: Utvonal): boolean {
  return isActive(pathname, u.href) || (u.menu?.alHrefek ?? []).some((h) => isActive(pathname, h));
}

/** A szerepkörnek látható menüpontok a tábla sorrendjében. */
export function menupontok(szerep: Szerepkor): (Utvonal & { menu: Menupont })[] {
  return UTVONALAK.filter((u): u is Utvonal & { menu: Menupont } => !!u.menu && (!u.adminOnly || szerep === 'admin'));
}

/**
 * A fejléc címe és alcíme: a leghosszabb illeszkedő útvonalé (pontos egyezés vagy prefix). Admin-only
 * útvonalon nem adminnak a semleges címet adja: a requireAdmin() 404-e az AppShellben renderelődik, és
 * a fejléc nem árulhatja el az oldal létét.
 */
export function titleFor(pathname: string, szerep: Szerepkor): [string, string] {
  if (szerep !== 'admin' && UTVONALAK.some((u) => u.adminOnly && isActive(pathname, u.href))) return SEMLEGES_CIM;
  const talalat = UTVONALAK.filter((u) => isActive(pathname, u.href)).sort((a, b) => b.href.length - a.href.length)[0];
  return talalat ? [talalat.cim, talalat.alcim] : SEMLEGES_CIM;
}

/** A menüpontok csoportonként, a tábla sorrendjében (a csoport nélküliek `csoport: null`-lal, elöl). */
export function menuCsoportok(szerep: Szerepkor): { csoport: MenuCsoport | null; pontok: (Utvonal & { menu: Menupont })[] }[] {
  const ki: { csoport: MenuCsoport | null; pontok: (Utvonal & { menu: Menupont })[] }[] = [];
  for (const u of menupontok(szerep)) {
    const cs = u.menu.csoport ?? null;
    const utolso = ki[ki.length - 1];
    if (utolso && utolso.csoport === cs) utolso.pontok.push(u);
    else ki.push({ csoport: cs, pontok: [u] });
  }
  return ki;
}

