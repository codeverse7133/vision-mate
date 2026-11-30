import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { mkdir, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { Repository } from 'typeorm'
import { AutomationJob, AutomationJobStatus } from '../runners/automation-job.entity'
import { Project } from '../projects/project.entity'
import { EnvironmentConfig } from '../environments/environment-config.entity'
import { RunnerJobsService } from '../runners/runner-jobs.service'
import { AutomationJobType } from '../runners/automation-job.entity'
import { TestManagementService } from '../test-management/test-management.service'
import { TestExecution, TestExecutionStatus } from './test-execution.entity'
import { ExecutionEvidence } from './execution-evidence.entity'
import type { Runner } from '../runners/runner.entity'
@Injectable()
export class ExecutionsService {
  constructor(@InjectRepository(Project) private readonly projects: Repository<Project>, @InjectRepository(EnvironmentConfig) private readonly environments: Repository<EnvironmentConfig>, @InjectRepository(TestExecution) private readonly executions: Repository<TestExecution>, @InjectRepository(ExecutionEvidence) private readonly evidence: Repository<ExecutionEvidence>, @InjectRepository(AutomationJob) private readonly jobsRepo: Repository<AutomationJob>, private readonly tests: TestManagementService, private readonly jobs: RunnerJobsService) {}
  async start(workspaceId: string, planId: string, environmentId: string, userId: string) {
    const { plan, cases } = await this.tests.getApprovedPlan(workspaceId, planId)
    const project = await this.projects.findOne({ where: { id: plan.projectId, workspaceId } })
    if (!project) throw new NotFoundException('Project not found')
    const environment = await this.environments.createQueryBuilder('environment').addSelect('environment.encryptedSecrets').where('environment.id = :environmentId AND environment.project_id = :projectId', { environmentId, projectId: plan.projectId }).getOne()
    if (!environment) throw new NotFoundException('Environment not found')
    const execution = await this.executions.save(this.executions.create({ workspaceId, projectId: plan.projectId, testPlanId: plan.id, runnerJobId: null, status: TestExecutionStatus.QUEUED, summary: null, startedAt: null, completedAt: null }))
    const job = await this.jobs.enqueue({ workspaceId, projectId: plan.projectId, type: AutomationJobType.TEST_EXECUTION, createdByUserId: userId, payload: { executionId: execution.id, baseUrl: environment.baseUrl, environmentSecretsCiphertext: environment.encryptedSecrets, cases: cases.map(c => ({ id: c.id, name: c.name, steps: c.steps })) } })
    await this.executions.update({ id: execution.id }, { runnerJobId: job.id })
    return { executionId: execution.id, jobId: job.id, status: execution.status }
  }
  async list(workspaceId: string, projectId: string) { const project = await this.projects.findOne({ where: { id: projectId, workspaceId } }); if (!project) throw new NotFoundException('Project not found'); return this.executions.find({ where: { workspaceId, projectId }, order: { createdAt: 'DESC' }, take: 50 }) }
  async get(workspaceId: string, id: string) { const execution = await this.executions.findOne({ where: { id, workspaceId } }); if (!execution) throw new NotFoundException('Execution not found'); return execution }
  async uploadEvidence(runner: Runner, jobId: string, input: { executionId: string; filename: string; mimeType: string; contentBase64: string }) {
    const execution = await this.executions.findOne({ where: { id: input.executionId, workspaceId: runner.workspaceId } })
    const job = await this.jobsRepo.findOne({ where: { id: jobId, workspaceId: runner.workspaceId, runnerId: runner.id, status: AutomationJobStatus.LEASED } })
    if (!execution || !job || String(job.payload.executionId ?? '') !== execution.id || !job.leaseExpiresAt || job.leaseExpiresAt <= new Date()) throw new NotFoundException('Execution or active runner job not found')
    if (!['image/png', 'application/zip', 'text/plain'].includes(input.mimeType)) throw new BadRequestException('Unsupported evidence content type')
    if (input.contentBase64.length > 5_600_000) throw new BadRequestException('Evidence upload is too large')
    if (input.contentBase64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(input.contentBase64)) throw new BadRequestException('Evidence payload must be valid base64')
    const buffer = Buffer.from(input.contentBase64, 'base64')
    if (buffer.toString('base64') !== input.contentBase64) throw new BadRequestException('Evidence payload must be canonical base64')
    if (!buffer.length || buffer.length > 4 * 1024 * 1024) throw new BadRequestException('Evidence must be between 1 byte and 4 MB')
    if (input.mimeType === 'image/png' && buffer.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new BadRequestException('PNG evidence signature is invalid')
    if (input.mimeType === 'application/zip' && buffer.subarray(0, 2).toString('ascii') !== 'PK') throw new BadRequestException('ZIP evidence signature is invalid')
    const extension = input.mimeType === 'image/png' ? '.png' : input.mimeType === 'application/zip' ? '.zip' : '.txt'
    const filename = `${Date.now()}-${basename(input.filename).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100)}${basename(input.filename).toLowerCase().endsWith(extension) ? '' : extension}`
    const root = resolve(process.env.EVIDENCE_STORAGE_DIR ?? 'storage/evidence')
    const directory = join(root, execution.id)
    await mkdir(directory, { recursive: true })
    const storagePath = join(directory, filename)
    await writeFile(storagePath, buffer, { flag: 'wx' })
    const row = await this.evidence.save(this.evidence.create({ workspaceId: runner.workspaceId, executionId: execution.id, jobId, filename, mimeType: input.mimeType, storagePath, sizeBytes: buffer.length }))
    return { id: row.id, filename: row.filename, mimeType: row.mimeType, sizeBytes: row.sizeBytes }
  }
  async listEvidence(workspaceId: string, executionId: string) { await this.get(workspaceId, executionId); return this.evidence.find({ where: { workspaceId, executionId }, order: { createdAt: 'ASC' } }).then(rows => rows.map(({ storagePath, ...safe }) => safe)) }
  async getEvidence(workspaceId: string, executionId: string, evidenceId: string) { const row = await this.evidence.findOne({ where: { id: evidenceId, workspaceId, executionId } }); if (!row) throw new NotFoundException('Evidence not found'); return row }
}
