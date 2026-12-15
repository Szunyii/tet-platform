import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '../../../../components/ui/button';
import { teendoOsszeg, type Teendo } from '../../../../lib/attekintes';
import { cn } from '../../../../lib/utils';
import { Kartya } from './Kartya';
import { TeendoTag } from './TeendoTag';

// A „Teendők” kártya (a design `.todo-card` / `.task`): soronként címke, cím (link a teendő oldalára), egy sor
// magyarázat és egy gomb – szintén link, mutáló művelet (server action) itt nincs, a döntés a teendő oldalán
// történik. A sürgős sor sárgás keretet és hátteret kap. A számláló a `Teendo.db`-k összege, ugyanaz, mint az
// üdvözlés mondatáé.

export function TeendokKartya({ teendok, osszesHref }: { teendok: readonly Teendo[]; osszesHref: string }) {
  const { osszes } = teendoOsszeg(teendok);
  return (
    <Kartya id="attekintes-teendok" cim="Teendők" szamlalo={osszes} link={{ href: osszesHref, felirat: 'Összes' }}>
      {teendok.length === 0 ? (
        <div className="flex items-center gap-3 px-[22px] pt-2 pb-6 text-[14px] text-muted-foreground">
          <span className="flex size-9 items-center justify-center rounded-xl bg-ok-bg text-ok" aria-hidden>
            <CircleCheck className="size-5" />
          </span>
          Nincs nyitott teendőd.
        </div>
      ) : (
        <ul className="flex flex-col gap-2 px-2.5 pt-1 pb-2.5">
          {teendok.map((t) => (
            <li
              key={t.kulcs}
              className={cn(
                'flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-xl border px-[18px] py-4',
                t.surgos
                  ? 'border-[color-mix(in_oklab,var(--highlight)_60%,transparent)] bg-warn-bg/40 ring-[3px] ring-highlight/20'
                  : 'border-border bg-muted/40',
              )}
            >
              <div className="min-w-0 flex-1 basis-[22rem]">
                <TeendoTag tag={t.tag} surgos={t.surgos} />
                <h3 className="mt-1.5 mb-0.5 text-[16px] leading-snug font-semibold">
                  <Link href={t.href} className="text-foreground">{t.cim}</Link>
                </h3>
                <p className="max-w-[70ch] text-[14px] text-muted-foreground">{t.leiras}</p>
              </div>
              <Link
                href={t.gomb.href}
                className={cn(buttonVariants({ variant: t.surgos ? 'default' : 'outline' }), 'h-[38px] px-4')}
              >
                {t.gomb.felirat}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Kartya>
  );
}
