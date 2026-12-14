/**
 * A felület színtémája (világos, sötét, a rendszer szerint). Framework-mentes: a gyökér layout a
 * sütiből olvassa, a fejléc kapcsolója és a fiókmenü a `valasztTemaAction`-nel írja.
 * Alapértelmezés a világos: a sötét témát a felhasználónak kell választania.
 */
export const TEMAK = ['vilagos', 'sotet', 'rendszer'] as const;
export type Tema = (typeof TEMAK)[number];

export const TEMA_COOKIE = 'tet-tema';
export const ALAP_TEMA: Tema = 'vilagos';

export const TEMA_CIMKE: Record<Tema, string> = {
  vilagos: 'Világos',
  sotet: 'Sötét',
  rendszer: 'A rendszer szerint',
};

export function temaE(v: unknown): v is Tema {
  return typeof v === 'string' && (TEMAK as readonly string[]).includes(v);
}

/** A süti értéke témaként; hiányzó vagy ismeretlen érték → `ALAP_TEMA`. */
export function temaCookiebol(v: string | undefined): Tema {
  return temaE(v) ? v : ALAP_TEMA;
}

/**
 * A rendszer szerinti témánál az első festés előtt futó szkript: a `<html>` `dark` osztályát a
 * `prefers-color-scheme` szerint állítja, hogy ne villanjon a világos téma.
 */
export const RENDSZER_TEMA_SZKRIPT =
  "try{var h=document.documentElement;if(h.dataset.tema==='rendszer'&&matchMedia('(prefers-color-scheme: dark)').matches)h.classList.add('dark')}catch(e){}";
