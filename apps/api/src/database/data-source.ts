import 'reflect-metadata'
import dotenv from 'dotenv'
dotenv.config({ path: '../../.env' })
import { DataSource } from 'typeorm'
import { Project } from '../projects/project.entity'
import { User } from '../users/user.entity'
import { Workspace } from '../workspaces/workspace.entity'
import { WorkspaceMember } from '../workspaces/workspace-member.entity'
import { RefreshSession } from '../auth/refresh-session.entity'
import { EnvironmentConfig } from '../environments/environment-config.entity'
export default new DataSource({ type: 'postgres', url: process.env.DATABASE_URL ?? 'postgresql://webpilot:webpilot_dev@localhost:5432/webpilot', entities: [Project, User, Workspace, WorkspaceMember, RefreshSession, EnvironmentConfig], migrations: [__dirname + '/migrations/*{.ts,.js}'], synchronize: false, migrationsTableName: 'typeorm_migrations' })
