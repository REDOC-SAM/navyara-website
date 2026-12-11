# 0003. Supabase Auth with mandatory admin 2FA

**Status:** Accepted · 2026-12-11 · Supersedes a first prototype using one shared password

## Context

The first prototype protected `/admin` with one shared password and a signed cookie. It was simple,
but it had no per-person accounts, no password reset, no second factor, and its lockout lived in server
memory. Phase 2 also needs customer accounts.

## Decision

- **Supabase Auth** for everyone, with a `profiles.role` of `admin` or `customer`.
- **Admins are invite-only.** Invited from the Supabase dashboard and promoted by SQL. Nobody can grant
  a role through the API ([schema](../../supabase/schema.sql)).
- **Two-factor (TOTP) is mandatory for admins**, and the database enforces it: write policies require a
  JWT with `aal = 'aal2'`. A stolen password alone can't change anything.
- Sessions live in `httpOnly` cookies managed by `@supabase/ssr` and are refreshed in middleware. The
  server checks them with `auth.getUser()`, which validates the token with Supabase rather than
  trusting the cookie.

## Alternatives considered

- **Keep the shared password:** no accounts or recovery, and it doesn't extend to customers.
- **Auth.js / Clerk:** a second system next to Supabase, and roles wouldn't be visible to RLS policies.
- **Optional 2FA:** weaker by default. Making it mandatory costs the owner about one minute of setup.

## Consequences

- The owner needs an authenticator app. Recovery is documented in [operations](../operations.md).
- Sign-in rate limits come from Supabase. App-level rate limiting (Upstash) is planned for Phase 2.
- To relax 2FA in an emergency, edit one SQL function (`public.is_admin`), deliberately not an app
  setting.
