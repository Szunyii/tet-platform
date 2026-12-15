import type { ComponentProps } from 'react';
import type { IdoszakSor } from '../../../../db/queries/ertekeles';
import { formatDatum } from '../../../../lib/datum';
import { felevBefejezodott, felevCimke, megnyithato, type Felev } from '../../../../lib/ertekeles-idoszak';
import { hianyzoAttasek, osszesit, type ErtekelesSor } from '../../../../lib/ertekeles-osszesites';
import { lezarFelevAction, megnyitFelevAction, ujranyitFelevAction } from '../actions';
import { FelevAllapotPill } from './FelevAllapotPill';
import { FelevMuveletGomb } from './FelevMuveletGomb';
import { FIGYELMEZTETES, KARTYA } from './stilus';

type GombAdat = Omit<ComponentProps<typeof FelevMuveletGomb>, 'felev' | 'felevUrl'>;

/** A félév állapotához tartozó művelet; `null`, ha a félév nem nyitható meg. */
function felevGomb(
  f: Felev,
  idoszak: IdoszakSor | null,
  sorok: readonly ErtekelesSor[],
  ma: string,
  figyelmeztetes: string | undefined,
): GombAdat | null {
  if (idoszak === null) {
    return megnyithato(f, ma) ? { muvelet: 'megnyitas', action: megnyitFelevAction.bind(null, f.ev, f.felev) } : null;
  }
  if (idoszak.statusz === 'lezart') {
    return { muvelet: 'ujranyitas', action: ujranyitFelevAction.bind(null, f.ev, f.felev) };
  }
  const hianyzok = hianyzoAttasek(sorok);
  let tiltasOka: string | undefined;
  if (!felevBefejezodott(f, ma)) tiltasOka = 'A félév még nem ért véget.';
  else if (hianyzok.length > 0) tiltasOka = `Hiányzó minősítés: ${hianyzok.join(', ')}.`;
  return { muvelet: 'lezaras', action: lezarFelevAction.bind(null, f.ev, f.felev), tiltasOka, figyelmeztetes };
}

/** A félév állapota, az elkészült attasék száma (a szűrőktől függetlenül) és az életciklus-művelet. */
export function AllapotSav({
  felev,
  idoszak,
  sorok,
  torlendoAttasek,
  fuggoKeresDb,
  ma,
  felevUrl,
}: {
  felev: Felev;
  idoszak: IdoszakSor | null;
  /** A félév összes sora, szűrés nélkül: a lezárhatóság a teljes félévre vonatkozik. */
  sorok: readonly ErtekelesSor[];
  /** A lezáráskor törlődő, hiányos sorok attaséi magyar névsorban. */
  torlendoAttasek: readonly string[];
  /** A félévhez tartozó függő igazoláskérések: tájékoztatás, a lezárást nem akadályozzák. */
  fuggoKeresDb: number;
  ma: string;
  /** A nézet URL-je a megjelenített félévvel: a művelet után is ez a félév marad látható. */
  felevUrl: string;
}) {
  const { kesz, osszes } = osszesit(sorok);
  const figyelmeztetes =
    torlendoAttasek.length > 0 ? `Lezáráskor törlődik a hiányos értékelése: ${torlendoAttasek.join(', ')}.` : undefined;
  const gomb = felevGomb(felev, idoszak, sorok, ma, figyelmeztetes);
  const cimke = felevCimke(felev);
  return (
    <section
      aria-label="A félév állapota"
      className={`${KARTYA} flex flex-col items-start gap-4 px-5 py-4 @3xl:flex-row @3xl:items-center @3xl:justify-between`}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-[18px] leading-snug font-semibold tracking-[-.01em]">{cimke}</h2>
          <FelevAllapotPill statusz={idoszak?.statusz ?? null} />
        </div>
        {idoszak !== null && (
          <p className="text-[13px] text-muted-foreground">
            <span className="font-semibold text-foreground tabular-nums">
              {kesz} / {osszes}
            </span>{' '}
            értékelt attasé
            {idoszak.statusz === 'lezart' && idoszak.lezarvaAt !== null && (
              <>
                {' · '}Lezárta: {idoszak.lezartaNev ?? 'ismeretlen'}, {formatDatum(idoszak.lezarvaAt)}
              </>
            )}
          </p>
        )}
        {figyelmeztetes !== undefined && <p className={`mt-1 ${FIGYELMEZTETES}`}>{figyelmeztetes}</p>}
        {fuggoKeresDb > 0 && idoszak?.lezarvaAt === null && (
          <p className={`mt-1 ${FIGYELMEZTETES}`}>Ehhez a félévhez {fuggoKeresDb} igazolásra váró kérés tartozik.</p>
        )}
      </div>
      {gomb && <FelevMuveletGomb {...gomb} felev={cimke} felevUrl={felevUrl} />}
    </section>
  );
}
