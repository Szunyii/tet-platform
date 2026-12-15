import Link from 'next/link';
import type { CimzettJelolt } from '../../../../lib/ticket-szotar';
import { monogram } from '../../../../lib/nev';
import { ORSZAG_REGIOK, orszagNev, orszagRegio } from '../../../../lib/orszagok';
import { cn } from '../../../../lib/utils';
import { PILL_ALAP } from './MinositesPill';

/**
 * A központ áttekintése (csak admin): a futó félévben mely posztok adtak be bejegyzést. Az aktív, székhellyel
 * rendelkező attasék a székhely régiója szerint csoportosítva (a csoporton belül a kapott magyar névsorban), a
 * félévbeli bejegyzéseik számával; a szám a lista attasé- és a félév dátumszűrőjére visz. Csak megjelenít, nem számol fokozatot.
 */
export function BeadasiAllapot({
  attasek,
  darabok,
  felevFelirat,
  elsoNap,
  utolsoNap,
}: {
  /** Az aktív, székhellyel rendelkező attasék (a `listCimzettJeloltek` névsora). */
  attasek: readonly CimzettJelolt[];
  /** Attasé-azonosító → a futó félévben beadott bejegyzések száma (hiányzó kulcs = 0). */
  darabok: ReadonlyMap<string, number>;
  /** Pl. „2026/2. félév”. */
  felevFelirat: string;
  /** A félév első és utolsó naptári napja (`YYYY-MM-DD`): a szám linkje ezzel a dátumszűrővel nyitja a listát. */
  elsoNap: string;
  utolsoNap: string;
}) {
  const beadott = attasek.filter((a) => (darabok.get(a.id) ?? 0) > 0).length;
  const arany = attasek.length > 0 ? Math.round((beadott / attasek.length) * 100) : 0;
  const csoportok = [
    ...ORSZAG_REGIOK.map((r) => ({
      kulcs: r.kulcs as string,
      cimke: r.cimke as string,
      tagok: attasek.filter((a) => orszagRegio(a.orszag) === r.kulcs),
    })),
    { kulcs: 'egyeb', cimke: 'Egyéb', tagok: attasek.filter((a) => orszagRegio(a.orszag) === undefined) },
  ].filter((cs) => cs.tagok.length > 0);

  return (
    <section aria-labelledby="beadas-cim" className="rounded-2xl bg-card shadow-card ring-1 ring-border">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-[22px] pt-5 pb-2">
        <h2 id="beadas-cim" className="text-[19px] font-semibold tracking-[-.01em]">
          Beadási állapot
        </h2>
        <span className="text-sm text-muted-foreground">{felevFelirat}</span>
      </header>
      <div className="border-b border-border px-[22px] pt-1 pb-4">
        <p className="flex items-baseline gap-1.5 text-sm text-muted-foreground">
          <span className="text-2xl font-semibold text-foreground tabular-nums">{beadott}</span>/ {attasek.length} attasé
          adott be bejegyzést ebben a félévben
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full rounded-full bg-link" style={{ width: `${arany}%` }} />
        </div>
      </div>
      {attasek.length === 0 ? (
        <p className="px-[22px] py-5 text-sm text-muted-foreground">Nincs aktív, poszthoz rendelt attasé.</p>
      ) : (
        <div className="grid gap-x-8 px-[22px] pt-3 pb-[18px] md:grid-cols-2 2xl:grid-cols-3">
          {csoportok.map((cs) => (
            <div key={cs.kulcs} className="min-w-0">
              <h3 className="pt-3 pb-1 text-[12px] font-semibold tracking-[.06em] text-muted-foreground uppercase">
                {cs.cimke}
              </h3>
              <ul className="divide-y divide-border">
                {cs.tagok.map((a) => {
                  const db = darabok.get(a.id) ?? 0;
                  return (
                    <li key={a.id} className="flex items-center gap-3 py-2.5">
                      <span
                        className="grid size-[34px] shrink-0 place-items-center rounded-full bg-info-bg text-[12px] font-semibold text-info"
                        aria-hidden
                      >
                        {monogram(a.nev)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{a.nev}</span>
                        <span className="block truncate text-[12.5px] text-muted-foreground">
                          {a.varos ?? orszagNev(a.orszag)}
                        </span>
                      </span>
                      {db > 0 ? (
                        <Link
                          href={`/jelentesek?${new URLSearchParams({ attase: a.id, tol: elsoNap, ig: utolsoNap })}`}
                          aria-label={`${a.nev}: ${db} bejegyzés`}
                          className={cn(
                            PILL_ALAP,
                            'bg-ok-bg text-ok tabular-nums no-underline outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50',
                          )}
                        >
                          {db} bejegyzés
                        </Link>
                      ) : (
                        <span className={cn(PILL_ALAP, 'border border-border text-muted-foreground')}>Nincs</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
