import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { ROLES_KEY } from '../decorators/roles.decorator'
import { AuthRequest } from '../../auth/auth.types'
import { WorkspaceRole } from '../../workspaces/workspace-member.entity'
@Injectable()
export class WorkspaceRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext) {
    const allowed = this.reflector.getAllAndOverride<WorkspaceRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!allowed?.length) return true
    const user = context.switchToHttp().getRequest<AuthRequest>().user
    if (!user || !allowed.includes(user.role))
      throw new ForbiddenException('Your workspace role cannot perform this action')
    return true
  }
}
