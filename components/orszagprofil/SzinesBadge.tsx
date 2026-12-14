import type { CSSProperties, ReactNode } from 'react';
import { Badge } from '../ui/badge';

/**
 * Szótár-színű pill: a szín (`--c`, inline, mert a térképpel közös szótárból jön, nem Tailwind-tokenből) a
 * szöveg, a keret és a háttér alapja. A szöveg a szín és a `--foreground` keveréke – világos témában
 * sötétebb, sötét témában világosabb lesz, így a sötét (pl. `#334155`) szótárszín is olvasható marad
 * mindkét témában; a keret és a háttér a szín áttetsző változata (a design `.iso` mintája).
 */
export function SzinesBadge({ szin, children }: { szin: string; children: ReactNode }) {
  return (
    <Badge
      variant="outline"
      className="h-auto min-h-[22px] border-[color-mix(in_oklab,var(--c)_35%,transparent)] bg-[color-mix(in_oklab,var(--c)_9%,transparent)] text-[12.5px] text-[color-mix(in_oklab,var(--c)_75%,var(--foreground))] dark:border-[color-mix(in_oklab,var(--c)_55%,transparent)] dark:bg-[color-mix(in_oklab,var(--c)_22%,transparent)] dark:text-[color-mix(in_oklab,var(--c)_40%,var(--foreground))]"
      style={{ '--c': szin } as CSSProperties}
    >
      {children}
    </Badge>
  );
}
