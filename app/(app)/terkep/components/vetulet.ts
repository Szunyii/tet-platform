import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { zoomIdentity, type ZoomTransform } from 'd3-zoom';

// A térkép vetülete és koordinátarendszere (viewBox) – modulszinten, mert rögzített: a poligonok
// path-jai (useVilagAtlasz), a pinek helye (`proj` a TerkepRetegek-ben) és a régió-keretek
// (regioTranszform) is ebből számolnak.

export const W = 960;
export const H = 505;
export const ZOOM_MAX = 8;
export const PIN_R = 5.5;
export const PIN_BELSO_R = 1.8;

/**
 * A számszerű mutató érték nélküli országainak sraffozása: a VilagTerkep `<pattern>`-jének id-ja (a
 * TerkepRetegek `url(#…)`-tal hivatkozik rá).
 */
export const SRAFF_ID = 'terkep-sraff';

// A TerkepRetegek a `data-pinek`, `data-pin`, `data-pin-belso` attribútumokat rendereli, a useTerkepZoom
// ezekkel keresi meg és méretezi át a pineket.
export const PIN_RETEG_SEL = '[data-pinek]';
export const PIN_SEL = 'circle[data-pin]';
export const PIN_BELSO_SEL = 'circle[data-pin-belso]';

export const proj = geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: 'Sphere' });
export const path = geoPath(proj);
export const GOMB_D = path({ type: 'Sphere' }) ?? '';
export const RACS_D = path(geoGraticule10()) ?? '';

/**
 * Ív Budapesttől (`bp`, vetített pont) egy vetített pontig: kvadratikus Bézier, a kontrollpont a felezőpont
 * fölé és oldalra húzva (a design.html `netMap`-je). Az Áttekintés és a belépő oldal térképe közös.
 */
export function ivUtvonal(bp: readonly [number, number], x: number, y: number): string {
  const dx = x - bp[0];
  const dy = y - bp[1];
  const tav = Math.hypot(dx, dy);
  const mx = (bp[0] + x) / 2 - dy * 0.18;
  const my = (bp[1] + y) / 2 - Math.abs(dx) * 0.22 - tav * 0.05;
  return `M${bp[0].toFixed(1)} ${bp[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
}

/**
 * A régió bbox-ának vetített befoglaló téglalapjára illesztett transzformáció. A `zoom.transform`
 * NEM alkalmazza a d3 constrain-jét és a scaleExtent-et, ezért a k ≥ 1 és a translateExtent
 * ([[0, 0], [W, H]]) korlátját itt tartjuk be – különben a nézet lelógna a térképről, és az első
 * húzásnál ugrana.
 */
export function regioTranszform(bbox: [[number, number], [number, number]]): ZoomTransform {
  const [[ny, d], [k, e]] = bbox;
  const pontok: [number, number][] = [
    [ny, d], [k, d], [ny, e], [k, e], [(ny + k) / 2, d], [(ny + k) / 2, e], [ny, (d + e) / 2], [k, (d + e) / 2],
  ];
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of pontok) {
    const q = proj(p);
    if (!q) continue;
    x0 = Math.min(x0, q[0]);
    y0 = Math.min(y0, q[1]);
    x1 = Math.max(x1, q[0]);
    y1 = Math.max(y1, q[1]);
  }
  const kk = Math.min(ZOOM_MAX, Math.max(1, 0.9 / Math.max((x1 - x0) / W, (y1 - y0) / H)));
  const tx = Math.min(0, Math.max(W - kk * W, W / 2 - (kk * (x0 + x1)) / 2));
  const ty = Math.min(0, Math.max(H - kk * H, H / 2 - (kk * (y0 + y1)) / 2));
  return zoomIdentity.translate(tx, ty).scale(kk);
}
