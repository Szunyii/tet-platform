'use client';

import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { attaseFelirat, attaseNelkulFelirat, vezetoJelzes } from '../../../../lib/attase-orszag';
import { ALLAPOT_CIMKE } from '../../../../lib/orszagprofil-szotar';
import { ertekEsHely, iparagHely, type Mutato, type Rangsor } from '../../../../lib/terkep-mutatok';

/** A tooltip legnagyobb szélessége (px); ennél keskenyebb konténerben a konténer szélessége. */
const TOOLTIP_SZELESSEG = 320;

/** Legfeljebb ennyi attasé látszik, a többi helyén „+N további attasé” (a tooltip nem görgethető). */
const ATTASE_MAX = 4;

/** Iparág-szűrő nélkül legfeljebb ennyi kiemelt iparág látszik, a többi helyén „+N”. */
const IPARAG_MAX = 3;

/**
 * A lebegtetett poligon/pin: `o` null, ha az országnak nincs aktív attaséja és profilja; x/y a kurzor a térkép-konténerhez
 * képest, `szelesseg`/`magassag` a konténer mérete (ezekkel marad a tooltip a konténeren belül).
 */
export interface HoverAllapot { nev: string; o: TerkepOrszag | null; x: number; y: number; szelesseg: number; magassag: number }

/** A mutató sora: számszerűnél érték + helyezés (ha a rangsorban van), kategorikusnál a kategória. */
function mutatoSor(o: TerkepOrszag, mutato: Mutato, rangsor: Rangsor | null): string | null {
  if (mutato.tipus === 'szam') {
    return `${mutato.cimke}: ${ertekEsHely(o, mutato, rangsor)?.szoveg ?? 'nincs adat'}`;
  }
  // Az állapot- és az iparág-sor úgyis ott van a tooltipben (az iparág mutató az első kiemelt iparágat írná ki mégegyszer).
  if (mutato.kulcs === 'allapot' || mutato.kulcs === 'iparag') return null;
  const k = mutato.kategoria(o);
  return k === null ? mutato.nincsCimke : (mutato.cimkek[k] ?? k);
}

/**
 * Az iparág-sor. Kiválasztott iparágnál (bármely nézetben, ahol a szűrő él) az iparág súlya az országban: a helyezése a
 * kiemelt iparágai között, vagy hogy nem emeli ki – ez teszi érthetővé a térkép fokozatait és a kizárt országok halvány
 * színét is. Szűrő nélkül az első kiemelt iparágak; kiemelt iparág nélkül nincs sor.
 */
function iparagSor(o: TerkepOrszag, iparag: string): string | null {
  if (iparag !== '') {
    const hely = iparagHely(o, iparag);
    if (hely === null) return `Nem emeli ki: ${iparag}`;
    // Névelő a számnév hangzása szerint: „az egy”, „az öt”, a többi (2–21, annyi ágazat van) mássalhangzóval kezdődik.
    const nevelo = o.iparagak.length === 1 || o.iparagak.length === 5 ? 'az' : 'a';
    return `${iparag}: ${hely}. ${nevelo} ${o.iparagak.length} kiemelt iparágból`;
  }
  if (o.iparagak.length === 0) return null;
  const tobb = o.iparagak.length - IPARAG_MAX;
  return `Kiemelt: ${o.iparagak.slice(0, IPARAG_MAX).join(', ')}${tobb > 0 ? ` +${tobb}` : ''}`;
}

/**
 * Az ország attaséi a lekérdezés sorrendjében (vezető, a többi székhelyes, a régiósak): „Név · Város”, több attasénál a
 * vezetőnél „relációs vezető” címkével, alatta a részterület legfeljebb 2 sorban – a teljes szöveg a kivonat-panelen.
 * Egy attasénál nincs címke: ott a vezetőség automatikus (mint a profil oldalán).
 */
function AttaseSorok({ o }: { o: TerkepOrszag }) {
  if (o.attasek.length === 0) return <p className="text-muted-foreground">{attaseNelkulFelirat(o.kod)}</p>;
  const rejtett = o.attasek.length - ATTASE_MAX;
  return (
    <ul className="mt-0.5 mb-1 flex flex-col gap-1">
      {o.attasek.slice(0, ATTASE_MAX).map((a) => (
        <li key={a.userId}>
          <p>
            {attaseFelirat(a, o.kod)}
            {vezetoJelzes(o.attasek, a) && (
              <>
                {' '}
                <span className="ml-1 rounded-full bg-lila-bg px-1.5 py-px text-[10.5px] font-medium whitespace-nowrap text-lila">relációs vezető</span>
              </>
            )}
          </p>
          {a.reszterulet && <p className="line-clamp-2 text-muted-foreground">{a.reszterulet}</p>}
        </li>
      ))}
      {rejtett > 0 && <li className="text-muted-foreground">+{rejtett} további attasé</li>}
    </ul>
  );
}

export function TerkepTooltip({ hover, mutato, rangsor, iparag }: {
  hover: HoverAllapot;
  mutato: Mutato;
  rangsor: Rangsor | null;
  /** Az aktív iparág-szűrő ('' = nincs): ha van, az iparág-sor az iparág súlyát írja az országban. */
  iparag: string;
}) {
  const { o, x, y, szelesseg, magassag } = hover;
  const sor = o ? mutatoSor(o, mutato, rangsor) : null;
  const iparagSzoveg = o ? iparagSor(o, iparag) : null;
  // A kártya `overflow-hidden`, ezért a tooltip a konténeren belül marad. Függőlegesen arra az oldalra kerül,
  // ahol több a hely (a kurzor fölé, ha ott legalább annyi hely van, mint alatta, különben alá), vízszintesen
  // a kurzor fölé középre; a clamp() mindkét tengelyen bent tartja. A translate %-a a tooltip saját méretére
  // vonatkozik, így a tényleges szélességgel és magassággal számol. Ha a tágasabb oldalon sem fér el, a
  // kurzorra csúszik (nem zavar: pointer-events-none); ha a konténernél is magasabb, a teteje igazodik. A
  // szélesség a tartalomhoz igazodik (`w-max`), legfeljebb TOOLTIP_SZELESSEG, keskeny konténerben annak
  // szélessége; a `break-words` (öröklődik) a szóköz nélküli szöveget is tördeli.
  const lent = magassag - y > y;
  const tx = `clamp(${-x}px, -50%, calc(${szelesseg - x}px - 100%))`;
  const ty = `clamp(${-y}px, ${lent ? '16px' : 'calc(-100% - 12px)'}, calc(${magassag - y}px - 100%))`;
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 w-max rounded-xl bg-popover px-3 py-2.5 text-[12px] leading-snug break-words text-popover-foreground shadow-felugro ring-1 ring-border"
      style={{ left: x, top: y, maxWidth: `min(${TOOLTIP_SZELESSEG}px, 100%)`, transform: `translate(${tx}, ${ty})` }}
    >
      <p className="mb-1 text-[13.5px] font-semibold">{hover.nev}</p>
      {o ? (
        <>
          <AttaseSorok o={o} />
          {sor && <p className="text-muted-foreground">{sor}</p>}
          <p className="text-muted-foreground">{ALLAPOT_CIMKE[o.allapot]}{o.ev ? ` · ${o.ev}` : ''}</p>
          {iparagSzoveg && <p className="text-muted-foreground">{iparagSzoveg}</p>}
        </>
      ) : (
        <p className="text-muted-foreground">Nincs kihelyezett TéT attasé</p>
      )}
    </div>
  );
}
