import type { Metadata } from 'next';
import { legutobbiMozgasok } from '../../../db/queries/attekintes';
import { listTerkepAdat } from '../../../db/queries/orszagprofil';
import {
  felevAllas, iparagSzamok, keresztnev, posztokTerkepbol, posztPontok, regionkent, teendoOsszeg,
} from '../../../lib/attekintes';
import { aktualisEv, maiNaptariNap } from '../../../lib/datum';
import { HAZAI_KOD, orszagByKod, orszagNev } from '../../../lib/orszagok';
import { requireSession } from '../../../lib/session';
import { tevekenysegUrl } from '../../../lib/tevekenyseg-szuro';
import { Csempek } from './components/Csempek';
import { FelevKartya } from './components/FelevKartya';
import { HalozatTerkep, type TerkepPin } from './components/HalozatTerkep';
import { IparagKartya } from './components/IparagKartya';
import { MozgasokKartya } from './components/MozgasokKartya';
import { RegioKartya } from './components/RegioKartya';
import { TeendokKartya } from './components/TeendokKartya';
import { Udvozles } from './components/Udvozles';
import { adminNezet, attaseNezet } from './nezet';

export const metadata: Metadata = { title: 'Áttekintés' };

/** A „Legutóbbi mozgások” sorainak száma. */
const MOZGAS_DB = 6;

// A kezdőlap (a belépés után ide érkezik mindenki). Az év a folyó naptári év (Europe/Budapest), NEM a fejléc
// ciklusválasztója: a teendők, a félév és a munkaterv a mai napra vonatkoznak, és az attasé csak a folyó évi
// profilt szerkesztheti. A szerepkör szerinti tartalmat a `nezet.ts` két ága adja; a monitoring- és hálózati adat
// csak az admin ágban kerül lekérdezésre.
export default async function AttekintesPage() {
  const session = await requireSession();
  const ev = aktualisEv();
  const ma = maiNaptariNap();

  // React.cache-elt: az oldalsáv állapot-kártyája ugyanebben a kérésben (ugyanarra az évre) már lekérdezhette.
  const adatok = listTerkepAdat(ev);
  const halozat = adatok.filter((o) => o.attasek.length > 0);
  const posztok = posztokTerkepbol(adatok);
  const pontok = posztPontok(posztok, (kod) => orszagByKod(kod)?.lonlat ?? null);
  const allas = felevAllas(ma);
  const kozos = { ev, ma, adatok, posztDb: posztok.length, pontok, allas };
  const nezet = session.role === 'admin' ? adminNezet(session, kozos) : attaseNezet(session, kozos);
  const { osszes, surgos } = teendoOsszeg(nezet.teendok);

  const hazai = orszagByKod(HAZAI_KOD);
  const pinek: TerkepPin[] = pontok.map((p) => ({
    kulcs: p.kulcs, kod: p.kod, orszag: orszagNev(p.kod), lonlat: p.lonlat, felirat: p.felirat,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Udvozles
          nev={keresztnev(session.name)}
          teendoDb={osszes}
          surgosDb={surgos}
          profilMondat={nezet.profilMondat}
          linkek={nezet.linkek}
        />
        <div className="mt-6">
          <HalozatTerkep
            pinek={pinek}
            halozatGeok={halozat.map((o) => o.geo).filter((g) => g !== '')}
            hazaiGeo={hazai?.geo ?? 'Hungary'}
            budapest={hazai?.lonlat ?? [19.04, 47.5]}
            leiras={`A hálózat térképe: Budapestről ${posztok.length} attasé, ${halozat.length} ország.`}
            cimke={`Budapest → ${posztok.length} attasé · ${halozat.length} ország`}
            dontesek={nezet.dontesek}
            kiemeles={nezet.kiemeles}
          />
          <Csempek csempek={nezet.csempek} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <TeendokKartya teendok={nezet.teendok} osszesHref={tevekenysegUrl({})} />
        <FelevKartya allas={allas} merfoldkovek={nezet.merfoldkovek} />
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <RegioKartya regiok={regionkent(posztok)} />
        <MozgasokKartya mozgasok={legutobbiMozgasok(session, MOZGAS_DB)} ma={ma} />
        <div className="md:max-xl:col-span-2 [&>section]:h-full">
          <IparagKartya iparagak={iparagSzamok(adatok)} />
        </div>
      </div>
    </div>
  );
}
