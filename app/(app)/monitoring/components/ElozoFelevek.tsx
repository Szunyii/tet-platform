import type { ElozmenySor } from '../../../../db/queries/ertekeles';
import { felevKulcs } from '../../../../lib/ertekeles-idoszak';
import type { MunkalapFul } from '../../../../lib/ertekeles-osszesites';
import { FokozatCella, nemErtekeltE } from './IdosorMatrix';

/**
 * A szempont vagy az összminősítés fokozatai az attasé korábbi lezárt féléveiben, időrendben. Az a félév,
 * amelyből az attasét kihagyták, „Nem értékelt” felirat, nem fokozat.
 */
export function ElozoFelevek({ elozmeny, ful }: { elozmeny: readonly ElozmenySor[]; ful: MunkalapFul }) {
  if (elozmeny.length === 0) return <p className="text-[13px] text-muted-foreground">Nincs korábbi lezárt félév.</p>;
  return (
    <dl className="flex flex-wrap gap-1.5">
      {elozmeny.map((f) => (
        <div key={felevKulcs(f.felev)} className="min-w-[3.25rem] flex-1 text-center">
          <dt className="mb-1 text-[12px] text-muted-foreground tabular-nums">{felevKulcs(f.felev)}</dt>
          <dd>
            {nemErtekeltE(f) ? (
              <span className="inline-flex rounded-full bg-muted px-2 py-1 text-[12px] leading-none font-medium text-muted-foreground">
                Nem értékelt
              </span>
            ) : (
              <FokozatCella fokozat={ful === 'ossz' ? (f.osszFokozat ?? undefined) : f.fokozatok[ful]} />
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
