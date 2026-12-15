import { FileTextIcon } from 'lucide-react';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RiportForm } from '../../../components/riport/RiportForm';
import { listSajatRiportok } from '../../../db/queries/riport';
import { orszagNev } from '../../../lib/orszagok';
import { requireSession } from '../../../lib/session';
import { createRiportAction } from './actions';
import { KORABBI_LIMIT, KorabbiBejegyzesek } from './components/KorabbiBejegyzesek';

export const metadata: Metadata = { title: 'Új bejegyzés' };

export default async function UjRiportPage() {
  const session = await requireSession();
  if (session.orszagok.length === 0) {
    if (session.role === 'admin') {
      return (
        <UresKartya cim="Adminként nem adhatsz be bejegyzést.">
          Bejegyzést TéT poszthoz rendelt attasé fiók adhat be.
        </UresKartya>
      );
    }
    return (
      <UresKartya cim="A fiókodhoz nincs ország rendelve.">
        Bejegyzést csak TéT poszthoz rendelt fiókkal lehet beadni. Kérd az admint, hogy állítsa be az országot.
      </UresKartya>
    );
  }
  // A választható országok a session sorrendjében (székhely elöl), magyar névvel.
  const orszagok = session.orszagok.map((o) => ({ kod: o.kod, nev: orszagNev(o.kod) }));
  const korabbi = listSajatRiportok(session.userId, KORABBI_LIMIT);
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-muted-foreground">
        {orszagok.length === 1 ? (
          <>
            A bejegyzés a(z) <span className="font-medium text-foreground">{orszagok[0].nev}</span> poszthoz kerül, a te
            neveddel.
          </>
        ) : (
          'A bejegyzés a lent választott országhoz kerül, a te neveddel.'
        )}
      </p>
      {/* items-start: a panel nem nyúlik a form magasságára, így tud ragadni (sticky). */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,48rem)_minmax(15rem,18rem)]">
        <RiportForm mode="create" action={createRiportAction} orszagok={orszagok.length > 1 ? orszagok : undefined} />
        {/* Az ország akkor is kell, ha a beadó ma már egy országos, de a bejegyzései több országról szólnak. */}
        <KorabbiBejegyzesek
          sorok={korabbi.sorok}
          osszes={korabbi.osszes}
          tobbOrszag={orszagok.length > 1 || new Set(korabbi.sorok.map((r) => r.orszag)).size > 1}
        />
      </div>
    </div>
  );
}

/** Tájékoztató kártya a design üres állapotának nyelvén: ikon halvány körben, cím, rövid szöveg. */
function UresKartya({ cim, children }: { cim: string; children: ReactNode }) {
  return (
    <div className="flex max-w-3xl flex-col items-center gap-3 rounded-2xl bg-card px-6 py-12 text-center shadow-card ring-1 ring-border">
      <span className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground" aria-hidden>
        <FileTextIcon className="size-7" />
      </span>
      <h2 className="text-lg font-semibold">{cim}</h2>
      <p className="max-w-[46ch] text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
