import type { VerticalConfig } from '@/lib/types';

export const personalLoans: VerticalConfig = {
  id: 'personal-loans',
  name: 'Personal Loans',
  slug: 'personal-loans',

  offer: {
    type: 'personal-loan',
    productName: 'Lending For Bad Credit',
    geo: 'US',
    // No minDebt — PL doesn't have a debt floor. $35k+ minimum LOAN size is
    // baked into relevance criterion + CTA copy instead of widening the
    // schema. Brand name is rarely used in scripts (per buyer brief).
    payoutPerLead: 0, // Rev-share model — exact per-lead figure isn't tracked
    landingDomain: '',
  },

  relevanceLabel: 'PL RELEVANCE',
  avatarAgeFloor: 30,
  avatarFraming: "Position the loan as a path through immediate financial pressure. Never depict the offer or our company as a lender — we connect borrowers to options.",

  // Avatars mostly mirror the cc-debt set (per buyer: "people looking for
  // financial help/aid"). Descriptions are reframed slightly: PL audience
  // is upstream of debt — they're about to borrow to fix the situation
  // rather than already trapped.
  avatars: [
    { id: 'drowning-diane',     label: 'Drowning Diane',     desc: '38–55, $25k+ unsecured CC, exploring a consolidation loan to escape minimums' },
    { id: 'post-divorce-don',   label: 'Post-Divorce Don',   desc: '40–60, recently split, needs a PL to bridge settlement costs + lost dual income' },
    { id: 'medical-marie',      label: 'Medical Marie',      desc: '35–60, surprise hospital bill, weighing a PL vs. carrying balances on cards' },
    { id: 'inflation-ian',      label: 'Inflation Ian',      desc: '30–50, working class, needs cash buffer as cards stretch on groceries/gas/utilities' },
    { id: 'fixed-income-sandra', label: 'Fixed-Income Sandra', desc: '62+, retired, SS-only, looking at a PL to handle a one-time expense without touching savings' },
    { id: 'small-biz-sam',      label: 'Small-Biz Sam',      desc: '35–55, needs a personal loan to bridge cash flow as the business stalls' },
  ],

  categories: [
    { id: 'cost-of-living',     label: 'COST OF LIVING',     color: '#DC2626' },
    { id: 'job-market',         label: 'JOB MARKET',         color: '#7C3AED' },
    { id: 'gov-relief',         label: 'GOV RELIEF NEWS',    color: '#2563EB' }, // tracked for signal; never named in copy
    { id: 'banking-credit',     label: 'BANKING & CREDIT',   color: '#EA580C' },
    { id: 'seasonal-spending',  label: 'SEASONAL SPENDING',  color: '#CA8A04' },
    { id: 'healthcare-cost',    label: 'HEALTHCARE COST',    color: '#0891B2' },
    { id: 'cc-crisis',          label: 'CC CRISIS',          color: '#991B1B' },
    { id: 'hyperlocal-stress',  label: 'HYPERLOCAL STRESS',  color: '#BE185D' },
    { id: 'scams-fraud',        label: 'SCAMS & FRAUD',      color: '#4B5563' },
    { id: 'lifestyle-aspiration', label: 'LIFESTYLE ASPIRATION', color: '#16A34A' },
  ],

  toneGuide: {
    voice: 'Empathetic, validating, solution-forward. Speak peer-to-peer, not down. Lean slightly more aspirational than debt — PL audience is fixing forward, not stuck.',
    framing: 'Blame the system (rates, inflation, surprise bills, layoffs) — never the avatar. Frame the loan as the structured way through, not a magic fix.',
    avoid: ['shame', 'judgment', 'lecturing about budgeting', 'moralizing about debt', 'lender-of-record claims about us'],
    emotionalRegister: 'acknowledge fear/exhaustion → name the cause → offer the path forward',
  },

  bannedPhrases: {
    // FTC + Meta + lender-positioning landmines provided by buyer.
    // Visual rules (no logos on checks, no fake news clips, actor-portrayal
    // disclaimer) live in platformPolicies + the angle prompt — regex can't
    // see imagery. These regexes catch the *copy* surface only.
    block: [
      { pattern: /\bguaranteed (approval|qualification|results|savings|loan|funds|rate|amount)\b/i, reason: 'FTC/Meta: prohibited guarantee' },
      { pattern: /\b100% guaranteed\b/i, reason: 'FTC: prohibited absolute guarantee' },
      { pattern: /\bno credit check\b/i, reason: 'FTC/Meta: prohibited no-credit-check claim' },
      { pattern: /\bpre-?approved\b/i, reason: 'FTC: implies approved without underwriting' },
      { pattern: /\binstant approval\b/i, reason: 'FTC/Meta: prohibited instant-approval claim' },
      { pattern: /\bfunds in (less than )?(\d+ )?(an? )?(minute|hour|hours)\b/i, reason: 'FTC: time-bound funding promise' },
      { pattern: /\bno interest\b/i, reason: 'FTC: implies free money / no APR' },
      { pattern: /\bno need to pay (it )?back\b/i, reason: 'FTC: implies forgiveness / non-loan' },
      { pattern: /\b(government|federal) (loan|grant|program|forgiveness|relief|stimulus)\b/i, reason: 'FTC: misrepresents gov program affiliation' },
      { pattern: /\b(we |our (offer|company|service|brand) (is|are) ?)?(a )?(direct )?(lender|lending company|loan provider|loan originator)\b/i, reason: 'Buyer: do not depict offer/company as a lender' },
    ],
    warn: [
      { pattern: /\bapproved\b/i, reason: 'FTC: review context — "approved" alone often misreads as guaranteed approval' },
      { pattern: /\bqualify\b/i, reason: 'Meta: review context — outcome language can imply guarantee' },
      { pattern: /\b(easy|fast|quick) (loan|cash|money|funds)\b/i, reason: 'FTC: trigger phrase — review for outcome promise' },
      { pattern: /\byou (will|’ll|will) (have|get|save|make) (more )?money\b/i, reason: 'Meta: personal income claim' },
      { pattern: /\b(up to )?\$[\d,]+ in (\d+ )?(minute|hour|day)/i, reason: 'FTC: specific dollar + time outcome' },
      { pattern: /\b(get|borrow|access) \$[\d,]+ (today|now|instantly)/i, reason: 'FTC: instant-funding language' },
      // Bank / CC / news-network names — allowed only as attributed news fact,
      // once, in the agitate beat (never as endorsement, never on a visual
      // check/balance/news-frame). Lint flags so a human eyeballs the usage.
      { pattern: /\b(chase|wells fargo|bank of america|citibank|capital one|jp ?morgan|amex|american express|discover|visa|mastercard)\b/i, reason: 'Buyer: bank/CC name — allowed only as attributed news fact, never visual logo or endorsement' },
      { pattern: /\b(fox news|cnn|msnbc|abc news|nbc news|cbs news|fox business|bloomberg)\b/i, reason: 'Buyer: news network name — allowed only as attributed news source, never visual frame/logo' },
    ],
  },

  // Same set as debt — sensitive triggers are about story content, not vertical
  sensitiveTriggers: [
    { match: ['suicide', 'suicidal', 'took his own life', 'took her own life', 'self-harm'], preset: 'restrained', tag: '🔒' },
    { match: ['domestic violence', 'murder-suicide'], preset: 'restrained', tag: '🔒' },
    { match: ['mass shooting', 'mass casualty'], preset: 'restrained', tag: '🔒' },
  ],

  // CTAs avoid: "guaranteed", "approved", "no credit check", lender claims.
  // Frame us as a connector to options, not the loan source. $35k+ baked in
  // where it lands naturally.
  ctaRotation: [
    'See what loan options fit your situation — soft credit check, no impact on your score.',
    'Find options for $35k+ in under a minute. No obligation, no commitment.',
    'Check what\'s available to you — quick form, won\'t affect your credit.',
    'Compare options for your situation in 60 seconds. Soft check only.',
  ],

  platformPolicies: {
    meta: "No personal attribute claims. No fake checks, fake bank balances, or branded bank/news logos in creative. No identifiable people in financial-distress imagery. Required disclaimer: 'Actor Portrayal – Advertisement.' No lender-of-record claims about our offer.",
    tiktok: "No 'get rich' or 'guaranteed loan' framing. No fake news/network branding. Hooks <3s. Actor-portrayal disclaimer required. No identifiable medical-debt subjects.",
    youtube: "Financial-services certification required. No misleading thumbnails (no fake checks, fake bank/government seals, fake news network frames).",
  },

  scoring: {
    // EMO + VIRAL identical to debt per buyer brief — same audience emotional
    // register and shareability dynamics. Only RELEVANCE diverges to PL offer.
    emo: 'Emotional pull on a financially-pressured US adult 30+. 10 = visceral fear/relief/anger; 1 = neutral macro data.',
    viral: 'Shareability on Meta/TikTok/X for finance-stress audiences. 10 = clip-able outrage or stat that screenshots; 1 = dry policy.',
    relevance: 'How directly the story sells a $35k+ Lending-for-Bad-Credit personal loan. 10 = strong financial-instability signal hitting US household pockets (rate moves, layoffs, inflation, surprise expenses) that drives urge to borrow, OR news that inspires/urges taking a loan; 7 = adjacent stress (CC delinquency rise, BNPL stress, cost-of-living squeeze) where PL is the structured alternative; 4 = macro that needs a stretch; 1 = no household-pocket impact, B2B, unrelated.',
  },

  // ── Sources ─────────────────────────────────────────────────────────────
  // Reusing the cc-debt source set per buyer ("for now news sources can be
  // same"). The full diagnostic rationale + dropped-source archaeology lives
  // in cc-debt-resolution.ts — not duplicated here. If a source needs PL-
  // specific include/exclude tuning, fork it below; otherwise keep parity.
  // Future refactor: extract to config/shared/sources.ts so both verticals
  // share one list.
  sources: [
    { id: 'nyfed', name: 'NY Fed Liberty Street', type: 'rss', url: 'https://libertystreeteconomics.newyorkfed.org/feed/' },
    { id: 'cfpb', name: 'CFPB Newsroom', type: 'rss', url: 'https://www.consumerfinance.gov/about-us/newsroom/feed/', keepAll: true },
    {
      id: 'fed-press',
      name: 'Federal Reserve Press Releases',
      type: 'rss',
      url: 'https://www.federalreserve.gov/feeds/press_all.xml',
      includeOverride: [
        'fomc', 'rate decision', 'federal funds', 'monetary policy',
        'interest rate', 'discount rate', 'rate cut', 'rate hike', 'rate hold',
        'press conference', 'household debt', 'consumer credit', 'lending standards',
      ],
      excludeOverride: [
        ...['crypto', 'bitcoin', 'ethereum', 'nft'],
        'supervisory letter', 'consent order', 'enforcement action',
        'examiner', 'cease and desist', 'banking application',
        'leverage ratio', 'community bank',
      ],
    },
    {
      id: 'ftc-press',
      name: 'FTC Press Releases (Consumer Protection)',
      type: 'rss',
      url: 'https://www.ftc.gov/feeds/press-release-consumer-protection.xml',
      includeOverride: [
        'debt', 'credit', 'collection', 'collector', 'debt relief',
        'credit repair', 'card', 'lender', 'lending', 'financial', 'loan',
        'predatory lending', 'scam', 'mlm', 'deceptive',
      ],
    },
    {
      id: 'experian-news',
      name: 'Experian Insights',
      type: 'rss',
      url: 'https://www.experian.com/blogs/news/feed/',
      minIncludeMatches: 2,
    },
    {
      id: 'nerdwallet',
      name: 'NerdWallet News & Studies',
      type: 'rss',
      url: 'https://www.nerdwallet.com/blog/feed/',
      excludeOverride: [
        ...['crypto', 'bitcoin', 'ethereum', 'nft', 'ipo'],
        'best credit card', 'card review', 'compare cards', 'card comparison',
        'best personal loan', 'loan review', 'best lender', // PL-specific buyer-guide noise
      ],
    },
    {
      id: 'pymnts-cf',
      name: 'PYMNTS Consumer Finance',
      type: 'rss',
      url: 'https://www.pymnts.com/news/category/consumer-finance/feed/',
      keepAll: true,
    },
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

  // PL-tilted keyword filter. Includes core PL terms + the same financial-
  // stress vocabulary that drives debt relevance (because PL feeds on the
  // same household-pocket pressure signals).
  universalInclude: [
    'personal loan', 'consolidation loan', 'unsecured loan', 'loan options',
    'bad credit', 'subprime', 'credit score', 'thin file',
    'lending standards', 'credit access', 'lender', 'lending',
    'rate cut', 'rate hike', 'fed rate', 'fomc', 'apr', 'prime rate',
    'layoff', 'job cuts', 'mass layoff', 'income', 'wage',
    'inflation', 'cost of living', 'household debt', 'consumer debt', 'consumer credit',
    'medical bill', 'surprise bill', 'emergency expense',
    'bnpl', 'buy now pay later',
    'credit card debt', 'cc debt', 'delinquency', 'delinquent', 'minimum payment',
    'home repair', 'auto repair', 'wedding cost', 'holiday spending', 'back-to-school',
    'paycheck to paycheck', 'savings rate',
  ],
  universalExclude: [
    'crypto', 'bitcoin', 'ethereum', 'nft', 'earnings call', 'price target', 'ipo',
    'analyst upgrade', 'inflation hedge', 'recipe', 'b2b', 'enterprise software',
    'mortgage rate', // mortgage is a separate vertical signal, not PL
  ],

  ingestCadenceMinutes: 120,
  angleGenStrategy: { mode: 'top-n-per-cycle', n: 1, fallbackToManual: true },
  // Match cc-debt caps — sized for free-tier Gemini rate limits inside
  // Vercel Hobby's 300s function budget. See cc-debt-resolution.ts for the
  // throttle math. Raise after upgrading Gemini to paid or moving to Claude.
  pipelineLimits: { classifyPerCycle: 3, scorePerCycle: 2 },
  promptVersion: { classify: 'v1', score: 'v1', angle: 'v1' },
};
