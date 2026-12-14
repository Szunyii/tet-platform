import { Users } from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { monogram } from '../../../../lib/nev';
import { PRIORITASOK, STATUSZOK, TIPUSOK, type PrioKulcs, type StatuszKulcs, type TipusKulcs } from '../../../../lib/ticket-szotar';
import { cn } from '../../../../lib/utils';

// A színek itt, nem a szótárban: a ticket-szótár framework-mentes, Tailwind-osztályt nem tárol (a riport-kategóriák
// színe ezzel szemben a szótárban van, Tailwind-osztályként: `KATEGORIAK[].szin`). Csak a téma szemantikus
// állapotszín-párjai, hogy sötét témában is olvasható maradjon.
const STATUSZ_SZIN: Record<StatuszKulcs, string> = {
  nyitott: 'bg-info-bg text-info',
  valaszra_var: 'bg-warn-bg text-warn',
  folyamatban: 'bg-ok-bg text-ok',
  lezart: 'bg-muted text-muted-foreground',
};

export function StatuszBadge({ statusz }: { statusz: StatuszKulcs }) {
  return <Badge className={cn('border-transparent', STATUSZ_SZIN[statusz])}>{STATUSZOK[statusz]}</Badge>;
}

export function TipusBadge({ tipus }: { tipus: TipusKulcs }) {
  return <Badge variant="secondary">{TIPUSOK[tipus]}</Badge>;
}

const PRIO_SZOVEG: Record<PrioKulcs, string> = {
  magas: 'text-highlight-ink font-semibold',
  kozepes: 'text-foreground',
  alacsony: 'text-muted-foreground',
};

/** Prioritás szövegként, színnel (adatlap). */
export function PrioJelzes({ prio }: { prio: PrioKulcs }) {
  return <span className={PRIO_SZOVEG[prio]}>{PRIORITASOK[prio]}</span>;
}

const PRIO_PILL: Record<PrioKulcs, string> = {
  magas: 'bg-highlight text-highlight-foreground',
  kozepes: 'bg-secondary text-secondary-foreground',
  alacsony: 'bg-muted text-muted-foreground',
};

/**
 * Prioritás pill-ként (lista, beszélgetés fejléce). A látható szöveg „Magas” stb., a felolvasó
 * „Magas prioritás”-t hall, hogy a jelvény önmagában is értelmes legyen.
 */
export function PrioBadge({ prio, className }: { prio: PrioKulcs; className?: string }) {
  return (
    <Badge className={cn('border-transparent', PRIO_PILL[prio], className)}>
      {PRIORITASOK[prio]}
      <span className="sr-only"> prioritás</span>
    </Badge>
  );
}

/** Monogram-kör az üzenetbuborékhoz. A saját üzenetnél a kiemelő sárga, a másik félnél halványkék. */
export function Monogram({ nev, sajat }: { nev: string; sajat: boolean }) {
  const betuk = monogram(nev) || '?';
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-[30px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
        sajat ? 'bg-highlight text-highlight-foreground' : 'bg-info-bg text-info',
      )}
    >
      {betuk}
    </span>
  );
}

/**
 * Nagy (40 px-es) avatar a listában és a beszélgetés fejlécében: körlevélnél csoport-ikon, különben
 * a megadott monogram-szöveg. Díszítő elem (`aria-hidden`): a név a mellette álló szövegben szerepel.
 */
export function TicketAvatar({ felirat, csoport = false }: { felirat: string; csoport?: boolean }) {
  return (
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-info-bg text-[13px] font-semibold text-info"
    >
      {csoport ? <Users className="size-[18px]" /> : felirat}
    </span>
  );
}
