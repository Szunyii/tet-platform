'use client';

import Link from 'next/link';
import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { buttonVariants } from '../../../../components/ui/button';
import { cn } from '../../../../lib/utils';
import { useVilagAtlasz } from '../../terkep/components/useVilagAtlasz';
import { GOMB_D, ivUtvonal, proj, RACS_D } from '../../terkep/components/vetulet';

// A kezdőlap hálózati térképe (a design `.netmap`): ívek Budapestről a postokig, pinek a postok városnevével, a
// hálózat országai kiemelve, Magyarország sötéten. A vetület és a poligonok a /terkep-pel közösek (`vetulet.ts`,
// `useVilagAtlasz` – modulszinten egyszer töltődnek, internet nélkül); a nézet egy rögzített kivágás, zoom nincs.
// A színek Tailwind-osztályokból jönnek (világos és `.dark` változat), nem JS-ből, így a téma váltása CSS-ben
// történik. Adminnál a legrégebbi függő igazoláskérésekhez (legfeljebb kettő) döntés-kártya kerül a poszt mellé; a
// gombjuk a /tevekenysegek oldalra visz, itt mutáló művelet nincs. Attasénál (`kiemeles`) a saját poszt íve és
// pinje, valamint a saját országai kapnak külön (sárga) színt, a többi poszt a szokásos színű marad; a kártya itt a
// saját rendezendő ügye, a saját pin JOBB oldalán, hogy a kiemelt országot és Budapestet ne takarja.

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
  /** Az ügy azonosítója (a kártya kulcsa; egy poszthoz több kártya is tartozhat). */
  id: string;
  pinKulcs: string;
  fejlec: string;
  varakozas: string;
  cim: string;
  reszlet: string;
  href: string;
  /** A kártya gombjának felirata. */
  gomb: string;
}

interface Props {
  pinek: readonly TerkepPin[];
  /** A hálózat országainak world-atlas nevei (kiemelt kitöltés). */
  halozatGeok: readonly string[];
  hazaiGeo: string;
  budapest: [number, number];
  leiras: string;
  cimke: string;
  dontesek: readonly DontesKartya[];
  /** Attasénál a saját pin(ek) kulcsa és a saját országok world-atlas neve (külön színnel); adminnál `null`. */
  kiemeles: { pinKulcsok: readonly string[]; geok: readonly string[] } | null;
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

/** A döntés-kártya mérete és térközei px-ben (md fölött, abszolút kártyánál). */
const KARTYA = { szel: 300, perem: 12, pinTav: 16, koz: 10, fel: 30 };

interface Hely {
  x: number;
  y: number;
}

/**
 * A kártyák helye a térképen (px). Alapból a pin mellé: a térkép bal felén lévő pinnél jobbra, különben balra, a
 * kártya teteje kicsivel a pin fölött, a dobozon belül tartva. A későbbi kártya, ha egy korábbiba lógna, a pinje
 * másik oldalára, vagy egy korábbi kártya alá/fölé kerül – a jelöltek közül az alaphelyéhez legközelebbi, ütközés
 * nélküli helyre; ha egyik sem fér el, az alaphelyén marad.
 */
function kartyaHelyek(
  pinek: readonly { px: number; py: number }[],
  magassagok: readonly number[],
  W: number,
  H: number,
  jobbra: boolean,
): Hely[] {
  const { szel, perem, pinTav, koz, fel } = KARTYA;
  const xKorlat = (x: number) => Math.min(Math.max(x, perem), W - szel - perem);
  const yKorlat = (y: number, h: number) => Math.max(perem, Math.min(y, H - h - perem));
  const helyek: Hely[] = [];
  pinek.forEach(({ px, py }, i) => {
    const h = magassagok[i];
    const x = px * W;
    const balra = px > 0.45;
    // `jobbra` (attasé): a kártya teteje a pin alatt, hogy a pin felirata és a jobb felső címke látsszon.
    const alap = {
      x: xKorlat(balra && !jobbra ? x - szel - pinTav : x + pinTav),
      y: yKorlat(jobbra ? py * H + koz : py * H - fel, h),
    };
    const utkozik = (c: Hely) =>
      helyek.some((q, j) => c.x < q.x + szel + koz && q.x < c.x + szel + koz && c.y < q.y + magassagok[j] + koz && q.y < c.y + h + koz);
    if (!utkozik(alap)) {
      helyek.push(alap);
      return;
    }
    const jeloltek: Hely[] = [{ x: xKorlat(balra && !jobbra ? x + pinTav : x - szel - pinTav), y: alap.y }];
    helyek.forEach((q, j) => {
      jeloltek.push({ x: alap.x, y: q.y + magassagok[j] + koz }, { x: alap.x, y: q.y - h - koz });
    });
    const jo = jeloltek
      .filter((c) => c.y >= perem && c.y + h <= H - perem && !utkozik(c))
      .sort((a, b) => Math.hypot(a.x - alap.x, a.y - alap.y) - Math.hypot(b.x - alap.x, b.y - alap.y));
    helyek.push(jo[0] ?? alap);
  });
  return helyek;
}

const URES: readonly string[] = [];

const Orszagok = memo(function Orszagok({
  halozatGeok, sajatGeok, hazaiGeo,
}: { halozatGeok: readonly string[]; sajatGeok: readonly string[]; hazaiGeo: string }) {
  const { poligonok } = useVilagAtlasz();
  const halozat = useMemo(() => new Set(halozatGeok), [halozatGeok]);
  const sajat = useMemo(() => new Set(sajatGeok), [sajatGeok]);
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
              : sajat.has(p.nev)
                ? 'fill-[#F2CF6B] dark:fill-[#8A6A12]'
                : halozat.has(p.nev)
                  ? 'fill-[#AFC2DE] dark:fill-[#24497F]'
                  : 'fill-[#CBD7E8] dark:fill-[#172D52]'
          }
        />
      ))}
    </g>
  );
});

