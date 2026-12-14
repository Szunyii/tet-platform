'use client';

import { CalendarRangeIcon, CheckIcon, PlusIcon } from 'lucide-react';
import { unstable_rethrow } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { useNyitas } from '../../../../components/form/useNyitas';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../../components/ui/alert-dialog';
import { Button } from '../../../../components/ui/button';
import type { KozpontiCelSor } from '../../../../db/queries/munkaterv';
import { formatDatum } from '../../../../lib/datum';
import { szempontByKulcs } from '../../../../lib/ertekeles-szotar';
import { cn } from '../../../../lib/utils';
import { kozzeteszAction, torolKozpontiCelAction } from '../actions';
import { HATOKOR_OPCIOK, KozpontiCelDialog } from './KozpontiCelDialog';
import { KARTYA, KARTYA_CIM, TORDELHETO_GOMB } from './TervReszek';

const hatokorCimke = (h: KozpontiCelSor['hatokor']) => HATOKOR_OPCIOK.find((o) => o.kulcs === h)?.cimke ?? h;

function CelSorElem({
  cel,
  sorszam,
  szerkesztheto,
  ev,
  onTorolve,
}: {
  cel: KozpontiCelSor;
  /** Megjelenítés: a cél sorszáma a listában (01, 02…). */
  sorszam: number;
  szerkesztheto: boolean;
  ev: number;
  onTorolve: () => void;
}) {
  const modositas = useNyitas();
  const [torlesNyitva, setTorlesNyitva] = useState(false);
  const [pending, startTransition] = useTransition();

  function torol() {
    startTransition(async () => {
      try {
        const res = await torolKozpontiCelAction(cel.id);
        if (res.ok) {
          toast.success('Központi cél törölve.');
          onTorolve();
        } else toast.error(res.errors?.form ?? 'A törlés nem sikerült.');
      } catch (err) {
        unstable_rethrow(err);
        toast.error('A törlés nem sikerült.');
      } finally {
        setTorlesNyitva(false);
      }
    });
  }

  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-xl border border-border bg-muted px-4 py-3.5 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto] sm:items-center">
      <span aria-hidden="true" className="font-mono text-[18px] font-bold text-link tabular-nums sm:text-[20px]">
        {String(sorszam).padStart(2, '0')}
      </span>
      <div className="min-w-0">
        <p className="text-[14.5px] leading-snug font-semibold wrap-anywhere">{cel.megnevezes}</p>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">
          {hatokorCimke(cel.hatokor)} · {szempontByKulcs(cel.szempont).rovid}
        </p>
        <p className="mt-1 text-[13px] wrap-anywhere">{cel.merce}</p>
      </div>
      {szerkesztheto && (
        <div className="col-start-2 flex flex-wrap gap-1 sm:col-start-3 sm:justify-end">
          <Button type="button" variant="outline" size="sm" className={TORDELHETO_GOMB} onClick={modositas.nyit} aria-label={`Módosítás: ${cel.megnevezes}`}>
            Módosítás
          </Button>
          <Button type="button" variant="outline" size="sm" className={TORDELHETO_GOMB} onClick={() => setTorlesNyitva(true)} aria-label={`Törlés: ${cel.megnevezes}`}>
            Törlés
          </Button>
        </div>
      )}
      {modositas.kulcs > 0 && (
        <KozpontiCelDialog key={modositas.kulcs} ev={ev} cel={cel} open={modositas.open} onOpenChange={modositas.setOpen} />
      )}
      <AlertDialog
        open={torlesNyitva}
        onOpenChange={(next, details) => {
          // Futó törlés közben nem záródhat: a művelet nem szakítható meg.
          if (!next && pending) {
            details.cancel();
            return;
          }
          setTorlesNyitva(next);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>A központi cél törlése</AlertDialogTitle>
            <AlertDialogDescription>„{cel.megnevezes}” véglegesen törlődik.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Mégse</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={pending} onClick={torol}>
              {pending ? 'Törlés…' : 'Törlés'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}

/** Az év központi céljai: közzétételig szerkeszthetők, utána csak olvashatók. */
export function KozpontiCelok({
  ev,
  celok,
  kozzetetel,
  tervezheto,
}: {
  ev: number;
  celok: readonly KozpontiCelSor[];
  kozzetetel: { kozzeteveAt: Date; kozzetetteNev: string } | null;
  /** A folyó vagy a következő év: csak ezekre vehetők fel és tehetők közzé célok. */
  tervezheto: boolean;
}) {
  const uj = useNyitas();
  const [megerositesNyitva, setMegerositesNyitva] = useState(false);
  const [hiba, setHiba] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const cim = useRef<HTMLHeadingElement>(null);
  const szerkesztheto = tervezheto && kozzetetel === null;

  // A törölt sorral és a közzététellel a fókuszt tartó gomb is eltűnik: az ablak bezáródása után a címre kerül.
  const fokuszACimre = () => window.setTimeout(() => cim.current?.focus(), 250);

  function kozzetesz() {
    setHiba(null);
    startTransition(async () => {
      try {
        const res = await kozzeteszAction(ev);
        if (res.ok) {
          toast.success('A központi célok közzétéve.');
          fokuszACimre();
        } else setHiba(res.errors?.form ?? 'A közzététel nem sikerült.');
      } catch (err) {
        unstable_rethrow(err);
        setHiba('A művelet nem futott le. Ellenőrizd a kapcsolatot, és próbáld újra.');
      } finally {
        setMegerositesNyitva(false);
      }
    });
  }

  return (
    <section aria-labelledby="kozponti-celok-cim" className={KARTYA}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 px-5 pt-5">
        <h3
          id="kozponti-celok-cim"
          ref={cim}
          tabIndex={-1}
          className={cn(KARTYA_CIM, 'max-w-full rounded-sm wrap-anywhere outline-none focus-visible:ring-3 focus-visible:ring-ring/50')}
        >
          Központi célok · {ev}
        </h3>
        {kozzetetel ? (
          <span className="rounded-full bg-ok-bg px-2.5 py-0.5 text-[12.5px] font-medium text-ok">Közzétéve</span>
        ) : tervezheto ? (
          <span className="rounded-full border border-input px-2.5 py-0.5 text-[12.5px] font-medium text-muted-foreground">Vázlat</span>
        ) : (
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-[12.5px] font-medium text-muted-foreground">Lezárult</span>
        )}
      </div>

      <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
        {celok.length === 0 ? (
          <div className="flex items-center gap-3.5 rounded-xl border border-dashed border-border p-4">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
              <CalendarRangeIcon className="size-6" />
            </span>
            <p className="text-[14.5px] font-semibold">Erre az évre még nincs központi cél.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {celok.map((c, i) => (
              <CelSorElem key={c.id} cel={c} sorszam={i + 1} ev={ev} szerkesztheto={szerkesztheto} onTorolve={fokuszACimre} />
            ))}
          </ul>
        )}

        {szerkesztheto && (
          <div>
            <Button type="button" variant="outline" className={TORDELHETO_GOMB} onClick={uj.nyit}>
              <PlusIcon aria-hidden="true" />
              Új cél
            </Button>
          </div>
        )}

        {kozzetetel && (
          <p className="flex items-start gap-2 text-[13.5px] text-ok">
            <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Közzétéve: {formatDatum(kozzetetel.kozzeteveAt)}, {kozzetetel.kozzetetteNev}. A célok már csak olvashatók.
            </span>
          </p>
        )}
      </div>

      {!kozzetetel && (
        <div className="flex flex-col gap-2 border-t border-border bg-muted px-5 py-4 text-[13.5px] text-muted-foreground">
          {!tervezheto ? (
            <p>Ez az év lezárult, a központi célok már nem módosíthatók.</p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="max-w-[52ch]">Közzététel után az attasék elkezdhetik a tervüket, a célok pedig már nem módosíthatók.</p>
              <Button type="button" className={TORDELHETO_GOMB} disabled={pending} onClick={() => setMegerositesNyitva(true)}>
                Közzététel
              </Button>
            </div>
          )}
          {hiba && (
            <p role="alert" className="wrap-anywhere text-destructive">
              {hiba}
            </p>
          )}
        </div>
      )}
      {kozzetetel && hiba && (
        <p role="alert" className="border-t border-border px-5 py-3 text-[13.5px] wrap-anywhere text-destructive">
          {hiba}
        </p>
      )}

      {uj.kulcs > 0 && <KozpontiCelDialog key={uj.kulcs} ev={ev} open={uj.open} onOpenChange={uj.setOpen} />}

      <AlertDialog
        open={megerositesNyitva}
        onOpenChange={(next, details) => {
          // Futó közzététel közben nem záródhat: a művelet nem szakítható meg.
          if (!next && pending) {
            details.cancel();
            return;
          }
          setMegerositesNyitva(next);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>A(z) {ev}. évi központi célok közzététele</AlertDialogTitle>
            <AlertDialogDescription>
              A közzététel nem vonható vissza: a célok ezután nem módosíthatók, és az attasék elkezdhetik a tervüket.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Mégse</AlertDialogCancel>
            <AlertDialogAction disabled={pending} onClick={kozzetesz}>
              {pending ? 'Közzététel…' : 'Közzététel'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
