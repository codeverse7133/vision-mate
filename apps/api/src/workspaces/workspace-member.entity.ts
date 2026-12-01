import { CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, Column } from 'typeorm'

export enum WorkspaceRole { OWNER = 'owner', ADMIN = 'admin', MEMBER = 'member', VIEWER = 'viewer' }

@Entity({ name: 'workspace_members' })
@Index('UQ_workspace_members_workspace_user', ['workspaceId', 'userId'], { unique: true })
export class WorkspaceMember {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ name: 'user_id', type: 'uuid' }) userId!: string
  @Column({ type: 'enum', enum: WorkspaceRole, enumName: 'workspace_role_enum', default: WorkspaceRole.MEMBER }) role!: WorkspaceRole
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
}
