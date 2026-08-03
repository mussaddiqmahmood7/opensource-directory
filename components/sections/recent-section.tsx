import { ToolCard } from '@/components/tool-card';
import { getRecentListings } from '@/lib/queries/listings';
import { Container } from '@/components/ui/container';

export async function RecentSection() {
  const recent = await getRecentListings(6);

  if (recent.length === 0) return null;

  return (
    <Container className="py-12">
      <div className="mb-8">
        <h2 className="text-foreground text-2xl font-bold tracking-tight">
          Recently Added
        </h2>
        <p className="text-muted-foreground mt-2 text-sm">
          The newest tools added to the directory.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recent.map((tool) => (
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
