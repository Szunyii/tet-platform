'use client';

import { usePathname } from 'next/navigation';
import type { MenuSzamlalo } from '../../lib/navigacio';
import { titleFor } from '../../lib/navigacio';
import type { AppSession } from '../../lib/session';
import type { Tema } from '../../lib/tema';
import { CiklusValaszto, type ValasztEvAction } from './CiklusValaszto';
import { Ertesitesek } from './Ertesitesek';
import { FiokMenu } from './FiokMenu';
import type { LogoutAction } from './LogoutForm';
import { TemaKapcsolo } from './TemaKapcsolo';

/**
 * A tartalom fölötti fejlécsáv (design.html `.band`): bal felül a dátum és a félév, jobbra a
 * ciklusválasztó, a téma-kapcsoló, az értesítések és a fiókmenü; alatta az útvonal címe (az oldal
 * egyetlen h1-e) és alcíme (lib/navigacio.ts). Nem ragadós: a nagy cím a görgetéssel kimegy, a
 * tartalom ragadós elemei (pl. a tudástár menüje) a lap tetejéhez igazodnak.
 */
export function Fejlec({
  user, ev, evek, valasztEvAction, datumSor, olvasatlan, menuSzamlalok, tema, effektivSotet, valasztTema, logoutAction,
}: {
  user: AppSession;
  ev: number;
  evek: readonly number[];
  valasztEvAction: ValasztEvAction;
  datumSor: string;
  olvasatlan: number;
  menuSzamlalok: Partial<Record<MenuSzamlalo, number>>;
  tema: Tema;
  effektivSotet: boolean;
  valasztTema: (t: Tema) => void;
  logoutAction: LogoutAction;
}) {
  const [cim, alcim] = titleFor(usePathname(), user.role);
  return (
    <header className="border-b border-b-fejlec-border bg-(image:--fejlec) px-4 pt-4 pb-5 text-foreground sm:px-8 sm:pt-5 sm:pb-6 dark:text-white">
      <div className="flex min-h-[42px] flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-[13px] text-muted-foreground dark:text-[#AFC1E0]">{datumSor}</p>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <CiklusValaszto ev={ev} evek={evek} action={valasztEvAction} />
          <TemaKapcsolo effektivSotet={effektivSotet} valaszt={valasztTema} />
          <Ertesitesek olvasatlan={olvasatlan} menuSzamlalok={menuSzamlalok} />
          <FiokMenu user={user} tema={tema} valasztTema={valasztTema} logoutAction={logoutAction} />
        </div>
      </div>
      <h1 className="mt-3 text-[clamp(28px,3.2vw,40px)] leading-[1.1] font-semibold tracking-[-.025em]">{cim}</h1>
      {alcim && <p className="mt-2 max-w-[75ch] text-[16px] text-muted-foreground dark:text-[#AFC1E0]">{alcim}</p>}
    </header>
  );
}
