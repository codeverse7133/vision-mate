import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthModule } from '../auth/auth.module'
import { Runner } from './runner.entity'
import { AutomationJob } from './automation-job.entity'
import { RunnersController, RunnerAgentController, AutomationJobsController } from './runners.controller'
import { RunnerJobsService } from './runner-jobs.service'
import { RunnerTokenGuard } from './runner-token.guard'
import { TestExecution } from '../executions/test-execution.entity'
import { DiscoverySnapshot } from '../discovery/discovery-snapshot.entity'
import { AccessTokenGuard } from 'src/common/guards/access-token.guard'
import { WorkspaceRoleGuard } from 'src/common/guards/workspace-role.guard'
import { User } from 'src/users/user.entity'
import { WorkspaceMember } from 'src/workspaces/workspace-member.entity'
@Module({
  imports: [
    TypeOrmModule.forFeature([Runner, AutomationJob, TestExecution, DiscoverySnapshot, User, WorkspaceMember]),
    AuthModule,
  ],
  controllers: [RunnersController, RunnerAgentController, AutomationJobsController],
  providers: [RunnerJobsService, RunnerTokenGuard, AccessTokenGuard, WorkspaceRoleGuard],
  exports: [RunnerJobsService, RunnerTokenGuard],
})
export class RunnersModule {}
