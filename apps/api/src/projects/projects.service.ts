import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { CreateProjectDto } from './dto/create-project.dto'
import { UpdateProjectDto } from './dto/update-project.dto'
import { Project } from './project.entity'

@Injectable()
export class ProjectsService {
  constructor(@InjectRepository(Project) private readonly projects: Repository<Project>) {}

  findAll() {
    return this.projects.find({ order: { createdAt: 'DESC' } })
  }

  async findOne(id: string) {
    const project = await this.projects.findOne({ where: { id } })
    if (!project) throw new NotFoundException(`Project ${id} was not found`)
    return project
  }

  create(input: CreateProjectDto) {
    return this.projects.save(this.projects.create({ ...input, description: input.description?.trim() || null }))
  }

  async update(id: string, input: UpdateProjectDto) {
    const project = await this.findOne(id)
    Object.assign(project, input)
    return this.projects.save(project)
  }

  async remove(id: string) {
    const project = await this.findOne(id)
    await this.projects.remove(project)
    return { id, deleted: true }
  }
}
