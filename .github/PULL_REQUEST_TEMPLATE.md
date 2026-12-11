## What and why

<!-- What does this change, and which issue or roadmap item does it serve? -->

Closes #

## How it was tested

- [ ] `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass
- [ ] Checked in the browser (phone and desktop width where it matters)

## Security checklist

- [ ] New inputs are validated with a schema in `src/lib/validation.ts`
- [ ] New tables have Row Level Security on, with policies in `supabase/schema.sql`
- [ ] No secrets in code or in `NEXT_PUBLIC_` variables
- [ ] No `dangerouslySetInnerHTML`
- [ ] Not applicable: no inputs, data or auth touched

## Screenshots

<!-- For visible changes: before and after. -->
