import { sql } from 'drizzle-orm';
import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const stories = sqliteTable(
  'stories',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    vertical: text('vertical').notNull(),
    sourceId: text('source_id').notNull(),
    sourceName: text('source_name').notNull(),
    sourceUrl: text('source_url').notNull(),
    headline: text('headline').notNull(),
    description: text('description'),
    publishedAt: text('published_at').notNull(), // ISO
    fetchedAt: text('fetched_at').notNull().default(sql`CURRENT_TIMESTAMP`),

    // Dedupe key — stable hash of URL or guid+source
    dedupeKey: text('dedupe_key').notNull(),

    // Classification
    category: text('category'),
    categoryConfidence: real('category_confidence'),
    rejectionReason: text('rejection_reason'), // if classifier returned null

    // Scores (1-10)
    emo: integer('emo'),
    viral: integer('viral'),
    relevance: integer('relevance'),
    emoReason: text('emo_reason'),
    viralReason: text('viral_reason'),
    relevanceReason: text('relevance_reason'),
    bestAvatar: text('best_avatar'),
    sensitive: integer('sensitive', { mode: 'boolean' }).notNull().default(false),

    // Angle
    summary: text('summary'),
    scriptHook: text('script_hook'),
    scriptAgitate: text('script_agitate'),
    scriptSolution: text('script_solution'),
    scriptCta: text('script_cta'),
    platformNotes: text('platform_notes'),
    selfCheckPassed: integer('self_check_passed', { mode: 'boolean' }),
    selfCheckNotes: text('self_check_notes'),
    lintWarnings: text('lint_warnings'), // JSON array
    videoUrl: text('video_url'),

    // Editor mode
    edited: integer('edited', { mode: 'boolean' }).notNull().default(false),

    // Versioning — every output stamps which prompt version produced it
    classifyVersion: text('classify_version'),
    scoreVersion: text('score_version'),
    angleVersion: text('angle_version'),

    // NEW badge — true until viewed in dashboard for the first time
    isNew: integer('is_new', { mode: 'boolean' }).notNull().default(true),

    createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text('updated_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => ({
    dedupeIdx: uniqueIndex('stories_dedupe_idx').on(t.vertical, t.dedupeKey),
    verticalIdx: index('stories_vertical_idx').on(t.vertical),
    publishedIdx: index('stories_published_idx').on(t.publishedAt),
    categoryIdx: index('stories_category_idx').on(t.category),
  }),
);

export const llmCalls = sqliteTable(
  'llm_calls',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    vertical: text('vertical').notNull(),
    storyId: integer('story_id'),
    task: text('task').notNull(), // 'classify' | 'score' | 'angle'
    provider: text('provider').notNull(),
    model: text('model').notNull(),
    promptVersion: text('prompt_version').notNull(),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    estimatedCostUsd: real('estimated_cost_usd').notNull().default(0),
    latencyMs: integer('latency_ms').notNull().default(0),
    success: integer('success', { mode: 'boolean' }).notNull().default(true),
    error: text('error'),
    createdAt: text('created_at').notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => ({
    verticalIdx: index('llm_vertical_idx').on(t.vertical),
    taskIdx: index('llm_task_idx').on(t.task),
  }),
);

export type StoryDb = typeof stories.$inferSelect;
export type NewStoryDb = typeof stories.$inferInsert;
