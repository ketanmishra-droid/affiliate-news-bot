import type { VerticalConfig } from '@/lib/types';

export const ccDebtResolution: VerticalConfig = {
  id: 'cc-debt-resolution',
  name: 'CC Debt Resolution',
  slug: 'cc-debt',

  offer: {
    type: 'cc-debt-resolution',
    productName: 'Credit Card Debt Resolution',
    geo: 'US',
    minDebt: 20000,
    payoutPerLead: 50,
    landingDomain: 'TBD',
  },

  relevanceLabel: 'DEBT RELEVANCE',
  avatarAgeFloor: 30,
  avatarFraming: "Explore relief options — don't name settlement vs. consolidation in copy.",

  avatars: [
    { id: 'drowning-diane', label: 'Drowning Diane', desc: '38–55, $25k+ unsecured CC, juggling minimums, paycheck-to-paycheck' },
    { id: 'post-divorce-don', label: 'Post-Divorce Don', desc: '40–60, recently split, debt from settlement + lost dual income' },
    { id: 'medical-marie', label: 'Medical Marie', desc: '35–60, surprise hospital bill on cards, weighing bankruptcy' },
    { id: 'inflation-ian', label: 'Inflation Ian', desc: '30–50, working class, cards covering groceries/gas/utilities' },
    { id: 'fixed-income-sandra', label: 'Fixed-Income Sandra', desc: '62+, retired, SS-only, APRs eating fixed budget' },
    { id: 'small-biz-sam', label: 'Small-Biz Sam', desc: '35–55, personal-guarantee CC debt from a business that stalled' },
  ],

  categories: [
    { id: 'cost-of-living', label: 'COST OF LIVING', color: '#DC2626' },
    { id: 'interest-rates', label: 'INTEREST RATES', color: '#EA580C' },
    { id: 'layoffs', label: 'LAYOFFS', color: '#7C3AED' },
    { id: 'cc-delinquency', label: 'CC DELINQUENCY', color: '#991B1B' },
    { id: 'medical-debt', label: 'MEDICAL DEBT', color: '#2563EB' },
    { id: 'student-loans', label: 'STUDENT LOANS', color: '#16A34A' },
    { id: 'housing', label: 'HOUSING', color: '#CA8A04' },
    { id: 'bankruptcy', label: 'BANKRUPTCY', color: '#4B5563' },
  ],

  toneGuide: {
    voice: 'Empathetic, validating, solution-forward. Speak peer-to-peer, not down.',
    framing: 'Blame the system (rates, inflation, surprise bills, layoffs) — never the avatar.',
    avoid: ['shame', 'judgment', 'lecturing about budgeting', 'moralizing about debt'],
    emotionalRegister: 'acknowledge fear/exhaustion → name the cause → offer the path out',
  },

  bannedPhrases: {
    block: [
      { pattern: /\berase (your )?debt\b/i, reason: 'FTC: implies debt elimination' },
      { pattern: /\bwipe out (your )?debt\b/i, reason: 'FTC: implies debt elimination' },
      { pattern: /\bguaranteed (approval|qualification|results|savings)\b/i, reason: 'FTC: prohibited guarantee' },
      { pattern: /\bpennies on the dollar\b/i, reason: 'FTC: deceptive savings claim' },
      { pattern: /\bsave \$?[\d,]+/i, reason: 'FTC: specific dollar-savings promise' },
      { pattern: /\b(cut|reduce) your (debt|balance) (by )?\d+%/i, reason: 'FTC: specific % reduction promise' },
      { pattern: /\bgovernment (debt )?(forgiveness|relief) program\b/i, reason: 'FTC: misrepresents gov\'t program' },
    ],
    warn: [
      { pattern: /\bfree debt relief\b/i, reason: 'FTC: services are not free' },
      { pattern: /\bnew (federal )?law\b.*\bdebt\b/i, reason: 'FTC: implies new law that doesn\'t exist' },
      { pattern: /\byou (will|'ll) (have|save|make) (more )?money\b/i, reason: 'Meta: personal income claim' },
      { pattern: /\b(get out of debt|debt-free) in \d+/i, reason: 'Meta/FTC: time-bound outcome promise' },
      { pattern: /\beliminate (your )?debt\b/i, reason: 'FTC: implies debt elimination' },
    ],
  },

  sensitiveTriggers: [
    { match: ['suicide', 'suicidal', 'took his own life', 'took her own life', 'self-harm'], preset: 'restrained', tag: '🔒' },
    { match: ['domestic violence', 'murder-suicide'], preset: 'restrained', tag: '🔒' },
    { match: ['mass shooting', 'mass casualty'], preset: 'restrained', tag: '🔒' },
  ],

  ctaRotation: [
    'See what relief options you qualify for — takes 30 seconds, no impact on credit to check.',
    'Find out how much your monthly payment could drop. No upfront fees.',
    'Check your options in 30 seconds. Real humans, real plans, no judgment.',
    'See if you qualify for a relief program built for $20k+ in credit card debt.',
  ],

  platformPolicies: {
    meta: "No personal attribute claims. No before/after debt screenshots. No sensational financial distress imagery of identifiable people. Disclaimer required: 'Results vary. Not all clients complete the program.'",
    tiktok: "No 'get rich' or 'fix your finances overnight' framing. No medical-debt + identifiable person. Hooks <3s.",
    youtube: 'Financial-services certification required for advertiser. No misleading thumbnails (no fake checks, fake gov\'t seals).',
  },

  scoring: {
    emo: 'Emotional pull on a debt-burdened US adult 30+. 10 = visceral fear/relief/anger; 1 = neutral macro data.',
    viral: 'Shareability on Meta/TikTok/X for finance-stress audiences. 10 = clip-able outrage or stat that screenshots; 1 = dry policy.',
    relevance: 'How directly the story sells CC debt resolution. 10 = rising CC delinquencies, APR hikes, layoffs in middle America; 1 = unrelated macro.',
  },

  // Source list rebuilt 2026-04-28, then validated against
  //   npx tsx scripts/diagnose-sources.ts
  // Every source below returned HTTP 200 + non-zero items + relevant content
  // in that probe. Removed in the same pass:
  //   layoffs-fyi   — feed alive but stale (last item 2020-12-29). 9 stories
  //                   in db are old; new ones never come. No replacement on
  //                   the candidate menu.
  //   wsj-pf        — feeds.a.dj.com/rss/RSSPersonalFinance.xml returns 403
  //                   AccessDenied. WSJ has been deprecating public PF RSS;
  //                   no working replacement found.
  //   bankrate      — /feed/ and /credit-cards/news/feed/ both 404.
  //   bi-pf         — businessinsider.com/personal-finance/rss returns 404.
  //   mw-moneyist   — feeds.content.dowjones.io/public/rss/MWMoneyist 404.
  //   lendingtree   — /credit-cards/feed/ returns 200 but empty (only
  //                   "Comments on:" feed; no actual research posts).
  //   cnbc           — burned three CNBC section IDs trying to land Personal
  //                    Finance: 10000901 (Markets), 100727362 (International),
  //                    100003114 (US Top News). CNBC distributes PF content
  //                    through general feeds; no clean PF-only id found.
  //                    Drop until someone confirms one.
  // SKIPPED (no public RSS): TransUnion newsroom, WalletHub blog, Bloomberg
  //   keyword search (needs ingest type the codebase doesn't have), Reuters
  //   (RSS deprecated 2020). Reddit is research-only per the brief.
  //
  // To re-add any of the dropped outlets later, find a working feed URL and
  // run scripts/diagnose-sources.ts before merging. Don't re-lock untested.
  sources: [
    // ── Tier 1: Regulatory & macro ──────────────────────────────────────
    // Liberty Street covers the NY Fed HHDC report releases as posts.
    // [confirmed: 100 items, fresh content]
    { id: 'nyfed', name: 'NY Fed Liberty Street', type: 'rss', url: 'https://libertystreeteconomics.newyorkfed.org/feed/' },
    // CFPB has empty descriptions in RSS — we trust them, low volume, let LLM classify do the filtering.
    // [confirmed: 25 items]
    { id: 'cfpb', name: 'CFPB Newsroom', type: 'rss', url: 'https://www.consumerfinance.gov/about-us/newsroom/feed/', keepAll: true },
    // Fed press feed is broad — recent items skew bank-approval / leverage-ratio
    // noise. Tight FOMC includes + supervision excludes catch the APR-angle hits.
    // [confirmed: 20 items]
    {
      id: 'fed-press',
      name: 'Federal Reserve Press Releases',
      type: 'rss',
      url: 'https://www.federalreserve.gov/feeds/press_all.xml',
      includeOverride: [
        'fomc', 'rate decision', 'federal funds', 'monetary policy',
        'interest rate', 'discount rate', 'rate cut', 'rate hike', 'rate hold',
        'press conference', 'household debt',
      ],
      excludeOverride: [
        ...['crypto', 'bitcoin', 'ethereum', 'nft'],
        'supervisory letter', 'consent order', 'enforcement action',
        'examiner', 'cease and desist', 'banking application',
        'leverage ratio', 'community bank',
      ],
    },
    // FTC enforcement against debt-relief scams + collectors = trust-builder angles.
    // Consumer-protection-only feed avoids antitrust/privacy noise.
    // [confirmed: 30 items, includes scam takedowns]
    {
      id: 'ftc-press',
      name: 'FTC Press Releases (Consumer Protection)',
      type: 'rss',
      url: 'https://www.ftc.gov/feeds/press-release-consumer-protection.xml',
      includeOverride: [
        'debt', 'credit', 'collection', 'collector', 'debt relief',
        'credit repair', 'card', 'lender', 'financial', 'loan',
        'scam', 'mlm', 'deceptive',
      ],
    },

    // ── Tier 2: Credit bureaus & data ───────────────────────────────────
    // Experian Insights = corporate news blog. Most posts are awards/PR;
    // minIncludeMatches:2 lets through the State-of-Credit study posts and
    // drops the rest. Expected yield: low but high-quality.
    // [confirmed: 9 items, currently corporate awards — filter handles it]
    {
      id: 'experian-news',
      name: 'Experian Insights',
      type: 'rss',
      url: 'https://www.experian.com/blogs/news/feed/',
      minIncludeMatches: 2,
    },
    // NerdWallet — news + survey content. Excludes drop product-comparison
    // guides ("best credit card", "card review", etc).
    // [confirmed: 10 items, mix of budgeting + mortgage rates]
    {
      id: 'nerdwallet',
      name: 'NerdWallet News & Studies',
      type: 'rss',
      url: 'https://www.nerdwallet.com/blog/feed/',
      excludeOverride: [
        ...['crypto', 'bitcoin', 'ethereum', 'nft', 'ipo'],
        'best credit card', 'card review', 'compare cards', 'card comparison',
      ],
    },

    // ── Tier 3: Mainstream finance ──────────────────────────────────────
    // CNBC dropped 2026-04-28 after three wrong section IDs in a row:
    //   10000901  → Markets    (original; produced 0 stories)
    //   100727362 → International
    //   100003114 → US Top News (close, but signal-to-noise too low)
    // CNBC distributes PF content through their general feeds — there's no
    // clean Personal-Finance-only section ID we've been able to land. Re-add
    // when someone finds the right id; until then, the noise wasn't worth it.

    // ── Tier 4: Trade insider ───────────────────────────────────────────
    // PYMNTS consumer-finance category feed — BNPL stress, default rates,
    // app-driven spend. URL is already category-scoped, so keepAll lets
    // the LLM classifier triage.
    // [confirmed: 10 items, all on-topic — Affirm, BNPL, negative auto equity]
    {
      id: 'pymnts-cf',
      name: 'PYMNTS Consumer Finance',
      type: 'rss',
      url: 'https://www.pymnts.com/news/category/consumer-finance/feed/',
      keepAll: true,
    },
    // American Banker — broad "The Latest" feed (no consumer-cards-only
    // section feed exists publicly). Filter excludes commercial-banking noise.
    // Paywall on body; headlines + deks are enough for classify/score.
    // [confirmed: 10 items]
    {
      id: 'american-banker',
      name: 'American Banker — The Latest',
      type: 'rss',
      url: 'https://www.americanbanker.com/feed?rss=true',
      excludeOverride: [
        ...['crypto', 'bitcoin', 'ethereum', 'nft', 'ipo'],
        'commercial banking', 'corporate card', 'commercial real estate',
        'commercial lending', 'stablecoin',
      ],
    },
  ],

  universalInclude: [
    'credit card debt', 'cc debt', 'delinquency', 'delinquent', 'charge-off', 'charge off',
    'minimum payment', 'apr', 'prime rate', 'debt relief', 'debt settlement', 'debt consolidation',
    'bankruptcy', 'chapter 7', 'chapter 13', 'layoff', 'job cuts', 'mass layoff',
    'medical debt', 'surprise bill', 'cost of living', 'inflation', 'household debt',
    'consumer debt', 'fed rate', 'fomc', 'student loan', 'paycheck to paycheck',
    'foreclosure', 'eviction',
  ],
  universalExclude: [
    'crypto', 'bitcoin', 'ethereum', 'nft', 'earnings call', 'price target', 'ipo',
    'analyst upgrade', 'inflation hedge', 'recipe', 'b2b', 'enterprise software',
  ],

  ingestCadenceMinutes: 120,
  angleGenStrategy: { mode: 'top-n-per-cycle', n: 1, fallbackToManual: true },
  // Caps sized for free-tier Gemini's hard rate limits (4 RPM flash, 2 RPM
  // pro) on a Vercel Hobby 300s function budget. Both verticals processed
  // per invocation. Math: 2×3 classify + 2×2 score = 10 flash calls @ 4 RPM
  // = ~2.5 min; 2×1 angle = 2 pro calls @ 2 RPM = ~1 min; total ~3.5-4 min
  // with per-call latency, safely under 300s.
  // Backlog drains across cycles via newest-first ordering. Raise these
  // caps after upgrading Gemini to paid tier (1000 RPM) or switching score/
  // angle back to Claude.
  pipelineLimits: { classifyPerCycle: 3, scorePerCycle: 2 },
  promptVersion: { classify: 'v1', score: 'v1', angle: 'v1' },
};
