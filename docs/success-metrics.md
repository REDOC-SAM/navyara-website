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

Built in: first-party, anonymous analytics with no cookies and no third parties
([ADR 0006](adr/0006-first-party-analytics.md)). The admin dashboard at `/admin/analytics` reports:

| Metric above | Event(s) | Dashboard |
| --- | --- | --- |
| Order starts / week | `order_start` | Totals, daily chart, per product |
| Visit → order-start rate | `order_start` ÷ visitors | "Visitor → order" |
| Instagram → site traffic | `page_view` referrer / `utm_source` | "Where visitors come from" |
| Which pieces draw interest | `product_view`, `product_dwell` | Products table: views, viewers, avg. time |
| What to fix or feature | per-product order rate | "Looked at, not ordered" and "Hidden gems" |
| What to recommend | product views per visit | "Viewed together" |

**Tip:** put `?utm_source=instagram_bio` on the Instagram bio link and `?utm_source=instagram_story`
on story links. The dashboard then shows which one sends more visitors.
