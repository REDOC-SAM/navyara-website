# 0006. First-party, anonymous analytics

**Status:** Accepted · 2026-12-11

## Context

The product team needs to know how many people visit, which pieces they look at, for how long, and
which ones lead to a WhatsApp order. Those answers decide what to restock, feature, re-price or
recommend. Off-the-shelf tools (Google Analytics, Meta Pixel) answer some of this, but they set
cookies, send visitor data to third parties, and under India's DPDP Act 2023 they would need a consent
banner, the kind of friction a small shop can't afford.

## Decision

Record our own **anonymous** events in Supabase (`public.analytics_events`), sent from the browser to
`/api/events`:

| Event | When | Extra |
| --- | --- | --- |
| `page_view` | Every page | referrer host, `utm_source` |
| `product_view` | Product page opened | product id |
| `product_dwell` | Leaving a product page | visible time in ms (background tabs excluded) |
| `order_start` | WhatsApp link, app, web, or copy-number clicked | product id, channel |
| `category_filter` | Filter chip clicked | category |
| `instagram_click` | Instagram link clicked | – |

**Privacy by design:**
- The visitor id is random and per browser tab (`sessionStorage`). No cookies, no cross-visit tracking.
- No IP address, user agent or full referrer URL is stored. The IP is used only in memory for a flood
  guard.
- Global Privacy Control and Do Not Track are honoured, and bots are ignored.
- Kept for 13 months, then deleted automatically by the database.

**Security:** RLS allows anyone to *insert* (the shape is enforced by `check` constraints and a Zod
schema) but only 2FA admins can *read*. The endpoint always returns `204`, validates and size-limits
input, accepts only same-origin requests, and rate-limits per instance. Because the anon key is
public, rows can also be inserted directly through Supabase's API, so a database trigger
(`analytics_guard`) caps every insert however it arrives: 300 events per session per day and 20,000
per day site-wide (over-limit rows are dropped silently), stamps `created_at` with the server clock
so events can't be backdated, and purges events older than 13 months.

**Reporting:** `/admin/analytics` summarises the selected range in TypeScript (`summarize.ts`, unit
tested), with a CSV export.

## Alternatives considered

- **Google Analytics / Meta Pixel:** needs consent, shares data with third parties, and gives no
  per-product order rate without custom setup.
- **Plausible / Vercel Web Analytics:** privacy-friendly, but page-level only, with no viewing time per
  product or "viewed together". Could be added alongside later for traffic trends.
- **Aggregating in SQL:** faster at scale, but harder to test now. Revisit beyond about 50k events per
  range (the dashboard warns when it truncates).

## Consequences

- Numbers slightly undercount, because opted-out visitors aren't recorded. That's acceptable for
  decisions.
- Anyone could post fake events. The impact is skewed stats, not a data breach. Mitigations: schema
  checks, same-origin check, rate limit, and database-side daily caps that bound storage. Under a
  sustained flood, real events beyond the daily cap are dropped for that day.
- "Viewed together" pairs and order rates feed **recommendations** ("You may also like") in a later
  phase, without needing customer accounts.
