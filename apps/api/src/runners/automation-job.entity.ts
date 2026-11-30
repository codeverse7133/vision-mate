import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm'
export enum AutomationJobType { DISCOVERY = 'discovery', TEST_EXECUTION = 'test_execution' }
export enum AutomationJobStatus { QUEUED = 'queued', LEASED = 'leased', SUCCEEDED = 'succeeded', FAILED = 'failed', CANCELLED = 'cancelled' }
@Entity({ name: 'automation_jobs' })
@Index('IDX_automation_jobs_workspace_status_created', ['workspaceId', 'status', 'createdAt'])
@Index('IDX_automation_jobs_runner_status', ['runnerId', 'status'])
export class AutomationJob {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ name: 'project_id', type: 'uuid', nullable: true }) projectId!: string | null
  @Column({ name: 'runner_id', type: 'uuid', nullable: true }) runnerId!: string | null
  @Column({ type: 'enum', enum: AutomationJobType, enumName: 'automation_job_type_enum' }) type!: AutomationJobType
  @Column({ type: 'enum', enum: AutomationJobStatus, enumName: 'automation_job_status_enum', default: AutomationJobStatus.QUEUED }) status!: AutomationJobStatus
  @Column({ type: 'jsonb' }) payload!: Record<string, unknown>
  @Column({ type: 'jsonb', nullable: true }) result!: Record<string, unknown> | null
  @Column({ type: 'text', nullable: true }) error!: string | null
  @Column({ type: 'integer', default: 0 }) attempts!: number
  @Column({ name: 'max_attempts', type: 'integer', default: 2 }) maxAttempts!: number
  @Column({ name: 'lease_expires_at', type: 'timestamptz', nullable: true }) leaseExpiresAt!: Date | null
  @Column({ name: 'created_by_user_id', type: 'uuid' }) createdByUserId!: string
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
  @Column({ name: 'started_at', type: 'timestamptz', nullable: true }) startedAt!: Date | null
  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true }) completedAt!: Date | null
}
