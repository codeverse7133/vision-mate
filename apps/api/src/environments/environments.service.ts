import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { EnvironmentConfig } from './environment-config.entity'
import { CreateEnvironmentDto } from './dto/create-environment.dto'
import { UpdateEnvironmentDto } from './dto/update-environment.dto'
import { encryptSecrets } from './crypto.util'
import { parse as parseDotEnv } from 'dotenv'
import { ImportEnvironmentDto } from './dto/import-environment.dto'
import { Project } from '../projects/project.entity'

@Injectable()
export class EnvironmentsService {
  constructor(@InjectRepository(EnvironmentConfig) private readonly environments: Repository<EnvironmentConfig>, @InjectRepository(Project) private readonly projects: Repository<Project>) {}
  async list(workspaceId: string, projectId: string) { await this.ensureProject(workspaceId, projectId); return this.environments.find({ where: { projectId }, order: { createdAt: 'ASC' } }).then(rows => rows.map(row => this.safe(row))) }
  async create(workspaceId: string, projectId: string, input: CreateEnvironmentDto) {
    await this.ensureProject(workspaceId, projectId)
    const secrets = this.validateSecrets(input.secrets ?? {})
    const entity = this.environments.create({ projectId, name: input.name.trim(), type: input.type, baseUrl: input.baseUrl, encryptedSecrets: Object.keys(secrets).length ? encryptSecrets(secrets) : null, secretKeys: Object.keys(secrets) })
    return this.safe(await this.environments.save(entity))
  }
  async importFromEnvFile(workspaceId: string, projectId: string, input: ImportEnvironmentDto) {
    await this.ensureProject(workspaceId, projectId)
    const parsed = parseDotEnv(input.content)
    const secrets = this.validateSecrets(parsed)
    const entity = this.environments.create({ projectId, name: input.name.trim(), type: input.type, baseUrl: input.baseUrl, encryptedSecrets: Object.keys(secrets).length ? encryptSecrets(secrets) : null, secretKeys: Object.keys(secrets) })
    return this.safe(await this.environments.save(entity))
  }
  async update(workspaceId: string, projectId: string, id: string, input: UpdateEnvironmentDto) {
    await this.ensureProject(workspaceId, projectId)
    const entity = await this.environments.findOne({ where: { id, projectId } })
    if (!entity) throw new NotFoundException('Environment not found')
    if (input.name !== undefined) entity.name = input.name.trim()
    if (input.type !== undefined) entity.type = input.type
    if (input.baseUrl !== undefined) entity.baseUrl = input.baseUrl
    if (input.secrets != null) { const secrets = this.validateSecrets(input.secrets); entity.encryptedSecrets = Object.keys(secrets).length ? encryptSecrets(secrets) : null; entity.secretKeys = Object.keys(secrets) }
    return this.safe(await this.environments.save(entity))
  }
  async remove(workspaceId: string, projectId: string, id: string) { await this.ensureProject(workspaceId, projectId); const entity = await this.environments.findOne({ where: { id, projectId } }); if (!entity) throw new NotFoundException('Environment not found'); await this.environments.remove(entity); return { id, deleted: true } }
  private async ensureProject(workspaceId: string, projectId: string) { const project = await this.projects.findOne({ where: { id: projectId, workspaceId } }); if (!project) throw new NotFoundException('Project not found'); return project }
  private validateSecrets(input: Record<string, string>) { const entries = Object.entries(input); if (entries.length > 100) throw new BadRequestException('An environment can contain at most 100 secrets'); const result = Object.create(null) as Record<string, string>; for (const [key, value] of entries) { if (!/^[A-Za-z_][A-Za-z0-9_]{0,127}$/.test(key) || ['__proto__', 'prototype', 'constructor'].includes(key)) throw new BadRequestException(`Invalid environment variable name: ${key}`); if (typeof value !== 'string' || value.length > 10000) throw new BadRequestException(`Invalid value for ${key}`); result[key] = value } return result }
  private safe(row: EnvironmentConfig) { return { id: row.id, projectId: row.projectId, name: row.name, type: row.type, baseUrl: row.baseUrl, secretKeys: row.secretKeys, secretCount: row.secretKeys.length, createdAt: row.createdAt, updatedAt: row.updatedAt } }
}
