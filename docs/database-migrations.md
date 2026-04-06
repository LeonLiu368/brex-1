# Database migrations (this repo)

## Stack

| Layer | Role |
|--------|------|
| `supabase/migrations/*.sql` | **Source of truth** for DDL, RLS, triggers on `auth.users`, grants |
| `prisma/schema.prisma` | Typed client; **must match** the DB after SQL changes (`npm run db:pull` or manual edits) |
| `.env` | `DATABASE_URL` (pooled) + `DIRECT_URL` (direct) — see `.env.example` |

## Current migrations (inventory)

| File | Purpose |
|------|---------|
| [`20260405120000_create_profiles.sql`](../supabase/migrations/20260405120000_create_profiles.sql) | `public.profiles`, RLS, `handle_new_user` trigger, `updated_at` trigger, grants |
| [`20260406001000_add_saved_number_to_profiles.sql`](../supabase/migrations/20260406001000_add_saved_number_to_profiles.sql) | Adds nullable `saved_number integer` to `profiles` |

## Adding a change

1. **Analyze** — New columns/tables/indexes? Data backfill? Downtime? RLS/policy updates?
2. **Add one forward migration** — `supabase/migrations/<timestamp>_<short_name>.sql` (UTC time, e.g. `20260405120000_add_foo.sql`). One logical change per file when possible.
3. **Keep migrations mostly additive** — Prefer `ADD COLUMN`, new nullable columns, then backfill, then constraints (expand/contract) for zero-downtime on large tables.
4. **RLS/triggers** — Same file as table changes when they belong together; test policies with an authenticated role, not only `service_role`.
5. **Sync Prisma** — After the migration applies: `npm run db:pull` (with `DATABASE_URL` / `DIRECT_URL` pointing at the DB that ran the migration), then `npm run db:generate`. Resolve drift in `schema.prisma` if you hand-edit instead of pull.

## Rollbacks

Supabase CLI migrations here are **forward-only**. To revert:

- Add a **new** migration that undoes the prior change (`DROP`, `ALTER ... DROP COLUMN`, drop policy, etc.), or
- Restore from backup and redeploy known-good migrations (emergency).

Optional: keep a commented `-- rollback notes` block at the bottom of the migration file (manual; not executed).

## Local verification

- `npx supabase start` (Docker) then `npx supabase db reset` applies all migrations from scratch.
- Spot-check with `psql` or Studio (`npx supabase status` for URLs).

## Remote / deployment

- Use Supabase Dashboard SQL or **linked** CLI (`supabase link`) per your team’s process; ensure migration order matches Git.
- Run Prisma `db pull` / `generate` in CI or locally after deploy so the repo matches production schema.

## Checklist (from project command)

- [ ] Schema change and any data transform identified; risk of data loss noted
- [ ] New `supabase/migrations/...sql` added (indexes/constraints as needed)
- [ ] `prisma/schema.prisma` updated or `db:pull` run; `db:generate` succeeds
- [ ] Tested locally (`supabase db reset` or equivalent)
- [ ] Rollback path documented (follow-up migration or backup plan)
- [ ] Staging/production deploy order agreed (migrations before app that depends on new columns)
