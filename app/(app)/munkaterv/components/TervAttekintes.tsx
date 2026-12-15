import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../../components/ui/table';
import type { TervAttekintesSor } from '../../../../db/queries/munkaterv';
import { munkatervUrl } from '../../../../lib/munkaterv-szuro';
import { monogram } from '../../../../lib/nev';
import { cn } from '../../../../lib/utils';
import { SorTervKezdesGomb } from './TervMuveletek';
import { KARTYA, KARTYA_CIM, TablaDoboz, TervStatuszJelveny } from './TervReszek';

/** Egy számdoboz a kártya fejlécében: a tervek darabszáma állapot szerint (tájékoztatás, nem rangsor). */
function SzamDoboz({ szam, felirat }: { szam: number; felirat: string }) {
  return (
    <div className="flex flex-col rounded-xl bg-muted px-3 py-2.5">
      <span className="text-[22px] leading-tight font-semibold tabular-nums">{szam}</span>
      <span className="text-[12.5px] text-muted-foreground">{felirat}</span>
    </div>
  );
}

/**
 * Az aktív attasék névsorban, az év tervének állapotával. Pontszám és rangsor nincs. Ha az év terve már elkezdhető
 * (`kezdheto`: közzétett központi célok, folyó vagy következő év), a terv nélküli attasé sorában a központ létrehozhatja
 * a tervet az attasé helyett.
 */
export function TervAttekintes({ sorok, ev, kezdheto }: { sorok: readonly TervAttekintesSor[]; ev: number; kezdheto: boolean }) {
  const db = (felt: (s: TervAttekintesSor) => boolean) => sorok.filter(felt).length;
  return (
    <section aria-labelledby="terv-attekintes-cim" className={KARTYA}>
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 px-5 pt-5">
        <h3 id="terv-attekintes-cim" className={KARTYA_CIM}>
          Attasék munkatervei
        </h3>
        <span className="text-[13px] text-muted-foreground">{sorok.length} attasé</span>
      </div>
      {sorok.length === 0 ? (
        <p className="m-5 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          Nincs aktív attasé.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 px-5 pt-4 pb-3">
            <SzamDoboz szam={db((s) => s.statusz === 'jovahagyasra_var')} felirat="jóváhagyásra vár" />
            <SzamDoboz szam={db((s) => s.statusz === 'jovahagyott')} felirat="jóváhagyva" />
            <SzamDoboz szam={db((s) => s.statusz === null)} felirat="nincs terve" />
          </div>
          <TablaDoboz cimke="Az attasék tervei" keret={false}>
            <Table className="min-w-[28rem]">
              <TableHeader>
                <TableRow>
                  <TableHead>Attasé</TableHead>
                  <TableHead>Terv állapota</TableHead>
                  <TableHead>Célok</TableHead>
                  <TableHead>Teljesült</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorok.map((s) => (
                  <TableRow key={s.attaseId}>
                    <TableCell className="align-top whitespace-normal">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="grid size-[34px] shrink-0 place-items-center rounded-full bg-info-bg text-[12px] font-semibold text-info"
                        >
                          {monogram(s.nev)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={munkatervUrl(ev, s.attaseId)}
                            className="font-semibold text-foreground underline decoration-border underline-offset-2 hover:decoration-current"
                          >
                            {s.nev}
                          </Link>
                          {s.varos && <p className="text-[12.5px] text-muted-foreground">{s.varos}</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="align-middle">
                      <div className="flex flex-col items-start gap-1">
                        <TervStatuszJelveny statusz={s.statusz} />
                        {s.modositasKerve && <span className="text-[12px] font-medium text-highlight-ink">Módosítást kért</span>}
                        {kezdheto && s.statusz === null && <SorTervKezdesGomb ev={ev} attaseId={s.attaseId} nev={s.nev} />}
                      </div>
                    </TableCell>
                    <TableCell className={cn('align-middle tabular-nums', s.statusz === null && 'text-muted-foreground')}>
                      {s.statusz === null ? '–' : s.celDb}
                    </TableCell>
                    <TableCell className="align-middle whitespace-nowrap tabular-nums">
                      {s.statusz === 'jovahagyott' ? `${s.teljesultDb} / ${s.celDb}` : <span className="text-muted-foreground">–</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TablaDoboz>
        </>
      )}
    </section>
  );
}
