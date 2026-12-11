<div align="center">

# Navyara

**A showcase storefront for an Indian anti-tarnish jewellery brand.**
Animated catalogue · WhatsApp ordering · Password-protected admin

[![CI](https://github.com/REDOC-SAM/navyara-website/actions/workflows/ci.yml/badge.svg)](https://github.com/REDOC-SAM/navyara-website/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-15-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Storage-3ecf8e?logo=supabase&logoColor=white)

</div>

---

## Why it exists

[@navyara.jewels](https://www.instagram.com/navyara.jewels/) sells through Instagram and WhatsApp.
This site gives the brand a proper home: a catalogue customers can browse, and an admin screen the
owner can use from their phone to add pieces, change prices and mark items sold out. No developer is
needed for day-to-day changes.

There is deliberately **no cart or payment gateway**. Orders happen in a WhatsApp chat, which is how
the brand already sells, and it needs no business registration to get started.

## Features

| Shop | Admin (`/admin`) |
| --- | --- |
| Animated hero, smooth scrolling, scroll-linked reveals | One-password sign-in with lockout after repeated failures |
| Category filter that re-flows the grid in place | Add, edit, delete pieces with multiple photos |
| Product pages with photo gallery | Inline price and stock edits from the product list |
| **Order on WhatsApp**: opens the app on phones; on desktop, shows the number with app and WhatsApp Web options | Photos resized in the browser before upload |
| Sold-out, sale and hidden states | Changes appear on the site immediately |
| Respects the "reduce motion" accessibility setting | Local file mode for development, Supabase in production |

## Tech stack

- **[Next.js 15](https://nextjs.org) (App Router)**: server components, server actions, per-request rendering
- **[Motion](https://motion.dev)**: reveals, layout animations, scroll-linked effects
- **[Lenis](https://lenis.darkroom.engineering)**: smooth scrolling
- **[Tailwind CSS 4](https://tailwindcss.com)**: styling, with brand tokens in `globals.css`
- **[Supabase](https://supabase.com)**: Postgres for products, Storage for photos
- **[Vercel](https://vercel.com)**: hosting, with automatic deploys from `main`

## Security

The site was built to be hard to break, even though only the owner can write to it.

- **No script injection (XSS).** Every product field is rendered as text by React, which escapes it.
  The codebase never uses `dangerouslySetInnerHTML`. A product named
  `<script>…</script>` displays literally and never runs.
- **Content Security Policy with a per-request nonce** (`src/middleware.ts`). Even if markup were
  injected, the browser would refuse to run any script the server didn't sign.
- **Security headers:** HSTS, `X-Frame-Options: DENY` (no clickjacking), `nosniff`, a strict referrer
  policy, a locked-down permissions policy, and no `X-Powered-By`.
- **Admin sessions:** an HMAC-signed, `httpOnly`, `SameSite=Strict`, `__Host-` cookie, compared in
  constant time. Changing the password or secret signs everyone out.
- **Brute-force protection:** a delay on every attempt, a 15-minute lockout after 5 failures, and a
  12-character minimum password in production.
- **Every server action re-checks the session.** Next.js also rejects cross-origin action calls (CSRF).
- **Uploads are checked by content, not filename.** The first bytes must be a real JPG, PNG, WebP or
  AVIF, files are renamed to random UUIDs, and only this site's own storage URLs can be attached to a
  product.
- **Database:** Row Level Security is on with no public policies, so the public Supabase key can read
  nothing. Only the server holds the service-role key.
- **Input limits** on every field, and control characters are stripped.
- **CI** runs lint, type-check, build and `npm audit` on every push.

## Project structure

```
src/
├─ app/
│  ├─ page.tsx               Home: hero, collection, how-to-order, Instagram CTA
│  ├─ product/[id]/          Product detail page
│  ├─ admin/                 Login, product list, add/edit forms, server actions
│  ├─ robots.ts, sitemap.ts  SEO
│  └─ layout.tsx             Fonts, metadata, animation providers
├─ components/               UI sections and the WhatsApp order button
│  └─ motion/                Reusable animation primitives (Reveal, SplitWords)
├─ lib/
│  ├─ store.ts               Product storage: Supabase or local JSON
│  ├─ auth.ts                Admin sessions and login throttling
│  └─ site.ts                Brand details and formatting helpers
└─ middleware.ts            Content Security Policy
supabase/schema.sql          Database table, security and photo bucket
```

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in ADMIN_PASSWORD and SESSION_SECRET
npm run dev
```

Open http://localhost:3000, and http://localhost:3000/admin for the admin screen.

Without Supabase keys, products are saved to `data/products.json` and photos to `public/uploads/`.
That mode is for development only, because Vercel can't write files.

## Deploy

1. **Supabase:** create a project (Mumbai region), run `supabase/schema.sql` in the SQL Editor, and copy
   the project URL and the `service_role` key.
2. **Vercel:** import this repository and add every variable from `.env.example` under
   *Settings → Environment Variables*.
3. **Done.** Every push to `main` now deploys automatically, and every pull request gets its own
   preview link.
4. **Custom domain:** add it under *Settings → Domains* and update `NEXT_PUBLIC_SITE_URL`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |

---

<div align="center">
Designed and built for Navyara · © 2026
</div>
