# WebPilot Phase 1–2 Implementation

## Phase 1 — Identity & Workspace

Implemented:
- Email/password registration and login.
- Registration creates a user, a workspace and an `owner` membership in one database transaction.
- Password hashing with bcrypt (12 rounds); password hashes are excluded from ordinary user queries.
- Short-lived signed access token (15 minutes) in an HttpOnly cookie.
- Opaque random refresh token (30 days); only SHA-256 hashes are stored in PostgreSQL.
- Refresh-token rotation: the previous session is revoked and linked to the replacement session under a row lock.
- Logout revokes the current refresh session and clears cookies.
- Workspace membership roles: `owner`, `admin`, `member`, `viewer`.
- Project APIs are scoped by the authenticated user's workspace. Cross-workspace reads return 404.
- Basic route policy: owner/admin/member can create or update projects and environments; only owner/admin can delete them; viewers are read-only.
- Next.js login and registration screens; dashboard requests include cookies and attempt refresh after an expired access token.

API:
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

Registration body:
```json
{
  "email": "owner@example.com",
  "password": "at-least-10-characters",
  "displayName": "Workspace Owner",
  "workspaceName": "My Workspace"
}
```

## Phase 2 — Project & Environment

Implemented:
- Projects belong to a workspace (`projects.workspace_id`).
- Migration preserves existing unauthenticated projects in an isolated legacy workspace instead of dropping them.
- A new project automatically receives a default environment matching its initial environment and base URL.
- Environment CRUD API under a project.
- `.env` import endpoint parses key/value pairs server-side and encrypts the parsed values.
- Environment metadata includes name, type, base URL, secret key names and secret count.
- Secret values are encrypted with AES-256-GCM before persistence. The database stores IV, authentication tag and ciphertext together.
- Secret values are never included in create/list/update responses.
- Project environment UI supports creating and deleting environments and displays key names only.

API:
- `GET /api/v1/projects/:projectId/environments`
- `POST /api/v1/projects/:projectId/environments`
- `POST /api/v1/projects/:projectId/environments/import`
- `PATCH /api/v1/projects/:projectId/environments/:id`
- `DELETE /api/v1/projects/:projectId/environments/:id`

Create environment body:
```json
{
  "name": "Staging",
  "type": "staging",
  "baseUrl": "https://staging.example.com",
  "secrets": {
    "TEST_USER_EMAIL": "test@example.com",
    "TEST_USER_PASSWORD": "replace-this"
  }
}
```

Import environment body uses the same `name`, `type` and `baseUrl` fields plus a raw `.env` `content` string. The parsed values are encrypted and only their keys/count are returned.

## Required configuration

Set these in the root `.env` file:
- `AUTH_ACCESS_SECRET`: at least 32 characters; use a unique random value outside local development.
- `SECRETS_ENCRYPTION_KEY`: base64-encoded 32-byte key. Keep it backed up securely. Losing it makes stored environment secrets unrecoverable.
- `DATABASE_URL`: PostgreSQL connection string.

PowerShell key generation:
```powershell
$bytes = [byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 })
[Convert]::ToBase64String($bytes)
```

Use the output as `SECRETS_ENCRYPTION_KEY`. Generate a separate random string for `AUTH_ACCESS_SECRET`.

## Migration

For a database that already ran Phase 0 migration:
```powershell
corepack pnpm --filter @webpilot/api migration:run
```

The new migration is `1764401000000-IdentityWorkspaceEnvironments.ts`. It adds users, workspaces, memberships, refresh sessions, project workspace ownership and project environments. It does not enable TypeORM `synchronize`.

## Security boundaries / follow-up

- Cookies are HttpOnly and SameSite=Strict. Production must use HTTPS (`Secure` cookies) and a strict CORS origin allowlist.
- Access-token signing and secret-encryption keys must be unique, secret and backed up. Do not commit `.env`.
- This slice does not yet implement email verification, password reset, invitation delivery, MFA, login rate limiting, audit log or workspace switching.
- The environment secret decryption helper is intentionally not exposed through a public API. A later authenticated runner-control channel will fetch the minimum required secret set.
- Do not enable website crawling or browser execution against arbitrary URLs until SSRF protection, DNS/IP validation, redirect revalidation, network egress restrictions and runner isolation are implemented.
