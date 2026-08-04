import { Container } from '@/components/ui/container';

export function ToolCardSkeleton() {
  return (
    <div className="bg-card border-border flex h-50 animate-pulse flex-col overflow-hidden rounded-xl border p-5 shadow-sm">
      <div className="flex items-start gap-4">
        {/* Logo skeleton */}
        <div className="bg-muted h-12 w-12 shrink-0 rounded-lg"></div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            {/* Title skeleton */}
            <div className="bg-muted h-5 w-1/2 rounded"></div>
            {/* Star count skeleton */}
            <div className="bg-muted h-4 w-8 rounded"></div>
          </div>
          {/* Category skeleton */}
          <div className="bg-muted mt-2 h-4 w-20 rounded-full"></div>
        </div>
      </div>

      {/* Description skeleton */}
      <div className="mt-4 flex-1 space-y-2">
        <div className="bg-muted h-4 w-full rounded"></div>
        <div className="bg-muted h-4 w-5/6 rounded"></div>
      </div>

      {/* Tags skeleton */}
      <div className="mt-4 flex gap-2">
        <div className="bg-muted h-6 w-12 rounded"></div>
        <div className="bg-muted h-6 w-16 rounded"></div>
      </div>
    </div>
  );
}

export function SectionSkeleton({
  type = 'grid',
}: {
  type?: 'grid' | 'table';
}) {
  return (
    <Container className="py-12">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="bg-muted h-8 w-48 animate-pulse rounded"></div>
          <div className="bg-muted mt-2 h-4 w-64 animate-pulse rounded"></div>
        </div>
      </div>
      {type === 'grid' ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ToolCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="border-border bg-card overflow-hidden rounded-md border shadow-sm">
          <div className="bg-muted/45 h-12 w-full animate-pulse border-b"></div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex h-14 items-center border-b px-4">
              <div className="bg-muted h-5 w-1/3 animate-pulse rounded"></div>
              <div className="bg-muted ml-auto h-5 w-1/4 animate-pulse rounded"></div>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
}
