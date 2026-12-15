import { IGAZOLAS_CIMKE, type IgazolasAllapot } from '../../../../lib/tevekenyseg-szotar';
import { cn } from '../../../../lib/utils';
import { PILL } from './stilus';

const OSZTALY: Record<IgazolasAllapot, string> = {
  nem_igenyel: 'bg-muted text-muted-foreground',
  igazolasra_var: 'bg-warn-bg text-warn',
  igazolt: 'bg-ok-bg text-ok',
  visszakuldott: 'bg-bad-bg text-bad',
};

/** A jel a szín mellett szöveg nélkül is megkülönbözteti az állapotokat. */
const JEL: Record<IgazolasAllapot, string> = {
  nem_igenyel: '–',
  igazolasra_var: '…',
  igazolt: '✓',
  visszakuldott: '↩',
};

/** Az ügy igazolási állapota: jel és felirat, a szín csak kiegészítés. */
export function IgazolasJelveny({ igazolas }: { igazolas: IgazolasAllapot }) {
  return (
    <span
      className={cn(PILL, OSZTALY[igazolas])}
    >
      <span aria-hidden="true">{JEL[igazolas]}</span>
      {IGAZOLAS_CIMKE[igazolas]}
    </span>
  );
}
