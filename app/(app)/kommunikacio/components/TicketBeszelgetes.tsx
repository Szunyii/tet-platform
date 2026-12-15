import { Fragment, type ReactNode } from 'react';
import type { FormAction } from '../../../../components/form/useMuveletForm';
import { Card } from '../../../../components/ui/card';
import type { TicketDetail } from '../../../../db/queries/ticket';
import { formatDatum, IDOZONA, naptariNap } from '../../../../lib/datum';
import { monogram } from '../../../../lib/nev';
import { orszagNev } from '../../../../lib/orszagok';
import type { UzenetSzerep } from '../../../../lib/ticket-szotar';
import { cn } from '../../../../lib/utils';
import { Monogram, PrioBadge, StatuszBadge, TicketAvatar } from './TicketJelzesek';
import { UzenetLista } from './UzenetLista';
import { UzenetUrlap } from './UzenetUrlap';

const SZEREP_CIMKE: Record<UzenetSzerep, string> = { admin: 'TTM', attase: 'TéT attasé' };

// A nap-elválasztó („2026. november 19., csütörtök”) és a buborék fölötti időpont („09:52”) – Europe/Budapest.
const NAP_FELIRAT = new Intl.DateTimeFormat('hu-HU', {
  timeZone: IDOZONA,
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
});
const ORA_PERC = new Intl.DateTimeFormat('hu-HU', { timeZone: IDOZONA, hour: '2-digit', minute: '2-digit' });

export function TicketBeszelgetes({
  ticket,
  nezoSzerep,
  nezoNev,
  kuldesAction,
  muveletek,
  korlevel = false,
}: {
  ticket: TicketDetail;
  nezoSzerep: UzenetSzerep;
  nezoNev: string;
  kuldesAction: FormAction;
  /** A fejléc jobb oldalán megjelenő műveletek (pl. lezárás/újranyitás – csak adminnál). */
  muveletek?: ReactNode;
  /** Körlevél-ticket-e (a fejléc avatarja ilyenkor csoport-ikon) – csak adminnál. */
  korlevel?: boolean;
}) {
  const lezart = ticket.statusz === 'lezart';
  const admin = nezoSzerep === 'admin';
  return (
    <Card className="flex min-w-0 flex-col gap-0 py-0">
      <header className="flex flex-wrap items-center gap-3.5 border-b px-5 py-4">
        <TicketAvatar felirat={admin ? monogram(ticket.cimzettNev) || '?' : 'TTM'} csoport={korlevel} />
        <div className="min-w-[12rem] flex-1">
          <h2 className="text-[18px] leading-snug font-semibold tracking-[-.01em] break-words">{ticket.targy}</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {ticket.cimzettNev} · {orszagNev(ticket.orszag)} · {ticket.uzenetek.length} üzenet · nyitva{' '}
            {formatDatum(ticket.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {ticket.prio === 'magas' && <PrioBadge prio={ticket.prio} />}
          <StatuszBadge statusz={ticket.statusz} />
          {muveletek}
        </div>
      </header>
      <UzenetLista ticketId={ticket.id} darab={ticket.uzenetek.length}>
        {ticket.uzenetek.map((u, i) => {
          const sajat = u.szerzoSzerep === nezoSzerep;
          const nap = naptariNap(u.createdAt);
          const ujNap = i === 0 || naptariNap(ticket.uzenetek[i - 1].createdAt) !== nap;
          return (
            <Fragment key={u.id}>
              {ujNap && (
                // Csak vizuális elválasztó: a felolvasó a napot az üzenet időbélyegében kapja, így a lista
                // elemszáma az üzenetek száma marad.
                <li aria-hidden="true" className="my-1 flex justify-center">
                  <span className="rounded-full border bg-card px-3 py-[3px] text-xs text-muted-foreground">
                    {NAP_FELIRAT.format(u.createdAt)}
                  </span>
                </li>
              )}
              <li
                className={cn(
                  'flex max-w-[min(80%,560px)] items-end gap-2.5',
                  sajat && 'flex-row-reverse self-end',
                )}
              >
                <Monogram nev={u.szerzoNev} sajat={sajat} />
                <div className={cn('flex min-w-0 flex-col gap-1', sajat && 'items-end')}>
                  <p className="px-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{u.szerzoNev}</span> · {SZEREP_CIMKE[u.szerzoSzerep]} ·{' '}
                    <time dateTime={u.createdAt.toISOString()} className="tabular-nums whitespace-nowrap">
                      <span className="sr-only">{NAP_FELIRAT.format(u.createdAt)}, </span>
                      {ORA_PERC.format(u.createdAt)}
                    </time>
                  </p>
                  <p
                    className={cn(
                      'px-3.5 py-2.5 text-[14.5px] leading-normal break-words whitespace-pre-wrap',
                      sajat
                        ? 'rounded-[16px_16px_4px_16px] bg-primary text-primary-foreground'
                        : 'rounded-[16px_16px_16px_4px] border bg-card text-card-foreground',
                    )}
                  >
                    {u.szoveg}
                  </p>
                </div>
              </li>
            </Fragment>
          );
        })}
      </UzenetLista>
      {lezart ? (
        <p className="border-t px-5 py-4 text-center text-sm text-muted-foreground" role="status">
          {/* A formatDatum kimenete ponttal végződik („2026. 09. 09."), ezért dátum esetén nem teszünk ki még egyet. */}
          A ticket lezárva{ticket.lezarvaAt ? ` ${formatDatum(ticket.lezarvaAt)}` : '.'} Lezárt ticketbe nem lehet írni.
        </p>
      ) : (
        // A `key` a ticketváltáskor újra mountolja az űrlapot: a vázlat és az esetleges
        // hibaüzenet nem szivárog át a következő beszélgetésbe.
        <UzenetUrlap key={ticket.id} action={kuldesAction} kuldoNev={nezoNev} />
      )}
    </Card>
  );
}
