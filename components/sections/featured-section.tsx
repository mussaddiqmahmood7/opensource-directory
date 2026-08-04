import Link from 'next/link';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import { ToolCard } from '@/components/tool-card';
import { getFeaturedListings } from '@/lib/queries/listings';
import { Container } from '@/components/ui/container';

export async function FeaturedSection() {
  const featured = await getFeaturedListings();

  if (featured.length === 0) return null;

  return (
    <section className="section-alt border-border border-b py-16 sm:py-20">
      <Container>
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
              <BadgeCheck className="h-4 w-4" /> Curated picks
            </div>
            <h2 className="text-foreground mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              Featured tools
            </h2>
            <p className="text-muted-foreground mt-3 max-w-2xl leading-7">
              High-quality projects selected for usefulness, clarity, and
              long-term value.
            </p>
          </div>
          <Link
            href="/browse?view=grid"
            className="text-primary hover:bg-primary/10 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl px-3 text-sm font-bold transition-colors sm:self-auto"
          >
            Explore all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {featured.map((tool) => (
            <ToolCard
              key={tool.slug}
              slug={tool.slug}
              name={tool.name}
              tagline={tool.tagline}
              category={tool.category}
              imageUrl={tool.imageUrl}
              starsCount={tool.starsCount}
              tags={tool.tags}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
