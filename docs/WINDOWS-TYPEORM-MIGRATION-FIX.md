# Windows TypeORM migration command

The migration scripts invoke TypeORM's JavaScript CLI through Node and preload `ts-node/register`:

```json
"migration:run": "node -r ts-node/register ./node_modules/typeorm/cli.js -d src/database/data-source.ts migration:run"
```

This avoids depending on the generated `typeorm-ts-node-commonjs.cmd` shim under `node_modules/.bin`, which may exist but point to a missing pnpm virtual-store target on Windows.

Run from the monorepo root:

```powershell
corepack pnpm install
corepack pnpm --filter @webpilot/api migration:run
```

Or run directly from `apps/api`:

```powershell
node -r ts-node/register ./node_modules/typeorm/cli.js -d src/database/data-source.ts migration:run
```

If it still fails, verify that `apps/api/node_modules/typeorm/cli.js` and `apps/api/node_modules/ts-node/register` exist. This change addresses CLI launch only; PostgreSQL connectivity and migration SQL are separate checks.
