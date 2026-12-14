import { ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';
import { tudastarUrl } from '../../../../lib/routes';
import { TUDASTAR_KATEGORIAK, type Kartya } from '../../../../lib/tudastar-szotar';
import { kategoriaSzinStilus } from './kategoriaSzin';
import { SzamJelveny } from './SzamJelveny';

/** Ennyi kártyanév látszik a csempén pill-ként, a többi helyén „+N”. */
const CSEMPE_NEVEK = 3;

/**
 * A nyitólap: a szakaszcím a kártyák számával, alatta a 9 kategória csempéje (színcsík, sorszám, cím, leírás, az
 * első néhány kártya neve, kártyaszám), mindegyik a kategória-oldalra visz. A kártyanevek a page-en már betöltött
 * `listKartyak` adatból jönnek (kategórián belül a megjelenítés sorrendjében). A csempe egyetlen link: a nevek és a
 * „Megnyitás” felirat díszítő elemek (`aria-hidden`), így a link neve a kategória száma, címe, leírása és a
 * kártyaszám marad.
 */
export function KategoriaCsempek({ kartyak }: { kartyak: readonly Kartya[] }) {
  const kategoriankent = new Map<string, Kartya[]>();
  for (const k of kartyak) {
    const lista = kategoriankent.get(k.kategoria);
    if (lista) lista.push(k);
    else kategoriankent.set(k.kategoria, [k]);
  }
  return (
    <section aria-labelledby="tudastar-kategoriak" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="tudastar-kategoriak" className="text-[19px] leading-snug font-semibold tracking-[-.01em]">
          Kategóriák
        </h2>
        <span className="text-sm text-muted-foreground tabular-nums">{kartyak.length} kártya</span>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TUDASTAR_KATEGORIAK.map((k) => {
          const sajat = kategoriankent.get(k.slug) ?? [];
          const tobb = sajat.length - CSEMPE_NEVEK;
          return (
            <li key={k.slug}>
              <Link
                href={tudastarUrl(k.slug)}
                style={kategoriaSzinStilus(k.szam)}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground no-underline shadow-card ring-1 ring-border transition-shadow before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-(--kc) hover:no-underline hover:ring-[color-mix(in_oklab,var(--kc)_45%,var(--border))] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-3.5 px-5 pt-5 pb-3">
                  <SzamJelveny szam={k.szam} meret="nagy" />
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className="text-base leading-snug font-semibold break-words">
                      <span className="sr-only">{k.szam}. </span>
                      {k.cim}
                    </span>
                    <span className="text-[13.5px] leading-normal text-muted-foreground">{k.leiras}</span>
                  </span>
                </span>
                {sajat.length > 0 && (
                  <span aria-hidden className="flex flex-wrap gap-1.5 px-5 pb-4 sm:pl-[4.875rem]">
                    {sajat.slice(0, CSEMPE_NEVEK).map((c) => (
                      <span key={c.id} className="max-w-full truncate rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground">
                        {c.rovidites ?? c.nev}
                      </span>
                    ))}
                    {tobb > 0 && (
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground tabular-nums">+{tobb}</span>
                    )}
                  </span>
                )}
                <span className="mt-auto flex items-center justify-between gap-3 border-t border-border px-5 py-3 text-[13px] text-muted-foreground">
                  <span className="tabular-nums">{sajat.length} kártya</span>
                  <span aria-hidden className="inline-flex items-center gap-1 font-semibold text-link group-hover:underline">
                    Megnyitás
                    <ChevronRightIcon className="size-3.5" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
