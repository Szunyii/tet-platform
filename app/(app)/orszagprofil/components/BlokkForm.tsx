'use client';

import { useState, type ReactNode } from 'react';
import { MezoHiba } from '../../../../components/form/MezoHiba';
import { useMuveletForm, type FormAction } from '../../../../components/form/useMuveletForm';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../../../components/ui/card';
import type { MezoHibak } from '../../../../lib/urlap';
import { blokkCim, type BlokkKulcs } from '../../../../lib/orszagprofil-szotar';
import { cn } from '../../../../lib/utils';

export interface BlokkFormProps {
  kod: string;
  ev: number;
  blokk: BlokkKulcs;
  /** „Mentve: 2026. 09. 10. 14:02" vagy null, ha még nincs mentve. */
  mentve: string | null;
  action: FormAction;
  /** A mezők; a render-prop az aktuális hibatérképet kapja. */
  children: (errors: MezoHibak) => ReactNode;
}

/**
 * Egy blokk közös kártya-váza: fejléc (cím, mentés ideje), `<form action>` a
 * `useMuveletForm`-mal, rejtett kod/ev/blokk, űrlap-szintű hiba (ide jön a jogosultsági
 * hiba is), Mentés gomb. A mezők vezéreltek: a React 19 sikeres action után az
 * uncontrolled mezőket alaphelyzetbe állítaná.
 */
export function BlokkForm({ kod, ev, blokk, mentve, action, children }: BlokkFormProps) {
  const [state, formAction, pending] = useMuveletForm(action, 'Blokk mentve');
  const errors = state.errors ?? {};
  return (
    <Card>
      <form action={formAction} className="contents">
        <input type="hidden" name="kod" value={kod} />
        <input type="hidden" name="ev" value={ev} />
        <input type="hidden" name="blokk" value={blokk} />
        <CardHeader className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b">
          <CardTitle>{blokkCim(blokk)}</CardTitle>
          {/* Állapot-pill: mentett blokk zöld, kitöltetlen semleges. */}
          <CardDescription
            className={cn(
              'rounded-full px-2.5 py-0.5 text-[12.5px] font-medium',
              mentve ? 'bg-ok-bg text-ok' : 'bg-muted text-muted-foreground',
            )}
          >
            {mentve ? `Mentve: ${mentve}` : 'Még nincs kitöltve'}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">{children(errors)}</CardContent>
        <CardFooter className="flex items-center gap-3">
          <Button type="submit" disabled={pending}>{pending ? 'Mentés…' : 'Mentés'}</Button>
          <MezoHiba mezo="form" errors={errors} alert />
        </CardFooter>
      </form>
    </Card>
  );
}

/** A blokk mező-komponensek közös propjai: a BlokkForm propjai a saját blokk/children nélkül + a kezdőérték. */
export type BlokkMezokProps<T> = Omit<BlokkFormProps, 'blokk' | 'children'> & { initial: T };

/**
 * A blokk vezérelt állapota egy objektumban, mezőnkénti setter-gyár (`set('mezo')`) és prop-építő
 * (`mezo('mezo')`: `id` = `<blokk>.<mezo>`, `name` = a mezőnév, a vezérelt érték és a setter – a címkéket a
 * hívó szórja hozzá a `MEZO_CIMKEK`-ből). A hívó a már űrlap-alakra hozott objektumot adja (számok
 * `szamStr`-rel, listák '\n'-nel összefűzve).
 */
export function useBlokkAllapot<T extends object>(blokk: BlokkKulcs, initial: T) {
  const [e, setE] = useState(initial);
  const set = <K extends keyof T>(k: K) => (v: T[K]) => setE((p) => ({ ...p, [k]: v }));
  const mezo = <K extends keyof T & string>(k: K) => ({ id: mezoId(blokk, k), name: k, value: e[k], onChange: set(k) });
  return { e, set, mezo };
}

/**
 * A mező id-ja `<blokk>.<mezo>`: egyedi a 9 blokkos DOM-ban, erre fókuszál a
 * `useMuveletForm`, és a mentés action ilyen kulccsal adja vissza a hibát. A `name` a
 * puszta mezőnév marad (azt olvassa a validátor).
 */
export function mezoId(blokk: BlokkKulcs, name: string): string {
  return `${blokk}.${name}`;
}

/** Szám → űrlap-string (tizedesvesszővel); null → ''. */
export function szamStr(n: number | null): string {
  return n === null ? '' : String(n).replace('.', ',');
}
