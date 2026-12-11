# 0001. Next.js + Supabase instead of a separate backend

**Status:** Accepted · 2026-12-11

## Context

The site needs a small backend: admin sign-in, product storage, photo storage, and later accounts
and payment webhooks. A separate backend in Rust was considered, for its performance and safety.

## Decision

Use **Next.js** (pages, server actions and route handlers) on **Vercel**, with **Supabase** for
Postgres, Auth and Storage. No separately hosted API.

## Why

- **The load is tiny.** A catalogue for a new shop is read-heavy and cached; Rust's speed wouldn't be
  noticeable.
- **One deploy, one language.** A Rust API would need its own host (Vercel doesn't run long-lived Rust
  servers), its own CI and its own secrets, plus a typed client between it and the frontend. That's
  roughly double the moving parts for one maintainer.
- **Security lives in the database.** RLS policies ([ADR 0004](0004-rls-as-the-security-boundary.md))
  protect data whichever server talks to Postgres, so a backend rewrite later wouldn't weaken it.
- **Free tiers.** Vercel Hobby and Supabase Free cover Phase 1 at no cost.

## Consequences

- Business logic sits in TypeScript server actions, kept thin and behind `src/lib/store.ts`.
- If a heavy workload appears (image processing, search, recommendations), it can become a
  separate service, in Rust or anything else, calling the same database without changing the
  storefront.
- We depend on Supabase. That's mitigated by it being standard Postgres: schema and data export with
  `pg_dump`.
