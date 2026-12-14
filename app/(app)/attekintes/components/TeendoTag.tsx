import type { TeendoTonus } from '../../../../lib/attekintes';
import { cn } from '../../../../lib/utils';

// A design pill/tag-je az állapotszín-párokkal; az `out` (még el sem indult) körvonalas.
const TONUS: Record<TeendoTonus, string> = {
  warn: 'bg-warn-bg text-warn',
  ok: 'bg-ok-bg text-ok',
  bad: 'bg-bad-bg text-bad',
  info: 'bg-info-bg text-info',
  out: 'border border-input text-foreground',
};

export function TeendoTag({ tag, surgos }: { tag: { szoveg: string; tonus: TeendoTonus }; surgos?: boolean }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-[12.5px] font-medium', TONUS[tag.tonus])}>
      {tag.szoveg}
      {surgos && <span className="sr-only"> (sürgős)</span>}
    </span>
  );
}
