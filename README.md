# WebPilot

An independent website testing automation platform. The uploaded repository was a Figma Make + Next.js + Payload prototype. This clean migration uses **Next.js + NestJS + PostgreSQL + Playwright**.

## Monorepo

- `apps/web`: Next.js App Router dashboard
- `apps/api`: NestJS REST API + TypeORM
- `apps/runner`: Node.js + Playwright runner foundation
- `packages/shared`: shared API/domain contracts

No Figma account, Figma Make runtime, Figma API, Payload CMS or generated Figma asset loader is required.

## Requirements

- Node.js 22.12+
- pnpm 10 (`corepack pnpm` works without globally installing pnpm)
- Docker Desktop, or a local PostgreSQL 15+ instance

## Run on Windows PowerShell

```powershell
Copy-Item .env.example .env
Copy-Item apps/web/.env.local.example apps/web/.env.local
corepack pnpm install
corepack pnpm db:up
corepack pnpm --filter @webpilot/api migration:run
corepack pnpm dev
```

Open the dashboard at http://localhost:3000, API health at http://localhost:4000/api/v1/health and projects API at http://localhost:4000/api/v1/projects.

If PowerShell blocks `pnpm.ps1`, use `corepack pnpm ...` or `pnpm.cmd ...`.

Install browser binaries for the runner:

```powershell
corepack pnpm --filter @webpilot/runner exec playwright install chromium
corepack pnpm --filter @webpilot/runner doctor
```

## Implemented in this foundation slice

- Independent responsive Next.js dashboard inspired by the uploaded prototype.
- NestJS REST API, PostgreSQL connection and TypeORM initial migration.
- Project create/list/read/update/delete API; create/list/delete UI integration.
- Runner doctor command and Playwright dependency.
- TypeORM schema synchronization is disabled; migrations own schema changes.

## Not implemented yet

Authentication, workspace isolation/RBAC, environment secret vault, website discovery, test DSL/editor, approval workflow, runner registration/job leasing, actual browser execution, screenshots/traces/reports, scheduling, notifications and optional AI are later phases. The dashboard deliberately shows placeholders instead of fake execution statistics.

## Security boundary

This first local-development slice has no authentication. Do not expose it to the public internet. Authentication and workspace isolation are Phase 1. SSRF/network egress protections are mandatory before remote website discovery or browser execution is enabled.
