import Link from 'next/link';
import { cn } from '../../../../lib/utils';
import { Gyuru } from './Gyuru';

// A térkép aljára lógó csempék (a design `.tiles` / `.tile`): gyűrű + „N/M” + felirat, mindegyik link a saját
// oldalára. Áttetsző, elmosott háttér a térkép fölött; keskeny ablakban a térkép alatt állnak.

export interface Csempe {
  kulcs: string;
  cimke: string;
  ertek: number;
  osszes: number;
  /** A gyűrű íve (a design csempénkénti színe). */
  szin: string;
  href: string;
}

export function Csempek({ csempek }: { csempek: readonly Csempe[] }) {
  return (
    <ul
      className={cn(
        'relative z-[2] mt-3 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 md:mx-[18px] md:-mt-[46px]',
        csempek.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
      )}
    >
      {csempek.map((c) => (
        <li key={c.kulcs}>
          <Link
            href={c.href}
            className="flex h-full items-center gap-3.5 rounded-2xl border border-[rgba(11,29,58,.08)] bg-card/85 px-4 py-3.5 text-foreground no-underline shadow-[0_18px_40px_-24px_rgba(11,29,58,.45)] backdrop-blur-[14px] transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[rgba(11,29,58,.2)] hover:text-foreground hover:no-underline motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-white/10 dark:bg-[rgba(17,36,70,.78)] dark:shadow-[0_18px_40px_-20px_rgba(0,0,0,.7)] dark:hover:border-white/25"
          >
            <Gyuru className="size-10 flex-none sm:size-[52px]" arany={c.osszes > 0 ? c.ertek / c.osszes : 0} meret={52} szin={c.szin} />
            <span className="flex min-w-0 flex-col">
              <b className="text-[22px] leading-[1.05] font-semibold tabular-nums sm:text-[26px]">
                {c.ertek}
                <small className="text-[14px] font-medium text-muted-foreground">/{c.osszes}</small>
              </b>
              <span className="text-[13px] leading-snug text-muted-foreground">{c.cimke}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
