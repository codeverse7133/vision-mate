# Source code audit — uploaded `Website Testing Automation Tool.zip`

## What the archive contains

- One Next.js App Router application, Payload CMS `4.0.0-beta.11` and `@payloadcms/figma`.
- `buildFigmaConfig()` and `figma: {}` in `src/payload.config.ts`.
- Figma-specific build/runtime settings in `next.config.ts`, `figma-image-loader.ts`, `.figma/make/*`, `FIGMA_*` variables and `src/app/(frontend)/.figma/make/[asset]/route.ts`.
- A client-side dashboard in `src/app/(frontend)/webpilot.tsx`.
- Payload collections for users, projects, test cases and test runs, plus server actions for account and project creation.

## Functional findings

- Dashboard reads Projects, Test Cases and Test Runs from Payload Local API.
- Project creation persists through Payload.
- Test cases and test runs are represented as CMS records, but the archive contains no Playwright execution engine, browser job queue, runner registration protocol or evidence upload pipeline.
- The Run modal explicitly says runner integration is not implemented and no browser jobs will execute.
- Report export describes records as illustrative demo data, not live browser executions.
- There is no NestJS application or independent REST API in the uploaded source.

## Migration decisions

| Existing concern | New implementation |
|---|---|
| Figma Make runtime and generated settings | Removed; standard Next.js configuration |
| Payload CMS as backend | Replaced with NestJS REST API |
| Payload Local API/collections | Replaced with TypeORM entities, DTO validation and services |
| Project data model | Recreated in PostgreSQL `projects` table |
| Demo test run records | Not migrated as real executions |
| Figma image loader and route | Removed; standard Next.js asset handling |

The uploaded code is a UI/data prototype, not a finished automation product. Later phases implement identity, secrets, discovery, approved test plans, typed test DSL, runner orchestration, real browser execution, evidence and reporting.
