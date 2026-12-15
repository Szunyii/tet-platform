import type { IdoszakSor } from '../../../../db/queries/ertekeles';
import { cn } from '../../../../lib/utils';
import { PILL } from './stilus';

/** A félév állapota pillként: nyitott (sárgás), lezárt (zöld), még nem megnyitott (körvonalas). */
export function FelevAllapotPill({ statusz }: { statusz: IdoszakSor['statusz'] | null }) {
  if (statusz === null) {
    return <span className={cn(PILL, 'text-muted-foreground ring-1 ring-inset ring-border')}>Nincs megnyitva</span>;
  }
  return statusz === 'lezart' ? (
    <span className={cn(PILL, 'bg-ok-bg text-ok')}>Lezárva</span>
  ) : (
    <span className={cn(PILL, 'bg-warn-bg text-warn')}>Nyitott</span>
  );
}
