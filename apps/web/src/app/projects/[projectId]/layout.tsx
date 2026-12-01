'use client'

import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { apiRequest } from '@/lib/api'
import type { ProjectSummary } from '@webpilot/shared'

const tabs = [
  { label: 'Overview', suffix: '' },
  { label: 'Environments', suffix: '/environments' },
  { label: 'Testing', suffix: '/testing' },
]

export default function ProjectLayout({ children }: { children: ReactNode }) {
  const params = useParams<{ projectId: string }>()
  const pathname = usePathname()
  const projectId = params.projectId
  const [project, setProject] = useState<ProjectSummary | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    apiRequest<ProjectSummary>(`/projects/${projectId}`)
      .then((result) => { if (alive) setProject(result) })
      .catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : 'Could not load project.') })
    return () => { alive = false }
  }, [projectId])

  return (
    <div className="project-workspace">
      <div className="project-context">
        <div className="project-context-top">
          <Link href="/projects" className="back-link">← All projects</Link>
          <span className="project-context-meta">PROJECT WORKSPACE</span>
        </div>
        <div className="project-context-main">
          <div className="project-context-avatar">{project?.name?.slice(0, 1).toUpperCase() ?? 'P'}</div>
          <div className="project-context-copy">
            <h1>{project?.name ?? (error ? 'Project unavailable' : 'Loading project…')}</h1>
            <p>{project?.baseUrl ?? error}</p>
          </div>
          {project && <span className={`environment ${project.environment}`}>{project.environment}</span>}
        </div>
        <nav className="project-tabs" aria-label="Project navigation">
          {tabs.map((tab) => {
            const href = `/projects/${projectId}${tab.suffix}`
            const active = tab.suffix === '' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
            return <Link key={tab.label} href={href} className={active ? 'active' : ''}>{tab.label}</Link>
          })}
        </nav>
      </div>
      {children}
    </div>
  )
}
