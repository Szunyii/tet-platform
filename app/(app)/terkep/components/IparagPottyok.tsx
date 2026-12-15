import { AGAZAT_SZINEK, type Agazat } from '../../../../lib/orszagprofil-szotar';
import { cn } from '../../../../lib/utils';

/**
 * Az ország kiemelt iparágainak pöttysora (a prioritás sorrendjében): egy pötty iparáganként, a színe a
 * térképpel közös `AGAZAT_SZINEK`-ből (inline style, mint a csoportcím pötty). Kiválasztott iparágnál annak
 * pöttye nagyobb és kerettel kiemelt, a többi halvány. A felolvasó elől rejtett; a `title` az egérrel böngészőknek
 * olvashatóvá teszi a pöttyök jelentését, a felolvasó és a billentyűzet egyenértékese az adatlap (`ProfilKivonat`)
 * számozott iparág-listája. A sor `w-fit max-w-full overflow-hidden`: sok (akár 21) pötty se lógjon a név oszlopából
 * a posztfelirat vagy az összehasonlítás gombja alá, és a `title` csak a pöttyök fölött jelenjen meg, ne az üres
 * sorvégen; az 1 px-es `p-px` a pöttyök keretének (`ring-1`) helye, amit az `overflow-hidden` különben levágna.
 */
export function IparagPottyok({ iparagak, kiemelt }: { iparagak: readonly Agazat[]; kiemelt?: string }) {
  return (
    <span
      aria-hidden
      className="mt-px flex h-2.5 w-fit max-w-full items-center gap-1 overflow-hidden p-px"
      title={`Kiemelt iparágak: ${iparagak.map((i, n) => `${n + 1}. ${i}`).join(', ')}`}
    >
      {iparagak.map((i) => {
        const ez = kiemelt === i;
        return (
          <span
            key={i}
            className={cn(
              'shrink-0 rounded-full',
              ez ? 'size-2 ring-1 ring-foreground' : 'size-1.5 dark:ring-1 dark:ring-foreground/25',
              kiemelt && !ez && 'opacity-40',
            )}
            style={{ background: AGAZAT_SZINEK[i] }}
          />
        );
      })}
    </span>
  );
}
