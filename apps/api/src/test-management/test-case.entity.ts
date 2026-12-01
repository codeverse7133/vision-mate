import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
export enum TestCaseStatus {
  DRAFT = 'draft',
  APPROVED = 'approved',
  ARCHIVED = 'archived',
}
@Entity({ name: 'test_cases' })
@Index('IDX_test_cases_project_created', ['projectId', 'createdAt'])
export class TestCase {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ name: 'project_id', type: 'uuid' }) projectId!: string
  @Column({ type: 'varchar', length: 160 }) name!: string
  @Column({ type: 'varchar', length: 1000, nullable: true }) description!: string | null
  @Column({ type: 'jsonb' }) steps!: Record<string, unknown>[]
  @Column({ type: 'enum', enum: TestCaseStatus, enumName: 'test_case_status_enum', default: TestCaseStatus.DRAFT })
  status!: TestCaseStatus
  @Column({ name: 'created_by_user_id', type: 'uuid' }) createdByUserId!: string
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date
}
