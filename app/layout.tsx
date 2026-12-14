import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '../components/ui/sonner';

export const metadata: Metadata = {
  title: { default: 'NIÜ · Science and Technology Network', template: '%s · NIÜ · Science and Technology Network' },
  description: 'TéT attasé hálózat belső munkakörnyezet',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hu">
      <head>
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
