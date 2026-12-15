import type { ElozmenySor } from '../../../../db/queries/ertekeles';
import { formatDatumIdo } from '../../../../lib/datum';
import type { Felev } from '../../../../lib/ertekeles-idoszak';
import { IdosorMatrix } from './IdosorMatrix';
import { KARTYA, KIS_CIM } from './stilus';

function Cim({ children }: { children: string }) {
  return <h3 className={`mb-1.5 ${KIS_CIM}`}>{children}</h3>;
}

/**
 * A lezárt félév összképe: az összminősítés indoklása és a fejlesztési cél, mellette az idősor-mátrix. Az
 * összminősítés fokozata és a változás a fejlécben áll.
 */
export function Osszkep({
  osszIndoklas,
  fejlesztesiCel,
  ertekeloNev,
  minositveAt,
  elozmeny,
  felev,
}: {
  osszIndoklas: string | null;
  fejlesztesiCel: string | null;
  ertekeloNev: string | null;
  minositveAt: Date | null;
  elozmeny: readonly ElozmenySor[];
  felev: Felev;
}) {
  return (
    <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className={`min-w-0 ${KARTYA} px-5 py-[18px] text-[13.5px]`}>
        <Cim>Összminősítés indoklása</Cim>
        {osszIndoklas ? (
          <p className="mb-4 whitespace-pre-line wrap-anywhere">{osszIndoklas}</p>
        ) : (
          <p className="mb-4 text-muted-foreground">Nincs rögzített indoklás.</p>
        )}
        <Cim>Fejlesztési cél</Cim>
        {fejlesztesiCel ? (
          <p className="whitespace-pre-line wrap-anywhere">{fejlesztesiCel}</p>
        ) : (
          <p className="text-muted-foreground">Nincs fejlesztési cél megadva.</p>
        )}
        {ertekeloNev !== null && (
          <p className="mt-4 text-[12.5px] text-muted-foreground">
            Minősítette: {ertekeloNev}
            {minositveAt !== null && <>, {formatDatumIdo(minositveAt)}</>}
          </p>
        )}
      </section>
      <section className={`min-w-0 ${KARTYA} px-5 py-[18px]`}>
        <h3 className={`mb-1 ${KIS_CIM}`}>Félévek alakulása</h3>
        <p className="mb-3 text-[12.5px] text-muted-foreground">Az utolsó legfeljebb négy lezárt félév.</p>
        <IdosorMatrix elozmeny={elozmeny} felev={felev} />
      </section>
    </div>
  );
}
