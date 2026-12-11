# Contributing

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Without Supabase keys the shop runs in **demo mode**: it shows `data/products.json`, and the admin is
switched off. To work on the admin, create a free Supabase project and follow
[docs/operations.md](docs/operations.md).

## Workflow

1. Pick or open an issue. Larger changes start with a short proposal, or an ADR in `docs/adr/` if
   they change the architecture.
2. Branch from `main`: `feat/…`, `fix/…` or `docs/…`.
3. Keep pull requests small, and fill in the template, including its security checklist.
4. CI must pass: lint, type-check, tests, build and audit.
5. Squash-merge. Vercel deploys `main` automatically.

## Conventions

- **TypeScript strict.** No `any` without a comment saying why.
- **Validation:** every input goes through a schema in `src/lib/validation.ts`, and the schema has a test.
- **Data access** lives in `src/lib/store.ts`. Pages and actions don't query Supabase directly.
- **Security:** new tables get RLS and policies in `supabase/schema.sql` in the same PR. Never use
  `dangerouslySetInnerHTML`, and never give a secret a `NEXT_PUBLIC_` name.
- **Commits:** imperative mood ("Add stock badge"), with the why in the body when it isn't obvious.
- **Changelog:** add a line under *Unreleased* in `CHANGELOG.md` for anything a user would notice.
