import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { AuthRequest } from '../../auth/auth.types'
import { verifyAccessToken } from '../../auth/token.util'
import { User } from '../../users/user.entity'
import { WorkspaceMember } from '../../workspaces/workspace-member.entity'

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(WorkspaceMember) private readonly members: Repository<WorkspaceMember>,
  ) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>()
    const header = request.headers['authorization']
    const bearer = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7) : undefined
    const token = request.cookies?.wp_access ?? bearer
    if (!token) throw new UnauthorizedException('Authentication required')
    const payload = verifyAccessToken(token)
    if (!payload || typeof payload.sub !== 'string') throw new UnauthorizedException('Session expired')
    const user = await this.users.findOne({ where: { id: payload.sub, isActive: true } })
    if (!user) throw new UnauthorizedException('User is unavailable')
    const membership = await this.members.findOne({ where: { userId: user.id, workspaceId: String(payload.wid) } })
    if (!membership) throw new UnauthorizedException('Workspace membership is unavailable')
    request.user = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      workspaceId: membership.workspaceId,
      role: membership.role,
    }
    return true
  }
}
