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
          className="hidden items-center gap-1 lg:flex"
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
          className="border-border text-muted-foreground hover:bg-muted hover:text-foreground relative inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors lg:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          <Menu
            className={`absolute h-5 w-5 transition-all duration-200 ${
              mobileMenuOpen
                ? 'scale-75 rotate-90 opacity-0'
                : 'scale-100 rotate-0 opacity-100'
            }`}
          />
          <X
            className={`absolute h-5 w-5 transition-all duration-200 ${
              mobileMenuOpen
                ? 'scale-100 rotate-0 opacity-100'
                : 'scale-75 -rotate-90 opacity-0'
            }`}
          />
        </button>
      </Container>

      <div
        id="mobile-navigation"
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
        className={`border-border bg-background absolute top-full left-0 grid w-full overflow-hidden border-b shadow-2xl transition-[grid-template-rows,opacity,transform] duration-300 ease-out lg:hidden ${
          mobileMenuOpen
            ? 'translate-y-0 grid-rows-[1fr] opacity-100'
            : 'pointer-events-none -translate-y-2 grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <Container className="py-3">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md px-3 py-2.5 text-sm font-semibold transition-colors"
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
      </div>
    </header>
  );
}
