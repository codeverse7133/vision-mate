import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthModule } from '../auth/auth.module'
import { Project } from '../projects/project.entity'
import { DiscoverySnapshot } from '../discovery/discovery-snapshot.entity'
import { TestCase } from './test-case.entity'
import { TestPlan } from './test-plan.entity'
import { TestManagementController } from './test-management.controller'
import { TestManagementService } from './test-management.service'
import { User } from 'src/users/user.entity'
import { WorkspaceMember } from 'src/workspaces/workspace-member.entity'
import { WorkspaceRoleGuard } from 'src/common/guards/workspace-role.guard'
import { AccessTokenGuard } from 'src/common/guards/access-token.guard'
@Module({
  imports: [
    TypeOrmModule.forFeature([Project, TestCase, TestPlan, DiscoverySnapshot, User, WorkspaceMember]),
    AuthModule,
  ],
  controllers: [TestManagementController],
  providers: [TestManagementService, AccessTokenGuard, WorkspaceRoleGuard],
  exports: [TestManagementService],
})
export class TestManagementModule {}
