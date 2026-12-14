import type { IparagDarab } from '../../../../lib/attekintes';
import { Kartya } from './Kartya';

// „Kiemelt iparágak” (a design `.stackbar` / `.ilist`): az országok száma az első kiemelt iparáguk szerint – ez
// színezi a térkép „Kiemelt iparág” mutatóját is (`AGAZAT_SZINEK`). A sáv díszítő, a számokat a lista írja ki.

export function IparagKartya({ iparagak }: { iparagak: readonly IparagDarab[] }) {
  return (
    <Kartya id="attekintes-iparagak" cim="Kiemelt iparágak" link={{ href: '/terkep', felirat: 'Térképen' }}>
      {iparagak.length === 0 ? (
        <p className="px-[22px] pt-1 pb-6 text-[14px] text-muted-foreground">A profilokban még nincs kiemelt iparág.</p>
      ) : (
        <div className="px-[22px] pt-2 pb-[22px]">
          <div className="flex h-3.5 gap-0.5 overflow-hidden rounded-full" aria-hidden>
            {iparagak.map((i) => (
              <i key={i.agazat} style={{ flex: i.db, background: i.szin }} />
            ))}
          </div>
          <ul className="mt-3.5 flex flex-col gap-1.5">
            {iparagak.map((i) => (
              <li key={i.agazat} className="flex items-baseline justify-between gap-4 text-[14px]">
                <span className="flex min-w-0 items-baseline gap-2">
                  <i aria-hidden className="size-[9px] flex-none translate-y-px rounded-[3px]" style={{ background: i.szin }} />
                  {i.agazat}
                </span>
                <b className="font-semibold tabular-nums">
                  {i.db}
                  <span className="sr-only"> ország</span>
                </b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Kartya>
  );
}
