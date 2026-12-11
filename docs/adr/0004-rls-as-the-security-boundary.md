# 0004. Row Level Security is the security boundary

**Status:** Accepted · 2026-12-11

## Context

App-level checks (`requireAdmin()` in pages and actions) are easy to forget in a new route. A single
miss with a privileged database key would expose everything.

## Decision

- **RLS is on for every table**, and new tables ship with their policies in the same PR.
- The app uses **only the anon key**: anonymous for the public shop, and each user's own session for
  everything else. **No `service_role` key is deployed.**
- App checks still exist, for redirects and good error messages. They're a convenience; the database
  decides.
- Database `check` constraints mirror the Zod limits (lengths, price range, photo count), so bad
  data is refused even if it bypasses the app.

## Consequences

- A missing app check fails safe: the database returns nothing or refuses the write.
- Policies need testing. Phase 2 adds Playwright tests that try writes as anonymous, customer and
  admin users.
- Server-only jobs that genuinely need to bypass RLS (for example payment webhooks in Phase 3) will get
  a narrowly scoped, server-only key in a dedicated route, with its own ADR.
