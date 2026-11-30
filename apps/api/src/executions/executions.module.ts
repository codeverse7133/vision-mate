import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthModule } from '../auth/auth.module'
import { RunnersModule } from '../runners/runners.module'
import { TestManagementModule } from '../test-management/test-management.module'
import { Project } from '../projects/project.entity'
import { EnvironmentConfig } from '../environments/environment-config.entity'
import { TestExecution } from './test-execution.entity'
import { ExecutionEvidence } from './execution-evidence.entity'
import { AutomationJob } from '../runners/automation-job.entity'
import { ExecutionsController, RunnerEvidenceController } from './executions.controller'
import { ExecutionsService } from './executions.service'
import { User } from 'src/users/user.entity'
import { WorkspaceMember } from 'src/workspaces/workspace-member.entity'
import { WorkspaceRoleGuard } from 'src/common/guards/workspace-role.guard'
import { AccessTokenGuard } from 'src/common/guards/access-token.guard'
import { Runner } from 'src/runners/runner.entity'
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Project,
      EnvironmentConfig,
      TestExecution,
      ExecutionEvidence,
      AutomationJob,
      User,
      WorkspaceMember,
      Runner,
    ]),
    AuthModule,
    RunnersModule,
    TestManagementModule,
  ],
  controllers: [ExecutionsController, RunnerEvidenceController],
  providers: [ExecutionsService, AccessTokenGuard, WorkspaceRoleGuard],
})
export class ExecutionsModule {}
