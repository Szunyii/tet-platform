'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import type { IgazolasKeresSor } from '../../../../db/queries/tevekenyseg';
import { formatDatumIdo, naptariNap } from '../../../../lib/datum';
import { monogram } from '../../../../lib/nev';
import { orszagNev } from '../../../../lib/orszagok';
import { hozzajarulasCimke, szakaszCimke } from '../../../../lib/tevekenyseg-szotar';
import { cn } from '../../../../lib/utils';
import { KulsoLink } from '../../tudastar/components/KulsoLink';
import { AdminUgyGombok, useListaFokusz, useMegjegyzesDialog, type MegjegyzesKeres } from './AdminUgyMuveletek';
import { IgazolasJelveny } from './IgazolasJelveny';
import { PILL, URES } from './stilus';

const NAP_MS = 24 * 60 * 60 * 1000;

/** Két `YYYY-MM-DD` naptári nap különbsége napokban. */
function napKulonbseg(tol: string, ig: string): number {
  const [ty, tm, td] = tol.split('-').map(Number);
  const [iy, im, id] = ig.split('-').map(Number);
  return Math.round((Date.UTC(iy, im - 1, id) - Date.UTC(ty, tm - 1, td)) / NAP_MS);
}

function varakozas(keresNapja: string, ma: string): string {
  const nap = napKulonbseg(keresNapja, ma);
  return nap <= 0 ? 'Ma kérve' : `${nap} napja vár`;
}

/** A meta-sor egy eleme (a design `.res-it` pilljei). */
function Meta({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-full border border-border px-2.5 py-0.5 text-[12.5px] leading-[18px] text-muted-foreground">
      {children}
    </li>
  );
}

function KeresSor({ k, ma, nyit }: { k: IgazolasKeresSor; ma?: string; nyit: (keres: MegjegyzesKeres) => void }) {
  const hely = k.varos ?? orszagNev(k.orszagKod);
  return (
    <li
      data-sor
      tabIndex={-1}
      className={cn(
        'overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--highlight)_60%,transparent)] bg-card shadow-card',
        'outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-5 py-3.5">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-info-bg text-[12px] font-semibold text-info"
        >
          {monogram(k.attaseNev)}
        </span>
        <div className="min-w-0">
          <p className="text-[14px] leading-snug font-semibold break-words">{k.attaseNev}</p>
          <p className="text-[12.5px] break-words text-muted-foreground">{hely}</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {ma && (
            <span className={cn(PILL, 'bg-highlight/25 font-semibold text-highlight-ink')}>
              {varakozas(naptariNap(k.keres.createdAt), ma)}
            </span>
          )}
          <IgazolasJelveny igazolas={k.igazolas} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col items-start gap-3 px-5 py-4">
        <h3 className="text-[19px] leading-snug font-semibold tracking-tight break-words">
          <Link
            href={`/tevekenysegek/eredmeny/${encodeURIComponent(k.id)}`}
            className="text-foreground underline decoration-border underline-offset-2 hover:text-foreground hover:decoration-current"
          >
            {k.megnevezes}
          </Link>
        </h3>
        {k.kertSzakasz && (
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-ok" />
              {szakaszCimke(k.szakasz)}
            </span>
            <span aria-hidden="true" className="w-10 border-t-2 border-dashed border-highlight" />
            <span className="sr-only">, kért szakasz:</span>
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span aria-hidden="true" className="size-3 rounded-full bg-highlight ring-4 ring-highlight/30" />
              {szakaszCimke(k.kertSzakasz)}
              <span aria-hidden="true" className="text-[11.5px] font-medium text-highlight-ink">
                kért
              </span>
            </span>
          </p>
        )}
        {k.keres.szoveg && (
          <p className="w-full max-w-3xl rounded-r-xl border-l-[3px] border-primary bg-muted px-4 py-3 text-[14px] leading-relaxed break-words whitespace-pre-wrap">
            {k.keres.szoveg}
          </p>
        )}
        <ul aria-label="Az ügy adatai" className="flex flex-wrap gap-1.5">
          <Meta>{hozzajarulasCimke(k.hozzajarulas).toLocaleLowerCase('hu')}</Meta>
          <Meta>{k.tevekenysegDb} tevékenység</Meta>
          <Meta>{k.jelentesDb} jelentés</Meta>
          <Meta>Kérve: {formatDatumIdo(k.keres.createdAt)}</Meta>
        </ul>
        {k.keres.link && (
          <p className="max-w-full text-[13px] break-all">
            Link:{' '}
            <KulsoLink href={k.keres.link} className="text-link underline underline-offset-2">
              {k.keres.link}
            </KulsoLink>
          </p>
        )}
        {k.keres.riportId && k.keres.riportTargy && (
          <p className="max-w-full text-[13px] break-words">
            Kapcsolódó jelentés:{' '}
            <Link href={`/jelentesek/${encodeURIComponent(k.keres.riportId)}`} className="text-link underline underline-offset-2">
              {k.keres.riportTargy}
            </Link>
          </p>
        )}
        {k.kifogas && (
          <p className="w-full rounded-xl bg-bad-bg/70 px-3 py-2 text-[13px] break-words text-foreground">
            <span className="font-semibold text-bad">Kifogásolva{k.kifogasSzerzoNev && ` (${k.kifogasSzerzoNev})`}:</span> {k.kifogas} Az
            igazolás megszünteti a kifogást.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/60 px-5 py-3">
        <AdminUgyGombok ugy={k} nyit={nyit} />
      </div>
    </li>
  );
}

/**
 * Az igazolásra váró kérések a legrégebbitől kezdve, soronként a döntéshez szükséges adatokkal. `ma`: a mai
 * budapesti naptári nap (`YYYY-MM-DD`), a „N napja vár” jelzéshez; a szerver adja, hogy a hidratálás egyezzen.
 */
export function IgazolasiSor({ keresek, ma }: { keresek: readonly IgazolasKeresSor[]; ma?: string }) {
  const fokusz = useListaFokusz(keresek.map((k) => `${k.id}:${k.verzio}`).join());
  const dialog = useMegjegyzesDialog(fokusz.ellenoriz);

  return (
    <div
      ref={fokusz.kontener}
      tabIndex={-1}
      onFocusCapture={fokusz.onFocusCapture}
      className="rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {keresek.length === 0 ? (
        <p className={URES}>Nincs igazolásra váró kérés.</p>
      ) : (
        <ul aria-label="Igazolásra váró kérések" className="flex flex-col gap-4">
          {keresek.map((k) => (
            <KeresSor key={k.id} k={k} ma={ma} nyit={dialog.nyit} />
          ))}
        </ul>
      )}
      {dialog.elem}
    </div>
  );
}
