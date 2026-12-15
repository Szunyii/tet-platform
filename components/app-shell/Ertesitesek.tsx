'use client';

import { Bell, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { MenuSzamlalo } from '../../lib/navigacio';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { FejlecIkonGomb } from './FejlecIkonGomb';

interface Tetel {
  href: string;
  db: number;
  szoveg: string;
}

/**
 * A fejléc értesítés-csengője: a menü-számlálók (olvasatlan ticketek, tevékenység- és munkaterv-teendők)
 * egy helyen, linkkel a teendő oldalára. Új adatot nem kérdez le: ugyanazokat a számokat mutatja, mint az
 * oldalsáv, ezért ugyanúgy késhet kliens-oldali navigációnál (lásd app/(app)/layout.tsx).
 */
export function Ertesitesek({ olvasatlan, menuSzamlalok }: {
  olvasatlan: number;
  menuSzamlalok: Partial<Record<MenuSzamlalo, number>>;
}) {
  const [nyitva, setNyitva] = useState(false);
  const tetelek: Tetel[] = [
    { href: '/kommunikacio', db: olvasatlan, szoveg: 'olvasatlan üzenet a Kommunikációban' },
    { href: '/tevekenysegek', db: menuSzamlalok.tevekenyseg ?? 0, szoveg: 'teendő a Tevékenységek és eredmények között' },
    { href: '/munkaterv', db: menuSzamlalok.munkaterv ?? 0, szoveg: 'teendő az Éves munkatervben' },
  ].filter((t) => t.db > 0);
  const osszes = tetelek.reduce((s, t) => s + t.db, 0);

  return (
    <Popover open={nyitva} onOpenChange={setNyitva}>
      <PopoverTrigger
        render={<FejlecIkonGomb aria-label={osszes > 0 ? `Értesítések, ${osszes} új` : 'Értesítések, nincs új'} />}
      >
        <Bell aria-hidden className="size-[18px]" />
        {osszes > 0 && <span aria-hidden className="absolute top-[9px] right-[10px] size-[7px] rounded-full bg-[#FF6B7D]" />}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-80 gap-0 overflow-hidden rounded-xl p-0 shadow-felugro">
        <div className="border-b px-4 py-3">
          <div className="font-semibold">Értesítések</div>
          <div className="text-[12.5px] text-muted-foreground">{osszes > 0 ? `${osszes} új tétel` : 'Nincs új értesítés.'}</div>
        </div>
        {tetelek.length > 0 && (
          <ul className="flex flex-col">
            {tetelek.map((t) => (
              <li key={t.href} className="border-b last:border-b-0">
                <Link
                  href={t.href}
                  onClick={() => setNyitva(false)}
                  className="flex items-center gap-3 px-4 py-3 text-[14px] text-foreground no-underline hover:bg-muted hover:no-underline"
                >
                  <span className="min-w-6 rounded-full bg-highlight px-1.5 text-center text-[12px] font-semibold text-highlight-foreground tabular-nums">
                    {t.db}
                  </span>
                  <span className="flex-1">{t.szoveg}</span>
                  <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
