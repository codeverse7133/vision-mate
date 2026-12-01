import type { Request } from 'express'
import type { Runner } from './runner.entity'
export interface RunnerRequest extends Request { runner: Runner }
