'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { MENU_CSOPORT_CIM, menuAktiv, menuCsoportok, type MenuSzamlalo } from '../../lib/navigacio';
import { monogram } from '../../lib/nev';
import type { AppSession } from '../../lib/session';
import { cn } from '../../lib/utils';
import { Kereso } from './Kereso';
import { LogoutForm, type LogoutAction } from './LogoutForm';
import { MenuIkon } from './MenuIkon';
import { szerepFelirat } from './szerepFelirat';

function Szamlalo({ db, felolvasva }: { db: number; felolvasva: string }) {
  return (
    <>
      <span
        aria-hidden
        className="ml-auto rounded-full bg-sidebar-szamlalo px-[7px] py-px text-[11px] leading-[1.45] font-semibold text-highlight-foreground tabular-nums"
      >
        {db}
      </span>
      <span className="sr-only">{felolvasva}</span>
    </>
  );
}

/**
 * Az oldalsáv (design.html `.side`): márka, gyorskereső, csoportosított menü (az olvasatlan- és a
 * teendő-számlálóval), az `oldalsavAlja` slot (OldalsavAllapot), a felhasználói blokk és a kijelentkezés.
 * `overflow-y-auto`: alacsony ablaknál is elérhető marad a Kijelentkezés. A színek a `--sidebar*`
 * tokenekből jönnek (app/globals.css; világos témában fehér, sötétben mélykék).
 */
export interface OldalsavProps {
  user: AppSession;
  olvasatlan: number;
  menuSzamlalok: Partial<Record<MenuSzamlalo, number>>;
  oldalsavAlja?: ReactNode;
  logoutAction: LogoutAction;
  /** A márka mellé, jobbra kerülő elem (a mobil fiók bezáró gombja). */
  markaMellett?: ReactNode;
}

/** Az oldalsáv háttere: világos témában a `--sidebar`, sötétben a design mélykék színátmenete. */
export const OLDALSAV_HATTER = 'bg-sidebar text-sidebar-foreground dark:bg-[linear-gradient(180deg,#0F2650_0%,#0B1D3A_100%)]';

/** Asztali nézet (900 px-től): ragadós, teljes magasságú oldalsáv. Alatta a `MobilMenu` fiókja adja ugyanezt. */
export function Oldalsav(props: OldalsavProps) {
  return (
    <aside className={cn('sticky top-0 hidden h-screen w-[252px] flex-[0_0_252px] flex-col overflow-y-auto border-r border-r-sidebar-border min-[900px]:flex', OLDALSAV_HATTER)}>
      <OldalsavTartalom {...props} />
    </aside>
  );
}

/** Az oldalsáv tartalma (márka, kereső, menü, állapotkártya, felhasználó) – az asztali sáv és a mobil fiók közös. */
export function OldalsavTartalom({ user, olvasatlan, menuSzamlalok, oldalsavAlja, logoutAction, markaMellett }: OldalsavProps) {
  const pathname = usePathname();
  return (
    <>
      <div className="flex items-start gap-2 px-5 pt-[22px] pb-3.5">
        <div className="min-w-0 flex-1">
          <div className="text-[15px] leading-tight font-bold tracking-[-.005em]">NIÜ · Science and Technology Network</div>
          <div className="mt-1 text-[12px] text-sidebar-halvany">Belső munkakörnyezet</div>
        </div>
        {markaMellett}
      </div>
      <Kereso />
      <nav aria-label="Fő menü" className="flex flex-col pb-3">
        {menuCsoportok(user.role).map(({ csoport, pontok }) => (
          <div key={csoport ?? 'fo'} className="flex flex-col gap-px">
            {csoport && (
              <div className="px-5 pt-4 pb-1.5 text-[12px] font-semibold tracking-[.01em] text-sidebar-halvany">
                {MENU_CSOPORT_CIM[csoport]}
                {csoport === 'tudas' && user.role === 'admin' ? ' · admin' : ''}
              </div>
            )}
            {pontok.map((u) => {
              const on = menuAktiv(pathname, u);
              const teendo = u.menu.szamlalo ? (menuSzamlalok[u.menu.szamlalo] ?? 0) : 0;
              return (
                <Link
                  key={u.href}
                  href={u.href}
                  aria-current={on ? 'page' : undefined}
                  className={cn(
                    'mx-2.5 flex min-h-10 items-center gap-3 rounded-[9px] px-3 py-2 text-[14.5px] leading-[1.3] no-underline outline-none hover:bg-sidebar-hover hover:no-underline focus-visible:ring-3 focus-visible:ring-sidebar-ring/50',
                    on
                      ? 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground hover:bg-sidebar-accent'
                      : 'text-sidebar-menu hover:text-sidebar-menu',
                  )}
                >
                  <MenuIkon
                    href={u.href}
                    tartalek={u.menu.ikon}
                    className={cn('size-[18px] flex-none text-center', on ? 'text-sidebar-ikon-aktiv' : 'text-sidebar-ikon')}
                  />
                  <span className="min-w-0">{u.menu.felirat}</span>
                  {u.menu.olvasatlanSzamlalo && olvasatlan > 0 && (
                    <Szamlalo db={olvasatlan} felolvasva={`${olvasatlan} olvasatlan ticket`} />
                  )}
                  {teendo > 0 && <Szamlalo db={teendo} felolvasva={`${teendo} teendő`} />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="mt-auto">
        {oldalsavAlja}
        <div className="border-t border-t-sidebar-border px-2.5 pt-2 pb-2.5">
          <div className="flex items-center gap-2.5 px-3 py-2">
            <div
              aria-hidden
              className="flex size-8 flex-none items-center justify-center rounded-full bg-sidebar-primary text-[12px] font-bold text-sidebar-primary-foreground"
            >
              {monogram(user.name)}
            </div>
            <div className="min-w-0 leading-[1.25]">
              <div className="truncate text-[13.5px] font-semibold text-sidebar-foreground">{user.name}</div>
              <div className="text-[11.5px] text-sidebar-halvany">{szerepFelirat(user)}</div>
            </div>
          </div>
          <LogoutForm action={logoutAction} />
        </div>
      </div>
    </>
  );
}
