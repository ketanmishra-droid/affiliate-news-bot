/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: { allowedOrigins: ['localhost:3000'] },
  },

  // Bundle the per-vertical prompt markdown files into the deployed function.
  // Without this, Vercel's file tracer skips them — src/lib/llm/prompts.ts
  // builds the path dynamically as process.cwd() + slug + task + version,
  // which the static analyzer can't follow. Result on Vercel: ENOENT when
  // the runtime fs.readFileSync hits /var/task/prompts/... at cron time.
  // The keys are route paths; both /api/cron and / (which hosts the manual
  // Run-cron-now server action) end up reading the prompts.
  outputFileTracingIncludes: {
    '/api/cron': ['./prompts/**/*.md'],
    '/api/regenerate': ['./prompts/**/*.md'],
    '/': ['./prompts/**/*.md'],
  },
};

module.exports = nextConfig;
