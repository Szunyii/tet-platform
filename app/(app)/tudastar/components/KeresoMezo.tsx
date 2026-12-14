import { SearchIcon } from 'lucide-react';
import Form from 'next/form';
import { Button } from '../../../../components/ui/button';
import { tudastarUrl } from '../../../../lib/routes';
import { KeresoBemenet } from './KeresoBemenet';

/**
 * Keresés a tudástárban: GET űrlap a nyitólapra (`?q=`), a Next `Form`-jával kliens-oldali navigációval. A
 * találati lista így linkelhető, és a Vissza gomb is működik. A nyitólapon nagy, lekerekített mező nagyító
 * ikonnal; `kompakt`: a kategória-menü keskeny változata (ikon-gomb).
 */
export function KeresoMezo({ id, q = '', kompakt = false }: { id: string; q?: string; kompakt?: boolean }) {
  return (
    <Form action={tudastarUrl()} role="search" className="flex gap-2">
      <label htmlFor={id} className="sr-only">
        Keresés a tudástárban
      </label>
      {kompakt ? (
        <>
          <KeresoBemenet id={id} q={q} placeholder="Keresés…" />
          <Button type="submit" variant="outline" size="icon" aria-label="Keresés">
            <SearchIcon aria-hidden />
          </Button>
        </>
      ) : (
        <>
          <div className="relative flex min-w-0 flex-1">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground"
            />
            <KeresoBemenet
              id={id}
              q={q}
              placeholder="Keresés: intézmény, program, kulcsszó…"
              className="h-[52px] rounded-[14px] border-border pr-4 pl-11 text-base shadow-card md:text-base"
            />
          </div>
          <Button type="submit" variant="outline" className="h-[52px] rounded-[14px] px-5">
            Keresés
          </Button>
        </>
      )}
    </Form>
  );
}
