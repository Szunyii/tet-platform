'use client';

import { Check, Plus, X } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { AgazatBadge } from '../../../../components/orszagprofil/AgazatBadge';
import { Button, buttonVariants } from '../../../../components/ui/button';
import { Card, CardContent, CardFooter, CardTitle } from '../../../../components/ui/card';
import { useApp } from '../../../../components/app-shell/AppContext';
import { attaseFelirat, attaseNelkulFelirat, vezetoJelzes, type OrszagAttase } from '../../../../lib/attase-orszag';
import { monogram } from '../../../../lib/nev';
import { hazaiE, ORSZAG_REGIOK, orszagRegio } from '../../../../lib/orszagok';
import { AGAZAT_SZINEK, BLOKK_KULCSOK, MEZO_CIMKEK } from '../../../../lib/orszagprofil-szotar';
import { formatSzam as sz } from '../../../../lib/szam';
import { ertekEsHely, SKALA_SZINEK, type Mutato, type Rangsor } from '../../../../lib/terkep-mutatok';
import { cn } from '../../../../lib/utils';

/** A Szerkesztés-gomb előállítója: a TerkepNezet köti meg a joggal (canEditProfil) és az évekkel; a hívó az országot és a feliratokat adja. */
export type SzerkesztesGombFn = (
  kod: string,
  opciok: { felirat: string; feliratMost?: string; className?: string; valtozat?: 'default' | 'outline' },
) => ReactNode;

/** Az Alapadatok egy adata kis dobozban (a design `.stats`-a): fent a címke, alatta az érték. */
function Sor({ cimke, szeles, children }: { cimke: string; szeles?: boolean; children: ReactNode }) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-0.5 rounded-xl border border-border px-3 py-2.5', szeles && 'col-span-2')}>
      <dt className="text-[12.5px] text-muted-foreground">{cimke}</dt>
      <dd className="font-semibold break-words tabular-nums">{children}</dd>
    </div>
  );
}

/** A kivonat szakaszcímkéje (a design `.lbl`-je). */
function Cimke({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-[13px] font-medium text-muted-foreground">{children}</p>;
}

/**
 * Tényezőcsempe a kivonat fejléce alatt: fent az érték (szám, ikon vagy az iparág-lista), alul egysoros címke. A
 * csempe kitölti a helyét (`flex-1`): a bal oszlop két csempéje együtt az iparág-csempe magasságára nyúlik.
 * `kozepre`: az érték és a címke vízszintesen és függőlegesen is középen (a bal oszlop csempéi); különben a címke
 * az alsó élen áll.
 */
function Csempe({ cimke, kozepre, children }: { cimke: string; kozepre?: boolean; children: ReactNode }) {
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-1.5 rounded-xl bg-muted px-3 py-3', kozepre && 'items-center justify-center text-center')}>
      <div className={cn('flex min-h-[26px] min-w-0 items-center', kozepre && 'justify-center')}>{children}</div>
      <p className={cn('text-[12px] leading-tight whitespace-nowrap text-muted-foreground', !kozepre && 'mt-auto')}>{cimke}</p>
    </div>
  );
}

/**
 * A fejléc alatti tényezőcsempe-sor (attasék száma, profil-állapot, kiemelt iparágak) ideiglenesen kikapcsolva,
 * mert ugyanezek az adatok lent, a görgethető részben is megvannak. A kód megmarad (és típusellenőrzött),
 * visszakapcsoláshoz elég `true`-ra állítani.
 */
const CSEMPESOR_LATHATO = false;

/** Az attasé helye az `attaseFelirat` szövegéből (a név nélkül): a név külön, félkövéren áll a kártyán. */
function attaseHelyFelirat(a: OrszagAttase, kod: string): string {
  const f = attaseFelirat(a, kod);
  const elotag = `${a.nev} · `;
  return f.startsWith(elotag) ? f.slice(elotag.length) : '';
}

