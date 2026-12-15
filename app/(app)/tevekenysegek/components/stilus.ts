/**
 * A route közös megjelenítési osztályai. Külön, nem kliens modulban, mert a `'use client'` fájl nem komponens
 * exportja a Server Componentben kliens-referenciává válna, nem stringgé.
 */

/** A nézet-fülek szegmentált tálcája (a design `.seg`/`.tabs` mintája); a fülek `FulLink`-ek. */
export const FUL_TALCA = 'flex w-fit max-w-full flex-wrap gap-1 rounded-xl bg-card p-1 shadow-card ring-1 ring-border';

/** A szűrő-linkek kisebb, szürke tálcája; a linkek `SzuroLink`-ek. */
export const SZURO_TALCA = 'flex w-fit max-w-full flex-wrap gap-0.5 rounded-[9px] bg-secondary p-[3px] ring-1 ring-border';

/** Fehér kártya-felület a szürke lapon (a `Card` megjelenése, saját elemen). */
export const KARTYA = 'rounded-2xl bg-card text-card-foreground shadow-card ring-1 ring-border';

/** Üres állapot a listák helyén. */
export const URES =
  'rounded-2xl border border-dashed border-input bg-card px-4 py-10 text-center text-sm text-muted-foreground';

/** A kifogás sávja a sor alatt / a kártyán: a felirat `text-bad`, a szöveg olvasható marad mindkét témában. */
export const KIFOGAS_SAV = 'bg-bad-bg/70 text-foreground';

/** Kis állapot-pill (a `Kifogásolva`, `Megszakadt` és társai). */
export const PILL = 'inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] leading-[18px] font-medium';
