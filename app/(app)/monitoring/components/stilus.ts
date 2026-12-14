/** A monitoring kártyáinak közös kerete: a shadcn `Card` megjelenése, a saját (szekció) elemtípus megtartásával. */
export const KARTYA = 'rounded-2xl bg-card text-card-foreground shadow-card ring-1 ring-border';

/** A kártyán belüli kis szakaszcím (mutatók, bizonyítékok, előző félévek). */
export const KIS_CIM = 'text-[12.5px] font-semibold text-muted-foreground';

/** Szövegközi link a link-kék színnel, jól látható fókusszal. */
export const LINK =
  'rounded-sm font-medium wrap-anywhere text-link underline underline-offset-2 outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring';

/** Figyelmeztető doboz (sárgás háttér), mindkét témában olvasható. */
export const FIGYELMEZTETES = 'rounded-lg bg-warn-bg px-2.5 py-1.5 text-[12.5px] font-medium wrap-anywhere text-warn';

/** Pill: kerek, kis betűs jelvény; a színt a hívó adja. */
export const PILL = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-[12.5px] font-medium whitespace-nowrap';
