# WebPilot

An independent website testing automation platform migrated away from the original Figma Make prototype. The application runs as a normal monorepo with **Next.js + NestJS + PostgreSQL + Playwright**. It does not require a Figma account, Figma Make runtime, Figma API, Payload CMS or generated Figma asset loader.

## Monorepo

- `apps/web`: Next.js App Router dashboard, authentication screens and project environment UI
- `apps/api`: NestJS REST API, TypeORM entities and migrations
- `apps/runner`: Node.js + Playwright runner foundation (actual execution is a later phase)
- `packages/shared`: shared API/domain contracts

## Requirements

- Node.js 22.12+
- pnpm 10 (`corepack pnpm`)
- Docker Desktop, or PostgreSQL 15+

## Run on Windows PowerShell

```powershell
Copy-Item .env.example .env
Copy-Item apps/web/.env.local.example apps/web/.env.local
# Replace AUTH_ACCESS_SECRET and SECRETS_ENCRYPTION_KEY with unique generated values.
corepack pnpm install
corepack pnpm db:up
corepack pnpm --filter @webpilot/api migration:run
corepack pnpm dev
```

Open:
- Dashboard: http://localhost:3000
- Register: http://localhost:3000/register
- Login: http://localhost:3000/login
- API health: http://localhost:4000/api/v1/health

If PowerShell blocks `pnpm.ps1`, use `corepack pnpm ...` or `pnpm.cmd ...`.

## Implemented

### Phase 0 — Foundation
- Independent responsive Next.js dashboard based on the supplied prototype's product direction.
- NestJS API, PostgreSQL connection and TypeORM migrations.
- Project create/list/read/update/delete APIs.
- Playwright runner package foundation and browser doctor command.

### Phase 1 — Identity & Workspace
- Email/password registration and login.
- bcrypt password hashing.
- HttpOnly access and refresh cookies; short-lived signed access tokens.
- Refresh token hashing at rest and refresh-token rotation.
- Logout/revocation.
- Workspace creation and membership roles (`owner`, `admin`, `member`, `viewer`).
- Project API isolation by workspace and role-based write restrictions.

### Phase 2 — Project & Environment
- Workspace-scoped projects.
- Project environments with separate URLs for development/staging/production.
- Environment secrets encrypted at rest using AES-256-GCM.
- Secret values are never returned in API responses.
- UI for creating and deleting project environments.

## Database migrations

`synchronize` is disabled. Run migrations explicitly:

```powershell
corepack pnpm --filter @webpilot/api migration:run
```

Phase 1–2 adds migration `1764401000000-IdentityWorkspaceEnvironments.ts`. Existing Phase 0 projects are preserved in a separate legacy workspace; they are not automatically assigned to the first newly registered user.

## Required secrets

- `AUTH_ACCESS_SECRET`: at least 32 characters, unique per deployment.
- `SECRETS_ENCRYPTION_KEY`: base64-encoded 32-byte key, unique per deployment.

Back up the encryption key securely. If it is lost, existing environment secret values cannot be decrypted. Never commit `.env`.

## Not implemented yet

Website discovery/crawling, SSRF and DNS/IP protection, test DSL/editor, human approval workflow, runner registration and job leasing, actual browser execution, screenshots/traces/reports, scheduling, notifications, invitation/email flows, password reset, MFA and optional AI are future phases. Do not expose this local-development build publicly or enable arbitrary website execution until the security controls and runner isolation are implemented.

See `docs/PHASE-1-2-IMPLEMENTATION.md` and `docs/PHASE-1-2-ACCEPTANCE.md` for API details and verification steps.
