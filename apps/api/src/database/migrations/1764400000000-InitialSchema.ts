import { MigrationInterface, QueryRunner } from 'typeorm'

export class InitialSchema1764400000000 implements MigrationInterface {
  name = 'InitialSchema1764400000000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`)
    await queryRunner.query(`CREATE TYPE "project_environment_enum" AS ENUM ('development', 'staging', 'production')`)
    await queryRunner.query(`CREATE TABLE "projects" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "name" character varying(100) NOT NULL,
      "base_url" character varying(2048) NOT NULL,
      "description" character varying(500),
      "environment" "project_environment_enum" NOT NULL DEFAULT 'staging',
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      CONSTRAINT "PK_projects_id" PRIMARY KEY ("id")
    )`)
    await queryRunner.query(`CREATE INDEX "IDX_projects_created_at" ON "projects" ("created_at")`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_projects_created_at"`)
    await queryRunner.query(`DROP TABLE "projects"`)
    await queryRunner.query(`DROP TYPE "project_environment_enum"`)
  }
}
