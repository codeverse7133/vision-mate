'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiRequest } from '@/lib/api'
import type { ProjectSummary } from '@webpilot/shared'

type Environment = { id: string; name: string; type: string; baseUrl: string; secretCount: number }
type Runner = { id: string; name: string; status: string }

export default function ProjectOverviewPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const [project, setProject] = useState<ProjectSummary | null>(null)
  const [environments, setEnvironments] = useState<Environment[]>([])
  const [runners, setRunners] = useState<Runner[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([
      apiRequest<ProjectSummary>(`/projects/${projectId}`),
      apiRequest<Environment[]>(`/projects/${projectId}/environments`).catch(() => []),
      apiRequest<Runner[]>('/runners').catch(() => []),
    ]).then(([item, envs, runnerRows]) => {
      if (!alive) return
      setProject(item)
      setEnvironments(envs)
      setRunners(runnerRows)
    }).catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : 'Could not load project.') })
    return () => { alive = false }
  }, [projectId])

  return (
    <>
      <div className="page-heading compact-heading"><div><p className="eyebrow">PROJECT OVERVIEW</p><h2>Project health</h2><p className="page-subtitle">Configuration and readiness for this website.</p></div><Link className="button primary" href={`/projects/${projectId}/testing`}>Open testing workspace →</Link></div>
      {error && <div className="notice error" role="alert">{error}</div>}
      {project && <div className="project-overview-grid">
        <section className="section-card project-detail-card">
          <div className="section-heading"><div><h2>Website configuration</h2><p>Base project information</p></div><span className={`environment ${project.environment}`}>{project.environment}</span></div>
          <dl className="detail-list"><div><dt>Project name</dt><dd>{project.name}</dd></div><div><dt>Base URL</dt><dd><a href={project.baseUrl} target="_blank" rel="noreferrer">{project.baseUrl}</a></dd></div><div><dt>Description</dt><dd>{project.description || 'No description added.'}</dd></div><div><dt>Created</dt><dd>{new Date(project.createdAt).toLocaleString()}</dd></div></dl>
        </section>
        <section className="section-card readiness-card"><div className="section-heading"><div><h2>Testing readiness</h2><p>What is configured for this project</p></div></div>
          <div className="readiness-item"><span className="readiness-check">{environments.length ? '✓' : '1'}</span><div><b>{environments.length} environment{environments.length === 1 ? '' : 's'}</b><small>{environments.length ? 'Target URLs are configured.' : 'Add an environment before executing a plan.'}</small></div><Link href={`/projects/${projectId}/environments`}>Manage</Link></div>
          <div className="readiness-item"><span className="readiness-check">{runners.some((runner) => runner.status === 'online') ? '✓' : '2'}</span><div><b>{runners.filter((runner) => runner.status === 'online').length} online runner{runners.filter((runner) => runner.status === 'online').length === 1 ? '' : 's'}</b><small>{runners.some((runner) => runner.status === 'online') ? 'A runner can claim queued jobs.' : 'Connect a local Playwright runner.'}</small></div><Link href="/runners">Manage</Link></div>
          <div className="readiness-item"><span className="readiness-check">3</span><div><b>Discovery and test plans</b><small>Inspect the site and prepare an approved test plan.</small></div><Link href={`/projects/${projectId}/testing`}>Open</Link></div>
        </section>
      </div>}
    </>
  )
}
