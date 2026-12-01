# Phase 3–6 API reference

All user routes are prefixed with `/api/v1` and require the WebPilot HttpOnly access cookie unless stated otherwise. Runner-agent routes use `Authorization: Bearer <runner-token>` and never accept a user session cookie.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/runners/register` | Owner/Admin/Member | Create runner and return its one-time token |
| GET | `/runners` | Workspace member | List workspace runners (token never returned) |
| DELETE | `/runners/:id` | Owner/Admin | Revoke a runner |
| POST | `/runner-agent/heartbeat` | Runner token | Update heartbeat and extend active lease |
| POST | `/runner-agent/jobs/claim` | Runner token | Claim one queued/expired workspace job |
| POST | `/runner-agent/jobs/:jobId/complete` | Owning runner | Complete job and persist result |
| POST | `/runner-agent/jobs/:jobId/fail` | Owning runner | Fail/requeue job within retry limit |
| POST | `/runner-agent/jobs/:jobId/evidence` | Owning runner | Upload execution evidence (4 MB per file) |
| GET | `/automation-jobs/:id` | Workspace member | Read safe job status (no payload/secrets) |
| POST | `/projects/:projectId/discovery` | Owner/Admin/Member | Queue website discovery |
| GET | `/projects/:projectId/discovery` | Workspace member | List discovery snapshots |
| GET/POST | `/projects/:projectId/test-cases` | Read / Owner/Admin/Member | List or create cases |
| POST | `/projects/:projectId/test-cases/suggest` | Owner/Admin/Member | Generate editable draft smoke cases from latest discovery snapshot |
| PATCH/DELETE | `/test-cases/:id` | Owner/Admin/Member | Edit draft or archive draft |
| POST | `/test-cases/:id/approve` | Owner/Admin | Approve a test case |
| GET/POST | `/projects/:projectId/test-plans` | Read / Owner/Admin/Member | List or create plans |
| POST | `/test-plans/:id/submit` | Owner/Admin/Member | Submit plan for approval |
| POST | `/test-plans/:id/approve` | Owner/Admin | Approve plan |
| POST | `/test-plans/:id/reject` | Owner/Admin | Reject submitted plan |
| POST | `/test-plans/:planId/executions` | Owner/Admin/Member | Queue an approved plan against an environment |
| GET | `/projects/:projectId/executions` | Workspace member | List execution history |
| GET | `/executions/:id` | Workspace member | Read execution summary |
| GET | `/executions/:id/evidence` | Workspace member | List evidence metadata |
| GET | `/executions/:id/evidence/:evidenceId` | Workspace member | Download/view evidence |

Runner claim response contains `{ id, type, payload, attempts, leaseExpiresAt }`. The raw payload is not exposed by the user-facing job status endpoint.
