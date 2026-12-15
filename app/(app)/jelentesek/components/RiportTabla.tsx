import { FileTextIcon, PaperclipIcon, SearchXIcon } from 'lucide-react';
import Link from 'next/link';
import type { RiportListItem } from '../../../../db/queries/riport';
import type { RiportMinosites } from '../../../../db/queries/riport-minosites';
import { formatDatum, formatNaptariDatum } from '../../../../lib/datum';
import { orszagNev } from '../../../../lib/orszagok';
import { cn } from '../../../../lib/utils';
import type { FormAction } from '../../../../components/form/useMuveletForm';
import { Badge } from '../../../../components/ui/badge';
import { buttonVariants } from '../../../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../../components/ui/table';
import { KategoriaBadge } from '../../../../components/riport/KategoriaBadge';
import { IntezkedesSzerkeszto } from './IntezkedesSzerkeszto';
import { MinositesFokusz } from './MinositesFokusz';
import { MinositesSzerkeszto } from './MinositesSzerkeszto';

interface RiportTablaProps {
  sorok: RiportListItem[];
  admin: boolean;
  vanSzuro: boolean;
  /**
   * A „Megtett intézkedés” mentése soronként. A page csak a központnak (admin) adja; nélküle
   * a cella csak olvasható. Server Componentek közti függvény-prop, a kliensnek már a
   * bind-olt action megy.
   */
  intezkedesAction?: (id: string) => FormAction;
  /**
   * A jelentések központi minősítése (jelentés-azonosító szerint) és a mentése soronként. A „Minősítés” oszlop csak
   * akkor jelenik meg, ha mindkettő megvan; a page csak a központnak (admin) adja, az attasénak egyik sem jut el
   * (a minősítés nem is töltődik be). A Map nem megy tovább a kliensnek: soronként csak a fokozat és a megjegyzés.
   */
  minositesek?: ReadonlyMap<string, RiportMinosites>;
  minositesAction?: (id: string) => FormAction;
}

/**
 * A lista. A „Minősítés” oszlop mellett (csak a központnak) a táblát a `MinositesFokusz` kliens-burok fogja közre,
 * amely a minősítés után a listából kieső sor helyett a szomszédos sorra viszi a fókuszt. A burok nem kap
 * minősítés-adatot, csak a (szerver-renderelt) tartalmat.
 */
export function RiportTabla(props: RiportTablaProps) {
  const tartalom = <RiportTartalom {...props} />;
  return props.minositesek && props.minositesAction ? <MinositesFokusz>{tartalom}</MinositesFokusz> : tartalom;
}

