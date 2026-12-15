import Link from 'next/link';
import type { ReactNode } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../../components/ui/table';
import type { FelevSzam } from '../../../../lib/ertekeles-idoszak';
import { haladas, type ErtekelesSor, type regionkent } from '../../../../lib/ertekeles-osszesites';
import { SZEMPONTOK, type Fokozat } from '../../../../lib/ertekeles-szotar';
import { szuroUrl, type ErtekelesSzuro } from '../../../../lib/ertekeles-szuro';
import { monogram } from '../../../../lib/nev';
import { orszagNev } from '../../../../lib/orszagok';
import { cn } from '../../../../lib/utils';
import { FokozatJelveny } from './FokozatJelveny';
import { KARTYA, PILL } from './stilus';
import { ValtozasJelzes } from './ValtozasJelzes';

const KIEMELT_FEJLEC = 'bg-accent text-link shadow-[inset_0_-2px_0_var(--link)]';
const KIEMELT_CELLA = 'bg-accent/60';

/** A poszt egy sorban: város, majd a székhely országa, vagy több országnál a további országok száma. */
function posztFelirat(sor: ErtekelesSor): string {
  const tovabbi = sor.orszagok.filter((o) => !o.szekhely).length;
  const orszag = orszagNev(sor.szekhelyKod);
  const lefedes = tovabbi > 0 ? `+${tovabbi} ország` : null;
  if (sor.varos) return `${sor.varos} · ${lefedes ?? orszag}`;
  return lefedes ? `${orszag} · ${lefedes}` : orszag;
}

function NincsMinositve() {
  return (
    <span className="text-[12.5px] text-muted-foreground">
      <span aria-hidden="true">–</span>
      <span className="sr-only">Nincs minősítve</span>
    </span>
  );
}

function SzempontCella({ fokozat }: { fokozat: Fokozat | undefined }) {
  return fokozat === undefined ? <NincsMinositve /> : <FokozatJelveny fokozat={fokozat} rovid />;
}

/** A minősített szempontok száma mini sávval (nyitott félévben). */
function KeszCella({ kesz, osszes }: { kesz: number; osszes: number }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full bg-foreground/10">
        <span className="block h-full rounded-full bg-ok" style={{ width: `${(kesz / osszes) * 100}%` }} />
      </span>
      <span className="text-[12.5px] text-muted-foreground tabular-nums">
        {kesz}/{osszes}
        <span className="sr-only"> szempont minősítve</span>
      </span>
    </span>
  );
}

function AttaseSor({
  sor,
  szuro,
  nyitott,
  oszlopok,
}: {
  sor: ErtekelesSor;
  szuro: ErtekelesSzuro;
  nyitott: boolean;
  oszlopok: number;
}) {
  const { kesz, osszes } = haladas(sor);
  const vezeto = sor.orszagok.some((o) => o.vezeto);
  return (
    <TableRow className="relative hover:bg-muted/60">
      <TableHead scope="row" className="h-auto py-3 pr-3 pl-5 font-normal whitespace-normal">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-info-bg text-[12px] font-semibold text-info"
          >
            {monogram(sor.nev)}
          </span>
          <div className="min-w-0">
            {/* A link ::after rétege a teljes sort lefedi (a <tr> a pozicionálási alap), így az egész sor kattintható. */}
            <Link
              href={szuroUrl(szuro, `/monitoring/${encodeURIComponent(sor.attaseId)}`)}
              className="text-[14px] font-semibold text-foreground no-underline outline-none after:absolute after:inset-0 after:rounded-[3px] hover:underline focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
            >
              {sor.nev}
            </Link>
            <div className="text-[12.5px] text-muted-foreground">{posztFelirat(sor)}</div>
            {vezeto && (
              <span className={cn(PILL, 'mt-1 flex w-fit bg-lila-bg px-2 py-px text-[11.5px] text-lila')}>Relációs vezető</span>
            )}
          </div>
        </div>
      </TableHead>
      {sor.kimarad ? (
        <TableCell colSpan={oszlopok - 1} className="px-3 py-3 text-[13px] whitespace-normal text-muted-foreground">
          {sor.kimaradasOka ? `Nem értékelt: ${sor.kimaradasOka}` : 'Nem értékelt'}
        </TableCell>
      ) : (
        <>
          {SZEMPONTOK.map((s) => (
            <TableCell key={s.kulcs} className={cn('px-1.5 py-3 text-center', szuro.szempont === s.kulcs && KIEMELT_CELLA)}>
              <SzempontCella fokozat={sor.fokozatok[s.kulcs]} />
            </TableCell>
          ))}
          <TableCell className="px-1.5 py-3 text-center">
            {sor.osszFokozat === null ? <NincsMinositve /> : <FokozatJelveny fokozat={sor.osszFokozat} />}
          </TableCell>
          <TableCell className="px-1.5 py-3 text-center">
            <ValtozasJelzes valtozas={sor.valtozas} />
          </TableCell>
          {nyitott && (
            <TableCell className="py-3 pr-5 pl-1.5">
              <KeszCella kesz={kesz} osszes={osszes} />
            </TableCell>
          )}
        </>
      )}
    </TableRow>
  );
}

