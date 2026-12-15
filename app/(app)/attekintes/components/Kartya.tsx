import Link from 'next/link';
import { cn } from '../../../../lib/utils';

// A kezdőlap kártyái: `<section>` a design `.card` + `.ch` fejlécével (h2 19 px, mellette opcionális számláló-pill,
// jobbra opcionális „… →” link). A shadcn Card div-je helyett saját váz, hogy a szakasz neve (aria-labelledby) a
// címsor legyen.

interface Props {
  id: string;
  cim: string;
  /** A cím melletti sárga számláló (pl. a teendők száma). */
  szamlalo?: number;
  link?: { href: string; felirat: string };
  className?: string;
  children: React.ReactNode;
}

export function Kartya({ id, cim, szamlalo, link, className, children }: Props) {
  return (
    <section
      aria-labelledby={id}
      className={cn('flex flex-col rounded-2xl bg-card text-card-foreground shadow-card ring-1 ring-border', className)}
    >
      <header className="flex items-baseline gap-3 px-[22px] pt-5 pb-2">
        <h2 id={id} className="text-[19px] leading-snug font-semibold tracking-[-.01em]">{cim}</h2>
        {szamlalo !== undefined && (
          <span className="rounded-full bg-highlight px-[9px] py-px text-[12.5px] font-bold text-highlight-foreground tabular-nums">
            <span className="sr-only">: </span>
            {szamlalo}
          </span>
        )}
        {link && (
          <Link href={link.href} className="ml-auto text-[14px] font-medium">
            {link.felirat} <span aria-hidden>→</span>
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}
