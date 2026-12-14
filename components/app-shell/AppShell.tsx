'use client';

import { useMemo, useState, type ReactNode } from 'react';
import type { MenuSzamlalo } from '../../lib/navigacio';
import type { AppSession } from '../../lib/session';
import type { Tema } from '../../lib/tema';
import { AppContext } from './AppContext';
import type { ValasztEvAction } from './CiklusValaszto';
import { Fejlec } from './Fejlec';
import type { LogoutAction } from './LogoutForm';
import { MobilMenu } from './MobilMenu';
import { Oldalsav } from './Oldalsav';
import { useTema, type ValasztTemaAction } from './useTema';

/** A védett oldalak kerete: oldalsáv, fejléc, tartalom, és a `useApp()` context. */
export default function AppShell({
  user, logoutAction, valasztEvAction, valasztTemaAction, tema: kezdoTema, datumSor, olvasatlan: szerverOlvasatlan,
  menuSzamlalok, ev, evek, oldalsavAlja, children,
}: {
  user: AppSession;
  logoutAction: LogoutAction;
  valasztEvAction: ValasztEvAction;
  valasztTemaAction: ValasztTemaAction;
  /** A színtéma a sütiből (lib/tema.ts); a választás innen kliens-állapot. */
  tema: Tema;
  /** A fejlécsáv dátumsora a szerverről (lib/datum.ts `fejlecDatum`), hogy ne térjen el a hidratáláskor. */
  datumSor: string;
  /** Olvasatlan, nem lezárt ticketek száma a layoutból – a menü-számláló kiindulópontja. */
  olvasatlan: number;
  /** A menüpontok melletti teendő-számlálók a layoutból. */
  menuSzamlalok: Partial<Record<MenuSzamlalo, number>>;
  /** A választott ciklus (év) a layoutból (cookie); nincs kliens-állapot, a szerver a forrás. */
  ev: number;
  /** A ciklusválasztó évei a layoutból, csökkenő; a layout garantálja, hogy `ev` benne van. */
  evek: number[];
  /** Az oldalsáv aljára szánt szerver-renderelt tartalom (OldalsavAllapot), a felhasználói blokk fölé. */
  oldalsavAlja?: ReactNode;
  children: ReactNode;
}) {
  // A számláló állapotban él, mert a /kommunikacio oldal a saját, frissebb értékével
  // felülírja (a layout a megtekintés-jelölés ELŐTT számol). A szerverről érkező új érték
  // viszont nyer: a layout revalidálásakor (revalidatePath) ez a render-közbeni igazítás
  // frissíti az állapotot – ez a React ajánlott „prop változásra állapot igazítása" mintája.
  const [olvasatlan, setOlvasatlan] = useState(szerverOlvasatlan);
  const [elozoSzerver, setElozoSzerver] = useState(szerverOlvasatlan);
  if (elozoSzerver !== szerverOlvasatlan) {
    setElozoSzerver(szerverOlvasatlan);
    setOlvasatlan(szerverOlvasatlan);
  }
  // A context-érték csak tényleges változásnál új objektum: különben minden AppShell-render a
  // useApp() minden fogyasztóját (pl. a teljes térképnézetet) újrarenderelné. A setter stabil.
  const { tema, effektivSotet, valaszt: valasztTema } = useTema(kezdoTema, valasztTemaAction);
  const app = useMemo(() => ({ user, ev, olvasatlan, setOlvasatlan }), [user, ev, olvasatlan]);

  return (
    <AppContext.Provider value={app}>
      <div className="flex min-h-screen">
        <Oldalsav
          user={user}
          olvasatlan={olvasatlan}
          menuSzamlalok={menuSzamlalok}
          oldalsavAlja={oldalsavAlja}
          logoutAction={logoutAction}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobilMenu
            user={user}
            olvasatlan={olvasatlan}
            menuSzamlalok={menuSzamlalok}
            oldalsavAlja={oldalsavAlja}
            logoutAction={logoutAction}
          />
          <Fejlec
            user={user}
            ev={ev}
            evek={evek}
            valasztEvAction={valasztEvAction}
            datumSor={datumSor}
            olvasatlan={olvasatlan}
            menuSzamlalok={menuSzamlalok}
            tema={tema}
            effektivSotet={effektivSotet}
            valasztTema={valasztTema}
            logoutAction={logoutAction}
          />
          <main className="min-w-0 flex-1 px-4 pt-6 pb-14 sm:px-8 sm:pt-7">{children}</main>
        </div>
      </div>
    </AppContext.Provider>
  );
}
