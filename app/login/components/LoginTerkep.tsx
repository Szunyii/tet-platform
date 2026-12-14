'use client';

import { memo, useMemo } from 'react';
import { useVilagAtlasz } from '../../(app)/terkep/components/useVilagAtlasz';
import { ivUtvonal, proj, RACS_D } from '../../(app)/terkep/components/vetulet';

// A belépő oldal sötét paneljének térképe (a design.html `.lgmap`-je): a szárazföld a /terkep-pel közös
// vetületben és atlaszból (`useVilagAtlasz`, internet nélkül), kiemelt Budapesttel, és Budapestről a posztok
// városáig kirajzolódó ívekkel. A /login nyilvános oldal: a felhasználó döntése (2026-12-14) szerint az ívek
// megjelennek, de pin, felirat, országnév és darabszám nincs, a kliens csak a végpontok koordinátáit kapja.
// Tiszta dekoráció: a képernyőolvasó elől rejtett, az egérkezelést nem fogja el.

/** Kivágás a 960×505-ös vetületi síkon: Észak-Atlanti-óceántól Indiáig, Budapest a közepe táján. */
const VB = { x: 300, y: 10, w: 430, h: 330 };
const BUDAPEST = proj([19.04, 47.5]) ?? [0, 0];

const Szarazfold = memo(function Szarazfold() {
  const { poligonok } = useVilagAtlasz();
  if (!poligonok) return null;
  return (
    <g stroke="#0E2348" strokeWidth={0.5}>
      {poligonok.map((p, i) => (
        <path
          key={`${p.nev}-${i}`}
          d={p.d}
          vectorEffect="non-scaling-stroke"
          fill={p.nev === 'Hungary' ? '#3A66A8' : '#20406F'}
        />
      ))}
    </g>
  );
});

export function LoginTerkep({ vegek, className }: { vegek: readonly (readonly [number, number])[]; className?: string }) {
  const [bx, by] = BUDAPEST;
  const ivek = useMemo(
    () => vegek.flatMap((ll) => {
      const xy = proj([ll[0], ll[1]]);
      return xy ? [ivUtvonal([bx, by], xy[0], xy[1])] : [];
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
      <Szarazfold />
      {/* Az ívek vastagsága vetületi egységben, nézetmérettől függően: a `vector-effect: non-scaling-stroke` a
          `pathLength`-es kirajzoló animációt elrontja (a szaggatás képernyő-egységben számolódik, a vonal
          darabokban, nem Budapestről indulva jelenik meg). 900 px alatt a rajz kb. 1:1, fölötte kb. 2–2,5×. */}
      <g fill="none" stroke="#7FA8F5" strokeOpacity={0.55} className="[stroke-width:1.1] min-[900px]:[stroke-width:0.5]">
        {ivek.map((d, i) => (
          <path key={d} d={d} pathLength={1} className="iv-rajz" style={{ animationDelay: `${(i * 0.07).toFixed(2)}s` }} />
        ))}
      </g>
      <circle cx={bx} cy={by} r={9} fill="#FFC845" fillOpacity={0.14} />
      <circle cx={bx} cy={by} r={5.5} fill="none" stroke="#FFC845" strokeOpacity={0.45} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
      <circle cx={bx} cy={by} r={2.4} fill="#FFC845" />
    </svg>
  );
}
