import Link from 'next/link';
import { Star } from 'lucide-react';
import { ToolLogo } from '@/components/tool-logo';

export type ToolCardProps = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  imageUrl: string | null;
  starsCount: number | null;
  tags: string[] | null;
};

export function ToolCard({
  slug,
  name,
  tagline,
  category,
  imageUrl,
  starsCount,
  tags,
}: ToolCardProps) {
  const displayTags = tags ? tags.slice(0, 3) : [];

  return (
    <Link
      href={`/tools/${slug}`}
      className="group bg-card border-border hover:border-primary/50 hover:bg-muted/30 flex h-full flex-col overflow-hidden rounded-xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
    >
      <div className="flex items-start gap-4">
        <ToolLogo name={name} imageUrl={imageUrl} size={48} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-foreground group-hover:text-primary truncate font-semibold transition-colors">
              {name}
            </h3>
            <div className="flex items-center gap-1 text-xs font-medium text-amber-500">
              <Star className="h-3 w-3 fill-amber-500" />
              {starsCount
                ? starsCount >= 1000
                  ? `${(starsCount / 1000).toFixed(1)}k`
                  : starsCount
                : 0}
            </div>
          </div>
          <span className="text-primary bg-primary/10 mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase">
            {category}
          </span>
        </div>
      </div>

      <p className="text-muted-foreground mt-4 line-clamp-2 flex-1 text-sm">
        {tagline}
      </p>

      {displayTags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {displayTags.map((tag) => (
            <span
              key={tag}
              className="bg-muted text-muted-foreground rounded-md px-2 py-1 text-xs"
            >
              {tag}
            </span>
          ))}
          {tags && tags.length > 3 && (
            <span className="text-muted-foreground self-center pl-1 text-[10px]">
              +{tags.length - 3}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}
