# Phase 3–6 acceptance checklist

Run these tests on the target Windows machine after Phase 0–2 are installed and migrated.

## Install and migrate

```powershell
corepack pnpm install
corepack pnpm db:up
corepack pnpm --filter @webpilot/api migration:run
corepack pnpm --filter @webpilot/runner exec playwright install chromium
corepack pnpm typecheck
corepack pnpm build
```

Confirm migration `1764402000000-AutomationPhasesThreeToSix` is present in `typeorm_migrations`.

## Phase 3 — Runner

- [ ] Register a runner from `/runners` while signed in.
- [ ] Copy the one-time token; verify raw token is not returned by `GET /runners` and only a hash exists in the database.
- [ ] Configure `WEBPILOT_RUNNER_TOKEN` and the same `SECRETS_ENCRYPTION_KEY` on the runner machine.
- [ ] Start `corepack pnpm --filter @webpilot/runner agent`.
- [ ] Confirm heartbeat changes last-seen and status is online.
- [ ] Revoke the runner; verify subsequent heartbeat/claim returns 401.
- [ ] Queue two jobs and confirm a job is leased to one runner only.
- [ ] Stop a runner during a job; verify lease expiry and bounded retry/terminal failure.
- [ ] Confirm one workspace cannot claim another workspace's jobs.

## Phase 4 — Discovery

- [ ] Create a project pointing to a test website controlled by you.
- [ ] Start discovery from the project's Testing page.
- [ ] Confirm same-origin pages are crawled up to the requested page cap.
- [ ] Confirm snapshot contains title, forms, fields, buttons, links and selectors.
- [ ] Verify cross-origin links are not crawled.
- [ ] With `RUNNER_ALLOW_PRIVATE_NETWORK` unset/false, verify localhost/private/link-local/metadata targets are blocked.
- [ ] With `RUNNER_ALLOW_PRIVATE_NETWORK=true`, verify a trusted localhost app can be inspected, but metadata/link-local targets remain blocked.

## Phase 5 — DSL and approval

- [ ] Create a draft test case with a valid JSON DSL.
- [ ] Verify unknown step types, extra keys, malformed steps and absolute/cross-origin navigation paths are rejected.
- [ ] Approve a test case as Owner/Admin.
- [ ] Create a test plan from approved cases only.
- [ ] Submit the plan and verify it cannot execute while submitted.
- [ ] Approve the plan as Owner/Admin.
- [ ] Verify a Member/Viewer cannot approve plans.

## Phase 6 — Execution

- [ ] Create an environment with a test URL and a secret variable such as `QA_PASSWORD`.
- [ ] Reference the secret as `{{ENV:QA_PASSWORD}}` in a `fill` step.
- [ ] Start an approved plan against that environment.
- [ ] Confirm the runner claims the job and opens Chromium.
- [ ] Confirm test case status, completed step count and execution summary.
- [ ] Confirm screenshots are uploaded and can be opened from execution history.
- [ ] Confirm trace ZIP is uploaded when it is within the 4 MB cap.
- [ ] Confirm execution API responses do not contain decrypted secret values.
- [ ] Confirm a failing assertion produces a failed test case and failed execution, not a false pass.

## Evidence to send for review

If a check fails, send the complete terminal output for `pnpm install`, migration, `pnpm typecheck`, `pnpm build`, runner startup, and the failing browser job. Do not include real runner tokens, passwords, or encryption keys in logs/screenshots.
