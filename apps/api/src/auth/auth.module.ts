import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { RefreshSession } from './refresh-session.entity'
import { Workspace } from '../workspaces/workspace.entity'
import { AccessTokenGuard } from 'src/common/guards/access-token.guard'
import { WorkspaceRoleGuard } from 'src/common/guards/workspace-role.guard'
import { WorkspaceMember } from 'src/workspaces/workspace-member.entity'
import { User } from 'src/users/user.entity'

@Module({
  imports: [TypeOrmModule.forFeature([User, Workspace, WorkspaceMember, RefreshSession])],
  controllers: [AuthController],
  providers: [AuthService, AccessTokenGuard, WorkspaceRoleGuard],
  exports: [AccessTokenGuard, WorkspaceRoleGuard, AuthService],
})
export class AuthModule {}
