import { forwardRef, Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Project } from './project.entity'
import { EnvironmentConfig } from '../environments/environment-config.entity'
import { ProjectsController } from './projects.controller'
import { ProjectsService } from './projects.service'
import { AuthModule } from 'src/auth/auth.module'
import { User } from 'src/users/user.entity'
import { Workspace } from 'src/workspaces/workspace.entity'
import { WorkspaceMember } from 'src/workspaces/workspace-member.entity'
import { AccessTokenGuard } from 'src/common/guards/access-token.guard'
import { WorkspaceRoleGuard } from 'src/common/guards/workspace-role.guard'
@Module({
  imports: [TypeOrmModule.forFeature([Project, EnvironmentConfig, User, Workspace, WorkspaceMember]), AuthModule],
  controllers: [ProjectsController],
  providers: [ProjectsService, AccessTokenGuard, WorkspaceRoleGuard],
  exports: [ProjectsService],
})
export class ProjectsModule {}
