'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { keresoAttasekAction } from '../../app/(app)/actions';
import { attaseJeloltek, keres, oldalJeloltek, orszagJeloltek, type KeresoAttase, type KeresoJelolt } from '../../lib/kereso';
import { menupontok } from '../../lib/navigacio';
import { cn } from '../../lib/utils';
import { useApp } from './AppContext';

/**
 * Az oldalsáv gyorskeresője (design.html `.srch` + `.res`): oldal, ország, attasé. Akadálymentes combobox
 * (WAI-ARIA 1.2, listás automatikus kiegészítés): a fókusz végig a mezőn marad, a kijelölt találatot az
 * `aria-activedescendant` jelzi; a találati lista csoportjai `role="group"`-ok a (nem fókuszálható)
 * csoportcímükkel. Gépeléskor az első találat kijelölt, ezért az Enter mindig a láthatóan kiemelt sorra
 * visz; ↑/↓ lépked (körbe), Escape bezár és üríti a mezőt, a mezőből kilépve (Tab, kattintás máshová) a
 * lista bezárul. A találatok számát, illetve a „Nincs találat.”-ot egy állandóan jelen lévő `role="status"`
 * régió mondja be. Az attasék listáját az első fókuszkor egyszer kéri le (`keresoAttasekAction`); ha ez
 * elbukik, a következő fókusz újrapróbálja, az oldalak és az országok addig is kereshetők.
 */
