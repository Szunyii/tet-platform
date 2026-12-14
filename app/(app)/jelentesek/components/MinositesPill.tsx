import { fokozatNev, type OsszFokozat } from '../../../../lib/ertekeles-szotar';
import { cn } from '../../../../lib/utils';

/**
 * A jelentés-minősítés pilljének színe a design szerint (Kiemelkedő info, Megfelel ok, Részben megfelel warn,
 * Fejlesztendő bad). Szándékosan nem a monitoring `FOKOZAT_OSZTALY`-a: itt a design állapotszín-párjai állnak,
 * amelyek sötét témában is olvashatók.
 */
const PILL_SZIN: Record<OsszFokozat, string> = {
  4: 'bg-info-bg text-info',
  3: 'bg-ok-bg text-ok',
  2: 'bg-warn-bg text-warn',
  1: 'bg-bad-bg text-bad',
};

export const PILL_ALAP = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-[12.5px] font-medium whitespace-nowrap';

/** A központi minősítés pillje (szín mellett mindig szöveggel). Server és kliens komponensből is használható. */
export function MinositesPill({ fokozat, className }: { fokozat: OsszFokozat; className?: string }) {
  return <span className={cn(PILL_ALAP, PILL_SZIN[fokozat], className)}>{fokozatNev(fokozat)}</span>;
}
