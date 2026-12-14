import { ArrowLeftIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { IdoszakSor } from '../../../../db/queries/ertekeles';
import { rendezOrszagok } from '../../../../lib/attase-orszag';
import type { Felev } from '../../../../lib/ertekeles-idoszak';
import type { ErtekelesSor } from '../../../../lib/ertekeles-osszesites';
import type { ErtekelesSzuro } from '../../../../lib/ertekeles-szuro';
import { monogram } from '../../../../lib/nev';
import { orszagNev } from '../../../../lib/orszagok';
import { FelevAllapotPill } from './FelevAllapotPill';
import { FelevValaszto } from './FelevValaszto';
import { FokozatJelveny } from './FokozatJelveny';
import { KARTYA } from './stilus';
import { ValtozasJelzes } from './ValtozasJelzes';

/** A poszt egy sorban: város, székhely-ország, a további országok és a relációs vezetőség (a pillanatképből). */
function posztFelirat(sor: ErtekelesSor): string {
  const orszagok = rendezOrszagok(sor.orszagok);
  const tovabbi = orszagok.filter((o) => !o.szekhely).map((o) => orszagNev(o.kod));
  const vezetett = orszagok.filter((o) => o.vezeto).map((o) => orszagNev(o.kod));
  const szekhely = orszagNev(sor.szekhelyKod);
  return [
    sor.varos,
    szekhely,
    tovabbi.length > 0 ? `további országok: ${tovabbi.join(', ')}` : null,
    vezetett.length === 0 ? null : vezetett.length === orszagok.length ? 'relációs vezető' : `relációs vezető: ${vezetett.join(', ')}`,
  ]
    .filter((r): r is string => Boolean(r))
    .join(' · ');
}

function Cimkezett({ cimke, children }: { cimke: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <span className="text-[12.5px] font-medium text-muted-foreground">{cimke}</span>
      {children}
    </div>
  );
}

/**
 * Az adatlap fejléce mindkét állapotban: visszalink, az attasé neve és posztja, a félévválasztó, a félév
 * állapota, az összminősítés és a változás. Ha a félévre nincs értékelés (`sor` null), csak a félévválasztó
 * áll, hogy másik félévre lehessen váltani; a kihagyott attasénak nincs összminősítése. Az értékelt attasénál az
 * összminősítés és a változás mezője akkor is látszik („–”), ha még nincs összminősítés.
 */
export function AdatlapFejlec({
  attaseId,
  felev,
  szuro,
  visszaUrl,
  sor,
  idoszak,
}: {
  attaseId: string;
  felev: Felev;
  szuro: ErtekelesSzuro;
  /** A „Hálózati nézet” visszalink a megőrzött szűrőkkel; nélküle nincs link. */
  visszaUrl?: string;
  sor: ErtekelesSor | null;
  idoszak: IdoszakSor | null;
}) {
  const ertekelt = sor !== null && !sor.kimarad;
  return (
    <section
      aria-label="Az attasé adatai"
      className={`${KARTYA} flex flex-wrap items-end gap-x-6 gap-y-4 px-5 py-[18px]`}
    >
      <div className="min-w-0">
        {visszaUrl !== undefined && (
          <Link
            href={visszaUrl}
            className="mb-2.5 inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-link no-underline outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeftIcon aria-hidden="true" className="size-3.5" />
            Hálózati nézet
          </Link>
        )}
        <div className="flex items-center gap-3.5">
          {sor !== null && (
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-info-bg text-[14px] font-semibold text-info"
            >
              {monogram(sor.nev)}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-[19px] leading-tight font-semibold tracking-[-.01em] wrap-anywhere">
              {sor === null ? 'Az attasé adatlapja' : sor.nev}
            </h2>
            {sor !== null && <p className="mt-1 text-[13px] text-muted-foreground">{posztFelirat(sor)}</p>}
          </div>
        </div>
      </div>
      <div className="ml-auto flex max-w-full min-w-0 flex-wrap items-end gap-x-5 gap-y-3">
        <FelevValaszto attaseId={attaseId} ev={felev.ev} felev={felev.felev} szuro={szuro} />
        {idoszak !== null && (
          <Cimkezett cimke="A félév állapota">
            <span className="flex h-9 items-center">
              <FelevAllapotPill statusz={idoszak.statusz} />
            </span>
          </Cimkezett>
        )}
        {ertekelt && (
          <>
            <Cimkezett cimke="Összminősítés">
              {sor.osszFokozat === null ? (
                <span className="flex h-9 items-center text-[12.5px] text-muted-foreground">
                  <span aria-hidden="true">–</span>
                  <span className="sr-only">Még nincs összminősítés</span>
                </span>
              ) : (
                // Keskeny helyen tördelhető, hogy ne lógjon ki.
                <span className="flex min-h-9 items-center [&>span]:whitespace-normal">
                  <FokozatJelveny fokozat={sor.osszFokozat} />
                </span>
              )}
            </Cimkezett>
            <Cimkezett cimke="Az előző lezárt félévhez képest">
              <span className="flex h-9 items-center">
                <ValtozasJelzes valtozas={sor.valtozas} />
              </span>
            </Cimkezett>
          </>
        )}
      </div>
    </section>
  );
}
