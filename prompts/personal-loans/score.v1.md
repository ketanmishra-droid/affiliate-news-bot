Score a news item on EMO / VIRAL / RELEVANCE for the {{VERTICAL_NAME}} vertical.
Offer drives US adults 30+ to a $35k+ Lending-for-Bad-Credit personal loan
matching service. We connect borrowers to lender options — we are NOT the
lender of record.

AVATARS:
{{AVATARS}}

SCALES (1–10, justify in one sentence each):

EMO — emotional pull on a financially-pressured US adult 30+
  10 = visceral fear/relief/anger, "could be me"
  7  = strong but abstract (stat that hits home)
  4  = mild concern
  1  = neutral macro

VIRAL — shareability on Meta/TikTok/X for finance-stress audiences
  10 = clip-able outrage or screenshottable stat
  7  = strong stat, drives comments
  4  = predictable framing
  1  = dry policy, no hook

RELEVANCE — how directly the story sells the offer
  10 = strong financial-instability signal hitting US household pockets
       (rate moves, layoffs, inflation surges, surprise medical/emergency
       costs) that drives urge to borrow, OR news that inspires/urges
       taking a loan to handle a life event ($35k+ wedding, home repair,
       medical out-of-pocket, debt consolidation)
  7  = adjacent stress (CC delinquency rise, BNPL stress, cost-of-living
       squeeze) where a personal loan is the structured alternative
  4  = macro that needs a stretch to connect to "I should take a loan"
  1  = no household-pocket impact, B2B, unrelated

Be honest. A 10 should be rare. Don't inflate.

OUTPUT (strict JSON):
{
  "emo": int,
  "viral": int,
  "relevance": int,
  "emo_reason": "<sentence>",
  "viral_reason": "<sentence>",
  "relevance_reason": "<sentence>",
  "best_avatar_id": "<id>",
  "sensitive": bool
}
