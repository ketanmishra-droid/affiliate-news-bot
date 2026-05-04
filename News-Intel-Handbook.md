# News Intel Dashboard — Handbook

## What this is, in plain English

Every day at 6:30 PM IST, this system pulls fresh news from 8 trusted sources — the New York Fed, the CFPB, the Federal Reserve, the FTC, Experian, NerdWallet, PYMNTS, and American Banker — looking for stories that hit your CC Debt Resolution avatar where it hurts. Stories about rising delinquencies, APR hikes, layoffs, debt-relief scams, BNPL stress, and similar pain triggers.

Each story gets read by AI, sorted into a category like "Interest Rates" or "Cost of Living" or "CC Delinquency," scored on three axes (how emotional it is, how viral it could go, how directly it sells the offer), and matched to one of your six avatars (Drowning Diane, Post-Divorce Don, Medical Marie, Inflation Ian, Fixed-Income Sandra, Small-Biz Sam). The top 5 stories each day get a full short-form ad script written for them — Hook, Agitate, Solution, and Call-to-Action — ready for a buyer to ship to Meta, TikTok, or YouTube.

The dashboard at `https://affiliate-news-bot4.vercel.app` is where it all lands. Log in, sort by DEBT RELEVANCE descending, and the day's shortlist is sitting at the top.

## Logging in

Open `https://affiliate-news-bot4.vercel.app` in any modern browser (Chrome, Safari, Firefox, Edge — all fine). The first time you visit, the browser shows a small login popup with two fields. Fill them in like this:

**URL:** `https://affiliate-news-bot4.vercel.app`
**Username:** anything works — type `team` or your name. The system doesn't actually check the username.
**Password:** _ask the project owner — kept in the team password manager_

Most browsers will offer to remember the credentials after the first successful login, so you only have to type them once. On a shared computer, decline that offer.

A few notes on access hygiene. Treat the password like any other shared credential: don't paste it into Slack DMs, email, or screenshots. Keep it in 1Password, Bitwarden, or whatever your team uses for shared secrets, and pull it from there each time someone new needs access. Whenever a teammate leaves the company, ping the developer to rotate the password — it's a one-minute change in Vercel's environment variables and forces everyone to log in fresh.

If the dashboard ever rejects the password unexpectedly: first, double-check there's no trailing space on the paste. Second, try in an incognito window in case your browser cached an old value. Third, ping the developer — the password may have been rotated and not communicated yet.

## Your daily workflow

Open the dashboard each morning. The top of the table sorted by DEBT RELEVANCE is your shortlist for the day. Click into any row's AD SCRIPT cell — a modal opens with the full four-beat script and notes about which platform fits best.

If the script reads on-voice and the lint warnings are clean, ship it. If it needs a tightening pass (swap a word, sharpen the hook), do it inline. The yellow rows with NEW badges are stories that arrived in the last 24 hours; everything else is older context.

The score colors tell you the prognosis at a glance: red cells are 9 or 10 and rare (ship these), orange cells are 7 or 8 (strong contender), yellow cells are 5 or 6 (workable filler when nothing red is available). Anything below 5 is generally not worth the impressions.

## Reading the columns

Each row is one news story. CATEGORY is the bucket the AI sorted it into — colored pills make this scannable. EMO is how viscerally the story hits a debt-burdened US adult; a 9 means "this could be me." VIRAL is how shareable on social; a 9 means a stat people screenshot. DEBT RELEVANCE is how directly the story sells the offer — a 9 is rising CC delinquencies or APR hikes hitting cardholders, a 4 is macro-adjacent. TARGET is the avatar that fits best. SUMMARY with the lightning-bolt prefix is a one-line hook you can use as the first line of an ad. AD SCRIPT is the full script, behind the modal.

## Five rules

**Do trust the lint.** When a script comes back with a lint warning, the system caught a phrase that violates Meta or FTC policy. Read the reason before overriding. The lint exists because debt-relief is one of the most-flagged ad verticals on every platform, and one bad phrase can get an account suspended.

**Do prefer DEBT RELEVANCE over EMO when picking what to ship.** A heart-wrenching story that doesn't sell the offer wastes spend. A boring stat that names the avatar's exact pain converts.

**Do click "Show rejected" once a week and skim the pile.** If you spot a story that obviously should have made it through, flag it. The classifier can be tuned to be less aggressive without rebuilding anything.

**Don't add specific dollar promises.** "Save $50,000," "cut your debt by 60%," "guaranteed approval" are all FTC violations regardless of what the AI suggests. The lint catches most, but be alert. Same goes for "erase your debt," "wipe out your debt," "pennies on the dollar," and "government forgiveness program."

**Don't post anything tagged with a lock icon.** Those are stories flagged as sensitive — mass-casualty, suicide-adjacent, domestic violence — and the angle is restrained on purpose. If you must use them, never exploit the named individual.

## What you can tweak without writing code

The Vercel project's **Environment Variables** panel is your control room. Four switches change behavior without anyone touching the codebase.

`CLASSIFY_PROVIDER`, `SCORE_PROVIDER`, `ANGLE_PROVIDER` — set each to `claude` or `gemini`. Today all three run on Claude (Haiku for classify, Sonnet for score, Opus for the ad scripts), costing about $12 per month. If you flip `ANGLE_PROVIDER` to `claude` but with `SCORE_PROVIDER=gemini`, monthly cost drops below $5. Quality dips slightly. There's a cost log table in the database you can query if you want exact numbers.

`ACTIVE_VERTICAL` — this is the variable that lets you eventually run two verticals in parallel (CC Debt Resolution and Personal Loans, for instance). Same dashboard UI, different config and prompts. Adding a new vertical is a one-day job for the developer.

`DASHBOARD_PASSWORD` — the password every viewer types to access the dashboard. Rotate it whenever someone leaves the team.

The cron schedule lives in a file called `vercel.json` and currently runs once daily. On Vercel's Hobby tier, that's the cap. If you upgrade to Pro ($20/month), you can run it every two hours, every hour, or any other cadence — change one line in the file and push.

The list of news sources, the eight avatar definitions, the eight category buckets, the banned phrases, and the CTA rotation all live in a single config file (`config/verticals/cc-debt-resolution.ts`). Edits there are config, not code — the developer can change a CTA, add an avatar, or swap a news source in a few minutes.

## When to ping the developer

Three days of crons producing zero new ad scripts. The dashboard returning 401 unexpectedly when the password is right. A category column going completely empty across all rows. Scripts that consistently ignore the tone guide. A new vertical to launch. A new avatar to add. A new banned phrase to enforce. A news source to add or replace.

For everything else: open the dashboard each morning, sort by DEBT RELEVANCE, ship the top three.
