# Implementation roadmap

| Phase | Scope | Exit criteria |
|---|---|---|
| 0 | Monorepo, Next dashboard, Nest API, PostgreSQL, migrations | Install/build/typecheck; migration; health endpoint; dashboard/API integration |
| 1 | Identity, sessions, workspaces, memberships, RBAC | Auth E2E, tenant isolation, secure cookie lifecycle |
| 2 | Projects/environments, env-file import, encrypted secrets | CRUD, secret redaction and authorization tests |
| 3 | Playwright runner registration, heartbeat, secure job leasing | Runner doctor, registration and lease/heartbeat E2E |
| 4 | Website discovery, routes/forms/components/locators | Discovery report and SSRF test suite |
| 5 | Typed test DSL, test cases/templates, human approval | Versioned plans, validation and approval workflow |
| 6 | Execution orchestration, Playwright actions/assertions, evidence | Real browser run with screenshots/traces/logs |
| 7 | Reports, comparison, flaky detection, export | Evidence-backed run report |
| 8 | Scheduling, notifications, optional AI adapters/integrations | Scheduled run and AI-disabled fallback |
| 9 | Deployment hardening, observability, backups, quotas | Security review, load tests and deployment runbook |

Current archive: foundation plus the first Projects CRUD slice. Future features are not represented as implemented.
