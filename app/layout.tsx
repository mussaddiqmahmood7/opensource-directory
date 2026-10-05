import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { SearchExperienceProvider } from '@/components/search-experience-provider';
import Script from 'next/script';
import './globals.css';

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default:
      'TiloBox — Discover Best Free & Open Source Software & Alternatives',
    template: '%s | TiloBox',
  },
  description:
    'Discover the best free, self-hosted, and open-source alternatives to paid SaaS. Browse turnkey websites, CRM platforms, and open-source business software.',
  keywords: [
    'free open source software',
    'open source alternatives',
    'self hosted tools',
    'free business software',
    'open source directory',
    'best free alternatives',
  ],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tilobox.com'
  ),
  openGraph: {
    type: 'website',
    siteName: 'TiloBox',
    title: 'TiloBox — Discover Best Free & Open Source Software & Alternatives',
    description:
      'Discover the best free, self-hosted, and open-source alternatives to paid SaaS.',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tilobox.com',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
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
      data-theme="soft-slate"
      data-font-size="default"
      data-scroll-behavior="smooth"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=['soft-slate','cyberpunk-slate','classic-obsidian','paper-light','terminal-monochrome'];var f=['small','default','large','xl'];var st=localStorage.getItem('tilobox-theme');var sf=localStorage.getItem('tilobox-font-size');var at=t.includes(st)?st:'soft-slate';document.documentElement.dataset.theme=at;document.documentElement.style.colorScheme=at==='soft-slate'||at==='paper-light'?'light':'dark';if(f.includes(sf))document.documentElement.dataset.fontSize=sf;}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <SearchExperienceProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </SearchExperienceProvider>
      </body>
    </html>
  );
}
