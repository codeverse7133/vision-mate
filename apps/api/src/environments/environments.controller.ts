import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { AuthenticatedUser } from '../auth/auth.types'
import { Roles } from '../common/decorators/roles.decorator'
import { WorkspaceRole } from '../workspaces/workspace-member.entity'
import { WorkspaceRoleGuard } from '../common/guards/workspace-role.guard'
import { EnvironmentsService } from './environments.service'
import { CreateEnvironmentDto } from './dto/create-environment.dto'
import { UpdateEnvironmentDto } from './dto/update-environment.dto'
import { ImportEnvironmentDto } from './dto/import-environment.dto'

@UseGuards(AccessTokenGuard, WorkspaceRoleGuard)
@Controller('projects/:projectId/environments')
export class EnvironmentsController {
  constructor(private readonly environments: EnvironmentsService) {}
  @Get() list(@CurrentUser() user: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) projectId: string) { return this.environments.list(user.workspaceId, projectId) }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post() create(@CurrentUser() user: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) projectId: string, @Body() input: CreateEnvironmentDto) { return this.environments.create(user.workspaceId, projectId, input) }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post('import') importEnv(@CurrentUser() user: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) projectId: string, @Body() input: ImportEnvironmentDto) { return this.environments.importFromEnvFile(user.workspaceId, projectId, input) }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Patch(':id') update(@CurrentUser() user: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) projectId: string, @Param('id', new ParseUUIDPipe()) id: string, @Body() input: UpdateEnvironmentDto) { return this.environments.update(user.workspaceId, projectId, id, input) }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Delete(':id') remove(@CurrentUser() user: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) projectId: string, @Param('id', new ParseUUIDPipe()) id: string) { return this.environments.remove(user.workspaceId, projectId, id) }
}
