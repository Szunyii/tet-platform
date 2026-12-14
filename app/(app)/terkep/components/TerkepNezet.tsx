'use client';

import { Check, GitCompareArrows } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useApp } from '../../../../components/app-shell/AppContext';
import { SzerkesztesGomb } from '../../../../components/orszagprofil/SzerkesztesGomb';
import { Button } from '../../../../components/ui/button';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { elsoVezetettKod } from '../../../../lib/attase-orszag';
import { HAZAI_KOD } from '../../../../lib/orszagok';
import { canEditProfil } from '../../../../lib/orszagprofil-jog';
import { cn } from '../../../../lib/utils';
import {
  csoportok as szamolCsoportok, jeloltek, rangsor as szamolRangsor, szamlaloSzoveg, tartomany as szamolTartomany,
} from '../../../../lib/terkep-mutatok';
import { OrszagLista } from './OrszagLista';
import { OsszehasonlitasCsik } from './OsszehasonlitasCsik';
import { OsszehasonlitasPanel } from './OsszehasonlitasPanel';
import { ProfilKivonat, type SzerkesztesGombFn } from './ProfilKivonat';
import { useTerkepAllapot } from './useTerkepAllapot';
import { VilagTerkep } from './VilagTerkep';

export function TerkepNezet({
  adatok, ev, most, kezdoKod, valasztEvAction,
}: {
  adatok: TerkepOrszag[];
  /** A választott (nézett) év. */
  ev: number;
  /** Az aktuális év (a nem szerkeszthető évnézetből ide vált a SzerkesztesGomb). */
  most: number;
  kezdoKod: string | null;
  valasztEvAction: (formData: FormData) => Promise<void>;
}) {
  // A session a contextből: a jog-számítás (canEditProfil) és a „Saját országprofil" gomb is ebből dolgozik.
  // A gomb az első vezetett országra visz (a székhely előnyben); nem vezető attasénál nincs gomb.
  const { user } = useApp();
  const sajatKod = user.role === 'attase' ? elsoVezetettKod(user.orszagok) : null;
  const allapot = useTerkepAllapot(adatok, kezdoKod);
  const { mutato, iparag, vs } = allapot;

  // A rangsor/csoportok a szűrt halmazon, a tartomány (színskála) szándékosan a szűretlenen.
  const rangsor = useMemo(() => (mutato.tipus === 'szam' ? szamolRangsor(adatok, mutato, iparag) : null), [adatok, mutato, iparag]);
  const csoportok = useMemo(() => (mutato.tipus === 'kategoria' ? szamolCsoportok(adatok, mutato, iparag) : []), [adatok, mutato, iparag]);
  const tartomany = useMemo(() => (mutato.tipus === 'szam' ? szamolTartomany(adatok, mutato) : null), [adatok, mutato]);
  // Az összehasonlítás-halmaz rekordjai és a „+ Ország" jelöltjei; a `vs` csak tényleges változásnál új példány.
  const vsOrszagok = useMemo(
    () => vs.map((k) => adatok.find((o) => o.kod === k)).filter((o): o is TerkepOrszag => !!o),
    [adatok, vs],
  );
  // Magyarország mindig viszonyítási alap, ezért a „+ Ország" jelöltjei között sincs.
  const jeloltLista = useMemo(() => jeloltek(adatok, [...vs, HAZAI_KOD], mutato), [adatok, vs, mutato]);
  const szamlalo = szamlaloSzoveg(adatok, rangsor, iparag, ev);
  // A Szerkesztés-gomb jogát a nézett (ev) és az aktuális (most) évre számoljuk; egyszer kötjük meg: a
  // eszközsáv („Saját országprofil”) és a ProfilKivonat hívja az országgal és a feliratokkal.
  const szerkesztesGomb = useCallback<SzerkesztesGombFn>(
    (kod, opciok) => (
      <SzerkesztesGomb
        kod={kod}
        most={most}
        szerkeszthetEv={canEditProfil(user, kod, ev, most)}
        szerkeszthetMost={canEditProfil(user, kod, most, most)}
        action={valasztEvAction}
        {...opciok}
      />
    ),
    [user, ev, most, valasztEvAction],
  );

  // Összehasonlítás-mód (a design fejlécének „Összehasonlítás” gombja): a lista sorain a „+”/pipa gomb a
  // posztszám helyén, fölötte a halmaz chipjei. Ha a halmaz nem üres, a csík mód nélkül is látszik.
  const [vsMod, setVsMod] = useState(false);
  const sel = allapot.kod ? adatok.find((o) => o.kod === allapot.kod) ?? null : null;

  // Keskeny nézetben az adatlap a térkép alatt, a lista fölött áll: a listából választva odagörgetünk és a
  // fókuszt is odavisszük (különben a fókusz a képernyőn kívüli listagombon maradna, és a következő Tab a
  // térkép gombjaira ugrana). Széles nézetben (xl, 1280 px) a térkép mellett van, ott nem kell.
  const kivonatRef = useRef<HTMLDivElement>(null);
  const kivalaszt = allapot.kivalaszt;
  const kivalasztGorget = useCallback((k: string) => {
    kivalaszt(k);
    if (!window.matchMedia('(min-width: 80rem)').matches) {
      requestAnimationFrame(() => {
        kivonatRef.current?.focus({ preventScroll: true });
        kivonatRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [kivalaszt]);

  return (
    <div className="flex max-w-[1600px] flex-col gap-4">
      {/* Eszközsáv (a design fejlécének `.hacts`-a): balra az összehasonlítás-halmaz, jobbra a műveletek. */}
      <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
        {(vsMod || vsOrszagok.length > 0) ? (
          <OsszehasonlitasCsik orszagok={vsOrszagok} szinek={allapot.vsSzinek} minimum={allapot.vsMin} vsTele={allapot.vsTele} onKivesz={allapot.vsKivesz} />
        ) : (
          <p className="text-[13.5px] text-muted-foreground">Több ország összevetéséhez kapcsold be az összehasonlítást.</p>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" aria-pressed={vsMod} className={cn(vsMod && 'bg-accent')} onClick={() => setVsMod((m) => !m)}>
            {vsMod ? <Check /> : <GitCompareArrows />} Összehasonlítás
          </Button>
          {sajatKod && szerkesztesGomb(sajatKod, { felirat: 'Saját országprofil', valtozat: 'outline' })}
        </div>
      </div>
      {/* Az „atlasz” (a design `.atlas`-a), a viewport magasságában. xl-től (1280 px) a sín és a térkép egymás
          mellett; a kiválasztott ország adatlapja xl-en a térkép jobb oldalára úszik (ugyanabba a rácscellába
          helyezve – a design „drawer”-e), 2xl-től (1536 px) saját, harmadik oszlopot kap, hogy a térkép ne
          takarodjon. xl alatt egymás alatt: térkép, adatlap, lista (a listából választva az adatlapra ugrik a
          fókusz és a görgetés). A cellákat a rács explicit helyezi el, így a DOM-sorrend a széles nézet
          logikai sorrendje (sín → térkép → adatlap). */}
      <div
        className={cn(
          'grid gap-4 xl:h-[calc(100dvh-80px)] xl:min-h-[620px] xl:grid-cols-[300px_minmax(0,1fr)]',
          sel && '2xl:grid-cols-[300px_minmax(0,1fr)_400px]',
        )}
      >
        <div className="order-3 flex max-h-[75vh] min-h-0 flex-col xl:order-none xl:col-start-1 xl:row-start-1 xl:max-h-none">
          <OrszagLista
            mutato={mutato}
            iparag={iparag}
            rangsor={rangsor}
            csoportok={csoportok}
            tartomany={tartomany}
            szamlalo={szamlalo}
            kivalasztott={allapot.kod}
            vs={vs}
            vsMod={vsMod}
            vsTele={allapot.vsTele}
            onMutato={allapot.setMutatoKulcs}
            onIparag={allapot.setIparag}
            onKivalaszt={kivalasztGorget}
            onVsToggle={allapot.vsValt}
          />
        </div>
        <div className="order-1 min-w-0 xl:order-none xl:col-start-2 xl:row-start-1 xl:min-h-0">
          <VilagTerkep
            adatok={adatok}
            mutato={mutato}
            iparag={iparag}
            kivalasztott={allapot.kod}
            osszehasonlitas={vs}
            tartomany={tartomany}
            csoportok={csoportok}
            rangsor={rangsor}
            onSelect={allapot.kivalaszt}
            onIparag={allapot.setIparag}
            takart={!!sel}
          />
        </div>
        {sel && (
          <div
            ref={kivonatRef}
            tabIndex={-1}
            className="order-2 min-h-0 scroll-mt-4 outline-none xl:z-10 xl:order-none xl:col-start-2 xl:row-start-1 xl:m-3 xl:w-[380px] xl:justify-self-end 2xl:col-start-3 2xl:m-0 2xl:w-auto 2xl:justify-self-stretch"
          >
            <ProfilKivonat
              o={sel}
              szerkesztesGomb={szerkesztesGomb}
              onClose={allapot.bezar}
              mutato={mutato}
              rangsor={rangsor}
              benneVs={vs.includes(sel.kod)}
              vsTele={allapot.vsTele}
              onVs={() => allapot.vsValt(sel.kod)}
              viszonyitasiAlap={allapot.hazai?.kod === sel.kod}
            />
          </div>
        )}
      </div>
      {/* Az összehasonlítás az atlasz alatt, teljes szélességben. Magyar profil mellett (viszonyítási alap)
          már 1 országtól látszik (`vsMin`). */}
      {vsOrszagok.length >= allapot.vsMin && (
        <OsszehasonlitasPanel
          orszagok={vsOrszagok}
          szinek={allapot.vsSzinek}
          hazai={allapot.hazai}
          jeloltek={jeloltLista}
          mutato={mutato}
          vsTele={allapot.vsTele}
          onKivalaszt={allapot.kivalaszt}
          onKivesz={allapot.vsKivesz}
          onHozzaad={allapot.vsHozzaad}
          onTorol={allapot.vsTorol}
        />
      )}
    </div>
  );
}
