import { GoogleGenerativeAI } from '@google/generative-ai';
import Anthropic from '@anthropic-ai/sdk';
import { getEnv } from '@/lib/env';
import { db } from '@/lib/db';
import { llmCalls } from '@/lib/db/schema';

export type LLMTask = 'classify' | 'score' | 'angle';
export type LLMProvider = 'gemini' | 'claude';

// Model selection per task.
const MODELS = {
  gemini: {
    classify: 'gemini-2.5-flash',
    score: 'gemini-2.5-flash',
    angle: 'gemini-2.5-pro',
  },
  claude: {
    classify: 'claude-haiku-4-5-20251001',
    score: 'claude-sonnet-4-6',
    angle: 'claude-opus-4-7',
  },
} as const;

const COSTS = {
  'gemini-2.5-flash':   { in: 0.075, out: 0.30 },
  'gemini-2.5-pro':     { in: 1.25,  out: 10.00 },
  'claude-haiku-4-5-20251001':   { in: 0.80,  out: 4.00 },
  'claude-sonnet-4-6':  { in: 3.00,  out: 15.00 },
  'claude-opus-4-7':    { in: 15.00, out: 75.00 },
} as Record<string, { in: number; out: number }>;

// Paid-tier rate limits per minute, per model. Set high enough that the
// throttle is effectively a safety net — actual wall time is bounded by
// per-call latency, not by waiting on the rate limit window.
// If you ever downgrade Gemini back to free tier, drop these to 4 / 2.
const RATE_LIMITS_RPM: Record<string, number> = {
  'gemini-2.5-flash': 1000, // Gemini paid Tier 1 = 1000 RPM
  'gemini-2.5-pro':   300,  // Gemini paid Tier 1 = 360 RPM, leave headroom
  'claude-haiku-4-5-20251001':  50, // paid tier defaults; effectively no throttle for our volume
  'claude-sonnet-4-6': 50,
  'claude-opus-4-7':   50,
};

// Token bucket per model. Tracks timestamps of recent calls.
const callHistory: Record<string, number[]> = {};

async function throttle(model: string) {
  const limit = RATE_LIMITS_RPM[model] ?? 60;
  const history = (callHistory[model] ??= []);
  const now = Date.now();
  // Drop calls older than 60s
  while (history.length && now - history[0] > 60_000) history.shift();

  if (history.length >= limit) {
    const oldest = history[0];
    const waitMs = 60_000 - (now - oldest) + 250; // +250ms safety margin
    console.log(`  [throttle] ${model} at limit (${limit}/min), sleeping ${Math.ceil(waitMs / 1000)}s`);
    await new Promise((r) => setTimeout(r, waitMs));
    // re-clean history
    const t = Date.now();
    while (history.length && t - history[0] > 60_000) history.shift();
  }
  history.push(Date.now());
}

export type LLMCallOpts = {
  task: LLMTask;
  vertical: string;
  storyId?: number;
  promptVersion: string;
  system: string;
  user: string;
  provider?: LLMProvider;
};

export type LLMResult = {
  text: string;
  json: unknown | null;
  provider: LLMProvider;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  latencyMs: number;
};

function pickProvider(task: LLMTask, override?: LLMProvider): LLMProvider {
  if (override) return override;
  const env = getEnv();
  if (task === 'classify') return env.CLASSIFY_PROVIDER;
  if (task === 'score') return env.SCORE_PROVIDER;
  return env.ANGLE_PROVIDER;
}

function tryParseJson(text: string): unknown | null {
  const cleaned = text.replace(/^```(?:json)?\s*/, '').replace(/\s*```\s*$/, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch { /* fall through */ }
    }
    return null;
  }
}

// Parse retryDelay from a Gemini 429 error message (string form: '"retryDelay":"2s"').
function parseRetryDelayMs(err: unknown): number | null {
  const msg = (err as Error)?.message ?? String(err);
  const m = msg.match(/"retryDelay":"(\d+(?:\.\d+)?)s"/);
  if (m) return Math.ceil(parseFloat(m[1]) * 1000) + 500;
  return null;
}

