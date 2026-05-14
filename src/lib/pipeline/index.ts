import { eq, and, isNull, desc, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { stories } from '@/lib/db/schema';
import { callLLM } from '@/lib/llm';
import { loadPrompt } from '@/lib/llm/prompts';
import { lintScript, hasBlockIssues } from './lint';
import type { VerticalConfig } from '@/lib/types';

function detectSensitive(headline: string, vertical: VerticalConfig): { sensitive: boolean; tag?: string } {
  const lower = headline.toLowerCase();
  for (const t of vertical.sensitiveTriggers) {
    if (t.match.some((m) => lower.includes(m.toLowerCase()))) {
      return { sensitive: true, tag: t.tag };
    }
  }
  return { sensitive: false };
}

export async function classifyStory(storyId: number, vertical: VerticalConfig) {
  const [row] = await db.select().from(stories).where(eq(stories.id, storyId));
  if (!row) return;

  const { system, version } = loadPrompt('classify', vertical);
  const userMsg = JSON.stringify({
    headline: row.headline,
    description: row.description,
    source: row.sourceName,
  });

  try {
    const res = await callLLM({
      task: 'classify',
      vertical: vertical.id,
      storyId,
      promptVersion: version,
      system,
      user: userMsg,
    });
    const parsed = res.json as { category: string | null; confidence: number; rejection_reason: string | null } | null;
    if (!parsed) throw new Error('Unparseable classify output');

    await db
      .update(stories)
      .set({
        category: parsed.category,
        categoryConfidence: parsed.confidence,
        rejectionReason: parsed.rejection_reason,
        classifyVersion: version,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(stories.id, storyId));

    return parsed.category;
  } catch (e) {
    console.error(`  ✗ classify ${storyId} failed:`, (e as Error).message.split('\n')[0]);
    return null;
  }
}

export async function scoreStory(storyId: number, vertical: VerticalConfig) {
  const [row] = await db.select().from(stories).where(eq(stories.id, storyId));
  if (!row) return;

  const { system, version } = loadPrompt('score', vertical);
  const userMsg = JSON.stringify({
    headline: row.headline,
    description: row.description,
    category: row.category,
  });

  try {
    const res = await callLLM({
      task: 'score',
      vertical: vertical.id,
      storyId,
      promptVersion: version,
      system,
      user: userMsg,
    });
    const parsed = res.json as {
      emo: number;
      viral: number;
      relevance: number;
      emo_reason: string;
      viral_reason: string;
      relevance_reason: string;
      best_avatar_id: string;
      sensitive: boolean;
    } | null;
    if (!parsed) throw new Error('Unparseable score output');

    const det = detectSensitive(row.headline + ' ' + (row.description ?? ''), vertical);
    const sensitive = parsed.sensitive || det.sensitive;

    await db
      .update(stories)
      .set({
        emo: parsed.emo,
        viral: parsed.viral,
        relevance: parsed.relevance,
        emoReason: parsed.emo_reason,
        viralReason: parsed.viral_reason,
        relevanceReason: parsed.relevance_reason,
        bestAvatar: parsed.best_avatar_id,
        sensitive,
        scoreVersion: version,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(stories.id, storyId));

    return { emo: parsed.emo, viral: parsed.viral, relevance: parsed.relevance };
  } catch (e) {
    console.error(`  ✗ score ${storyId} failed:`, (e as Error).message.split('\n')[0]);
    return null;
  }
}

export async function angleStory(storyId: number, vertical: VerticalConfig) {
  const [row] = await db.select().from(stories).where(eq(stories.id, storyId));
  if (!row) return;

  const { system, version } = loadPrompt('angle', vertical);
  const userMsg = JSON.stringify({
    headline: row.headline,
    description: row.description,
    category: row.category,
    best_avatar_id: row.bestAvatar,
    sensitive: row.sensitive,
    emo: row.emo,
    viral: row.viral,
    relevance: row.relevance,
  });

  try {
    const res = await callLLM({
      task: 'angle',
      vertical: vertical.id,
      storyId,
      promptVersion: version,
      system,
      user: userMsg,
    });
    const parsed = res.json as {
      summary: string;
      avatar_id: string;
      script: { hook: string; agitate: string; solution: string; cta: string };
      platform_notes: string;
      self_check_passed: boolean;
      self_check_notes: string;
    } | null;
    if (!parsed) throw new Error('Unparseable angle output');

    const issues = lintScript({ ...parsed.script }, vertical);
    if (hasBlockIssues(issues)) {
      console.warn(`  ⚠ angle ${storyId} has block-level lint issues:`, issues.map(i => i.reason).join('; '));
    }

    await db
      .update(stories)
      .set({
        summary: parsed.summary,
        scriptHook: parsed.script.hook,
        scriptAgitate: parsed.script.agitate,
        scriptSolution: parsed.script.solution,
        scriptCta: parsed.script.cta,
        platformNotes: parsed.platform_notes,
        selfCheckPassed: parsed.self_check_passed,
        selfCheckNotes: parsed.self_check_notes,
        lintWarnings: JSON.stringify(issues),
        bestAvatar: parsed.avatar_id,
        angleVersion: version,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(stories.id, storyId));

    return true;
  } catch (e) {
    console.error(`  ✗ angle ${storyId} failed:`, (e as Error).message.split('\n')[0]);
    return false;
  }
}

export async function runPipeline(vertical: VerticalConfig) {
  // Per-cycle caps. Without these, the pipeline tries to LLM-process every
  // unscored story in one invocation, which on free-tier Gemini (4 RPM)
  // blows past Vercel's 300s function budget. Backlog drains across cron
  // runs, newest first.
  const classifyCap = vertical.pipelineLimits?.classifyPerCycle ?? 25;
  const scoreCap = vertical.pipelineLimits?.scorePerCycle ?? 15;

  // CLASSIFY — newest first, capped
  const toClassify = await db
    .select({ id: stories.id, headline: stories.headline })
    .from(stories)
    .where(and(eq(stories.vertical, vertical.id), isNull(stories.classifyVersion)))
    .orderBy(desc(stories.publishedAt), desc(stories.id))
    .limit(classifyCap);

  // Tell ops how big the backlog is so we know if caps need raising.
  const totalUnclassified = (
    await db
      .select({ c: sql<number>`count(*)` })
      .from(stories)
      .where(and(eq(stories.vertical, vertical.id), isNull(stories.classifyVersion)))
  )[0]?.c ?? 0;

  const stageStart = { classify: Date.now(), score: 0, angle: 0 };
  console.log(`\n[pipeline] classifying ${toClassify.length} stories (cap=${classifyCap}, backlog=${totalUnclassified})`);
  let classifyOk = 0;
  let classifyFail = 0;
  for (let i = 0; i < toClassify.length; i++) {
    const s = toClassify[i];
    const truncated = s.headline.length > 70 ? s.headline.slice(0, 67) + '...' : s.headline;
    process.stdout.write(`  [${i + 1}/${toClassify.length}] ${truncated} → `);
    const t0 = Date.now();
    const cat = await classifyStory(s.id, vertical);
    const ms = Date.now() - t0;
    if (cat) { console.log(`${cat} ${ms}ms`); classifyOk++; }
    else if (cat === null) { console.log(`rejected ${ms}ms`); classifyOk++; }
    else { console.log(`failed ${ms}ms`); classifyFail++; }
  }
  console.log(`  classify: ${classifyOk} ok, ${classifyFail} failed, stage took ${Date.now() - stageStart.classify}ms`);

  // SCORE — newest first, capped
  const toScore = await db
    .select({ id: stories.id, headline: stories.headline })
    .from(stories)
    .where(
      and(
        eq(stories.vertical, vertical.id),
        isNull(stories.scoreVersion),
        sql`${stories.category} IS NOT NULL`,
      ),
    )
    .orderBy(desc(stories.publishedAt), desc(stories.id))
    .limit(scoreCap);

  stageStart.score = Date.now();
  console.log(`\n[pipeline] scoring ${toScore.length} stories (cap=${scoreCap})`);
  let scoreOk = 0;
  for (let i = 0; i < toScore.length; i++) {
    const s = toScore[i];
    const truncated = s.headline.length > 60 ? s.headline.slice(0, 57) + '...' : s.headline;
    process.stdout.write(`  [${i + 1}/${toScore.length}] ${truncated} → `);
    const t0 = Date.now();
    const sc = await scoreStory(s.id, vertical);
    const ms = Date.now() - t0;
    if (sc) { console.log(`E${sc.emo}/V${sc.viral}/R${sc.relevance} ${ms}ms`); scoreOk++; }
    else { console.log(`failed ${ms}ms`); }
  }
  console.log(`  score: ${scoreOk} ok, stage took ${Date.now() - stageStart.score}ms`);

  // ANGLE — top N
  const n = vertical.angleGenStrategy.n;
  const candidates = await db
    .select({ id: stories.id, headline: stories.headline })
    .from(stories)
    .where(
      and(
        eq(stories.vertical, vertical.id),
        isNull(stories.angleVersion),
        sql`${stories.scoreVersion} IS NOT NULL`,
      ),
    )
    .orderBy(desc(sql`COALESCE(${stories.emo},0)+COALESCE(${stories.viral},0)+COALESCE(${stories.relevance},0)`))
    .limit(n);

  stageStart.angle = Date.now();
  console.log(`\n[pipeline] angle-gen for top ${candidates.length} stories`);
  let angleOk = 0;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const truncated = c.headline.length > 60 ? c.headline.slice(0, 57) + '...' : c.headline;
    process.stdout.write(`  [${i + 1}/${candidates.length}] ${truncated} → `);
    const t0 = Date.now();
    const ok = await angleStory(c.id, vertical);
    const ms = Date.now() - t0;
    console.log(`${ok ? '✓' : '✗'} ${ms}ms`);
    if (ok) angleOk++;
  }
  console.log(`  angle: ${angleOk} ok, stage took ${Date.now() - stageStart.angle}ms`);
  console.log(`\n[pipeline] done`);
}
