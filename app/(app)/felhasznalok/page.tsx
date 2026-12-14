import type { Metadata } from 'next';
import { listFelhasznalok } from '../../../db/queries/felhasznalo';
import { orszagonkent, vezetoNelkuliOrszagok } from '../../../lib/attase-orszag';
import { requireAdmin } from '../../../lib/session';
import { FelhasznaloTabla } from './components/FelhasznaloTabla';
import { UjFelhasznaloDialog } from './components/UjFelhasznaloDialog';
import { VezetoFigyelmeztetes } from './components/VezetoFigyelmeztetes';

export const metadata: Metadata = { title: 'Felhasználók' };

export default async function FelhasznalokPage() {
  const me = await requireAdmin();
  const felhasznalok = listFelhasznalok();
  // Országonként a lefedő attasék (vezető-jelölő súgója, ★, figyelmeztetés): a listából, új lekérdezés nélkül.
  const orszagTagok = orszagonkent(felhasznalok);
  const hianyos = vezetoNelkuliOrszagok(orszagTagok);
  const aktiv = felhasznalok.filter((f) => !f.tiltott).length;
  return (
    <div className="flex max-w-6xl flex-col gap-6">
      {hianyos.length > 0 && <VezetoFigyelmeztetes orszagok={hianyos} />}
      <div className="min-w-0 overflow-hidden rounded-2xl bg-card text-card-foreground shadow-card ring-1 ring-border">
        <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
          <p className="text-[14px] text-muted-foreground">
            <span className="font-semibold text-foreground tabular-nums">{felhasznalok.length}</span> felhasználó ·{' '}
            <span className="tabular-nums">{aktiv}</span> aktív
          </p>
          <div className="ml-auto">
            <UjFelhasznaloDialog orszagTagok={orszagTagok} />
          </div>
        </div>
        <FelhasznaloTabla felhasznalok={felhasznalok} sajatId={me.userId} orszagTagok={orszagTagok} />
      </div>
    </div>
  );
}
