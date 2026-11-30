import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { HealthModule } from './health/health.module'
import { ProjectsModule } from './projects/projects.module'
import { AuthModule } from './auth/auth.module'
import { EnvironmentsModule } from './environments/environments.module'
import { Project } from './projects/project.entity'
import { User } from './users/user.entity'
import { Workspace } from './workspaces/workspace.entity'
import { WorkspaceMember } from './workspaces/workspace-member.entity'
import { RefreshSession } from './auth/refresh-session.entity'
import { EnvironmentConfig } from './environments/environment-config.entity'
@Module({ imports: [
  ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../../.env', '.env'] }),
  TypeOrmModule.forRootAsync({ inject: [ConfigService], useFactory: (config: ConfigService) => ({ type: 'postgres' as const, url: config.get<string>('DATABASE_URL', 'postgresql://webpilot:webpilot_dev@localhost:5432/webpilot'), entities: [Project, User, Workspace, WorkspaceMember, RefreshSession, EnvironmentConfig], synchronize: false, migrationsRun: false, migrations: [__dirname + '/database/migrations/*{.ts,.js}'], retryAttempts: 5, retryDelay: 3000 }) }),
  HealthModule, AuthModule, ProjectsModule, EnvironmentsModule,
] })
export class AppModule {}
