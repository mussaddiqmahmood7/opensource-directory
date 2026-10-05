import Link from 'next/link';
import { Suspense } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GitFork,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { SearchBar } from '@/components/search-bar';
import { Container } from '@/components/ui/container';

export function HeroSection() {
  return (
    <section className="section-base border-border relative isolate overflow-hidden border-b py-20 sm:py-28 lg:py-32">
      <div className="site-grid pointer-events-none absolute inset-0 -z-20 [mask-image:linear-gradient(to_bottom,black,transparent_92%)] opacity-45" />
      <div className="theme-ambient-glow bg-primary/15 pointer-events-none absolute -top-64 left-1/2 -z-10 h-152 w-152 -translate-x-1/2 rounded-full blur-[120px]" />
      <Container className="text-center">
        <div className="border-primary/25 bg-primary/8 text-primary mx-auto inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-[0.14em] uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          The free-first software directory
        </div>
        <h1 className="text-foreground mx-auto mt-6 max-w-5xl text-4xl leading-[1.06] font-black tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
          Find exceptional tools.
          <span className="text-primary block">Keep your freedom.</span>
        </h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-base leading-7 text-pretty sm:text-xl sm:leading-8">
          Discover carefully reviewed turnkey websites, open-source business software, and web SaaS products—without digging through noisy lists or paid placements.
        </p>

        <div className="mx-auto mt-9 max-w-2xl sm:mt-11">
          <Suspense
            fallback={
              <div
                className="border-border bg-card/90 premium-shadow h-14 w-full animate-pulse rounded-2xl border sm:rounded-full"
                aria-hidden="true"
              />
            }
          >
            <SearchBar />
          </Suspense>
        </div>
        <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link
            href="/browse"
            className="bg-primary text-primary-foreground hover:bg-primary/85 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition-all hover:-translate-y-0.5 sm:rounded-full"
          >
            Browse all tools
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/submit"
            className="border-border bg-card/70 text-foreground hover:border-primary/35 hover:bg-muted inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-6 text-sm font-semibold transition-colors sm:rounded-full"
          >
            <PlusCircle className="h-4 w-4" />
            Submit a tool
          </Link>
        </div>
        <div className="text-muted-foreground mx-auto mt-9 flex max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium sm:text-sm">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="text-primary h-4 w-4" /> Community reviewed
          </span>
          <span className="flex items-center gap-2">
            <GitFork className="text-primary h-4 w-4" /> Open-source signals
          </span>
          <span className="flex items-center gap-2">
            <CheckCircle2 className="text-primary h-4 w-4" /> No paid rankings
          </span>
        </div>
      </Container>
    </section>
  );
}
