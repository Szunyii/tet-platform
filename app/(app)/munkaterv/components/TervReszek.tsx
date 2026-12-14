import { CalendarRangeIcon } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import type { TervNezet } from '../../../../db/queries/munkaterv';
import { formatDatum } from '../../../../lib/datum';
import { CEL_ALLAPOTOK, TERV_STATUSZ_CIMKE, type CelAllapot, type TervStatusz } from '../../../../lib/munkaterv-szotar';
import { cn } from '../../../../lib/utils';

const JELVENY = 'inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 text-[12.5px] font-medium wrap-anywhere';

/** A fehér kártya: a lap blokkjai (célok, attasék, műveletek) ebben állnak. */
export const KARTYA = 'min-w-0 overflow-hidden rounded-2xl bg-card text-card-foreground shadow-card ring-1 ring-border';

/** A kártya fejlécének címe (`h3`): a design 17–19 px-es, félkövér kártyacíme. */
export const KARTYA_CIM = 'text-[17px] leading-snug font-semibold';

/** A lap szintű gomb keskeny ablakban több sorba törik, hogy ne szélesítse a lapot. */
export const TORDELHETO_GOMB = 'h-auto min-h-7 max-w-full py-1 wrap-anywhere whitespace-normal';

const STATUSZ_OSZTALY: Record<TervStatusz, string> = {
  piszkozat: 'bg-muted text-muted-foreground',
  jovahagyasra_var: 'bg-warn-bg text-warn',
  visszakuldott: 'bg-bad-bg text-bad',
  jovahagyott: 'bg-ok-bg text-ok',
};

/** A jel a szín mellett szöveg nélkül is megkülönbözteti az állapotokat. */
const STATUSZ_JEL: Record<TervStatusz, string> = {
  piszkozat: '–',
  jovahagyasra_var: '…',
  visszakuldott: '↩',
  jovahagyott: '✓',
};

const CEL_OSZTALY: Record<CelAllapot, string> = {
  folyamatban: 'bg-muted text-muted-foreground',
  teljesult: 'bg-ok-bg text-ok',
  reszben: 'bg-warn-bg text-warn',
  elmaradt: 'bg-bad-bg text-bad',
};

const CEL_JEL: Record<CelAllapot, string> = {
  folyamatban: '…',
  teljesult: '✓',
  reszben: '◐',
  elmaradt: '✕',
};

/** A terv állapota; `null`: az attasé még nem kezdte el a tervet. */
export function TervStatuszJelveny({ statusz }: { statusz: TervStatusz | null }) {
  if (statusz === null) return <span className={cn(JELVENY, 'border border-dashed border-input bg-muted text-muted-foreground')}>Nincs terv</span>;
  return (
    <span className={cn(JELVENY, STATUSZ_OSZTALY[statusz])}>
      <span aria-hidden="true">{STATUSZ_JEL[statusz]}</span>
      {TERV_STATUSZ_CIMKE[statusz]}
    </span>
  );
}

export function CelAllapotJelveny({ allapot }: { allapot: CelAllapot }) {
  return (
    <span className={cn(JELVENY, CEL_OSZTALY[allapot])}>
      <span aria-hidden="true">{CEL_JEL[allapot]}</span>
      {CEL_ALLAPOTOK.find((a) => a.kulcs === allapot)?.cimke ?? allapot}
    </span>
  );
}

/** Az évtől függő hiány tájékoztató kártyája: a 404 az évváltás után is beragadna. */
export function Tajekoztato({ children }: { children: ReactNode }) {
  return (
    <div className={cn(KARTYA, 'p-5')}>
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <CalendarRangeIcon className="size-6" />
        </span>
        {children}
      </div>
    </div>
  );
}

/**
 * A széles táblázat saját görgetődoboza: billentyűzettel is fókuszálható, hogy nyilakkal görgethető legyen akkor is,
 * ha a sorokban nincs fókuszálható elem. A görgetést ez a doboz végzi, a shadcn `Table` saját konténere helyett.
 */
