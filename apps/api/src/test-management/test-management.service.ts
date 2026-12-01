import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'
import { Project } from '../projects/project.entity'
import { TestCase, TestCaseStatus } from './test-case.entity'
import { TestPlan, TestPlanStatus } from './test-plan.entity'
import { DiscoverySnapshot } from '../discovery/discovery-snapshot.entity'

const stepProperties: Record<string, string[]> = {
  navigate: ['type', 'path'],
  click: ['type', 'selector'],
  fill: ['type', 'selector', 'value'],
  select: ['type', 'selector', 'value'],
  check: ['type', 'selector'],
  uncheck: ['type', 'selector'],
  expectVisible: ['type', 'selector'],
  expectText: ['type', 'selector', 'text'],
  expectUrl: ['type', 'pattern'],
  screenshot: ['type', 'name'],
}

type Step = { type: string; [key: string]: unknown }

interface TestConfig {
  steps: Step[]
}

/**
 * Nest's global ValidationPipe uses class-transformer with implicit conversion.
 * In the current DTO shape (steps: unknown[]), some transformed step values can
 * arrive as Arrays carrying the original object's enumerable properties.
 * Convert only that recognizable shape back to a plain object. Ordinary arrays
 * (including []) remain invalid and are never silently accepted.
 */
function normalizeStep(raw: unknown): unknown {
  if (!Array.isArray(raw) || !Object.prototype.hasOwnProperty.call(raw, 'type')) return raw

  const properties = Object.keys(raw).filter((key) => !/^(0|[1-9]\d*)$/.test(key))
  return Object.fromEntries(properties.map((key) => [key, (raw as unknown as Record<string, unknown>)[key]]))
}

