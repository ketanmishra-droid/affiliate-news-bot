import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().default('file:./local.db'),
  DATABASE_AUTH_TOKEN: z.string().optional(),

  GEMINI_API_KEY: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),

  CLASSIFY_PROVIDER: z.enum(['gemini', 'claude']).default('gemini'),
  SCORE_PROVIDER: z.enum(['gemini', 'claude']).default('gemini'),
  ANGLE_PROVIDER: z.enum(['gemini', 'claude']).default('gemini'),

  CRON_SECRET: z.string().min(8).default('dev-cron-secret-change-me'),
  ACTIVE_VERTICAL: z.string().default('cc-debt-resolution'),

  // BasicAuth gate over the dashboard + /api/regenerate. If unset, gate is
  // disabled (fine for local dev; required for production). The middleware
  // reads process.env.DASHBOARD_PASSWORD directly because Next middleware
  // runs in the Edge runtime and we want to skip the Zod parse there.
  DASHBOARD_PASSWORD: z.string().optional(),

  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

let cached: z.infer<typeof envSchema> | null = null;

export function getEnv() {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment variables');
  }
  cached = parsed.data;
  return cached;
}

// Helper: which providers are actually usable given keys configured
export function availableProviders() {
  const env = getEnv();
  return {
    gemini: !!env.GEMINI_API_KEY,
    claude: !!env.ANTHROPIC_API_KEY,
  };
}
