import { db } from '@/lib/db';
import { stories } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getVertical } from '@/config';
import type { StoryRow, VerticalConfig } from '@/lib/types';

export async function fetchStoriesForVertical(verticalId: string): Promise<{
  rows: StoryRow[];
  vertical: VerticalConfig;
}> {
  const vertical = getVertical(verticalId);
  const rows = await db
    .select()
    .from(stories)
    .where(eq(stories.vertical, vertical.id))
    .orderBy(desc(stories.publishedAt))
    .limit(500);

  return {
    vertical,
    rows: rows.map((r) => ({
      id: r.id,
      vertical: r.vertical,
      date: r.publishedAt,
      headline: r.headline,
      source: r.sourceName,
      sourceUrl: r.sourceUrl,
      category: r.category,
      categoryConfidence: r.categoryConfidence,
      emo: r.emo,
      viral: r.viral,
      relevance: r.relevance,
      bestAvatar: r.bestAvatar,
      summary: r.summary,
      script:
        r.scriptHook
          ? {
              hook: r.scriptHook,
              agitate: r.scriptAgitate ?? '',
              solution: r.scriptSolution ?? '',
              cta: r.scriptCta ?? '',
              platformNotes: r.platformNotes ?? undefined,
              selfCheckPassed: r.selfCheckPassed ?? undefined,
              selfCheckNotes: r.selfCheckNotes ?? undefined,
              lintWarnings: r.lintWarnings ? (JSON.parse(r.lintWarnings) as string[]) : undefined,
            }
          : null,
      videoUrl: r.videoUrl,
      sensitive: r.sensitive,
      isNew: r.isNew,
      classifyVersion: r.classifyVersion,
      scoreVersion: r.scoreVersion,
      angleVersion: r.angleVersion,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
  };
}
