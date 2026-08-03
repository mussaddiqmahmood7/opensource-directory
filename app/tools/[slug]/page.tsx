import { notFound } from 'next/navigation';
import { eq, and, or, sql, arrayOverlaps, ne } from 'drizzle-orm';
import type { Metadata } from 'next';
import Link from 'next/link';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ExternalLink, Scale, Star, GitCommit, Tag } from 'lucide-react';
import { db } from '@/db';
import { listings } from '@/db/schema';
import { ToolLogo } from '@/components/tool-logo';
import { Container } from '@/components/ui/container';

// ──────────────────────────────────────────────
// Metadata generation (pSEO) — PROJECT-DESCRIPTION §7
// ──────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = await db.query.listings.findFirst({
    where: and(eq(listings.slug, slug), eq(listings.status, 'published')),
  });

  if (!tool) return {};

  const title = tool.alternativeTo
    ? `${tool.name} — Free Open Source Alternative to ${tool.alternativeTo}`
    : `${tool.name} — Free ${tool.category} Tool`;

  const description = `${tool.tagline}. Explore features, installation, and use cases on TiloBox.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://tilobox.com/tools/${tool.slug}`,
      siteName: 'TiloBox',
      images: [
        {
          url: tool.imageUrl ?? 'https://tilobox.com/og-default.png',
          width: 1200,
          height: 630,
        },
      ],
    },
    alternates: { canonical: `https://tilobox.com/tools/${tool.slug}` },
  };
}

// ──────────────────────────────────────────────
// Page component
// ──────────────────────────────────────────────
export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const tool = await db.query.listings.findFirst({
    where: and(eq(listings.slug, slug), eq(listings.status, 'published')),
  });

  if (!tool) notFound();

  // Fetch related tools (same category or overlapping tags, max 4)
  const relatedTools = await db.query.listings.findMany({
    where: and(
      eq(listings.status, 'published'),
      ne(listings.slug, slug),
      or(
        eq(listings.category, tool.category),
        tool.tags && tool.tags.length > 0
          ? arrayOverlaps(listings.tags, tool.tags)
          : sql`false`
      )
    ),
    limit: 4,
  });

  // JSON-LD — never add aggregateRating (hard constraint)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    operatingSystem: 'Web, Windows, macOS, Linux',
    applicationCategory: tool.schemaCategory ?? 'DeveloperApplication',
    offers: { '@type': 'Offer', price: '0.00', priceCurrency: 'USD' },
  };

  return (
    <Container size="small" className="py-8">
      {/* Section 1: Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <ToolLogo name={tool.name} imageUrl={tool.imageUrl} size={80} />
        <div className="flex-1">
          <h1 className="text-foreground text-3xl font-bold tracking-tight">
            {tool.name}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">{tool.tagline}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="bg-primary/10 text-primary inline-flex items-center rounded-full px-3 py-1 text-xs font-medium">
              {tool.category}
            </span>
            {tool.alternativeTo && (
              <span className="border-border text-muted-foreground inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium">
                Alternative to {tool.alternativeTo}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Action Links */}
      <div className="mt-8 flex flex-wrap gap-3">
        {tool.githubUrl && (
          <a
            href={tool.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-primary text-primary-foreground inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
              <path d="M9 18c-4.51 2-5-2-7-2" />
            </svg>
            View on GitHub
          </a>
        )}
        {tool.websiteUrl && (
          <a
            href={tool.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="border-border bg-card text-foreground hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Visit Website
          </a>
        )}
      </div>

      {/* Section 3: Meta Row */}
      <div className="border-border bg-card mt-8 grid grid-cols-2 gap-4 rounded-xl border p-4 sm:flex sm:flex-wrap sm:gap-12">
        <MetaItem
          icon={<Scale className="h-4 w-4" />}
          label="License"
          value={tool.license ?? 'N/A'}
        />
        {tool.githubUrl && (
          <>
            <MetaItem
              icon={<Star className="h-4 w-4" />}
              label="Stars"
              value={formatNumber(tool.starsCount ?? 0)}
            />
            <MetaItem
              icon={<GitCommit className="h-4 w-4" />}
              label="Last Commit"
              value={
                tool.lastCommitAt
                  ? formatRelativeDate(tool.lastCommitAt)
                  : 'Unknown'
              }
            />
          </>
        )}
        <MetaItem
          icon={<Tag className="h-4 w-4" />}
          label="Tags"
          value={
            tool.tags && tool.tags.length > 0
              ? tool.tags.slice(0, 3).join(', ')
              : 'None'
          }
        />
      </div>

      {/* Full tag list */}
      {tool.tags && tool.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {tool.tags.map((tag) => (
            <span
              key={tag}
              className="bg-muted text-muted-foreground rounded-md px-2.5 py-1 text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Section 4: Quick Summary */}
      {tool.quickSummary && (
        <section className="mt-8">
          <h2 className="text-foreground text-lg font-semibold">
            Quick Summary
          </h2>
          <p className="text-muted-foreground mt-2 leading-relaxed">
            {tool.quickSummary}
          </p>
        </section>
      )}

      {/* Section 5: Tutorial Markdown */}
      {tool.tutorialMarkdown && (
        <section className="mt-8">
          <h2 className="text-foreground text-lg font-semibold">
            Tutorial & Use Cases
          </h2>
          <div className="prose prose-sm text-foreground prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-primary mt-4 max-w-none">
            <Markdown remarkPlugins={[remarkGfm]}>
              {tool.tutorialMarkdown}
            </Markdown>
          </div>
        </section>
      )}

      {/* Section 6: Related Tools */}
      {relatedTools.length > 0 && (
        <section className="mt-12">
          <h2 className="text-foreground text-lg font-semibold">
            Related Tools
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {relatedTools.map((related) => (
              <Link
                key={related.slug}
                href={`/tools/${related.slug}`}
                className="group border-border bg-card hover:border-primary/30 hover:bg-muted/50 flex items-start gap-3 rounded-xl border p-4 transition-colors"
              >
                <ToolLogo
                  name={related.name}
                  imageUrl={related.imageUrl}
                  size={40}
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-foreground group-hover:text-primary truncate text-sm font-semibold">
                    {related.name}
                  </h3>
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                    {related.tagline}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 7: JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Container>
  );
}

// ──────────────────────────────────────────────
// Helper components
// ──────────────────────────────────────────────
function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
        {icon}
        {label}
      </span>
      <span className="text-foreground text-sm font-medium">{value}</span>
    </div>
  );
}

// ──────────────────────────────────────────────
// Utility functions
// ──────────────────────────────────────────────
function formatNumber(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return num.toString();
}

function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}
