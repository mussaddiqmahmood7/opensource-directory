import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  GitCommit,
  GitFork,
  Scale,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';

import { ToolLogo } from '@/components/tool-logo';
import { TutorialContent } from '@/components/tutorial-content';
import { Container } from '@/components/ui/container';

import type { ListingData } from '@/lib/queries/listings';
import { categorySlug } from '@/lib/taxonomy';

export function ToolDetailContent({
  tool,
  relatedTools,
}: {
  tool: ListingData;
  relatedTools: ListingData[];
}) {
  return (
    <section className="py-4 sm:py-8">
      <Container>
        <Link
          href="/browse"
          className="text-muted-foreground hover:text-primary mb-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to directory
        </Link>

        <article>
          <header className="border-primary/15 bg-card premium-shadow relative isolate overflow-hidden rounded-3xl border p-4 sm:p-6 lg:p-8">
            <div className="site-grid pointer-events-none absolute inset-0 -z-20 [mask-image:linear-gradient(to_right,black,transparent)] opacity-25" />
            <div className="theme-ambient-glow bg-primary/10 pointer-events-none absolute -top-20 -right-16 -z-10 h-56 w-56 rounded-full blur-3xl" />
            <div className="grid gap-6 md:grid-cols-[minmax(17rem,22rem)_minmax(0,1fr)] md:items-center lg:gap-8">
              <ToolLogo
                name={tool.name}
                imageUrl={tool.imageUrl}
                variant="preview"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {tool.category && (
                    <Link
                      href={`/category/${categorySlug(tool.category)}`}
                      className="bg-primary/10 text-primary hover:bg-primary/15 rounded-full px-3 py-1 text-xs font-bold transition-colors"
                    >
                      {tool.category}
                    </Link>
                  )}
                  {tool.alternatives.map((alternative) => (
                    <Link
                      key={alternative.slug}
                      href={`/alternative/${alternative.slug}`}
                      className="border-border text-muted-foreground hover:text-primary rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                    >
                      Alternative to {alternative.name}
                    </Link>
                  ))}
                </div>
                <h1 className="text-foreground mt-4 text-4xl font-black tracking-tight sm:text-5xl">
                  {tool.name}
                </h1>
                <p className="text-muted-foreground mt-3 max-w-2xl text-lg leading-8">
                  {tool.tagline}
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {tool.githubUrl && (
                    <a
                      href={tool.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-primary text-primary-foreground hover:bg-primary/85 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition-colors"
                    >
                      <GitFork className="h-4 w-4" /> View on GitHub
                    </a>
                  )}
                  {tool.websiteUrl && (
                    <a
                      href={tool.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-border bg-background/70 text-foreground hover:bg-muted inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-bold transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" /> Visit website
                    </a>
                  )}
                </div>
              </div>
            </div>
          </header>

          <div className="border-border bg-card mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border sm:grid-cols-4">
            <MetaItem
              icon={<Scale className="h-4 w-4" />}
              label="License"
              value={
                tool.license ? (
                  <Link
                    href={`/license/${encodeURIComponent(tool.license)}`}
                    className="hover:text-primary transition-colors"
                  >
                    {tool.license}
                  </Link>
                ) : (
                  'N/A'
                )
              }
            />
            <MetaItem
              icon={<Star className="h-4 w-4" />}
              label="GitHub stars"
              value={formatNumber(tool.starsCount ?? 0)}
            />
            <MetaItem
              icon={<GitCommit className="h-4 w-4" />}
              label="Last commit"
              value={formatRelativeDate(tool.lastCommitAt)}
            />
            <MetaItem
              icon={<Tag className="h-4 w-4" />}
              label="Tags"
              value={`${tool.tags?.length ?? 0} topics`}
            />
          </div>

          {tool.tags && tool.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {tool.tags.map((tag: { name: string; slug: string }) => {
                const formattedName = (tag.name || tag.slug)
                  .replace(/-/g, ' ')
                  .replace(/\b\w/g, (l) => l.toUpperCase());
                return (
                  <span
                    key={tag.slug}
                    className="bg-background border-border text-foreground rounded-lg border px-2.5 py-1.5 text-xs font-semibold shadow-sm"
                  >
                    {formattedName}
                  </span>
                );
              })}
            </div>
          )}

          <section className="border-border bg-card mt-8 rounded-2xl border p-6 sm:p-8">
            <div className="text-primary flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase">
              <Sparkles className="h-4 w-4" /> Overview
            </div>
            <h2 className="text-foreground mt-3 text-2xl font-black tracking-tight">
              Why consider {tool.name}?
            </h2>
            <p className="text-muted-foreground mt-4 leading-7">
              {tool.quickSummary || tool.description}
            </p>
          </section>

          {tool.tutorialMarkdown && (
            <TutorialContent
              markdown={tool.tutorialMarkdown}
              toolName={tool.name}
            />
          )}

          {relatedTools.length > 0 && (
            <section className="mt-10">
              <h2 className="text-foreground text-2xl font-black tracking-tight">
                Related tools
              </h2>
              <p className="text-muted-foreground mt-2">
                More options with a similar category or technology profile.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {relatedTools.map((related) => (
                  <Link
                    key={related.slug}
                    href={`/tools/${related.slug}`}
                    className="group border-border bg-card hover:border-primary/35 flex items-start gap-4 rounded-2xl border p-4 transition-colors"
                  >
                    <ToolLogo
                      name={related.name}
                      imageUrl={related.imageUrl}
                      size={44}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-foreground group-hover:text-primary truncate text-sm font-bold transition-colors">
                        {related.name}
                      </h3>
                      <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-5">
                        {related.tagline}
                      </p>
                    </div>
                    <ArrowUpRight className="text-muted-foreground group-hover:text-primary h-4 w-4 shrink-0 transition-colors" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </Container>
    </section>
  );
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="bg-card min-w-0 p-4 sm:p-5">
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
        {icon} {label}
      </span>
      <span className="text-foreground mt-1.5 block truncate text-sm font-bold">
        {value}
      </span>
    </div>
  );
}

function formatNumber(value: number) {
  return value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toString();
}

function formatRelativeDate(date: Date | null) {
  if (!date) return 'Unknown';
  const diffDays = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}
