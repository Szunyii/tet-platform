import type { EredmenySor } from '../../../../db/queries/tevekenyseg';
import { oszlopSzakasz } from '../../../../lib/tevekenyseg-allapot';
import { SZAKASZOK } from '../../../../lib/tevekenyseg-szotar';
import { EredmenyKartya } from './EredmenyKartya';

/** A táblán az aktív ügyek látszanak; a megkötött megállapodás csak abban az évben, amelybe beszámított. */
export function tablanLatszik(u: EredmenySor, ev: number): boolean {
  if (u.allapot !== 'aktiv') return false;
  return oszlopSzakasz(u) !== 'megallapodas' || u.kertSzakasz !== null || u.megallapodasEv === ev;
}

/** Az ügyek szakaszonként, négy oszlopban. Szűk helyen az oszlopok egymás alá kerülnek. */
export function EredmenyTabla({
  eredmenyek,
  ev,
  megjegyzesek,
}: {
  eredmenyek: readonly EredmenySor[];
  /** A fejlécben választott év: a Megállapodás oszlop erre szűkül. */
  ev: number;
  /** A visszaküldött ügyek központi megjegyzése, ügy-azonosító szerint. */
  megjegyzesek: ReadonlyMap<string, string | null>;
}) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-4">
        {SZAKASZOK.map((sz) => {
          const kartyak = eredmenyek.filter((u) => tablanLatszik(u, ev) && oszlopSzakasz(u) === sz.kulcs);
          return (
            <section key={sz.kulcs} aria-labelledby={`oszlop-${sz.kulcs}`} className="flex min-w-0 flex-col rounded-2xl bg-secondary p-3 ring-1 ring-border">
              <div className="flex items-center justify-between gap-2 px-1 pt-0.5 pb-3">
                <h3 id={`oszlop-${sz.kulcs}`} className="text-[14px] font-semibold">
                  {sz.cimke}
                </h3>
                <span className="min-w-6 rounded-full bg-card px-2 text-center text-[12px] leading-5 font-semibold text-muted-foreground tabular-nums">
                  {kartyak.length}
                  <span className="sr-only"> ügy</span>
                </span>
              </div>
              {sz.kulcs === 'megallapodas' && (
                <p className="-mt-1.5 px-1 pb-3 text-[12px] text-muted-foreground">Függő kérések és a {ev}. évbe számított megállapodások</p>
              )}
              {kartyak.length === 0 ? (
                <p className="rounded-xl border border-dashed border-input px-3 py-4 text-center text-[12.5px] text-muted-foreground">Nincs ügy ebben a szakaszban.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {kartyak.map((u) => (
                    <EredmenyKartya key={u.id} ugy={u} megjegyzes={megjegyzesek.get(u.id)} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
