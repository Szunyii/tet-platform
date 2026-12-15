import type { RiportListItem } from '../../../../db/queries/riport';
import { KATEGORIAK, type KategoriaKulcs } from '../../../../lib/riport-szotar';
import { cn } from '../../../../lib/utils';
import { KATEGORIA_CSIK, KATEGORIA_SZAM } from '../../../../components/riport/kategoriaCsik';

/**
 * A lista bejegyzéseinek száma kategóriánként, mind a hét kategóriára (nullával is). Csak a már betöltött
 * sorokból számol – nincs külön lekérdezés –, ezért a szűrőket követi; az alcím ezt jelzi.
 */
export function KategoriaOsszesito({
  sorok,
  alcim,
}: {
  sorok: readonly Pick<RiportListItem, 'kategoria'>[];
  alcim: string;
}) {
  const darab = new Map<KategoriaKulcs, number>();
  for (const r of sorok) darab.set(r.kategoria, (darab.get(r.kategoria) ?? 0) + 1);
  return (
    <section aria-labelledby="kategoriak-cim" className="rounded-2xl bg-card shadow-card ring-1 ring-border">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-[22px] pt-5 pb-2">
        <h2 id="kategoriak-cim" className="text-[19px] font-semibold tracking-[-.01em]">
          Bejegyzések kategóriánként
        </h2>
        <span className="text-sm text-muted-foreground">{alcim}</span>
      </header>
      <ul className="grid gap-3 px-[22px] pt-2 pb-[22px] sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {KATEGORIAK.map((k) => (
          <li
            key={k.kulcs}
            className={cn(
              'flex items-center gap-4 rounded-xl border border-l-4 border-border bg-muted/50 py-3 pr-3.5 pl-4',
              KATEGORIA_CSIK[k.kulcs],
            )}
          >
            <span className={cn('min-w-6 text-2xl font-semibold tabular-nums', KATEGORIA_SZAM[k.kulcs])}>
              {darab.get(k.kulcs) ?? 0}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{k.rovid}</span>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{k.leiras}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
