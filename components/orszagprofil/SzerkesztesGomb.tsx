import Link from 'next/link';
import { buttonVariants } from '../ui/button';
import { cn } from '../../lib/utils';
import { KuldGomb } from '../form/KuldGomb';

/**
 * Az országprofil szerkesztőjére vivő gomb a térkép panelén, a profil oldalon és a szerkesztő
 * NemSzerkeszthetoEv kártyáján.
 * Ha a nézett (választott) év szerkeszthető: sima link. Ha csak az aktuális év szerkeszthető
 * (attasé múltbeli évnézetben): form-gomb, amely a valasztEvAction-nel a ciklust az aktuális
 * évre állítja és a szerkesztőre irányít – a felirat jelzi az évet: „Szerkesztés (2026)".
 * A form-ág feliratára `feliratMost` adható meg külön (pl. a térkép-panelen a nézett év
 * állapotából adódó „Profil kitöltése" a form-ágon félrevezető lenne, hiszen az az aktuális
 * évet szerkeszti); ha nincs megadva, a `felirat` megy oda is.
 * Ha egyik sem szerkeszthető: nem renderel semmit. A jogot a hívó számolja (canEditProfil).
 * A `valtozat` csak megjelenés (alapból kitöltött; a térkép kivonatán másodlagos, `outline`).
 */
export function SzerkesztesGomb({
  kod, most, szerkeszthetEv, szerkeszthetMost, action, felirat, feliratMost, className, valtozat = 'default',
}: {
  kod: string;
  most: number;
  szerkeszthetEv: boolean;
  szerkeszthetMost: boolean;
  action: (formData: FormData) => Promise<void>;
  felirat: string;
  feliratMost?: string;
  className?: string;
  valtozat?: 'default' | 'outline';
}) {
  if (szerkeszthetEv) {
    return (
      <Link href={`/orszagprofil/${kod}/szerkesztes`} className={cn(buttonVariants({ variant: valtozat }), className)}>{felirat}</Link>
    );
  }
  if (!szerkeszthetMost) return null;
  return (
    <form action={action} className={className}>
      <input type="hidden" name="ev" value={most} />
      <input type="hidden" name="kod" value={kod} />
      <KuldGomb variant={valtozat}>{feliratMost ?? felirat} ({most})</KuldGomb>
    </form>
  );
}
