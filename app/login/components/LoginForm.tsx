'use client';

import { Loader2Icon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { signIn } from '../../../lib/auth-client';

// A `md:text-[15px]` csak 768 px-től kicsinyít: alatta az `Input` 16 px-es betűje marad, mert kisebb
// betűnél az iOS fókuszkor ránagyít az oldalra.
const MEZO = 'h-11 rounded-xl px-3.5 transition-[border-color,box-shadow] duration-150 focus-visible:ring-ring/20 md:text-[15px]';

// A design.html `lgbtn`-je (50 px magas, 12 px-es lekerekítés). A közös `Button` négy alapját írja felül, ezért
// egyik sem törölhető: a `bg-clip-border` nélkül a `bg-clip-padding` két oldalt 1-1 px-szel keskenyebb gombot ad
// a mezőknél; a `hover:bg-primary/90` a közös `/80`-nál kevésbé fakít; az `active:…translate-y-0` a közös 1 px-es
// lesüllyedést törli (a nyomás visszajelzése a `scale`); a `disabled:opacity-100` miatt a gomb beküldés közben
// nem halványul. Csökkentett mozgásnál nincs `scale`, ezért ott a lenyomást a halványabb háttér jelzi.
const GOMB = 'relative h-[50px] rounded-xl bg-clip-border text-[15px] transition-[scale,background-color] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-primary/90 active:not-aria-[haspopup]:translate-y-0 disabled:opacity-100 motion-safe:active:scale-[0.98] motion-reduce:active:bg-primary/80';

function hibaSzoveg(error: { code?: string; status?: number }): string {
  if (error.code === 'BANNED_USER') return 'A fiók le van tiltva.';
  if (error.status === 429) return 'Túl sok próbálkozás. Várj néhány másodpercet, majd próbáld újra.';
  // 400 (érvénytelen e-mail formátum) és 401 (rossz e-mail vagy jelszó) egyformán:
  // nem különböztetünk, hogy ne lehessen fiókokat felderíteni.
  if (error.status === 400 || error.status === 401) return 'Hibás e-mail cím vagy jelszó.';
  return 'Bejelentkezés sikertelen, próbáld újra.';
}

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Add meg az e-mail címet és a jelszót.');
      return;
    }
    setError('');
    setPending(true);
    try {
      const res = await signIn.email({ email: trimmedEmail, password });
      if (res.error) {
        setError(hibaSzoveg(res.error));
        setPending(false);
        return;
      }
      // replace: a /login ne maradjon a history-ban (a vissza gomb ne vigyen a loginra).
      // A céloldal RSC-lekérése már az új cookie-val megy, refresh() nem kell.
      router.replace(next);
    } catch {
      // A signIn.email hálózati hibánál dob (nincs válasz), nem { error }-t ad vissza.
      setError('Nem sikerült elérni a szervert. Ellenőrizd a kapcsolatot, és próbáld újra.');
      setPending(false);
    }
  }

  const hasError = Boolean(error);

  return (
    <form onSubmit={onSubmit} className="mt-1.5 flex flex-col" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">E-mail cím</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          autoFocus
          required
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? 'login-hiba' : undefined}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={MEZO}
        />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <Label htmlFor="password">Jelszó</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? 'login-hiba' : undefined}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={MEZO}
        />
      </div>
      {/* A hibasor helye mindig foglalt: egysoros hibánál a középre zárt űrlap nem mozdul el. */}
      <div className="flex min-h-9 items-center py-2">
        {error && (
          <p
            id="login-hiba"
            role="alert"
            className="text-sm text-destructive transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-safe:starting:-translate-y-1"
          >
            {error}
          </p>
        )}
      </div>
      <Button type="submit" disabled={pending} className={GOMB}>
        {pending ? 'Bejelentkezés…' : 'Bejelentkezés'}
        {/* Az ikon abszolút pozíciójú, hogy a felirat középen maradjon. */}
        {pending && (
          <Loader2Icon aria-hidden className="absolute right-4 animate-spin [animation-duration:600ms] motion-reduce:hidden" />
        )}
      </Button>
    </form>
  );
}