export function TablaDoboz({
  cimke,
  ref,
  keret = true,
  children,
}: {
  cimke: string;
  ref?: Ref<HTMLDivElement>;
  /** `false`: a doboz egy kártyán belül áll, saját keret és háttér nélkül. */
  keret?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={ref}
      role="region"
      aria-label={cimke}
      tabIndex={0}
      className={cn(
        // A kártya `overflow-hidden`-jét a görgetés felülírja: a kártya osztályai előre kerülnek.
        keret && KARTYA,
        'relative overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset [&>[data-slot=table-container]]:overflow-visible',
        // A design sorai (`py-3`); a szélső cellák a kártya belső margójához igazodnak.
        '[&_td]:py-3 [&_td:first-child]:pl-5 [&_td:last-child]:pr-5 [&_th:first-child]:pl-5 [&_th:last-child]:pr-5',
      )}
    >
      {children}
    </div>
  );
}

function Kiemeles({ cim, tipus, children }: { cim: string; tipus: 'vissza' | 'figyelem'; children: ReactNode }) {
  return (
    <div
      className={cn(
        'rounded-xl border px-4 py-3 text-[13.5px] text-foreground',
        tipus === 'vissza'
          ? 'border-[color-mix(in_oklab,var(--bad)_35%,transparent)] bg-bad-bg'
          : 'border-[color-mix(in_oklab,var(--highlight)_60%,transparent)] bg-warn-bg/40',
      )}
    >
      <p className={cn('font-semibold wrap-anywhere', tipus === 'vissza' ? 'text-bad' : 'text-highlight-ink')}>{cim}</p>
      <p className="mt-0.5 wrap-anywhere whitespace-pre-line">{children}</p>
    </div>
  );
}

/** A központ megjegyzése és a nyitott módosítási kérés, kiemelve; mindkét szerepkör ugyanezt látja. */
export function TervUzenetek({ terv }: { terv: TervNezet }) {
  return (
    <>
      {terv.statusz === 'visszakuldott' && terv.megjegyzes && (
        <Kiemeles cim="A központ visszaküldte a tervet" tipus="vissza">
          {terv.megjegyzes}
        </Kiemeles>
      )}
      {terv.statusz === 'jovahagyott' && terv.megjegyzes && (
        <Kiemeles cim="A központ elutasította a módosítási kérést" tipus="figyelem">
          {terv.megjegyzes}
        </Kiemeles>
      )}
      {terv.modositasiKerelem && (
        <Kiemeles cim="Nyitott módosítási kérés" tipus="figyelem">
          {terv.modositasiKerelem}
        </Kiemeles>
      )}
    </>
  );
}

/** A terv fejléce: cím, alcím, állapot; a jóváhagyás adatai az alcím alatt. */
export function TervFejlec({
  cim,
  alcim,
  terv,
  jobbra,
}: {
  cim: string;
  alcim: string;
  terv: TervNezet | null;
  jobbra?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
      <div className="min-w-0">
        <h2
          id="terv-cim"
          tabIndex={-1}
          className="w-fit max-w-full rounded-sm text-[19px] leading-snug font-semibold wrap-anywhere outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {cim}
        </h2>
        <p className="mt-0.5 text-[13px] wrap-anywhere text-muted-foreground">{alcim}</p>
        {terv?.jovahagytaNev && terv.jovahagyvaAt && (
          <p className="text-[13px] text-muted-foreground">
            Jóváhagyta: {terv.jovahagytaNev}, {formatDatum(terv.jovahagyvaAt)}
          </p>
        )}
      </div>
      <div className="ml-auto flex max-w-full min-w-0 flex-wrap items-center gap-2">
        {terv && <TervStatuszJelveny statusz={terv.statusz} />}
        {jobbra}
      </div>
    </div>
  );
}
