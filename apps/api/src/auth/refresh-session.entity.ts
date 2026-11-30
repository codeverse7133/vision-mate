import { CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, Column } from 'typeorm'

@Entity({ name: 'refresh_sessions' })
@Index('IDX_refresh_sessions_user_id', ['userId'])
export class RefreshSession {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'user_id', type: 'uuid' }) userId!: string
  @Column({ name: 'token_hash', type: 'varchar', length: 64, unique: true }) tokenHash!: string
  @Column({ name: 'expires_at', type: 'timestamptz' }) expiresAt!: Date
  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true }) revokedAt!: Date | null
  @Column({ name: 'replaced_by_session_id', type: 'uuid', nullable: true }) replacedBySessionId!: string | null
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
}
