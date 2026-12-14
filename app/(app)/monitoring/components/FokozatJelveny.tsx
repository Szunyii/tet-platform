import { FOKOZAT_OSZTALY, fokozatNev, fokozatRovid, type Fokozat } from '../../../../lib/ertekeles-szotar';
import { cn } from '../../../../lib/utils';

/**
 * A fokozat színes jelvénye, a szín mellett mindig szöveggel. `rovid`: a hőtérkép cellája, a rövid felirattal
 * (a teljes név felolvasónak); enélkül a teljes nevet mutató címke.
 */
export function FokozatJelveny({ fokozat, rovid = false }: { fokozat: Fokozat; rovid?: boolean }) {
  if (rovid) {
    return (
      <span
        className={cn(
          'inline-flex min-w-[3.5rem] justify-center rounded-full px-2 py-1 text-center text-[12px] leading-none font-medium whitespace-nowrap',
          FOKOZAT_OSZTALY[fokozat],
        )}
      >
        <span aria-hidden="true">{fokozatRovid(fokozat)}</span>
        <span className="sr-only">{fokozatNev(fokozat)}</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2.5 py-0.5 text-[12.5px] font-medium whitespace-nowrap',
        FOKOZAT_OSZTALY[fokozat],
      )}
    >
      {fokozatNev(fokozat)}
    </span>
  );
}

/**
 * A szempont minősítése: a fokozat jelvénye, vagy ha még nincs, a „Nincs minősítve” felirat. Keskeny helyen a
 * jelvény tördelhető, hogy ne lógjon ki.
 */
export function MinositesJelveny({ fokozat }: { fokozat: Fokozat | undefined }) {
  if (fokozat === undefined) return <span className="text-[12.5px] font-normal text-muted-foreground">Nincs minősítve</span>;
  return (
    <span className="inline-block max-w-full [&>span]:whitespace-normal">
      <FokozatJelveny fokozat={fokozat} />
    </span>
  );
}
