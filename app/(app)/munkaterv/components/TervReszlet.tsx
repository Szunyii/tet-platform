import Link from 'next/link';
import type { TervNezet } from '../../../../db/queries/munkaterv';
import { CEL_MAX, CEL_MIN, szerkeszthetoTerv } from '../../../../lib/munkaterv-szotar';
import { munkatervUrl } from '../../../../lib/munkaterv-szuro';
import { CelTabla, type CelTablaMod } from './CelTabla';
import { EvValaszto } from './EvValaszto';
import { AdminTervMuveletek, TervKezdesGomb } from './TervMuveletek';
import { Tajekoztato, TervFejlec, TervUzenetek } from './TervReszek';

/** A terv nélküli attasé lapjának oka: évfüggő hiány, ezért tájékoztató kártya, nem 404. */
export type AdminTervHiany = 'kezdheto' | 'nincs_kozzeteve' | 'mult' | 'inaktiv';

function HianySzoveg({ hiany, ev, attaseId }: { hiany: AdminTervHiany; ev: number; attaseId: string }) {
  if (hiany === 'kezdheto') {
    return (
      <>
        <p>
          Az attasénak erre az évre még nincs munkaterve. Létrehozhatod helyette: a rá vonatkozó központi célok
          automatikusan bekerülnek, a többi célt itt veheted fel.
        </p>
        <TervKezdesGomb ev={ev} attaseId={attaseId} />
      </>
    );
  }
  if (hiany === 'nincs_kozzeteve') {
    return (
      <p>
        Az attasénak erre az évre még nincs munkaterve. Tervet a(z) {ev}. évi központi célok közzététele után lehet
        létrehozni.{' '}
        <Link href={munkatervUrl(ev)}>Központi célok</Link>
      </p>
    );
  }
  if (hiany === 'inaktiv') return <p>Az attasénak erre az évre nincs munkaterve, és már nem aktív, ezért új terv nem hozható létre.</p>;
  return <p>Az attasénak erre az évre nincs munkaterve.</p>;
}

function tablaMod(terv: TervNezet, tartalomNyitva: boolean): CelTablaMod {
  if (tartalomNyitva && szerkeszthetoTerv(terv.statusz)) return 'szerkeszt';
  return terv.statusz === 'jovahagyott' ? 'felulir' : 'olvas';
}

/** A központ nézete egy attasé tervéről: létrehozás és szerkesztés az attasé helyett, döntések, célállapot-felülírás. */
export function TervReszlet({
  terv,
  hiany,
  attaseId,
  nev,
  varos,
  orszagok,
  ev,
  evek,
  tartalomNyitva,
}: {
  terv: TervNezet | null;
  /** Terv nélkül: miért nincs, és létrehozható-e. */
  hiany: AdminTervHiany;
  attaseId: string;
  nev: string;
  varos: string | null;
  /** Az attasé országainak kódjai, a székhely elöl: a cél országa ezek közül választható. */
  orszagok: readonly string[];
  ev: number;
  evek: readonly number[];
  /** A folyó és a következő év terve szerkesztésre visszaadható; a múltbelié már nem. */
  tartalomNyitva: boolean;
}) {
  const hely = [nev, varos].filter(Boolean).join(' · ');
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Link href={munkatervUrl(ev)} className="w-fit max-w-full text-[12.5px] wrap-anywhere">
        <span aria-hidden="true">← </span>Munkatervek
      </Link>
      <TervFejlec
        cim={`${nev} munkaterve · ${ev}`}
        alcim={terv ? `${hely} · ${terv.celok.length} cél (${CEL_MIN}–${CEL_MAX} lehet)` : hely}
        terv={terv}
        jobbra={<EvValaszto ev={ev} evek={evek} attaseId={attaseId} />}
      />
      {terv ? (
        <>
          <TervUzenetek terv={terv} />
          <CelTabla celok={terv.celok} mod={tablaMod(terv, tartalomNyitva)} terv={{ id: terv.id, verzio: terv.verzio }} orszagok={orszagok} />
          <AdminTervMuveletek terv={terv} tartalomNyitva={tartalomNyitva} />
        </>
      ) : (
        <Tajekoztato>
          <HianySzoveg hiany={hiany} ev={ev} attaseId={attaseId} />
        </Tajekoztato>
      )}
    </div>
  );
}
