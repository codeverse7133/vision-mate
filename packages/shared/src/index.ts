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

export interface ApiError {
  statusCode: number
  message: string | string[]
  error: string
}