function RiportTartalom({
  sorok,
  admin,
  vanSzuro,
  intezkedesAction,
  minositesek,
  minositesAction,
}: RiportTablaProps) {
  return (
    <section aria-labelledby="bejegyzesek-cim" className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-border">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-[22px] pt-5 pb-3">
        <h2 id="bejegyzesek-cim" className="text-[19px] font-semibold tracking-[-.01em]">
          Bejegyzések
        </h2>
        <span className="text-sm text-muted-foreground tabular-nums">{sorok.length} bejegyzés</span>
      </header>
      {sorok.length === 0 ? (
        // A `tabIndex={-1}` és a `data-fokusz-cel` a MinositesFokusz végső célpontja: ha a minősítés után az utolsó sor is
        // kikerül a szűrt listából, a fókusz ide kerül (a táblázat helyén ez az üres állapot áll).
        <div
          tabIndex={-1}
          data-fokusz-cel=""
          className="mx-[22px] mb-[22px] flex flex-col items-center gap-3 rounded-xl px-6 py-12 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground" aria-hidden>
            {vanSzuro ? <SearchXIcon className="size-7" /> : <FileTextIcon className="size-7" />}
          </span>
          <h3 className="text-lg font-semibold">
            {vanSzuro ? 'Nincs a szűrőknek megfelelő bejegyzés.' : 'Még nincs bejegyzés.'}
          </h3>
          <p className="max-w-[46ch] text-sm text-muted-foreground">
            {vanSzuro
              ? 'Módosíts a szűrőkön, vagy töröld őket.'
              : admin
                ? 'Bejegyzést a poszthoz rendelt attasé fiókja adhat be. Amint beérkeznek, itt kereshetsz és szűrhetsz köztük, és innen minősítheted is őket.'
                : 'A beadott bejegyzéseid itt jelennek meg.'}
          </p>
          {!vanSzuro && !admin && (
            <Link href="/uj-jelentes" className={cn(buttonVariants())}>
              Első bejegyzés
            </Link>
          )}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="border-t border-border hover:bg-transparent">
              <TableHead className="w-28 pl-[22px]">Beadva</TableHead>
              <TableHead className="w-32">Kategória</TableHead>
              <TableHead>Tárgy</TableHead>
              <TableHead className="w-44">{admin ? 'Állomáshely · szerző' : 'Állomáshely'}</TableHead>
              <TableHead>Kulcsszavak</TableHead>
              <TableHead>Intézkedés</TableHead>
              {minositesek && minositesAction && <TableHead className="w-36">Minősítés</TableHead>}
              <TableHead className="w-12 pr-[22px] text-right">
                <span className="sr-only">Csatolmány</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorok.map((r) => (
              <TableRow key={r.id} className="border-border hover:bg-muted/60">
                <TableCell className="py-3 pl-[22px] text-muted-foreground tabular-nums">{formatDatum(r.createdAt)}</TableCell>
                <TableCell className="py-3">
                  <KategoriaBadge kulcs={r.kategoria} />
                </TableCell>
                <TableCell className="max-w-md py-3">
                  <Link
                    href={`/jelentesek/${r.id}`}
                    title={r.targy}
                    className="block truncate font-semibold text-foreground underline-offset-2 hover:text-link hover:underline"
                  >
                    {r.targy}
                  </Link>
                  {r.esemenyDatum && (
                    <span className="text-[12.5px] text-muted-foreground">
                      Esemény: {formatNaptariDatum(r.esemenyDatum)}
                    </span>
                  )}
                </TableCell>
                <TableCell className="py-3">
                  {/* Város nélkül a székhely országa; székhely-sor nélkül (pl. admin szerző) a bejegyzésé. */}
                  <div>{r.varos || orszagNev(r.szekhelyKod ?? r.orszag)}</div>
                  {admin && <div className="text-[12.5px] text-muted-foreground">{r.szerzoNev}</div>}
                </TableCell>
                <TableCell className="py-3">
                  <div className="flex flex-wrap gap-1">
                    {r.kulcsszavak.slice(0, 3).map((k) => (
                      <Badge key={k} variant="secondary">
                        {k}
                      </Badge>
                    ))}
                    {r.kulcsszavak.length > 3 && (
                      <Badge variant="outline">+{r.kulcsszavak.length - 3}</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="py-3 whitespace-normal">
                  {/* Fix szélességű blokk: a hosszú szöveg ne nyújtsa szét az oszlopot. */}
                  <div className="w-48">
                    {intezkedesAction ? (
                      <IntezkedesSzerkeszto
                        targy={r.targy}
                        ertek={r.intezkedes}
                        action={intezkedesAction(r.id)}
                        valtozat="cella"
                      />
                    ) : r.intezkedes ? (
                      <p className="line-clamp-2 break-words" title={r.intezkedes}>
                        {r.intezkedes}
                      </p>
                    ) : (
                      <span className="text-muted-foreground">–</span>
                    )}
                  </div>
                </TableCell>
                {minositesek && minositesAction && (
                  <TableCell className="py-3">
                    <MinositesSzerkeszto
                      targy={r.targy}
                      fokozat={minositesek.get(r.id)?.fokozat ?? null}
                      megjegyzes={minositesek.get(r.id)?.megjegyzes ?? null}
                      action={minositesAction(r.id)}
                      valtozat="cella"
                    />
                  </TableCell>
                )}
                <TableCell className="py-3 pr-[22px] text-right text-muted-foreground">
                  {r.csatolmanyDb > 0 && (
                    <span
                      className="inline-flex items-center gap-1 text-xs"
                      aria-label={`${r.csatolmanyDb} csatolmány`}
                    >
                      <PaperclipIcon className="size-3.5" />
                      {r.csatolmanyDb}
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}
