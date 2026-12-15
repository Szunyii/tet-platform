import Link from 'next/link';
import type { EredmenySor } from '../../../../db/queries/tevekenyseg';
import { szakaszCimke, UGY_ALLAPOT_CIMKE } from '../../../../lib/tevekenyseg-szotar';
import { cn } from '../../../../lib/utils';
import { IgazolasJelveny } from './IgazolasJelveny';
import { KIFOGAS_SAV, PILL } from './stilus';

/**
 * Egy ügy kártyája a táblán: az egész kártya az adatlapra visz (a cím linkje feszül ki rá), húzás nincs.
 * `megjegyzes`: a központ visszaküldési megjegyzése.
 */
export function EredmenyKartya({ ugy, megjegyzes }: { ugy: EredmenySor; megjegyzes?: string | null }) {
  const megszakadt = ugy.allapot === 'megszakadt';
  return (
    <article
      className={cn(
        'relative flex min-w-0 flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:border-ring',
        // A függő kérés a design sürgős elemének mintájára sárgás keretet kap.
        !megszakadt && ugy.igazolas === 'igazolasra_var'
          ? 'border-[color-mix(in_oklab,var(--highlight)_60%,transparent)] bg-[color-mix(in_oklab,var(--highlight)_7%,var(--card))]'
          : 'border-border',
      )}
    >
      <h4 className="text-[14px] leading-snug font-semibold break-words">
        <Link
          href={`/tevekenysegek/eredmeny/${encodeURIComponent(ugy.id)}`}
          className="text-foreground no-underline outline-none after:absolute after:inset-0 hover:text-foreground hover:underline"
        >
          {ugy.megnevezes}
        </Link>
      </h4>
      <p className="text-[12.5px] break-words text-muted-foreground">
        {ugy.partner}
        {ugy.magyarSzereplo && ` · ${ugy.magyarSzereplo}`}
      </p>
      {megszakadt && <p className="text-[12.5px] text-muted-foreground">Utolsó szakasz: {szakaszCimke(ugy.szakasz)}</p>}
      <div className="flex flex-wrap items-center gap-1">
        {megszakadt ? (
          <span className={cn(PILL, 'bg-muted text-muted-foreground')}>
            {UGY_ALLAPOT_CIMKE.megszakadt}
          </span>
        ) : (
          <IgazolasJelveny igazolas={ugy.igazolas} />
        )}
        {ugy.kifogas && (
          <span className={cn(PILL, 'bg-bad-bg text-bad')}>
            <span aria-hidden="true" className="mr-1">
              !
            </span>
            Kifogásolva
          </span>
        )}
      </div>
      {megjegyzes && (
        <p className="line-clamp-3 rounded-lg bg-muted px-2.5 py-1.5 text-[12.5px] break-words">Központ megjegyzése: {megjegyzes}</p>
      )}
      {ugy.kifogas && (
        <p className={cn(KIFOGAS_SAV, 'line-clamp-3 rounded-lg px-2.5 py-1.5 text-[12.5px] break-words')}>Kifogás: {ugy.kifogas}</p>
      )}
    </article>
  );
}
