import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EnvironmentConfig } from './environment-config.entity'
import { EnvironmentsController } from './environments.controller'
import { EnvironmentsService } from './environments.service'
import { Project } from '../projects/project.entity'
import { AuthModule } from '../auth/auth.module'
import { User } from 'src/users/user.entity'
import { WorkspaceMember } from 'src/workspaces/workspace-member.entity'
import { AccessTokenGuard } from 'src/common/guards/access-token.guard'
import { WorkspaceRoleGuard } from 'src/common/guards/workspace-role.guard'
@Module({
  imports: [TypeOrmModule.forFeature([EnvironmentConfig, Project, User, WorkspaceMember]), AuthModule],
  controllers: [EnvironmentsController],
  providers: [EnvironmentsService, AccessTokenGuard, WorkspaceRoleGuard],
  exports: [EnvironmentsService],
})
export class EnvironmentsModule {}
