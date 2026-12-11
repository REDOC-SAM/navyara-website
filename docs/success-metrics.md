# Success metrics

Targets are starting hypotheses for a new shop. Each is reviewed after 30 days of real traffic and
adjusted against the baseline.

## North star

**WhatsApp order starts per week**: taps on "Order on WhatsApp" that open the chat.
This is the moment a visitor becomes a lead, and it's the one thing the site exists to produce.

## Phase 1 metrics

| Metric | Why it matters | How it's measured | Initial target |
| --- | --- | --- | --- |
| Order starts / week | North star | Click event on the order button | Baseline in month 1, then +20% month on month |
| Visit → order-start rate | Is the catalogue convincing? | Order starts ÷ unique visitors | ≥ 3% |
| Instagram → site click-through | Is the bio link working? | Instagram insights: link taps | Baseline, then grow |
| Price/stock DMs per week | Owner time saved | Owner's estimate, weekly | −50% by month 2 |
| Catalogue freshness | Trust: is what's shown real? | % of pieces updated in the last 30 days | ≥ 80% |
| Time to add a piece | Admin usability | Timed at handover | < 2 minutes on a phone |
| Core Web Vitals | Speed on mobile 4G | Vercel Speed Insights | LCP < 2.5s, CLS < 0.1 |

## Guardrails

| Guardrail | Threshold |
| --- | --- |
| Security incidents | 0 |
| Orders for sold-out items | < 5% of order starts |
| Site downtime | < 0.5% per month |

## Instrumentation plan

Phase 1 ships without third-party analytics, so there are no cookie banners and no personal data to
handle. The next step is privacy-friendly analytics (Vercel Web Analytics), plus a single custom
event, `order_start`, carrying the product id. Tracked in [the roadmap](roadmap.md).
