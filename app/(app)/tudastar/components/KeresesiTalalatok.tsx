import Link from 'next/link';
import { kartyaUrl, tudastarUrl } from '../../../../lib/routes';
import type { Talalat } from '../../../../lib/tudastar-kereses';
import { TUDASTAR_KATEGORIAK } from '../../../../lib/tudastar-szotar';
import { SzamJelveny } from './SzamJelveny';

/**
 * A nyitólap `?q=`-nál: a találatok kategóriánként csoportosítva, soronként a kártya és a találat helye. A
 * találatszámot a page állandó `role="status"` régiója mondja be (az itt újonnan megjelenő címsort a felolvasó
 * nem olvassa fel magától).
 */
export function KeresesiTalalatok({ q, talalatok }: { q: string; talalatok: readonly Talalat[] }) {
  const csoportok = TUDASTAR_KATEGORIAK.map((k) => ({
    kategoria: k,
    sorok: talalatok.filter((t) => t.kartya.kategoria === k.slug),
  })).filter((c) => c.sorok.length > 0);
  return (
    <section aria-labelledby="tudastar-talalatok" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id="tudastar-talalatok" className="min-w-0 text-[19px] leading-snug font-semibold tracking-[-.01em] break-words">
          {talalatok.length === 0 ? `Nincs találat erre: „${q}”.` : `${talalatok.length} találat erre: „${q}”`}
        </h2>
        <Link href={tudastarUrl()} className="text-sm">
          Keresés törlése
        </Link>
      </div>
      {csoportok.map(({ kategoria, sorok }) => (
        <div key={kategoria.slug} className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-border">
          <div className="flex items-center gap-3 border-b border-border px-5 py-3">
            <h3 className="flex min-w-0 items-center gap-2.5 text-[15px] leading-snug font-semibold">
              <SzamJelveny szam={kategoria.szam} meret="kozepes" />
              <Link href={tudastarUrl(kategoria.slug)} className="text-foreground">
                {kategoria.cim}
              </Link>
            </h3>
            <span className="ml-auto shrink-0 text-[13px] text-muted-foreground tabular-nums">{sorok.length} találat</span>
          </div>
          <ul className="flex flex-col divide-y divide-border">
            {sorok.map(({ kartya, hol, reszlet }) => (
              <li key={kartya.id} className="flex flex-col gap-0.5 px-5 py-3">
                <Link href={kartyaUrl(kartya)} className="font-medium">
                  {kartya.nev}
                  {kartya.rovidites && ` (${kartya.rovidites})`}
                </Link>
                <span className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                  {hol && <span className="text-foreground">{hol}: </span>}
                  {reszlet}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
