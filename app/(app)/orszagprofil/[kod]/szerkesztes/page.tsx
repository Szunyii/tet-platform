import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment, type ComponentType } from 'react';
import { buttonVariants } from '../../../../../components/ui/button';
import { Card } from '../../../../../components/ui/card';
import { getProfil } from '../../../../../db/queries/orszagprofil';
import { aktualisEv, formatDatumIdo } from '../../../../../lib/datum';
import { orszagByKod } from '../../../../../lib/orszagok';
import { canEditProfil } from '../../../../../lib/orszagprofil-jog';
import { BLOKK_KULCSOK, uresBlokk, type BlokkKulcs, type ProfilBlokkok } from '../../../../../lib/orszagprofil-szotar';
import { requireSession } from '../../../../../lib/session';
import { cn } from '../../../../../lib/utils';
import { getValasztottEv } from '../../../../../lib/valasztott-ev';
import { valasztEvAction } from '../../../actions';
import { mentBlokkAction } from '../../actions';
import type { BlokkMezokProps } from '../../components/BlokkForm';
import { NemSzerkeszthetoEv } from '../../components/NemSzerkeszthetoEv';
import { AlapadatokMezok } from '../../components/mezok/AlapadatokMezok';
import { KfiRendszerMezok } from '../../components/mezok/KfiRendszerMezok';
import { IntezmenyekMezok } from '../../components/mezok/IntezmenyekMezok';
import { VallalatiMezok } from '../../components/mezok/VallalatiMezok';
import { ProgramokMezok } from '../../components/mezok/ProgramokMezok';
import { RendezvenyekMezok } from '../../components/mezok/RendezvenyekMezok';
import { NemzetkoziKapcsolatokMezok } from '../../components/mezok/NemzetkoziKapcsolatokMezok';
import { MagyarKapcsolatokMezok } from '../../components/mezok/MagyarKapcsolatokMezok';
import { MagyarErtekelesMezok } from '../../components/mezok/MagyarErtekelesMezok';

export const metadata: Metadata = { title: 'Országprofil szerkesztése' };

/** Blokkonként a szerkesztő mező-komponense; a kimerítő kulcs-térkép miatt egy kihagyott blokk fordítási hiba. */
const MEZOK: { [K in BlokkKulcs]: ComponentType<BlokkMezokProps<ProfilBlokkok[K]>> } = {
  alapadatok: AlapadatokMezok,
  kfiRendszer: KfiRendszerMezok,
  intezmenyek: IntezmenyekMezok,
  vallalati: VallalatiMezok,
  programok: ProgramokMezok,
  rendezvenyek: RendezvenyekMezok,
  nemzetkoziKapcsolatok: NemzetkoziKapcsolatokMezok,
  magyarKapcsolatok: MagyarKapcsolatokMezok,
  magyarErtekeles: MagyarErtekelesMezok,
};

/**
 * Blokkonkénti szerkesztő. Az év a fejléc ciklusválasztójáé (tet-ev cookie). Admin: bármely
 * ország EV_MIN és az aktuális év között; attasé: csak az az ország, amelynek relációs vezetője,
 * és csak az aktuális év. Ha a választott év nem szerkeszthető, de az aktuális igen (attasé
 * múltbeli évvel – a fejléc ezt is felkínálja; január 1-je után is ide jut, ha a cookie még az
 * előző évet tartja), az űrlapok helyett a NemSzerkeszthetoEv kártya jelenik meg, nem 404:
 * a notFound() a Next 404-határán az útvonal változásáig beragadna, az évváltás pedig csak
 * cookie, így a visszaváltás után is 404 maradna. Ha az aktuális év sem szerkeszthető (nincs
 * jog az országhoz), 404 – ez a választott évtől független, ezért nem ragadhat be évváltáskor.
 */
export default async function SzerkesztesPage({ params }: { params: Promise<{ kod: string }> }) {
  const session = await requireSession();
  const { kod } = await params;
  const orszag = orszagByKod(kod);
  if (!orszag) notFound();
  const most = aktualisEv();
  const ev = await getValasztottEv(most);
  const szerkeszthet = canEditProfil(session, kod, ev, most);
  if (!szerkeszthet && !canEditProfil(session, kod, most, most)) notFound();

  // Fejléc-kártya az olvasó nézet nyelvén (halvány színátmenet, kód, nagy cím, művelet jobbra). A `leiras`
  // a szerkeszthető ágon a kártyába kerül, a NemSzerkeszthetoEv ágon nincs.
  const fejlec = (leiras?: string) => (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-start gap-4 bg-[linear-gradient(160deg,var(--muted),var(--accent))] px-6 py-5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span aria-hidden className="inline-grid h-6 min-w-[34px] place-items-center rounded-[7px] bg-card px-1.5 text-[11px] font-semibold tracking-[.04em] text-muted-foreground ring-1 ring-border">
              {kod}
            </span>
            <span className="rounded-full bg-card px-2.5 py-0.5 text-[12.5px] font-medium ring-1 ring-border">Év: {ev}</span>
          </div>
          <h2 className="mt-2 text-[26px] leading-tight font-semibold tracking-[-.02em] break-words">{orszag.nev} – profil szerkesztése</h2>
          {leiras && <p className="mt-1 text-sm text-muted-foreground">{leiras}</p>}
        </div>
        <Link href={`/orszagprofil/${kod}`} className={cn(buttonVariants({ variant: 'outline' }))}>
          Megtekintés
        </Link>
      </div>
    </Card>
  );

  if (!szerkeszthet) {
    return (
      <div className="flex max-w-4xl flex-col gap-6">
        {fejlec()}
        <NemSzerkeszthetoEv kod={kod} ev={ev} most={most} action={valasztEvAction} />
      </div>
    );
  }

  const profil = getProfil(kod, ev);
  const mentve = profil ? formatDatumIdo(profil.updatedAt) : null;
  // A profil sor közös updatedAt-ja csak a ténylegesen mentett blokkoknál jelenik meg.
  const m = (k: BlokkKulcs) => (profil?.mentett.includes(k) ? mentve : null);
  const b: Partial<ProfilBlokkok> = profil?.blokkok ?? {};
  const kozos = { kod, ev, action: mentBlokkAction };
  // Korrelált generikus: a K köti össze a kulcsot, a komponenst és a kezdőértéket (a map-ben unió lenne).
  const blokk = <K extends BlokkKulcs>(k: K) => {
    const Mezok: ComponentType<BlokkMezokProps<ProfilBlokkok[K]>> = MEZOK[k];
    return <Mezok key={k} {...kozos} initial={b[k] ?? uresBlokk(k)} mentve={m(k)} />;
  };

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      {fejlec('Minden blokk külön menthető; a mentett blokkok azonnal megjelennek a térképen és a profil oldalon.')}
      {/* key={ev}: az App Router a cookie-ból jövő évet nem veszi az állapot-kulcsba, így
          évváltásnál a 9 blokk kliens-állapota (a beírt, nem mentett értékek) különben
          átcsúszna a másik évre. */}
      <Fragment key={ev}>{BLOKK_KULCSOK.map(blokk)}</Fragment>
    </div>
  );
}
