import type { ReactNode } from 'react';
import { Badge } from '../../../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../../components/ui/card';
import {
  blokkCim, MEZO_CIMKEK, rendezvenyTipusCimke, SZOVEGES_MEZOK, type Agazat, type BlokkKulcs, type ProfilBlokkok,
} from '../../../../lib/orszagprofil-szotar';
import { formatSzam } from '../../../../lib/szam';
import { AgazatBadge } from '../../../../components/orszagprofil/AgazatBadge';

function Ures() {
  return <span className="text-muted-foreground">–</span>;
}

function Sor({ cimke, children }: { cimke: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-border py-3 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[220px_1fr] sm:gap-4">
      <dt className="text-[13px] font-medium text-muted-foreground sm:pt-0.5">{cimke}</dt>
      <dd className="min-w-0 text-sm leading-relaxed break-words whitespace-pre-wrap">{children}</dd>
    </div>
  );
}
function Szoveg({ v }: { v: string }) {
  return v ? <>{v}</> : <Ures />;
}
function Cimkek({ lista, egyeb }: { lista: readonly string[]; egyeb?: string }) {
  if (lista.length === 0 && !egyeb) return <Ures />;
  return (
    <span className="flex flex-wrap gap-1.5">
      {lista.map((x) => <Badge key={x} variant="secondary" className="bg-muted text-[12.5px] ring-1 ring-border">{x}</Badge>)}
      {egyeb && <span>{egyeb}</span>}
    </span>
  );
}
/** Ágazat-jelvények színnel (Alapadatok ágazatai, KFI kiemelt iparágak, vállalati kiemelt ágazatok) + „egyéb" szabadszöveg. */
function Agazatok({ lista, egyeb }: { lista: readonly Agazat[]; egyeb: string }) {
  if (lista.length === 0 && !egyeb) return <Ures />;
  return (
    <span className="flex flex-wrap gap-1.5">
      {lista.map((a) => <AgazatBadge key={a} agazat={a} />)}
      {egyeb && <span>{egyeb}</span>}
    </span>
  );
}
/**
 * Blokkonkénti olvasó nézet. A kulcs szerinti tábla a `MEZO_CIMKEK`-hez hasonlóan szigorúan
 * típusos: `as` cast nélkül, és ha új blokk kerül a `BlokkKulcs` unióba, itt fordítási hiba
 * jelzi a hiányzó nézetet. A rendezvény-blokk táblázat, nem címke–érték párok.
 */
