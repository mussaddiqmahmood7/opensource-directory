import Link from 'next/link';
import { Container } from '@/components/ui/container';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-border bg-background/50 mt-auto border-t">
      <Container className="flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <p className="text-muted-foreground text-sm">
            © {currentYear} TiloBox. Open source.
          </p>
        </div>

        <nav className="flex items-center gap-6">
          <Link
            href="/browse"
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            Browse
          </Link>
          <Link
            href="/submit"
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            Submit
          </Link>
          <a
            href="https://github.com/tilobox"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground text-sm transition-colors"
          >
            GitHub
          </a>
        </nav>
      </Container>
    </footer>
  );
}
