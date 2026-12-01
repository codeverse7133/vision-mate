import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
export enum TestPlanStatus { DRAFT = 'draft', SUBMITTED = 'submitted', APPROVED = 'approved', REJECTED = 'rejected' }
@Entity({ name: 'test_plans' })
@Index('IDX_test_plans_project_created', ['projectId', 'createdAt'])
export class TestPlan {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ name: 'project_id', type: 'uuid' }) projectId!: string
  @Column({ type: 'varchar', length: 160 }) name!: string
  @Column({ type: 'varchar', length: 1000, nullable: true }) description!: string | null
  @Column({ name: 'test_case_ids', type: 'jsonb' }) testCaseIds!: string[]
  @Column({ type: 'enum', enum: TestPlanStatus, enumName: 'test_plan_status_enum', default: TestPlanStatus.DRAFT }) status!: TestPlanStatus
  @Column({ name: 'created_by_user_id', type: 'uuid' }) createdByUserId!: string
  @Column({ name: 'approved_by_user_id', type: 'uuid', nullable: true }) approvedByUserId!: string | null
  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true }) approvedAt!: Date | null
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date
}