const NEZETEK: { [K in BlokkKulcs]: (b: ProfilBlokkok[K]) => ReactNode } = {
  alapadatok: (b) => {
    const C = MEZO_CIMKEK.alapadatok;
    return (
      <dl className="flex flex-col">
        <Sor cimke={C.fovaros.cimke}><Szoveg v={b.fovaros} /></Sor>
        <Sor cimke={C.terulet.cimke}>{formatSzam(b.terulet, ' km²')}</Sor>
        <Sor cimke={C.penznem.cimke}><Szoveg v={b.penznem} /></Sor>
        <Sor cimke={C.lakossag.cimke}>{formatSzam(b.lakossag)}</Sor>
        <Sor cimke={C.gdp.cimke}>{formatSzam(b.gdp)}</Sor>
        <Sor cimke={C.gdpEgyFore.cimke}>{formatSzam(b.gdpEgyFore)}</Sor>
        <Sor cimke={C.gdpNovekedes.cimke}>{formatSzam(b.gdpNovekedes, ' %')}</Sor>
        <Sor cimke={C.adatEv.cimke}>{b.adatEv ?? '–'}</Sor>
        <Sor cimke={C.forras.cimke}><Szoveg v={b.forras} /></Sor>
        <Sor cimke={C.tagsagok.cimke}><Cimkek lista={b.tagsagok} egyeb={b.tagsagEgyeb} /></Sor>
        <Sor cimke={C.agazatok.cimke}><Agazatok lista={b.agazatok} egyeb={b.agazatEgyeb} /></Sor>
      </dl>
    );
  },
  kfiRendszer: (b) => {
    const C = MEZO_CIMKEK.kfiRendszer;
    return (
      <dl className="flex flex-col">
        <Sor cimke={C.teljesitmeny.cimke}><Szoveg v={b.teljesitmeny} /></Sor>
        <Sor cimke={C.gerd.cimke}>{formatSzam(b.gerd, ' %')}</Sor>
        <Sor cimke={C.strategia.cimke}><Szoveg v={b.strategia} /></Sor>
        <Sor cimke={C.prioritasok.cimke}><Cimkek lista={b.prioritasok} egyeb={b.prioritasEgyeb} /></Sor>
        <Sor cimke={C.kiemeltIparagak.cimke}><Agazatok lista={b.kiemeltIparagak} egyeb={b.iparagEgyeb} /></Sor>
        <Sor cimke={C.erossegek.cimke}><Szoveg v={b.erossegek} /></Sor>
        <Sor cimke={C.kihivasok.cimke}><Szoveg v={b.kihivasok} /></Sor>
      </dl>
    );
  },
  intezmenyek: (b) => {
    const C = MEZO_CIMKEK.intezmenyek;
    return (
      <dl className="flex flex-col">
        {SZOVEGES_MEZOK.intezmenyek.map((k) => (
          <Sor key={k} cimke={C[k].cimke}><Szoveg v={b[k]} /></Sor>
        ))}
      </dl>
    );
  },
  vallalati: (b) => {
    const C = MEZO_CIMKEK.vallalati;
    return (
      <dl className="flex flex-col">
        <Sor cimke={C.kiemeltAgazatok.cimke}><Agazatok lista={b.kiemeltAgazatok} egyeb={b.agazatEgyeb} /></Sor>
        <Sor cimke={C.topVallalatok.cimke}>
          {b.topVallalatok.length
            ? <ol className="list-decimal pl-5">{b.topVallalatok.map((v, i) => <li key={i}>{v}</li>)}</ol>
            : <Ures />}
        </Sor>
        <Sor cimke={C.startupok.cimke}><Szoveg v={b.startupok} /></Sor>
        <Sor cimke={C.klaszterek.cimke}><Szoveg v={b.klaszterek} /></Sor>
        <Sor cimke={C.inkubatorok.cimke}><Szoveg v={b.inkubatorok} /></Sor>
        <Sor cimke={C.technologiatranszfer.cimke}><Szoveg v={b.technologiatranszfer} /></Sor>
      </dl>
    );
  },
  programok: (b) => {
    const C = MEZO_CIMKEK.programok;
    return (
      <dl className="flex flex-col">
        {SZOVEGES_MEZOK.programok.map((k) => (
          <Sor key={k} cimke={C[k].cimke}><Szoveg v={b[k]} /></Sor>
        ))}
      </dl>
    );
  },
  rendezvenyek: (b) => {
    if (b.lista.length === 0) return <span className="text-sm text-muted-foreground">Nincs rendezvény.</span>;
    return (
      // A `relative` a görgetett doboz befoglalója (a CLAUDE.md sr-only szabálya szerint).
      <div className="relative overflow-x-auto">
        <table className="w-full text-sm">
          {/* A blokk címét pontosító felirat, a többi blokk mezőcímkéinek stílusában. */}
          <caption className="pb-2 text-left text-[13px] font-medium text-muted-foreground">
            {MEZO_CIMKEK.rendezvenyek.lista.cimke}
          </caption>
          <thead className="text-left text-[12.5px] text-muted-foreground">
            <tr className="border-b border-border">
              <th scope="col" className="py-2 pr-3 font-semibold">Név</th>
              <th scope="col" className="py-2 pr-3 font-semibold">Típus</th>
              <th scope="col" className="py-2 pr-3 font-semibold">Időpont</th>
              <th scope="col" className="py-2 font-semibold">Megjegyzés</th>
            </tr>
          </thead>
          <tbody>
            {b.lista.map((r, i) => (
              <tr key={i} className="border-t border-border align-top transition-colors first:border-t-0 hover:bg-muted/60">
                <td className="py-3 pr-3 font-semibold">{r.nev}</td>
                <td className="py-3 pr-3 whitespace-nowrap">
                  <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-[12.5px] font-medium">{rendezvenyTipusCimke(r.tipus)}</span>
                </td>
                <td className="py-3 pr-3 whitespace-nowrap text-muted-foreground">{r.idopont || '–'}</td>
                <td className="py-3">{r.megjegyzes || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
  nemzetkoziKapcsolatok: (b) => {
    const C = MEZO_CIMKEK.nemzetkoziKapcsolatok;
    return (
      <dl className="flex flex-col">
        {SZOVEGES_MEZOK.nemzetkoziKapcsolatok.map((k) => (
          <Sor key={k} cimke={C[k].cimke}><Szoveg v={b[k]} /></Sor>
        ))}
      </dl>
    );
  },
  magyarKapcsolatok: (b) => {
    const C = MEZO_CIMKEK.magyarKapcsolatok;
    return (
      <dl className="flex flex-col">
        {(['egyezmeny', 'ketoldalu', 'mobilitas'] as const).map((k) => (
          <Sor key={k} cimke={C[k].cimke}><Szoveg v={b[k]} /></Sor>
        ))}
      </dl>
    );
  },
  magyarErtekeles: (b) => {
    const C = MEZO_CIMKEK.magyarErtekeles;
    return (
      <dl className="flex flex-col">
        {SZOVEGES_MEZOK.magyarErtekeles.map((k) => (
          <Sor key={k} cimke={C[k].cimke}><Szoveg v={b[k]} /></Sor>
        ))}
      </dl>
    );
  },
};

/** Egy blokk olvasó nézete kártyában; `null` tartalom = „Még nincs kitöltve". */
export function BlokkNezet<K extends BlokkKulcs>({ kulcs, tartalom }: { kulcs: K; tartalom: ProfilBlokkok[K] | null }) {
  return (
    <Card id={kulcs}>
      <CardHeader className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <CardTitle role="heading" aria-level={3}>{blokkCim(kulcs)}</CardTitle>
        {!tartalom && (
          <CardDescription className="rounded-full bg-muted px-2.5 py-0.5 text-[12.5px] font-medium">Még nincs kitöltve</CardDescription>
        )}
      </CardHeader>
      {tartalom && <CardContent>{NEZETEK[kulcs](tartalom)}</CardContent>}
    </Card>
  );
}
