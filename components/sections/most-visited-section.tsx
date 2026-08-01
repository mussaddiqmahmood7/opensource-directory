import { ToolCard } from '@/components/tool-card';
import { getMostVisitedListings } from '@/lib/queries/trending';

export async function MostVisitedSection() {
  const mostVisited = await getMostVisitedListings(6);

  if (mostVisited.length === 0) return null;

  return (
    <section className="bg-muted/30 border-border border-y py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-foreground text-2xl font-bold tracking-tight">
            Most Visited
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            The most popular tools in our directory.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mostVisited.map((tool) => (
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
      </div>
    </section>
  );
}
