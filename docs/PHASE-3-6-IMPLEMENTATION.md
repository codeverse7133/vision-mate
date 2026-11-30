# Phases 3–6 implementation notes

This document describes the source delivered in the Phase 3–6 increment. It does not mean the runtime acceptance checklist has already passed.

## Phase 3 — Runner and job orchestration

- `Runner` stores workspace, name, platform, SHA-256 token hash, status, last-seen and revocation metadata. The raw token is returned only at registration.
- Runner endpoints use a separate `RunnerTokenGuard`; user access cookies are not accepted as runner credentials.
- Heartbeat updates `lastSeenAt`. The agent heartbeats every 20 seconds and extends an active job lease.
- `AutomationJob` is a PostgreSQL-backed queue. Claiming uses a pessimistic row lock with `SKIP LOCKED`, workspace scoping, a 90-second lease and a bounded retry count.
- A runner can complete/fail only a job leased to that runner. Evidence uploads are similarly scoped to the active execution/job/runner.
- This first version uses PostgreSQL polling, not Redis/BullMQ. This avoids requiring an additional service for the local-first deployment.

## Phase 4 — Website discovery

- `POST /projects/:projectId/discovery` enqueues a discovery job.
- The runner crawls only same-origin HTTP(S) links, up to 30 pages (default 10).
- For each page it records URL, title, forms, form fields, buttons, and links. It generates best-effort CSS selectors prioritizing `data-testid`, `id`, and `name`.
- Results are stored in `discovery_snapshots` and shown in the project's Testing page.
- Discovery is unauthenticated browsing only in this increment. Authenticated application discovery and deeper network/API analysis remain future work.

## Phase 5 — Test DSL and approval

The supported deterministic DSL is a JSON array of 1–100 steps:

| Step | Required properties | Behavior |
|---|---|---|
| `navigate` | `path` | Navigate to a relative path on the environment origin |
| `click` | `selector` | Click the first matching locator |
| `fill` | `selector`, `value` | Fill input; `{{ENV:NAME}}` resolves an environment secret |
| `select` | `selector`, `value` | Select an option |
| `check` / `uncheck` | `selector` | Set checkbox/radio state |
| `expectVisible` | `selector` | Wait for a visible element |
| `expectText` | `selector`, `text` | Assert the element text contains the expected string |
| `expectUrl` | `pattern` | Assert current URL contains the literal string |
| `screenshot` | optional `name` | Capture a screenshot (screenshots are also taken after each step) |

Unknown step types and extra object properties are rejected. Arbitrary JavaScript, `eval`, shell commands and custom Playwright code are not supported.

The API can generate conservative smoke-test draft suggestions from the latest discovery snapshot (navigate + body/form/button visibility + screenshot). These are not business-flow tests and must be reviewed/edited.

Workflow: create or generate draft case → Owner/Admin approves case → create plan from approved cases → submit plan → Owner/Admin approves plan → execution endpoint accepts only approved plans.

## Phase 6 — Execution and evidence

- `POST /test-plans/:planId/executions` creates an execution and enqueues a `test_execution` job for the selected project environment.
- The runner launches headless Chromium, runs test cases sequentially, and records pass/fail per case.
- A PNG screenshot is attempted after each completed step; text inputs and textareas are masked in screenshots. A Playwright trace ZIP is attempted only for cases without `fill`/`select` steps or query/fragment URLs, with screenshots, DOM snapshots, and sources disabled to reduce credential capture risk. Each evidence item is capped at 4 MB; oversized trace files are skipped rather than persisted.
- Evidence metadata is stored in PostgreSQL; bytes are stored outside the public web root under `EVIDENCE_STORAGE_DIR`.
- Execution summary contains counts and per-case errors, but not filled input values or decrypted environment secrets.

## Environment secrets

The API includes the encrypted environment secret payload in the job as AES-256-GCM ciphertext. The runner decrypts it locally. Therefore the runner host must have the exact same `SECRETS_ENCRYPTION_KEY` as the API. Secret references use `{{ENV:VARIABLE_NAME}}`. Do not put real passwords directly into test case JSON.

## Security boundary

The runner validates HTTP(S) URLs and resolves hostnames before navigation and for browser requests. Private, loopback, reserved, link-local and metadata destinations are blocked by default. `RUNNER_ALLOW_PRIVATE_NETWORK=true` allows RFC1918/loopback targets for trusted local development, while reserved/link-local/metadata destinations remain blocked. DNS validation is not a complete egress firewall; run trusted jobs on a least-privilege machine and use OS/network egress controls for production.

## Explicitly not included

- Redis/BullMQ; job queue is PostgreSQL-backed.
- Authenticated website crawling/login-state capture.
- API testing, visual pixel-diff comparison, flaky-test detection, parallel workers, schedules, notifications, AI generation, browser matrix, test data factories, and production multi-tenant quotas.
- Automatic upload of traces larger than the 4 MB evidence upload limit.
