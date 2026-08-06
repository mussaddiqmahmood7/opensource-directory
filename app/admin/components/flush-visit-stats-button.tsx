'use client';

import { useState } from 'react';
import { DatabaseZap } from 'lucide-react';
import { flushVisitStats } from '../actions';

export function FlushVisitStatsButton() {
  const [isFlushing, setIsFlushing] = useState(false);
  const [status, setStatus] = useState('');

  async function handleFlush() {
    setIsFlushing(true);
    setStatus('Syncing pending visits...');

    try {
      const result = await flushVisitStats();
      if (!result.success) {
        setStatus(`Error: ${result.error}`);
        return;
      }

      setStatus(
        result.processed === 0
          ? 'No pending visits to sync.'
          : `Synced ${result.clicks.toLocaleString()} visits across ${result.processed.toLocaleString()} listings.`
      );
    } catch (error: unknown) {
      setStatus(
        `Error: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      setIsFlushing(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleFlush}
        disabled={isFlushing}
        className="flex items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
      >
        <DatabaseZap
          className={`h-4 w-4 ${isFlushing ? 'animate-pulse' : ''}`}
        />
        {isFlushing ? 'Syncing Visits...' : 'Sync Visit Statistics'}
      </button>
      {status && (
        <p className="text-sm text-[var(--text-secondary)]">{status}</p>
      )}
    </div>
  );
}
