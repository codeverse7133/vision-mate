# Phase 1–2 Acceptance Checklist

## Phase 1
- [ ] Register the first user; verify one user, one workspace and one owner membership are created.
- [ ] Register the same email again; API returns 409.
- [ ] Login with a wrong password; API returns 401 without revealing whether the email exists.
- [ ] Login correctly; response contains user metadata only and sets HttpOnly cookies (no token in JSON).
- [ ] `GET /auth/me` succeeds with the access cookie.
- [ ] Refresh rotates the refresh token; the old token cannot be reused.
- [ ] Logout revokes the refresh session and clears cookies.
- [ ] Requests without a valid access cookie cannot access projects.
- [ ] A user in Workspace B cannot read, update or delete Workspace A projects.
- [ ] Viewer cannot mutate projects; member cannot delete; owner/admin can.

## Phase 2
- [ ] Creating a project also creates one default environment.
- [ ] Environment create/list/update/delete works only within the caller's workspace.
- [ ] Import a `.env` file; values are parsed and encrypted, while only key names/count are returned.
- [ ] Environment secret values do not appear in API responses or normal database columns.
- [ ] Changing `SECRETS_ENCRYPTION_KEY` causes decryption failure (expected); restore the original key to retain access.
- [ ] Deleting a project cascades to its environments.
- [ ] Existing Phase 0 projects are preserved under the isolated `Legacy workspace` after migration.

## Local smoke test
1. Configure `.env` and run PostgreSQL.
2. Run migrations.
3. Start API and web apps.
4. Open `/register`, create an account, then create a project.
5. Open that project's Environments page and add a staging environment with sample secrets.
6. Verify only secret names/count are shown after save.

The checklist must be executed on the target Windows machine before marking the phases accepted.
