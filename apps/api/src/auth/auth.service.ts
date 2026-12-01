import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { compare, hash } from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { DataSource, Repository } from 'typeorm'
import { RefreshSession } from './refresh-session.entity'
import { createRefreshToken, hashToken, signAccessToken } from './token.util'
import { User } from '../users/user.entity'
import { Workspace } from '../workspaces/workspace.entity'
import { WorkspaceMember, WorkspaceRole } from '../workspaces/workspace-member.entity'

const ACCESS_TTL_SECONDS = 15 * 60
const REFRESH_TTL_DAYS = 30
@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Workspace) private readonly workspaces: Repository<Workspace>,
    @InjectRepository(WorkspaceMember) private readonly members: Repository<WorkspaceMember>,
    @InjectRepository(RefreshSession) private readonly sessions: Repository<RefreshSession>,
  ) {}

  async register(input: { email: string; password: string; displayName: string; workspaceName: string }) {
    const email = input.email.trim().toLowerCase()
    if (await this.users.exist({ where: { email } }))
      throw new ConflictException('An account with this email already exists')
    const passwordHash = await hash(input.password, 12)
    const userId = randomUUID()
    const workspaceId = randomUUID()
    await this.dataSource.transaction(async (manager) => {
      await manager.save(
        User,
        manager.create(User, {
          id: userId,
          email,
          passwordHash,
          displayName: input.displayName.trim(),
          isActive: true,
        }),
      )
      await manager.save(
        Workspace,
        manager.create(Workspace, { id: workspaceId, name: input.workspaceName.trim(), createdByUserId: userId }),
      )
      await manager.save(
        WorkspaceMember,
        manager.create(WorkspaceMember, { workspaceId, userId, role: WorkspaceRole.OWNER }),
      )
    })
    return this.issueSession(userId, workspaceId)
  }

  async login(emailInput: string, password: string) {
    const email = emailInput.trim().toLowerCase()
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne()
    if (!user || !user.isActive || !(await compare(password, user.passwordHash)))
      throw new UnauthorizedException('Invalid email or password')
    const membership = await this.members.findOne({ where: { userId: user.id }, order: { createdAt: 'ASC' } })
    if (!membership) throw new UnauthorizedException('No workspace is assigned to this account')
    return this.issueSession(user.id, membership.workspaceId)
  }

  async refresh(rawToken?: string) {
    if (!rawToken) throw new UnauthorizedException('Refresh session is missing')
    const current = await this.sessions.findOne({ where: { tokenHash: hashToken(rawToken) } })
    if (!current || current.revokedAt || current.expiresAt <= new Date())
      throw new UnauthorizedException('Refresh session is invalid or expired')
    const user = await this.users.findOne({ where: { id: current.userId, isActive: true } })
    const membership = user
      ? await this.members.findOne({ where: { userId: user.id }, order: { createdAt: 'ASC' } })
      : null
    if (!user || !membership) throw new UnauthorizedException('Account is unavailable')
    const nextToken = createRefreshToken()
    const next = this.sessions.create({
      userId: user.id,
      tokenHash: hashToken(nextToken),
      expiresAt: new Date(Date.now() + REFRESH_TTL_DAYS * 86400000),
      revokedAt: null,
      replacedBySessionId: null,
    })
    await this.dataSource.transaction(async (manager) => {
      const sessionRepo = manager.getRepository(RefreshSession)
      const locked = await sessionRepo.findOne({ where: { id: current.id }, lock: { mode: 'pessimistic_write' } })
      if (!locked || locked.revokedAt || locked.expiresAt <= new Date())
        throw new UnauthorizedException('Refresh session has already been used')
      locked.revokedAt = new Date()
      await sessionRepo.save(locked)
      const saved = await sessionRepo.save(next)
      locked.replacedBySessionId = saved.id
      await sessionRepo.save(locked)
    })
    return {
      accessToken: signAccessToken({
        sub: user.id,
        wid: membership.workspaceId,
        exp: Math.floor(Date.now() / 1000) + ACCESS_TTL_SECONDS,
      }),
      refreshToken: nextToken,
      user: this.safeUser(user, membership.workspaceId, membership.role),
    }
  }

  async logout(rawToken?: string) {
    if (rawToken)
      await this.sessions.update({ tokenHash: hashToken(rawToken), expiresAt: new Date() }, { revokedAt: new Date() })
    return { success: true }
  }

  async me(userId: string, workspaceId: string) {
    const user = await this.users.findOne({ where: { id: userId } })
    const membership = await this.members.findOne({ where: { userId, workspaceId } })
    if (!user || !membership) throw new UnauthorizedException()
    return this.safeUser(user, workspaceId, membership.role)
  }

  private async issueSession(userId: string, workspaceId: string) {
    const user = await this.users.findOneByOrFail({ id: userId })
    const membership = await this.members.findOneByOrFail({ userId, workspaceId })
    const refreshToken = createRefreshToken()
    await this.sessions.save(
      this.sessions.create({
        userId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TTL_DAYS * 86400000),
        revokedAt: null,
        replacedBySessionId: null,
      }),
    )
    return {
      accessToken: signAccessToken({
        sub: userId,
        wid: workspaceId,
        exp: Math.floor(Date.now() / 1000) + ACCESS_TTL_SECONDS,
      }),
      refreshToken,
      user: this.safeUser(user, workspaceId, membership.role),
    }
  }
  private safeUser(user: User, workspaceId: string, role: WorkspaceRole) {
    return { id: user.id, email: user.email, displayName: user.displayName, workspaceId, role }
  }
}
