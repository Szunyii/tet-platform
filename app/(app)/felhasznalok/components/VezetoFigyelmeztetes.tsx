import { TriangleAlertIcon } from 'lucide-react';
import type { HianyosOrszag } from '../../../../lib/attase-orszag';
import { orszagNev } from '../../../../lib/orszagok';

/** A vezető nélküli (vagy tiltott vezetőjű) országok a felhasználó-tábla fölött. */
export function VezetoFigyelmeztetes({ orszagok }: { orszagok: readonly HianyosOrszag[] }) {
  return (
    <section
      aria-labelledby="vezeto-figyelmeztetes-cim"
      className="flex gap-3 rounded-xl border border-[color-mix(in_oklab,var(--highlight)_60%,transparent)] bg-warn-bg/40 px-4 py-3.5 text-[14px] text-foreground"
    >
      <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-highlight-ink" />
      <div className="min-w-0">
        <h2 id="vezeto-figyelmeztetes-cim" className="font-semibold text-highlight-ink">
          Relációs vezető nélküli országok
        </h2>
        <ul className="mt-1 list-disc pl-5">
          {orszagok.map((o) => (
            <li key={o.kod}>
              {orszagNev(o.kod)} ({o.aktivDb} aktív attasé){o.vezetoTiltott ? ' – a vezető tiltott' : ''}
            </li>
          ))}
        </ul>
        <p className="mt-1 text-muted-foreground">
          Jelöld ki a vezetőt valamelyik attasé szerkesztésében; addig a profilt csak admin szerkesztheti.
        </p>
      </div>
    </section>
  );
}
