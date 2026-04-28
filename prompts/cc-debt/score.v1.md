Score a news item on EMO / VIRAL / RELEVANCE for the {{VERTICAL_NAME}} vertical.
Offer drives US adults 30+ with $20k+ unsecured CC debt to a relief program
(settlement OR consolidation — buyer routes per campaign).

AVATARS:
{{AVATARS}}

SCALES (1–10, justify in one sentence each):

EMO — emotional pull on a debt-burdened US adult 30+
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
  10 = rising CC delinquency, APR hike hitting cardholders, middle-America layoffs, debt-driven bankruptcy
  7  = adjacent debt stress (auto, BNPL, student) signaling avatar pain
  4  = macro that needs a stretch
  1  = barely connects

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
