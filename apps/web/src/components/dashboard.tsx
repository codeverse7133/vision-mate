'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '@/lib/api'
import type { ProjectSummary } from '@webpilot/shared'

type TestCase = { id: string; name: string; status: string; steps: unknown[] }
type Execution = {
  id: string
  status: string
  summary: { result: { total?: number; passed?: number; failed?: number } } | null
  createdAt: string
  projectId?: string
}

function Status({ value }: { value: string }) {
  return <span className={`status-pill ${value.toLowerCase()}`}>{value}</span>
}

export default function Dashboard() {
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [cases, setCases] = useState<TestCase[]>([])
  const [executions, setExecutions] = useState<Execution[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const projectRows = await apiRequest<ProjectSummary[]>('/projects')
        const results = await Promise.all(
          projectRows.map(async (project) => {
            const [projectCases, projectExecutions] = await Promise.all([
              apiRequest<TestCase[]>(`/projects/${project.id}/test-cases`).catch(() => []),
              apiRequest<Execution[]>(`/projects/${project.id}/executions`).catch(() => []),
            ])
            return { projectCases, projectExecutions }
          }),
        )
        if (!alive) return
        setProjects(projectRows)
        setCases(results.flatMap((item) => item.projectCases))
        setExecutions(
          results
            .flatMap((item) => item.projectExecutions)
            .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)),
        )
      } catch (cause) {
        if (alive) setError(cause instanceof Error ? cause.message : 'Could not load workspace data.')
      } finally {
        if (alive) setLoading(false)
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [])

  console.log('Executions:', executions)
  const totals = useMemo(() => {
    const passed = executions.reduce((sum, item) => sum + (item.summary?.result?.passed ?? 0), 0)
    const failed = executions.reduce((sum, item) => sum + (item.summary?.result?.failed ?? 0), 0)
    const completed = passed + failed
    return { passed, failed, completed, rate: completed ? Math.round((passed / completed) * 100) : null }
  }, [executions])

  const stats = [
    { label: 'Projects', value: String(projects.length), note: 'Websites in this workspace', icon: '▰', tone: 'mint' },
    { label: 'Test cases', value: String(cases.length), note: 'Reusable test definitions', icon: '☷', tone: 'violet' },
    { label: 'Executions', value: String(executions.length), note: 'Recorded browser runs', icon: '▶', tone: 'blue' },
    {
      label: 'Pass rate',
      value: totals.rate === null ? '—' : `${totals.rate}%`,
      note: totals.completed ? `${totals.passed} passed · ${totals.failed} failed` : 'Available after the first run',
      icon: '✓',
      tone: 'orange',
    },
  ]

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE OVERVIEW</p>
          <h1>Good to see you.</h1>
          <p className="page-subtitle">A clear view of your websites, test coverage and browser activity.</p>
        </div>
        <Link className="button primary" href="/projects/new">
          ＋ Add project
        </Link>
      </div>

      {error && (
        <div className="notice error" role="alert">
          {error}
        </div>
      )}

      <section className="stat-grid" aria-label="Workspace metrics">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className="stat-top">
              <span>{stat.label}</span>
              <span className={`stat-icon ${stat.tone}`}>{stat.icon}</span>
            </div>
            <strong>{loading ? '…' : stat.value}</strong>
            <small>{stat.note}</small>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="section-card project-panel">
          <div className="section-heading">
            <div>
              <h2>Your projects</h2>
              <p>Websites connected to this workspace</p>
            </div>
            <Link className="text-link" href="/projects">
              View all <span>→</span>
            </Link>
          </div>
          {loading ? (
            <div className="loading-state">Loading projects…</div>
          ) : projects.length ? (
            <div className="project-list">
              {projects.slice(0, 5).map((project, index) => (
                <article className="project-list-item" key={project.id}>
                  <span className={`project-avatar tone-${index % 4}`}>{project.name.slice(0, 1).toUpperCase()}</span>
                  <div className="project-copy">
                    <Link href={`/projects/${project.id}`} className="project-title">
                      {project.name}
                    </Link>
                    <span>{project.baseUrl}</span>
                  </div>
                  <span className={`environment ${project.environment}`}>{project.environment}</span>
                  <Link className="row-arrow" href={`/projects/${project.id}`}>
                    →
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">▰</span>
              <h3>No projects yet</h3>
              <p>Add a website to start discovering pages and designing tests.</p>
              <Link className="button primary" href="/projects/new">
                Create your first project
              </Link>
            </div>
          )}
        </div>

        <div className="section-card activity-panel">
          <div className="section-heading">
            <div>
              <h2>Recent executions</h2>
              <p>Latest browser test activity</p>
            </div>
            <Link className="text-link" href="/test-runs">
              View all <span>→</span>
            </Link>
          </div>
          {loading ? (
            <div className="loading-state">Loading activity…</div>
          ) : executions.length ? (
            <div className="activity-list">
              {executions.slice(0, 5).map((item) => (
                <article className="activity-item" key={item.id}>
                  <span className={`activity-mark ${item.status}`}>
                    {item.status === 'passed' ? '✓' : item.status === 'failed' ? '!' : '◷'}
                  </span>
                  <div className="activity-copy">
                    <b>
                      {item.status === 'queued'
                        ? 'Execution queued'
                        : item.status === 'running'
                          ? 'Execution running'
                          : `Execution ${item.status}`}
                    </b>
                    <small>{new Date(item.createdAt).toLocaleString()}</small>
                  </div>
                  <Status value={item.status} />
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state compact">
              <span className="empty-icon">▶</span>
              <h3>No executions yet</h3>
              <p>Approved test plans will appear here after they are run.</p>
            </div>
          )}
        </div>
      </section>

      <section className="workflow-banner">
        <div className="workflow-symbol">✦</div>
        <div>
          <b>Your testing workflow</b>
          <p>
            Create a project, configure an environment, discover your website, approve a test plan and run it on your
            local Playwright runner.
          </p>
        </div>
        <Link href={projects.length ? `/projects/${projects[0].id}/testing` : '/projects/new'} className="text-link">
          {projects.length ? 'Open testing workspace' : 'Get started'} <span>→</span>
        </Link>
      </section>
    </>
  )
}
