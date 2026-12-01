# WebPilot

WebPilot is an independent website testing automation platform built with **Next.js + NestJS + PostgreSQL + Playwright**. It has been rebuilt from the supplied prototype and does not require Figma, Figma Make, Figma API, Payload CMS, or Figma-generated runtime assets.

## Monorepo

- `apps/web`: Next.js App Router dashboard, authentication, projects, environments, runner management, discovery, test plans, and execution history.
- `apps/api`: NestJS modular-monolith REST API, TypeORM entities, migrations, workspace authorization, job queue, and evidence storage.
- `apps/runner`: independent Node.js + Playwright process. It polls the API, claims leased jobs, discovers websites, and executes approved test plans.
- `packages/shared`: shared transport/domain contracts.

## Requirements

- Node.js 22.12+
- pnpm 10 (`corepack pnpm`)
- Docker Desktop, or PostgreSQL 15+
- Chromium installed by Playwright on every runner machine


## UI routes

The dashboard uses URL-based Next.js App Router navigation:

- `/` — workspace overview
- `/projects` and `/projects/new` — project list and creation
- `/projects/:projectId` — project overview
- `/projects/:projectId/environments` — environment configuration
- `/projects/:projectId/testing` — discovery, test case builder, test plan approval and execution history
- `/test-cases`, `/test-runs`, `/reports` — project-scoped quality views
- `/runners` — local runner registration and management
- `/schedules` — explicit placeholder; recurring scheduling is not implemented by the API yet
- `/settings` — read-only account/workspace details
- `/login`, `/register` — authentication

See `docs/UPLOADED-CODEBASE-AUDIT.md` for the analysis of the supplied Figma Make prototype and `docs/UI-ROUTING.md` for the route/backend mapping.

## Run API and dashboard (Windows PowerShell)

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

## Run a local Playwright runner

1. Sign in to WebPilot and open **Runners**: http://localhost:3000/runners.
2. Register a runner and copy its one-time token. The raw token is not stored or shown again.
3. Put `WEBPILOT_RUNNER_TOKEN` in the root `.env` on the runner machine. Set `WEBPILOT_API_URL` to the reachable API address.
4. The runner must use the same `SECRETS_ENCRYPTION_KEY` as the API to decrypt environment secrets delivered as authenticated encrypted ciphertext.
5. Install browser binaries and start the agent:

```powershell
corepack pnpm install
corepack pnpm --filter @webpilot/runner exec playwright install chromium
corepack pnpm --filter @webpilot/runner agent
```

For a trusted local development website such as `http://localhost:5173`, set `RUNNER_ALLOW_PRIVATE_NETWORK=true` on that runner. This allows private network access, so only enable it on a machine and for projects you trust. The default is to block loopback, private, link-local, reserved, and cloud metadata targets. Link-local and metadata targets remain blocked even when private-network access is enabled.

## End-to-end workflow (Phases 3–6)

1. Register and start a runner.
2. Create a project and environment.
3. Open the project's **Testing** page and start discovery.
4. Wait for the runner to crawl same-origin pages and inspect forms, buttons, links, and basic form fields.
5. Create test cases using the typed JSON DSL. Approve each case.
6. Create a test plan, submit it, and have an Owner/Admin approve it.
7. Select an environment and execute the approved plan.
8. Review execution status and screenshots; traces are uploaded only for eligible cases without input-filling steps or query-string navigation.

### Supported test DSL

```json
[
  { "type": "navigate", "path": "/login" },
  { "type": "fill", "selector": "input[name=\"email\"]", "value": "qa@example.com" },
  { "type": "fill", "selector": "input[name=\"password\"]", "value": "{{ENV:QA_PASSWORD}}" },
  { "type": "click", "selector": "button[type=\"submit\"]" },
  { "type": "expectVisible", "selector": "[data-testid=\"dashboard\"]" },
  { "type": "expectUrl", "pattern": "/dashboard" },
  { "type": "screenshot", "name": "logged-in" }
]
```

Supported actions: `navigate`, `click`, `fill`, `select`, `check`, `uncheck`, `expectVisible`, `expectText`, `expectUrl`, `screenshot`. `navigate.path` must be a relative path on the environment origin. `expectUrl.pattern` is a literal substring, not a regular expression. Use `{{ENV:VARIABLE_NAME}}` in `fill`/`select` values to reference an encrypted environment variable. Arbitrary JavaScript, `eval`, shell commands, and user-defined Playwright code are not accepted.

## Database migrations

`synchronize` is disabled. Run migrations explicitly:

```powershell
corepack pnpm --filter @webpilot/api migration:run
```

Migration history:
- `1764400000000-InitialSchema.ts`: Phase 0 project foundation.
- `1764401000000-IdentityWorkspaceEnvironments.ts`: Phase 1–2 identity, workspaces, memberships, sessions, environments.
- `1764402000000-AutomationPhasesThreeToSix.ts`: runners, automation jobs, discovery snapshots, test cases/plans, executions, evidence metadata.

## Security and operational notes

- Runner tokens are random one-time credentials; only SHA-256 hashes are stored in PostgreSQL.
- Jobs are workspace-scoped, leased to one runner, heartbeated, and retried a bounded number of times.
- Test DSL is allow-listed and does not execute arbitrary user JavaScript.
- Environment secrets are encrypted at rest with AES-256-GCM. The runner receives ciphertext and decrypts locally using the same encryption key. Never commit `.env` or expose the key.
- Evidence is stored on the API host under `EVIDENCE_STORAGE_DIR` and metadata is stored in PostgreSQL. Back up both. Apply retention limits before production use.
- Runner target validation blocks private/reserved/link-local and metadata destinations by default. Setting `RUNNER_ALLOW_PRIVATE_NETWORK=true` intentionally relaxes RFC1918/loopback restrictions for trusted local projects. DNS validation is a defense-in-depth control, not a substitute for network egress firewalling.
- Use HTTPS between remote runners and API. Do not expose this development build publicly without TLS, rate limits, audit logging, resource quotas, evidence retention, and security review.

## Verification status

The source archive includes Phases 0–6 and migrations. In the build environment used to create this archive, package dependencies could not be downloaded from the npm registry. TypeScript/TSX syntax transpilation and JSON parsing were checked, but dependency-aware typecheck, application build, database migration execution, and live Playwright E2E tests remain pending on the target machine. Do not interpret source completion as runtime acceptance.

See `docs/PHASE-1-2-IMPLEMENTATION.md`, `docs/PHASE-3-6-IMPLEMENTATION.md`, and the acceptance checklists in `docs/`.
