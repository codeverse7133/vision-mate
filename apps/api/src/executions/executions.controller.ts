import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Res, UseGuards } from '@nestjs/common'
import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator'
import type { Response } from 'express'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { WorkspaceRoleGuard } from '../common/guards/workspace-role.guard'
import { Roles } from '../common/decorators/roles.decorator'
import { WorkspaceRole } from '../workspaces/workspace-member.entity'
import type { AuthenticatedUser } from '../auth/auth.types'
import { CurrentRunner } from '../runners/current-runner.decorator'
import { RunnerTokenGuard } from '../runners/runner-token.guard'
import type { Runner } from '../runners/runner.entity'
import { ExecutionsService } from './executions.service'
class StartExecutionDto { @IsUUID() environmentId!: string }
class EvidenceDto { @IsUUID() executionId!: string; @IsString() @MinLength(1) @MaxLength(160) filename!: string; @IsString() @MaxLength(100) mimeType!: string; @IsString() contentBase64!: string }
@UseGuards(AccessTokenGuard, WorkspaceRoleGuard)
@Controller()
export class ExecutionsController {
  constructor(private readonly service: ExecutionsService) {}
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post('test-plans/:planId/executions') start(@CurrentUser() u: AuthenticatedUser, @Param('planId', new ParseUUIDPipe()) id: string, @Body() b: StartExecutionDto) { return this.service.start(u.workspaceId, id, b.environmentId, u.id) }
  @Get('projects/:projectId/executions') list(@CurrentUser() u: AuthenticatedUser, @Param('projectId', new ParseUUIDPipe()) p: string) { return this.service.list(u.workspaceId, p) }
  @Get('executions/:id') get(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) { return this.service.get(u.workspaceId, id) }
  @Get('executions/:id/evidence') evidence(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) { return this.service.listEvidence(u.workspaceId, id) }
  @Get('executions/:id/evidence/:evidenceId') async download(@CurrentUser() u: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string, @Param('evidenceId', new ParseUUIDPipe()) evidenceId: string, @Res() response: Response) { const item = await this.service.getEvidence(u.workspaceId, id, evidenceId); return response.type(item.mimeType).sendFile(item.storagePath) }
}
@UseGuards(RunnerTokenGuard)
@Controller('runner-agent/jobs/:jobId/evidence')
export class RunnerEvidenceController {
  constructor(private readonly service: ExecutionsService) {}
  @Post() upload(@CurrentRunner() runner: Runner, @Param('jobId', new ParseUUIDPipe()) jobId: string, @Body() input: EvidenceDto) { return this.service.uploadEvidence(runner, jobId, input) }
}
