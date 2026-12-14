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

/** Egy jelmagyarázat-tétel: pill (a design chipjei), benne a színminta és a felirat. */
const CHIP = 'flex min-h-7 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-foreground';

/**
 * Jelmagyarázat a térkép alatt, normál folyásban (nem lebegő kártya, hogy ne takarja a térkép
 * bal alsó sarkát): gradiens + min/max (számszerű) vagy kategória-lista, chipekként. memo: a térkép
 * minden hover-eseménynél renderel, ez a rész nem változik vele.
 */
export const Jelmagyarazat = memo(function Jelmagyarazat({ mutato, tartomany, csoportok, iparag }: {
  mutato: Mutato;
  /** Csak számszerű mutatónál; null, ha egyetlen ország sem ad értéket. */
  tartomany: Tartomany | null;
  /** Csak kategorikus mutatónál (a szűrt, használt kategóriák). */
  csoportok: Csoport[];
  /** Az aktív iparág-szűrő ('' = nincs); ha van, a kizárt (attasés vagy profilos) ország halvány színe is szerepel. */
  iparag: string;
}) {
  const kozos = (
    <>
      {iparag && <span className={CHIP}><Negyzet szin={TERKEP_SZINEK.halvany} /> nem felel meg a szűrőnek</span>}
      <span className={CHIP}><Negyzet szin={TERKEP_SZINEK.szarazfold} keret /> nincs attasé és profil</span>
    </>
  );
  return (
    <div role="group" aria-label="Jelmagyarázat" className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted-foreground">
      {mutato.tipus === 'szam' ? (
        <>
          <span className="mr-1 font-medium text-muted-foreground">
            {mutato.cimke}
            {mutato.skala === 'log' && <span className="ml-1 font-normal text-muted-foreground">(logaritmikus skála)</span>}
          </span>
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
          <span className="mr-1 font-medium text-muted-foreground">{mutato.cimke}</span>
          {csoportok.map((cs) => (
            <span key={csoportKulcs(cs)} className={CHIP}><Negyzet szin={cs.szin} /> {cs.cimke}</span>
          ))}
          {kozos}
        </>
      )}
    </div>
  );
});
