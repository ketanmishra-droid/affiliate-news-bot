import { verticals } from '@/config';
import { ingestAll, type IngestStats } from '@/lib/ingest';
import { runPipeline } from '@/lib/pipeline';
import type { VerticalConfig } from '@/lib/types';

export type VerticalRunResult = {
  vertical: string;
  ok: boolean;
  durationMs: number;
  ingestStats?: IngestStats[];
  error?: string;
};

// Run ingest + pipeline for one vertical. Wrapped so a failure in debt
// doesn't block PL (and vice versa). Caller decides whether to abort
// the rest of the loop.
async function runVertical(vertical: VerticalConfig): Promise<VerticalRunResult> {
  const t0 = Date.now();
  console.log(`\n[cron] ▶ ${vertical.id}`);
  try {
    const ingestStats = await ingestAll(vertical);
    await runPipeline(vertical);
    return {
      vertical: vertical.id,
      ok: true,
      durationMs: Date.now() - t0,
      ingestStats,
    };
  } catch (e) {
    const msg = (e as Error).message || String(e);
    console.error(`[cron] ✗ ${vertical.id} failed:`, msg);
    return {
      vertical: vertical.id,
      ok: false,
      durationMs: Date.now() - t0,
      error: msg,
    };
  }
}

// Run every registered vertical sequentially. Sequential rather than
// parallel because (a) Vercel's 300s budget is shared across the whole
// invocation and parallel doesn't shorten LLM-bound wall time, (b) DB
// writes on the same Turso connection serialize anyway, (c) per-vertical
// logs interleave badly if parallel.
export async function runAll(): Promise<VerticalRunResult[]> {
  const results: VerticalRunResult[] = [];
  for (const v of Object.values(verticals)) {
    results.push(await runVertical(v));
  }
  return results;
}
