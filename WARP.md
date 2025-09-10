# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Quick commands

- Inventory the repo (first-time in a session):
```sh path=null start=null
repomix ls --tree
```

- Install deps and run the dev server (Next.js 15 with Turbopack):
```sh path=null start=null
npm install
npm run dev
# open http://localhost:3000
```

- Start local services (Postgres + Redis) and set up Prisma:
```sh path=null start=null
docker-compose up -d
npx prisma generate
npx prisma db push
```

- Build and start production server:
```sh path=null start=null
npm run build
npm run start
```

- Lint, type-check, and tests:
```sh path=null start=null
npm run lint
npx tsc -p tsconfig.json --noEmit
# Run all tests (Jest 30 + jsdom)
npx jest
# Run a single test file
e.g. npx jest src/features/shared/testing/pipeline-integration.test.ts
# Run tests by name pattern
npx jest -t "should switch between pipelines"
# Watch mode
npx jest --watch
```

- Environment sanity check (returns which keys are present):
```sh path=null start=null
curl -s http://localhost:3000/api/check-env | jq
```

- Parallel branch workflows with git worktree:
```sh path=null start=null
git worktree add ../feature-xyz -b feature/xyz
git worktree list
git worktree remove ../feature-xyz
```

## High-level architecture

- Framework
  - Next.js 15 App Router in `src/app` (Server Components by default; client components only where needed).
  - TypeScript with `@/*` alias mapped to `src/*` (see tsconfig.json).
  - UI via Tailwind CSS v4 and shadcn/radix primitives (see `src/components/ui`).

- Domain modules (feature-first)
  - `src/features/*` holds business capabilities (brand monitor, fire-enrich, firestarter, processing pipelines, SEO, research). Each feature organizes components, hooks, and local lib.
  - `src/components/*` holds shared UI (layout system, assistant UI, playground, etc.).

- AI/Agents core (lib/ai)
  - Agent orchestration and specializations live under `src/lib/ai/*`:
    - `agent-architecture/agents/*` specialized agents (discovery, profile, funding, tech-stack, etc.).
    - `agent-architecture/orchestrator.ts` composes agents; strategies under `strategies/*`.
    - Tool integrations under `tools/*` (e.g., Exa, Tavily, Firecrawl) and services under `services/*` (OpenAI/Anthropic wrappers, firecrawl client, etc.).
    - Brand analysis helpers under `branding/*`; SEO utilities under `seo/*`.

- API layer (App Router route handlers)
  - All API endpoints live under `src/app/api/*`. Notable routes include:
    - `/api/ai/research` (streaming research)
    - `/api/ai/fire-enrich` (CSV enrichment pipeline)
    - Firestarter endpoints under `/api/ai/firestarter/...` (see consolidation summary below)
    - `/api/check-env` (reports presence of critical env vars)
  - Shared API patterns in `src/app/api/shared/*`:
    - `responses.ts`: consistent JSON/streaming response builders and error classes.
    - `middleware.ts`: composable handler wrapper for auth, env validation, request validation, credits, and SSE streaming helpers.
    - `validation.ts` and `types.ts`: Zod schemas and typed response helpers.

- Data & persistence
  - Prisma with Postgres (`prisma/schema.prisma`). Models cover users, company enrichment entities, SEO reports, agent runs/definitions, brand analyses, chatbots, conversations, message feedback, usage records, etc.
  - Redis optional via Upstash; background/queue publishing via Upstash QStash (`src/lib/queue/qstash.ts`).

- Key product areas (entry routes)
  - Fire Enrich: `/fire-enrich` — CSV-driven enrichment; “Unlimited Mode” via `src/app/fire-enrich/config.ts` (check env `FIRE_ENRICH_UNLIMITED`).
  - SEO Audit: `/seo-audit`
  - Firestarter (instant chatbot creation): `src/features/firestarter` components + `/api/ai/firestarter/*` endpoints.

- API consolidation (context)
  - See `src/app/api/CONSOLIDATION_SUMMARY.md` for the unified `/api/ai/*` structure and rationale. The deprecated `/api/ai/extract/firestarter/*` paths redirect to the unified endpoints.

## What the README emphasizes (essentials only)

- Prereqs: Node 18+, Postgres 15+, Redis optional.
- Dev flow: install → docker-compose (optional) → Prisma generate/db push → `npm run dev`.
- Environment: At minimum set `OPENAI_API_KEY`, `FIRECRAWL_API_KEY`; optional: `ANTHROPIC_API_KEY`, `DATABASE_URL` (required for Prisma), plus any provider keys used by features. Use `/api/check-env` to confirm presence.
- Fire Enrich pipeline: sequential specialized agents per row; parallel searches within each phase; GPT synthesis; real-time streaming via SSE.

## Cursor rules (important parts distilled)

- Next.js App Router patterns
  - Prefer Server Components; use route groups, parallel and intercepting routes where appropriate.
  - Use Suspense/streaming for long operations.

- Coding standards
  - Functional, declarative TypeScript; clear prop/interfaces; named exports; `@/*` absolute imports.
  - Guard clauses and Zod validation for inputs; consistent error handling.

- UI design system
  - Three-column layout: left 256px, center flexible (min 400px), right 516px.
  - Dark theme color tokens; consistent spacing/typography; accessible ARIA patterns.

- Documentation workflow
  - For complex work, start with step-by-step planning and pseudocode; keep feature-level READMEs current.

- Debugging notes (derived rules)
  - Ensure correct Radix import paths; verify JSX/React imports if needed.
  - API key handling: use env vars; optional temporary localStorage only for dev UX.

## Reference: common tasks mapped to repo

- Run enrichment flows locally
```sh path=null start=null
# ensure env keys
curl -s http://localhost:3000/api/check-env | jq
# start dev and open Fire Enrich
npm run dev
open http://localhost:3000/fire-enrich
```

- Seed/adjust schema (iterative local dev)
```sh path=null start=null
npx prisma generate
npx prisma db push
```

- Build and lint gates (CI-like local checks)
```sh path=null start=null
npm run lint
npx tsc -p tsconfig.json --noEmit
npm run build
```

- Test examples (Jest + RTL)
```sh path=null start=null
# run all tests
npx jest
# single file
npx jest src/features/shared/testing/pipeline-integration.test.ts
# named test
npx jest -t "should switch between pipelines"
```

## Notes

- Images from arbitrary hosts are enabled in `next.config.ts` (remotePatterns wildcard) — be mindful when adding external image sources.
- ESlint is FlatConfig-based (`eslint.config.mjs`) with Next core-web-vitals preset; use `npm run lint`.
- Type path alias `@/*` is configured in `tsconfig.json` → `baseUrl: "."` and `paths` → `"@/*": ["./src/*"]`.
- Queue integration is via Upstash QStash (`src/lib/queue/qstash.ts`); credentials are expected via environment.

