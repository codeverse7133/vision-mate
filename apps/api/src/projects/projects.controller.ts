import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { AuthenticatedUser } from '../auth/auth.types'
import { Roles } from '../common/decorators/roles.decorator'
import { WorkspaceRole } from '../workspaces/workspace-member.entity'
import { WorkspaceRoleGuard } from '../common/guards/workspace-role.guard'
import { CreateProjectDto } from './dto/create-project.dto'
import { UpdateProjectDto } from './dto/update-project.dto'
import { ProjectsService } from './projects.service'

@UseGuards(AccessTokenGuard, WorkspaceRoleGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}
  @Get() findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.projects.findAll(user.workspaceId)
  }
  @Get(':id') findOne(@CurrentUser() user: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.projects.findOne(user.workspaceId, id)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() input: CreateProjectDto) {
    return this.projects.create(user.workspaceId, input)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() input: UpdateProjectDto,
  ) {
    return this.projects.update(user.workspaceId, id, input)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Delete(':id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.projects.remove(user.workspaceId, id)
  }
}
