import type { KategoriaKulcs } from '../../lib/riport-szotar';

/**
 * A kategória bal oldali színes csíkja (összesítő csempék). A szótár `szin`-je halvány háttér + sötét szöveg
 * párja, csíknak túl világos: ez ugyanannak a színnek a telített (500-as) árnyalata, amely világos és sötét
 * háttéren is látszik. Kimerítő a kategóriákra: új kategória fordítási hiba, amíg nincs csíkszíne.
 */
export const KATEGORIA_CSIK: Record<KategoriaKulcs, string> = {
  szabalyozas: 'border-l-sky-500',
  intezmeny: 'border-l-lime-500',
  finanszirozas: 'border-l-emerald-500',
  okoszisztema: 'border-l-violet-500',
  rendezveny: 'border-l-amber-500',
  palyazat: 'border-l-rose-500',
  egyuttmukodes: 'border-l-teal-500',
};

/** Ugyanez a szín a csempe számához (szövegszín), mindkét témában olvasható árnyalattal. */
export const KATEGORIA_SZAM: Record<KategoriaKulcs, string> = {
  szabalyozas: 'text-sky-600 dark:text-sky-400',
  intezmeny: 'text-lime-700 dark:text-lime-400',
  finanszirozas: 'text-emerald-600 dark:text-emerald-400',
  okoszisztema: 'text-violet-600 dark:text-violet-400',
  rendezveny: 'text-amber-600 dark:text-amber-400',
  palyazat: 'text-rose-600 dark:text-rose-400',
  egyuttmukodes: 'text-teal-600 dark:text-teal-400',
};
