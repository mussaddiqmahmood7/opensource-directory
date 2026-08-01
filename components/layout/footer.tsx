import Link from 'next/link';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-border bg-background mt-auto border-t">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="text-muted-foreground flex items-center gap-2 text-sm">
          <span>© {currentYear} TiloBox.</span>
          <span className="hidden sm:inline">
            Built with ❤️ for open-source
          </span>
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
      </div>
    </footer>
  );
}
