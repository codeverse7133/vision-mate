import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common'
import { IsInt, IsOptional, Max, Min } from 'class-validator'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { WorkspaceRoleGuard } from '../common/guards/workspace-role.guard'
import { Roles } from '../common/decorators/roles.decorator'
import { WorkspaceRole } from '../workspaces/workspace-member.entity'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { AuthenticatedUser } from '../auth/auth.types'
import { DiscoveryService } from './discovery.service'
class StartDiscoveryDto { @IsOptional() @IsInt() @Min(1) @Max(30) maxPages?: number }
@UseGuards(AccessTokenGuard, WorkspaceRoleGuard)
@Controller('projects/:projectId/discovery')
export class DiscoveryController {
  constructor(private readonly discovery: DiscoveryService) {}
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post() start(@CurrentUser() user: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) projectId: string, @Body() input: StartDiscoveryDto) { return this.discovery.start(user.workspaceId, projectId, user.id, input.maxPages ?? 10) }
  @Get() list(@CurrentUser() user: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) projectId: string) { return this.discovery.list(user.workspaceId, projectId) }
}
