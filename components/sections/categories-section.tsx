import Link from 'next/link';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { Code, Cloud, Cpu } from 'lucide-react';
import { Container } from '@/components/ui/container';

export async function CategoriesSection() {
  // Aggregate counts per category for published listings
  const counts = await db
    .select({
      category: listings.category,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(listings)
    .where(eq(listings.status, 'published'))
    .groupBy(listings.category);

  const getCount = (cat: string) =>
    counts.find((c) => c.category?.toLowerCase() === cat.toLowerCase())
      ?.count || 0;

  const categories = [
    {
      name: 'Open Source',
      slug: 'open-source',
      icon: <Code className="h-6 w-6 text-emerald-500" />,
      count: getCount('Open Source'),
    },
    {
      name: 'Free SaaS',
      slug: 'free-saas',
      icon: <Cloud className="h-6 w-6 text-sky-500" />,
      count: getCount('Free SaaS'),
    },
    {
      name: 'AI Models',
      slug: 'ai-models',
      icon: <Cpu className="h-6 w-6 text-violet-500" />,
      count: getCount('AI Models'),
    },
  ];

  return (
    <Container className="py-12">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-foreground text-2xl font-bold tracking-tight">
          Browse by Category
        </h2>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className="group border-border bg-card hover:border-primary/50 flex flex-col items-center rounded-2xl border p-8 text-center transition-all hover:shadow-md"
          >
            <div className="bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-full transition-transform group-hover:scale-110">
              {cat.icon}
            </div>
            <h3 className="text-foreground text-lg font-semibold">
              {cat.name}
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {cat.count} {cat.count === 1 ? 'tool' : 'tools'}
            </p>
          </Link>
        ))}
      </div>
    </Container>
  );
}
