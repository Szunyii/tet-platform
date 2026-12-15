'use client';

import { Moon, Sun } from 'lucide-react';
import type { Tema } from '../../lib/tema';
import { FejlecIkonGomb } from './FejlecIkonGomb';

/** A fejléc hold/nap gombja: világos ↔ sötét (a rendszer szerinti témából az éppen ellentétesre vált). */
export function TemaKapcsolo({ effektivSotet, valaszt }: { effektivSotet: boolean; valaszt: (t: Tema) => void }) {
  return (
    <FejlecIkonGomb
      aria-label={effektivSotet ? 'Világos téma' : 'Sötét téma'}
      title={effektivSotet ? 'Világos téma' : 'Sötét téma'}
      onClick={() => valaszt(effektivSotet ? 'vilagos' : 'sotet')}
    >
      {effektivSotet ? <Sun aria-hidden className="size-[18px]" /> : <Moon aria-hidden className="size-[18px]" />}
    </FejlecIkonGomb>
  );
}
