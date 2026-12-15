import Link from 'next/link';
import type { EredmenySor } from '../../../../db/queries/tevekenyseg';
import { SZAKASZOK, type Szakasz } from '../../../../lib/tevekenyseg-szotar';
import { tevekenysegUrl } from '../../../../lib/tevekenyseg-szuro';
import { cn } from '../../../../lib/utils';
import { KARTYA } from './stilus';

/** A szakasz színe a sávon és a pöttyön (csak kiegészítés: a név és a szám ki van írva). */
const SZIN: Record<Szakasz, string> = {
  lehetoseg: 'bg-muted-foreground/60',
  kapcsolat: 'bg-info',
  egyuttmukodes: 'bg-ok',
  megallapodas: 'bg-highlight',
};

/**
 * A hálózat aktív ügyei érvényes szakasz szerint (a design „Eredmények szakaszonként” kártyája). A már betöltött
 * ügylistából számol, új lekérdezés nélkül; a sáv hossza a legnagyobb szakaszhoz arányos.
 */
export function SzakaszOsszesito({ eredmenyek }: { eredmenyek: readonly EredmenySor[] }) {
  const aktivak = eredmenyek.filter((u) => u.allapot === 'aktiv');
  const darabok = SZAKASZOK.map((sz) => ({ ...sz, db: aktivak.filter((u) => u.szakasz === sz.kulcs).length }));
  const max = Math.max(1, ...darabok.map((d) => d.db));

  return (
    <section aria-labelledby="szakasz-osszesito-cim" className={cn(KARTYA, 'flex flex-col gap-4 p-5')}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="szakasz-osszesito-cim" className="text-[17px] leading-snug font-semibold tracking-tight">
          Eredmények szakaszonként
        </h3>
        <Link href={tevekenysegUrl({ ful: 'eredmenyek' })} className="shrink-0 text-[13px] text-link no-underline hover:underline">
          Összes <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ul className="flex flex-col gap-3.5">
        {darabok.map((d) => (
          <li key={d.kulcs} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3 text-[14px]">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className={cn('size-2 rounded-full', SZIN[d.kulcs])} />
                {d.cimke}
              </span>
              <span className="font-semibold tabular-nums">
                {d.db}
                <span className="sr-only"> aktív ügy</span>
              </span>
            </div>
            <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-muted">
              <span className={cn('block h-full rounded-full', SZIN[d.kulcs])} style={{ width: `${(d.db / max) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="text-[12.5px] text-muted-foreground">
        Az aktív ügyek érvényes szakaszuk szerint. Az igazolt eredmény a kért szakaszba lép.
      </p>
    </section>
  );
}
