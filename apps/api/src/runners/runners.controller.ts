import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common'
import { IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'
import { AccessTokenGuard } from '../common/guards/access-token.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { Roles } from '../common/decorators/roles.decorator'
import { WorkspaceRole } from '../workspaces/workspace-member.entity'
import { WorkspaceRoleGuard } from '../common/guards/workspace-role.guard'
import type { AuthenticatedUser } from '../auth/auth.types'
import { CurrentRunner } from './current-runner.decorator'
import { RunnerTokenGuard } from './runner-token.guard'
import { RunnerJobsService } from './runner-jobs.service'
import type { Runner } from './runner.entity'
class RegisterRunnerDto {
  @IsString() @MinLength(2) @MaxLength(120) name!: string
  @IsOptional() @IsString() @MaxLength(80) platform?: string
}
class HeartbeatDto {
  @IsOptional() @IsString() activeJobId?: string
}
class CompleteJobDto {
  @IsObject() result!: Record<string, unknown>
}
class FailJobDto {
  @IsString() @MinLength(1) @MaxLength(4000) error!: string
}
@UseGuards(AccessTokenGuard, WorkspaceRoleGuard)
@Controller('runners')
export class RunnersController {
  constructor(private readonly jobs: RunnerJobsService) {}
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post('register')
  register(@CurrentUser() user: AuthenticatedUser, @Body() input: RegisterRunnerDto) {
    return this.jobs.register(user.workspaceId, input.name, input.platform)
  }
  @Get() list(@CurrentUser() user: AuthenticatedUser) {
    return this.jobs.list(user.workspaceId)
  }
  @Roles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Delete(':id')
  revoke(@CurrentUser() user: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.jobs.revoke(user.workspaceId, id)
  }
}
@UseGuards(RunnerTokenGuard)
@Controller('runner-agent')
export class RunnerAgentController {
  constructor(private readonly jobs: RunnerJobsService) {}
  @Post('heartbeat') heartbeat(@CurrentRunner() runner: Runner, @Body() input: HeartbeatDto) {
    return this.jobs.heartbeat(runner, input.activeJobId)
  }
  @Post('jobs/claim') claim(@CurrentRunner() runner: Runner) {
    return this.jobs.claim(runner)
  }
  @Post('jobs/:jobId/complete') complete(
    @CurrentRunner() runner: Runner,
    @Param('jobId', new ParseUUIDPipe()) id: string,
    @Body() input: CompleteJobDto,
  ) {
    return this.jobs.complete(runner, id, input.result ?? {})
  }
  @Post('jobs/:jobId/fail') fail(
    @CurrentRunner() runner: Runner,
    @Param('jobId', new ParseUUIDPipe()) id: string,
    @Body() input: FailJobDto,
  ) {
    return this.jobs.fail(runner, id, input.error)
  }
}

@UseGuards(AccessTokenGuard)
@Controller('automation-jobs')
export class AutomationJobsController {
  constructor(private readonly jobs: RunnerJobsService) {}
  @Get(':id') get(@CurrentUser() user: AuthenticatedUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.jobs.getJob(user.workspaceId, id)
  }
}
