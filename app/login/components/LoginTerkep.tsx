'use client';

import { memo, useMemo } from 'react';
import { useVilagAtlasz } from '../../(app)/terkep/components/useVilagAtlasz';
import { ivUtvonal, proj, RACS_D } from '../../(app)/terkep/components/vetulet';

// A belépő oldal sötét paneljének térképe (a design.html `.lgmap`-je): a szárazföld a /terkep-pel közös
// vetületben és atlaszból (`useVilagAtlasz`, internet nélkül), kiemelt Budapesttel, és Budapestről a posztok
// városáig kirajzolódó ívekkel; az ívek célországai (a posztok székhely-országai) a design.html színeivel
// kiemelve: szárazföld #172D52, hálózati ország #2E5C9A, Magyarország #C9D6EA. Az ívek végén kis pötty (a felhasználó
// kérése, 2026-12-14). A /login nyilvános oldal: az ívek, a végpontok és a célországok kiemelése megjelenik, de felirat,
// országnév és darabszám nincs; a kliens a végpontok koordinátáit és a célországok atlasz-nevét (`geo`) kapja,
// ami a koordinátákból amúgy is kiolvasható.
// Tiszta dekoráció: a képernyőolvasó elől rejtett, az egérkezelést nem fogja el.

/** Kivágás a 960×505-ös vetületi síkon: Észak-Atlanti-óceántól Indiáig, Budapest a közepe táján. */
const VB = { x: 300, y: 10, w: 430, h: 330 };
const BUDAPEST = proj([19.04, 47.5]) ?? [0, 0];

const SZIN = { szarazfold: '#172D52', halozat: '#2E5C9A', hazai: '#C9D6EA' } as const;

const Szarazfold = memo(function Szarazfold({ celorszagok }: { celorszagok: ReadonlySet<string> }) {
  const { poligonok } = useVilagAtlasz();
  if (!poligonok) return null;
  return (
    <g stroke="#0E2348" strokeWidth={0.5}>
      {poligonok.map((p, i) => (
        <path
          key={`${p.nev}-${i}`}
          d={p.d}
          vectorEffect="non-scaling-stroke"
          fill={p.nev === 'Hungary' ? SZIN.hazai : celorszagok.has(p.nev) ? SZIN.halozat : SZIN.szarazfold}
        />
      ))}
    </g>
  );
});

export function LoginTerkep({
  vegek, celorszagok, className,
}: {
  vegek: readonly (readonly [number, number])[];
  /** Az ívek célországainak world-atlas neve (`Orszag.geo`); ezek a hálózati színt kapják. */
  celorszagok: readonly string[];
  className?: string;
}) {
  const celHalmaz = useMemo(() => new Set(celorszagok), [celorszagok]);
  const [bx, by] = BUDAPEST;
  const ivek = useMemo(
    () => vegek.flatMap((ll) => {
      const xy = proj([ll[0], ll[1]]);
      return xy ? [{ d: ivUtvonal([bx, by], xy[0], xy[1]), x: xy[0], y: xy[1] }] : [];
    }),
    [vegek, bx, by],
  );
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <path d={RACS_D} fill="none" stroke="#FFFFFF" strokeOpacity={0.05} vectorEffect="non-scaling-stroke" />
      <Szarazfold celorszagok={celHalmaz} />
      {/* Az ívek vastagsága vetületi egységben, nézetmérettől függően: a `vector-effect: non-scaling-stroke` a
          `pathLength`-es kirajzoló animációt elrontja (a szaggatás képernyő-egységben számolódik, a vonal
          darabokban, nem Budapestről indulva jelenik meg). 900 px alatt a rajz kb. 1:1, fölötte kb. 2–2,5×. */}
      <g fill="none" stroke="#7FA8F5" strokeOpacity={0.55} className="[stroke-width:1.1] min-[900px]:[stroke-width:0.5]">
        {ivek.map(({ d }, i) => (
          <path key={d} d={d} pathLength={1} className="iv-rajz" style={{ animationDelay: `${(i * 0.07).toFixed(2)}s` }} />
        ))}
      </g>
      {/* Az ívek végén kis pötty (felirat nélkül), amely az ív kirajzolódása után tűnik fel (`iv-veg`). A sugár
          vetületi egységben, mint az ívek vastagsága: 900 px alatt a rajz kb. 1:1, fölötte kb. 2–2,5×. */}
      <g fill="#A9C6FF">
        {ivek.map(({ d, x, y }, i) => (
          <circle
            key={d}
            cx={x}
            cy={y}
            r={1.5}
            className="iv-veg [r:2.2] min-[900px]:[r:1.5]"
            style={{ animationDelay: `${(i * 0.07 + 1.1).toFixed(2)}s` }}
          />
        ))}
      </g>
      {/* Pulzáló gyűrű Budapest körül (`pulzus`, globals.css): a skálázás a kör saját közepéről indul. */}
      <circle cx={bx} cy={by} r={5.5} fill="none" stroke="#FFC845" strokeWidth={1.2} vectorEffect="non-scaling-stroke" className="pulzus" />
      <circle cx={bx} cy={by} r={9} fill="#FFC845" fillOpacity={0.14} />
      <circle cx={bx} cy={by} r={5.5} fill="none" stroke="#FFC845" strokeOpacity={0.45} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
      <circle cx={bx} cy={by} r={2.4} fill="#FFC845" />
    </svg>
  );
}
