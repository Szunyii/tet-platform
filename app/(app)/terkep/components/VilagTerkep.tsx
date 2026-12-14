'use client';

import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { Button } from '../../../../components/ui/button';
import {
  orszagSzin, szinSkala, TERKEP_SZINEK, type Csoport, type Mutato, type Rangsor, type Tartomany,
} from '../../../../lib/terkep-mutatok';
import { cn } from '../../../../lib/utils';
import { Jelmagyarazat } from './Jelmagyarazat';
import { RegioGombok } from './RegioGombok';
import { TerkepRetegek, type HoverFn } from './TerkepRetegek';
import { TerkepTooltip, type HoverAllapot } from './TerkepTooltip';
import { useTerkepZoom } from './useTerkepZoom';
import { useVilagAtlasz } from './useVilagAtlasz';
import { GOMB_D, H, RACS_D, SRAFF_ID, W } from './vetulet';

// A térkép: React rendereli az SVG-t, a d3-geo csak a vetületet és a path-okat adja. A zoom a
// `useTerkepZoom`-ban, a vetület a `vetulet.ts`-ben, a poligon- és pin-réteg a `TerkepRetegek`
// memo-komponensben van – a tooltip (hover-állapot) frissülése így nem rendereli újra őket. A kontúrok
// `vector-effect: non-scaling-stroke`, hogy nagyításkor ne hízzanak. A jelmagyarázat a térkép ALATT van,
// normál folyásban (nem lebegő kártya): lebegve elnyelte a bal alsó sarok – Dél-Amerika – egérműveleteit.

/** A betöltő/hiba helykitöltő ugyanolyan arányú, mint a kész SVG, így betöltéskor nem ugrik a layout. */
const ARANY = 'aspect-[960/505]';

/**
 * A térkép „színpada”: lekerekített, halványkék (sötétben mélykék) háttér a gömb mögött. Keret helyett
 * ring (box-shadow): a tooltip a `wrapRef` dobozához méri magát, a keret eltolná.
 */
const SZINPAD = 'relative overflow-hidden rounded-xl bg-[radial-gradient(120%_90%_at_60%_40%,var(--accent),var(--muted))] ring-1 ring-border';

/** A térképre lebegő kezelőelemek (régió-tálca, nagyítás) közös, áttetsző háttere. */
const LEBEGO = 'bg-card/85 shadow-sm ring-1 ring-border backdrop-blur-md';
/** A régió-tálca helye (pt-3 + a 38 px-es tálca) a betöltő/hiba állapotban, hogy a magasság ne ugorjon. */
const TALCA_HELY = 'h-[50px]';
const ZOOM_GOMB = 'size-9 rounded-[10px] text-foreground hover:bg-card';

