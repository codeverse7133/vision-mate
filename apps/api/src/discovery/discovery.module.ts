import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthModule } from '../auth/auth.module'
import { RunnersModule } from '../runners/runners.module'
import { Project } from '../projects/project.entity'
import { DiscoverySnapshot } from './discovery-snapshot.entity'
import { DiscoveryController } from './discovery.controller'
import { DiscoveryService } from './discovery.service'
import { User } from 'src/users/user.entity'
import { WorkspaceMember } from 'src/workspaces/workspace-member.entity'
import { WorkspaceRoleGuard } from 'src/common/guards/workspace-role.guard'
import { AccessTokenGuard } from 'src/common/guards/access-token.guard'
@Module({
  imports: [TypeOrmModule.forFeature([Project, DiscoverySnapshot, User, WorkspaceMember]), AuthModule, RunnersModule],
  controllers: [DiscoveryController],
  providers: [DiscoveryService, AccessTokenGuard, WorkspaceRoleGuard],
})
export class DiscoveryModule {}
