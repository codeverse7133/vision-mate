import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { RefreshSession } from './refresh-session.entity'
import { User } from '../users/user.entity'
import { Workspace } from '../workspaces/workspace.entity'
import { WorkspaceMember } from '../workspaces/workspace-member.entity'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { WorkspaceRoleGuard } from '../common/guards/workspace-role.guard'

@Module({
  imports: [TypeOrmModule.forFeature([User, Workspace, WorkspaceMember, RefreshSession])],
  controllers: [AuthController],
  providers: [AuthService, AccessTokenGuard, WorkspaceRoleGuard],
  exports: [AccessTokenGuard, WorkspaceRoleGuard],
})
export class AuthModule {}
