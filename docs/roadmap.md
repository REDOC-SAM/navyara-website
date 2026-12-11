# Roadmap

Each phase ships something usable on its own, and lays groundwork for the next. Phases are gated on
the success metrics, not on dates.

```
Phase 1  WhatsApp catalogue      ← we are here
Phase 2  Customer accounts
Phase 3  Online payments
```

## Phase 1: WhatsApp catalogue

**Outcome:** every piece has a page, and ordering is one tap into WhatsApp.

| Item | Status |
| --- | --- |
| Shop, category filter, product pages | ✅ Done |
| WhatsApp ordering (phone + desktop) | ✅ Done |
| Admin: products, photos, quick price/stock edits | ✅ Done |
| Supabase Auth, mandatory 2FA, RLS policies | ✅ Done |
| Zod validation, env validation, CSP, security headers | ✅ Done |
| CI, CodeQL, Dependabot | ✅ Done |
| Connect Supabase + Vercel, invite the owner | ⏳ Next |
| Load real catalogue (Instagram + owner's photos) | ⏳ Next |
| Domain purchase and go-live | ⏳ After client approval |
| First-party analytics + admin dashboard (views, viewing time, order clicks) | ✅ Done |
| Shipping info on product pages | 🔜 Waiting on owner |

**Exit criteria:** live on the custom domain, the owner updating stock without help, and a
baseline for order starts.

## Phase 2: Customer accounts

**Outcome:** repeat customers can sign in, save pieces and see past orders.

- Turn on Supabase sign-ups. New users are `customer` by default; the schema already supports this.
- Wishlist (`wishlist_items` table, RLS: a user sees only their own rows).
- **Recommendations:** "You may also like" on product pages, from the analytics "viewed together" pairs and order rates.
- Saved address and phone, to pre-fill orders.
- **Privacy (DPDP Act 2023):** privacy notice, consent at sign-up, self-service account deletion,
  and data export on request.
- **Rate limiting** stored in Upstash Redis for sign-up, sign-in and forms, replacing reliance on
  Supabase's built-in limits alone.
- **Admin audit log:** an `audit_log` table recording who changed what and when, written by
  database triggers.
- **Error monitoring** with Sentry.
- **End-to-end tests** with Playwright: admin sign-in with 2FA, add product, shop shows it.

**Gate:** enough repeat buyers to justify accounts.

## Phase 3: Online payments

**Outcome:** customers can pay on the site, and the owner sees orders in the admin.

- Razorpay Checkout (UPI, cards, net banking). Start with Razorpay's unregistered-business
  onboarding, then upgrade when the business registers.
- `orders` and `order_items` tables under RLS: customers read their own, admins read all, and
  nobody writes order status from the browser.
- **Signed webhooks:** Razorpay's signature is verified on a server route, the webhook is the only
  thing that marks orders paid, and event ids are stored so repeats are ignored.
- Policy pages Razorpay requires: terms, privacy, refunds and shipping.
- Stock counts that decrease on a paid order.
- Playwright tests for checkout, using Razorpay's test mode.

**Gate:** WhatsApp order volume high enough that manual payment handling is the bottleneck.

## Not planned

- A native app. The mobile web is enough at this scale.
- Marketplace integrations (Amazon, Meesho) until Phase 3 is proven.
