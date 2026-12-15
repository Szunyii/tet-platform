import type { UgyAdat } from '../../../../lib/tevekenyseg-allapot';
import { SZAKASZOK } from '../../../../lib/tevekenyseg-szotar';
import { cn } from '../../../../lib/utils';

type LancAllapot = 'elert' | 'jelenlegi' | 'kert' | 'hatravan';

/** A szakasz pöttye: az állapotot a szín mellett a jel (✓, ●, …) is mondja. */
const POTTY: Record<LancAllapot, string> = {
  elert: 'bg-ok text-ok-bg',
  jelenlegi: 'bg-ok text-ok-bg ring-4 ring-ok-bg',
  kert: 'bg-highlight text-highlight-foreground ring-4 ring-highlight/30',
  hatravan: 'border-2 border-input bg-card text-muted-foreground',
};

const FELIRAT: Record<LancAllapot, string> = {
  elert: 'text-foreground',
  jelenlegi: 'font-semibold text-foreground',
  kert: 'font-semibold text-foreground',
  hatravan: 'text-muted-foreground',
};

/** Az összekötő vonal a szakasz előtt: elért szakaszig folytonos, a kért szakasz felé szaggatott sárga. */
const VONAL: Record<LancAllapot, string> = {
  elert: 'border-solid border-ok',
  jelenlegi: 'border-solid border-ok',
  kert: 'border-dashed border-highlight',
  hatravan: 'border-dotted border-input',
};

const JEL: Record<LancAllapot, string> = { elert: '✓', jelenlegi: '●', kert: '…', hatravan: '' };

const FELOLVASO: Record<LancAllapot, string> = {
  elert: 'elért szakasz',
  jelenlegi: 'jelenlegi szakasz',
  kert: 'igazolásra vár',
  hatravan: 'még nem elért szakasz',
};

function lancAllapot(i: number, jelenlegi: number, kert: number): LancAllapot {
  if (i === kert) return 'kert';
  if (i === jelenlegi) return 'jelenlegi';
  return i < jelenlegi ? 'elert' : 'hatravan';
}

/** Az ügy négy szakasza sorban: az állapotot a szín mellett jel és felolvasó-szöveg is mondja. */
export function SzakaszLanc({ ugy }: { ugy: UgyAdat }) {
  const jelenlegi = SZAKASZOK.findIndex((s) => s.kulcs === ugy.szakasz);
  const kert = SZAKASZOK.findIndex((s) => s.kulcs === ugy.kertSzakasz);
  return (
    <ol aria-label="Az ügy szakaszai" className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
      {SZAKASZOK.map((s, i) => {
        const allapot = lancAllapot(i, jelenlegi, kert);
        return (
          <li key={s.kulcs} className="flex items-center gap-2.5 text-[13.5px]">
            {i > 0 && <span aria-hidden="true" className={cn('w-8 border-t-2 sm:w-10', VONAL[allapot])} />}
            <span className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-[18px] shrink-0 items-center justify-center rounded-full text-[10px] leading-none font-bold',
                  POTTY[allapot],
                )}
              >
                {allapot === 'jelenlegi' ? '' : JEL[allapot]}
              </span>
              <span className={FELIRAT[allapot]}>
                {s.cimke}
                {allapot === 'kert' && (
                  <span aria-hidden="true" className="ml-1 text-[11.5px] font-medium text-highlight-ink">
                    kért
                  </span>
                )}
              </span>
              <span className="sr-only"> ({FELOLVASO[allapot]})</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
