# Implementation roadmap

| Phase | Scope | Source status | Acceptance status |
|---|---|---|---|
| 0 | Monorepo, Next dashboard, Nest API, PostgreSQL, migrations, Project CRUD | Implemented | Pending local install/build/runtime acceptance |
| 1 | Identity, sessions, workspaces, memberships, RBAC | Implemented | Pending auth and tenant-isolation E2E |
| 2 | Projects/environments, `.env` import, encrypted secrets | Implemented | Pending CRUD and secret-redaction tests |
| 3 | Runner registration, token auth, heartbeat, job leasing, bounded retries | Implemented | Pending runner/API integration test |
| 4 | Website discovery, same-origin crawling, forms/buttons/links, DOM selectors | Implemented | Pending discovery and SSRF/security tests |
| 5 | Typed test DSL, test cases, plans, submission and human approval | Implemented | Pending validation and approval E2E |
| 6 | Playwright execution, screenshots, trace evidence, execution history | Implemented | Pending real browser execution and evidence download test |
| 7 | Advanced reporting, visual comparison, flaky detection, exports | Not started | Not accepted |
| 8 | Scheduling, notifications, optional AI adapters/integrations | Not started | Not accepted |
| 9 | Production hardening, observability, backups, quotas, deployment | Not started | Not accepted |

Phases 3–6 are now represented in source and migrations. The project is not considered accepted until the acceptance checklists pass against a real PostgreSQL instance and Chromium runner.
