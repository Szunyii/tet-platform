import type { ReactNode } from 'react';
import type { Osszesito } from '../../../../lib/ertekeles-osszesites';
import { fokozatNev, type OsszFokozat } from '../../../../lib/ertekeles-szotar';
import { cn } from '../../../../lib/utils';
import { KARTYA } from './stilus';

const SAV_SORREND: readonly OsszFokozat[] = [4, 3, 2, 1];

/**
 * A megoszlás-sáv telített színei (a jelvények halvány párjai helyett, hogy a vékony sáv is jól látsszon). A
 * szöveg mellettük a sávon és a jelmagyarázatban áll, a szín csak kiegészítés.
 */
const SAV_SZIN: Record<OsszFokozat, string> = {
  4: 'bg-info',
  3: 'bg-ok',
  2: 'bg-highlight',
  1: 'bg-bad',
};

function Kartya({ cimke, className, children }: { cimke: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn(KARTYA, 'flex min-w-0 flex-col gap-2.5 px-5 py-[18px]', className)}>
      <dt className="text-[13px] font-medium text-muted-foreground">{cimke}</dt>
      <dd className="flex flex-col gap-2.5">{children}</dd>
    </div>
  );
}

function Szam({ children, utotag }: { children: ReactNode; utotag?: ReactNode }) {
  return (
    <span className="text-[34px] leading-none font-bold tracking-[-.02em] tabular-nums">
      {children}
      {utotag !== undefined && <small className="text-[16px] font-medium tracking-normal text-muted-foreground">{utotag}</small>}
    </span>
  );
}

/** Kör alakú haladásjelző (díszítés: a számot szövegként is kiírjuk). */
function Gyuru({ arany }: { arany: number }) {
  const meret = 64;
  const vastag = 7;
  const r = (meret - vastag) / 2;
  const kerulet = 2 * Math.PI * r;
  return (
    <svg width={meret} height={meret} viewBox={`0 0 ${meret} ${meret}`} aria-hidden="true" className="shrink-0 text-link">
      <circle cx={meret / 2} cy={meret / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.14} strokeWidth={vastag} />
      {arany > 0 && (
        <circle
          cx={meret / 2}
          cy={meret / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={vastag}
          strokeLinecap="round"
          strokeDasharray={`${kerulet * arany} ${kerulet}`}
          transform={`rotate(-90 ${meret / 2} ${meret / 2})`}
        />
      )}
    </svg>
  );
}

/** Az összminősítés megoszlása színezett sávon; a darabszámok felolvasónak és szín nélkül is elérhetők. */
function MegoszlasSav({ megoszlas }: { megoszlas: Osszesito['megoszlas'] }) {
  const tagok = SAV_SORREND.filter((f) => megoszlas[f] > 0);
  if (tagok.length === 0) {
    return (
      <>
        <div aria-hidden="true" className="h-2 rounded-full bg-foreground/10" />
        <p className="text-[13.5px] text-muted-foreground">Még nincs összminősítés.</p>
      </>
    );
  }
  const leiras = SAV_SORREND.map((f) => `${fokozatNev(f)}: ${megoszlas[f]}`).join(', ');
  return (
    <>
      <div role="img" aria-label={leiras} className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {tagok.map((f) => (
          <span key={f} style={{ flexGrow: megoszlas[f] }} className={cn('min-w-1.5 basis-0 rounded-full', SAV_SZIN[f])} />
        ))}
      </div>
      <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
        {tagok.map((f) => (
          <li key={f} className="flex items-center gap-1.5">
            <span className={cn('size-2.5 shrink-0 rounded-full', SAV_SZIN[f])} />
            {fokozatNev(f)}
            <span className="font-semibold text-foreground tabular-nums">{megoszlas[f]}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Az összesítő kártyák: a szűrt halmazra számolnak. */
export function OsszesitoKartyak({ osszesito }: { osszesito: Osszesito }) {
  const { kesz, osszes } = osszesito;
  const hatra = osszes - kesz;
  return (
    <dl className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
      <Kartya cimke="Értékelt attasék">
        <div className="flex items-center gap-4">
          <Gyuru arany={osszes === 0 ? 0 : kesz / osszes} />
          <Szam utotag={` / ${osszes}`}>{kesz}</Szam>
        </div>
        {osszes > 0 && (
          <p className="text-[13.5px] text-muted-foreground">
            {hatra === 0 ? 'Minden értékelés kész.' : `Még ${hatra} értékelés hiányos.`}
          </p>
        )}
      </Kartya>
      <Kartya cimke="Összminősítés megoszlása">
        <MegoszlasSav megoszlas={osszesito.megoszlas} />
      </Kartya>
      <Kartya cimke="Változás az előző félévhez képest" className="@2xl:col-span-2 @4xl:col-span-1">
        <dl className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <dt className="text-[13px] text-muted-foreground">Javult</dt>
            <dd>
              <Szam utotag=" fő">{osszesito.javult}</Szam>
            </dd>
          </div>
          <div className="flex flex-col gap-1.5">
            <dt className="text-[13px] text-muted-foreground">Romlott</dt>
            <dd>
              <Szam utotag=" fő">{osszesito.romlott}</Szam>
            </dd>
          </div>
        </dl>
      </Kartya>
    </dl>
  );
}
