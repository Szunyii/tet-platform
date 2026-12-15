import { cn } from '../../../../lib/utils';
import { KATEGORIA_HATTER, KATEGORIA_SZOVEG, kategoriaSzinStilus } from './kategoriaSzin';

const MERETEK = {
  nagy: 'size-11 rounded-xl text-[15px]',
  kozepes: 'size-8 rounded-lg text-[13px]',
  kicsi: 'size-6 rounded-md text-[11px]',
} as const;

/**
 * A kategória sorszáma kétjegyű, monós négyzetben, a kategória színének halvány hátterén (csempe, címsor, találati
 * csoport). Díszítő elem (`aria-hidden`): a sorszámot a hívó `sr-only` szövege vagy a címsor maga adja.
 */
export function SzamJelveny({ szam, meret = 'kicsi' }: { szam: number; meret?: keyof typeof MERETEK }) {
  return (
    <span
      aria-hidden
      style={kategoriaSzinStilus(szam)}
      className={cn(
        'inline-grid shrink-0 place-items-center font-mono font-bold tabular-nums',
        MERETEK[meret],
        KATEGORIA_SZOVEG,
        KATEGORIA_HATTER,
      )}
    >
      {String(szam).padStart(2, '0')}
    </span>
  );
}
