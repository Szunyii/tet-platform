import type { ReactNode } from 'react';
import type { MuveletAction } from '../../../../components/form/useMuveletForm';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import type { KorlevelTag, TicketDetail } from '../../../../db/queries/ticket';
import { formatDatum, formatNaptariDatum } from '../../../../lib/datum';
import { orszagNev } from '../../../../lib/orszagok';
import { lejartE, type TicketSzuro } from '../../../../lib/ticket-szotar';
import { cn } from '../../../../lib/utils';
import { KorlevelTagok } from './KorlevelTagok';
import { PrioJelzes, StatuszBadge, TipusBadge } from './TicketJelzesek';
import { TicketStatuszGombok } from './TicketStatuszGombok';

function Sor({ cimke, children }: { cimke: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-baseline gap-3 border-t py-2.5 first:border-t-0 first:pt-0">
      <dt className="text-[12.5px] text-muted-foreground">{cimke}</dt>
      <dd className="text-[13.5px]">{children}</dd>
    </div>
  );
}

export function TicketAdatlap({
  ticket,
  admin,
  ma,
  szuro,
  korlevel,
  lezarAction,
  ujranyitAction,
}: {
  ticket: TicketDetail;
  admin: boolean;
  /** Mai nap YYYY-MM-DD (Europe/Budapest). */
  ma: string;
  /** A lista aktuális szűrője (a körlevél-linkekhez). */
  szuro: TicketSzuro;
  /** A körlevél ticketjei – csak adminnál és csak körlevél-ticketnél, különben `null`. */
  korlevel: KorlevelTag[] | null;
  /**
   * A lezárás/újranyitás action-jei. Opcionális: ha a hívó a gombokat máshol (a beszélgetés
   * fejlécében) jeleníti meg, itt nem adja át, és az adatlapon nincs gombsáv.
   */
  lezarAction?: MuveletAction;
  ujranyitAction?: MuveletAction;
}) {
  const lejart = lejartE(ticket.hatarido, ticket.statusz, ma);
  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle role="heading" aria-level={3} className="text-[15px]">
          Ticket adatlap
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col">
          <Sor cimke="Típus">
            <TipusBadge tipus={ticket.tipus} />
          </Sor>
          <Sor cimke="Prioritás">
            <PrioJelzes prio={ticket.prio} />
          </Sor>
          <Sor cimke="Státusz">
            <StatuszBadge statusz={ticket.statusz} />
          </Sor>
          <Sor cimke="Határidő">
            {ticket.hatarido ? (
              <span className={cn('tabular-nums', lejart && 'font-semibold text-bad')}>
                {formatNaptariDatum(ticket.hatarido)}
                {lejart && ' (lejárt)'}
              </span>
            ) : (
              <span className="text-muted-foreground">nincs</span>
            )}
          </Sor>
          <Sor cimke="Érintett poszt">
            {orszagNev(ticket.orszag)} · {ticket.cimzettNev}
          </Sor>
          <Sor cimke="Nyitotta">
            {ticket.nyitoNev ?? <span className="text-muted-foreground">törölt felhasználó</span>} ·{' '}
            {formatDatum(ticket.createdAt)}
          </Sor>
          {ticket.lezarvaAt && <Sor cimke="Lezárva">{formatDatum(ticket.lezarvaAt)}</Sor>}
          {!admin && ticket.korlevelId && (
            <Sor cimke="Körlevél">A központ több attasénak is elküldte; a válaszodat csak a központ látja.</Sor>
          )}
        </dl>
        {admin && korlevel && korlevel.length > 0 && (
          <KorlevelTagok tagok={korlevel} aktivId={ticket.id} szuro={szuro} />
        )}
        {admin && lezarAction && ujranyitAction && (
          <div className="mt-4">
            <TicketStatuszGombok
              lezart={ticket.statusz === 'lezart'}
              targy={ticket.targy}
              lezarAction={lezarAction}
              ujranyitAction={ujranyitAction}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
