import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { createHash, randomBytes } from 'node:crypto'
import { DataSource, Repository } from 'typeorm'
import { Runner, RunnerStatus } from './runner.entity'
import { AutomationJob, AutomationJobStatus, AutomationJobType } from './automation-job.entity'
import { TestExecution, TestExecutionStatus } from '../executions/test-execution.entity'
import { DiscoverySnapshot } from '../discovery/discovery-snapshot.entity'

@Injectable()
export class RunnerJobsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Runner) private readonly runners: Repository<Runner>,
    @InjectRepository(AutomationJob) private readonly jobs: Repository<AutomationJob>,
  ) {}
  async register(workspaceId: string, name: string, platform?: string) {
    const token = randomBytes(48).toString('base64url')
    const runner = await this.runners.save(
      this.runners.create({
        workspaceId,
        name: name.trim(),
        platform: platform?.slice(0, 80) ?? null,
        tokenHash: createHash('sha256').update(token).digest('hex'),
        status: RunnerStatus.ONLINE,
        lastSeenAt: new Date(),
        revokedAt: null,
      }),
    )
    return { runner: this.safeRunner(runner), token }
  }
  list(workspaceId: string) {
    return this.runners
      .find({ where: { workspaceId }, order: { createdAt: 'DESC' } })
      .then((rows) => rows.map((row) => this.safeRunner(row)))
  }
  async revoke(workspaceId: string, id: string) {
    const runner = await this.runners.findOne({ where: { id, workspaceId } })
    if (!runner) throw new NotFoundException('Runner not found')
    runner.revokedAt = new Date()
    runner.status = RunnerStatus.REVOKED
    await this.runners.save(runner)
    return { id, revoked: true }
  }
  async enqueue(input: {
    workspaceId: string
    projectId: string
    type: AutomationJobType
    payload: Record<string, unknown>
    createdByUserId: string
    maxAttempts?: number
  }) {
    return this.jobs.save(
      this.jobs.create({
        workspaceId: input.workspaceId,
        projectId: input.projectId,
        runnerId: null,
        type: input.type,
        status: AutomationJobStatus.QUEUED,
        payload: input.payload,
        result: null,
        error: null,
        attempts: 0,
        maxAttempts: input.maxAttempts ?? 2,
        leaseExpiresAt: null,
        createdByUserId: input.createdByUserId,
        startedAt: null,
        completedAt: null,
      }),
    )
  }
  async heartbeat(runner: Runner, activeJobId?: string) {
    await this.runners.update({ id: runner.id }, { status: RunnerStatus.ONLINE, lastSeenAt: new Date() })
    if (activeJobId)
      await this.jobs.update(
        { id: activeJobId, runnerId: runner.id, status: AutomationJobStatus.LEASED },
        { leaseExpiresAt: new Date(Date.now() + 90_000) },
      )
    return { success: true, serverTime: new Date().toISOString() }
  }
  async claim(runner: Runner) {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(AutomationJob)
      const job = await repo
        .createQueryBuilder('job')
        .where('job.workspaceId = :workspaceId', { workspaceId: runner.workspaceId })
        .andWhere('(job.status = :queued OR (job.status = :leased AND job.leaseExpiresAt < NOW()))', {
          queued: AutomationJobStatus.QUEUED,
          leased: AutomationJobStatus.LEASED,
        })
        .orderBy('job.createdAt', 'ASC')
        .take(1)
        .setLock('pessimistic_write')
        .setOnLocked('skip_locked')
        .getOne()
      if (!job) return null
      if (job.status === AutomationJobStatus.LEASED && job.attempts >= job.maxAttempts) {
        job.status = AutomationJobStatus.FAILED
        job.completedAt = new Date()
        job.leaseExpiresAt = null
        job.runnerId = null
        job.error = 'Runner lease expired after the maximum number of attempts'
        await repo.save(job)
        if (job.type === AutomationJobType.TEST_EXECUTION) {
          const executionId = String(job.payload.executionId ?? '')
          if (executionId)
            await manager
              .getRepository(TestExecution)
              .update(
                { id: executionId, workspaceId: job.workspaceId },
                { status: TestExecutionStatus.FAILED, summary: { error: job.error }, completedAt: new Date() },
              )
        }
        return null
      }
      job.status = AutomationJobStatus.LEASED
      job.runnerId = runner.id
      job.attempts += 1
      job.leaseExpiresAt = new Date(Date.now() + 90_000)
      job.startedAt ??= new Date()
      await repo.save(job)
      if (job.type === AutomationJobType.TEST_EXECUTION) {
        const executionId = String(job.payload.executionId ?? '')
        if (executionId)
          await manager
            .getRepository(TestExecution)
            .update(
              { id: executionId, workspaceId: job.workspaceId },
              { status: TestExecutionStatus.RUNNING, startedAt: new Date() },
            )
      }
      return {
        id: job.id,
        type: job.type,
        payload: job.payload,
        attempts: job.attempts,
        leaseExpiresAt: job.leaseExpiresAt?.toISOString(),
      }
    })
  }
  async complete(runner: Runner, jobId: string, result: Record<string, unknown>) {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(AutomationJob)
      const job = await repo.findOne({
        where: { id: jobId, workspaceId: runner.workspaceId },
        lock: { mode: 'pessimistic_write' },
      })
      if (
        !job ||
        job.runnerId !== runner.id ||
        job.status !== AutomationJobStatus.LEASED ||
        !job.leaseExpiresAt ||
        job.leaseExpiresAt <= new Date()
      )
        throw new UnauthorizedException('Job lease is not owned by this runner or has expired')
      job.status = AutomationJobStatus.SUCCEEDED
      job.result = result
      job.error = null
      job.completedAt = new Date()
      job.leaseExpiresAt = null
      await repo.save(job)
      if (job.type === AutomationJobType.DISCOVERY) {
        const projectId = job.projectId
        if (projectId)
          await manager.getRepository(DiscoverySnapshot).save(
            manager.getRepository(DiscoverySnapshot).create({
              workspaceId: job.workspaceId,
              projectId,
              jobId: job.id,
              baseUrl: String(result.baseUrl ?? job.payload.baseUrl ?? ''),
              pageCount: Number(result.pageCount ?? 0),
              data: result,
            }),
          )
      }
      if (job.type === AutomationJobType.TEST_EXECUTION) {
        const executionId = String(job.payload.executionId ?? '')
        if (executionId)
          await manager.getRepository(TestExecution).update(
            { id: executionId, workspaceId: job.workspaceId },
            {
              status: result.status === 'passed' ? TestExecutionStatus.PASSED : TestExecutionStatus.FAILED,
              summary: { result: result },
              completedAt: new Date(),
            },
          )
      }
      return { success: true }
    })
  }
  async fail(runner: Runner, jobId: string, error: string) {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(AutomationJob)
      const job = await repo.findOne({
        where: { id: jobId, workspaceId: runner.workspaceId },
        lock: { mode: 'pessimistic_write' },
      })
      if (
        !job ||
        job.runnerId !== runner.id ||
        job.status !== AutomationJobStatus.LEASED ||
        !job.leaseExpiresAt ||
        job.leaseExpiresAt <= new Date()
      )
        throw new UnauthorizedException('Job lease is not owned by this runner or has expired')
      job.error = error.slice(0, 4000)
      job.leaseExpiresAt = null
      job.runnerId = null
      const terminal = job.attempts >= job.maxAttempts
      job.status = terminal ? AutomationJobStatus.FAILED : AutomationJobStatus.QUEUED
      if (terminal) job.completedAt = new Date()
      await repo.save(job)
      if (terminal && job.type === AutomationJobType.TEST_EXECUTION) {
        const executionId = String(job.payload.executionId ?? '')
        if (executionId)
          await manager
            .getRepository(TestExecution)
            .update(
              { id: executionId, workspaceId: job.workspaceId },
              { status: TestExecutionStatus.FAILED, summary: { error: job.error }, completedAt: new Date() },
            )
      }
      return { success: true, retrying: !terminal }
    })
  }
  async getJob(workspaceId: string, id: string) {
    const job = await this.jobs.findOne({ where: { id, workspaceId } })
    if (!job) throw new NotFoundException('Job not found')
    return {
      id: job.id,
      projectId: job.projectId,
      type: job.type,
      status: job.status,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      error: job.error,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    }
  }
  private safeRunner(runner: Runner) {
    const status = runner.revokedAt
      ? RunnerStatus.REVOKED
      : runner.lastSeenAt && Date.now() - runner.lastSeenAt.getTime() < 60_000
        ? RunnerStatus.ONLINE
        : RunnerStatus.OFFLINE
    return {
      id: runner.id,
      name: runner.name,
      platform: runner.platform,
      status,
      lastSeenAt: runner.lastSeenAt,
      createdAt: runner.createdAt,
    }
  }
}
