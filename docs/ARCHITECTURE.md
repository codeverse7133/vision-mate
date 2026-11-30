# WebPilot architecture

```text
Next.js dashboard (apps/web)
   | REST /api/v1 + HttpOnly session cookies
NestJS modular monolith (apps/api)
   |-- Identity / Workspace / RBAC
   |-- Projects / Environments / AES-GCM secrets
   |-- Runner registration / token authentication
   |-- PostgreSQL job queue / lease / heartbeat / retry
   |-- Website discovery snapshots
   |-- Test case DSL / plan submission / approval
   |-- Execution orchestration / evidence metadata
   `-- PostgreSQL + TypeORM migrations (synchronize=false)
             ^
             | authenticated HTTPS polling, job lease, heartbeat, results, evidence
Local or CI Node runner (apps/runner)
   `-- Playwright Chromium / DOM discovery / DSL execution / screenshots / traces
```

## Boundaries

- Next.js owns presentation and client-side workflow. NestJS owns validation, authorization, state transitions and persistence.
- PostgreSQL is the source of truth. TypeORM `synchronize` is disabled; schema changes are explicit migrations.
- The runner is a separate process and opens the target website from the runner machine. The API does not fetch the target URL itself; this supports local websites without exposing them publicly.
- Runner credentials are separate from user access tokens. The API stores only the SHA-256 hash of the random runner token.
- Jobs are scoped to a workspace and leased with `SELECT ... FOR UPDATE SKIP LOCKED`, a 90-second lease, 20-second heartbeat, and bounded retry count.
- Discovery crawls only same-origin links, with a configurable page limit (1–30). It records page title, forms, form fields, buttons, and links.
- Test DSL is a strict allow-list; it does not support arbitrary JavaScript or shell commands. Test plans must be submitted and approved by an Owner/Admin before execution.
- Environment secrets are AES-256-GCM encrypted in PostgreSQL. The job contains the ciphertext only; the trusted runner decrypts it using the same key configured locally. Secret values are not written to logs or execution summaries.
- Screenshots and Playwright traces are uploaded over the authenticated runner API. Evidence bytes are stored on the API host filesystem and metadata in PostgreSQL.

## Important security boundaries

The runner blocks service workers and WebSocket connections in this version, and performs URL scheme, host and DNS address validation and blocks private/reserved/link-local/metadata destinations by default. `RUNNER_ALLOW_PRIVATE_NETWORK=true` permits private/loopback addresses for a trusted local runner, but link-local and cloud metadata destinations remain blocked. Since browser networking and DNS can change after validation, use host firewall/egress controls for untrusted websites and never run untrusted jobs on a privileged developer machine. The runner is a trusted execution environment for its workspace; do not share its token or encryption key.
