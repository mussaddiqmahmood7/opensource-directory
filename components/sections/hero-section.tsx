import { SearchBar } from '@/components/search-bar';
import Link from 'next/link';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { Container } from '@/components/ui/container';

export function HeroSection() {
  return (
    <section className="bg-background relative overflow-hidden border-b py-20 sm:py-32">
      <Container className="text-center">
        <h1 className="text-foreground text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Discover Free & Open Source Alternatives
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg sm:text-xl">
          Find the best free, open-source software to replace expensive paid
          tools. Discover developer utilities, AI models, SaaS tools, and
          self-hosted software.
        </p>

        <div className="mx-auto mt-10 max-w-2xl sm:mt-12">
          <SearchBar />
        </div>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/browse"
            className="bg-primary text-primary-foreground flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition-opacity hover:opacity-90"
          >
            Browse All Tools
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/submit"
            className="border-border text-foreground hover:bg-muted flex items-center gap-2 rounded-full border px-6 py-3 font-semibold transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Submit a Tool
          </Link>
        </div>
      </Container>

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full overflow-hidden opacity-30">
        <div className="bg-primary/20 absolute top-[-25%] left-1/2 h-200 w-200 -translate-x-1/2 rounded-full blur-[120px]" />
      </div>
    </section>
  );
}
