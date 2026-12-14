import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { biztonsagosNext, type SearchParams } from '../../lib/routes';
import { getSession } from '../../lib/session';
import LoginForm from './components/LoginForm';
import { Vilagterkep } from './components/Vilagterkep';

export const metadata: Metadata = { title: 'Bejelentkezés' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const next = biztonsagosNext((await searchParams).next);
  // Érvényes sessionnel nincs mit keresni itt. Ezt a valódi session dönti el, nem a
  // cookie megléte (lásd proxy.ts kommentjét az elavult cookie-hurokról).
  if (await getSession()) redirect(next);
  return (
    // A színtokenek helyi felülírása (kártyaszöveg, mezőkeret, halvány szöveg, kék, fókuszgyűrű): csak ezen
    // az oldalon érvényes, a komponensek maguktól követik, ezért a globals.css nem változik. A belépő oldal
    // mindig világos, a választott színtémától (lib/tema.ts) függetlenül: a felület- és szövegszíneket is
    // itt rögzítjük, a gomb pedig a 2026-12 előtti oldalsáv-kék marad.
    <main className="mindig-vilagos relative isolate grid min-h-svh place-items-center overflow-clip bg-[#f4f5f7] px-6 py-8 text-foreground [color-scheme:light] [--background:#f4f5f7] [--border:#e3e6ea] [--card:#ffffff] [--card-foreground:#10151d] [--destructive:oklch(0.577_0.245_27.325)] [--foreground:#10151d] [--input:#c5ccd6] [--muted-foreground:#566171] [--primary-foreground:#ffffff] [--primary:#1b3a6b] [--ring:#1f4e9c]">
      <Card className="w-full max-w-[396px] gap-8 rounded-2xl pt-8 shadow-[0_1px_2px_rgb(16_21_29/0.04),0_18px_44px_-20px_rgb(16_21_29/0.16)] [--card-spacing:--spacing(6)] sm:pt-10 sm:[--card-spacing:--spacing(9)]">
        <CardHeader className="justify-items-center gap-2 text-center">
          <p className="text-[13px] text-muted-foreground">Nemzeti Innovációs Ügynökség</p>
          <CardTitle>
            {/* A `9vw` miatt 200%-os böngésző-betűméretnél a cím telefonon is elfér a kártyán; a hosszú név két
                sorba tördelődik, a `text-balance` kiegyensúlyozza a sorokat. */}
            <h1 className="text-[min(2rem,9vw)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
              Science and Technology Network
            </h1>
          </CardTitle>
          <CardDescription className="mt-1 max-w-[280px] text-[15px] leading-normal text-balance">
            A tudományos és technológiai attasék belső munkakörnyezete
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm next={next} />
        </CardContent>
      </Card>
      <Vilagterkep />
    </main>
  );
}
