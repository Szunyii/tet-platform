import type { Metadata } from 'next';
import {
  getMunkatervEv,
  getTerv,
  listKozpontiCelok,
  listTervAttekintes,
  listTervesEvek,
  tervAttase,
} from '../../../db/queries/munkaterv';
import { aktualisEv } from '../../../lib/datum';
import { canJovahagy } from '../../../lib/munkaterv-jog';
import { tervEvek } from '../../../lib/munkaterv-szotar';
import { tervEvOpciok, tervEvParam } from '../../../lib/munkaterv-szuro';
import type { SearchParams } from '../../../lib/routes';
import { requireSession, type AppSession } from '../../../lib/session';
import { AttaseTerv, type TervHiany } from './components/AttaseTerv';
import { EvValaszto } from './components/EvValaszto';
import { KozpontiCelok } from './components/KozpontiCelok';
import { TervAttekintes } from './components/TervAttekintes';
import { TervFolyamat } from './components/TervFolyamat';

export const metadata: Metadata = { title: 'Éves munkaterv' };

/** A központ nézete: a központi célok kezelése és az attasék terveinek áttekintése. */
function KozpontNezet({ ev, most }: { ev: number; most: number }) {
  const sorok = listTervAttekintes(ev);
  const jovahagyva = sorok.filter((s) => s.statusz === 'jovahagyott').length;
  const celok = listKozpontiCelok(ev);
  const kozzetetel = getMunkatervEv(ev);
  const tervezheto = tervEvek(most).includes(ev);
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <EvValaszto ev={ev} evek={tervEvOpciok(listTervesEvek(), ev, most)} />
        <div className="min-w-0">
          <h2 className="text-[19px] leading-snug font-semibold wrap-anywhere">Munkatervek · {ev}</h2>
          <p className="text-[13px] text-muted-foreground">
            {sorok.length} attasé · {jovahagyva} jóváhagyva
          </p>
        </div>
      </div>
      <TervFolyamat kozzetetel={kozzetetel} celDb={celok.length} sorok={sorok} tervezheto={tervezheto} />
      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <KozpontiCelok ev={ev} celok={celok} kozzetetel={kozzetetel} tervezheto={tervezheto} />
        <TervAttekintes sorok={sorok} ev={ev} kezdheto={tervezheto && kozzetetel !== null} />
      </div>
    </div>
  );
}

/** Az attasé nézete: a saját terve a megnyitott évre. */
function AttaseNezet({ session, ev, most }: { session: AppSession; ev: number; most: number }) {
  const terv = getTerv(session.userId, ev);
  const tartalomNyitva = tervEvek(most).includes(ev);
  const hiany: TervHiany = !tartalomNyitva ? 'mult' : getMunkatervEv(ev) ? 'kezdheto' : 'nincs_kozzeteve';
  return (
    <AttaseTerv
      terv={terv}
      hiany={hiany}
      nev={session.name}
      varos={tervAttase(session.userId)?.varos ?? null}
      ev={ev}
      evek={tervEvOpciok(listTervesEvek(session.userId), ev, most)}
      orszagok={session.orszagok.map((o) => o.kod)}
      tartalomNyitva={tartalomNyitva}
    />
  );
}

export default async function MunkatervPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await requireSession();
  const most = aktualisEv();
  const ev = tervEvParam((await searchParams).ev, most);

  // A `key` kötelező: az év az URL-ben él, nélküle az előző év kliens-állapota (hibaüzenet, nyitott ablak) megmaradna.
  return canJovahagy(session) ? <KozpontNezet key={ev} ev={ev} most={most} /> : <AttaseNezet key={ev} session={session} ev={ev} most={most} />;
}
