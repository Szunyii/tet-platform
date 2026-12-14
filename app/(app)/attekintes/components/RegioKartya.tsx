import type { RegioCsoport } from '../../../../lib/attekintes';
import { Kartya } from './Kartya';

// „Hálózat régiónként” (a design `.regs` / `.reg`): az aktív attasék száma a székhelyük régiója szerint
// (`ORSZAG_REGIOK`), alatta a postok városai.

export function RegioKartya({ regiok }: { regiok: readonly RegioCsoport[] }) {
  return (
    <Kartya id="attekintes-regiok" cim="Hálózat régiónként">
      {regiok.length === 0 ? (
        <p className="px-[22px] pt-1 pb-6 text-[14px] text-muted-foreground">Nincs aktív attasé székhellyel.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 px-[22px] pt-2 pb-[22px]">
          {regiok.map((r) => (
            <li key={r.kulcs} className="flex flex-col gap-0.5 rounded-xl bg-muted p-3.5">
              <b className="text-[28px] leading-none font-semibold tabular-nums">
                {r.attaseDb}
                <span className="sr-only"> attasé</span>
              </b>
              <span className="text-[14px] font-semibold">{r.cimke}</span>
              <small className="text-[12.5px] leading-[1.4] text-muted-foreground">{r.helyek.join(' · ')}</small>
            </li>
          ))}
        </ul>
      )}
    </Kartya>
  );
}
