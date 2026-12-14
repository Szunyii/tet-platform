import Link from 'next/link';
import { NINCS_TEVEKENYSEGI_ADAT } from '../../../../lib/ertekeles-megjelenites';
import type { MunkatervMutato } from '../../../../lib/ertekeles-mutatok';
import { SZEMPONTOK } from '../../../../lib/ertekeles-szotar';
import { CEL_ALLAPOTOK, type CelAllapot } from '../../../../lib/munkaterv-szotar';
import { cn } from '../../../../lib/utils';
import { KARTYA, KIS_CIM, LINK } from './stilus';

const DARAB: Record<CelAllapot, 'folyamatbanDb' | 'teljesultDb' | 'reszbenDb' | 'elmaradtDb'> = {
  folyamatban: 'folyamatbanDb',
  teljesult: 'teljesultDb',
  reszben: 'reszbenDb',
  elmaradt: 'elmaradtDb',
};

const allapotCimke = (k: CelAllapot) => CEL_ALLAPOTOK.find((a) => a.kulcs === k)?.cimke ?? k;
// A rögzített pillanatkép a szótár későbbi változását is túléli: ismeretlen kulcsnál a nyers érték látszik.
const szempontNev = (k: string) => SZEMPONTOK.find((s) => s.kulcs === k)?.nev ?? k;

/**
 * A félév évének éves munkaterve az adatlapon és a munkalapon. `munkaterv`: hiányzik, ha a félévhez nincs bővített
 * adat; `null`, ha nincs jóváhagyott terv; különben a pillanatkép (nyitott félévben az élő állapot). Tájékoztató adat,
 * fokozat nem számolódik belőle. `ujLapon`: a munkalapon a link új lapon nyílik, hogy a be nem mentett szöveg ne vesszen el.
 */
export function MunkatervKartya({
  munkaterv,
  attaseId,
  ujLapon = false,
}: {
  munkaterv: MunkatervMutato | null | undefined;
  attaseId: string;
  ujLapon?: boolean;
}) {
  return (
    <section aria-labelledby="munkaterv-kartya-cim" className={`min-w-0 ${KARTYA} px-5 py-[18px] text-[13.5px]`}>
      <h3 id="munkaterv-kartya-cim" className={`mb-2 ${KIS_CIM}`}>
        Éves munkaterv{munkaterv ? ` (${munkaterv.ev})` : ''}
      </h3>
      {munkaterv === undefined ? (
        <p className="text-muted-foreground">{NINCS_TEVEKENYSEGI_ADAT}</p>
      ) : munkaterv === null ? (
        <p className="text-muted-foreground">Nincs jóváhagyott munkaterv.</p>
      ) : (
        <>
          <p className="text-[17px] font-semibold tabular-nums">
            {munkaterv.teljesultDb} / {munkaterv.celDb} cél teljesült
          </p>
          <dl className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[12.5px] text-muted-foreground">
            {CEL_ALLAPOTOK.map((a) => (
              <div key={a.kulcs} className="flex gap-1">
                <dt>{a.cimke}:</dt>
                <dd className="font-medium text-foreground tabular-nums">{munkaterv[DARAB[a.kulcs]]}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-3 border-t border-border">
            {munkaterv.celok.map((c, i) => (
              <li key={i} className="border-b border-border py-2 last:border-b-0">
                <span className="block font-medium wrap-anywhere">{c.megnevezes}</span>
                <span className="mt-0.5 block text-[12.5px] text-muted-foreground wrap-anywhere">
                  {szempontNev(c.szempont)} · <span className="font-medium text-foreground">{allapotCimke(c.allapot)}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link
            href={`/munkaterv/${encodeURIComponent(attaseId)}?ev=${munkaterv.ev}`}
            target={ujLapon ? '_blank' : undefined}
            rel={ujLapon ? 'noopener' : undefined}
            className={cn(LINK, 'mt-2 inline-block')}
          >
            A {munkaterv.ev}. évi terv megnyitása
            {ujLapon && <span className="sr-only"> (új lapon nyílik)</span>}
          </Link>
        </>
      )}
    </section>
  );
}
