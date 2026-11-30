# Implementation roadmap

| Phase | Scope | Status | Exit criteria |
|---|---|---|---|
| 0 | Monorepo, Next dashboard, Nest API, PostgreSQL, migrations, Project CRUD | Implemented; local acceptance pending | Install/build/typecheck; migration; health endpoint; dashboard/API integration |
| 1 | Identity, sessions, workspaces, memberships, RBAC | Implemented; runtime/E2E acceptance pending | Auth E2E, tenant isolation, secure cookie lifecycle |
| 2 | Projects/environments, `.env` import, encrypted secrets | Implemented; runtime/security acceptance pending | CRUD, secret redaction and authorization tests |
| 3 | Playwright runner registration, heartbeat, secure job leasing | Not started | Runner registration and lease/heartbeat E2E |
| 4 | Website discovery, routes/forms/components/locators | Not started | Discovery report and SSRF test suite |
| 5 | Typed test DSL, test cases/templates, human approval | Not started | Versioned plans, validation and approval workflow |
| 6 | Execution orchestration, Playwright actions/assertions, evidence | Not started | Real browser run with screenshots/traces/logs |
| 7 | Reports, comparison, flaky detection, export | Not started | Evidence-backed run report |
| 8 | Scheduling, notifications, optional AI adapters/integrations | Not started | Scheduled run and AI-disabled fallback |
| 9 | Deployment hardening, observability, backups, quotas | Not started | Security review, load tests and deployment runbook |

The code is Figma-independent. Phases 1–2 are implemented in source but remain unaccepted until dependencies install, migrations and runtime tests pass on the target machine.
