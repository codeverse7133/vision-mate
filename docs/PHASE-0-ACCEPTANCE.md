# Phase 0 acceptance checklist

- [ ] `corepack pnpm install` completes on Windows.
- [ ] PostgreSQL is healthy.
- [ ] `migration:run` creates the `projects` table.
- [ ] `GET /api/v1/health` returns `status: ok` and `database: up`.
- [ ] `GET /api/v1/projects` returns an array.
- [ ] Dashboard loads at port 3000 and displays API connection state.
- [ ] Create a project in the UI; it appears after refresh.
- [ ] Delete a project in the UI; it disappears after refresh.
- [ ] `pnpm typecheck` and `pnpm build` complete.
- [ ] Runner doctor reports whether Chromium is installed.

This archive has not been installed or run in the user's environment; Phase 0 is not accepted until these checks pass there.
