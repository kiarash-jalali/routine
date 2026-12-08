@AGENTS.md

# rootine — project guide for Claude

Rootine (package name `routine-helper`) is a calm, routine-first PWA: routines give
structure, tasks capture one-off work, and the daily check-in records what actually
happened. Owner and sole developer: Kiarash. English + Persian (RTL) from day one.

Product principles — every feature must respect them:
- discipline without pressure; compare only with the user's own history;
- forgiving, anti-overwhelm interactions (streak repair, skippable onboarding);
- the app must earn daily use. If a feature adds a step, it must remove a bigger one.

## Stack

Next.js 16 App Router (see AGENTS.md — read `node_modules/next/dist/docs/` before
using an API you are unsure of), React 19 with React Compiler, TypeScript strict
(`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Tailwind 4, Supabase
(Postgres + Auth + pg_cron), Web Push, Vercel. Tests use `node --test`.

## Commands

```bash
npm run dev          # local dev server
npm test             # node --test tests/*.test.mjs
npm run lint         # ESLint (also rejects untranslated JSX strings)
npm run typecheck    # next typegen && tsc --noEmit
npm run verify       # test + lint + typecheck + build — must pass before any commit
```

The developer works on Windows. In PowerShell, `npm.cmd` may be needed instead of `npm`.

## Where things live

- `src/app/<route>/page.tsx` server component fetches initial data; `<Route>Client.tsx` handles interaction.
- `src/lib/db/*` — all reusable Supabase reads/mutations. Select explicit columns, never `select("*")`.
- `src/lib/server/*` — server-only code (`import "server-only"`): rate limits, push, request auth.
- `src/lib/i18n/en.ts` + `fa.ts` — every user-facing string. Parity is tested.
- `src/components/ui.tsx` — shared primitives. Reuse them; don't clone page-specific variants.
- `src/app/globals.css` owns the design system; `foundations.css` holds palettes/RTL/Persian font.
  Read `docs/design-system.md` before any UI change: area colours (`area-*` classes re-point
  `--primary`), five-tab nav, type, motion and voice rules.
- Feedback (sound, haptics, bursts) only goes through `src/lib/feedback.ts`; the ambient canvas and
  global tap/error responses live in `src/components/Ambient.tsx`. Icons: `src/components/Icon.tsx`
  maps names to Phosphor (one family; `weight="fill"` for active states).
- `supabase/migrations/` — ordered SQL. Read `supabase/MIGRATIONS.md` before touching it.
- `docs/` — architecture, life-management (health/workouts/notifications), agent boundary.
- `docs/nutrition-roadmap.md` — spec for body, food catalog, recipes, meal plan, groceries, food log,
  structured workouts, adaptive reminders and the weekly review. Every slice is built; where a
  slice's build differs from the spec, its "Built decisions" notes say how. Read it before changing any of them.
- Nutrition code: maths in `src/lib/nutrition/` (pure, unit-tested), screens `/body`, `/food`
  (log, plan, groceries, recipes), `/review`, Today sections in `src/components/today/sections.tsx`,
  adaptive reminders in `src/lib/adaptiveReminders.ts` + `src/lib/server/reminderActivity.ts`.
- `supabase/seed/` — food catalog and starter recipes (JSON) used by the nutrition seed migration.

## Non-negotiable rules

1. **i18n:** no literal UI strings in JSX. Add keys to both `en.ts` and `fa.ts` in the same change.
   Check RTL layout for anything with direction (icons, margins, number alignment).
2. **Auth & data:** RLS is the ownership boundary. New tables: enable RLS, owner policies for
   SELECT/INSERT/UPDATE/DELETE (UPDATE needs USING + WITH CHECK), no anon grants.
   Service-role key only in server code, only after authenticating the user.
3. **Schema changes:** new migration file only (never edit old ones), then regenerate
   `src/types/database.ts`, then run Supabase security advisors. Use the `db-change` skill.
4. **Health data** (medications, notes) never goes into push payloads, logs, analytics,
   offline snapshots or the planning-agent snapshot.
5. **Server-first:** initial authenticated reads happen on the server. Don't move them into
   `useEffect` unless a browser-only API requires it.
6. **Offline:** only routine/task titles, today's completion state and the grocery list being
   shopped for (docs/nutrition-roadmap.md §3) are cached. Changes to
   PWA/offline code must be checked online and offline → reconnect.
7. **Production database:** this repo is connected to the live Supabase project. Ask before any
   write, DDL or destructive SQL. Read-only queries and advisors are fine.

## Workflow

- Use plan mode for anything touching more than one file or the database. Get approval first.
- Keep changes small and focused; one concern per branch/PR. Branch names: `feat/…`, `fix/…`, `chore/…`.
- Before committing: `npm run verify`, then ask the `reviewer` subagent to review the diff.
- Use `/ship` to run the full verify → review → commit → PR sequence.
- Never commit `.env*` files or secrets. Vercel auto-deploy from git is intentionally off
  (`vercel.json`); production deploys are manual.
- For stacked PRs, change the next PR's base to `main` before merging it if GitHub hasn't.
- Parallel Claude sessions use worktrees in `.claude/worktrees/` (ignored by ESLint). On Windows,
  deleting a leftover one can hit long-path errors; `robocopy <empty dir> <dir> /MIR` clears it.
- In the browser preview the service worker can serve a stale dev bundle (raw `i18n.key` text):
  unregister it and clear caches in that tab before judging a change.

## Current state (December 2026)

- The nutrition roadmap (S0–S7c) is complete and merged. Not built: average steps in the weekly
  review (routines have no step count) and the optional CSV import on `/body`.
- The full UI redesign (December 2026) replaced the sage/cream look: tokens, five-tab nav
  (Today · Routines · Train · Food · Progress), Today hero, sport-style Train with a session
  player, Log-first Food, sound/haptic feedback and rewritten en/fa copy.
- Production has every migration in `supabase/migrations/`. Four were run by hand in the SQL editor
  and are missing from Supabase's migration history (listed in `MIGRATIONS.md`), so never run a
  blanket `supabase db push`.
- Shared seed data (food catalog, starter recipes) must stay neutral: no personal names or medical
  notes. `tests/nutrition-food.test.mjs` enforces this.
