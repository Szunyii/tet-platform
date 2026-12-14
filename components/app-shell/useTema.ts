'use client';

import { useCallback, useEffect, useLayoutEffect, useState, useTransition } from 'react';
import type { Tema } from '../../lib/tema';

export type ValasztTemaAction = (tema: string) => Promise<void>;

function rendszerSotet(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** A `<html>` `dark` osztálya a választott téma szerint. */
function alkalmaz(tema: Tema) {
  const sotet = tema === 'sotet' || (tema === 'rendszer' && rendszerSotet());
  document.documentElement.classList.toggle('dark', sotet);
  document.documentElement.dataset.tema = tema;
}

/**
 * A színtéma kliens-állapota: választáskor azonnal átszínez (a `<html>` osztálya), a sütit az action
 * írja. A rendszer szerinti témánál követi az operációs rendszer váltását. Az `effektivSotet` a hold/nap
 * ikonhoz kell: a rendszer szerinti téma is lehet éppen sötét.
 */
export function useTema(kezdo: Tema, action: ValasztTemaAction) {
  const [tema, setTema] = useState<Tema>(kezdo);
  // A szerverről jövő téma (süti) változása – pl. másik fülön választott téma a következő revalidálás
  // után – felülírja a helyi választást (render közbeni igazítás).
  const [elozoKezdo, setElozoKezdo] = useState(kezdo);
  if (kezdo !== elozoKezdo) {
    setElozoKezdo(kezdo);
    setTema(kezdo);
  }
  const [effektivSotet, setEffektivSotet] = useState(kezdo === 'sotet');
  const [, startTransition] = useTransition();

  // A gyökér layout a sütiből írja a `<html>` `class`-át: témaváltás utáni revalidáláskor (pl. sötétből
  // rendszer szerintire) a React leveszi a `dark` osztályt, a rendszer-szkript pedig kliens-renderben nem
  // fut le. Ezért minden téma- vagy sütiváltás commitja után a DOM-ot újra a választott témához igazítjuk.
  useLayoutEffect(() => {
    alkalmaz(tema);
  }, [tema, kezdo]);

  useEffect(() => {
    setEffektivSotet(document.documentElement.classList.contains('dark'));
    if (tema !== 'rendszer') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const valt = () => {
      alkalmaz('rendszer');
      setEffektivSotet(mq.matches);
    };
    mq.addEventListener('change', valt);
    return () => mq.removeEventListener('change', valt);
  }, [tema]);

  const valaszt = useCallback(
    (uj: Tema) => {
      setTema(uj);
      alkalmaz(uj);
      setEffektivSotet(document.documentElement.classList.contains('dark'));
      startTransition(async () => {
        try {
          await action(uj);
        } catch (err) {
          // A téma ilyenkor csak erre a lapra él; a következő betöltés a régi sütit olvassa.
          console.error('[tema] mentés sikertelen:', err);
        }
      });
    },
    [action],
  );

  return { tema, effektivSotet, valaszt };
}
