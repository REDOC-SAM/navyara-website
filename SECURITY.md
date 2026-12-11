# Security policy

## Reporting a vulnerability

Please **don't open a public issue**. Report privately through
[GitHub security advisories](https://github.com/REDOC-SAM/navyara-website/security/advisories/new).
You'll get a reply within 3 working days, and a fix or a plan within 14.

## Supported versions

Only the current `main` branch, which is what's deployed, gets security fixes.

## How the site is protected

| Layer | Protection | Where |
| --- | --- | --- |
| Data | Row Level Security on every table. The public can read only visible products; writes need an admin role **and** a two-factor session (`aal2`). No service-role key in the app. | `supabase/schema.sql` |
| Auth | Supabase Auth, invite-only admin accounts, mandatory TOTP two-factor, 12-character minimum passwords, sign-in rate limits from Supabase | `src/lib/auth.ts` |
| Input | Every form and server action is parsed by a Zod schema; control characters stripped; lengths capped (also enforced by database `check` constraints) | `src/lib/validation.ts` |
| Output | React escapes all rendered text, and there is no `dangerouslySetInnerHTML` | everywhere |
| Browser | Nonce-based Content Security Policy, HSTS, `X-Frame-Options: DENY`, `nosniff`, strict referrer and permissions policies | `src/middleware.ts`, `next.config.ts` |
| Requests | Server actions re-check the session; Next.js rejects cross-origin action calls | `src/app/admin/*actions.ts` |
| Uploads | Type detected from file bytes (no SVG or HTML), random file names, 8 MB cap, own-bucket URLs only, bucket MIME allow-list | `src/lib/images.ts` |
| Analytics | Anonymous events only (no cookies, IP or user agent stored); anyone may insert, only 2FA admins may read; same-origin, size-limited, rate-limited endpoint | `src/app/api/events`, `supabase/schema.sql` |
| Config | Env variables validated at startup; secret-looking names can't use `NEXT_PUBLIC_` | `src/lib/env.ts` |
| Supply chain | Dependabot, `npm audit` in CI, CodeQL (when public) | `.github/` |

## Known limits and planned work

These are tracked in [the roadmap](docs/roadmap.md):

- Admin actions aren't audit-logged yet (planned: an `audit_log` table).
- Rate limiting beyond Supabase's built-in auth limits (planned: Upstash).
- Error monitoring (planned: Sentry).
