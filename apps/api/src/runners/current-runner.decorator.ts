import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import type { RunnerRequest } from './runner.types'
export const CurrentRunner = createParamDecorator((_data: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<RunnerRequest>().runner)
