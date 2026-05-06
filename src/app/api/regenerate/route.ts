import { NextRequest, NextResponse } from 'next/server';
import { getVertical, getActiveVertical } from '@/config';
import { angleStory } from '@/lib/pipeline';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const idStr = req.nextUrl.searchParams.get('id');
  if (!idStr) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const id = parseInt(idStr, 10);

  // The story's own vertical is the source of truth — angle prompts are
  // loaded per-vertical slug, so regenerating with the wrong config would
  // produce off-vertical output. Caller passes ?vertical= from row.vertical.
  // Fallback to active vertical for backwards compat with any old callers.
  const verticalId = req.nextUrl.searchParams.get('vertical');
  const vertical = verticalId ? getVertical(verticalId) : getActiveVertical();

  await angleStory(id, vertical);
  return NextResponse.json({ ok: true, id, vertical: vertical.id });
}
