import Link from 'next/link';
import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import type { EredmenyReszlet } from '../../../../db/queries/tevekenyseg';
import { formatNaptariDatum } from '../../../../lib/datum';
import { orszagNev } from '../../../../lib/orszagok';
import { hozzajarulasCimke, tipusCimke, UGY_ALLAPOT_CIMKE } from '../../../../lib/tevekenyseg-szotar';
import { tevekenysegUrl } from '../../../../lib/tevekenyseg-szuro';
import { EsemenyIdovonal, visszakuldesMegjegyzes } from './EsemenyIdovonal';
import { IgazolasJelveny } from './IgazolasJelveny';
import { cn } from '../../../../lib/utils';
import { SzakaszLanc } from './SzakaszLanc';
import { KARTYA, PILL } from './stilus';

function Adat({ cimke, children }: { cimke: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[12.5px] text-muted-foreground">{cimke}</dt>
      <dd className="text-[14px] font-medium break-words">{children}</dd>
    </div>
  );
}

/** Az ügyhöz kapcsolódó jelentések egyszer felsorolva: az igazoláskérések és a kapcsolódó tevékenységek hivatkozásai. */
function kapcsolodoJelentesek(ugy: EredmenyReszlet): { id: string; targy: string }[] {
  const m = new Map<string, string>();
  for (const e of ugy.esemenyek) if (e.riportId && e.riportTargy) m.set(e.riportId, e.riportTargy);
  for (const t of ugy.tevekenysegek) if (t.riportId && t.riportTargy) m.set(t.riportId, t.riportTargy);
  return [...m].map(([id, targy]) => ({ id, targy }));
}

/**
 * Az eredmény adatlapja. A `muveletek` a nézőnek megfelelő műveleteket hozza. `admin`: a visszalépés az admin füleire
 * mutat. `kifogasModosithato`: a gazda attasé módosíthatja az ügyet, ezért az útmutató neki szól.
 */
export function EredmenyAdatlap({
  ugy,
  muveletek,
  admin = false,
  kifogasModosithato = false,
}: {
  ugy: EredmenyReszlet;
  muveletek?: ReactNode;
  admin?: boolean;
  kifogasModosithato?: boolean;
}) {
  const megjegyzes = ugy.igazolas === 'visszakuldott' ? visszakuldesMegjegyzes(ugy.esemenyek) : null;
  const jelentesek = kapcsolodoJelentesek(ugy);
  // Az admin alapértelmezett füle az igazolási sor: ide csak a függő kérés adatlapjáról lép vissza.
  const sorba = admin && ugy.kertSzakasz !== null;
  return (
    <article className="flex max-w-6xl flex-col gap-5">
      <Link
        href={admin && !sorba ? tevekenysegUrl({ ful: 'eredmenyek' }) : tevekenysegUrl({})}
        className="w-fit text-[13px] text-link no-underline hover:underline"
      >
        <span aria-hidden="true">← </span>
        {sorba ? 'Vissza az igazolási sorhoz' : 'Vissza az eredményekhez'}
      </Link>
      <header className={cn(KARTYA, 'flex flex-col gap-4 p-6')}>
        <h2 className="text-[24px] leading-tight font-semibold tracking-tight break-words">{ugy.megnevezes}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {ugy.allapot === 'megszakadt' ? (
            <span className={cn(PILL, 'bg-muted text-muted-foreground')}>
              {UGY_ALLAPOT_CIMKE.megszakadt}
            </span>
          ) : (
            <IgazolasJelveny igazolas={ugy.igazolas} />
          )}
        </div>
        <SzakaszLanc ugy={ugy} />
      </header>

      {megjegyzes && (
        <div className="rounded-2xl border border-[color-mix(in_oklab,var(--bad)_35%,transparent)] bg-bad-bg/70 px-5 py-3.5 text-[14px] text-foreground">
          <p className="font-semibold text-bad">Visszaküldve, a központ megjegyzése:</p>
          <p className="break-words whitespace-pre-wrap">{megjegyzes}</p>
        </div>
      )}
      {ugy.kifogas && (
        <div className="rounded-2xl border border-[color-mix(in_oklab,var(--bad)_35%,transparent)] bg-bad-bg/70 px-5 py-3.5 text-[14px] text-foreground">
          <p className="font-semibold text-bad">A központ kifogása{ugy.kifogasSzerzoNev && ` (${ugy.kifogasSzerzoNev})`}</p>
          <p className="break-words whitespace-pre-wrap">{ugy.kifogas}</p>
          {kifogasModosithato && <p className="mt-1 text-[12.5px] text-muted-foreground">A kifogás megszűnik, ha módosítod az ügyet.</p>}
        </div>
      )}

      {muveletek && <div className={cn(KARTYA, 'px-5 py-4')}>{muveletek}</div>}

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card size="sm">
            <CardHeader>
              <CardTitle role="heading" aria-level={3}>
                Az ügy adatai
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <Adat cimke="Ország">{orszagNev(ugy.orszagKod)}</Adat>
                <Adat cimke="Partner">{ugy.partner}</Adat>
                <Adat cimke="Magyar szereplő">{ugy.magyarSzereplo ?? '–'}</Adat>
                <Adat cimke="Hozzájárulás">{hozzajarulasCimke(ugy.hozzajarulas)}</Adat>
                <Adat cimke="Attasé">{ugy.attaseNev}</Adat>
                {ugy.leiras && (
                  <div className="min-w-0 sm:col-span-2">
                    <dt className="text-[12.5px] text-muted-foreground">Leírás</dt>
                    <dd className="text-[14px] leading-relaxed break-words whitespace-pre-wrap">{ugy.leiras}</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle role="heading" aria-level={3}>
                Kapcsolódó tevékenységek ({ugy.tevekenysegek.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ugy.tevekenysegek.length === 0 ? (
                <p className="text-sm text-muted-foreground">Ehhez az ügyhöz még nem kapcsolódik tevékenység.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {ugy.tevekenysegek.map((t) => (
                    <li key={t.id} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                      <span className="text-[14px] font-semibold break-words">{t.megnevezes}</span>
                      <span className="text-[12.5px] break-words text-muted-foreground">
                        {formatNaptariDatum(t.datum)} · {tipusCimke(t.tipus)} · {orszagNev(t.orszagKod)} · {t.partner}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardTitle role="heading" aria-level={3}>
                Kapcsolódó jelentések ({jelentesek.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {jelentesek.length === 0 ? (
                <p className="text-sm text-muted-foreground">Ehhez az ügyhöz még nem kapcsolódik jelentés.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-border text-[14px]">
                  {jelentesek.map((j) => (
                    <li key={j.id} className="py-2.5 break-words first:pt-0 last:pb-0">
                      <Link href={`/jelentesek/${encodeURIComponent(j.id)}`} className="text-link underline underline-offset-2">
                        {j.targy}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <Card size="sm">
          <CardHeader>
            <CardTitle role="heading" aria-level={3}>
              Előzmények
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EsemenyIdovonal esemenyek={ugy.esemenyek} />
          </CardContent>
        </Card>
      </div>
    </article>
  );
}
