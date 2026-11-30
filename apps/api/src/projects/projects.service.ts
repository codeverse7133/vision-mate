import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { DataSource, Repository } from 'typeorm'
import { CreateProjectDto } from './dto/create-project.dto'
import { UpdateProjectDto } from './dto/update-project.dto'
import { Project } from './project.entity'
import { EnvironmentConfig } from '../environments/environment-config.entity'

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    private readonly dataSource: DataSource,
  ) {}
  findAll(workspaceId: string) {
    return this.projects.find({ where: { workspaceId }, order: { createdAt: 'DESC' } })
  }
  async findOne(workspaceId: string, id: string) {
    const project = await this.projects.findOne({ where: { id, workspaceId } })
    if (!project) throw new NotFoundException(`Project ${id} was not found`)
    return project
  }
  async create(workspaceId: string, input: CreateProjectDto) {
    return this.dataSource.transaction(async (manager) => {
      const project = await manager.save(
        Project,
        manager.create(Project, { ...input, workspaceId, description: input.description?.trim() || null }),
      )
      await manager.save(
        EnvironmentConfig,
        manager.create(EnvironmentConfig, {
          projectId: project.id,
          name: input.environment[0].toUpperCase() + input.environment.slice(1),
          type: input.environment,
          baseUrl: input.baseUrl,
          encryptedSecrets: null,
          secretKeys: [],
        }),
      )
      return project
    })
  }
  async update(workspaceId: string, id: string, input: UpdateProjectDto) {
    const project = await this.findOne(workspaceId, id)
    Object.assign(project, input)
    return this.projects.save(project)
  }
  async remove(workspaceId: string, id: string) {
    const project = await this.findOne(workspaceId, id)
    await this.projects.remove(project)
    return { id, deleted: true }
  }
}
