'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { LayoutGrid, List } from 'lucide-react';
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
    <div className="border-border bg-background flex items-center space-x-1 rounded-md border p-1">
      <Button
        variant="ghost"
        size="icon"
        className={`h-8 w-8 ${view === 'grid' ? 'bg-muted shadow-sm' : 'text-muted-foreground hover:bg-transparent'}`}
        onClick={() => handleToggle('grid')}
        title="Grid View"
      >
        <LayoutGrid className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={`h-8 w-8 ${view === 'table' ? 'bg-muted shadow-sm' : 'text-muted-foreground hover:bg-transparent'}`}
        onClick={() => handleToggle('table')}
        title="List View"
      >
        <List className="h-4 w-4" />
      </Button>
    </div>
  );
}
