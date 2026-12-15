'use client';

import { useSyncExternalStore } from 'react';
import { IDOZONA } from '../../../../lib/datum';
import { napszakKoszones } from '../../../../lib/attekintes';

// A köszönés a felhasználó helyi ideje szerint (az attasék más időzónákban dolgoznak). A szerver – és a
// hidratálás – a budapesti órát használja, utána a kliens a böngésző helyi órájára vált; a
// useSyncExternalStore külön szerver-pillanatképe miatt ez nem hidratálási eltérés.

const BUDAPESTI_ORA = new Intl.DateTimeFormat('en-GB', { timeZone: IDOZONA, hour: 'numeric', hourCycle: 'h23' });

function budapestiOra(): number {
  return Number(BUDAPESTI_ORA.format(new Date()));
}

// Percenként újraolvas, hogy a nyitva hagyott lap is napszakot váltson.
function feliratkozas(ertesit: () => void): () => void {
  const id = window.setInterval(ertesit, 60_000);
  return () => window.clearInterval(id);
}

export function Koszones() {
  return useSyncExternalStore(
    feliratkozas,
    () => napszakKoszones(new Date().getHours()),
    () => napszakKoszones(budapestiOra()),
  );
}
