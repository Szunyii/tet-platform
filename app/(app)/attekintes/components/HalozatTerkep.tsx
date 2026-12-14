'use client';

import Link from 'next/link';
import { memo, useMemo } from 'react';
import { buttonVariants } from '../../../../components/ui/button';
import { cn } from '../../../../lib/utils';
import { useVilagAtlasz } from '../../terkep/components/useVilagAtlasz';
import { GOMB_D, ivUtvonal, proj, RACS_D } from '../../terkep/components/vetulet';

// A kezdőlap hálózati térképe (a design `.netmap`): ívek Budapestről a postokig, pinek a postok városnevével, a
// hálózat országai kiemelve, Magyarország sötéten. A vetület és a poligonok a /terkep-pel közösek (`vetulet.ts`,
// `useVilagAtlasz` – modulszinten egyszer töltődnek, internet nélkül); a nézet egy rögzített kivágás, zoom nincs.
// A színek Tailwind-osztályokból jönnek (világos és `.dark` változat), nem JS-ből, így a téma váltása CSS-ben
// történik. Ha van függő igazoláskérés (csak admin kapja meg a propot), a legrégebbihez döntés-kártya kerül a
// poszt mellé; a gombja a /tevekenysegek oldalra visz, itt mutáló művelet nincs.

/** A kivágás a 960×505-ös vetületi síkon: a lakott szélességek Kaliforniától Japánig. */
const VB = { x: 120, y: 18, w: 760, h: 380 };
const FELIRAT_MERET = 7.8;

export interface TerkepPin {
  kulcs: string;
  kod: string;
  orszag: string;
  lonlat: [number, number];
  felirat: string;
}

export interface DontesKartya {
  pinKulcs: string;
  fejlec: string;
  varakozas: string;
  cim: string;
  reszlet: string;
  href: string;
}

interface Props {
  pinek: readonly TerkepPin[];
  /** A hálózat országainak world-atlas nevei (kiemelt kitöltés). */
  halozatGeok: readonly string[];
  hazaiGeo: string;
  budapest: [number, number];
  leiras: string;
  cimke: string;
  dontes: DontesKartya | null;
}

interface Pont extends TerkepPin {
  x: number;
  y: number;
  /** A felirat helye, ha elfér; különben `null` (a pin a nevét a linkje leírásában akkor is kimondja). */
  feliratX: number | null;
}

/** Mohó elhelyezés: a Budapesttől távolabbi pinek kapnak előbb feliratot; ami ütközne, az felirat nélkül marad. */
function feliratokkal(pinek: readonly TerkepPin[], bp: [number, number]): Pont[] {
  const pontok = pinek.flatMap((p) => {
    const xy = proj(p.lonlat);
    return xy ? [{ ...p, x: xy[0], y: xy[1], feliratX: null as number | null }] : [];
  });
  const foglalt: [number, number, number, number][] = [[bp[0] - 9, bp[1] - 9, bp[0] + 9, bp[1] + 9]];
  for (const p of pontok) foglalt.push([p.x - 3, p.y - 3, p.x + 3, p.y + 3]);
  const sorrend = [...pontok].sort((a, b) => Math.hypot(b.x - bp[0], b.y - bp[1]) - Math.hypot(a.x - bp[0], a.y - bp[1]));
  for (const p of sorrend) {
    const szel = p.felirat.length * FELIRAT_MERET * 0.56;
    const doboz: [number, number, number, number] = [p.x + 4, p.y - FELIRAT_MERET * 0.75, p.x + 6 + szel, p.y + FELIRAT_MERET * 0.4];
    const utkozik = foglalt.some(
      ([x0, y0, x1, y1]) => !(doboz[2] < x0 || doboz[0] > x1 || doboz[3] < y0 || doboz[1] > y1),
    );
    if (utkozik || doboz[2] > VB.x + VB.w) continue;
    p.feliratX = p.x + 4.5;
    foglalt.push(doboz);
  }
  return pontok;
}

