# AffiliateNewsBot — News Intel Dashboard

Dense, sortable dashboard of news-driven ad angles. Currently configured for
**CC Debt Resolution** (US, $20k+ unsecured CC). Adding new verticals = new
config file + 3 prompt files. No code changes.

## Stack (free tier today, paid LLM tomorrow)

- Next.js 15 + TypeScript + Tailwind + shadcn-style UI + TanStack Table
- SQLite (libsql) — swap to Turso/Neon free for deploy, same client
- Gemini 2.5 Flash/Pro for classify/score/angle (free in AI Studio)
- Claude (Haiku/Sonnet/Opus) — wired in, flip via env when ready
- Vercel hobby + Vercel Cron — free 24/7 every-2hr ingest

## Running locally (5 minutes)

```bash
# 1. Install
npm install

# 2. Env
cp .env.example .env
# Edit .env — at minimum, paste your Gemini key from
# https://aistudio.google.com/apikey
# Without it: ingest still works, dashboard renders rows, but no scores/angles.

# 3. Init DB (creates local.db with schema)
npm run db:push

# 4. Pull news (manual, ~30s for 12 sources)
npm run ingest

# 5. Score + angle-gen (only if Gemini key set)
npm run pipeline

# 6. View dashboard
npm run dev
# → http://localhost:3000
```

`npm run ingest` and `npm run pipeline` are independent — you can re-run either
anytime. Ingest is idempotent (dedupe by URL hash). Pipeline only processes
unscored rows.

## Architecture

```
config/verticals/cc-debt-resolution.ts   ← vertical config (categories, avatars,
                                            banned phrases, sources, CTAs)
prompts/cc-debt/{classify,score,angle}.v1.md  ← versioned prompts
src/lib/ingest/         ← RSS fetch + filter + dedupe
src/lib/pipeline/       ← classify → score → angle, top-N gating
src/lib/llm/            ← single wrapper, provider routing, retry, cost log
src/lib/db/             ← Drizzle schema + connection
src/app/                ← Dashboard page + cron API + regenerate API
```

Adding a new vertical:
1. Drop a new file in `config/verticals/`
2. Add 3 prompt files in `prompts/<slug>/`
3. Register in `config/index.ts`
4. Set `ACTIVE_VERTICAL=<id>` in env

## LLM provider routing

Per-task. Flip via env, no code changes:

```bash
CLASSIFY_PROVIDER=gemini   # or 'claude'
SCORE_PROVIDER=gemini      # or 'claude'
ANGLE_PROVIDER=gemini      # or 'claude' — most common upgrade
```

Cost log lives in `llm_calls` table. Inspect with `npm run db:studio`.

## Deploying to Vercel free + Turso free (always-on)

When you're ready to leave it running 24/7 without your laptop:

```bash
# 1. Sign up at turso.tech — free tier is generous (500 dbs, 9GB)
turso db create affiliate-news
turso db tokens create affiliate-news

# 2. Push to GitHub, import to Vercel
# 3. In Vercel project settings → Environment Variables, add:
#    DATABASE_URL=libsql://...
#    DATABASE_AUTH_TOKEN=...
#    GEMINI_API_KEY=...
#    CRON_SECRET=<long random string>
#    ACTIVE_VERTICAL=cc-debt-resolution

# 4. Run schema push against Turso once:
DATABASE_URL=libsql://... DATABASE_AUTH_TOKEN=... npm run db:push

# 5. Vercel Cron fires /api/cron every 2hr (vercel.json) — done.
```

## Useful scripts

- `npm run ingest` — fetch new stories from all 12 sources
- `npm run pipeline` — classify + score + angle-gen for top 5
- `npm run db:studio` — inspect data in browser
- One-click regenerate per row from the AD SCRIPT modal

## What's wired but not yet used

- `videoUrl` column — placeholder for video-pairing feature
- Editor mode — modal shows lint warnings; inline edit UI is next
- Sensitive-mode 🔒 — detector runs, restrained tone applied at angle-gen

## Known v1 limitations

- No auth on the dashboard (local). Add Vercel password or NextAuth before sharing externally.
- No "mark as not-new" interaction yet — `isNew` resets when you reload the page after first view (TODO).
- Cost tracking aggregates in `llm_calls` table; no UI yet — query directly.
