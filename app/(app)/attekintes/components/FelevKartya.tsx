import type { FelevAllas } from '../../../../lib/attekintes';
import { cn } from '../../../../lib/utils';
import { Gyuru } from './Gyuru';
import { Kartya } from './Kartya';

// „A félév” kártya (a design `.sem` / `.bigring` / `.miles`): a naptári félév végéig hátralévő napok nagy
// gyűrűben (az ív a félév eltelt része), alatta a mérföldkövek: kész (zöld pötty), most esedékes (sárga, kiemelt
// sor), nyitott (üres kör).

export type MerfoldkoAllapot = 'kesz' | 'most' | 'nyitott';

export interface Merfoldko {
  kulcs: string;
  cimke: string;
  ertek: string;
  allapot: MerfoldkoAllapot;
}

const ALLAPOT_FELIRAT: Record<MerfoldkoAllapot, string> = { kesz: 'kész', most: 'esedékes', nyitott: 'nyitott' };

export function FelevKartya({ allas, merfoldkovek }: { allas: FelevAllas; merfoldkovek: readonly Merfoldko[] }) {
  const { felev, hatra, eltelt } = allas;
  return (
    <Kartya id="attekintes-felev" cim="A félév">
      <div className="flex flex-col items-center gap-[18px] px-[22px] pt-3 pb-6">
        <p className="sr-only">
          {felev.ev}/{felev.felev}. félév: {hatra === 0 ? 'ma az utolsó nap' : `${hatra} nap van hátra`}.
        </p>
        <div className="relative size-32 text-foreground sm:size-[168px]" aria-hidden>
          <Gyuru
            className="size-full"
            arany={eltelt}
            meret={168}
            vastagsag={12}
            szin="url(#attekintes-felev-gradiens)"
            defs={
              <linearGradient id="attekintes-felev-gradiens" x1="0" x2="1">
                <stop offset="0" stopColor="#5B82EE" />
                <stop offset="1" stopColor="#8FB6FF" />
              </linearGradient>
            }
          />
          <span className="absolute inset-0 flex flex-col items-center justify-center text-[13px] text-muted-foreground">
            <b className="text-[34px] leading-none font-semibold tracking-[-.02em] text-foreground tabular-nums sm:text-[44px]">
              {hatra}
            </b>
            {hatra === 0 ? 'utolsó nap' : 'nap van hátra'}
          </span>
        </div>
        <ol className="flex w-full flex-col gap-0.5">
          {merfoldkovek.map((m) => (
            <li
              key={m.kulcs}
              className={cn(
                'grid grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-[14px]',
                m.allapot === 'most' && 'bg-warn-bg/50',
              )}
            >
              <i
                aria-hidden
                className={cn(
                  'size-2.5 rounded-full',
                  m.allapot === 'kesz' && 'bg-ok',
                  m.allapot === 'most' && 'bg-highlight',
                  m.allapot === 'nyitott' && 'shadow-[inset_0_0_0_2px_var(--muted-foreground)]',
                )}
              />
              <span>
                {m.cimke}
                <span className="sr-only"> ({ALLAPOT_FELIRAT[m.allapot]})</span>
              </span>
              <small className="text-[12.5px] text-muted-foreground tabular-nums">{m.ertek}</small>
            </li>
          ))}
        </ol>
      </div>
    </Kartya>
  );
}
