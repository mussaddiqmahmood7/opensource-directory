'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Box } from 'lucide-react';
import { AccessibilityToolbar } from '@/components/accessibility-toolbar';
import { Container } from '@/components/ui/container';

const NAV_LINKS = [
  { href: '/browse', label: 'Browse' },
  { href: '/submit', label: 'Submit a Tool' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="border-border bg-background/80 sticky top-0 z-50 border-b backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="text-primary flex items-center gap-2 text-xl font-bold tracking-tight transition-opacity hover:opacity-80"
        >
          <span className="bg-primary text-primary-foreground flex h-8 w-8 items-center justify-center rounded-lg text-sm font-black">
            <Box className="h-5 w-5" />
          </span>
          TiloBox
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <AccessibilityToolbar />
        </nav>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground inline-flex items-center justify-center rounded-md p-2 transition-colors md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </Container>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="border-border bg-background absolute top-full left-0 w-full border-b px-4 pt-2 pb-4 shadow-lg md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md px-3 py-2 text-sm font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="border-border mt-4 border-t pt-4">
            <AccessibilityToolbar />
          </div>
        </div>
      )}
    </header>
  );
}
