'use client';

import { memo } from 'react';
import { useVilagAtlasz } from '../../(app)/terkep/components/useVilagAtlasz';
import { proj, RACS_D } from '../../(app)/terkep/components/vetulet';

// A belépő oldal sötét paneljének térképe (a design.html `.lgmap`-je): a szárazföld a /terkep-pel közös
// vetületben és atlaszból (`useVilagAtlasz`, internet nélkül), kiemelt Budapesttel. A /login nyilvános oldal,
// ezért szándékosan nincs rajta poszt, ív vagy országnév, és nem olvas adatbázist (a felhasználó döntése,
// 2026-12-14). Tiszta dekoráció: a képernyőolvasó elől rejtett, az egérkezelést nem fogja el.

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

export function LoginTerkep({ className }: { className?: string }) {
  const [bx, by] = BUDAPEST;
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
      <circle cx={bx} cy={by} r={9} fill="#FFC845" fillOpacity={0.14} />
      <circle cx={bx} cy={by} r={5.5} fill="none" stroke="#FFC845" strokeOpacity={0.45} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
      <circle cx={bx} cy={by} r={2.4} fill="#FFC845" />
    </svg>
  );
}
