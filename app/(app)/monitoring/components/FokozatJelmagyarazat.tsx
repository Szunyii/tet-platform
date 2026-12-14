import { FOKOZAT_OSZTALY, FOKOZATOK } from '../../../../lib/ertekeles-szotar';
import { cn } from '../../../../lib/utils';

/** A fokozatok rövid felirata, színe és teljes neve; a „–” a még nem minősített cella jele. */
export function FokozatJelmagyarazat() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-muted-foreground">
      <span aria-hidden="true">Minősítések:</span>
      <ul aria-label="Jelmagyarázat" className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
        {FOKOZATOK.map((f) => (
          <li key={f.ertek} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={cn(
                'inline-flex min-w-[3.5rem] shrink-0 justify-center rounded-full px-2 py-1 text-[12px] leading-none font-medium whitespace-nowrap',
                FOKOZAT_OSZTALY[f.ertek],
              )}
            >
              {f.rovid}
            </span>
            {f.nev}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-flex min-w-[1.5rem] justify-center font-medium">
            –
          </span>
          Nincs minősítve
        </li>
      </ul>
    </div>
  );
}
