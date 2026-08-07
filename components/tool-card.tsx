import Link from 'next/link';
import { ArrowUpRight, Star } from 'lucide-react';
import { ToolLogo } from '@/components/tool-logo';

export type ToolCardProps = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  additionalCategoriesCount?: number;
  imageUrl: string | null;
  starsCount: number | null;
  tags: { name: string; slug: string }[] | null;
};

function formatStars(stars: number | null) {
  if (!stars) return '0';
  return stars >= 1000
    ? `${(stars / 1000).toFixed(1).replace(/\\.0$/, '')}k`
    : stars.toString();
}

export function ToolCard({
  slug,
  name,
  tagline,
  category,
  additionalCategoriesCount,
  imageUrl,
  starsCount,
  tags,
}: ToolCardProps) {
  const displayTags = tags?.slice(0, 3) ?? [];

  return (
    <Link
      href={`/tools/${slug}`}
      className="group border-border bg-card hover:border-primary/40 hover:bg-card/80 focus-visible:border-primary relative flex h-full w-full flex-col overflow-hidden rounded-lg border p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-5"
    >
      <div className="bg-primary/8 pointer-events-none absolute -top-16 -right-16 h-32 w-32 rounded-full opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
      <div className="relative flex items-start gap-3 sm:gap-4">
        <ToolLogo name={name} imageUrl={imageUrl} size={48} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-foreground group-hover:text-primary truncate font-bold transition-colors">
              {name}
            </h3>
            <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs font-semibold">
              <Star className="text-primary h-3.5 w-3.5 fill-current" />
              {formatStars(starsCount)}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-primary bg-primary/10 inline-flex max-w-full truncate rounded-md px-2 py-0.5 text-[0.625rem] font-bold tracking-wider whitespace-nowrap uppercase sm:px-2.5 sm:py-1 sm:text-[0.65rem]">
              {category}
            </span>
            {additionalCategoriesCount && additionalCategoriesCount > 0 ? (
              <span className="text-muted-foreground text-[0.65rem] font-bold tracking-wider uppercase">
                +{additionalCategoriesCount}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <p className="text-muted-foreground relative mt-4 line-clamp-2 hidden flex-1 text-sm leading-6 sm:block">
        {tagline}
      </p>

      <div className="relative mt-3 flex items-end justify-end gap-3 sm:mt-5 sm:justify-between">
        <div className="hidden min-w-0 flex-wrap gap-1.5 sm:flex">
          {displayTags.map((tag) => (
            <span
              key={tag.slug}
              className="bg-muted text-muted-foreground max-w-28 truncate rounded-md px-2 py-1 text-xs"
            >
              {tag.name}
            </span>
          ))}
          {tags && tags.length > 3 && (
            <span className="text-muted-foreground self-center text-[0.65rem]">
              +{tags.length - 3}
            </span>
          )}
        </div>
        <span className="border-border text-muted-foreground group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
