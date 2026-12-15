'use client';

import { X } from 'lucide-react';
import type { TerkepOrszag } from '../../../../db/queries/orszagprofil';
import { Badge } from '../../../../components/ui/badge';
import { VS_MAX } from '../../../../lib/osszehasonlitas';

/**
 * Az atlasz fölötti eszközsávban: az összehasonlítás-halmaz chipjei az országok színével (a térkép
 * mellett ez a jelmagyarázat) és egy állapotszöveg. Az összehasonlítás magától megjelenik a térkép alatt,
 * amint `minimum` ország van a halmazban; ilyenkor az állapotszöveg oda ugró link.
 */
export function OsszehasonlitasCsik({ orszagok, szinek, minimum, vsTele, onKivesz }: {
  /** A halmaz rekordjai a hozzáadás sorrendjében. */
  orszagok: TerkepOrszag[];
  /** Kód → az ország színe az összehasonlításban. */
  szinek: Readonly<Record<string, string>>;
  /** Ennyi országtól látszik az összehasonlítás (`TerkepAllapot.vsMin`: magyar profil mellett 1, különben 2). */
  minimum: number;
  /** A halmaz tele (`TerkepAllapot.vsTele`). */
  vsTele: boolean;
  onKivesz: (kod: string) => void;
}) {
  // A „+" gombok letiltva, ha tele; a letiltott gombon a title nem jelenik meg, ezért itt a felirat.
  const allapot = vsTele
    ? `Legfeljebb ${VS_MAX} ország`
    : orszagok.length < minimum
      ? 'Válassz még egy országot'
      : null;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[12.5px]">
      <span className="mr-0.5 font-medium text-muted-foreground">Összehasonlítás:</span>
      {orszagok.map((o) => (
        // h-6 + overflow-visible: a Badge alapból h-5 és overflow-hidden, ami levágná a gomb fókuszgyűrűjét.
        <Badge key={o.kod} variant="outline" className="h-7 gap-1.5 overflow-visible bg-card pr-1 pl-2.5 text-[12.5px]">
          {/* Inline style szándékosan: a szín az összehasonlítás palettájából jön (VS_SZINEK). */}
          <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: szinek[o.kod] }} />
          {o.nev}
          <button
            type="button"
            className="rounded-full p-1 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label={`${o.nev} kivétele`}
            onClick={() => onKivesz(o.kod)}
          >
            <X className="size-3" />
          </button>
        </Badge>
      ))}
      {orszagok.length === 0 ? (
        <span className="text-muted-foreground">válassz országot a lista „+” gombjával</span>
      ) : (
        <>
          {allapot && <span className="text-muted-foreground">· {allapot}</span>}
          {orszagok.length >= minimum && <a href="#osszehasonlitas" className="text-link">Ugrás az összehasonlításhoz ↓</a>}
        </>
      )}
    </div>
  );
}
