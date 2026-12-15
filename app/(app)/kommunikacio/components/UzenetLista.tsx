'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * A beszélgetés görgethető üzenetlistája. Új üzenetnél (és ticketváltásnál) a lista aljára görget – csak a
 * listán belül, az oldal görgetési pozícióját nem bántja. Billentyűzettel is fókuszálható, hogy a nyilakkal
 * olvasható legyen. Csak ez a rész kliens-komponens; az üzeneteket a szerver rendereli. Maga az `<ol>` a
 * görgető doboz (az effekt ennek a `scrollTop`-ját állítja), ezért köré görgető burok nem kerülhet.
 */
export function UzenetLista({ ticketId, darab, children }: { ticketId: string; darab: number; children: ReactNode }) {
  const lista = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [ticketId, darab]);
  return (
    <ol
      ref={lista}
      tabIndex={0}
      aria-label="Üzenetek"
      className="relative flex max-h-[56vh] min-h-[320px] flex-1 flex-col gap-3 overflow-auto bg-linear-to-b from-transparent to-muted/70 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      {children}
    </ol>
  );
}
