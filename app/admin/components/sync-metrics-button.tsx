'use client';

import { useState } from 'react';
import { syncGithubMetricsBatch } from '../actions';
import { RefreshCw } from 'lucide-react';

export function SyncMetricsButton() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [progress, setProgress] = useState({ updated: 0, failures: 0 });
  const [statusText, setStatusText] = useState('');
  const [failureDetails, setFailureDetails] = useState<
    { slug: string; reason: string }[]
  >([]);

  async function handleSync() {
    setIsSyncing(true);
    setProgress({ updated: 0, failures: 0 });
    setStatusText('Syncing...');
    setFailureDetails([]);

    let afterSlug: string | undefined = undefined;
    let totalUpdated = 0;
    let totalFailures = 0;
    let currentFailureDetails: { slug: string; reason: string }[] = [];

    try {
      while (true) {
        const result = await syncGithubMetricsBatch(afterSlug);

        if (!result.success) {
          setStatusText(`Error: ${result.error}`);
          break;
        }

        totalUpdated += result.updated || 0;
        totalFailures += result.failures?.length || 0;

        if (result.failures?.length) {
          currentFailureDetails = [
            ...currentFailureDetails,
            ...result.failures,
          ];
          setFailureDetails(currentFailureDetails);
        }

        setProgress({ updated: totalUpdated, failures: totalFailures });

        if (!result.nextCursor) {
          setStatusText('Sync complete!');
          break;
        }

        afterSlug = result.nextCursor;
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      setStatusText(`Error: ${message}`);
    } finally {
      setIsSyncing(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleSync}
        disabled={isSyncing}
        className="flex items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
      >
        <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
        {isSyncing ? 'Syncing Metrics...' : 'Sync GitHub Metrics'}
      </button>

      {(progress.updated > 0 || progress.failures > 0 || statusText) && (
        <div className="text-sm text-[var(--text-secondary)]">
          <p>{statusText}</p>
          <p>
            Updated: {progress.updated} | Failures: {progress.failures}
          </p>
          {failureDetails.length > 0 && (
            <ul className="mt-2 list-inside list-disc text-xs text-red-500">
              {failureDetails.map((f, i) => (
                <li key={i}>
                  <span className="font-semibold">{f.slug}</span>: {f.reason}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
