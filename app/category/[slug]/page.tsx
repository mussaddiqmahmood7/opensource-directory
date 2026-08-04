import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, FolderOpen, SearchX } from 'lucide-react';
import { ToolCard } from '@/components/tool-card';
import { Container } from '@/components/ui/container';
import { getListingsByCategory } from '@/lib/queries/listings';

const CATEGORIES = {
  'open-source': {
    name: 'Open Source',
    description:
      'Explore transparent, community-built software you can inspect, adapt, and own.',
  },
  'free-saas': {
    name: 'Free SaaS',
    description:
      'Find capable hosted products with genuinely useful free plans and clear value.',
  },
  'ai-models': {
    name: 'AI Models',
    description:
      'Discover practical, accessible models and AI resources for real-world projects.',
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES[slug as keyof typeof CATEGORIES];

  if (!category) return {};

  return {
    title: `${category.name} Tools`,
    description: `${category.description} Browse curated options on TiloBox.`,
    alternates: { canonical: `https://tilobox.com/category/${slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = CATEGORIES[slug as keyof typeof CATEGORIES];

  if (!category) notFound();

  const categoryListings = await getListingsByCategory(category.name, 100);

  return (
    <section className="py-10 sm:py-16">
      <Container>
        <Link
          href="/browse"
          className="text-muted-foreground hover:text-primary mb-7 inline-flex min-h-10 items-center gap-2 text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to directory
        </Link>

        <div className="border-primary/15 bg-card premium-shadow relative isolate mb-10 overflow-hidden rounded-3xl border px-6 py-10 sm:px-10">
          <div className="site-grid pointer-events-none absolute inset-0 -z-20 [mask-image:linear-gradient(to_right,black,transparent)] opacity-30" />
          <div className="bg-primary/10 pointer-events-none absolute -top-24 -right-20 -z-10 h-64 w-64 rounded-full blur-3xl" />
          <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
            <FolderOpen className="h-4 w-4" /> Curated category
          </div>
          <h1 className="text-foreground mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            {category.name} tools
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-lg leading-8">
            {category.description}
          </p>
          <span className="border-border bg-background/70 text-muted-foreground mt-6 inline-flex rounded-full border px-3 py-1.5 text-xs font-bold">
            {categoryListings.length}{' '}
            {categoryListings.length === 1 ? 'tool' : 'tools'} available
          </span>
        </div>

        {categoryListings.length === 0 ? (
          <div className="border-border bg-card rounded-3xl border p-8 text-center sm:p-14">
            <SearchX className="text-primary mx-auto h-8 w-8" />
            <h2 className="text-foreground mt-4 text-xl font-bold">
              No tools here yet
            </h2>
            <p className="text-muted-foreground mx-auto mt-2 max-w-md leading-6">
              We are still curating this category. Browse the full directory or
              submit a worthy addition.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/browse"
                className="bg-primary text-primary-foreground inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold"
              >
                Browse all tools
              </Link>
              <Link
                href="/submit"
                className="border-border hover:bg-muted inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-sm font-bold"
              >
                Submit a tool
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {categoryListings.map((tool) => (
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
        )}
      </Container>
    </section>
  );
}
