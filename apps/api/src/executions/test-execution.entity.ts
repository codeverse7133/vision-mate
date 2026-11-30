import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm'
export enum TestExecutionStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  PASSED = 'passed',
  FAILED = 'failed',
}
@Entity({ name: 'test_executions' })
@Index('IDX_test_executions_project_created', ['projectId', 'createdAt'])
export class TestExecution {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ name: 'project_id', type: 'uuid' }) projectId!: string
  @Column({ name: 'test_plan_id', type: 'uuid' }) testPlanId!: string
  @Column({ name: 'runner_job_id', type: 'uuid', nullable: true }) runnerJobId!: string | null
  @Column({
    type: 'enum',
    enum: TestExecutionStatus,
    enumName: 'test_execution_status_enum',
    default: TestExecutionStatus.QUEUED,
  })
  status!: TestExecutionStatus
  @Column({ type: 'jsonb', nullable: true }) summary!: Record<string, unknown> | null
  @Column({ name: 'started_at', type: 'timestamptz', nullable: true }) startedAt!: Date | null
  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true }) completedAt!: Date | null
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
}
