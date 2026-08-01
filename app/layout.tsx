import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import './globals.css';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'TiloBox — Discover Free & Open Source Tools',
    template: '%s | TiloBox',
  },
  description:
    'Discover the best free, open-source alternatives to paid tools. Browse developer utilities, AI models, SaaS tools, and self-hosted software — all in one place.',
  metadataBase: new URL('https://tilobox.com'),
  openGraph: {
    type: 'website',
    siteName: 'TiloBox',
    title: 'TiloBox — Discover Free & Open Source Tools',
    description:
      'Discover the best free, open-source alternatives to paid tools.',
    url: 'https://tilobox.com',
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="cyberpunk-slate"
      data-font-size="default"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