function validateSteps(steps: unknown): Record<string, unknown>[] {
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 100)
    throw new BadRequestException('A test case must contain between 1 and 100 steps')
  return steps.map((raw, index) => {
    const normalized = normalizeStep(raw)
    if (!normalized || typeof normalized !== 'object' || Array.isArray(normalized))
      throw new BadRequestException(`Step ${index + 1} must be an object`)
    const step = normalized as Record<string, unknown>
    if (typeof step.type !== 'string' || !Object.prototype.hasOwnProperty.call(stepProperties, step.type))
      throw new BadRequestException(`Step ${index + 1} has an unsupported type`)
    if (Object.keys(step).some((key) => !stepProperties[step.type as string].includes(key)))
      throw new BadRequestException(`Step ${index + 1} contains unsupported properties for ${step.type}`)
    if (step.type === 'navigate') {
      if (
        typeof step.path !== 'string' ||
        step.path.length > 2048 ||
        !step.path.startsWith('/') ||
        step.path.startsWith('//') ||
        step.path.includes('\\')
      )
        throw new BadRequestException(`Step ${index + 1}: navigate.path must be a relative path starting with /`)
    }
    if (['click', 'fill', 'select', 'check', 'uncheck', 'expectVisible', 'expectText'].includes(step.type)) {
      if (typeof step.selector !== 'string' || !step.selector.trim() || step.selector.length > 500)
        throw new BadRequestException(`Step ${index + 1} requires a valid selector`)
    }
    if (['fill', 'select'].includes(step.type) && (typeof step.value !== 'string' || step.value.length > 5000))
      throw new BadRequestException(`Step ${index + 1} requires a string value`)
    if (step.type === 'expectText' && (typeof step.text !== 'string' || step.text.length > 2000))
      throw new BadRequestException(`Step ${index + 1} requires expected text`)
    if (step.type === 'expectUrl' && (typeof step.pattern !== 'string' || step.pattern.length > 500))
      throw new BadRequestException(`Step ${index + 1} requires a URL pattern`)
    if (
      step.type === 'screenshot' &&
      step.name !== undefined &&
      (typeof step.name !== 'string' || step.name.length > 100)
    )
      throw new BadRequestException(`Step ${index + 1} has an invalid screenshot name`)
    return step
  })
}
@Injectable()
export class TestManagementService {
  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    @InjectRepository(TestCase) private readonly cases: Repository<TestCase>,
    @InjectRepository(TestPlan) private readonly plans: Repository<TestPlan>,
    @InjectRepository(DiscoverySnapshot) private readonly snapshots: Repository<DiscoverySnapshot>,
  ) {}
  private async ensureProject(workspaceId: string, projectId: string) {
    const p = await this.projects.findOne({ where: { id: projectId, workspaceId } })
    if (!p) throw new NotFoundException('Project not found')
    return p
  }
  async listCases(workspaceId: string, projectId: string) {
    await this.ensureProject(workspaceId, projectId)
    return this.cases.find({ where: { workspaceId, projectId }, order: { createdAt: 'DESC' } })
  }
  async suggestCases(workspaceId: string, projectId: string, userId: string) {
    await this.ensureProject(workspaceId, projectId)
    const snapshot = await this.snapshots.findOne({ where: { workspaceId, projectId }, order: { createdAt: 'DESC' } })
    if (!snapshot) throw new NotFoundException('Run website discovery before generating test suggestions')
    const pages = Array.isArray(snapshot.data.pages)
      ? (snapshot.data.pages as Array<{
          url?: string
          title?: string
          forms?: Array<{ selector?: string }>
          buttons?: Array<{ selector?: string }>
        }>)
      : []
    if (!pages.length) throw new BadRequestException('The latest discovery snapshot contains no pages')
    const created: TestCase[] = []
    for (const page of pages.slice(0, 20)) {
      if (typeof page.url !== 'string') continue
      let target: URL
      try {
        target = new URL(page.url)
      } catch {
        continue
      }
      if (target.origin !== new URL(snapshot.baseUrl).origin) continue
      const path = `${target.pathname}${target.search}` || '/'
      const steps: Record<string, unknown>[] = [
        { type: 'navigate', path },
        { type: 'expectVisible', selector: 'body' },
      ]
      for (const form of (page.forms ?? []).slice(0, 3))
        if (form.selector) steps.push({ type: 'expectVisible', selector: form.selector })
      for (const button of (page.buttons ?? []).slice(0, 3))
        if (button.selector && button.selector !== 'button')
          steps.push({ type: 'expectVisible', selector: button.selector })
      steps.push({ type: 'screenshot', name: 'discovery-smoke' })
      const title = (page.title || 'Home').replace(/\s+/g, ' ').trim().slice(0, 75)
      const name = `Discovery smoke: ${title || 'Home'} — ${target.pathname}`.slice(0, 160)
      const existing = await this.cases.findOne({ where: { workspaceId, projectId, name } })
      if (existing) continue
      created.push(
        await this.cases.save(
          this.cases.create({
            workspaceId,
            projectId,
            createdByUserId: userId,
            name,
            description: `Generated from discovery snapshot ${snapshot.id}. Review selectors and behavior before approval.`,
            steps: validateSteps(steps),
            status: TestCaseStatus.DRAFT,
          }),
        ),
      )
    }
    return {
      createdCount: created.length,
      cases: created,
      message: 'Suggestions are drafts. Review and approve each case before adding it to a test plan.',
    }
  }
  async createCase(
    workspaceId: string,
    projectId: string,
    userId: string,
    input: { name: string; description?: string; steps: unknown },
  ) {
    try {
      await this.ensureProject(workspaceId, projectId)
      const name = input.name.trim()
      if (!name) throw new BadRequestException('Test case name cannot be empty')
      return this.cases.save(
        this.cases.create({
          workspaceId,
          projectId,
          createdByUserId: userId,
          name,
          description: input.description?.trim() || null,
          steps: validateSteps(input.steps),
          status: TestCaseStatus.DRAFT,
        }),
      )
    } catch (error) {
      console.error('Error creating test case:', error)
      throw new BadRequestException(`Failed to create test case: ${error}`)
    }
  }
  async updateCase(workspaceId: string, id: string, input: { name?: string; description?: string; steps?: unknown }) {
    const row = await this.cases.findOne({ where: { id, workspaceId } })
    if (!row) throw new NotFoundException('Test case not found')
    if (row.status !== TestCaseStatus.DRAFT) throw new BadRequestException('Only draft test cases can be edited')
    if (input.name !== undefined) {
      const name = input.name.trim()
      if (!name) throw new BadRequestException('Test case name cannot be empty')
      row.name = name
    }
    if (input.description !== undefined) row.description = input.description.trim() || null
    if (input.steps !== undefined) row.steps = validateSteps(input.steps)
    return this.cases.save(row)
  }
  async approveCase(workspaceId: string, id: string) {
    const row = await this.cases.findOne({ where: { id, workspaceId } })
    if (!row) throw new NotFoundException('Test case not found')
    if (row.status === TestCaseStatus.ARCHIVED) throw new BadRequestException('Archived test cases cannot be approved')
    row.status = TestCaseStatus.APPROVED
    return this.cases.save(row)
  }
  async removeCase(workspaceId: string, id: string) {
    const row = await this.cases.findOne({ where: { id, workspaceId } })
    if (!row) throw new NotFoundException('Test case not found')
    if (row.status === TestCaseStatus.APPROVED)
      throw new BadRequestException('Approved test cases cannot be deleted in this version')
    row.status = TestCaseStatus.ARCHIVED
    await this.cases.save(row)
    return { id, archived: true }
  }
  async listPlans(workspaceId: string, projectId: string) {
    await this.ensureProject(workspaceId, projectId)
    return this.plans.find({ where: { workspaceId, projectId }, order: { createdAt: 'DESC' } })
  }
  async createPlan(
    workspaceId: string,
    projectId: string,
    userId: string,
    input: { name: string; description?: string; testCaseIds: string[] },
  ) {
    await this.ensureProject(workspaceId, projectId)
    const name = input.name.trim()
    if (!name) throw new BadRequestException('Test plan name cannot be empty')
    const ids = [...new Set(input.testCaseIds ?? [])]
    if (!ids.length || ids.length > 100) throw new BadRequestException('Select between 1 and 100 test cases')
    const count = await this.cases.count({
      where: { workspaceId, projectId, id: In(ids), status: TestCaseStatus.APPROVED },
    })
    if (count !== ids.length)
      throw new BadRequestException('Every selected test case must be approved and belong to this project')
    return this.plans.save(
      this.plans.create({
        workspaceId,
        projectId,
        createdByUserId: userId,
        name,
        description: input.description?.trim() || null,
        testCaseIds: ids,
        status: TestPlanStatus.DRAFT,
        approvedByUserId: null,
        approvedAt: null,
      }),
    )
  }
  async submitPlan(workspaceId: string, id: string) {
    const plan = await this.plans.findOne({ where: { id, workspaceId } })
    if (!plan) throw new NotFoundException('Test plan not found')
    if (plan.status !== TestPlanStatus.DRAFT && plan.status !== TestPlanStatus.REJECTED)
      throw new BadRequestException('Only draft or rejected plans can be submitted')
    plan.status = TestPlanStatus.SUBMITTED
    return this.plans.save(plan)
  }
  async approvePlan(workspaceId: string, id: string, userId: string) {
    const plan = await this.plans.findOne({ where: { id, workspaceId } })
    if (!plan) throw new NotFoundException('Test plan not found')
    if (plan.status !== TestPlanStatus.SUBMITTED) throw new BadRequestException('Only submitted plans can be approved')
    const cases = await this.cases.find({
      where: { id: In(plan.testCaseIds), workspaceId, projectId: plan.projectId, status: TestCaseStatus.APPROVED },
    })
    if (cases.length !== plan.testCaseIds.length)
      throw new BadRequestException('Plan contains missing or unapproved test cases')
    plan.status = TestPlanStatus.APPROVED
    plan.approvedByUserId = userId
    plan.approvedAt = new Date()
    return this.plans.save(plan)
  }
  async rejectPlan(workspaceId: string, id: string) {
    const plan = await this.plans.findOne({ where: { id, workspaceId } })
    if (!plan) throw new NotFoundException('Test plan not found')
    if (plan.status !== TestPlanStatus.SUBMITTED) throw new BadRequestException('Only submitted plans can be rejected')
    plan.status = TestPlanStatus.REJECTED
    plan.approvedByUserId = null
    plan.approvedAt = null
    return this.plans.save(plan)
  }
  async getApprovedPlan(workspaceId: string, id: string) {
    const plan = await this.plans.findOne({ where: { id, workspaceId, status: TestPlanStatus.APPROVED } })
    if (!plan) throw new NotFoundException('Approved test plan not found')
    const cases = await this.cases.find({
      where: { id: In(plan.testCaseIds), workspaceId, projectId: plan.projectId, status: TestCaseStatus.APPROVED },
    })
    if (cases.length !== plan.testCaseIds.length)
      throw new BadRequestException('Test plan references unavailable test cases')
    return { plan, cases }
  }
}
