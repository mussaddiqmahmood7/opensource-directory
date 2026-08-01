import { ToolCard } from '@/components/tool-card';
import { getFeaturedListings } from '@/lib/queries/listings';

export async function FeaturedSection() {
  const featured = await getFeaturedListings();

  if (featured.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-foreground text-2xl font-bold tracking-tight">
          Featured Tools
        </h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Hand-picked recommendations by the TiloBox team.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
    </section>
  );
}
