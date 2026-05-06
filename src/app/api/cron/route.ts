import { NextRequest, NextResponse } from 'next/server';
import { runAll } from '@/lib/cron-runner';
import { getEnv } from '@/lib/env';

export const dynamic = 'force-dynamic';
export const maxDuration = 300; // Vercel hobby max for cron

export async function GET(req: NextRequest) {
  const env = getEnv();
  const auth = req.headers.get('authorization');
  if (auth !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const t0 = Date.now();
  const results = await runAll();
  const allOk = results.every((r) => r.ok);

  return NextResponse.json({
    ok: allOk,
    durationMs: Date.now() - t0,
    verticals: results,
  });
}

// Allow manual trigger from POST too (no header check — local-only)
export async function POST(req: NextRequest) {
  const env = getEnv();
  if (env.NODE_ENV === 'production') {
    return GET(req);
  }
  const t0 = Date.now();
  const results = await runAll();
  return NextResponse.json({
    ok: results.every((r) => r.ok),
    durationMs: Date.now() - t0,
    verticals: results,
  });
}
