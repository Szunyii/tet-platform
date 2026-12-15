import Link from 'next/link';
import { buttonVariants } from '../../../../components/ui/button';
import { cn } from '../../../../lib/utils';
import { Koszones } from './Koszones';

// Az oldal teteje (a design `.hgrid`): nagy üdvözlés (h2 – a lap h1-e a fejlécsávé), alatta az összefoglaló
// mondat a teendők számával (a sürgős kiemelve), jobbra a gyors linkek.

interface Props {
  nev: string;
  teendoDb: number;
  surgosDb: number;
  /** A hálózat (vagy a saját országok) profiljairól szóló mondat. */
  profilMondat: string;
  linkek: readonly { href: string; felirat: string; kiemelt?: boolean }[];
}

export function Udvozles({ nev, teendoDb, surgosDb, profilMondat, linkek }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0">
        <h2 className="bg-linear-to-r from-[#0B1D3A] to-[#2F5BEA] bg-clip-text pb-[.06em] text-[clamp(34px,4.2vw,54px)] leading-[1.15] font-semibold tracking-[-.03em] text-transparent dark:from-white dark:to-[#C9D8F5]">
          <Koszones />{nev ? `, ${nev}` : ''}.
        </h2>
        <p className="mt-3 max-w-[60ch] text-[16px] text-foreground/80 sm:text-[18px]">
          {teendoDb > 0 ? (
            <>
              <b className="font-semibold text-foreground">{teendoDb} teendő</b> vár rád
              {surgosDb > 0 && (
                <>
                  , ebből <span className="font-semibold text-highlight-ink">{surgosDb} sürgős</span>
                </>
              )}
              .
            </>
          ) : (
            'Ma nincs nyitott teendőd.'
          )}{' '}
          {profilMondat}
        </p>
      </div>
      {linkek.length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          {linkek.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                buttonVariants({ variant: l.kiemelt ? 'default' : 'outline', size: 'lg' }),
                'h-[42px] px-4',
                l.kiemelt &&
                  'bg-highlight text-highlight-foreground shadow-[0_8px_20px_-10px_rgba(224,161,0,.7)] hover:bg-highlight/85 hover:text-highlight-foreground',
              )}
            >
              {l.felirat}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
