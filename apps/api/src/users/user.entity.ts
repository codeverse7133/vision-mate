import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity({ name: 'users' })
@Index('UQ_users_email', ['email'], { unique: true })
export class User {
  @PrimaryGeneratedColumn('uuid') id!: string
  @Column({ type: 'varchar', length: 254 }) email!: string
  @Column({ name: 'password_hash', type: 'varchar', length: 255, select: false }) passwordHash!: string
  @Column({ name: 'display_name', type: 'varchar', length: 120 }) displayName!: string
  @Column({ name: 'is_active', type: 'boolean', default: true }) isActive!: boolean
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt!: Date
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt!: Date
}
