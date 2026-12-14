import { CheckIcon } from 'lucide-react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { listCimzettJeloltek } from '../../db/queries/ticket';
import { posztPontok } from '../../lib/attekintes';
import { orszagByKod } from '../../lib/orszagok';
import { biztonsagosNext, KIJELENTKEZVE_PARAM, type SearchParams } from '../../lib/routes';
import { getSession } from '../../lib/session';
import LoginForm from './components/LoginForm';
import { LoginTerkep } from './components/LoginTerkep';

export const metadata: Metadata = { title: 'Bejelentkezés' };

// A belépő oldal a design.html `lgwrap` képernyője: bal oldalt (900 px alatt fölül, sávként) a mindig sötét
// márkapanel a térképpel (Budapestről kirajzolódó ívek, pin és felirat nélkül), jobbra a bejelentkezés. A panel színei témától függetlenek (a
// prototípusban is), ezért ott beégetett színek állnak; a jobb oldal a választott színtémát (lib/tema.ts)
// követi a tokeneken át.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const next = biztonsagosNext(sp.next);
  // Érvényes sessionnel nincs mit keresni itt. Ezt a valódi session dönti el, nem a
  // cookie megléte (lásd proxy.ts kommentjét az elavult cookie-hurokról).
  if (await getSession()) redirect(next);
  const kijelentkezve = sp[KIJELENTKEZVE_PARAM] === '1';
  // Az ívek végpontjai: az aktív attasék székhely-városa (az Áttekintés pinjeivel azonos helyek). A kliens csak
  // a koordinátákat kapja – név, azonosító, város vagy ország nem kerül a nyilvános oldalra.
  const pontok = posztPontok(
    listCimzettJeloltek().map((j) => ({ attaseId: j.id, attaseNev: '', kod: j.orszagok[0], varos: j.varos })),
    (kod) => orszagByKod(kod)?.lonlat ?? null,
  );
  const ivVegek = pontok.map((p) => p.lonlat);
  // A célországok kiemeléséhez az atlasz-nevük (a `geo: ''` országoknak nincs poligonjuk, azok kimaradnak).
  const celorszagok = [...new Set(pontok.map((p) => orszagByKod(p.kod)?.geo ?? ''))].filter(Boolean);

  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] bg-background text-foreground min-[900px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] min-[900px]:grid-rows-1">
      <aside className="relative isolate flex h-[210px] flex-col justify-between overflow-hidden bg-[radial-gradient(700px_420px_at_70%_40%,rgba(91,130,238,.28),transparent_70%),linear-gradient(160deg,#0E2348,#0A1730_70%)] px-5 py-6 text-white min-[900px]:h-auto min-[900px]:px-12 min-[900px]:py-10">
        <div className="flex flex-col gap-0.5">
          <p className="text-[18px] leading-tight font-bold">NIÜ · Science and Technology Network</p>
          <p className="text-[13px] text-[#AFC1E0]">Nemzeti Innovációs Ügynökség</p>
        </div>
        {/* 900 px alatt a 210 px-es sávnál magasabb, lejjebb tolt rajz: így Budapest a márkanév alá kerül, nem mögé. */}
        <LoginTerkep vegek={ivVegek} celorszagok={celorszagok} className="pointer-events-none absolute inset-x-0 top-[60px] -z-10 h-[260px] w-full opacity-90 select-none [mask-image:radial-gradient(closest-side_at_52%_50%,#000_50%,transparent_100%)] min-[900px]:inset-y-[6%] min-[900px]:h-auto forced-colors:hidden" />
        <div className="hidden max-w-[420px] min-[900px]:block">
          <p className="mb-1.5 text-[24px] leading-[1.25] font-semibold tracking-[-.015em]">
            Egy közös munkafelület a TéT-hálózatnak.
          </p>
          <p className="text-[14.5px] text-[#AFC1E0]">Országprofilok, jelentések, munkatervek és értékelés egy helyen.</p>
        </div>
      </aside>

      <main className="flex items-start justify-center px-5 py-10 min-[900px]:items-center min-[900px]:px-6 min-[900px]:py-8">
        <div className="flex w-full max-w-[420px] flex-col gap-3.5">
          {kijelentkezve && (
            <div className="flex items-start gap-2.5 rounded-xl bg-ok-bg px-3.5 py-3 text-ok">
              <CheckIcon aria-hidden className="mt-0.5 size-4 flex-none" />
              <div className="flex flex-col gap-0.5">
                <p className="font-semibold">Kijelentkeztél</p>
                <p className="text-[13.5px] text-foreground">A munkameneted lezárult ezen az eszközön.</p>
              </div>
            </div>
          )}
          <h1 className="mt-2 text-[26px] leading-tight font-bold tracking-[-.02em] min-[900px]:text-[30px]">Bejelentkezés</h1>
          <p className="leading-[1.55] text-muted-foreground">Lépj be a NIÜ-fiókod e-mail címével és jelszavával.</p>
          <LoginForm next={next} />
          <footer className="mt-[18px] border-t pt-4 text-[13px] text-muted-foreground">
            Nem tudsz belépni? Fordulj a platform adminisztrátorához.
          </footer>
        </div>
      </main>
    </div>
  );
}
