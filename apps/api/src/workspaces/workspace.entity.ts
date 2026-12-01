import { CreateDateColumn, Entity, PrimaryGeneratedColumn, Column } from 'typeorm'

@Entity({ name: 'workspaces' })
export class Workspace {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ type: 'varchar', length: 120 }) name!: string
  @Column({ name: 'created_by_user_id', type: 'uuid' }) createdByUserId!: string
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
}
