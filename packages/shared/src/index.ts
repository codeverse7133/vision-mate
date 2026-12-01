export type ProjectEnvironment = 'development' | 'staging' | 'production'
export interface ProjectSummary {
  id: string
  name: string
  baseUrl: string
  description: string | null
  environment: ProjectEnvironment
  createdAt: string
  updatedAt: string
}
export interface CreateProjectInput {
  name: string
  baseUrl: string
  description?: string
  environment: ProjectEnvironment
}
export type WorkspaceRole = 'owner' | 'admin' | 'member' | 'viewer'
export type RunnerStatus = 'online' | 'offline' | 'revoked'
export type AutomationJobType = 'discovery' | 'test_execution'
export type AutomationJobStatus = 'queued' | 'leased' | 'succeeded' | 'failed' | 'cancelled'
export type TestCaseStatus = 'draft' | 'approved' | 'archived'
export type TestPlanStatus = 'draft' | 'submitted' | 'approved' | 'rejected'
export type TestExecutionStatus = 'queued' | 'running' | 'passed' | 'failed'
export type TestStep =
  | { type: 'navigate'; path: string }
  | { type: 'click' | 'expectVisible' | 'check' | 'uncheck'; selector: string }
  | { type: 'fill' | 'select'; selector: string; value: string }
  | { type: 'expectText'; selector: string; text: string }
  | { type: 'expectUrl'; pattern: string }
  | { type: 'screenshot'; name?: string }
export interface ApiError {
  statusCode: number
  message: string | string[]
  error: string
}
