import type { Valtozas } from '../../../../lib/ertekeles-osszesites';
import { cn } from '../../../../lib/utils';

const VALTOZASOK: Record<Valtozas, { jel?: string; felirat: string; osztaly: string }> = {
  javult: { jel: '▲', felirat: 'javult', osztaly: 'text-ok' },
  romlott: { jel: '▼', felirat: 'romlott', osztaly: 'text-bad' },
  azonos: { jel: '=', felirat: 'azonos', osztaly: 'text-muted-foreground' },
  uj: { felirat: 'új', osztaly: 'text-muted-foreground' },
};

/** Az összminősítés változása az előző lezárt félévhez képest; összminősítés nélkül „–”. */
export function ValtozasJelzes({ valtozas }: { valtozas: Valtozas | null }) {
  if (valtozas === null) {
    return (
      <span className="text-[12.5px] text-muted-foreground">
        <span aria-hidden="true">–</span>
        <span className="sr-only">Nincs összminősítés</span>
      </span>
    );
  }
  const { jel, felirat, osztaly } = VALTOZASOK[valtozas];
  return (
    <span className={cn('text-[12.5px] font-medium whitespace-nowrap', osztaly)}>
      {jel && <span aria-hidden="true">{jel} </span>}
      {felirat}
    </span>
  );
}
