// Core types. A vertical is a config that satisfies VerticalConfig.
// New vertical = new config object + 3 prompt files. No code changes.

export type CategoryDef = {
  id: string;
  label: string;
  color: string; // hex
};

export type AvatarDef = {
  id: string;
  label: string;
  desc: string;
};

export type BannedPhrasePattern = {
  pattern: RegExp;
  reason: string;
};

export type SensitiveTrigger = {
  match: string[]; // any-of, case-insensitive substring
  preset: 'restrained';
  tag: string;
};

export type IngestSource = {
  id: string;
  name: string;
  type: 'rss';
  url: string;
  // Per-source overrides for include/exclude. Empty = use vertical defaults.
  includeOverride?: string[];
  excludeOverride?: string[];
  // Optional: require N include matches (Yahoo Finance gets 2)
  minIncludeMatches?: number;
  // Bypass keyword filter entirely. Use for low-volume, high-trust sources
  // (CFPB, NY Fed) where the LLM classify step can reject irrelevant items.
  keepAll?: boolean;
};

export type VerticalConfig = {
  id: string;
  name: string;
  slug: string;

  offer: {
    type: string;
    productName: string;
    geo: string;
    minDebt?: number;
    payoutPerLead: number;
    landingDomain: string;
  };

  relevanceLabel: string; // e.g. "DEBT RELEVANCE" — column header
  avatarAgeFloor: number;
  avatarFraming: string;

  avatars: AvatarDef[];
  categories: CategoryDef[];

  toneGuide: {
    voice: string;
    framing: string;
    avoid: string[];
    emotionalRegister: string;
  };

  bannedPhrases: {
    block: BannedPhrasePattern[];
    warn: BannedPhrasePattern[];
  };

  sensitiveTriggers: SensitiveTrigger[];

  ctaRotation: string[];

  platformPolicies: {
    meta: string;
    tiktok: string;
    youtube: string;
  };

  scoring: {
    emo: string;
    viral: string;
    relevance: string;
  };

  // Ingest
  sources: IngestSource[];
  universalInclude: string[];
  universalExclude: string[];

  // Cadence + cost control
  ingestCadenceMinutes: number;
  angleGenStrategy: {
    mode: 'top-n-per-cycle' | 'all' | 'manual';
    n: number;
    fallbackToManual: boolean;
  };
  // Per-cycle caps on classify + score. Without these, the pipeline tries
  // to LLM-process every unscored story in one invocation, which on a
  // free-tier Gemini key (4 RPM) takes way longer than Vercel's 300s
  // function budget. Backlog drains across daily cron runs.
  // Defaults applied if missing: classify=25, score=15.
  pipelineLimits?: {
    classifyPerCycle?: number;
    scorePerCycle?: number;
  };

  // Prompt versioning — every LLM output stamps these
  promptVersion: {
    classify: string;
    score: string;
    angle: string;
  };
};

// What lands in the dashboard table — matches the canonical column spec
export type StoryRow = {
  id: number;
  vertical: string;
  date: string; // ISO
  headline: string;
  source: string;
  sourceUrl: string;
  category: string | null; // category id
  categoryConfidence: number | null;
  emo: number | null;
  viral: number | null;
  relevance: number | null;
  bestAvatar: string | null;
  summary: string | null; // ⚡ prefix
  script: AdScript | null;
  videoUrl: string | null;
  sensitive: boolean;
  isNew: boolean;
  classifyVersion: string | null;
  scoreVersion: string | null;
  angleVersion: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdScript = {
  hook: string;
  agitate: string;
  solution: string;
  cta: string;
  platformNotes?: string;
  selfCheckPassed?: boolean;
  selfCheckNotes?: string;
  lintWarnings?: string[];
};
