import { CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm'
import { ProjectEnvironment } from '../projects/project.entity'

@Entity({ name: 'project_environments' })
@Index('UQ_project_environments_project_name', ['projectId', 'name'], { unique: true })
export class EnvironmentConfig {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ name: 'project_id', type: 'uuid' }) projectId!: string
  @Column({ type: 'varchar', length: 100 }) name!: string
  @Column({ type: 'enum', enum: ProjectEnvironment, enumName: 'project_environment_enum' }) type!: ProjectEnvironment
  @Column({ name: 'base_url', type: 'varchar', length: 2048 }) baseUrl!: string
  @Column({ name: 'encrypted_secrets', type: 'text', nullable: true, select: false }) encryptedSecrets!: string | null
  @Column({ name: 'secret_keys', type: 'jsonb', default: () => "'[]'::jsonb" }) secretKeys!: string[]
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date
}