function isRateLimitError(err: unknown): boolean {
  const msg = (err as Error)?.message ?? String(err);
  return /429|quota|rate.?limit/i.test(msg);
}

async function callGemini(model: string, system: string, user: string) {
  const env = getEnv();
  if (!env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not set');
  const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  const m = genAI.getGenerativeModel({
    model,
    systemInstruction: system,
    generationConfig: { responseMimeType: 'application/json' },
  });
  const t0 = Date.now();
  const res = await m.generateContent(user);
  const text = res.response.text();
  const usage = res.response.usageMetadata;
  return {
    text,
    inputTokens: usage?.promptTokenCount ?? 0,
    outputTokens: usage?.candidatesTokenCount ?? 0,
    latencyMs: Date.now() - t0,
  };
}

async function callClaude(model: string, system: string, user: string) {
  const env = getEnv();
  if (!env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY not set');
  const anthropic = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const t0 = Date.now();
  const res = await anthropic.messages.create({
    model,
    max_tokens: 2048,
    system,
    messages: [{ role: 'user', content: user }],
  });
  const text = res.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('\n');
  return {
    text,
    inputTokens: res.usage.input_tokens,
    outputTokens: res.usage.output_tokens,
    latencyMs: Date.now() - t0,
  };
}

async function logCall(opts: LLMCallOpts, result: Partial<LLMResult>, error?: string) {
  try {
    await db.insert(llmCalls).values({
      vertical: opts.vertical,
      storyId: opts.storyId ?? null,
      task: opts.task,
      provider: result.provider ?? pickProvider(opts.task, opts.provider),
      model: result.model ?? '',
      promptVersion: opts.promptVersion,
      inputTokens: result.inputTokens ?? 0,
      outputTokens: result.outputTokens ?? 0,
      estimatedCostUsd: result.costUsd ?? 0,
      latencyMs: result.latencyMs ?? 0,
      success: !error,
      error: error ?? null,
    });
  } catch (e) {
    console.error('Failed to log LLM call:', e);
  }
}

export async function callLLM(opts: LLMCallOpts): Promise<LLMResult> {
  const provider = pickProvider(opts.task, opts.provider);
  const model = MODELS[provider][opts.task];
  const cost = COSTS[model] ?? { in: 0, out: 0 };

  const MAX_ATTEMPTS = 4;
  let lastErr: Error | null = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    await throttle(model);
    try {
      const raw =
        provider === 'gemini'
          ? await callGemini(model, opts.system, opts.user)
          : await callClaude(model, opts.system, opts.user);

      const costUsd =
        (raw.inputTokens / 1_000_000) * cost.in +
        (raw.outputTokens / 1_000_000) * cost.out;

      const result: LLMResult = {
        text: raw.text,
        json: tryParseJson(raw.text),
        provider,
        model,
        inputTokens: raw.inputTokens,
        outputTokens: raw.outputTokens,
        costUsd,
        latencyMs: raw.latencyMs,
      };

      await logCall(opts, result);
      return result;
    } catch (e) {
      lastErr = e as Error;

      if (isRateLimitError(e) && attempt < MAX_ATTEMPTS - 1) {
        const apiHint = parseRetryDelayMs(e);
        const backoff = apiHint ?? Math.min(60_000, 2_000 * Math.pow(2, attempt));
        console.log(`  [retry ${attempt + 1}/${MAX_ATTEMPTS}] rate-limited, waiting ${Math.ceil(backoff / 1000)}s`);
        await new Promise((r) => setTimeout(r, backoff));
        continue;
      }

      // Non-429 error: one quick retry, then bail
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      break;
    }
  }

  await logCall(opts, { provider, model }, lastErr?.message ?? 'Unknown error');
  throw lastErr ?? new Error('LLM call failed');
}
