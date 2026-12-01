import type { Request } from 'express'
import { User } from '../users/user.entity'
import { WorkspaceRole } from '../workspaces/workspace-member.entity'

export interface AuthenticatedUser {
  id: string
  email: string
  displayName: string
  workspaceId: string
  role: WorkspaceRole
}
export interface AuthRequest extends Request {
  user: AuthenticatedUser
  cookies: Record<string, string>
}
export type SafeUser = Pick<User, 'id' | 'email' | 'displayName' | 'createdAt'>
