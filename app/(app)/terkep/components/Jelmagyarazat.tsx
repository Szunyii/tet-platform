'use client';

import { memo } from 'react';
import { formatSzam } from '../../../../lib/szam';
import {
  csoportKulcs, SKALA_SZINEK, TERKEP_SZINEK, type Csoport, type Mutato, type Tartomany,
} from '../../../../lib/terkep-mutatok';
import { cn } from '../../../../lib/utils';

// Inline style szándékosan: a színek a térképpel közös szótárból (TERKEP_SZINEK, SKALA_SZINEK) jönnek.
// A sraffozás iránya és sűrűsége a térkép <pattern>-jével azonos: 2 px csík 6 px-enként, „/" irányban.
function Negyzet({ szin, sraff, keret }: { szin?: string; sraff?: boolean; keret?: boolean }) {
  return (
    <i
      aria-hidden
      className="inline-block size-2.5 shrink-0 rounded-full dark:ring-1 dark:ring-foreground/25"
      style={{
        backgroundColor: sraff ? undefined : szin,
        backgroundImage: sraff
          ? `repeating-linear-gradient(135deg, ${TERKEP_SZINEK.nincsAdat} 0 2px, ${TERKEP_SZINEK.szarazfold} 2px 6px)`
          : undefined,
        border: keret || sraff ? `1px solid ${TERKEP_SZINEK.gombKontur}` : undefined,
      }}
    />
  );
}

/** Egy jelmagyarázat-tétel: pill (a design `.lgi` chipjei), benne a színminta és a felirat. */
const CHIP = 'flex min-h-7 items-center gap-1.5 rounded-full border border-transparent bg-muted/70 px-2.5 py-0.5 text-foreground';

/**
 * Jelmagyarázat (a design `.legend2`-je): gradiens + min/max (számszerű) vagy kategória-lista, chipekként.
 * Iparág szerinti csoportosításnál a chipek szűrőgombok (`aria-pressed`): az iparágat kiemelő országokra
 * szűrnek (bármely helyen kiemelt iparág – a chip száma viszont az első helyen kiemelő országoké, a
 * csoport mérete), újra megnyomva kikapcsolnak. memo: a térkép minden hover-eseménynél renderel, ez a rész nem változik vele.
 */
export const Jelmagyarazat = memo(function Jelmagyarazat({ mutato, tartomany, csoportok, iparag, onIparag }: {
  mutato: Mutato;
  /** Csak számszerű mutatónál; null, ha egyetlen ország sem ad értéket. */
  tartomany: Tartomany | null;
  /** Csak kategorikus mutatónál (a szűrt, használt kategóriák). */
  csoportok: Csoport[];
  /** Az aktív iparág-szűrő ('' = nincs); ha van, a kizárt (attasés vagy profilos) ország halvány színe is szerepel. */
  iparag: string;
  onIparag: (iparag: string) => void;
}) {
  const kozos = (
    <>
      {iparag && <span className={CHIP}><Negyzet szin={TERKEP_SZINEK.halvany} /> nem felel meg a szűrőnek</span>}
      <span className={CHIP}><Negyzet szin={TERKEP_SZINEK.szarazfold} keret /> nincs attasé és profil</span>
    </>
  );
  const szurheto = mutato.kulcs === 'iparag';
  return (
    <div
      role="group"
      aria-label="Jelmagyarázat"
      className="flex flex-col gap-2 rounded-[14px] bg-card/85 p-3 text-[12.5px] text-muted-foreground ring-1 ring-border"
    >
      <p className="font-medium">
        {mutato.cimke}
        {mutato.tipus === 'szam' && mutato.skala === 'log' && <span className="ml-1 font-normal">(logaritmikus skála)</span>}
        {szurheto && <span className="font-normal"> (első helyen) · kattints: az iparágat kiemelő országok szűrése · a térkép húzható és görgethető</span>}
      </p>
      {/* Keskeny színpadon (nyitott adatlap mellett) a sok iparág-chip ne nyomja össze a térképet: görgethető. */}
      <div className="relative flex max-h-[7.5rem] flex-wrap items-center gap-1.5 overflow-y-auto">
        {mutato.tipus === 'szam' ? (
          <>
            {tartomany && tartomany.min === tartomany.max ? (
              // Egyetlen érték: nincs skála, minden adattal rendelkező ország a középső színt kapja (arany → 0,5).
              <span className={cn(CHIP, 'tabular-nums')}>
                <Negyzet szin={SKALA_SZINEK[2]} /> {formatSzam(tartomany.min, mutato.utotag)}
              </span>
            ) : tartomany ? (
              <span className={cn(CHIP, 'min-w-0 gap-2 tabular-nums')}>
                <span>{formatSzam(tartomany.min, mutato.utotag)}</span>
                <span className="h-2 w-32 shrink rounded-full" style={{ background: `linear-gradient(90deg, ${SKALA_SZINEK.join(', ')})` }} />
                <span>{formatSzam(tartomany.max, mutato.utotag)}</span>
              </span>
            ) : null}
            <span className={CHIP}><Negyzet sraff /> nincs adat</span>
            {kozos}
          </>
        ) : (
          <>
            {csoportok.map((cs) => {
              const tartalom = <><Negyzet szin={cs.szin} /> {cs.cimke} <b className="font-medium text-muted-foreground tabular-nums">{cs.orszagok.length}</b></>;
              if (!szurheto || cs.kategoria === null) return <span key={csoportKulcs(cs)} className={CHIP}>{tartalom}</span>;
              const be = iparag === cs.kategoria;
              return (
                <button
                  key={csoportKulcs(cs)}
                  type="button"
                  aria-pressed={be}
                  title={be ? 'Szűrés kikapcsolása' : 'Szűrés az iparágat (bármely helyen) kiemelő országokra'}
                  onClick={() => onIparag(be ? '' : (cs.kategoria ?? ''))}
                  className={cn(
                    CHIP,
                    'cursor-pointer outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                    be && 'border-foreground/40 bg-card',
                    iparag && !be && 'opacity-60',
                  )}
                >
                  {tartalom}
                </button>
              );
            })}
            {kozos}
          </>
        )}
      </div>
    </div>
  );
});
