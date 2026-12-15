import { attaseHely, vezetoJelzes, type OrszagAttase } from '../../../../lib/attase-orszag';
import { monogram } from '../../../../lib/nev';
import { hazaiE } from '../../../../lib/orszagok';
import { Badge } from '../../../../components/ui/badge';

/**
 * Az ország aktív attaséi a profil fejléce alatt, a `listOrszagAttasek` sorrendjében (vezető elöl):
 * név · hely, alatta halványan a részterület. A „Relációs vezető” jelzés csak több attasénál
 * látszik – egyszemélyes országban a vezetőség automatikus. A lista csak aktív attasékat
 * tartalmaz: ha egyikük sem vezető (nincs kijelölve, vagy a vezető tiltott), a profilt csak admin
 * szerkesztheti – erre figyelmeztet a lista utáni sor. Attasé nélkül egyetlen sor áll itt: a hazai
 * országnál (`hazaiE`) „Hazai profil – a központ tartja karban.”, másutt „Nincs aktív attasé.”.
 */
export function AttaseLista({ kod, attasek }: { kod: string; attasek: readonly OrszagAttase[] }) {
  if (attasek.length === 0) {
    return (
      <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
        {hazaiE(kod) ? 'Hazai profil – a központ tartja karban.' : 'Nincs aktív attasé.'}
      </p>
    );
  }
  const tobb = attasek.length > 1;
  const cim = tobb ? 'Attasék' : 'Attasé';
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p id="attase-lista-cim" className="text-[13px] font-medium text-muted-foreground">{cim}</p>
      {/* A design „TéT posztok” (a felületen „TéT attasék”) kártyái: monogramos avatar, félkövér név, alatta halványan a hely és a részterület. */}
      <ul aria-labelledby="attase-lista-cim" className="grid gap-2 sm:grid-cols-2">
        {attasek.map((a) => {
          const h = attaseHely(a, kod);
          return (
            <li key={a.userId} className="flex items-start gap-3 rounded-xl border border-border px-3 py-2.5">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-info-bg text-[12.5px] font-bold text-info">
                {monogram(a.nev)}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span>
                  <span className="font-semibold">{a.nev}</span>
                  {h && <span className="text-muted-foreground"> · {h}</span>}
                  {vezetoJelzes(attasek, a) && (
                    <Badge variant="outline" className="ml-2 border-transparent bg-lila-bg align-middle text-lila">Relációs vezető</Badge>
                  )}
                </span>
                {a.reszterulet && (
                  <span className="text-[12.5px] break-words whitespace-pre-wrap text-muted-foreground">{a.reszterulet}</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      {!attasek.some((a) => a.vezeto) && (
        <p className="rounded-xl bg-warn-bg px-4 py-2.5 text-warn">Nincs aktív relációs vezető – a profilt csak admin szerkesztheti.</p>
      )}
    </div>
  );
}
