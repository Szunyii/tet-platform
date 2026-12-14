'use client';

import { Check, Plus } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../../components/ui/card';
import { hazaiE } from '../../../../lib/orszagok';
import { formatSzam } from '../../../../lib/szam';
import {
  arany, csoportKulcs, SKALA_SZINEK, type Csoport, type Mutato, type Rangsor, type Tartomany,
} from '../../../../lib/terkep-mutatok';
import { cn } from '../../../../lib/utils';

const SAV_SZIN = SKALA_SZINEK[3];
/** A legkisebb érték sávja se tűnjön el: a térképen a minimum is kap (a legvilágosabb) színt. */
const SAV_MIN_SZAZALEK = 2;

/**
 * Az ország kódja kis „iso” címkében (a design `.crow` sorai): a kategória színével (`--c`, inline, a
 * térképpel közös szótárból), a szöveg a színnel kevert `--foreground`, hogy mindkét témában olvasható
 * legyen; szín nélkül (számszerű mutató) semleges. A felolvasó elől rejtett: a gomb neve az országnév marad.
 */
function IsoCimke({ kod, szin }: { kod: string; szin?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-grid h-6 w-[34px] shrink-0 place-items-center rounded-[7px] text-[11px] font-semibold tracking-[.04em]',
        szin
          ? 'bg-[color-mix(in_oklab,var(--c)_18%,transparent)] text-[color-mix(in_oklab,var(--c)_65%,var(--foreground))] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--c)_40%,transparent)] dark:bg-[color-mix(in_oklab,var(--c)_30%,transparent)] dark:text-[color-mix(in_oklab,var(--c)_35%,var(--foreground))]'
          : 'bg-muted text-muted-foreground',
      )}
      style={szin ? ({ '--c': szin } as CSSProperties) : undefined}
    >
      {kod}
    </span>
  );
}