/**
 * A hőtérkép: soronként egy attasé, régiónként csoportosítva, azon belül magyar névsorban. Pontszám szerinti
 * rendezés nincs. A tábla keskeny ablakban a saját dobozában görget. A `lablec` (jelmagyarázat) a kártya alján áll.
 */
export function Hoterkep({
  csoportok,
  szuro,
  felev,
  nyitott,
  lablec,
}: {
  csoportok: ReturnType<typeof regionkent>;
  szuro: ErtekelesSzuro;
  /** A megjelenített félév: az adatlap linkje ezt viszi tovább akkor is, ha az URL-ben nincs `?felev=`. */
  felev: FelevSzam;
  nyitott: boolean;
  /** A kártya alján megjelenő tartalom (jelmagyarázat). */
  lablec?: ReactNode;
}) {
  const darab = csoportok.reduce((n, c) => n + c.sorok.length, 0);
  const linkSzuro: ErtekelesSzuro = { ...szuro, felev };
  // A név, az öt szempont, az összminősítés és a változás; nyitott félévben a „Kész” oszlop is.
  const oszlopok = nyitott ? 9 : 8;
  return (
    <section aria-labelledby="hoterkep-cim" className={cn(KARTYA, 'overflow-hidden')}>
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-5 py-4">
        <div className="flex items-baseline gap-2">
          <h2 id="hoterkep-cim" className="text-[17px] font-semibold tracking-[-.01em]">
            Attasék
          </h2>
          <span className="text-[13px] text-muted-foreground tabular-nums">{darab}</span>
        </div>
        {darab > 0 && (
          <p className="text-[13px] text-muted-foreground">
            {nyitott ? 'Egy sorra kattintva értékelhetsz.' : 'Egy sorra kattintva megnyílik az adatlap.'}
          </p>
        )}
      </header>
      {csoportok.length === 0 ? (
        <p className="px-5 py-10 text-center text-[13.5px] text-muted-foreground">Nincs a szűrőknek megfelelő attasé.</p>
      ) : (
        <Table aria-label="Az attasék minősítése szempontonként" className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead scope="col" className="min-w-[15rem] pl-5">
                Attasé és poszt
              </TableHead>
              {SZEMPONTOK.map((s) => {
                const kiemelt = szuro.szempont === s.kulcs;
                return (
                  <TableHead key={s.kulcs} scope="col" className={cn('w-[6.5rem] px-1.5 text-center', kiemelt && KIEMELT_FEJLEC)}>
                    {s.rovid}
                    {kiemelt && <span className="sr-only"> (kiválasztott szempont)</span>}
                  </TableHead>
                );
              })}
              <TableHead scope="col" className="w-[140px] px-1.5 text-center">
                Összminősítés
              </TableHead>
              <TableHead scope="col" className="w-[84px] px-1.5 text-center">
                Változás
              </TableHead>
              {nyitott && (
                <TableHead scope="col" className="w-[100px] pr-5 pl-1.5">
                  Kész
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          {csoportok.map((csoport) => (
            <TableBody key={csoport.regio}>
              <tr className="border-b border-border">
                <th
                  scope="rowgroup"
                  colSpan={oszlopok}
                  className="bg-muted px-5 py-2 text-left text-[12.5px] font-semibold text-muted-foreground"
                >
                  {csoport.cimke}
                  <span className="ml-2 font-normal tabular-nums">
                    {csoport.sorok.length}
                    <span className="sr-only"> attasé</span>
                  </span>
                </th>
              </tr>
              {csoport.sorok.map((sor) => (
                <AttaseSor key={sor.ertekelesId} sor={sor} szuro={linkSzuro} nyitott={nyitott} oszlopok={oszlopok} />
              ))}
            </TableBody>
          ))}
        </Table>
      )}
      {lablec !== undefined && <footer className="border-t border-border bg-muted/50 px-5 py-3">{lablec}</footer>}
    </section>
  );
}
