import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import { Toaster } from '../components/ui/sonner';
import { RENDSZER_TEMA_SZKRIPT, TEMA_COOKIE, temaCookiebol } from '../lib/tema';

export const metadata: Metadata = {
  title: { default: 'NIÜ · Science and Technology Network', template: '%s · NIÜ · Science and Technology Network' },
  description: 'TéT attasé hálózat belső munkakörnyezet',
};

// A színtéma a sütiből (lib/tema.ts): a sötét téma már a szerver-renderelt HTML-ben `dark` osztály, a
// rendszer szerintit az első festés előtti szkript állítja. A `suppressHydrationWarning` azért kell, mert
// ilyenkor a kliens `<html>`-jének osztálya eltérhet a szerverétől, és a fejléc kapcsolója is írja.
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tema = temaCookiebol((await cookies()).get(TEMA_COOKIE)?.value);
  return (
    <html lang="hu" className={tema === 'sotet' ? 'dark' : undefined} data-tema={tema} suppressHydrationWarning>
      <head>
        {/* Mindig renderelődik, és maga nézi a `data-tema`-t: feltételesen a témaváltás utáni kliens-renderben
            új <script> elem jönne létre, amely nem fut le (React-figyelmeztetés). */}
        <script dangerouslySetInnerHTML={{ __html: RENDSZER_TEMA_SZKRIPT }} />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