export function VilagTerkep({
  adatok, mutato, iparag, kivalasztott, osszehasonlitas, tartomany, csoportok, rangsor, onSelect,
}: {
  adatok: TerkepOrszag[];
  mutato: Mutato;
  iparag: string;
  kivalasztott: string | null;
  osszehasonlitas: readonly string[];
  tartomany: Tartomany | null;
  csoportok: Csoport[];
  rangsor: Rangsor | null;
  onSelect: (kod: string) => void;
}) {
  const { poligonok, hiba } = useVilagAtlasz();
  const { svgRef, gRef, patternRef, regio, nagyit, regioValaszt } = useTerkepZoom(poligonok !== null, adatok);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<HoverAllapot | null>(null);

  const rekordGeo = useMemo(() => new Map(adatok.filter((o) => o.geo).map((o) => [o.geo, o] as const)), [adatok]);
  const szinek = useMemo(() => {
    const skala = tartomany && mutato.tipus === 'szam' ? szinSkala(mutato, tartomany) : null;
    return new Map(adatok.map((o) => [o.kod, orszagSzin(o, mutato, iparag, skala)] as const));
  }, [adatok, mutato, iparag, tartomany]);

  const onHover = useCallback<HoverFn>((e, nev, o) => {
    const box = wrapRef.current?.getBoundingClientRect();
    if (!box) return;
    // A nyers kurzor-pozíció és a konténer mérete: a tooltip maga tartja magát a konténeren belül (TerkepTooltip).
    setHover({ nev, o, x: e.clientX - box.left, y: e.clientY - box.top, szelesseg: box.width, magassag: box.height });
  }, []);

  // A jelmagyarázat a betöltő/hiba állapotban is ott van, hogy a kártya magassága ne ugorjon a térkép beérkezésekor.
  const jelmagyarazat = <Jelmagyarazat mutato={mutato} tartomany={tartomany} csoportok={csoportok} iparag={iparag} />;

  if (hiba) {
    return (
      <div className="flex flex-col gap-3">
        <div className={SZINPAD}>
          <div aria-hidden className={TALCA_HELY} />
          <div className={cn('flex items-center justify-center p-6 text-center text-sm text-muted-foreground', ARANY)}>
            A térkép nem tölthető be.
          </div>
        </div>
        {jelmagyarazat}
      </div>
    );
  }
  if (!poligonok) {
    return (
      <div className="flex flex-col gap-3">
        <div className={SZINPAD}>
          <div aria-hidden className={TALCA_HELY} />
          <div className={cn('flex animate-pulse items-center justify-center text-sm text-muted-foreground', ARANY)}>
            Térkép betöltése…
          </div>
        </div>
        {jelmagyarazat}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <div ref={wrapRef} className={SZINPAD}>
        {/* A régió-tálca a színpad tetején, normál folyásban: a térképre lebegve Európát takarná. */}
        <div className="flex px-3 pt-3">
          <RegioGombok aktiv={regio} onValaszt={regioValaszt} className={LEBEGO} />
        </div>
        {/* role="img": a poligonok és pinek a segítő technológiának nem interaktívak – a billentyűzetes egyenértékes a RangsorPanel (minden ország gomb). */}
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="TéT attasé posztok világtérképe"
          className="block h-auto w-full touch-none select-none"
          onPointerLeave={() => setHover(null)}
        >
          {/* Átlátszó háttér a gömbön kívüli sávnak is: itt is törli a tooltipet (a gyerekek eseményei felülírják). */}
          <rect width={W} height={H} fill="transparent" onPointerMove={() => setHover(null)} />
          <defs>
            <pattern ref={patternRef} id={SRAFF_ID} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              {/* A színek CSS-értékek (téma-tokenek), ezért style-ban: TERKEP_SZINEK. */}
              <rect width="6" height="6" style={{ fill: TERKEP_SZINEK.szarazfold }} />
              <rect width="2" height="6" style={{ fill: TERKEP_SZINEK.nincsAdat }} />
            </pattern>
          </defs>
          <g ref={gRef}>
            {/* Az óceán-gömb pointermove-ja törli a tooltipet, ha a kurzor a szárazföldről a tengerre ér. */}
            <path d={GOMB_D} style={{ fill: TERKEP_SZINEK.ocean, stroke: TERKEP_SZINEK.gombKontur }} strokeWidth={0.8} vectorEffect="non-scaling-stroke" onPointerMove={() => setHover(null)} />
            <path d={RACS_D} fill="none" style={{ stroke: TERKEP_SZINEK.racs }} strokeWidth={0.5} vectorEffect="non-scaling-stroke" pointerEvents="none" />
            <TerkepRetegek
              poligonok={poligonok}
              adatok={adatok}
              rekordGeo={rekordGeo}
              szinek={szinek}
              kivalasztott={kivalasztott}
              osszehasonlitas={osszehasonlitas}
              onHover={onHover}
              onSelect={onSelect}
            />
          </g>
        </svg>
        {/* A design „.zm” gombjai: kerekített négyzetek a jobb alsó sarokban. */}
        <div className="absolute right-3 bottom-3 flex flex-col gap-1.5">
          <Button type="button" variant="ghost" size="icon" className={cn(ZOOM_GOMB, LEBEGO)} aria-label="Nagyítás" onClick={() => nagyit(1.5)}><Plus /></Button>
          <Button type="button" variant="ghost" size="icon" className={cn(ZOOM_GOMB, LEBEGO)} aria-label="Kicsinyítés" onClick={() => nagyit(1 / 1.5)}><Minus /></Button>
          <Button type="button" variant="ghost" size="icon" className={cn(ZOOM_GOMB, LEBEGO)} aria-label="Alaphelyzet" onClick={() => regioValaszt('vilag')}><RotateCcw /></Button>
        </div>
        {hover && <TerkepTooltip hover={hover} mutato={mutato} rangsor={rangsor} />}
      </div>
      {jelmagyarazat}
    </div>
  );
}
