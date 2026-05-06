'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { triggerCron, type TriggerCronSummary } from '@/app/actions';

// Compress vertical id for a status pill. "cc-debt-resolution" → "debt".
function shortId(id: string): string {
  if (id.startsWith('cc-')) return id.slice(3).split('-')[0];
  return id.split('-')[0];
}

export function CronTriggerButton() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<TriggerCronSummary | null>(null);
  const [errored, setErrored] = useState<string | null>(null);
  const router = useRouter();

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={() =>
          startTransition(async () => {
            setResult(null);
            setErrored(null);
            try {
              const r = await triggerCron();
              setResult(r);
              router.refresh();
            } catch (e) {
              setErrored((e as Error).message || 'failed');
            }
          })
        }
        disabled={isPending}
        className="text-xs px-3 py-1.5 border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-wait"
        title="Ingest, classify, score, and angle for all verticals"
      >
        {isPending ? 'Running… (~90s)' : 'Run cron now'}
      </button>
      {!isPending && result && (
        <span className="text-xs text-muted-foreground">
          {result.ok ? '✓' : '✗'} {Math.round(result.durationMs / 1000)}s
          {result.verticals.map((v) => (
            <span key={v.vertical}>
              {' · '}
              {shortId(v.vertical)} {v.ok ? `+${v.inserted}` : 'fail'}
            </span>
          ))}
        </span>
      )}
      {!isPending && errored && (
        <span className="text-xs text-red-600">✗ {errored}</span>
      )}
    </div>
  );
}
