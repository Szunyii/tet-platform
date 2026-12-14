'use client';

import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { Button } from '../../../../components/ui/button';
import {
  iparagSzamok, orszagSzin, szinSkala, TERKEP_SZINEK, type Csoport, type Mutato, type Rangsor, type Tartomany,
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
// `vector-effect: non-scaling-stroke`, hogy nagyításkor ne hízzanak.
//
// Elrendezés (a design.html `.stage`-e): a komponens kitölti a szülő magasságát; az SVG a színpadon
// `meet` illesztéssel középre kerül, a régió-tálca bal felül, a nagyítás jobb alul. A jelmagyarázat –
// a prototípustól eltérően, a felhasználó 2026-12-14-i döntése szerint – a térkép ALATT áll, normál
// folyásban: lebegve elnyelte a bal alsó sarok (Dél-Amerika) egérműveleteit.

/** A térkép „színpada”: lekerekített, halványkék (sötétben mélykék) háttér a gömb mögött. */
const SZINPAD = 'relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-[radial-gradient(120%_90%_at_60%_40%,var(--accent),var(--muted))] shadow-card ring-1 ring-border';

/** A térképre lebegő kezelőelemek (régió-tálca, nagyítás) közös, áttetsző háttere. */
const LEBEGO = 'bg-card/85 shadow-sm ring-1 ring-border backdrop-blur-md';
const ZOOM_GOMB = 'size-9 rounded-[10px] text-foreground hover:bg-card';

export function VilagTerkep({
  adatok, mutato, iparag, kivalasztott, osszehasonlitas, tartomany, csoportok, rangsor, onSelect, onIparag, takart = false,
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
  /** Iparág-szűrő váltása a jelmagyarázat chipjeiről (iparág szerinti csoportosításnál). */
  onIparag: (iparag: string) => void;
  /**
   * xl-en (1280–1535 px) a térkép jobb oldalára úszik az adatlap: a régió-tálca, a nagyítás és a
   * jelmagyarázat ilyenkor balra húzódik, hogy ne kerüljön alá.
   */
  takart?: boolean;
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

  // A jelmagyarázat iparág-chipjeinek számai a SZŰRETLEN adatból (a szűrő váltogatásakor ne ugráljanak); csak iparág szerinti nézetben kellenek.
  const iparagSzamokAdat = useMemo(() => (mutato.kulcs === 'iparag' ? iparagSzamok(adatok) : null), [adatok, mutato.kulcs]);

  const onHover = useCallback<HoverFn>((e, nev, o) => {
    const box = wrapRef.current?.getBoundingClientRect();
    if (!box) return;
    // A nyers kurzor-pozíció és a konténer mérete: a tooltip maga tartja magát a konténeren belül (TerkepTooltip).
    setHover({ nev, o, x: e.clientX - box.left, y: e.clientY - box.top, szelesseg: box.width, magassag: box.height });
  }, []);

  const jelmagyarazat = (
    <div className={cn('px-3 pb-3', takart && 'xl:pr-[404px] 2xl:pr-3')}>
      <Jelmagyarazat
        mutato={mutato}
        tartomany={tartomany}
        csoportok={csoportok}
        iparag={iparag}
        iparagSzamok={iparagSzamokAdat}
        onIparag={onIparag}
      />
    </div>
  );
  const allapotSzoveg = hiba ? 'A térkép nem tölthető be.' : !poligonok ? 'Térkép betöltése…' : null;

  return (
    <div className={SZINPAD}>
      <div ref={wrapRef} className="relative h-[55vh] min-h-[300px] xl:h-auto xl:min-h-[320px] xl:flex-1">
        {allapotSzoveg !== null ? (
          <div className={cn('absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted-foreground', !hiba && 'animate-pulse')}>
            {allapotSzoveg}
          </div>
        ) : (
          <>
            {/* role="img": a poligonok és pinek a segítő technológiának nem interaktívak – a billentyűzetes egyenértékes az OrszagLista (minden ország gomb). */}
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label="TéT attasé posztok világtérképe"
              className="absolute inset-0 block size-full touch-none select-none"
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
                  poligonok={poligonok!}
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
            <div className={cn('absolute right-4 bottom-4 z-[2] flex flex-col gap-1.5', takart && 'xl:right-[408px] 2xl:right-4')}>
              <Button type="button" variant="ghost" size="icon" className={cn(ZOOM_GOMB, LEBEGO)} aria-label="Nagyítás" onClick={() => nagyit(1.5)}><Plus /></Button>
              <Button type="button" variant="ghost" size="icon" className={cn(ZOOM_GOMB, LEBEGO)} aria-label="Kicsinyítés" onClick={() => nagyit(1 / 1.5)}><Minus /></Button>
              <Button type="button" variant="ghost" size="icon" className={cn(ZOOM_GOMB, LEBEGO)} aria-label="Alaphelyzet" onClick={() => regioValaszt('vilag')}><RotateCcw /></Button>
            </div>
            {hover && <TerkepTooltip hover={hover} mutato={mutato} rangsor={rangsor} iparag={iparag} />}
          </>
        )}
        {/* A régió-tálca bal felül lebeg (a design `.mtool`-ja); keskeny színpadon vízszintesen görgethető. */}
        {/* A burok pointer-events-none: a tálca melletti üres sáv ne nyelje el a térkép egérműveleteit; a p-1 a
            gombok fókuszgyűrűjének hely (az overflow-x-auto függőlegesen is vág). */}
        <div className={cn('pointer-events-none absolute top-3 right-3 left-3 z-[2] overflow-x-auto p-1', takart && 'xl:right-[404px] 2xl:right-3')}>
          <RegioGombok aktiv={regio} onValaszt={regioValaszt} className={cn('pointer-events-auto w-max flex-nowrap', LEBEGO)} />
        </div>
      </div>
      {jelmagyarazat}
    </div>
  );
}
