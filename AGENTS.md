# AGENTS.md

## Monorepo Layout

npm workspaces + Turborepo (turbo.json pipeline). Packages export `src/` directly (no build step); apps import via `@teamweave/*` path aliases (root `tsconfig.json` paths → `./packages/*/src`, Next.js `transpilePackages`, `vitest.config.ts` aliases).

```
apps/
  web/         Next.js 14 (App Router) + NextAuth v5, port 3000
  api/         Fastify 4, port 3001 — monolithic apps/api/src/index.ts (710 lines): all routes, middleware, Stripe webhooks
  desktop/     Electron 30 + Vite 5 + React; electron-builder config inline in package.json; main at src/main/main.ts
packages/
  db/          Prisma client + pgvector + AES-256-GCM crypto (tests in __tests__/)
  ai/          LangChain + OpenAI (tests in __tests__/)
  auth/        Supabase Auth wrapper + team management (tests in __tests__/)
  sync/        integration sync workers (Slack, Gmail, Drive, Outlook, IMAP)
  billing/     Stripe (no test script)
  core/        shared types + Zod validation — no scripts, no tsconfig
  ui/          shared React components — no scripts, no tsconfig
```

## Key Commands

```bash
npm install              # install all workspaces
npm run lint             # lint all workspaces with scripts
npm run typecheck        # tsc --noEmit across all workspaces
npm run test             # FAILS today — see Tests section; use per-workspace test instead

npm run dev:web          # Next.js dev server (:3000)
npm run dev:api          # Fastify API (:3001, tsx watch) — needs .env with JWT_SECRET + ENCRYPTION_KEY or it crashes
npm run dev:desktop      # Electron (concurrently main + renderer)
npm run dev --workspace=packages/sync   # sync worker (tsx watch src/worker.ts)

npm run build:web        # Next.js production build (needs prisma client generated)
npm run build            # --workspace=apps/desktop: tsc main + vite build only — packaging (electron-builder) is not wired to any script/CI
npm run build:all        # build --workspaces --if-present

npm run db:generate      # prisma generate — MUST run before typecheck/build if schema.prisma changed
npm run db:push          # prisma db push (dev schema sync)
```

**Database-only commands** (not aliased at root — use `--workspace=packages/db`):
```bash
npm run db:migrate --workspace=packages/db      # prisma migrate dev
npm run db:seed --workspace=packages/db         # tsx prisma/seed.ts
```
(`db:studio` IS aliased at root.)

## Tests

- Framework: **vitest** — root `vitest.config.ts` `include` only matches `packages/*/__tests__/**/*.test.ts`. Tests must live in `__tests__/` at package root; a test added next to `src/` silently never runs.
- Only `packages/{db,ai,auth}` have tests (all in `__tests__/`).
- **`apps/web` has a `test: jest` script but no jest config and no test files — `jest` exits 1 with "No tests found", so root `npm run test` fails.** Use per-package runs instead:
```bash
npm run test --workspace=packages/db            # all of one package
npx vitest run packages/db/__tests__/crypto.test.ts   # single file
```
- Root vitest config aliases `@teamweave/*` → `./packages/*/src`, so workspace tests import packages from source.

## Before PR

1. If Prisma schema changed: `npm run db:generate`
2. `npm run lint && npm run typecheck` + per-package `npm run test --workspace=packages/{db,ai,auth}`
3. CI order: lint → typecheck → test → build (build jobs skipped on draft PRs)

## Gotchas

- **`db:generate` must run first** after any Prisma schema change or typecheck/CI build fails with missing Prisma client types (CI does this only in the build-web job, not lint/typecheck).
- **API crashes at startup without `JWT_SECRET` or `ENCRYPTION_KEY`** (throw at apps/api/src/index.ts:142).
- **Team isolation via RLS**: `packages/db/src/client.ts` must call `setTeamContext()` (sets `app.current_team_id` via `SET LOCAL`) before queries; `withTeamContext()` / `executeWithTeam()` wrap this. API JWT auth + `x-team-id` header checks membership.
- **No Prisma `migrations/` directory exists** — schema is managed via `db:push`; `db:migrate dev` would create an initial migration from scratch.
- **Sensitive content encrypted at rest** with AES-256-GCM (`packages/db/src/crypto.ts`); AI output is HTML-escaped via `sanitizeAIOutput()` — keep both in new content flows.
- **Sync has two paths**: standalone cron worker (`packages/sync/src/worker.ts`) or on-demand via webhook handlers (`packages/sync/src/webhooks.ts`) called from API routes.
- **Packages have no build step** — consumed at source; never import package paths like `packages/db/dist`.
- **Docker**: only `deployment/docker-compose.yml` works (uses `deployment/Dockerfile.{api,web,worker}` + `deployment/init-db.sql`). Root `docker-compose.yml` is broken: `apps/api/Dockerfile`, `packages/sync/Dockerfile.worker`, and the mounted `./init-scripts` dir do not exist; its API mapping `4000:4000` also never reaches the API (listens on 3001). `deployment/init-db.sql` (extensions, indexes, RLS policies) must be applied manually before first deploy.

## Environment

Copy `.env.example` to `.env` (root). Required at startup:
- `DATABASE_URL` (PostgreSQL 16 + pgvector), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`
- `ENCRYPTION_KEY` (32-byte hex) and `JWT_SECRET` — API won't start without these
- `NEXTAUTH_SECRET` for the web app

Root `.env` is a Turborepo global dependency (`globalDependencies: [".env*"]`) — changing it invalidates cached tasks.

## Database

- PostgreSQL 16 + pgvector (`pgvector/pgvector:pg16`) + Redis 7 (Bull queues for sync).
- Schema: `packages/db/prisma/schema.prisma` — 15 models + 8 enums; `Memory` and `KnowledgeNode` have vector(1536) embeddings.
- `deployment/init-db.sql` creates extensions, indexes, RLS policies — must be applied manually before first deploy.

## CI/CD

`.github/workflows/ci-cd.yml` triggers on push/PR to `main`/`develop` (plus `release` published):
- `lint-and-typecheck` + `test` on every push/PR
- `build-web` (ubuntu) + `build-desktop` (matrix: ubuntu/windows/macos, `GH_TOKEN`) require lint+typecheck+test; skipped on draft PRs
- `docker` build+push (`teamweave/memory-web`, `teamweave/memory-api`) on `main` push only
- `deploy-staging`/`deploy-production`/`release` are stubs (echo only — not wired to infra; `release` also runs a second desktop build)
- Desktop CI uploads `dist-electron/` but nothing produces it (electron-builder not invoked) — artifacts are empty as configured

## Reference

- `CLAUDE.md` — detailed architecture docs (data flow, security patterns, API export lists). Note: its "Commands" section is stale in spots (says Jest; tests are Vitest, `db:studio` listed without `--workspace`).