/** A kiválasztott ország profil-kivonata a térkép mellett, a design országpaneljének („drawer”) stílusában. */
export function ProfilKivonat({
  o, szerkesztesGomb, onClose,
  mutato, rangsor, benneVs, vsTele, onVs, viszonyitasiAlap,
}: {
  o: TerkepOrszag;
  szerkesztesGomb: SzerkesztesGombFn;
  onClose: () => void;
  /** A térképen választott mutató; számszerűnél egy sor az értékkel és a helyezéssel. */
  mutato: Mutato;
  rangsor: Rangsor | null;
  /** Benne van-e az ország az összehasonlításban. */
  benneVs: boolean;
  /** Tele a halmaz (`VS_MAX`) – ilyenkor a hozzáadás letiltva. */
  vsTele: boolean;
  /** Hozzáadás / kivétel (a hívó dönti el `benneVs` alapján). */
  onVs: () => void;
  /** Ez az ország az összehasonlítás viszonyítási alapja (`TerkepAllapot.hazai`, a `hazaiRekord` szerint). */
  viszonyitasiAlap: boolean;
}) {
  const { user } = useApp();
  const a = o.alapadatok;
  const C = MEZO_CIMKEK.alapadatok;
  // A térképen választott számszerű mutató értéke és helyezése (a szűrt rangsorban); undefined = kategorikus
  // mutató. A szűrő által kizárt ország nincs a rangsorban (`helyezett` hamis), de értéke lehet.
  const ertek = mutato.tipus === 'szam' ? ertekEsHely(o, mutato, rangsor) : undefined;
  const iparag = o.iparagak[0] ?? null;
  const regio = ORSZAG_REGIOK.find((r) => r.kulcs === orszagRegio(o.kod))?.cimke;
  const sajatPoszt = o.attasek.filter((at) => at.szekhelyKod === o.kod).length;
  // A saját posztú attasék száma; ha nincs ilyen, a régiósan lefedőké (a hazai profilnak nincs attaséja).
  const attaseSzam = hazaiE(o.kod) ? '–' : String(sajatPoszt > 0 ? sajatPoszt : o.attasek.length);
  const zaszlo = `/zaszlok/${o.kod.toLowerCase()}.svg`;
  return (
    <Card role="region" className="h-full gap-0 overflow-hidden py-0 shadow-felugro" aria-labelledby="kivonat-cim">
      {/* Fejléc: a design „dcover”-e – a zászló elmosott háttérként és kis kártyaként, fölötte a régió, az év és
          a nagy országnév, jobbra fent a bezárás. A zászló a public/zaszlok alól jön (scripts/zaszlok.mjs). */}
      <div className="relative h-[150px] shrink-0 overflow-hidden bg-[linear-gradient(160deg,var(--muted),var(--accent))]">
        <div
          aria-hidden
          className="absolute -inset-10 scale-110 bg-cover bg-center opacity-45 blur-[34px] saturate-[1.15]"
          style={{ backgroundImage: `url(${zaszlo})` }}
        />
        <div aria-hidden className="absolute inset-0 bg-linear-to-r from-muted/95 via-muted/75 to-muted/30" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 z-[2] rounded-[10px] bg-card/80 ring-1 ring-border backdrop-blur-md hover:bg-card"
          aria-label="Adatlap bezárása"
          onClick={onClose}
        >
          <X className="size-4" />
        </Button>
        {/* Alul a szöveg: a meta-sor a teljes szélességet kapja (a jobb oldali térköz csak a bezárás-gomb alatt
            kell, ha a cím három sorba tördel), a név és a zászló egy sorban, alsó élükön igazítva. */}
        <div className="absolute inset-x-5 bottom-4 z-[1] flex flex-col gap-1">
          <p className="pr-8 text-[12.5px] leading-snug text-muted-foreground">
            {[regio, o.ev !== null ? `profil ${o.ev}` : 'nincs profil', o.allapot !== 'nincs' ? `${o.mentettDb}/${BLOKK_KULCSOK.length} blokk · ${o.rendezvenyDb} rendezvény` : null].filter(Boolean).join(' · ')}
          </p>
          <div className="flex items-end justify-between gap-4">
            <CardTitle id="kivonat-cim" role="heading" aria-level={2} className="min-w-0 text-[28px] leading-[1.05] tracking-[-.02em] break-words">{o.nev}</CardTitle>
            {/* eslint-disable-next-line @next/next/no-img-element -- kis, statikus SVG; a next/image itt nem ad semmit */}
            <img
              src={zaszlo}
              alt=""
              className="h-[57px] w-[76px] shrink-0 rounded-lg object-cover shadow-[0_0_0_1px_rgba(11,29,58,.1),0_10px_24px_-10px_rgba(11,29,58,.4)]"
            />
          </div>
        </div>
      </div>
      {/* Ideiglenesen kikapcsolva (CSEMPESOR_LATHATO): az adatok lent, a görgethető részben is megvannak.
          Tényezőcsempék egy sorban: balra egymás alatt a két kis csempe (attasé, profil-állapot), a feliratukhoz
          igazodó szélességben; jobbra a maradék szélességen az iparág-lista, hogy a nevek kiírva olvashatók legyenek. */}
      {CSEMPESOR_LATHATO && (
      <div className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)] gap-2 px-5 pt-[18px]">
        <div className="flex flex-col gap-2">
          <Csempe cimke="Attasék száma" kozepre>
            <b className="text-[22px] leading-none tabular-nums">{attaseSzam}</b>
          </Csempe>
          <Csempe cimke={o.allapot === 'friss' ? 'Aktuális' : o.allapot === 'elavult' ? `Elavult (${o.ev})` : 'Nincs profil'} kozepre>
            <b className={cn('text-[22px] leading-none', o.allapot === 'friss' ? 'text-ok' : o.allapot === 'elavult' ? 'text-warn' : 'text-muted-foreground')}>
              {o.allapot === 'friss' ? '✓' : o.allapot === 'elavult' ? '!' : '–'}
            </b>
          </Csempe>
        </div>
        <Csempe cimke="kiemelt iparág">
          {/* Az összes kiemelt iparág kiírva, a prioritás sorrendjében (az első félkövéren), soronként a térképpel
              közös színű pöttyel; a hosszú név tördel. Inline style szándékosan: a szín az AGAZAT_SZINEK szótárból jön. */}
          {o.iparagak.length === 0 ? (
            <span className="text-[13.5px] text-muted-foreground">nincs megadva</span>
          ) : (
            <ol className="flex w-full min-w-0 flex-col gap-1">
              {o.iparagak.map((i, n) => (
                <li key={i} className={cn('flex min-w-0 items-start gap-1.5 leading-[1.3]', n === 0 ? 'text-[13.5px] font-semibold' : 'text-[12.5px]')}>
                  <span aria-hidden className="mt-[0.4em] size-2 shrink-0 rounded-full" style={{ background: AGAZAT_SZINEK[i] }} />
                  <span className="min-w-0 break-words">{i}</span>
                </li>
              ))}
            </ol>
          )}
        </Csempe>
      </div>
      )}
      <CardContent className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto py-5">
        {ertek !== undefined && (
          // Inline style szándékosan: a doboz színe a térkép skálájának középső fokozata, a kártya színével
          // keverve (világosban halványzöld, sötétben mélyzöld) – ez köti a sort a térkép aktuális
          // színezéséhez, a szöveg a téma színe marad. Érték nélkül semleges doboz.
          <p
            className="rounded-xl bg-muted px-3.5 py-2.5 text-sm text-foreground"
            style={ertek === null ? undefined : { background: `color-mix(in oklab, ${SKALA_SZINEK[2]} 16%, var(--card))` }}
          >
            <span>{mutato.cimke}: </span>
            {ertek === null ? (
              <span className="text-muted-foreground">nincs adat</span>
            ) : (
              <span
                className="font-semibold tabular-nums"
                title={ertek.helyezett ? 'Érték és helyezés a jelenlegi szűrés szerinti rangsorban' : 'Érték – a szűrés miatt az ország nincs a rangsorban'}
              >
                {ertek.szoveg}
              </span>
            )}
          </p>
        )}
        <section>
          <Cimke>TéT attasék</Cimke>
          {o.attasek.length === 0 ? (
            <p className="rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">{attaseNelkulFelirat(o.kod)}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {o.attasek.map((at) => {
                const hely = attaseHelyFelirat(at, o.kod);
                const vezeto = vezetoJelzes(o.attasek, at);
                return (
                  <li key={at.userId} className="flex items-start gap-3 rounded-xl border border-border px-3 py-2.5">
                    <span
                      aria-hidden
                      className={cn(
                        'grid size-9 shrink-0 place-items-center rounded-full text-[12.5px] font-bold',
                        at.userId === user.userId ? 'bg-highlight text-highlight-foreground' : 'bg-info-bg text-info',
                      )}
                    >
                      {monogram(at.nev)}
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5 text-sm">
                      <span className="font-semibold">{at.nev}</span>
                      {(hely || vezeto) && (
                        <span className="text-muted-foreground">
                          {hely}
                          {hely && vezeto ? ' · ' : ''}
                          {vezeto ? 'relációs vezető' : ''}
                        </span>
                      )}
                      {/* A teljes részterület (a tooltip csak 2 sort mutat); a beírt sortörések megmaradnak, mint a profil oldalán. */}
                      {at.reszterulet && (
                        <span className="text-[12.5px] break-words whitespace-pre-wrap text-muted-foreground">{at.reszterulet}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        {o.allapot === 'nincs' ? (
          <p className="rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">Ehhez az évhez még nincs országprofil.</p>
        ) : (
          <>
            {a && (
              <section>
                <Cimke>Alapadatok</Cimke>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  {a.fovaros && <Sor cimke={C.fovaros.cimke}>{a.fovaros}</Sor>}
                  {a.terulet != null && <Sor cimke={C.terulet.cimke}>{sz(a.terulet)}</Sor>}
                  {a.penznem && <Sor cimke={C.penznem.cimke}>{a.penznem}</Sor>}
                  <Sor cimke={C.lakossag.cimke}>{sz(a.lakossag)}</Sor>
                  <Sor cimke={C.gdp.cimke}>{sz(a.gdp)}</Sor>
                  <Sor cimke={C.gdpEgyFore.cimke}>{sz(a.gdpEgyFore)}</Sor>
                  <Sor cimke={C.gdpNovekedes.cimke}>{sz(a.gdpNovekedes, ' %')}</Sor>
                  {a.adatEv != null && <Sor cimke={C.adatEv.cimke} szeles>{a.adatEv}{a.forras ? ` · ${a.forras}` : ''}</Sor>}
                  {a.tagsagok.length > 0 && <Sor cimke={C.tagsagok.cimke} szeles>{a.tagsagok.join(', ')}</Sor>}
                </dl>
              </section>
            )}
            {o.iparagak.length > 0 && (
              <section>
                <Cimke>Kiemelt iparágak</Cimke>
                {/* Számozott lista: a sorrend a prioritás (a térkép helyezés-fokozatai és a tooltip súlya erre épül). A
                    sorszám látható szöveg, nem `aria-hidden`: a felolvasó is mondja, mert a lista-jelölőt a Tailwind
                    preflight (`list-style: none`) amúgy is elrejti, így a sorszámot nem pótolja lista-jel. */}
                <ol className="flex flex-col gap-1.5">
                  {o.iparagak.map((i, n) => (
                    <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="w-5 shrink-0 text-[12px] text-muted-foreground tabular-nums">{n + 1}.</span>
                      <AgazatBadge agazat={i} />
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {o.osszegzes && (
              <section>
                <Cimke>Összegzés</Cimke>
                <p className="text-sm leading-relaxed">{o.osszegzes}</p>
              </section>
            )}
          </>
        )}
      </CardContent>
      <CardFooter className="flex shrink-0 flex-col items-stretch gap-2">
        {/* A design „Teljes profil megnyitása” gombja: teljes szélességű, kitöltött; a többi művelet alatta, másodlagosan. */}
        <Link href={`/orszagprofil/${o.kod}`} className={cn(buttonVariants(), 'w-full')}>Teljes profil megnyitása</Link>
        <div className="flex flex-wrap items-center gap-2">
          {/* Attasé nélkül (pl. a hazai profilnál) nincs attasé, akinek írni lehetne. A cn() nem fölösleges: a
              tailwind-merge kiveszi az alap `border-transparent`-et, nélküle az outline link kerete eltűnne. */}
          {o.attasek.length > 0 && (
            <Link href="/kommunikacio" className={cn(buttonVariants({ variant: 'outline' }), 'flex-1')}>Üzenet az attasénak</Link>
          )}
          {/* Magyarország a halmazba nem vehető fel; ha viszonyítási alap (a hívó `hazai`-jából, tehát a
              `hazaiRekord` szerint), a gomb helyén tájékoztató szöveg, különben (pl. csak attasé-hozzárendelés
              miatt van rekordja) semmi. Letiltott gombon a title nem jelenik meg (natív disabled +
              pointer-events-none); a korlátot az OsszehasonlitasCsik írja ki. */}
          {hazaiE(o.kod) ? (
            viszonyitasiAlap && (
              <span className="text-xs text-muted-foreground">Az összehasonlításban mindig szerepel viszonyítási alapként.</span>
            )
          ) : (
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={!benneVs && vsTele}
              onClick={onVs}
            >
              {benneVs ? <><Check /> Összehasonlításban</> : <><Plus /> Összehasonlítás</>}
            </Button>
          )}
          {szerkesztesGomb(o.kod, {
            felirat: o.allapot === 'nincs' ? 'Profil kitöltése' : 'Szerkesztés', feliratMost: 'Szerkesztés', className: 'flex-1', valtozat: 'outline',
          })}
        </div>
      </CardFooter>
    </Card>
  );
}