export function Kereso() {
  const { user } = useApp();
  const router = useRouter();
  const alapId = useId();
  const listaId = `${alapId}-lista`;
  const opcioId = (i: number) => `${alapId}-opcio-${i}`;

  const [kerdes, setKerdes] = useState('');
  const [nyitva, setNyitva] = useState(false);
  const [aktiv, setAktiv] = useState(-1);
  const [attasek, setAttasek] = useState<readonly KeresoAttase[]>([]);
  const betoltes = useRef(false);
  const dobozRef = useRef<HTMLDivElement>(null);

  const alapJeloltek = useMemo(() => [...oldalJeloltek(menupontok(user.role)), ...orszagJeloltek()], [user.role]);
  const jeloltek = useMemo(() => [...alapJeloltek, ...attaseJeloltek(attasek, user.role)], [alapJeloltek, attasek, user.role]);
  const csoportok = useMemo(() => keres(kerdes, jeloltek), [kerdes, jeloltek]);
  const lapos = useMemo(() => csoportok.flatMap((g) => g.talalatok), [csoportok]);

  // A kifejezés vagy a találatok változásakor (render közben, nem effektben) az első találat a kijelölt.
  const [elozoLapos, setElozoLapos] = useState(lapos);
  if (elozoLapos !== lapos) {
    setElozoLapos(lapos);
    setAktiv(lapos.length > 0 ? 0 : -1);
  }

  const vanKerdes = kerdes.trim() !== '';
  const latszik = nyitva && vanKerdes;
  const listaLatszik = latszik && lapos.length > 0;
  const aktivOpcio = listaLatszik && aktiv >= 0 && aktiv < lapos.length ? aktiv : -1;

  // A kijelölt sor látható maradjon a görgethető listában.
  useEffect(() => {
    if (aktivOpcio < 0) return;
    document.getElementById(`${alapId}-opcio-${aktivOpcio}`)?.scrollIntoView({ block: 'nearest' });
  }, [alapId, aktivOpcio]);

  // Kívülre kattintva (érintve) bezárul.
  useEffect(() => {
    if (!latszik) return;
    const le = (e: PointerEvent) => {
      if (!dobozRef.current?.contains(e.target as Node)) setNyitva(false);
    };
    document.addEventListener('pointerdown', le);
    return () => document.removeEventListener('pointerdown', le);
  }, [latszik]);

  function attasekBetoltese() {
    if (betoltes.current) return;
    betoltes.current = true;
    keresoAttasekAction().then(setAttasek, (err: unknown) => {
      // A következő fókusz újrapróbálja; addig csak az oldalak és az országok kereshetők.
      betoltes.current = false;
      console.error('[kereso] az attasék betöltése sikertelen:', err);
    });
  }

  function ugras(j: KeresoJelolt) {
    setKerdes('');
    setNyitva(false);
    router.push(j.href);
  }

  function billentyu(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!vanKerdes || lapos.length === 0) return;
      e.preventDefault();
      if (!nyitva) {
        setNyitva(true);
        setAktiv(e.key === 'ArrowDown' ? 0 : lapos.length - 1);
        return;
      }
      const lepes = e.key === 'ArrowDown' ? 1 : -1;
      setAktiv((a) => (a < 0 ? (lepes > 0 ? 0 : lapos.length - 1) : (a + lepes + lapos.length) % lapos.length));
    } else if (e.key === 'Enter') {
      if (!listaLatszik) return;
      e.preventDefault();
      const j = lapos[aktivOpcio >= 0 ? aktivOpcio : 0];
      if (j) ugras(j);
    } else if (e.key === 'Escape') {
      if (!kerdes && !nyitva) return;
      e.preventDefault();
      setKerdes('');
      setNyitva(false);
    }
  }

  const allapot = !latszik ? '' : lapos.length === 0 ? 'Nincs találat.' : `${lapos.length} találat.`;

  let sorszam = 0;
  return (
    <div ref={dobozRef} role="search" aria-label="Gyorskereső" className="relative mx-3.5 mb-2.5">
      <input
        type="text"
        role="combobox"
        aria-label="Keresés a platformon"
        aria-autocomplete="list"
        aria-expanded={listaLatszik}
        aria-controls={listaId}
        aria-activedescendant={aktivOpcio >= 0 ? opcioId(aktivOpcio) : undefined}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="go"
        placeholder="Ország, attasé, oldal…"
        value={kerdes}
        onChange={(e) => {
          setKerdes(e.target.value);
          setNyitva(true);
        }}
        onFocus={() => {
          attasekBetoltese();
          setNyitva(true);
        }}
        onBlur={() => setNyitva(false)}
        onKeyDown={billentyu}
        className="h-10 w-full min-w-0 rounded-[9px] border border-sidebar-border bg-sidebar-kereso px-3 text-[14px] text-sidebar-foreground outline-none placeholder:text-sidebar-halvany focus-visible:border-sidebar-ring focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
      />
      <div
        id={listaId}
        role="listbox"
        aria-label="Találatok"
        hidden={!listaLatszik}
        className="absolute inset-x-0 top-[calc(100%+4px)] z-20 max-h-[320px] overflow-y-auto rounded-xl border border-border bg-popover py-1 text-popover-foreground shadow-felugro"
      >
        {listaLatszik &&
          csoportok.map((g) => {
            const cimId = `${alapId}-csoport-${g.csoport}`;
            return (
              <div key={g.csoport} role="group" aria-labelledby={cimId} className="border-t border-border first:border-t-0">
                <div
                  id={cimId}
                  role="presentation"
                  className="px-3 pt-2.5 pb-1 text-[11.5px] font-semibold tracking-[.02em] text-muted-foreground"
                >
                  {g.cim}
                </div>
                {g.talalatok.map((j) => {
                  const i = sorszam++;
                  const on = i === aktivOpcio;
                  return (
                    <div
                      key={j.kulcs}
                      id={opcioId(i)}
                      role="option"
                      aria-selected={on}
                      // A fókusz a mezőn marad: a lenyomás nem veszi el (különben a blur bezárná a listát).
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseMove={() => {
                        if (!on) setAktiv(i);
                      }}
                      onClick={() => ugras(j)}
                      className={cn(
                        'flex cursor-pointer items-baseline justify-between gap-2 px-3 py-2.5 text-[14px] leading-[1.3]',
                        on && 'bg-accent text-accent-foreground',
                      )}
                    >
                      <span className="min-w-0 break-words">
                        {j.felirat}
                        {/* A felolvasott névben a felirat és a típusjelölés ne folyjon egybe. */}
                        <span className="sr-only">, </span>
                      </span>
                      <span title={j.jelolo} className="max-w-[55%] flex-none truncate text-[12px] text-muted-foreground">
                        {j.jelolo}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
      </div>
      {latszik && lapos.length === 0 && (
        <div
          aria-hidden
          className="absolute inset-x-0 top-[calc(100%+4px)] z-20 rounded-xl border border-border bg-popover px-3 py-2.5 text-[14px] text-muted-foreground shadow-felugro"
        >
          Nincs találat.
        </div>
      )}
      <div role="status" className="sr-only">
        {allapot}
      </div>
    </div>
  );
}
