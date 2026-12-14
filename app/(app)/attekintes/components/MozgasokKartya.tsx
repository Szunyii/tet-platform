import Link from 'next/link';
import type { Mozgas, MozgasTonus } from '../../../../db/queries/attekintes';
import { eredmenyUrl, relativNap } from '../../../../lib/attekintes';
import { naptariNap } from '../../../../lib/datum';
import { munkatervUrl } from '../../../../lib/munkaterv-szuro';
import { tipusCimke, type EsemenyTipus } from '../../../../lib/tevekenyseg-szotar';
import { tevekenysegUrl } from '../../../../lib/tevekenyseg-szuro';
import { listaUrl } from '../../../../lib/ticket-szotar';
import { cn } from '../../../../lib/utils';
import { Kartya } from './Kartya';

// „Legutóbbi mozgások” (a design `.feed`): a néző láthatósága szerint válogatott legutóbbi események
// (`legutobbiMozgasok`), pöttyel a fajtájuk szerint; minden sor link az esemény oldalára.

const ESEMENY: Record<EsemenyTipus, { ige: string; tonus: MozgasTonus }> = {
  letrehozas: { ige: 'új ügyet rögzített', tonus: 'info' },
  szakaszvaltas: { ige: 'szakaszt váltott', tonus: 'info' },
  igazolas_keres: { ige: 'igazolást kért', tonus: 'warn' },
  igazolas: { ige: 'igazolta', tonus: 'ok' },
  visszakuldes: { ige: 'visszaküldte', tonus: 'bad' },
  igazolas_visszavonas: { ige: 'visszavonta az igazolást', tonus: 'bad' },
  megszakitas: { ige: 'megszakította', tonus: 'bad' },
  ujrainditas: { ige: 'újraindította', tonus: 'info' },
};

const POTTY: Record<MozgasTonus, string> = {
  warn: 'bg-highlight',
  ok: 'bg-ok',
  bad: 'bg-bad',
  msg: 'bg-chart-4',
  info: 'bg-link',
};

function sor(m: Mozgas): { tonus: MozgasTonus; href: string; szoveg: string } {
  switch (m.fajta) {
    case 'uzenet':
      return { tonus: 'msg', href: listaUrl('mind', m.ticketId), szoveg: `üzenete: ${m.targy}` };
    case 'jelentes':
      return { tonus: 'info', href: `/jelentesek/${encodeURIComponent(m.riportId)}`, szoveg: `jelentést adott be: ${m.targy}` };
    case 'esemeny':
      return { tonus: ESEMENY[m.tipus].tonus, href: eredmenyUrl(m.eredmenyId), szoveg: `${ESEMENY[m.tipus].ige}: ${m.megnevezes}` };
    case 'tevekenyseg':
      return {
        tonus: 'info',
        href: tevekenysegUrl({ ful: 'tevekenysegek' }),
        szoveg: `· ${tipusCimke(m.tipus).toLowerCase()}: ${m.megnevezes}`,
      };
    case 'kozzetetel':
      return { tonus: 'ok', href: munkatervUrl(m.ev), szoveg: `közzétette a ${m.ev}. évi központi célokat` };
  }
}

export function MozgasokKartya({ mozgasok, ma }: { mozgasok: readonly Mozgas[]; ma: string }) {
  return (
    <Kartya id="attekintes-mozgasok" cim="Legutóbbi mozgások">
      {mozgasok.length === 0 ? (
        <p className="px-[22px] pt-1 pb-6 text-[14px] text-muted-foreground">Még nincs rögzített mozgás.</p>
      ) : (
        <ul className="px-[22px] pt-1 pb-[18px]">
          {mozgasok.map((m) => {
            const s = sor(m);
            return (
              <li
                key={`${m.fajta}-${m.id}`}
                className="grid grid-cols-[12px_minmax(0,1fr)] items-baseline gap-x-2.5 gap-y-0.5 border-border py-2.5 text-[14px] not-first:border-t sm:grid-cols-[12px_minmax(0,1fr)_auto]"
              >
                <i aria-hidden className={cn('mt-[7px] block size-2 self-start rounded-full', POTTY[s.tonus])} />
                <Link href={s.href} className="text-foreground">
                  <b className="font-semibold">{m.szerzoNev}</b> {s.szoveg}
                </Link>
                <time
                  dateTime={m.ido.toISOString()}
                  className="col-start-2 text-[12.5px] whitespace-nowrap text-muted-foreground sm:col-start-3"
                >
                  {relativNap(naptariNap(m.ido), ma)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </Kartya>
  );
}
