import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
export enum ProjectEnvironment { DEVELOPMENT = 'development', STAGING = 'staging', PRODUCTION = 'production' }
@Entity({ name: 'projects' })
@Index('IDX_projects_workspace_created', ['workspaceId', 'createdAt'])
export class Project {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'workspace_id', type: 'uuid' }) workspaceId!: string
  @Column({ type: 'varchar', length: 100 }) name!: string
  @Column({ name: 'base_url', type: 'varchar', length: 2048 }) baseUrl!: string
  @Column({ type: 'varchar', length: 500, nullable: true }) description!: string | null
  @Column({ type: 'enum', enum: ProjectEnvironment, enumName: 'project_environment_enum', default: ProjectEnvironment.STAGING }) environment!: ProjectEnvironment
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date
}
