import type { CSSProperties } from 'react';

/**
 * A kategóriák megjelenítési színe a sorszám szerint (a design `KHUE` listája; a szótárba szándékosan nem kerül,
 * mert csak a tudástár felületéé). Közepes telítettségű színek: a csík és a halvány háttér mindkét témában
 * látszik, a rájuk írt szöveg pedig a `KATEGORIA_SZOVEG` keverékével a téma előtérszíne felé tolódik, így világos
 * témában sötétebb, sötétben világosabb – mindkettőben olvasható.
 */
const SZINEK = ['#5B82EE', '#2FA866', '#E0A100', '#8B5CF6', '#0EA5B7', '#D9658B', '#E07B39', '#4F6BD8', '#1F9D8B'] as const;

/** A `--kc` CSS-változó a kategória színével; a `KATEGORIA_*` osztályok erre épülnek. */
export function kategoriaSzinStilus(szam: number): CSSProperties {
  return { '--kc': SZINEK[(szam - 1 + SZINEK.length) % SZINEK.length] } as CSSProperties;
}

/** Szöveg a kategória színében, az előtérszín felé keverve (olvashatóság mindkét témában). */
export const KATEGORIA_SZOVEG = 'text-[color-mix(in_oklab,var(--kc)_62%,var(--foreground))]';
/** Halvány háttér a kategória színéből. */
export const KATEGORIA_HATTER = 'bg-[color-mix(in_oklab,var(--kc)_14%,transparent)]';
