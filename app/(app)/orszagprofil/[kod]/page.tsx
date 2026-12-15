import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AllapotBadge } from '../../../../components/orszagprofil/AllapotBadge';
import { AttaseLista } from '../components/AttaseLista';
import { BlokkNezet } from '../components/BlokkNezet';
import { KuldGomb } from '../../../../components/form/KuldGomb';
import { SzerkesztesGomb } from '../../../../components/orszagprofil/SzerkesztesGomb';
import { buttonVariants } from '../../../../components/ui/button';
import { Card } from '../../../../components/ui/card';
import { listOrszagAttasek } from '../../../../db/queries/attase-orszag';
import { getProfil, getUtolsoEv } from '../../../../db/queries/orszagprofil';
import { aktualisEv, formatDatumIdo } from '../../../../lib/datum';
import { orszagByKod } from '../../../../lib/orszagok';
import { canEditProfil } from '../../../../lib/orszagprofil-jog';
import { BLOKK_KULCSOK, profilAllapot, type BlokkKulcs } from '../../../../lib/orszagprofil-szotar';
import { requireSession } from '../../../../lib/session';
import { cn } from '../../../../lib/utils';
import { getValasztottEv } from '../../../../lib/valasztott-ev';
import { valasztEvAction } from '../../actions';

// Statikus cím az egyszerűség kedvéért; nincs szivárgási kockázat, minden bejelentkezett
// felhasználó minden profilt olvashat, és az országnév szótáradat.
export const metadata: Metadata = { title: 'Országprofil' };

/**
 * Országprofil olvasó nézet. Bárki olvashat bármely profilt; a nézett év a fejléc
 * ciklusválasztójáé (tet-ev cookie). Ha az évre nincs profil, üres adatlap – nincs visszaesés
 * a legfrissebb évre. Ismeretlen országkód 404. A Szerkesztés gomb a nézett évre visz, ha azt
 * a felhasználó szerkesztheti (admin: EV_MIN-től az aktuális évig), különben – attasé múltbeli
 * évnézetben – az aktuális évre vált és úgy nyitja a szerkesztőt („Szerkesztés (2026)").
 */
export default async function OrszagprofilPage({ params }: { params: Promise<{ kod: string }> }) {
  const session = await requireSession();
  const { kod } = await params;
  const orszag = orszagByKod(kod);
  if (!orszag) notFound();
  const most = aktualisEv();
  const ev = await getValasztottEv(most);
  const profil = getProfil(kod, ev);
  const attasek = listOrszagAttasek(kod);
  // A jelvény az évnézet szabályával (mint a térkép): a legnagyobb profil-év ≤ ev állapota az ev-hez
  // képest. Ha az évre van profil, az a legnagyobb; csak üres évnél kell külön lekérdezés.
  const utolsoEv = profil ? profil.ev : getUtolsoEv(kod, ev);
  const allapot = profilAllapot(utolsoEv, ev);
  // Korrelált generikus: a K köti össze a kulcsot és a blokk-típust (a map-ben unió lenne).
  const blokk = <K extends BlokkKulcs>(k: K) => <BlokkNezet key={k} kulcs={k} tartalom={profil?.blokkok[k] ?? null} />;

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      {/* Fejléc-kártya a térkép országpaneljének nyelvén: halvány színátmenetes fejrész (kód, állapot,
          nagy országnév, műveletek), alatta az attasék és a profil adatai. */}
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-start gap-4 border-b bg-[linear-gradient(160deg,var(--muted),var(--accent))] px-6 py-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span aria-hidden className="inline-grid h-6 min-w-[34px] place-items-center rounded-[7px] bg-card px-1.5 text-[11px] font-semibold tracking-[.04em] text-muted-foreground ring-1 ring-border">
                {kod}
              </span>
              <AllapotBadge allapot={allapot} ev={utolsoEv} />
            </div>
            <h2 className="mt-2 text-[28px] leading-tight font-semibold tracking-[-.02em] break-words">{orszag.nev}</h2>
            {profil && (
              <p className="mt-1 text-sm text-muted-foreground">
                {profil.ev}. évi profil · utoljára módosítva {formatDatumIdo(profil.updatedAt)}
                {profil.szerzo ? ` · ${profil.szerzo.nev}` : ''} · {profil.mentett.length}/{BLOKK_KULCSOK.length} blokk kitöltve
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/terkep?o=${kod}`} className={cn(buttonVariants({ variant: 'outline' }))}>Vissza a térképre</Link>
            <SzerkesztesGomb
              kod={kod}
              most={most}
              szerkeszthetEv={canEditProfil(session, kod, ev, most)}
              szerkeszthetMost={canEditProfil(session, kod, most, most)}
              action={valasztEvAction}
              felirat="Szerkesztés"
            />
          </div>
        </div>
        <div className="flex flex-col gap-4 px-6 py-5">
          <AttaseLista kod={kod} attasek={attasek} />
          {!profil && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-muted px-4 py-3">
              <p className="text-sm text-muted-foreground">
                Ehhez az évhez ({ev}) még nincs országprofil.
                {utolsoEv !== null && ` A legutóbbi mentett profil a ${utolsoEv}. évi.`}
              </p>
              {/* Nincs automatikus visszaesés a korábbi évre (a jelvény arra vonatkozik): a váltás a felhasználó döntése. */}
              {utolsoEv !== null && (
                <form action={valasztEvAction}>
                  <input type="hidden" name="ev" value={utolsoEv} />
                  <KuldGomb variant="outline">Ugrás a(z) {utolsoEv}. évi profilra</KuldGomb>
                </form>
              )}
            </div>
          )}
        </div>
      </Card>
      {BLOKK_KULCSOK.map(blokk)}
    </div>
  );
}