const Orszagok = memo(function Orszagok({ halozatGeok, hazaiGeo }: { halozatGeok: readonly string[]; hazaiGeo: string }) {
  const { poligonok } = useVilagAtlasz();
  const halozat = useMemo(() => new Set(halozatGeok), [halozatGeok]);
  if (!poligonok) return null;
  return (
    <g className="stroke-white dark:stroke-[#0E2348]" strokeWidth={0.5}>
      {poligonok.map((p, i) => (
        <path
          key={`${p.nev}-${i}`}
          d={p.d}
          vectorEffect="non-scaling-stroke"
          className={
            p.nev === hazaiGeo
              ? 'fill-[#0B1D3A] dark:fill-[#C9D6EA]'
              : halozat.has(p.nev)
                ? 'fill-[#AFC2DE] dark:fill-[#24497F]'
                : 'fill-[#CBD7E8] dark:fill-[#172D52]'
          }
        />
      ))}
    </g>
  );
});

export function HalozatTerkep({ pinek, halozatGeok, hazaiGeo, budapest, leiras, cimke, dontes }: Props) {
  const bp = useMemo(() => proj(budapest) ?? [0, 0], [budapest]) as [number, number];
  const pontok = useMemo(() => feliratokkal(pinek, bp), [pinek, bp]);
  const dontesPont = dontes ? pontok.find((p) => p.kulcs === dontes.pinKulcs) ?? null : null;
  const px = dontesPont ? ((dontesPont.x - VB.x) / VB.w) * 100 : 0;
  const py = dontesPont ? ((dontesPont.y - VB.y) / VB.h) * 100 : 0;
  // A kártya a pin bal oldalára kerül, a térkép bal felén lévő pinnél a jobbra.
  const balra = px > 45;

  return (
    <div className="relative flex flex-col overflow-hidden rounded-[18px] bg-[#E3EBF6] shadow-[inset_0_0_0_1px_rgba(11,29,58,.06),0_30px_60px_-40px_rgba(11,29,58,.45)] md:block md:aspect-[2/1] md:rounded-[24px] dark:bg-[#0E2348] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,.07),0_30px_80px_-40px_rgba(0,0,0,.8)]">
      <svg
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid slice"
        role="group"
        aria-label={leiras}
        className="relative aspect-[2/1] w-full text-[#0B1D3A] md:absolute md:inset-0 md:h-full dark:text-white"
      >
        <path d={GOMB_D} className="fill-[#E3EBF6] dark:fill-[#0E2348]" />
        <path d={RACS_D} fill="none" stroke="currentColor" strokeOpacity={0.05} vectorEffect="non-scaling-stroke" />
        <Orszagok halozatGeok={halozatGeok} hazaiGeo={hazaiGeo} />
        <g fill="none">
          {/* Az ívek betöltéskor kirajzolódnak (a design.html `.arc`-ja: `iv-rajz` a globals.css-ben, ívenként
              70 ms késéssel; csökkentett mozgásnál azonnal teljesek). A vastagság vetületi egységben, nézetméret
              szerint: a `non-scaling-stroke` a `pathLength`-es animációt elrontaná (a szaggatás képernyő-egységben
              számolódna). md alatt a rajz kb. 0,5×, fölötte kb. 1,5× méretű. */}
          {pontok.map((p, i) => {
            const forro = dontesPont?.kulcs === p.kulcs;
            return (
              <path
                key={p.kulcs}
                d={ivUtvonal(bp, p.x, p.y)}
                pathLength={1}
                style={{ animationDelay: `${(i * 0.07).toFixed(2)}s` }}
                className={cn(
                  'iv-rajz',
                  forro
                    ? 'stroke-[#E0A100] [stroke-width:3.6] md:[stroke-width:1.2] dark:stroke-[#FFC845]'
                    : 'stroke-[#2F5BEA]/40 [stroke-width:2.2] md:[stroke-width:0.75] dark:stroke-[#7FA8F5]/55',
                )}
              />
            );
          })}
        </g>
        <circle cx={bp[0]} cy={bp[1]} r={11} className="fill-[#0B1D3A]/10 dark:fill-white/20" />
        <circle
          cx={bp[0]}
          cy={bp[1]}
          r={2.7}
          strokeWidth={0.8}
          className="fill-[#0B1D3A] stroke-white dark:fill-white dark:stroke-[#0B1D3A]"
        />
        <g>
          {pontok.map((p) => {
            const forro = dontesPont?.kulcs === p.kulcs;
            return (
              // `Link` SVG-n belül is SVG-<a>-t ad (a React a szülő névterét örökli): kliens-oldali navigáció.
              <Link key={p.kulcs} href={`/orszagprofil/${encodeURIComponent(p.kod)}`} className="group outline-none">
                <title>{`${p.felirat} (${p.orszag}) – országprofil`}</title>
                <circle cx={p.x} cy={p.y} r={8} fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={6.5}
                  fill="none"
                  strokeWidth={1.4}
                  className="stroke-ring opacity-0 group-focus-visible:opacity-100"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={forro ? 7 : 4.8}
                  className={forro ? 'fill-[#FFC845]/45' : 'fill-[#8FB6FF]/45 dark:fill-[#8FB6FF]/35'}
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={forro ? 2.6 : 1.9}
                  strokeWidth={forro ? 0 : 0.7}
                  className={forro ? 'fill-[#FFC845]' : 'fill-[#0B1D3A] stroke-white dark:fill-[#E6F0FF] dark:stroke-[#0B1D3A]'}
                />
                {p.feliratX !== null && (
                  <text
                    x={p.feliratX}
                    y={p.y + FELIRAT_MERET * 0.36}
                    fontSize={FELIRAT_MERET}
                    strokeWidth={2.4}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    className="pointer-events-none fill-[#24324D] stroke-[#E3EBF6] font-medium dark:fill-[#B9CBEA] dark:stroke-[#0B1D3A]"
                  >
                    {p.felirat}
                  </text>
                )}
              </Link>
            );
          })}
        </g>
      </svg>

      <p className="absolute top-4 right-[18px] hidden items-center gap-2 rounded-full border border-[rgba(11,29,58,.08)] bg-white/80 px-3 py-[7px] text-[13px] text-[#24324D] backdrop-blur-[8px] md:flex dark:border-white/10 dark:bg-[rgba(11,29,58,.6)] dark:text-[#C3D0E6]">
        <i aria-hidden className="size-2 rounded-full bg-[#0B1D3A] shadow-[0_0_0_4px_rgba(11,29,58,.12)] dark:bg-white dark:shadow-[0_0_0_4px_rgba(255,255,255,.15)]" />
        {cimke}
      </p>

      {dontes && (
        <article
          aria-labelledby="attekintes-dontes-cim"
          className="relative m-2.5 mt-0 flex flex-col gap-1.5 rounded-[14px] bg-white px-[18px] pt-4 pb-4 text-[#0B1A33] shadow-felugro md:absolute md:top-(--dontes-y) md:left-(--dontes-x) md:m-0 md:w-[300px] md:rounded-2xl"
          // A pozíció csak md fölött (abszolút kártya) érvényes; alatta a kártya a térkép alatt, folyásban áll,
          // és egy inline `left`/`top` relatív eltolásként kitolná a dobozból.
          style={
            (dontesPont
              ? {
                  '--dontes-x': balra ? `clamp(12px, calc(${px}% - 316px), calc(100% - 312px))` : `clamp(12px, calc(${px}% + 16px), calc(100% - 312px))`,
                  '--dontes-y': `clamp(12px, calc(${py}% - 30px), calc(100% - 200px))`,
                }
              : { '--dontes-x': '18px', '--dontes-y': '16px' }) as React.CSSProperties
          }
        >
          <i aria-hidden className="absolute top-0 left-[18px] h-1 w-11 rounded-b-[4px] bg-highlight" />
          <div className="flex justify-between gap-2.5 text-[12.5px] whitespace-nowrap text-[#5B6880]">
            <span className="truncate">{dontes.fejlec}</span>
            <b className="font-semibold text-[#7A5300]">{dontes.varakozas}</b>
          </div>
          <h2 id="attekintes-dontes-cim" className="text-[16px] leading-[1.3] font-semibold">{dontes.cim}</h2>
          <p className="text-[13px] text-[#3A4760]">{dontes.reszlet}</p>
          <div className="mt-1.5 flex gap-2">
            <Link
              href={dontes.href}
              className={cn(buttonVariants({ size: 'sm' }), 'h-8 bg-[#0B1D3A] px-3 text-white hover:bg-[#0B1D3A]/85 hover:text-white')}
            >
              Döntés megnyitása
            </Link>
          </div>
        </article>
      )}
    </div>
  );
}
