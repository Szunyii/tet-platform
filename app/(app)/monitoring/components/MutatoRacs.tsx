import type { MutatoKartya } from '../../../../lib/ertekeles-megjelenites';

/**
 * A szempont automatikus mutatói kártyákban. A hiányzó érték („–”) felolvasónak is mond valamit. A `korlat` a
 * mérés ismert korlátja (spec 5.4.), a kártyák alatt áll.
 */
export function MutatoRacs({ kartyak, korlat }: { kartyak: readonly MutatoKartya[]; korlat?: string | null }) {
  return (
    <>
      <dl className="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,100%),1fr))] gap-2">
        {kartyak.map((k) => (
          <div key={k.cimke} className="min-w-0 rounded-xl bg-muted px-3 py-2.5">
            <dt className="text-[12px] text-muted-foreground">{k.cimke}</dt>
            <dd>
              <span className="mt-0.5 block text-[18px] leading-tight font-semibold wrap-anywhere tabular-nums">
                {k.ertek === '–' ? (
                  <>
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">Nincs adat</span>
                  </>
                ) : (
                  k.ertek
                )}
              </span>
              <span className="mt-0.5 block text-[12px] text-muted-foreground">{k.megjegyzes}</span>
            </dd>
          </div>
        ))}
      </dl>
      {korlat && <p className="mt-2.5 text-[12.5px] text-muted-foreground">{korlat}</p>}
    </>
  );
}
