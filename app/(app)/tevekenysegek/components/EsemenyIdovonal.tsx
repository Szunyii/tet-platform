import Link from 'next/link';
import type { EsemenySor } from '../../../../db/queries/tevekenyseg';
import { formatDatumIdo } from '../../../../lib/datum';
import { ESEMENY_CIMKE, szakaszCimke } from '../../../../lib/tevekenyseg-szotar';
import { cn } from '../../../../lib/utils';
import { KulsoLink } from '../../tudastar/components/KulsoLink';

/**
 * A központ legutóbbi megjegyzése a visszaküldött ügyhöz: a visszaküldésé vagy az igazolás visszavonásáé
 * (mindkettő „Visszaküldve” állapotba teszi az ügyet). Az események időrendben érkeznek.
 */
export function visszakuldesMegjegyzes(esemenyek: readonly EsemenySor[]): string | null {
  for (let i = esemenyek.length - 1; i >= 0; i--) {
    const e = esemenyek[i];
    if (e.tipus === 'visszakuldes' || e.tipus === 'igazolas_visszavonas') return e.szoveg;
  }
  return null;
}

/** Az ügy előzményei a legfrissebbtől visszafelé, a szerző nevének pillanatképével (a pötty színe a szerepe). */
export function EsemenyIdovonal({ esemenyek }: { esemenyek: readonly EsemenySor[] }) {
  return (
    <ol className="flex flex-col">
      {[...esemenyek].reverse().map((e) => (
        <li key={e.id} className="relative border-l-2 border-border pb-5 pl-5 last:border-transparent last:pb-0">
          {/* A pötty színe a szerzőt jelzi (központ / attasé); a szöveg is kiírja. */}
          <span
            aria-hidden="true"
            className={cn(
              'absolute top-1 -left-[7px] size-3 rounded-full ring-4 ring-card',
              e.szerzoSzerep === 'admin' ? 'bg-primary' : 'bg-info',
            )}
          />
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[14px]">
            <span className="font-semibold">{ESEMENY_CIMKE[e.tipus]}</span>
            {e.szakasz && <span className="text-muted-foreground">{szakaszCimke(e.szakasz)}</span>}
            {e.visszavonva && (
              <span className="rounded-full bg-bad-bg px-2 py-px text-[11.5px] font-medium text-bad">Visszavonva</span>
            )}
          </div>
          <p className="text-[12.5px] text-muted-foreground">
            {formatDatumIdo(e.createdAt)} · {e.szerzoNev} ({e.szerzoSzerep === 'admin' ? 'központ' : 'attasé'})
          </p>
          {e.szoveg && (
            <p className="mt-2 rounded-xl bg-muted px-3 py-2 text-[13.5px] leading-relaxed break-words whitespace-pre-wrap">{e.szoveg}</p>
          )}
          {e.link && (
            <p className="mt-1.5 text-[13px] break-all">
              <KulsoLink href={e.link} className="text-link underline underline-offset-2">
                {e.link}
              </KulsoLink>
            </p>
          )}
          {e.riportId && e.riportTargy && (
            <p className="mt-1.5 text-[13px]">
              Kapcsolódó jelentés:{' '}
              <Link href={`/jelentesek/${encodeURIComponent(e.riportId)}`} className="text-link underline underline-offset-2">
                {e.riportTargy}
              </Link>
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
