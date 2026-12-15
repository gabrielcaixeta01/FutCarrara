import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, JetBrains_Mono, Manrope } from 'next/font/google';
import './globals.css';
import { MobileNav } from '@/components/ui/MobileNav';
import { SplashScreen } from '@/components/ui/SplashScreen';
import { ServiceWorkerRegister } from '@/components/ui/ServiceWorkerRegister';
import { SPLASH_SEEN_KEY } from '@/lib/storage';

// Display: Bricolage Grotesque, que no Google Fonts vai até 800 (ExtraBold),
// pesado o bastante pro título de figurinha; por isso não precisa de Archivo
// Black. Só o peso 800 é carregado, que é o único que a UI usa em display.
const bricolage = Bricolage_Grotesque({
  weight: '800',
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
});

// Mono pros números (placar, rating, contagens), com alinhamento tabular.
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Fut Carrara',
  description: 'Marque quem chegou e tire times equilibrados em segundos.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Fut Carrara',
  },
  icons: {
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#f4ecd8',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${jetbrains.variable} ${manrope.variable}`}
      // O script abaixo marca o <html> antes da hidratação.
      suppressHydrationWarning
    >
      <head>
        {/* Se a abertura já tocou nesta sessão, o CSS a esconde desde o primeiro
            frame (sem piscar a splash num reload). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem(${JSON.stringify(SPLASH_SEEN_KEY)})==='1')document.documentElement.setAttribute('data-splash-seen','')}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-dvh pb-[calc(7rem+env(safe-area-inset-bottom))] font-body">
        <SplashScreen />
        {children}
        <MobileNav />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
