import { PhoneIcon } from 'lucide-react';
import { Fragment } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../../components/ui/table';
import type { FelhasznaloSor } from '../../../../db/queries/felhasznalo';
import type { AttaseOrszag, OrszagTagok } from '../../../../lib/attase-orszag';
import { formatDatum } from '../../../../lib/datum';
import { SZEREPKOR_CIMKE, type Szerepkor } from '../../../../lib/felhasznalo-validacio';
import { monogram } from '../../../../lib/nev';
import { orszagNev } from '../../../../lib/orszagok';
import { cn } from '../../../../lib/utils';
import { FelhasznaloMuveletek } from './FelhasznaloMuveletek';

const PILL = 'inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold whitespace-nowrap';

export function FelhasznaloTabla({
  felhasznalok,
  sajatId,
  orszagTagok,
}: {
  felhasznalok: FelhasznaloSor[];
  sajatId: string;
  orszagTagok: OrszagTagok;
}) {
  // A ★ csak ott jelzi a vezetőt, ahol egynél több attasé van (egyszemélyes országban automatikus).
  const tobbAttase = new Set(Object.entries(orszagTagok).filter(([, t]) => t.length > 1).map(([kod]) => kod));
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-5">Név</TableHead>
          <TableHead>Szerepkör</TableHead>
          <TableHead>
            Poszt <span className="font-normal">(★ relációs vezető)</span>
          </TableHead>
          <TableHead>Állapot</TableHead>
          <TableHead className="w-12 pr-5"><span className="sr-only">Műveletek</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {felhasznalok.map((f) => {
          const sajat = f.id === sajatId;
          const vezeto = f.orszagok.some((o) => o.vezeto && tobbAttase.has(o.kod));
          return (
            <TableRow key={f.id} className="hover:bg-muted/60">
              <TableCell className="py-3 pl-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-[38px] shrink-0 place-items-center rounded-full text-[12.5px] font-semibold',
                      sajat ? 'bg-highlight text-highlight-foreground' : 'bg-info-bg text-info',
                      // Tiltott fióknál csak a díszítő monogram halványul; a szöveg kontrasztja marad.
                      f.tiltott && 'opacity-55',
                    )}
                  >
                    {monogram(f.nev)}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="text-[14.5px] font-semibold">
                      {f.nev}
                      {sajat && (
                        <span className="ml-2 rounded-full bg-muted px-[7px] py-px align-[1px] text-[11px] font-semibold text-muted-foreground">
                          te
                        </span>
                      )}
                    </span>
                    <span className="text-[13px] text-muted-foreground">{f.email}</span>
                    {f.telefon && (
                      <span className="inline-flex items-center gap-1 text-[12.5px] text-muted-foreground">
                        <PhoneIcon aria-hidden="true" className="size-3" />
                        <span className="sr-only">Telefon: </span>
                        {f.telefon}
                      </span>
                    )}
                  </div>
                </div>
              </TableCell>
              <TableCell className="py-3">
                <div className="flex flex-col items-start gap-1.5">
                  <span className={cn(PILL, f.szerepkor === 'admin' ? 'bg-warn-bg text-warn' : 'bg-muted text-foreground')}>
                    {SZEREPKOR_CIMKE[f.szerepkor]}
                  </span>
                  {vezeto && <span className={cn(PILL, 'bg-lila-bg text-[12px] text-lila')}>Relációs vezető</span>}
                </div>
              </TableCell>
              <TableCell className="min-w-48 py-3 whitespace-normal">
                <OrszagCella orszagok={f.orszagok} szerepkor={f.szerepkor} tobbAttase={tobbAttase} />
              </TableCell>
              <TableCell className="py-3">
                <div className="flex flex-col items-start gap-1">
                  {f.tiltott ? (
                    <span className={cn(PILL, 'bg-bad-bg text-bad')}>Tiltott</span>
                  ) : (
                    <span className={cn(PILL, 'bg-ok-bg text-ok')}>Aktív</span>
                  )}
                  <span className="text-[12px] whitespace-nowrap text-muted-foreground">
                    Létrehozva: {formatDatum(f.letrehozva)}
                  </span>
                </div>
              </TableCell>
              <TableCell className="py-3 pr-5 text-right">
                <FelhasznaloMuveletek felhasznalo={f} sajat={sajat} orszagTagok={orszagTagok} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

/**
 * Első sor: város · székhely (★ vezető); második, halvány sor: a régiós országok. Adminnál az
 * üres lista „–”; ország nélküli attasé (hibás állapot) „Nincs ország”, hogy ne tűnjön adminnak.
 */
function OrszagCella({
  orszagok,
  szerepkor,
  tobbAttase,
}: {
  orszagok: readonly AttaseOrszag[];
  szerepkor: Szerepkor;
  tobbAttase: ReadonlySet<string>;
}) {
  const szekhely = orszagok.find((o) => o.szekhely);
  const regio = orszagok.filter((o) => !o.szekhely);
  if (!szekhely && regio.length === 0) {
    return szerepkor === 'attase' ? (
      <span className="font-medium text-highlight-ink">Nincs ország</span>
    ) : (
      <span className="text-muted-foreground">–</span>
    );
  }
  const csillag = (o: AttaseOrszag) =>
    o.vezeto && tobbAttase.has(o.kod) ? (
      <>
        <span aria-hidden className="text-highlight-ink"> ★</span>
        <span className="sr-only"> (relációs vezető)</span>
      </>
    ) : null;
  return (
    <div className="flex flex-col text-[14px]">
      {szekhely && (
        <span>
          {szekhely.varos ? `${szekhely.varos} · ` : ''}
          {orszagNev(szekhely.kod)}
          {csillag(szekhely)}
        </span>
      )}
      {regio.length > 0 && (
        <span className="text-[12.5px] text-muted-foreground">
          régió:{' '}
          {regio.map((o, i) => (
            <Fragment key={o.kod}>
              {i > 0 && ', '}
              {orszagNev(o.kod)}
              {csillag(o)}
            </Fragment>
          ))}
        </span>
      )}
    </div>
  );
}
