'use client';

import { memo } from 'react';
import { Button } from '../../../../components/ui/button';
import { REGIOK } from '../../../../lib/terkep-mutatok';
import { cn } from '../../../../lib/utils';

/**
 * Régió-gyorsválasztó a térkép bal felső sarkában, szegmentált tálcaként (a design `.seg`-je); az aktív
 * gomb `aria-pressed`, kártyaszínű kitöltéssel. A `className` a tálca hátterét adja (a térképre lebegve
 * áttetsző). memo: a térkép minden hover-eseménynél renderel, ez a rész nem változik vele.
 */
export const RegioGombok = memo(function RegioGombok({ aktiv, onValaszt, className }: {
  aktiv: string | null;
  onValaszt: (kulcs: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap gap-0.5 rounded-xl p-[3px]', className)} role="group" aria-label="Régió">
      {REGIOK.map((r) => {
        const be = aktiv === r.kulcs;
        return (
          <Button
            key={r.kulcs}
            type="button"
            size="sm"
            variant="ghost"
            className={cn(
              'h-8 rounded-lg px-3 text-[13px]',
              be
                ? 'bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 hover:text-primary-foreground dark:hover:bg-primary/90'
                : 'font-medium text-muted-foreground hover:text-foreground',
            )}
            aria-pressed={be}
            onClick={() => onValaszt(r.kulcs)}
          >
            {r.cimke}
          </Button>
        );
      })}
    </div>
  );
});
