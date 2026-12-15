import { MessagesSquare } from 'lucide-react';
import type { Metadata } from 'next';
import { Card } from '../../../components/ui/card';
import {
  countOlvasatlan,
  getTicket,
  jelolOlvasottnak,
  listCimzettJeloltek,
  listKorlevelTagok,
  listTicketek,
  type TicketDetail,
} from '../../../db/queries/ticket';
import { maiNaptariNap } from '../../../lib/datum';
import type { SearchParams } from '../../../lib/routes';
import { requireSession } from '../../../lib/session';
import { canViewTicket } from '../../../lib/ticket-jog';
import { parseSzuro, SZURO_KULCSOK, type TicketSzuro } from '../../../lib/ticket-szotar';
import { closeTicketAction, reopenTicketAction, sendUzenetAction } from './actions';
import { OlvasatlanSzinkron } from './components/OlvasatlanSzinkron';
import { TicketAdatlap } from './components/TicketAdatlap';
import { TicketBeszelgetes } from './components/TicketBeszelgetes';
import { TicketLista } from './components/TicketLista';
import { TicketStatuszGombok } from './components/TicketStatuszGombok';
import { UjTicketDialog } from './components/UjTicketDialog';

export const metadata: Metadata = { title: 'Kommunikáció' };

export default async function KommunikacioPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await requireSession();
  const admin = session.role === 'admin';
  const sp = await searchParams;
  const szuro = parseSzuro(sp.sz);
  const tParam = typeof sp.t === 'string' ? sp.t : undefined;

  const lista = listTicketek(session, szuro);
  // A szegmentált szűrő darabszám-pilljei: ugyanaz a lekérdezés szűrőnként (a lista a sajátjáét már adja).
  const darabok = Object.fromEntries(
    SZURO_KULCSOK.map((k) => [k, k === szuro ? lista.length : listTicketek(session, k).length]),
  ) as Record<TicketSzuro, number>;

  // Kiválasztott: a ?t=, ha létezik és látható; különben a lista első eleme. Idegen vagy
  // hiányzó id-nál nincs 404 (a lista URL-e nem érzékeny), egyszerűen az első elem jön.
  // A getTicket maga is szűr láthatóságra; a canViewTicket az explicit jogosultsági modell.
  let kivalasztott: TicketDetail | null = tParam ? getTicket(tParam, session) : null;
  if (kivalasztott && !canViewTicket(session, kivalasztott)) kivalasztott = null;
  if (!kivalasztott && lista[0]) kivalasztott = getTicket(lista[0].id, session);

  // Megtekintés = olvasott. Idempotens upsert, ezért a dev-módú dupla render sem gond;
  // a listában is olvasottnak mutatjuk, mert a lista a jelölés előtt készült.
  // A route dinamikus és nincs loading.tsx-e, ezért a Link-prefetch nem rendereli az oldalt
  // (így nem is jelöl olvasottnak); loading boundary vagy Cache Components bevezetésekor ezt
  // újra át kell gondolni.
  if (kivalasztott) {
    jelolOlvasottnak(kivalasztott.id, session.userId);
    kivalasztott = { ...kivalasztott, olvasatlan: false };
  }
  const kivalasztottId = kivalasztott?.id ?? null;
  const sorok = lista.map((t) => (t.id === kivalasztottId ? { ...t, olvasatlan: false } : t));

  // A jelölés utáni, friss szám: a layout ennél régebbit adott az AppShellnek.
  const olvasatlan = countOlvasatlan(session);
  const ma = maiNaptariNap();
  const jeloltek = admin ? listCimzettJeloltek() : [];
  // A körlevél ticketjei: csak az admin adatlapja mutatja (az attasé a többi címzettet nem látja;
  // a lekérdezés maga is üres listát ad nem adminnak).
  const korlevel = admin && kivalasztott?.korlevelId ? listKorlevelTagok(kivalasztott.korlevelId, session) : null;

  return (
    <div className="flex max-w-[1500px] flex-col gap-5">
      <OlvasatlanSzinkron ertek={olvasatlan} />
      {admin && (
        <div className="flex justify-end">
          <UjTicketDialog jeloltek={jeloltek} />
        </div>
      )}
      {/* Két oszlop: balra a lista és alatta az adatlap, jobbra a beszélgetés (a két sort átfogja).
          Keskeny ablakban a DOM-sorrend: lista, beszélgetés, adatlap. */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,370px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        <TicketLista
          sorok={sorok}
          kivalasztottId={kivalasztottId}
          szuro={szuro}
          admin={admin}
          ma={ma}
          darabok={darabok}
        />

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {kivalasztott ? (
            <TicketBeszelgetes
              key={kivalasztott.id}
              ticket={kivalasztott}
              nezoSzerep={session.role}
              nezoNev={session.name}
              kuldesAction={sendUzenetAction.bind(null, kivalasztott.id)}
              korlevel={admin && Boolean(kivalasztott.korlevelId)}
              muveletek={
                admin ? (
                  <TicketStatuszGombok
                    lezart={kivalasztott.statusz === 'lezart'}
                    targy={kivalasztott.targy}
                    lezarAction={closeTicketAction.bind(null, kivalasztott.id)}
                    ujranyitAction={reopenTicketAction.bind(null, kivalasztott.id)}
                  />
                ) : null
              }
            />
          ) : (
            <Card className="flex min-h-[320px] flex-col items-center justify-center gap-2 px-6 py-10 text-center">
              <span
                aria-hidden
                className="mb-1 flex size-14 items-center justify-center rounded-full bg-muted text-foreground"
              >
                <MessagesSquare className="size-6" />
              </span>
              <h2 className="text-[18px] font-semibold">Nincs megnyitott beszélgetés</h2>
              <p className="text-sm text-muted-foreground">
                {admin ? 'Nincs kiválasztott ticket. Nyiss egyet az Új ticket gombbal.' : 'Még nincs hozzád címzett ticket.'}
              </p>
            </Card>
          )}
        </div>

        {kivalasztott && (
          <div className="min-w-0 lg:col-start-1">
            <TicketAdatlap ticket={kivalasztott} admin={admin} ma={ma} szuro={szuro} korlevel={korlevel} />
          </div>
        )}
      </div>
    </div>
  );
}
