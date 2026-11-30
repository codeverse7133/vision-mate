import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

export enum RunnerStatus { ONLINE = 'online', OFFLINE = 'offline', REVOKED = 'revoked' }
@Entity({ name: 'runners' })
@Index('IDX_runners_workspace_created', ['workspaceId', 'createdAt'])
export class Runner {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ type: 'varchar', length: 120 }) name!: string
  @Column({ type: 'varchar', length: 80, nullable: true }) platform!: string | null
  @Column({ name: 'token_hash', type: 'varchar', length: 64, select: false }) tokenHash!: string
  @Column({ type: 'enum', enum: RunnerStatus, enumName: 'runner_status_enum', default: RunnerStatus.OFFLINE }) status!: RunnerStatus
  @Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true }) lastSeenAt!: Date | null
  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true }) revokedAt!: Date | null
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date
}
