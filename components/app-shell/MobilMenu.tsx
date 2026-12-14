'use client';

import { MenuIcon, XIcon } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState, type MouseEvent } from 'react';
import { cn } from '../../lib/utils';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '../ui/sheet';
import { OLDALSAV_HATTER, OldalsavTartalom, type OldalsavProps } from './Oldalsav';

const GOMB =
  'inline-flex size-10 flex-none cursor-pointer items-center justify-center rounded-[9px] text-sidebar-menu outline-none hover:bg-sidebar-hover focus-visible:ring-3 focus-visible:ring-sidebar-ring/50';

/**
 * 900 px alatt (a design.html `.mbar`-ja): ragadós felső sáv a márkával és a menü gombjával; a gomb bal oldali
 * fiókban nyitja az oldalsáv teljes tartalmát (`OldalsavTartalom` – ugyanaz, mint az asztali sávban). A fiók
 * navigáláskor bezárul: útvonal-váltáskor (render közbeni igazítás), és bármely linkre kattintva (ugyanarra
 * az útvonalra mutató linknél nincs útvonal-váltás). A gombon sárga pötty jelzi, ha van olvasatlan ticket vagy
 * teendő – a menü zárva a számlálók nem látszanak.
 */
export function MobilMenu(props: OldalsavProps) {
  const pathname = usePathname();
  const [nyitva, setNyitva] = useState(false);
  const [elozoUtvonal, setElozoUtvonal] = useState(pathname);
  if (elozoUtvonal !== pathname) {
    setElozoUtvonal(pathname);
    setNyitva(false);
  }
  const teendo = props.olvasatlan + Object.values(props.menuSzamlalok).reduce((a, b) => a + (b ?? 0), 0);

  function linkreKattintas(e: MouseEvent<HTMLDivElement>) {
    if (e.target instanceof Element && e.target.closest('a[href]')) setNyitva(false);
  }

  return (
    <div
      className={cn(
        'sticky top-0 z-40 flex h-[58px] items-center justify-between gap-3 border-b border-b-sidebar-border pr-3 pl-4 min-[900px]:hidden',
        OLDALSAV_HATTER,
      )}
    >
      <p className="min-w-0 truncate text-[15px] leading-tight font-bold tracking-[-.005em]">NIÜ · Science and Technology Network</p>
      <Sheet open={nyitva} onOpenChange={setNyitva}>
        <SheetTrigger className={cn(GOMB, 'relative')} aria-label={teendo > 0 ? 'Menü – van új teendő' : 'Menü'}>
          <MenuIcon aria-hidden className="size-5" />
          {teendo > 0 && (
            <span aria-hidden className="absolute top-2 right-2 size-2 rounded-full bg-highlight ring-2 ring-sidebar" />
          )}
        </SheetTrigger>
        <SheetContent
          side="left"
          showCloseButton={false}
          className={cn(
            'gap-0 overflow-y-auto border-r-sidebar-border p-0 data-[side=left]:w-[min(288px,85vw)]',
            OLDALSAV_HATTER,
          )}
        >
          <SheetTitle className="sr-only">Menü</SheetTitle>
          <div className="flex min-h-full flex-col" onClick={linkreKattintas}>
            <OldalsavTartalom
              {...props}
              markaMellett={
                <SheetClose className={cn(GOMB, '-mt-2 -mr-2')} aria-label="Menü bezárása">
                  <XIcon aria-hidden className="size-5" />
                </SheetClose>
              }
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
