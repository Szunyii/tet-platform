// Gyűrűs mini-diagram (a design `ring()`-je): halvány alapkör (`currentColor`), rajta az arány íve. Díszítő elem
// (`aria-hidden`): az értéket mindig szöveg is kiírja mellette. Server Component, állapot nélkül.

interface Props {
  /** Az arány 0 és 1 között; 0-nál az ív nem látszik. */
  arany: number;
  meret: number;
  /** Az ív színe (CSS-szín vagy `url(#…)` gradiens). */
  szin: string;
  vastagsag?: number;
  className?: string;
  /** Az ív alá kerülő `<defs>` (pl. a gradiens). */
  defs?: React.ReactNode;
}

export function Gyuru({ arany, meret, szin, vastagsag = 6, className, defs }: Props) {
  const r = (meret - vastagsag) / 2;
  const kerulet = 2 * Math.PI * r;
  const p = Math.min(1, Math.max(0, arany));
  const kozep = meret / 2;
  return (
    <svg className={className} width={meret} height={meret} viewBox={`0 0 ${meret} ${meret}`} aria-hidden="true">
      {defs && <defs>{defs}</defs>}
      <circle cx={kozep} cy={kozep} r={r} fill="none" stroke="currentColor" strokeOpacity={0.14} strokeWidth={vastagsag} />
      {p > 0 && (
        <circle
          cx={kozep}
          cy={kozep}
          r={r}
          fill="none"
          stroke={szin}
          strokeWidth={vastagsag}
          strokeLinecap="round"
          strokeDasharray={`${kerulet * p} ${kerulet}`}
          transform={`rotate(-90 ${kozep} ${kozep})`}
        />
      )}
    </svg>
  );
}