export function HalozatTerkep({ pinek, halozatGeok, hazaiGeo, budapest, leiras, cimke, dontesek, kiemeles }: Props) {
  const bp = useMemo(() => proj(budapest) ?? [0, 0], [budapest]) as [number, number];
  const pontok = useMemo(() => feliratokkal(pinek, bp), [pinek, bp]);
  // Kiemelt (sárga) pin és ív: a döntés-kártyás posztok és – attasénál – a saját poszt.
  const forroKulcsok = useMemo(
    () => new Set([...dontesek.map((d) => d.pinKulcs), ...(kiemeles?.pinKulcsok ?? [])]),
    [dontesek, kiemeles],
  );
  // A kártyák pinjének helye a térkép arányában (0–1); a nézet md fölött pontosan a 2:1-es kivágás, ezért a
  // vetületi koordináta egyenesen arányos a doboz méretével.
  const kartyaPinek = useMemo(
    () =>
      dontesek.map((d) => {
        const p = pontok.find((q) => q.kulcs === d.pinKulcs);
        return p ? { px: (p.x - VB.x) / VB.w, py: (p.y - VB.y) / VB.h } : null;
      }),
    [dontesek, pontok],
  );

  // A végleges helyet a mért méretekből a `kartyaHelyek` adja (a kártyák ne fedjék egymást); a mérésig – és a
  // szerveren – a CSS-es becslés áll. md alatt a kártyák a térkép alatt, folyásban vannak: ott nincs hely.
  // Attasénál a kártya mindig a pin jobb oldalára kerül: balra az európai pineket, Budapestet és a kiemelt
  // országot takarná (a posztok többsége Európában van).
  const jobbra = kiemeles !== null;
  const dobozRef = useRef<HTMLDivElement>(null);
  const kartyaRefek = useRef<(HTMLElement | null)[]>([]);
  const [helyek, setHelyek] = useState<Hely[] | null>(null);
  useLayoutEffect(() => {
    const doboz = dobozRef.current;
    if (!doboz || dontesek.length === 0) return;
    const szamol = () => {
      const kartyak = kartyaRefek.current.slice(0, dontesek.length);
      const absz = kartyak.every((k) => k && getComputedStyle(k).position === 'absolute');
      if (!absz || kartyaPinek.some((p) => p === null)) {
        setHelyek(null);
        return;
      }
      setHelyek(
        kartyaHelyek(
          kartyaPinek as { px: number; py: number }[],
          kartyak.map((k) => k!.offsetHeight),
          doboz.clientWidth,
          doboz.clientHeight,
          jobbra,
        ),
      );
    };
    szamol();
    const figyelo = new ResizeObserver(szamol);
    figyelo.observe(doboz);
    return () => figyelo.disconnect();
  }, [dontesek, kartyaPinek, jobbra]);

  return (
    <div ref={dobozRef} className="relative flex flex-col overflow-hidden rounded-[18px] bg-[#E3EBF6] shadow-[inset_0_0_0_1px_rgba(11,29,58,.06),0_30px_60px_-40px_rgba(11,29,58,.45)] md:block md:aspect-[2/1] md:rounded-[24px] dark:bg-[#0E2348] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,.07),0_30px_80px_-40px_rgba(0,0,0,.8)]">
      <svg
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        preserveAspectRatio="xMidYMid slice"
        role="group"
        aria-label={leiras}
        className="relative aspect-[2/1] w-full text-[#0B1D3A] md:absolute md:inset-0 md:h-full dark:text-white"
      >
        <path d={GOMB_D} className="fill-[#E3EBF6] dark:fill-[#0E2348]" />
        <path d={RACS_D} fill="none" stroke="currentColor" strokeOpacity={0.05} vectorEffect="non-scaling-stroke" />
        <Orszagok halozatGeok={halozatGeok} sajatGeok={kiemeles?.geok ?? URES} hazaiGeo={hazaiGeo} />
        <g fill="none">
          {/* Az ívek betöltéskor kirajzolódnak (a design.html `.arc`-ja: `iv-rajz` a globals.css-ben, ívenként
              70 ms késéssel; csökkentett mozgásnál azonnal teljesek). A vastagság vetületi egységben, nézetméret
              szerint: a `non-scaling-stroke` a `pathLength`-es animációt elrontaná (a szaggatás képernyő-egységben
              számolódna). md alatt a rajz kb. 0,5×, fölötte kb. 1,5× méretű. */}
          {pontok.map((p, i) => {
            const forro = forroKulcsok.has(p.kulcs);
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
            const forro = forroKulcsok.has(p.kulcs);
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
        {kiemeles && kiemeles.pinKulcsok.length > 0 && (
          <>
            <span aria-hidden className="text-[#5B6880] dark:text-[#8FA3C4]">·</span>
            <i aria-hidden className="size-2 rounded-full bg-[#FFC845] shadow-[0_0_0_4px_rgba(255,200,69,.3)]" />
            saját posztod
          </>
        )}
      </p>

      {dontesek.map((dontes, i) => {
        const pin = kartyaPinek[i];
        const hely = helyek?.[i];
        const cimId = `attekintes-dontes-cim-${i}`;
        // Becslés a mérésig: a CSS a pin felé igazít, 200 px-es kártyamagassággal.
        const becsles = pin
          ? {
              '--dontes-x':
                pin.px > 0.45 && !jobbra
                  ? `clamp(12px, calc(${pin.px * 100}% - 316px), calc(100% - 312px))`
                  : `clamp(12px, calc(${pin.px * 100}% + 16px), calc(100% - 312px))`,
              '--dontes-y': `clamp(12px, calc(${pin.py * 100}% ${jobbra ? '+ 10px' : '- 30px'}), calc(100% - 200px))`,
            }
          : { '--dontes-x': '18px', '--dontes-y': `${16 + i * 210}px` };
        return (
          <article
            key={dontes.id}
            ref={(el) => {
              kartyaRefek.current[i] = el;
            }}
            aria-labelledby={cimId}
            className="relative m-2.5 mt-0 flex flex-col gap-1.5 rounded-[14px] bg-white px-[18px] pt-4 pb-4 text-[#0B1A33] shadow-felugro md:absolute md:top-(--dontes-y) md:left-(--dontes-x) md:m-0 md:w-[300px] md:rounded-2xl"
            // A pozíció csak md fölött (abszolút kártya) érvényes; alatta a kártya a térkép alatt, folyásban áll,
            // és egy inline `left`/`top` relatív eltolásként kitolná a dobozból.
            style={(hely ? { '--dontes-x': `${hely.x}px`, '--dontes-y': `${hely.y}px` } : becsles) as React.CSSProperties}
          >
            <i aria-hidden className="absolute top-0 left-[18px] h-1 w-11 rounded-b-[4px] bg-highlight" />
            <div className="flex justify-between gap-2.5 text-[12.5px] whitespace-nowrap text-[#5B6880]">
              <span className="truncate">{dontes.fejlec}</span>
              <b className="font-semibold text-[#7A5300]">{dontes.varakozas}</b>
            </div>
            <h2 id={cimId} className="text-[16px] leading-[1.3] font-semibold">{dontes.cim}</h2>
            <p className="text-[13px] text-[#3A4760]">{dontes.reszlet}</p>
            <div className="mt-1.5 flex gap-2">
              <Link
                href={dontes.href}
                className={cn(buttonVariants({ size: 'sm' }), 'h-8 bg-[#0B1D3A] px-3 text-white hover:bg-[#0B1D3A]/85 hover:text-white')}
              >
                {dontes.gomb}
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
