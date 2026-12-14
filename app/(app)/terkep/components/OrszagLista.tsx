'use client';

import { Check, Plus, Search, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { NativeSelect } from '../../../../components/form/NativeSelect';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { AGAZAT_SZINEK, AGAZATOK, type Agazat } from '../../../../lib/orszagprofil-szotar';
import { hazaiE } from '../../../../lib/orszagok';
import { ekezetNelkul } from '../../../../lib/slug';
import { formatSzam } from '../../../../lib/szam';
import {
  ALAP_SZAM_MUTATO, arany, csoportKulcs, posztFelirat, SKALA_SZINEK, SZAM_MUTATOK,
  type Csoport, type Mutato, type MutatoKulcs, type Rangsor, type Tartomany,
} from '../../../../lib/terkep-mutatok';
import { cn } from '../../../../lib/utils';

const SAV_SZIN = SKALA_SZINEK[3];
/** A legkisebb érték sávja se tűnjön el: a térképen a minimum is kap (a legvilágosabb) színt. */
const SAV_MIN_SZAZALEK = 2;

/** A lista szegmensei (a design `.seg.l`-je): a három csoportosítás és a számszerű mutatók. */
const SZEGMENSEK: readonly { kulcs: MutatoKulcs | 'szam'; cimke: string }[] = [
  { kulcs: 'iparag', cimke: 'Iparág' },
  { kulcs: 'regio', cimke: 'Régió' },
  { kulcs: 'allapot', cimke: 'Állapot' },
  { kulcs: 'szam', cimke: 'Mutató' },
];

/** Kis- és ékezet-érzéketlen keresőkulcs. */
const kulcsa = (s: string) => ekezetNelkul(s).toLowerCase().trim();

/**
 * Az ország kódja kis „iso” címkében (a design `.crow` sorai): a kategória színével (`--c`, inline, a
 * térképpel közös szótárból), a szöveg a színnel kevert `--foreground`, hogy mindkét témában olvasható
 * legyen; szín nélkül (számszerű mutató) semleges. A felolvasó elől rejtett: a gomb neve az országnév marad.
 */
export function IsoCimke({ kod, szin }: { kod: string; szin?: string }) {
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

interface SorProps {
  o: TerkepOrszag;
  szin?: string;
  hely?: number;
  /** 0–1, a sáv szélessége; nincs → nincs sáv. */
  sav?: number;
  ertek?: string;
  aktiv: boolean;
  /** Összehasonlítás-mód: a jobb oldali felirat helyén a „+”/pipa gomb. */
  vsMod: boolean;
  benne: boolean;
  vsTele: boolean;
  /** Az ország kiemelt iparágai a prioritás sorrendjében; csak iparág szerinti nézetben adott: a név alatti pöttysor. */
  iparagak?: readonly Agazat[];
  /** A kiválasztott iparág (iparag-szűrő); a pöttysorban ez kiemelt, a többi halvány. */
  kiemelt?: string;
  onKivalaszt: (kod: string) => void;
  onVsToggle: (kod: string) => void;
}

/**
 * Az ország kiemelt iparágainak pöttysora (a prioritás sorrendjében): egy pötty iparáganként, a színe a
 * térképpel közös `AGAZAT_SZINEK`-ből (inline style, mint a csoportcím pötty). Kiválasztott iparágnál annak
 * pöttye nagyobb és kerettel kiemelt, a többi halvány. A felolvasó elől rejtett; a `title` az egérrel böngészőknek
 * olvashatóvá teszi a pöttyök jelentését, a felolvasó és a billentyűzet egyenértékese az adatlap (`ProfilKivonat`)
 * számozott iparág-listája. A sor `w-fit max-w-full overflow-hidden`: sok (akár 21) pötty se lógjon a név oszlopából
 * a posztfelirat vagy az összehasonlítás gombja alá, és a `title` csak a pöttyök fölött jelenjen meg, ne az üres
 * sorvégen; az 1 px-es `p-px` a pöttyök keretének (`ring-1`) helye, amit az `overflow-hidden` különben levágna.
 */
function IparagPottyok({ iparagak, kiemelt }: { iparagak: readonly Agazat[]; kiemelt?: string }) {
  return (
    <span
      aria-hidden
      className="mt-px flex h-2.5 w-fit max-w-full items-center gap-1 overflow-hidden p-px"
      title={`Kiemelt iparágak: ${iparagak.map((i, n) => `${n + 1}. ${i}`).join(', ')}`}
    >
      {iparagak.map((i) => {
        const ez = kiemelt === i;
        return (
          <span
            key={i}
            className={cn(
              'shrink-0 rounded-full',
              ez ? 'size-2 ring-1 ring-foreground' : 'size-1.5 dark:ring-1 dark:ring-foreground/25',
              kiemelt && !ez && 'opacity-40',
            )}
            style={{ background: AGAZAT_SZINEK[i] }}
          />
        );
      })}
    </span>
  );
}

function OrszagSor({ o, szin, hely, sav, ertek, aktiv, vsMod, benne, vsTele, iparagak, kiemelt, onKivalaszt, onVsToggle }: SorProps) {
  return (
    <li className={cn('mx-2 rounded-lg transition-colors hover:bg-muted', aktiv && 'bg-accent hover:bg-accent')}>
      <div className="flex items-center gap-1.5 pr-1.5">
        <button
          type="button"
          onClick={() => onKivalaszt(o.kod)}
          aria-current={aktiv || undefined}
          className={cn(
            'flex min-h-[42px] min-w-0 flex-1 items-center gap-3 rounded-lg px-2.5 py-1 text-left text-[14.5px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            aktiv && 'font-semibold',
          )}
        >
          {hely !== undefined && <span className="w-6 shrink-0 text-right text-[12.5px] text-muted-foreground tabular-nums">{hely}.</span>}
          <IsoCimke kod={o.kod} szin={szin} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate" title={o.nev}>{o.nev}</span>
            {iparagak && iparagak.length > 0 && <IparagPottyok iparagak={iparagak} kiemelt={kiemelt} />}
          </span>
          {ertek !== undefined ? (
            <span className="shrink-0 text-[12.5px] font-normal text-muted-foreground tabular-nums">{ertek}</span>
          ) : (
            !vsMod && <span className="shrink-0 text-[12.5px] font-normal whitespace-nowrap text-muted-foreground">{posztFelirat(o)}</span>
          )}
        </button>
        {/* Magyarország mindig viszonyítási alap, a halmazba nem vehető fel: a gomb helyén azonos méretű
            helykitöltő tartja az igazítást. Letiltott gombon a title nem jelenne meg (natív disabled +
            pointer-events-none); a korlátot az OsszehasonlitasCsik írja ki. */}
        {vsMod && (hazaiE(o.kod) ? (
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
        ))}
      </div>
      {sav !== undefined && (
        <span className="mx-2.5 mb-1.5 block h-1.5 overflow-hidden rounded-full bg-secondary">
          {/* Inline style szándékosan: a sáv színe a térkép skálájából jön. */}
          <span className="block h-full" style={{ width: `${Math.max(SAV_MIN_SZAZALEK, Math.round(sav * 100))}%`, background: SAV_SZIN }} />
        </span>
      )}
    </li>
  );
}

/**
 * A térkép melletti „sín” (a design `.rail`-je): kereső, csoportosítás (Iparág / Régió / Állapot) vagy
 * számszerű mutató, iparág-szűrő, alatta a görgethető országlista – kategorikus mutatónál csoportokban,
 * számszerűnél rangsorban. Minden ország gomb: ez a térkép billentyűzetes egyenértékese.
 */
export function OrszagLista({
  mutato, iparag, rangsor, csoportok, tartomany, szamlalo, kivalasztott, vs, vsMod, vsTele,
  onMutato, onIparag, onKivalaszt, onVsToggle,
}: {
  mutato: Mutato;
  iparag: string;
  rangsor: Rangsor | null;
  csoportok: Csoport[];
  tartomany: Tartomany | null;
  /** A lista összegző sora (pl. „14 ország adattal · 4 adat nélkül"). */
  szamlalo: string;
  kivalasztott: string | null;
  vs: readonly string[];
  vsMod: boolean;
  vsTele: boolean;
  onMutato: (kulcs: string) => void;
  onIparag: (iparag: string) => void;
  onKivalaszt: (kod: string) => void;
  onVsToggle: (kod: string) => void;
}) {
  const [kereses, setKereses] = useState('');
  const torloGomb = useRef<HTMLButtonElement>(null);
  const iparagValaszto = useRef<HTMLSelectElement>(null);
  const fokuszTorlore = useRef(false);
  const fokuszValasztora = useRef(false);
  // Két gomb kerül ki a DOM-ból, miközben a fókuszt tartja, és a fókusz a `body`-ra esne. (1) A csoportcím-gombbal
  // bekapcsolt szűrő után a csoportok helyezés-fokozatokra váltanak (más kulcs, a cím `<p>`): a layout-effekt – az új
  // `iparag`-gal együtt renderelt – a törlő gombra viszi a fókuszt, a természetes következő lépésre (visszavonás).
  // (2) Az X gombbal kikapcsolt szűrőnél maga az X tűnik el: a fókusz az Iparág-választóra kerül, ahonnan újra lehet
  // választani. A jelzőket csak ez a két kattintás állítja, és minden `iparag`-váltásnál elhasználódnak, hogy egy
  // későbbi váltás – a választóból vagy a jelmagyarázat chipjéről, ahol a vezérlő megmarad – ne vegye el a fókuszt.
  useLayoutEffect(() => {
    const torlore = fokuszTorlore.current;
    const valasztora = fokuszValasztora.current;
    fokuszTorlore.current = false;
    fokuszValasztora.current = false;
    if (torlore && iparag !== '') torloGomb.current?.focus();
    else if (valasztora && iparag === '') iparagValaszto.current?.focus();
  }, [iparag]);
  const q = kulcsa(kereses);
  const talal = (o: TerkepOrszag) => !q || kulcsa(o.nev).includes(q) || o.kod.toLowerCase() === q;

  // A sáv ugyanazt a (lineáris vagy symlog) arányt használja, mint a térkép színe.
  const sav = mutato.tipus === 'szam' && tartomany ? arany(mutato, tartomany) : () => 0;
  // A pöttysor csak az iparág szerinti nézetben van (a kiemelt iparágak prioritása ilyenkor a téma).
  const iparagNezet = mutato.kulcs === 'iparag';
  const sor = (o: TerkepOrszag, extra: Partial<Pick<SorProps, 'szin' | 'hely' | 'sav' | 'ertek'>> = {}) => (
    <OrszagSor
      key={o.kod}
      o={o}
      {...extra}
      aktiv={o.kod === kivalasztott}
      vsMod={vsMod}
      benne={vs.includes(o.kod)}
      vsTele={vsTele}
      iparagak={iparagNezet ? o.iparagak : undefined}
      kiemelt={iparagNezet ? iparag : undefined}
      onKivalaszt={onKivalaszt}
      onVsToggle={onVsToggle}
    />
  );
  const ures = (szoveg: string) => <p className="mx-4 my-3 rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">{szoveg}</p>;
  const nincsTalalat = ures(q ? 'Nincs találat.' : 'Egy ország sem felel meg a szűrőnek.');

  let lista;
  if (mutato.tipus === 'szam' && rangsor) {
    const sorok = rangsor.sorok.filter((s) => talal(s.o));
    const adatNelkul = rangsor.adatNelkul.filter(talal);
    lista = sorok.length === 0 && adatNelkul.length === 0 ? nincsTalalat : (
      <>
        {sorok.length === 0
          ? (!q && ures('Ehhez a mutatóhoz még nincs adat.'))
          : <ul className="flex flex-col gap-px pt-2">{sorok.map((s) => sor(s.o, { hely: s.hely, sav: sav(s.ertek), ertek: formatSzam(s.ertek, mutato.utotag) }))}</ul>}
        {adatNelkul.length > 0 && (
          <div>
            <p className="px-4 pt-4 pb-1.5 text-[13px] font-semibold">Nincs adat</p>
            <ul className="flex flex-col gap-px">{adatNelkul.map((o) => sor(o))}</ul>
          </div>
        )}
      </>
    );
  } else {
    const lathato = csoportok.map((cs) => ({ cs, orszagok: cs.orszagok.filter(talal) })).filter((x) => x.orszagok.length > 0);
    lista = lathato.length === 0 ? nincsTalalat : lathato.map(({ cs, orszagok }) => {
      // Iparág szerinti csoportosításnál, szűrő nélkül a csoportcím szűrőgomb (a design `.gh`-ja): az iparágat
      // (bármely helyen) kiemelő országokra szűr. Kiválasztott iparágnál a csoportok helyezés-fokozatok, azok
      // nem szűrőgombok (`cs.szuro` null) – ilyenkor a szűrő az X gombbal vagy az Iparág nézet jelmagyarázatának
      // chipjével szűnik meg (a fokozat-csoportok csak ott léteznek, és csak akkor, ha az iparágat valaki kiemeli).
      const szuro = cs.szuro;
      const cim = (
        <>
          {/* Inline style szándékosan: a szín a térképpel közös szótárból jön. */}
          <span aria-hidden className="size-2.5 shrink-0 rounded-full dark:ring-1 dark:ring-foreground/25" style={{ background: cs.szin }} />
          <span className="min-w-0 truncate" title={cs.cimke}>{cs.cimke}</span>
          <span className="ml-auto shrink-0 rounded-full bg-muted px-2 py-px text-[12px] font-medium tabular-nums text-muted-foreground">
            {orszagok.length}
          </span>
        </>
      );
      return (
        <div key={csoportKulcs(cs)}>
          {szuro !== null ? (
            <button
              type="button"
              title="Szűrés az iparágat (bármely helyen) kiemelő országokra"
              onClick={() => {
                fokuszTorlore.current = true;
                onIparag(szuro);
              }}
              className="flex w-full items-center gap-2 rounded-md px-4 pt-4 pb-1.5 text-left text-[13px] font-semibold outline-none hover:text-link focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {cim}
            </button>
          ) : (
            <p className="flex items-center gap-2 px-4 pt-4 pb-1.5 text-[13px] font-semibold">{cim}</p>
          )}
          <ul className="flex flex-col gap-px">{orszagok.map((o) => sor(o, { szin: cs.szin }))}</ul>
        </div>
      );
    });
  }

  const szegmensAktiv = (k: MutatoKulcs | 'szam') => (k === 'szam' ? mutato.tipus === 'szam' : mutato.kulcs === k);
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-border">
      <div className="flex flex-col gap-3 border-b border-border p-4">
        <div className="relative">
          <label htmlFor="orszag-kereses" className="sr-only">Ország keresése</label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="orszag-kereses"
            type="search"
            placeholder="Ország keresése"
            value={kereses}
            onChange={(e) => setKereses(e.target.value)}
            className="h-10 pl-9"
          />
        </div>
        <div role="group" aria-label="Csoportosítás és színezés" className="flex gap-0.5 rounded-xl bg-muted p-[3px]">
          {SZEGMENSEK.map((s) => {
            const be = szegmensAktiv(s.kulcs);
            return (
              <button
                key={s.kulcs}
                type="button"
                aria-pressed={be}
                onClick={() => {
                  if (s.kulcs !== 'szam') onMutato(s.kulcs);
                  else if (mutato.tipus !== 'szam') onMutato(ALAP_SZAM_MUTATO);
                }}
                className={cn(
                  'h-[34px] flex-1 rounded-lg px-2 text-[13.5px] outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                  be ? 'bg-card font-semibold text-foreground shadow-[0_1px_3px_rgba(11,29,58,.2)]' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {s.cimke}
              </button>
            );
          })}
        </div>
        {mutato.tipus === 'szam' && (
          <div className="flex items-center gap-2">
            <label htmlFor="szam-mutato" className="w-14 shrink-0 text-[13px] font-medium text-muted-foreground">Mutató</label>
            <NativeSelect id="szam-mutato" value={mutato.kulcs} onChange={(e) => onMutato(e.target.value)}>
              {SZAM_MUTATOK.map((m) => <option key={m.kulcs} value={m.kulcs}>{m.cimke}</option>)}
            </NativeSelect>
          </div>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor="iparag-szuro" className="w-14 shrink-0 text-[13px] font-medium text-muted-foreground">Iparág</label>
          <NativeSelect ref={iparagValaszto} id="iparag-szuro" value={iparag} onChange={(e) => onIparag(e.target.value)}>
            <option value="">Mind</option>
            {AGAZATOK.map((i) => <option key={i} value={i}>{i}</option>)}
          </NativeSelect>
          {/* Minden nézetben ez az egyetlen közös, mindig elérhető törlés: kiválasztott iparágnál a csoportcímek
              helyezés-fokozatok (nem szűrőgombok), a jelmagyarázat chipje pedig csak az Iparág nézetben, és csak
              olyan iparágnál van, amelyet legalább egy ország kiemel. Az X eltűnése után a fókusz a választóra kerül. */}
          {iparag && (
            <Button
              ref={torloGomb}
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Iparág-szűrő törlése"
              onClick={() => {
                fokuszValasztora.current = true;
                onIparag('');
              }}
            >
              <X />
            </Button>
          )}
        </div>
      </div>
      {/* relative: a görgetett dobozban az sr-only elemek ne szélesítsék a lapot (lásd CLAUDE.md). */}
      <div id="orszag-lista" className="relative min-h-0 flex-1 overflow-y-auto pb-4">
        <p className="px-4 pt-3 text-[12.5px] text-muted-foreground" aria-live="polite">{szamlalo}</p>
        {lista}
      </div>
    </div>
  );
}
