import Link from 'next/link';
import { GitFork, Heart } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { BrandMark } from '@/components/brand-mark';

const FOOTER_LINKS = [
  { href: '/browse', label: 'Browse directory' },
  { href: '/submit', label: 'Submit a tool' },
  { href: '/faq', label: 'FAQ & Help' },
  { href: '/about', label: 'About' },
  { href: '/#contact', label: 'Contact us' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-border bg-card/35 mt-auto border-t">
      <Container className="py-10 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-start">
          <div className="max-w-md">
            <Link
              href="/"
              className="text-foreground inline-flex items-center gap-2.5 text-lg font-black tracking-tight"
            >
              <BrandMark className="h-8 w-8 rounded-lg" />
              TiloBox
            </Link>
            <p className="text-muted-foreground mt-4 text-sm leading-6">
              A free-first directory for discovering credible open-source
              software, free SaaS products, and useful AI tools.
            </p>
          </div>

          <nav
            className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-1"
            aria-label="Footer navigation"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-primary text-sm font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://github.com/mussaddiqmahmood7"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary inline-flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <GitFork className="h-4 w-4" /> GitHub
            </a>
          </nav>
        </div>

        <div className="border-border text-muted-foreground mt-10 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} TiloBox. Open source and community powered.</p>
          <p className="flex items-center gap-1.5">
            Built with <Heart className="text-primary h-3.5 w-3.5" /> for
            makers.
          </p>
        </div>
      </Container>
    </footer>
  );
}
