import Link from 'next/link';
import { getBrowseStats } from '@/lib/queries/stats';
import { Container } from '@/components/ui/container';
import {
  Code,
  Cloud,
  Cpu,
  Scale,
  Star,
  FolderOpen,
  ChevronRight,
} from 'lucide-react';

function getCategoryIcon(name: string, className?: string) {
  const n = name.toLowerCase();
  if (n.includes('open source')) return <Code className={className} />;
  if (n.includes('saas')) return <Cloud className={className} />;
  if (n.includes('ai')) return <Cpu className={className} />;
  return <FolderOpen className={className} />;
}

export async function CategoriesSection() {
  const stats = await getBrowseStats();

  const CardWrapper = ({
    href,
    icon,
    title,
    count,
  }: {
    href: string;
    icon: React.ReactNode;
    title: string;
    count: number;
  }) => (
    <Link
      href={href}
      className="group border-border bg-card hover:border-primary/50 relative flex w-full items-center justify-between overflow-hidden rounded-xl border p-4 transition-all duration-300 hover:shadow-md"
    >
      <div className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/5 to-transparent transition-transform duration-500 group-hover:translate-x-full dark:via-white/10" />
      <div className="flex items-center gap-3">
        <div className="text-muted-foreground group-hover:text-primary transition-colors">
          {icon}
        </div>
        <span className="font-medium">{title}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-xs font-semibold">
          {count}
        </span>
        <ChevronRight className="text-muted-foreground group-hover:text-primary h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );

  return (
    <section className="section-base border-border border-b">
      <Container className="py-16 sm:py-20">
        <div className="mb-12 flex flex-col items-center justify-center text-center">
          <h2 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
            Browse Directory
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl text-lg">
            Discover tools by category, license type, or popularity.
          </p>
        </div>

        <div className="flex flex-col gap-12">
          {/* Categories Section */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 rounded-lg p-2.5">
                <FolderOpen className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-2xl font-bold">Categories</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {stats.categories.map((cat) => (
                <CardWrapper
                  key={cat.name}
                  href={`/browse?categories=${encodeURIComponent(cat.name)}`}
                  icon={getCategoryIcon(cat.name, 'h-5 w-5')}
                  title={cat.name}
                  count={cat.count}
                />
              ))}
            </div>
          </div>

          {/* Licenses Section */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 rounded-lg p-2.5">
                <Scale className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-2xl font-bold">Licenses</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {stats.licenses.map((lic) => (
                <CardWrapper
                  key={lic.name}
                  href={`/browse?licenses=${encodeURIComponent(lic.name)}`}
                  icon={<Scale className="h-5 w-5" />}
                  title={lic.name}
                  count={lic.count}
                />
              ))}
            </div>
          </div>

          {/* Stars Section */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 rounded-lg p-2.5">
                <Star className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-2xl font-bold">Popularity</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {stats.stars.map((star) => (
                <CardWrapper
                  key={star.name}
                  href={`/browse?stars=${encodeURIComponent(star.name)}`}
                  icon={<Star className="h-5 w-5" />}
                  title={star.name}
                  count={star.count}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
