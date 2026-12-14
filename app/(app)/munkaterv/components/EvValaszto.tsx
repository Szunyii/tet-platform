import Link from 'next/link';
import { munkatervUrl } from '../../../../lib/munkaterv-szuro';
import { cn } from '../../../../lib/utils';

/** Az évválasztó: linkek a `?ev=` paraméterrel, a fejléc ciklusától függetlenül. Szegmentált váltóként jelenik meg. */
export function EvValaszto({ ev, evek, attaseId }: { ev: number; evek: readonly number[]; attaseId?: string }) {
  return (
    <nav aria-label="Év" className="inline-flex max-w-full flex-wrap gap-0.5 rounded-[9px] border border-border bg-secondary p-[3px]">
      {evek.map((e) => (
        <Link
          key={e}
          href={munkatervUrl(e, attaseId)}
          aria-current={e === ev ? 'page' : undefined}
          className={cn(
            'inline-flex h-8 items-center rounded-[7px] px-3 text-[13.5px] tabular-nums no-underline hover:no-underline',
            e === ev
              ? 'bg-card font-semibold text-foreground shadow-sm'
              : 'font-medium text-muted-foreground hover:bg-card/60 hover:text-foreground',
          )}
        >
          {e}
        </Link>
      ))}
    </nav>
  );
}
