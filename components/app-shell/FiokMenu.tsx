'use client';

import { ChevronDown, LogOut } from 'lucide-react';
import { useActionState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { monogram } from '../../lib/nev';
import type { AppSession } from '../../lib/session';
import { TEMA_CIMKE, TEMAK, temaE, type Tema } from '../../lib/tema';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import type { LogoutAction } from './LogoutForm';
import { szerepFelirat } from './szerepFelirat';

/**
 * A fejléc fiókmenüje (design.html `.acc` + `.menu`): név és szerep, a színtéma választása, kijelentkezés.
 * A kijelentkezés ugyanazt a `logoutAction`-t hívja, mint az oldalsáv gombja: a menüpont egy rejtett,
 * a menün kívüli űrlapot küld be, mert a menü bezárásakor a benne lévő űrlap lecsatolódna.
 */
export function FiokMenu({ user, tema, valasztTema, logoutAction }: {
  user: AppSession;
  tema: Tema;
  valasztTema: (t: Tema) => void;
  logoutAction: LogoutAction;
}) {
  const [state, formAction, pending] = useActionState(logoutAction, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.error) toast.error(state.error);
  }, [state]);
  const szerep = szerepFelirat(user);

  return (
    <>
      <form ref={formRef} action={formAction} hidden />
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex h-[42px] max-w-[260px] cursor-pointer items-center gap-2.5 rounded-[9px] border border-input bg-card pr-2.5 pl-[5px] text-left text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted dark:border-white/35 dark:bg-white/8 dark:text-white dark:hover:bg-white/12"
          aria-label={`Fiókmenü: ${user.name}`}
        >
          <span
            aria-hidden
            className="inline-flex size-8 flex-none items-center justify-center rounded-full bg-highlight text-[12px] font-bold text-highlight-foreground"
          >
            {monogram(user.name)}
          </span>
          <span className="hidden min-w-0 flex-col leading-[1.15] sm:flex">
            <b className="truncate text-[13.5px] font-semibold">{user.name}</b>
            <small className="truncate font-mono text-[11px] text-muted-foreground dark:text-[#AFC1E0]">{szerep}</small>
          </span>
          <ChevronDown aria-hidden className="size-4 flex-none text-muted-foreground dark:text-[#AFC1E0]" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-72 rounded-xl p-0 shadow-felugro">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="border-b px-4 py-3">
              <span className="block truncate text-[14px] font-semibold text-foreground">{user.name}</span>
              <span className="block truncate text-[12.5px] font-normal text-muted-foreground">{user.email}</span>
              <span className="block truncate text-[12.5px] font-normal text-muted-foreground">{szerep}</span>
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuGroup className="p-1">
            <DropdownMenuLabel className="px-3 pt-2 pb-1 text-[12px] text-muted-foreground">Megjelenés</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={tema} onValueChange={(v) => temaE(v) && valasztTema(v)}>
              {TEMAK.map((t) => (
                <DropdownMenuRadioItem key={t} value={t} className="h-9 px-3 text-[14px]">
                  {TEMA_CIMKE[t]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="my-0" />
          <div className="p-1">
            <DropdownMenuItem
              variant="destructive"
              disabled={pending}
              className="h-10 px-3 text-[14px]"
              onClick={() => formRef.current?.requestSubmit()}
            >
              <LogOut aria-hidden />
              {pending ? 'Kijelentkezés…' : 'Kijelentkezés'}
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
