import { MigrationInterface, QueryRunner } from 'typeorm'
export class IdentityWorkspaceEnvironments1764401000000 implements MigrationInterface {
  name = 'IdentityWorkspaceEnvironments1764401000000'
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "email" varchar(254) NOT NULL, "password_hash" varchar(255) NOT NULL, "display_name" varchar(120) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), CONSTRAINT "PK_users_id" PRIMARY KEY ("id"))`)
    await q.query(`CREATE UNIQUE INDEX "UQ_users_email" ON "users" ("email")`)
    await q.query(`CREATE TABLE "workspaces" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" varchar(120) NOT NULL, "created_by_user_id" uuid NOT NULL, "created_at" timestamptz NOT NULL DEFAULT now(), CONSTRAINT "PK_workspaces_id" PRIMARY KEY ("id"), CONSTRAINT "FK_workspaces_creator" FOREIGN KEY ("created_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT)`)
    await q.query(`CREATE TYPE "workspace_role_enum" AS ENUM ('owner','admin','member','viewer')`)
    await q.query(`CREATE TABLE "workspace_members" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "workspace_id" uuid NOT NULL, "user_id" uuid NOT NULL, "role" "workspace_role_enum" NOT NULL DEFAULT 'member', "created_at" timestamptz NOT NULL DEFAULT now(), CONSTRAINT "PK_workspace_members_id" PRIMARY KEY ("id"), CONSTRAINT "FK_workspace_members_workspace" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE CASCADE, CONSTRAINT "FK_workspace_members_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE)`)
    await q.query(`CREATE UNIQUE INDEX "UQ_workspace_members_workspace_user" ON "workspace_members" ("workspace_id", "user_id")`)
    await q.query(`CREATE TABLE "refresh_sessions" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL, "token_hash" varchar(64) NOT NULL, "expires_at" timestamptz NOT NULL, "revoked_at" timestamptz, "replaced_by_session_id" uuid, "created_at" timestamptz NOT NULL DEFAULT now(), CONSTRAINT "PK_refresh_sessions_id" PRIMARY KEY ("id"), CONSTRAINT "FK_refresh_sessions_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE)`)
    await q.query(`CREATE UNIQUE INDEX "UQ_refresh_sessions_token_hash" ON "refresh_sessions" ("token_hash")`)
    await q.query(`CREATE INDEX "IDX_refresh_sessions_user_id" ON "refresh_sessions" ("user_id")`)
    await q.query(`ALTER TABLE "projects" ADD COLUMN "workspace_id" uuid`)
    // Migrate old, pre-auth projects into a dedicated legacy workspace so no project is orphaned.
    await q.query(`INSERT INTO "users" ("email","password_hash","display_name") VALUES ('legacy-migration@webpilot.invalid', 'DISABLED_LEGACY_ACCOUNT', 'Legacy migration') ON CONFLICT ("email") DO NOTHING`)
    await q.query(`INSERT INTO "workspaces" ("name","created_by_user_id") SELECT 'Legacy workspace', "id" FROM "users" WHERE "email"='legacy-migration@webpilot.invalid' ON CONFLICT DO NOTHING`)
    await q.query(`INSERT INTO "workspace_members" ("workspace_id","user_id","role") SELECT w."id", u."id", 'owner' FROM "workspaces" w CROSS JOIN "users" u WHERE w."name"='Legacy workspace' AND u."email"='legacy-migration@webpilot.invalid' ON CONFLICT DO NOTHING`)
    await q.query(`UPDATE "projects" p SET "workspace_id" = w."id" FROM "workspaces" w WHERE p."workspace_id" IS NULL AND w."name"='Legacy workspace'`)
    await q.query(`ALTER TABLE "projects" ALTER COLUMN "workspace_id" SET NOT NULL`)
    await q.query(`ALTER TABLE "projects" ADD CONSTRAINT "FK_projects_workspace" FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id") ON DELETE CASCADE`)
    await q.query(`DROP INDEX IF EXISTS "IDX_projects_created_at"`)
    await q.query(`CREATE INDEX "IDX_projects_workspace_created" ON "projects" ("workspace_id", "created_at")`)
    await q.query(`CREATE TABLE "project_environments" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "project_id" uuid NOT NULL, "name" varchar(100) NOT NULL, "type" "project_environment_enum" NOT NULL, "base_url" varchar(2048) NOT NULL, "encrypted_secrets" text, "secret_keys" jsonb NOT NULL DEFAULT '[]'::jsonb, "created_at" timestamptz NOT NULL DEFAULT now(), "updated_at" timestamptz NOT NULL DEFAULT now(), CONSTRAINT "PK_project_environments_id" PRIMARY KEY ("id"), CONSTRAINT "FK_project_environments_project" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE)`)
    await q.query(`CREATE UNIQUE INDEX "UQ_project_environments_project_name" ON "project_environments" ("project_id", "name")`)
    await q.query(`INSERT INTO "project_environments" ("project_id","name","type","base_url") SELECT "id", initcap("environment"::text), "environment", "base_url" FROM "projects"`)
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "project_environments"`)
    await q.query(`DROP INDEX "IDX_projects_workspace_created"`)
    await q.query(`ALTER TABLE "projects" DROP CONSTRAINT "FK_projects_workspace"`)
    await q.query(`ALTER TABLE "projects" DROP COLUMN "workspace_id"`)
    await q.query(`CREATE INDEX "IDX_projects_created_at" ON "projects" ("created_at")`)
    await q.query(`DROP TABLE "refresh_sessions"`)
    await q.query(`DROP TABLE "workspace_members"`)
    await q.query(`DROP TYPE "workspace_role_enum"`)
    await q.query(`DROP TABLE "workspaces"`)
    await q.query(`DROP TABLE "users"`)
  }
}
