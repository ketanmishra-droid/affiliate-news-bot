import { NextRequest, NextResponse } from 'next/server';
import { getActiveVertical } from '@/config';
import { ingestAll } from '@/lib/ingest';
import { runPipeline } from '@/lib/pipeline';
import { getEnv } from '@/lib/env';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // Vercel hobby max for cron

export async function GET(req: NextRequest) {
  const env = getEnv();
  const auth = req.headers.get('authorization');
  if (auth !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const vertical = getActiveVertical();
  const t0 = Date.now();

  const ingestStats = await ingestAll(vertical);
  await runPipeline(vertical);

  return NextResponse.json({
    ok: true,
    vertical: vertical.id,
    durationMs: Date.now() - t0,
    ingestStats,
  });
}

// Allow manual trigger from POST too (no header check — local-only)
export async function POST(req: NextRequest) {
  const env = getEnv();
  if (env.NODE_ENV === 'production') {
    return GET(req);
  }
  const vertical = getActiveVertical();
  const ingestStats = await ingestAll(vertical);
  await runPipeline(vertical);
  return NextResponse.json({ ok: true, ingestStats });
}
