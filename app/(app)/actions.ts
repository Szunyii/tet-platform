'use server';

import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { listProfilEvek } from '../../db/queries/orszagprofil';
import { listSajatEvek } from '../../db/queries/tevekenyseg';
import { listCimzettJeloltek } from '../../db/queries/ticket';
import { auth } from '../../lib/auth';
import { aktualisEv } from '../../lib/datum';
import type { KeresoAttase } from '../../lib/kereso';
import { orszagByKod } from '../../lib/orszagok';
import { KIJELENTKEZVE_PARAM, LOGIN_ROUTE } from '../../lib/routes';
import { requireSession } from '../../lib/session';
import { TEMA_COOKIE, temaE } from '../../lib/tema';
import { mezo } from '../../lib/urlap';
import { ciklusEvek, ervenyesValasztottEv, EV_COOKIE, parseEv } from '../../lib/valasztott-ev';

export interface LogoutState {
  error?: string;
}

// Kijelentkezés server actionként (CLAUDE.md: mutáció → actions.ts). A nextCookies plugin
// itt tudja törölni a session cookie-t; a revalidatePath('/', 'layout') a teljes
// kliens-oldali router cache-t üríti, így a vissza gomb sem mutatja a korábbi session
// oldalait. A signOut session nélkül is sikeres, csak valódi hibánál (pl. DB) dob.
export async function logoutAction(_prev: LogoutState): Promise<LogoutState> {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch (err) {
    console.error('[auth] kijelentkezés sikertelen:', err);
    return { error: 'Nem sikerült kijelentkezni. Próbáld újra.' };
  }
  revalidatePath('/', 'layout');
  redirect(`${LOGIN_ROUTE}?${KIJELENTKEZVE_PARAM}=1`);
}

/**
 * A fejléc ciklusválasztója: a választott évet httpOnly cookie-ba írja, és a layoutot
 * revalidálja, így a térkép, a profil és a szerkesztő oldal az új évre renderelődik.
 * Érvénytelen év (nem négyjegyű, EV_MIN alatt, az aktuális év felett, vagy a felhasználó fejlécében nem
 * választható) → nem ír semmit.
 * Opcionális `kod` mezővel az ország szerkesztőjére irányít (a „Szerkesztés (2026)" gomb:
 * attasé múltbeli évnézetből egy lépésben az aktuális évre vált és szerkeszt).
 * A redirect() kivétellel működik: a try/catch-en kívül hívjuk.
 */
export async function valasztEvAction(formData: FormData): Promise<void> {
  const session = await requireSession();
  const most = aktualisEv();
  const ev = parseEv(mezo(formData, 'ev'));
  // A fejléc halmaza a jelenleg választott év nélkül: az nem tágíthatja az elfogadott évek körét.
  const evek = ciklusEvek(session.role, most, most, listProfilEvek, () => listSajatEvek(session.userId));
  if (!ervenyesValasztottEv(ev, most, evek)) return;
  (await cookies()).set(EV_COOKIE, String(ev), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === 'production',
  });
  revalidatePath('/', 'layout');
  const kod = mezo(formData, 'kod');
  if (kod && orszagByKod(kod)) redirect(`/orszagprofil/${kod}/szerkesztes`);
}

/**
 * A színtéma választása (fejléc-kapcsoló, fiókmenü): sütibe írja, és a layoutot revalidálja, hogy a
 * gyökér layout a következő renderelésnél is az új témát adja. Ismeretlen érték → nem ír semmit. A kliens a
 * `<html>` osztályát azonnal maga állítja, ez csak a tartós rögzítés.
 */
export async function valasztTemaAction(tema: string): Promise<void> {
  await requireSession();
  if (!temaE(tema)) return;
  (await cookies()).set(TEMA_COOKIE, tema, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    secure: process.env.NODE_ENV === 'production',
  });
  revalidatePath('/', 'layout');
}

/**
 * Az oldalsáv gyorskeresőjének attasé-listája (components/app-shell/Kereso.tsx, az első fókuszkor egyszer):
 * az aktív, székhellyel rendelkező attasék neve, a székhely városa és országkódja, magyar névsorban.
 * Mezőnként másolva: az azonosító, a további országok és minden elérhetőség kimarad.
 */
export async function keresoAttasekAction(): Promise<KeresoAttase[]> {
  await requireSession();
  return listCimzettJeloltek().map((a) => ({ nev: a.nev, varos: a.varos, kod: a.orszag }));
}
