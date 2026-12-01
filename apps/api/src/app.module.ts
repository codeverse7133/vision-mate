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
import { Runner } from './runners/runner.entity'
import { AutomationJob } from './runners/automation-job.entity'
import { DiscoverySnapshot } from './discovery/discovery-snapshot.entity'
import { TestCase } from './test-management/test-case.entity'
import { TestPlan } from './test-management/test-plan.entity'
import { TestExecution } from './executions/test-execution.entity'
import { ExecutionEvidence } from './executions/execution-evidence.entity'
import { RunnersModule } from './runners/runners.module'
import { DiscoveryModule } from './discovery/discovery.module'
import { TestManagementModule } from './test-management/test-management.module'
import { ExecutionsModule } from './executions/executions.module'
@Module({ imports: [
  ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../../.env', '.env'] }),
  TypeOrmModule.forRootAsync({ inject: [ConfigService], useFactory: (config: ConfigService) => ({ type: 'postgres' as const, url: config.get<string>('DATABASE_URL', 'postgresql://webpilot:webpilot_dev@localhost:5432/webpilot'), entities: [Project, User, Workspace, WorkspaceMember, RefreshSession, EnvironmentConfig, Runner, AutomationJob, DiscoverySnapshot, TestCase, TestPlan, TestExecution, ExecutionEvidence], synchronize: false, migrationsRun: false, migrations: [__dirname + '/database/migrations/*{.ts,.js}'], migrationsTableName: 'typeorm_migrations', retryAttempts: 5, retryDelay: 3000 }) }),
  HealthModule, AuthModule, ProjectsModule, EnvironmentsModule, RunnersModule, DiscoveryModule, TestManagementModule, ExecutionsModule,
] })
export class AppModule {}
