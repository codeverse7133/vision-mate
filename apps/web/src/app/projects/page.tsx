'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '@/lib/api'
import type { ProjectSummary } from '@webpilot/shared'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [query, setQuery] = useState('')
  const [environment, setEnvironment] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    const params = new URLSearchParams(window.location.search)
    setQuery(params.get('search') ?? '')
    apiRequest<ProjectSummary[]>('/projects')
      .then((rows) => { if (alive) setProjects(rows) })
      .catch((cause) => { if (alive) setError(cause instanceof Error ? cause.message : 'Could not load projects.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  const filtered = useMemo(() => projects.filter((project) => {
    const matchesQuery = `${project.name} ${project.baseUrl} ${project.description ?? ''}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (environment === 'all' || project.environment === environment)
  }), [projects, query, environment])

  async function remove(id: string) {
    if (!window.confirm('Delete this project and its related testing data? This cannot be undone.')) return
    try {
      await apiRequest(`/projects/${id}`, { method: 'DELETE' })
      setProjects((current) => current.filter((project) => project.id !== id))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete project.')
    }
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE / PROJECTS</p><h1>Projects</h1><p className="page-subtitle">Manage the websites that WebPilot is authorized to inspect and test.</p></div>
        <Link className="button primary" href="/projects/new">＋ Add project</Link>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}
      <section className="section-card">
        <div className="toolbar">
          <label className="toolbar-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects…" /></label>
          <select className="select-control" value={environment} onChange={(event) => setEnvironment(event.target.value)} aria-label="Filter by environment">
            <option value="all">All environments</option><option value="development">Development</option><option value="staging">Staging</option><option value="production">Production</option>
          </select>
          <span className="toolbar-count">{filtered.length} project{filtered.length === 1 ? '' : 's'}</span>
        </div>
        {loading ? <div className="loading-state">Loading projects…</div> : filtered.length ? (
          <div className="table-wrap"><table className="data-table"><thead><tr><th>PROJECT</th><th>BASE URL</th><th>ENVIRONMENT</th><th>CREATED</th><th>ACTIONS</th></tr></thead><tbody>
            {filtered.map((project, index) => <tr key={project.id}>
              <td><Link className="table-project" href={`/projects/${project.id}`}><span className={`project-avatar tone-${index % 4}`}>{project.name.slice(0, 1).toUpperCase()}</span><span><b>{project.name}</b><small>{project.description || 'No description'}</small></span></Link></td>
              <td><a className="url-cell" href={project.baseUrl} target="_blank" rel="noreferrer">{project.baseUrl}</a></td>
              <td><span className={`environment ${project.environment}`}>{project.environment}</span></td>
              <td>{new Date(project.createdAt).toLocaleDateString()}</td>
              <td><div className="table-actions"><Link className="button secondary small" href={`/projects/${project.id}`}>Open</Link><button className="icon-button" onClick={() => void remove(project.id)} aria-label={`Delete ${project.name}`}>×</button></div></td>
            </tr>)}
          </tbody></table></div>
        ) : <div className="empty-state"><span className="empty-icon">▰</span><h3>{projects.length ? 'No matching projects' : 'No projects yet'}</h3><p>{projects.length ? 'Try another search or environment filter.' : 'Create your first project to get started.'}</p>{!projects.length && <Link className="button primary" href="/projects/new">Create project</Link>}</div>}
      </section>
    </>
  )
}
