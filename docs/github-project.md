# GitHub project setup

How work is tracked, so the board mirrors [the roadmap](roadmap.md).

## Milestones

| Milestone | Matches |
| --- | --- |
| `Phase 1 · WhatsApp catalogue` | Roadmap Phase 1 |
| `Phase 2 · Customer accounts` | Roadmap Phase 2 |
| `Phase 3 · Online payments` | Roadmap Phase 3 |

## Labels

`bug` · `enhancement` · `security` · `docs` · `dependencies` · `admin` · `shop` · `infra` ·
`needs-client` (waiting on the owner) · `good first issue`

## Project board

A GitHub Project (table + board views) with:

- **Status:** Backlog → Ready → In progress → In review → Done
- **Phase:** single-select matching the milestones
- **Priority:** P0 / P1 / P2
- **Persona:** Shopper / Owner / Both

## Starter issues

### Phase 1
- Connect Supabase project and run schema (`infra`)
- Deploy to Vercel with environment variables (`infra`)
- Invite the owner as admin; 2FA walkthrough at handover (`admin`, `needs-client`)
- Import real catalogue from Instagram and the owner's photos (`shop`, `needs-client`)
- Add shipping charges and delivery time to product pages (`shop`, `needs-client`)
- Add Vercel Web Analytics and an `order_start` event (`enhancement`)
- Buy the domain and go live (`infra`, `needs-client`)

### Phase 2
- Customer sign-up and profile (`enhancement`)
- Wishlist with RLS (`enhancement`, `security`)
- DPDP privacy notice and account deletion (`security`)
- Upstash rate limiting (`security`)
- Admin audit log table (`security`, `admin`)
- Sentry error monitoring (`infra`)
- Playwright tests: admin login with 2FA, product CRUD (`infra`)

### Phase 3
- Razorpay onboarding (`needs-client`)
- Orders schema with RLS (`security`)
- Checkout with signed webhook verification (`security`)
- Policy pages: terms, refunds, shipping (`docs`)
- Playwright checkout tests in Razorpay test mode (`infra`)

Once the repo is pushed, these can be created with the `gh` CLI (`gh label create`,
`gh api repos/:owner/:repo/milestones`, `gh issue create --milestone …`).
