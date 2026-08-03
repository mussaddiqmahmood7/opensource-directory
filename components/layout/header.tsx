'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Menu, X } from 'lucide-react';
import { AccessibilityToolbar } from '@/components/accessibility-toolbar';
import { Container } from '@/components/ui/container';

const NAV_LINKS = [
  { href: '/browse', label: 'Browse' },
  { href: '/submit', label: 'Submit a tool' },
  { href: '/#contact', label: 'Contact' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <header className="border-border bg-background/85 sticky top-0 z-50 border-b backdrop-blur-xl">
      <Container className="flex min-h-17 items-center justify-between gap-4">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="text-foreground flex min-w-0 items-center gap-3 font-black tracking-tight transition-opacity hover:opacity-80"
          aria-label="TiloBox home"
        >
          <span className="bg-primary text-primary-foreground premium-shadow flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <Box className="h-5 w-5" />
          </span>
          <span className="text-xl">TiloBox</span>
          <span className="border-border text-muted-foreground hidden border-l pl-3 text-xs font-medium tracking-normal xl:inline">
            Open tools, clearly.
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <div className="border-border ml-2 border-l pl-3">
            <AccessibilityToolbar />
          </div>
        </nav>

        <button
          type="button"
          className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors md:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </Container>

      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-border bg-background absolute top-full left-0 w-full border-b shadow-2xl md:hidden"
        >
          <Container className="py-4">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-xl px-4 py-3 text-sm font-semibold transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="border-border mt-4 border-t pt-4">
              <p className="text-muted-foreground mb-3 text-xs font-bold tracking-wider uppercase">
                Display preferences
              </p>
              <AccessibilityToolbar />
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
