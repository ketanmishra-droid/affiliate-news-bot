'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { triggerCron, type TriggerCronSummary } from '@/app/actions';

// Compress vertical id for a status pill. "cc-debt-resolution" → "debt".
function shortId(id: string): string {
  if (id.startsWith('cc-')) return id.slice(3).split('-')[0];
  return id.split('-')[0];
}

// After a Vercel redeploy, the in-browser page still holds the OLD server
// action ID — the new server doesn't recognize it. Next surfaces this as
// "Server Action <hash> was not found on the server." Recovery is a page
// reload; we trigger it automatically so the user isn't stuck on a cryptic
// error.
function isStaleServerAction(msg: string): boolean {
  return /Server Action .+ was not found on the server/i.test(msg);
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
              const msg = (e as Error).message || 'failed';
              if (isStaleServerAction(msg)) {
                setErrored('Page out of date — refreshing…');
                setTimeout(() => location.reload(), 600);
                return;
              }
              setErrored(msg);
            }
          })
        }
        disabled={isPending}
        className="text-xs px-3 py-1.5 border rounded hover:bg-muted disabled:opacity-50 disabled:cursor-wait"
        title="Ingest, classify, score, and angle for all verticals"
      >
        {isPending ? 'Running… (up to 5 min)' : 'Run cron now'}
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
