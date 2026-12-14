import {
  listAdminSzuroOpciok,
  listEredmenyek,
  listIgazolasraVar,
  listTevekenysegek,
} from '../../../../db/queries/tevekenyseg';
import { maiNaptariNap } from '../../../../lib/datum';
import { orszagRegio } from '../../../../lib/orszagok';
import { tevekenysegUrl, type TevekenysegOldalSzuro } from '../../../../lib/tevekenyseg-szuro';
import { cn } from '../../../../lib/utils';
import { AdminEredmenyLista } from './AdminEredmenyLista';
import { AdminSzurok } from './AdminSzurok';
import { AdminTevekenysegLista } from './AdminTevekenysegLista';
import { FulLink } from './AttaseNezet';
import { IgazolasiSor } from './IgazolasiSor';
import { FUL_TALCA } from './stilus';
import { SzakaszOsszesito } from './SzakaszOsszesito';

/** A központ nézete: igazolási sor, a hálózat ügyei és tevékenységei. A fülek a közös szűrőket megtartják. */
export function AdminNezet({ szuro, ev }: { szuro: TevekenysegOldalSzuro; ev: number }) {
  const ful = szuro.ful ?? 'igazolas';
  const opciok = listAdminSzuroOpciok();

  // Az opciók között nem szereplő érték kimarad: a legördülőben nyers azonosító vagy kód állna.
  const attase = opciok.attasek.some((a) => a.id === szuro.attase) ? szuro.attase : undefined;
  const orszag =
    szuro.orszag && opciok.orszagok.includes(szuro.orszag) && (!szuro.regio || orszagRegio(szuro.orszag) === szuro.regio)
      ? szuro.orszag
      : undefined;
  const kozos = { attase, regio: szuro.regio, orszag };
  const lekerdezes = { attaseId: attase, regio: szuro.regio, orszag };

  const keresek = listIgazolasraVar();
  const eredmenyek = listEredmenyek({ ...lekerdezes, szakasz: szuro.szakasz });
  const tevekenysegek = listTevekenysegek({ ...lekerdezes, ev, felev: szuro.felev ?? undefined });

  // Az összesítő a hálózat minden aktív ügyét mutatja: szűrt listából csak részhalmaz volna, ezért szűrőnél nincs.
  const vanSzuro = Boolean(attase || szuro.regio || orszag || szuro.szakasz);

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="min-w-0">
        <h2 className="text-[19px] leading-snug font-semibold tracking-tight">A teljes hálózat</h2>
        <p className="text-[13px] text-muted-foreground">Admin nézet · {ev}</p>
      </div>

      <nav aria-label="Nézet" className={FUL_TALCA}>
        <FulLink href={tevekenysegUrl({})} aktiv={ful === 'igazolas'} darab={keresek.length}>
          Igazolásra vár
        </FulLink>
        <FulLink
          href={tevekenysegUrl({ ful: 'eredmenyek', ...kozos, szakasz: szuro.szakasz })}
          aktiv={ful === 'eredmenyek'}
          darab={eredmenyek.length}
        >
          Eredmények
        </FulLink>
        <FulLink
          href={tevekenysegUrl({ ful: 'tevekenysegek', ...kozos, felev: szuro.felev })}
          aktiv={ful === 'tevekenysegek'}
          darab={tevekenysegek.length}
        >
          Tevékenységek
        </FulLink>
      </nav>

      {ful !== 'igazolas' && (
        <AdminSzurok
          ful={ful}
          ertekek={{ ...kozos, szakasz: ful === 'eredmenyek' ? szuro.szakasz : undefined, felev: ful === 'tevekenysegek' ? szuro.felev : null }}
          attasek={opciok.attasek}
          orszagok={opciok.orszagok}
        />
      )}

      {ful === 'igazolas' && (
        <div className={cn('grid min-w-0 items-start gap-5', !vanSzuro && 'xl:grid-cols-[minmax(0,1fr)_20rem]')}>
          <IgazolasiSor keresek={keresek} ma={maiNaptariNap()} />
          {!vanSzuro && <SzakaszOsszesito eredmenyek={eredmenyek} />}
        </div>
      )}
      {ful === 'eredmenyek' && <AdminEredmenyLista eredmenyek={eredmenyek} />}
      {ful === 'tevekenysegek' && <AdminTevekenysegLista tevekenysegek={tevekenysegek} />}
    </div>
  );
}
