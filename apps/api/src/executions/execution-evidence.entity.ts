import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm'
@Entity({ name: 'execution_evidence' })
@Index('IDX_execution_evidence_execution_created', ['executionId', 'createdAt'])
export class ExecutionEvidence {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ name: 'execution_id', type: 'uuid' }) executionId!: string
  @Column({ name: 'job_id', type: 'uuid' }) jobId!: string
  @Column({ type: 'varchar', length: 160 }) filename!: string
  @Column({ name: 'mime_type', type: 'varchar', length: 100 }) mimeType!: string
  @Column({ name: 'storage_path', type: 'text' }) storagePath!: string
  @Column({ name: 'size_bytes', type: 'integer' }) sizeBytes!: number
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
}
