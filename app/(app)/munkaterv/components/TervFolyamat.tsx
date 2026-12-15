import { CheckIcon } from 'lucide-react';
import type { TervAttekintesSor } from '../../../../db/queries/munkaterv';
import { formatDatum } from '../../../../lib/datum';
import { cn } from '../../../../lib/utils';
import { KARTYA } from './TervReszek';

type LepesAllapot = 'kesz' | 'aktualis' | 'hatravan';

interface Lepes {
  cim: string;
  leiras: string;
  allapot: LepesAllapot;
}

/**
 * Az év tervezésének három lépése (központi célok → attasék tervezése → jóváhagyás) a meglévő adatokból: a közzététel
 * ténye és a tervek állapota. Csak tájékoztat, semmit nem dönt el.
 */
export function TervFolyamat({
  kozzetetel,
  celDb,
  sorok,
  tervezheto,
}: {
  kozzetetel: { kozzeteveAt: Date } | null;
  celDb: number;
  sorok: readonly TervAttekintesSor[];
  /** A folyó vagy a következő év (`tervEvek`): lezárult évben egyik lépés sem „aktuális”. */
  tervezheto: boolean;
}) {
  const folyamatban: LepesAllapot = tervezheto ? 'aktualis' : 'hatravan';
  const osszes = sorok.length;
  const beadva = sorok.filter((s) => s.statusz === 'jovahagyasra_var' || s.statusz === 'jovahagyott').length;
  const jovahagyva = sorok.filter((s) => s.statusz === 'jovahagyott').length;
  const mindJovahagyva = osszes > 0 && jovahagyva === osszes;

  const lepesek: Lepes[] = [
    {
      cim: 'Központi célok',
      leiras: kozzetetel
        ? `Közzétéve · ${formatDatum(kozzetetel.kozzeteveAt)}`
        : celDb > 0
          ? `${celDb} cél · vázlat`
          : 'Még nincs cél',
      allapot: kozzetetel ? 'kesz' : folyamatban,
    },
    {
      cim: 'Attasék tervezése',
      leiras: kozzetetel ? `${beadva}/${osszes} beküldve` : 'A közzététel után indul',
      allapot: !kozzetetel ? 'hatravan' : mindJovahagyva ? 'kesz' : folyamatban,
    },
    {
      cim: 'Jóváhagyás',
      leiras: `${jovahagyva}/${osszes} jóváhagyva`,
      allapot: mindJovahagyva ? 'kesz' : 'hatravan',
    },
  ];

  return (
    <section aria-label="A tervezés lépései" className={cn(KARTYA, 'px-5 py-4')}>
      <ol className="grid gap-3 md:grid-cols-3">
        {lepesek.map((l, i) => (
          <li
            key={l.cim}
            aria-current={l.allapot === 'aktualis' ? 'step' : undefined}
            className="flex min-w-0 items-center gap-3 after:hidden after:h-0.5 after:min-w-4 after:flex-1 after:rounded-full after:bg-border last:after:hidden md:after:block data-[kesz]:after:bg-ok"
            data-kesz={l.allapot === 'kesz' ? '' : undefined}
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid size-[34px] shrink-0 place-items-center rounded-full text-[14px] font-bold',
                l.allapot === 'kesz' && 'bg-ok text-card',
                l.allapot === 'aktualis' &&
                  'bg-highlight text-highlight-foreground shadow-[0_0_0_4px_color-mix(in_oklab,var(--highlight)_22%,transparent)]',
                l.allapot === 'hatravan' && 'border border-border bg-muted text-muted-foreground',
              )}
            >
              {l.allapot === 'kesz' ? <CheckIcon className="size-4" /> : i + 1}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[14.5px] font-semibold wrap-anywhere">
                <span className="sr-only">{i + 1}. lépés: </span>
                {l.cim}
                {l.allapot === 'kesz' && <span className="sr-only"> (kész)</span>}
              </span>
              <span className="text-[13px] wrap-anywhere text-muted-foreground">{l.leiras}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
