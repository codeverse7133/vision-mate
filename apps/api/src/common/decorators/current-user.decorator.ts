import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { AuthRequest } from '../../auth/auth.types'

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  return context.switchToHttp().getRequest<AuthRequest>().user
})
