import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm'
@Entity({ name: 'discovery_snapshots' })
@Index('IDX_discovery_snapshots_project_created', ['projectId', 'createdAt'])
export class DiscoverySnapshot {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ name: 'project_id', type: 'uuid' }) projectId!: string
  @Column({ name: 'job_id', type: 'uuid' }) jobId!: string
  @Column({ name: 'base_url', type: 'varchar', length: 2048 }) baseUrl!: string
  @Column({ name: 'page_count', type: 'integer', default: 0 }) pageCount!: number
  @Column({ type: 'jsonb' }) data!: Record<string, unknown>
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
}
