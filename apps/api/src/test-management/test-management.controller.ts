import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common'
import { ArrayMaxSize, IsArray, IsOptional, IsString, IsUUID, MaxLength, MinLength } from 'class-validator'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { WorkspaceRoleGuard } from '../common/guards/workspace-role.guard'
import { Roles } from '../common/decorators/roles.decorator'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { AuthenticatedUser } from '../auth/auth.types'
import { WorkspaceRole } from '../workspaces/workspace-member.entity'
import { TestManagementService } from './test-management.service'
class CreateCaseDto {
  @IsString() @MinLength(2) @MaxLength(160) name!: string
  @IsOptional() @IsString() @MaxLength(1000) description?: string
  @IsArray() steps!: unknown[]
}
class UpdateCaseDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(160) name?: string
  @IsOptional() @IsString() @MaxLength(1000) description?: string
  @IsOptional() @IsArray() steps?: unknown[]
}
class CreatePlanDto {
  @IsString() @MinLength(2) @MaxLength(160) name!: string
  @IsOptional() @IsString() @MaxLength(1000) description?: string
  @IsArray() @ArrayMaxSize(100) @IsUUID(undefined, { each: true }) testCaseIds!: string[]
}
@UseGuards(AccessTokenGuard, WorkspaceRoleGuard)
@Controller()
export class TestManagementController {
  constructor(private readonly service: TestManagementService) {}
  @Get('projects/:projectId/test-cases') listCases(
    @CurrentUser() u: AuthenticatedUser,
    @Param('projectId', new ParseUUIDPipe()) p: string,
  ) {
    return this.service.listCases(u.workspaceId, p)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post('projects/:projectId/test-cases/suggest')
  suggestCases(@CurrentUser() u: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) p: string) {
    return this.service.suggestCases(u.workspaceId, p, u.id)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post('projects/:projectId/test-cases')
  createCase(
    @CurrentUser() u: AuthenticatedUser,
    @Param('projectId', new ParseUUIDPipe()) p: string,
    @Body() b: CreateCaseDto,
  ) {
    return this.service.createCase(u.workspaceId, p, u.id, b)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Patch('test-cases/:id')
  updateCase(
    @CurrentUser() u: AuthenticatedUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() b: UpdateCaseDto,
  ) {
    return this.service.updateCase(u.workspaceId, id, b)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Post('test-cases/:id/approve')
  approveCase(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.approveCase(u.workspaceId, id)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Delete('test-cases/:id')
  archiveCase(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.removeCase(u.workspaceId, id)
  }
  @Get('projects/:projectId/test-plans') listPlans(
    @CurrentUser() u: AuthenticatedUser,
    @Param('projectId', new ParseUUIDPipe()) p: string,
  ) {
    return this.service.listPlans(u.workspaceId, p)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post('projects/:projectId/test-plans')
  createPlan(
    @CurrentUser() u: AuthenticatedUser,
    @Param('projectId', new ParseUUIDPipe()) p: string,
    @Body() b: CreatePlanDto,
  ) {
    return this.service.createPlan(u.workspaceId, p, u.id, b)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post('test-plans/:id/submit')
  submit(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.submitPlan(u.workspaceId, id)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Post('test-plans/:id/approve')
  approve(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.approvePlan(u.workspaceId, id, u.id)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Post('test-plans/:id/reject')
  reject(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.rejectPlan(u.workspaceId, id)
  }
}
