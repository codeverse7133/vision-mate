# WebPilot architecture

```text
Browser -> Next.js dashboard (apps/web) -> REST /api/v1 -> NestJS modular monolith (apps/api)
                                                        |-- Identity & Workspaces (Phase 1)
                                                        |-- Projects & Environments (foundation)
                                                        |-- Discovery & Test Plans (future)
                                                        |-- Test Management (future)
                                                        |-- Execution Orchestration (future)
                                                        `-- Reports & Notifications (future)
                                                              `-- PostgreSQL + TypeORM migrations
Local machine / CI agent -> Playwright Runner (apps/runner) -> secure job lease/result API (future)
```

- Next.js owns presentation and forms; NestJS owns validation, business rules, authorization and persistence.
- PostgreSQL is the source of truth. TypeORM `synchronize` is always `false`.
- Runner is a separate process; it does not share browser state with the API.
- Shared package contains transport-safe types only.
- Test plans use a versioned typed DSL, not user-supplied arbitrary JavaScript.
- Human approval is required before a test plan is executed.
- Local runner is the default; AI is optional and core workflows must work without a paid model API.

Security requirements before public deployment or arbitrary URL testing: authentication, workspace isolation, encrypted secrets, SSRF and DNS/IP validation, redirect checks, blocked private/link-local/metadata ranges, runner-scoped credentials, job lease expiry, heartbeat, bounded retries, resource limits and audit trail.
