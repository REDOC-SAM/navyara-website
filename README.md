# Navyara

**Storefront for a small Indian jewellery brand: catalogue, WhatsApp ordering, and a secure admin the
owner runs from a phone.**

[![CI](https://github.com/REDOC-SAM/navyara-website/actions/workflows/ci.yml/badge.svg)](https://github.com/REDOC-SAM/navyara-website/actions/workflows/ci.yml)
![Next.js 15](https://img.shields.io/badge/Next.js-15-000?logo=nextdotjs)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%C2%B7%20Postgres%20%C2%B7%20RLS-3ecf8e?logo=supabase&logoColor=white)

> **Status: Phase 1 in build.** The foundation is done; UI polish comes later. See the
> [roadmap](docs/roadmap.md).

---

## The case study

### Problem
[@navyara.jewels](https://www.instagram.com/navyara.jewels/) sells affordable anti-tarnish jewellery
across India through Instagram. The catalogue exists only as a feed of Reels, so shoppers DM to ask
prices and stock, and the owner answers the same questions by hand.

### Users
- **Priya, the shopper:** on her phone, arriving from a Reel. She wants the price and stock without
  asking, and to order in an app she already uses.
- **The owner:** runs the shop alone, from a phone. Updating the site must take seconds, or it won't
  happen.

Full detail: [personas](docs/personas.md).

### Goals → what was built

| Goal | Solution |
| --- | --- |
| Every piece has a shareable page | Catalogue with category filter and product pages |
| One tap from interest to conversation | **Order on WhatsApp**, with the piece, price and link already typed. Phones open the app; desktop offers the number, the app or WhatsApp Web |
| The owner keeps it current without help | Phone-friendly admin: add pieces with photos, change price and stock from the list |
| Room to grow into accounts and payments | Roles, RLS and validation built in from day one |

### Key decisions
Recorded as [architecture decision records](docs/adr/):

1. **[No separate backend](docs/adr/0001-nextjs-and-supabase.md).** Next.js + Supabase instead of a
   Rust API: one deploy, free tiers, and security enforced in the database.
2. **[WhatsApp before payments](docs/adr/0002-whatsapp-before-payments.md).** Matches how customers
   already buy, needs no merchant account, and launches in days.
3. **[Mandatory 2FA for admins](docs/adr/0003-supabase-auth-mandatory-2fa.md).** Enforced by the
   database, so a leaked password alone can't change anything.
4. **[RLS is the security boundary](docs/adr/0004-rls-as-the-security-boundary.md).** The app holds
   no privileged key, so a forgotten check fails safe.

### Measuring success
North star: **WhatsApp order starts per week**. Guardrails: zero security incidents, and fewer than
5% of orders for sold-out pieces. See [success metrics](docs/success-metrics.md).

### What's next
**Phase 2:** customer accounts, wishlist, DPDP privacy, rate limiting, audit log.
**Phase 3:** Razorpay with signed webhooks and orders under RLS.
See the [roadmap](docs/roadmap.md) and the [PRD](docs/prd.md).

---

## Security

Built so that a mistake in one layer doesn't expose data. Summary below; the full table is in
[SECURITY.md](SECURITY.md).

- **Database:** Row Level Security on every table. The public reads only visible products. Writes need
  an admin role and a two-factor session. No service-role key in the app.
- **Auth:** Supabase Auth, invite-only admins, mandatory authenticator-app 2FA, password reset.
- **Input:** every form, server action and env variable is validated with Zod, in one place, with
  tests.
- **Output:** React escapes all text, and there is no `dangerouslySetInnerHTML`, so a product named
  `<script>…</script>` displays as text.
- **Browser:** nonce-based Content Security Policy, HSTS and frame blocking.
- **Uploads:** image type checked from the file's bytes, random file names, own-bucket URLs only.
- **Pipeline:** CI (lint, types, tests, build, audit), CodeQL and Dependabot.

## Architecture

```
Browser ──► Next.js on Vercel ─────────────► Supabase
            ├─ middleware.ts                 ├─ Auth (email + TOTP)
            │   CSP nonce, session refresh   ├─ Postgres + RLS
            ├─ Shop pages (anon key)         │   products, profiles
            ├─ Admin pages + server actions  └─ Storage + policies
            │   (user's session → RLS)           product-images
            └─ lib/
               store.ts       data access
               auth.ts        admin routing + 2FA stage
               validation.ts  Zod schemas
               env.ts         startup config check
```

```
src/
├─ app/            routes: shop, product/[id], admin/*, auth/confirm
├─ components/     UI
├─ lib/            data, auth, validation, env (+ unit tests)
└─ middleware.ts   CSP + session refresh
supabase/schema.sql   tables, RLS policies, storage rules
docs/                 PRD, personas, metrics, roadmap, ADRs, operations
```

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

With no Supabase keys, the shop runs in **read-only demo mode** from `data/products.json`. To enable
the admin, create a free Supabase project and follow [docs/operations.md](docs/operations.md).

| Command | |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Unit tests (Vitest) |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run build` | Production build |

## Deploy

Supabase (run `supabase/schema.sql`) → Vercel (import the repo, add env vars). After that, **every
push to `main` deploys automatically**, and each pull request gets a preview link. Step by step:
[docs/operations.md](docs/operations.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Changes are logged in [CHANGELOG.md](CHANGELOG.md).
