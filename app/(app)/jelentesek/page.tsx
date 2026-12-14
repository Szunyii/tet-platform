import type { Metadata } from 'next';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import { BeadasiAllapot } from './components/BeadasiAllapot';
import { KategoriaOsszesito } from './components/KategoriaOsszesito';
import { RiportSzurok } from './components/RiportSzurok';
import { RiportTabla } from './components/RiportTabla';
import { buttonVariants } from '../../../components/ui/button';
import { listRiportOrszagok, listRiportok, listRiportSzerzok } from '../../../db/queries/riport';
import { riportMinositesek } from '../../../db/queries/riport-minosites';
import { listCimzettJeloltek } from '../../../db/queries/ticket';
import { maiNaptariNap } from '../../../lib/datum';
import { felevNapok, futoFelev } from '../../../lib/ertekeles-idoszak';
import { canIntezkedni } from '../../../lib/riport-jog';
import type { SearchParams } from '../../../lib/routes';
import { minositesFromSearchParams, szuroErtekek, szuroFromSearchParams } from '../../../lib/riport-szuro';
import { requireSession } from '../../../lib/session';
import { cn } from '../../../lib/utils';
import { mentIntezkedesAction, mentMinositesAction } from './actions';

export const metadata: Metadata = { title: 'Jelentések' };

export default async function RiportokPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await requireSession();
  const admin = session.role === 'admin';
  const sp = await searchParams;
  const szuro = szuroFromSearchParams(sp);
  const orszagok = admin ? listRiportOrszagok() : [];
  const szerzok = admin ? listRiportSzerzok() : [];
  if (admin) {
    // Elavult vagy kézzel írt érték: szűrő nélkül, hogy a legördülőben ne nyers kód vagy id álljon.
    if (szuro.orszag && !orszagok.includes(szuro.orszag)) delete szuro.orszag;
    if (szuro.szerzoId && !szerzok.some((s) => s.id === szuro.szerzoId)) delete szuro.szerzoId;
  } else {
    // Az attasé nem szűrhet országra és szerzőre: az URL-ből jövőt eldobjuk.
    delete szuro.orszag;
    delete szuro.szerzoId;
  }
  // A központi minősítés csak a központé (spec 7.): attasénál az URL-ből jövő `minosites` értéket teljesen eldobjuk
  // (nem szűkíti a listát, nem számít aktív szűrőnek, nem kerül a szűrőértékekbe), a minősítések pedig be sem
  // töltődnek, ezért a HTML-be és az RSC-adatba sem juthatnak.
  const minositheto = canIntezkedni(session);
  const minositesSzuro = minositheto ? minositesFromSearchParams(sp) : null;
  const ertekek = szuroErtekek(szuro, minositesSzuro);
  const vanSzuro = Object.values(ertekek).some(Boolean);
  // Attasé csak a sajátjait látja. A kényszerített szerző-szűrő csak a lekérdezésbe kerül, a
  // szűrőértékekbe nem, különben aktív szűrőnek látszana („Szűrők törlése”, üres-állapot szöveg).
  const lista = listRiportok(admin ? szuro : { ...szuro, szerzoId: session.userId });
  const minositesek = minositheto ? riportMinositesek(lista.map((r) => r.id)) : undefined;
  // A minősítés szűrője memóriában fut: a listRiportok nem lapoz és nem korlátoz, ezért nem maradhat ki sor.
  const sorok =
    minositesek && minositesSzuro !== null
      ? lista.filter((r) => {
          const fokozat = minositesek.get(r.id)?.fokozat;
          return minositesSzuro === 'nincs' ? fokozat === undefined : fokozat === minositesSzuro;
        })
      : lista;
  // A beadási állapot (csak a központnak): a futó félév bejegyzései szerzőnként, a szűrőktől függetlenül.
  // Attasénál le sem fut, a többi attasé neve és adata így nem jut el hozzá.
  const beadas = admin ? beadasiAllapot() : null;
  return (
    <div className="flex flex-col gap-6">
      {/* Bejegyzést csak attasé ír; az új bejegyzés oldalára csak ez a gomb visz (a menüben nincs). */}
      {!admin && (
        <div className="flex items-center gap-3">
          <Link href="/uj-jelentes" className={cn('ml-auto', buttonVariants())}>
            <PlusIcon aria-hidden />
            Új bejegyzés
          </Link>
        </div>
      )}
      <RiportSzurok
        ertekek={ertekek}
        orszagok={orszagok}
        szerzok={szerzok}
        admin={admin}
      />
      <RiportTabla
        sorok={sorok}
        admin={admin}
        vanSzuro={vanSzuro}
        intezkedesAction={canIntezkedni(session) ? (id) => mentIntezkedesAction.bind(null, id) : undefined}
        minositesek={minositesek}
        minositesAction={minositheto ? (id) => mentMinositesAction.bind(null, id) : undefined}
      />
      <KategoriaOsszesito
        sorok={sorok}
        alcim={vanSzuro ? 'a szűrt lista szerint' : admin ? 'az összes bejegyzés' : 'a saját bejegyzéseid'}
      />
      {beadas && <BeadasiAllapot {...beadas} />}
    </div>
  );
}

/** A futó (budapesti naptár szerinti) félév bejegyzéseinek száma szerzőnként, az aktív attasék listájával. */
function beadasiAllapot() {
  const felev = futoFelev(maiNaptariNap());
  const { elsoNap, utolsoNap } = felevNapok(felev);
  const darabok = new Map<string, number>();
  for (const r of listRiportok({ datumTol: elsoNap, datumIg: utolsoNap })) {
    darabok.set(r.szerzoId, (darabok.get(r.szerzoId) ?? 0) + 1);
  }
  return {
    attasek: listCimzettJeloltek(),
    darabok,
    felevFelirat: `${felev.ev}/${felev.felev}. félév`,
    elsoNap,
    utolsoNap,
  };
}
