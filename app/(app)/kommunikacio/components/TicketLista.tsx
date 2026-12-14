import Link from 'next/link';
import { Card } from '../../../../components/ui/card';
import type { TicketListItem } from '../../../../db/queries/ticket';
import { formatNaptariDatum, IDOZONA } from '../../../../lib/datum';
import { monogram } from '../../../../lib/nev';
import { orszagNev } from '../../../../lib/orszagok';
import { lejartE, listaUrl, SZURO_KULCSOK, SZUROK, type TicketSzuro } from '../../../../lib/ticket-szotar';
import { cn } from '../../../../lib/utils';
import { PrioBadge, StatuszBadge, TicketAvatar, TipusBadge } from './TicketJelzesek';

// A sor jobb felső sarkának rövid dátuma (az utolsó tevékenység napja), pl. „dec. 3.”.
const ROVID_DATUM = new Intl.DateTimeFormat('hu-HU', { timeZone: IDOZONA, month: 'short', day: 'numeric' });

export function TicketLista({
  sorok,
  kivalasztottId,
  szuro,
  admin,
  ma,
  darabok,
}: {
  sorok: TicketListItem[];
  kivalasztottId: string | null;
  szuro: TicketSzuro;
  admin: boolean;
  /** Mai nap YYYY-MM-DD (Europe/Budapest), a lejárt határidő jelzéséhez. */
  ma: string;
  /** Szűrőnként a ticketek száma (a szegmentált szűrő darabszám-pilljeihez); hiányában nincs pill. */
  darabok?: Partial<Record<TicketSzuro, number>>;
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-0 py-0">
      <div className="border-b p-3">
        <nav aria-label="Szűrő" className="flex flex-wrap gap-[3px] rounded-[9px] bg-muted p-[3px]">
          {SZURO_KULCSOK.map((k) => {
            const aktiv = k === szuro;
            const darab = darabok?.[k];
            return (
              <Link
                key={k}
                href={listaUrl(k, kivalasztottId ?? undefined)}
                aria-current={aktiv ? 'true' : undefined}
                className={cn(
                  'inline-flex h-[34px] flex-auto items-center justify-center gap-1.5 rounded-[7px] px-2.5 text-[13px] whitespace-nowrap no-underline outline-none transition-colors hover:no-underline focus-visible:ring-2 focus-visible:ring-ring',
                  aktiv
                    ? 'bg-primary font-semibold text-primary-foreground shadow-sm hover:text-primary-foreground'
                    : 'font-medium text-foreground hover:bg-card hover:text-foreground',
                )}
              >
                {SZUROK[k]}
                {darab !== undefined && (
                  <span
                    aria-hidden
                    className={cn(
                      'min-w-[22px] rounded-full px-1.5 text-center text-[11.5px] leading-5 font-semibold tabular-nums',
                      aktiv
                        ? 'bg-primary-foreground/15 text-primary-foreground'
                        : k === 'magas' && darab > 0
                          ? 'bg-highlight text-highlight-foreground'
                          : 'text-muted-foreground',
                    )}
                  >
                    {darab}
                  </span>
                )}
                {darab !== undefined && <span className="sr-only">{` (${darab} ticket)`}</span>}
              </Link>
            );
          })}
        </nav>
      </div>
      {sorok.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">
          {szuro === 'mind'
            ? 'Még nincs ticket.'
            : szuro === 'aktiv'
              ? 'Nincs aktív ticket.'
              : 'Nincs aktív, magas prioritású ticket.'}
        </p>
      ) : (
        <ul className="relative flex max-h-[68vh] flex-col gap-0.5 overflow-auto p-1.5">
          {sorok.map((t) => {
            const aktiv = t.id === kivalasztottId;
            const lejart = lejartE(t.hatarido, t.statusz, ma);
            const korlevel = admin && Boolean(t.korlevelId);
            return (
              <li key={t.id}>
                <Link
                  href={listaUrl(szuro, t.id)}
                  aria-current={aktiv ? 'page' : undefined}
                  className={cn(
                    // A teljes sor a link, ezért nem link-stílusú: a globális `a` szabály (globals.css
                    // @layer base) kék színét és hover-aláhúzását utility-vel írjuk felül – az
                    // affordancia a sor kiemelése, nem az aláhúzott szöveg.
                    'grid grid-cols-[40px_minmax(0,1fr)] items-start gap-3 rounded-xl p-3 text-foreground no-underline outline-none hover:bg-muted/60 hover:text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                    aktiv && 'bg-accent shadow-[inset_3px_0_0_var(--link)] hover:bg-accent',
                  )}
                >
                  {/* Adminnál a címzett monogramja (körlevélnél csoport-ikon), attasénál a küldő központé. */}
                  <TicketAvatar felirat={admin ? monogram(t.cimzettNev) || '?' : 'NIÜ'} csoport={korlevel} />
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className={cn(
                          'line-clamp-2 text-[14.5px] leading-[1.3]',
                          t.olvasatlan ? 'font-bold' : 'font-semibold',
                        )}
                        title={t.targy}
                      >
                        {t.olvasatlan && (
                          <>
                            <span
                              aria-hidden
                              className="mr-1.5 inline-block size-2 -translate-y-px rounded-full bg-link align-middle"
                            />
                            <span className="sr-only">Olvasatlan: </span>
                          </>
                        )}
                        {t.targy}
                      </p>
                      <time
                        dateTime={t.updatedAt.toISOString()}
                        className="shrink-0 text-xs whitespace-nowrap text-muted-foreground"
                      >
                        <span className="sr-only">Utolsó módosítás: </span>
                        {ROVID_DATUM.format(t.updatedAt)}
                      </time>
                    </div>
                    <p className="truncate text-[13px] text-muted-foreground">
                      {korlevel && 'Körlevél · '}
                      {admin && `${orszagNev(t.orszag)} · ${t.cimzettNev} · `}
                      {t.uzenetSzam} üzenet
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatuszBadge statusz={t.statusz} />
                      <TipusBadge tipus={t.tipus} />
                      <PrioBadge prio={t.prio} />
                      {t.hatarido && (
                        <span
                          className={cn(
                            'text-xs whitespace-nowrap tabular-nums',
                            lejart ? 'font-semibold text-bad' : 'text-muted-foreground',
                          )}
                        >
                          {lejart ? 'Lejárt határidő: ' : 'Határidő: '}
                          {formatNaptariDatum(t.hatarido)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
