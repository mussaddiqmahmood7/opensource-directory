import { ToolCard } from '@/components/tool-card';
import { getTrendingListings } from '@/lib/queries/trending';
import { Container } from '@/components/ui/container';

export async function TrendingSection() {
  const trending = await getTrendingListings(6);

  if (trending.length === 0) return null;

  return (
    <Container className="py-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-foreground text-2xl font-bold tracking-tight">
            Top Trending This Week
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Tools gaining the most stars recently.
          </p>
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {trending.map((tool) => (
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
  );
}
