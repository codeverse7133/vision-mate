# WebPilot UI and Route Map

The dashboard uses Next.js App Router navigation. Sidebar items are real links; route state is derived from `usePathname()`, not a local `setView()` variable.

## Public authentication routes

| Route | Purpose | Backend |
|---|---|---|
| `/login` | Sign in | `POST /api/v1/auth/login` |
| `/register` | Create user and workspace | `POST /api/v1/auth/register` |

## Workspace routes

| Route | Purpose | Backend/data source |
|---|---|---|
| `/` | Workspace overview, real project/test/execution counts | Projects, project test cases and executions |
| `/projects` | Search and filter workspace projects | `GET /api/v1/projects` |
| `/projects/new` | Create a project | `POST /api/v1/projects` |
| `/projects/:projectId` | Project summary and readiness | Project, environments and runners |
| `/projects/:projectId/environments` | Manage target URLs and encrypted environment variables | Environment endpoints |
| `/projects/:projectId/testing` | Discovery, DSL test case builder, approval, test plans, execution history and evidence | Discovery, Test Management and Executions endpoints |
| `/test-cases` | Browse cases for a selected project | `GET /api/v1/projects/:projectId/test-cases` |
| `/test-runs` | Browse execution history for a selected project | `GET /api/v1/projects/:projectId/executions` |
| `/reports` | Aggregate actual execution summaries for a selected project | Execution records |
| `/runners` | Register/revoke runners and show one-time token instructions | Runner endpoints |
| `/schedules` | Explicit not-yet-implemented state | No schedule API exists in this release |
| `/settings` | Read-only account/workspace details | `GET /api/v1/auth/me` |

## Layout behavior

- `src/app/layout.tsx` wraps workspace pages in `AppShell`.
- `/login` and `/register` bypass the workspace shell.
- `AppShell` highlights navigation from the current URL and provides responsive mobile navigation.
- `src/app/projects/[projectId]/layout.tsx` adds project identity and project-scoped tabs.
- All project-specific UI routes inherit the project context header.
- Navigation uses `next/link`; action controls remain buttons and forms.
- Pages consume the NestJS API through `src/lib/api.ts`. No demo TestRun records or fabricated pass-rate metrics are rendered.

## Known scope boundaries

- Schedules is a truthful placeholder because no schedule entity/controller exists in the current API.
- Settings is read-only because profile editing and workspace member-management endpoints are not available.
- Test cases and executions are selected by project because the API currently exposes project-scoped list endpoints, not workspace-wide list endpoints.
- The project Testing route intentionally keeps discovery, test design/approval and execution history together as one guided workflow.
