import AppShell from '../../components/app-shell/AppShell';
import { countTervTeendo } from '../../db/queries/munkaterv';
import { listProfilEvek } from '../../db/queries/orszagprofil';
import { countTevekenysegTeendo, listSajatEvek } from '../../db/queries/tevekenyseg';
import { countOlvasatlan } from '../../db/queries/ticket';
import { cookies } from 'next/headers';
import { aktualisEv, fejlecDatum } from '../../lib/datum';
import { requireSession } from '../../lib/session';
import { TEMA_COOKIE, temaCookiebol } from '../../lib/tema';
import { ciklusEvek, getValasztottEv } from '../../lib/valasztott-ev';
import { logoutAction, valasztEvAction, valasztTemaAction } from './actions';
import OldalsavAllapot from './components/OldalsavAllapot';

// Minden védett oldal ebben a route groupban van. A requireSession() itt egy helyen
// kényszeríti ki a bejelentkezést (elavult cookie esetén is: a proxy átengedi, ez
// viszont /login-ra irányít). A /login a gyökér layout alatt marad.
//
// Ez NEM helyettesíti az oldalankénti és action-önkénti ellenőrzést: kliens-oldali
// navigációnál a layout nem fut újra, a server action-ök pedig egyáltalán nem
// renderelnek layoutot. Minden szerver-oldali adatot olvasó page és minden action
// maga hívja a requireSession()/requireAdmin()-t.
//
// Az olvasatlan ticket-számláló, a ciklusválasztó évlistája és az oldalsáv állapot-kártyája
// (OldalsavAllapot) ugyanezért kliens-oldali navigációnál késhet: a ticket-, a profil-mentő,
// a felhasználó- és az évválasztó action-ök revalidatePath('/', 'layout')-tal frissítik.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  const olvasatlan = countOlvasatlan(session);
  const most = aktualisEv();
  const ev = await getValasztottEv(most);
  const tema = temaCookiebol((await cookies()).get(TEMA_COOKIE)?.value);
  const evek = ciklusEvek(session.role, most, ev, listProfilEvek, () => listSajatEvek(session.userId));
  return (
    <AppShell
      user={session}
      logoutAction={logoutAction}
      valasztEvAction={valasztEvAction}
      valasztTemaAction={valasztTemaAction}
      tema={tema}
      datumSor={fejlecDatum(new Date())}
      olvasatlan={olvasatlan}
      menuSzamlalok={{ tevekenyseg: countTevekenysegTeendo(session), munkaterv: countTervTeendo(session, most) }}
      ev={ev}
      evek={evek}
      oldalsavAlja={<OldalsavAllapot session={session} ev={ev} most={most} />}
    >
      {children}
    </AppShell>
  );
}
