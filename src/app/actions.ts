'use server';

import { revalidatePath } from 'next/cache';
import { runAll } from '@/lib/cron-runner';

export type TriggerCronSummary = {
  ok: boolean;
  durationMs: number;
  verticals: {
    vertical: string;
    ok: boolean;
    durationMs: number;
    inserted: number;
    error?: string;
  }[];
};

export async function triggerCron(): Promise<TriggerCronSummary> {
  const t0 = Date.now();
  const results = await runAll();
  revalidatePath('/');

  return {
    ok: results.every((r) => r.ok),
    durationMs: Date.now() - t0,
    verticals: results.map((r) => ({
      vertical: r.vertical,
      ok: r.ok,
      durationMs: r.durationMs,
      inserted: r.ingestStats?.reduce((a, s) => a + s.inserted, 0) ?? 0,
      error: r.error,
    })),
  };
}
