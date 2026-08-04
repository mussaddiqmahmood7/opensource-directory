'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { LayoutGrid, Table2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ViewToggle({
  defaultView = 'grid',
}: {
  defaultView?: 'grid' | 'table';
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get('view') || defaultView;

  const handleToggle = (newView: 'grid' | 'table') => {
    const params = new URLSearchParams(searchParams.toString());
    if (newView === 'table') {
      params.delete('view'); // Default is table, keep URL clean
    } else {
      params.set('view', newView);
    }
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div
      className="border-border bg-muted/70 flex shrink-0 items-center gap-1 rounded-md border p-1"
      role="group"
      aria-label="Directory view"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`h-8 w-8 ${view === 'grid' ? 'bg-card text-foreground hover:bg-card shadow-sm' : 'text-muted-foreground hover:bg-card/60'}`}
        onClick={() => handleToggle('grid')}
        title="Grid view"
        aria-label="Show grid view"
        aria-pressed={view === 'grid'}
      >
        <LayoutGrid className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`h-8 w-8 ${view === 'table' ? 'bg-card text-foreground hover:bg-card shadow-sm' : 'text-muted-foreground hover:bg-card/60'}`}
        onClick={() => handleToggle('table')}
        title="Table view"
        aria-label="Show table view"
        aria-pressed={view === 'table'}
      >
        <Table2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
