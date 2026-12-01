import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { createHash } from 'node:crypto'
import { IsNull, Repository } from 'typeorm'
import { Runner, RunnerStatus } from './runner.entity'
import type { RunnerRequest } from './runner.types'
@Injectable()
export class RunnerTokenGuard implements CanActivate {
  constructor(@InjectRepository(Runner) private readonly runners: Repository<Runner>) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<RunnerRequest>()
    const header = request.headers.authorization
    const token = typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7) : ''
    if (!token || token.length < 32) throw new UnauthorizedException('Runner token is required')
    const tokenHash = createHash('sha256').update(token).digest('hex')
    const runner = await this.runners.findOne({ where: { tokenHash, status: RunnerStatus.ONLINE, revokedAt: IsNull() }, select: { id: true, workspaceId: true, name: true, platform: true, status: true, lastSeenAt: true, revokedAt: true, createdAt: true, updatedAt: true, tokenHash: true } })
    if (!runner) throw new UnauthorizedException('Runner token is invalid or revoked')
    request.runner = runner
    return true
  }
}
