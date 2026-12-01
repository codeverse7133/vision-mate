import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Project } from '../projects/project.entity'
import { DiscoverySnapshot } from './discovery-snapshot.entity'
import { RunnerJobsService } from '../runners/runner-jobs.service'
import { AutomationJobType } from '../runners/automation-job.entity'
@Injectable()
export class DiscoveryService {
  constructor(@InjectRepository(Project) private readonly projects: Repository<Project>, @InjectRepository(DiscoverySnapshot) private readonly snapshots: Repository<DiscoverySnapshot>, private readonly jobs: RunnerJobsService) {}
  async start(workspaceId: string, projectId: string, userId: string, maxPages = 10) {
    const project = await this.projects.findOne({ where: { id: projectId, workspaceId } })
    if (!project) throw new NotFoundException('Project not found')
    const job = await this.jobs.enqueue({ workspaceId, projectId, type: AutomationJobType.DISCOVERY, createdByUserId: userId, payload: { baseUrl: project.baseUrl, maxPages: Math.min(Math.max(maxPages, 1), 30) } })
    return { jobId: job.id, status: job.status, message: 'Discovery queued. An online runner in this workspace will process it.' }
  }
  async list(workspaceId: string, projectId: string) {
    const project = await this.projects.findOne({ where: { id: projectId, workspaceId } })
    if (!project) throw new NotFoundException('Project not found')
    return this.snapshots.find({ where: { workspaceId, projectId }, order: { createdAt: 'DESC' }, take: 20 })
  }
}
