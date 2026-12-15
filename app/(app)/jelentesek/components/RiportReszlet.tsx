import { ClipboardPlusIcon, PaperclipIcon, PencilIcon } from 'lucide-react';
import Link from 'next/link';
import type { RiportDetail } from '../../../../db/queries/riport';
import type { RiportMinosites } from '../../../../db/queries/riport-minosites';
import { formatDatum, formatNaptariDatum } from '../../../../lib/datum';
import { orszagNev } from '../../../../lib/orszagok';
import { formatMeret, kategoriaByKulcs, RIPORT_MEZO_CIMKEK } from '../../../../lib/riport-szotar';
import { csatolmanyUrl } from '../../../../lib/routes';
import { cn } from '../../../../lib/utils';
import type { FormAction, MuveletAction } from '../../../../components/form/useMuveletForm';
import { KategoriaBadge } from '../../../../components/riport/KategoriaBadge';
import { Badge } from '../../../../components/ui/badge';
import { buttonVariants } from '../../../../components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { IntezkedesSzerkeszto } from './IntezkedesSzerkeszto';
import { MinositesPill } from './MinositesPill';
import { MinositesSzerkeszto } from './MinositesSzerkeszto';
import { RiportTorles } from './RiportTorles';

export function RiportReszlet({
  riport,
  szerkeszthet,
  tevekenysegRogzites,
  torlesAction,
  intezkedesAction,
  kozpontiMinosites,
}: {
  riport: RiportDetail;
  szerkeszthet: boolean;
  /** A jelentésből indítható tevékenység linkje és a már rögzítettek száma; a page csak a szerzőnek adja. */
  tevekenysegRogzites?: { url: string; darab: number };
  torlesAction: MuveletAction;
  /** A „Megtett intézkedés” mentése; a page csak a központnak (admin) adja. */
  intezkedesAction?: FormAction;
  /**
   * A központi minősítés kártyája: a mostani minősítés (`null`: még nincs) és a mentése. Egyetlen prop, hogy az
   * attasénak ne is lehessen részlete: a page csak a központnak (admin) tölti be és adja át, egyébként a kártya
   * nem jelenik meg.
   */
  kozpontiMinosites?: { minosites: RiportMinosites | null; action: FormAction };
}) {
  const kat = kategoriaByKulcs(riport.kategoria);
  // A formázott dátum a mérvadó, mert azt írjuk ki: napon belüli mentés nem „módosítva”.
  const modositva = formatDatum(riport.updatedAt) !== formatDatum(riport.createdAt);
  // A jobb oldali hasáb (a központ kártyái): csak ha van mit mutatni, különben a cikk teljes szélességű.
  const vanOldalsav = Boolean(riport.intezkedes || intezkedesAction || kozpontiMinosites);
  return (
    <article
      className={cn('grid items-start gap-6', vanOldalsav ? 'max-w-6xl xl:grid-cols-[minmax(0,1fr)_22rem]' : 'max-w-3xl')}
    >
      <div className="flex min-w-0 flex-col gap-6">
        <Card>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <KategoriaBadge kulcs={riport.kategoria} />
              <span className="text-[12.5px] text-muted-foreground">{kat.cimke}</span>
            </div>
            <h2 className="text-[22px] leading-snug font-semibold tracking-[-.01em] break-words">{riport.targy}</h2>
            <p className="text-sm text-muted-foreground">
              {riport.szerzoNev} · {orszagNev(riport.orszag)} · beadva {formatDatum(riport.createdAt)}
              {modositva && ` · módosítva ${formatDatum(riport.updatedAt)}`}
            </p>
            {riport.kulcsszavak.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {riport.kulcsszavak.map((k) => (
                  <Badge key={k} variant="secondary">
                    {k}
                  </Badge>
                ))}
              </div>
            )}
            {(szerkeszthet || tevekenysegRogzites) && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                {szerkeszthet && (
                  <>
                    <Link
                      href={`/jelentesek/${riport.id}/szerkesztes`}
                      className={cn(buttonVariants({ variant: 'outline' }))}
                    >
                      <PencilIcon aria-hidden />
                      Szerkesztés
                    </Link>
                    <RiportTorles targy={riport.targy} action={torlesAction} />
                  </>
                )}
                {tevekenysegRogzites && (
                  <Link href={tevekenysegRogzites.url} className={cn(buttonVariants({ variant: 'outline' }))}>
                    <ClipboardPlusIcon aria-hidden />
                    Tevékenység rögzítése
                  </Link>
                )}
                {tevekenysegRogzites && tevekenysegRogzites.darab > 0 && (
                  <span className="text-[12.5px] text-muted-foreground">
                    Már rögzítve: {tevekenysegRogzites.darab} tevékenység
                  </span>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <section className="flex flex-col gap-2">
              <h3 className="text-[15px] font-semibold">{RIPORT_MEZO_CIMKEK.leiras}</h3>
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{riport.leiras}</p>
            </section>
          </CardContent>
        </Card>

        {riport.joGyakorlat && (
          <Card size="sm" className="border-l-4 border-l-ok">
            <CardHeader>
              <CardTitle role="heading" aria-level={3}>
                {RIPORT_MEZO_CIMKEK.joGyakorlat}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed break-words whitespace-pre-wrap">{riport.joGyakorlat}</CardContent>
          </Card>
        )}

        {riport.esemenyDatum && (
          <Card size="sm">
            <CardHeader>
              <CardTitle role="heading" aria-level={3}>
                {RIPORT_MEZO_CIMKEK.esemeny}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-1 text-sm">
              <div>
                <span className="text-muted-foreground">{RIPORT_MEZO_CIMKEK.esemenyDatum}:</span>{' '}
                <span className="font-medium">{formatNaptariDatum(riport.esemenyDatum)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">{RIPORT_MEZO_CIMKEK.esemenyHelyszin}:</span>{' '}
                <span className="font-medium">{riport.esemenyHelyszin}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {riport.kapcsolodoFeladat && (
          <Card size="sm" className="border-l-4 border-l-highlight">
            <CardHeader>
              <CardTitle role="heading" aria-level={3}>
                {RIPORT_MEZO_CIMKEK.kapcsolodoFeladat}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed break-words whitespace-pre-wrap">
              {riport.kapcsolodoFeladat}
            </CardContent>
          </Card>
        )}

        {riport.csatolmanyok.length > 0 && (
          <Card size="sm">
            <CardHeader>
              <CardTitle role="heading" aria-level={3}>
                Csatolmányok
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col divide-y divide-border text-sm">
                {riport.csatolmanyok.map((c) => (
                  <li key={c.id} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                      <PaperclipIcon className="size-4" aria-hidden />
                    </span>
                    <a href={csatolmanyUrl(c.id)} className="min-w-0 break-words text-link underline underline-offset-2">
                      {c.fajlnev}
                    </a>
                    <span className="ml-auto shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
                      {formatMeret(c.meret)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      {vanOldalsav && (
        <div className="flex min-w-0 flex-col gap-6">
          {/* A központ mindig látja (üresen is, a gombbal); az attasé csak akkor, ha van szöveg. */}
          {(riport.intezkedes || intezkedesAction) && (
            <Card size="sm" className="border-l-4 border-l-info">
              <CardHeader>
                <CardTitle role="heading" aria-level={3}>
                  Megtett intézkedés
                </CardTitle>
                {intezkedesAction && (
                  <CardAction>
                    <IntezkedesSzerkeszto
                      targy={riport.targy}
                      ertek={riport.intezkedes}
                      action={intezkedesAction}
                      valtozat="gomb"
                    />
                  </CardAction>
                )}
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5 text-sm">
                {riport.intezkedes ? (
                  <>
                    <p className="break-words whitespace-pre-wrap">{riport.intezkedes}</p>
                    {riport.intezkedesSzerzoNev && riport.intezkedesIdopont && (
                      <p className="text-[12.5px] text-muted-foreground">
                        {riport.intezkedesSzerzoNev} · {formatDatum(riport.intezkedesIdopont)}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground">Még nincs rögzített intézkedés.</p>
                )}
              </CardContent>
            </Card>
          )}

          {kozpontiMinosites && (
            <Card size="sm" className="border-l-4 border-l-link">
              <CardHeader>
                <CardTitle role="heading" aria-level={3}>
                  Központi minősítés
                </CardTitle>
                <CardAction>
                  <MinositesSzerkeszto
                    targy={riport.targy}
                    fokozat={kozpontiMinosites.minosites?.fokozat ?? null}
                    megjegyzes={kozpontiMinosites.minosites?.megjegyzes ?? null}
                    action={kozpontiMinosites.action}
                    valtozat="gomb"
                  />
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5 text-sm">
                {kozpontiMinosites.minosites ? (
                  <>
                    <div>
                      <MinositesPill fokozat={kozpontiMinosites.minosites.fokozat} />
                    </div>
                    {kozpontiMinosites.minosites.megjegyzes && (
                      <p className="break-words whitespace-pre-wrap">{kozpontiMinosites.minosites.megjegyzes}</p>
                    )}
                    <p className="text-[12.5px] text-muted-foreground">
                      {kozpontiMinosites.minosites.szerzoNev} · {formatDatum(kozpontiMinosites.minosites.updatedAt)} · Az
                      attasé nem látja.
                    </p>
                  </>
                ) : (
                  <p className="text-muted-foreground">Még nincs minősítve. Az attasé a minősítést nem látja.</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </article>
  );
}
