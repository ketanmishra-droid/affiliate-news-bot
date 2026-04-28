import { NextRequest, NextResponse } from 'next/server';
import { getActiveVertical } from '@/config';
import { angleStory } from '@/lib/pipeline';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const idStr = req.nextUrl.searchParams.get('id');
  if (!idStr) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const id = parseInt(idStr, 10);
  const vertical = getActiveVertical();
  await angleStory(id, vertical);
  return NextResponse.json({ ok: true, id });
}
