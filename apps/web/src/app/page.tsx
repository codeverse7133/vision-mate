import Dashboard from '@/components/dashboard'
import type { ProjectSummary } from '@webpilot/shared'

export const dynamic = 'force-dynamic'

async function getProjects(): Promise<ProjectSummary[]> {
  const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:4000/api/v1'
  try {
    const response = await fetch(`${baseUrl}/projects`, { cache: 'no-store' })
    if (!response.ok) return []
    return await response.json() as ProjectSummary[]
  } catch {
    return []
  }
}

export default async function HomePage() {
  const projects = await getProjects()
  return <Dashboard initialProjects={projects} />
}
