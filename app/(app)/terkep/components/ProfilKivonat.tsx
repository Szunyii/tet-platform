'use client';

import { Check, Plus, X } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { AllapotBadge } from '../../../../components/orszagprofil/AllapotBadge';
import { AgazatBadge } from '../../../../components/orszagprofil/AgazatBadge';
import { Badge } from '../../../../components/ui/badge';
import { Button, buttonVariants } from '../../../../components/ui/button';
import { Card, CardContent, CardFooter, CardTitle } from '../../../../components/ui/card';
import { useApp } from '../../../../components/app-shell/AppContext';
import { attaseFelirat, attaseNelkulFelirat, vezetoJelzes, type OrszagAttase } from '../../../../lib/attase-orszag';
import { monogram } from '../../../../lib/nev';
import { hazaiE } from '../../../../lib/orszagok';
import { BLOKK_KULCSOK, MEZO_CIMKEK } from '../../../../lib/orszagprofil-szotar';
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
  return (
    <Card className="gap-0 py-0">
      {/* Fejléc: a design „dcover”-e – halvány színátmenet, kód és állapot, nagy országnév, bezárás. */}
      <div className="flex items-start gap-3 border-b bg-[linear-gradient(160deg,var(--muted),var(--accent))] px-5 pt-5 pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span aria-hidden className="inline-grid h-6 min-w-[34px] place-items-center rounded-[7px] bg-card px-1.5 text-[11px] font-semibold tracking-[.04em] text-muted-foreground ring-1 ring-border">
              {o.kod}
            </span>
            <AllapotBadge allapot={o.allapot} ev={o.ev} />
            {o.allapot !== 'nincs' && (
              <Badge variant="secondary" className="bg-card text-[12.5px] ring-1 ring-border">
                {o.mentettDb}/{BLOKK_KULCSOK.length} blokk · {o.rendezvenyDb} rendezvény
              </Badge>
            )}
          </div>
          <CardTitle className="mt-2 text-[26px] leading-tight tracking-[-.02em] break-words">{o.nev}</CardTitle>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 rounded-[10px] bg-card/80 ring-1 ring-border hover:bg-card"
          aria-label="Bezárás"
          onClick={onClose}
        >
          <X className="size-4" />
        </Button>
      </div>
      <CardContent className="flex flex-col gap-5 py-5">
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
          <Cimke>{o.attasek.length > 1 ? 'Attasék' : 'Attasé'}</Cimke>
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
                <div className="flex flex-wrap gap-1.5">{o.iparagak.map((i) => <AgazatBadge key={i} agazat={i} />)}</div>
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
      <CardFooter className="flex flex-col items-stretch gap-2">
        {/* A design „Teljes profil megnyitása” gombja: teljes szélességű, kitöltött; a többi művelet alatta, másodlagosan. */}
        <Link href={`/orszagprofil/${o.kod}`} className={cn(buttonVariants(), 'w-full')}>Teljes profil</Link>
        <div className="flex flex-wrap items-center gap-2">
          {/* Attasé nélkül (pl. a hazai profilnál) nincs poszt, akinek írni lehetne. A cn() nem fölösleges: a
              tailwind-merge kiveszi az alap `border-transparent`-et, nélküle az outline link kerete eltűnne. */}
          {o.attasek.length > 0 && (
            <Link href="/kommunikacio" className={cn(buttonVariants({ variant: 'outline' }), 'flex-1')}>Üzenet a poszttal</Link>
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