function OrszagSor({ o, szin, hely, sav, ertek, benne, vsTele, onKivalaszt, onVsToggle }: {
  o: TerkepOrszag;
  /** A kategória színe (kategorikus mutatónál) az iso-címkéhez. */
  szin?: string;
  hely?: number;
  /** 0–1, a sáv szélessége; nincs → nincs sáv. */
  sav?: number;
  ertek?: string;
  benne: boolean;
  vsTele: boolean;
  onKivalaszt: (kod: string) => void;
  onVsToggle: (kod: string) => void;
}) {
  return (
    // Két soros: fent hely + név + érték, alatta a teljes szélességű sáv – a keskeny panelen (~330–420 px)
    // a három elem egy sorban nem fér el, a hosszú országnevek csonkolódnának.
    <li className="rounded-lg pr-1 transition-colors hover:bg-muted">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onKivalaszt(o.kod)}
          className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1 text-left text-[14px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {hely !== undefined && <span className="w-6 shrink-0 text-right text-[12.5px] text-muted-foreground tabular-nums">{hely}.</span>}
          <IsoCimke kod={o.kod} szin={szin} />
          <span className="min-w-0 flex-1 truncate" title={o.nev}>{o.nev}</span>
          {ertek !== undefined && <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">{ertek}</span>}
        </button>
        {/* Magyarország mindig viszonyítási alap, a halmazba nem vehető fel: a gomb helyén azonos méretű
            helykitöltő tartja az igazítást. Letiltott gombon a title nem jelenne meg (natív disabled +
            pointer-events-none); a korlátot az OsszehasonlitasCsik írja ki. */}
        {hazaiE(o.kod) ? (
          <span aria-hidden className="size-6 shrink-0" />
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={benne ? `${o.nev} kivétele az összehasonlításból` : `${o.nev} hozzáadása az összehasonlításhoz`}
            disabled={!benne && vsTele}
            onClick={() => onVsToggle(o.kod)}
          >
            {benne ? <Check /> : <Plus />}
          </Button>
        )}
      </div>
      {sav !== undefined && (
        <span className="mx-2 mb-1.5 block h-1.5 overflow-hidden rounded-full bg-secondary">
          {/* Inline style szándékosan: a sáv színe a térkép skálájából jön. */}
          <span className="block h-full" style={{ width: `${Math.max(SAV_MIN_SZAZALEK, Math.round(sav * 100))}%`, background: SAV_SZIN }} />
        </span>
      )}
    </li>
  );
}

/** A térkép melletti panel kijelölés nélkül: rangsor (számszerű mutató) vagy csoportosított lista (kategorikus). */
export function RangsorPanel({ mutato, rangsor, csoportok, tartomany, szamlalo, vs, vsTele, onKivalaszt, onVsToggle }: {
  mutato: Mutato;
  rangsor: Rangsor | null;
  csoportok: Csoport[];
  tartomany: Tartomany | null;
  /** A fejléc számláló szövege (pl. „14 ország adattal · 4 adat nélkül"). */
  szamlalo: string;
  vs: readonly string[];
  /** A halmaz tele (VS_MAX): a „+" gombok letiltva. */
  vsTele: boolean;
  onKivalaszt: (kod: string) => void;
  onVsToggle: (kod: string) => void;
}) {
  // A sáv ugyanazt a (lineáris vagy symlog) arányt használja, mint a térkép színe.
  const sav = mutato.tipus === 'szam' && tartomany ? arany(mutato, tartomany) : () => 0;
  const sor = (o: TerkepOrszag, extra: { szin?: string; hely?: number; sav?: number; ertek?: string } = {}) => (
    <OrszagSor key={o.kod} o={o} {...extra} benne={vs.includes(o.kod)} vsTele={vsTele} onKivalaszt={onKivalaszt} onVsToggle={onVsToggle} />
  );
  const nincsTalalat = <p className="rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">Egy ország sem felel meg a szűrőnek.</p>;
  return (
    <Card>
      <CardHeader>
        <CardTitle>{mutato.tipus === 'szam' ? 'Rangsor' : 'Országok'} · {mutato.cimke}</CardTitle>
        <CardDescription>{szamlalo}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {mutato.tipus === 'szam' && rangsor ? (
          <>
            {rangsor.sorok.length === 0 ? (
              rangsor.adatNelkul.length === 0
                ? nincsTalalat
                : <p className="rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">Ehhez a mutatóhoz még nincs adat.</p>
            ) : (
              <ul className="-mx-2 flex flex-col gap-px">
                {rangsor.sorok.map((s) => sor(s.o, { hely: s.hely, sav: sav(s.ertek), ertek: formatSzam(s.ertek, mutato.utotag) }))}
              </ul>
            )}
            {rangsor.adatNelkul.length > 0 && (
              <div>
                <p className="mb-1.5 text-[13px] font-medium text-muted-foreground">Nincs adat</p>
                <ul className="-mx-2 flex flex-col gap-px">{rangsor.adatNelkul.map((o) => sor(o))}</ul>
              </div>
            )}
          </>
        ) : csoportok.every((cs) => cs.orszagok.length === 0) ? (
          nincsTalalat
        ) : (
          csoportok.map((cs) => (
            <div key={csoportKulcs(cs)}>
              <p className="mb-1 flex items-center gap-2 text-[13px] font-semibold">
                {/* Inline style szándékosan: a szín a térképpel közös szótárból jön. */}
                <span className="size-2.5 shrink-0 rounded-full dark:ring-1 dark:ring-foreground/25" style={{ background: cs.szin }} />
                <span className="truncate" title={cs.cimke}>{cs.cimke}</span>
                <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-px text-[12px] font-medium text-muted-foreground tabular-nums">{cs.orszagok.length} ország</span>
              </p>
              {cs.orszagok.length > 0 && <ul className="-mx-2 flex flex-col gap-px">{cs.orszagok.map((o) => sor(o, { szin: cs.szin }))}</ul>}
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
