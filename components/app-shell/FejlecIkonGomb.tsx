'use client';

import { forwardRef, type ComponentProps } from 'react';
import { cn } from '../../lib/utils';

/** A fejlécsáv négyzetes ikon-gombja (téma, értesítések), a design.html `.ib` mintájára. */
export const FejlecIkonGomb = forwardRef<HTMLButtonElement, ComponentProps<'button'>>(function FejlecIkonGomb(
  { className, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'relative inline-flex size-[42px] flex-none cursor-pointer items-center justify-center rounded-[9px] border border-input bg-card text-sidebar-menu outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:bg-white/10',
        className,
      )}
      {...props}
    />
  );
});
