'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '@/lib/api'
import type { ProjectSummary } from '@webpilot/shared'

type TestCase = {
  id: string
  name: string
  description: string | null
  steps: unknown[]
  status: string
  createdAt: string
}
type Execution = {
  id: string
  status: string
  summary: { result: { total?: number; passed?: number; failed?: number } } | null
  createdAt: string
  completedAt: string | null
}

function Pill({ status }: { status: string }) {
  return <span className={`status-pill ${status.toLowerCase()}`}>{status}</span>
}

export default function ProjectDataPage({ mode }: { mode: 'cases' | 'runs' | 'reports' }) {
  const [projects, setProjects] = useState<ProjectSummary[]>([])
  const [projectId, setProjectId] = useState('')
  const [cases, setCases] = useState<TestCase[]>([])
  const [executions, setExecutions] = useState<Execution[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    apiRequest<ProjectSummary[]>('/projects')
      .then((rows) => {
        if (!alive) return
        setProjects(rows)
        if (rows[0]) setProjectId(rows[0].id)
        else setLoading(false)
      })
      .catch((cause) => {
        if (alive) {
          setError(cause instanceof Error ? cause.message : 'Could not load projects.')
          setLoading(false)
        }
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!projectId) return
    let alive = true
    setLoading(true)
    setError('')
    const tasks =
      mode === 'cases'
        ? apiRequest<TestCase[]>(`/projects/${projectId}/test-cases`).then((rows) => {
            if (alive) setCases(rows)
          })
        : apiRequest<Execution[]>(`/projects/${projectId}/executions`).then((rows) => {
            if (alive) setExecutions(rows)
          })
    tasks
      .catch((cause) => {
        if (alive) setError(cause instanceof Error ? cause.message : 'Could not load project data.')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [projectId, mode])

  const totals = useMemo(() => {
    const passed = executions.reduce((sum, item) => sum + (item.summary?.result.passed ?? 0), 0)
    const failed = executions.reduce((sum, item) => sum + (item.summary?.result.failed ?? 0), 0)
    const total = passed + failed
    return { passed, failed, total, rate: total ? Math.round((passed / total) * 100) : null }
  }, [executions])

  const title = mode === 'cases' ? 'Test cases' : mode === 'runs' ? 'Test runs' : 'Reports'
  const project = projects.find((item) => item.id === projectId)

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">QUALITY / {title.toUpperCase()}</p>
          <h1>{title}</h1>
          <p className="page-subtitle">
            {mode === 'cases'
              ? 'Review reusable test definitions across your projects.'
              : mode === 'runs'
                ? 'Inspect browser execution history and collected evidence.'
                : 'A summary of completed executions, based on real runner results.'}
          </p>
        </div>
        {projectId && (
          <Link className="button primary" href={`/projects/${projectId}/testing`}>
            Open testing workspace →
          </Link>
        )}
      </div>

      <section className="section-card">
        <div className="toolbar">
          <label className="project-select-label">
            Project
            <select className="select-control" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
              <option value="">Select a project</option>
              {projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          {project && <span className={`environment ${project.environment}`}>{project.environment}</span>}
          {mode !== 'reports' && (
            <span className="toolbar-count">{mode === 'cases' ? cases.length : executions.length} records</span>
          )}
        </div>

        {!projects.length && !loading ? (
          <div className="empty-state">
            <span className="empty-icon">▰</span>
            <h3>No projects available</h3>
            <p>Create a project before managing test data.</p>
            <Link className="button primary" href="/projects/new">
              Add project
            </Link>
          </div>
        ) : null}
        {error && (
          <div className="notice error inline-notice" role="alert">
            {error}
          </div>
        )}
        {loading ? <div className="loading-state">Loading {title.toLowerCase()}…</div> : null}

        {!loading && mode === 'cases' && cases.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>TEST CASE</th>
                  <th>STEPS</th>
                  <th>STATUS</th>
                  <th>CREATED</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cases.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <b>{item.name}</b>
                      <small className="cell-subtitle">{item.description || 'No description'}</small>
                    </td>
                    <td>{item.steps?.length ?? 0} steps</td>
                    <td>
                      <Pill status={item.status} />
                    </td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link className="button secondary small" href={`/projects/${projectId}/testing`}>
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && mode === 'runs' && executions.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>EXECUTION</th>
                  <th>STATUS</th>
                  <th>RESULTS</th>
                  <th>STARTED</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {executions.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <b className="mono">{item.id.slice(0, 8)}</b>
                      <small className="cell-subtitle">Execution record</small>
                    </td>
                    <td>
                      <Pill status={item.status} />
                    </td>
                    <td>
                      {item.summary?.result.passed ?? 0} passed · {item.summary?.result.failed ?? 0} failed
                    </td>
                    <td>{new Date(item.createdAt).toLocaleString()}</td>
                    <td>
                      <Link className="button secondary small" href={`/projects/${projectId}/testing`}>
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && mode === 'reports' && projectId && (
          <div className="report-content">
            <div className="report-metrics">
              <article>
                <small>Executions</small>
                <b>{executions.length}</b>
              </article>
              <article>
                <small>Passed steps</small>
                <b>{totals.passed}</b>
              </article>
              <article>
                <small>Failed steps</small>
                <b>{totals.failed}</b>
              </article>
              <article>
                <small>Pass rate</small>
                <b>{totals.rate === null ? '—' : `${totals.rate}%`}</b>
              </article>
            </div>
            <div className="report-explainer">
              <h3>{project?.name ?? 'Project'} execution summary</h3>
              <p>
                Metrics are calculated from execution summaries returned by the API. Queued or running jobs are not
                counted in the pass-rate denominator.
              </p>
            </div>
            {executions.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>EXECUTION</th>
                      <th>STATUS</th>
                      <th>PASSED</th>
                      <th>FAILED</th>
                      <th>DATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {executions.map((item) => (
                      <tr key={item.id}>
                        <td className="mono">{item.id.slice(0, 8)}</td>
                        <td>
                          <Pill status={item.status} />
                        </td>
                        <td>{item.summary?.result.passed ?? 0}</td>
                        <td>{item.summary?.result.failed ?? 0}</td>
                        <td>{new Date(item.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state compact">
                <h3>No report data yet</h3>
                <p>Complete a browser execution to populate this report.</p>
              </div>
            )}
          </div>
        )}
        {!loading && mode === 'cases' && projectId && cases.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">☷</span>
            <h3>No test cases for this project</h3>
            <p>Use the project testing workspace to create or generate draft test cases.</p>
            <Link className="button primary" href={`/projects/${projectId}/testing`}>
              Open test builder
            </Link>
          </div>
        )}
        {!loading && mode === 'runs' && projectId && executions.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">▶</span>
            <h3>No executions recorded</h3>
            <p>Approve a test plan and run it on an online Playwright runner.</p>
            <Link className="button primary" href={`/projects/${projectId}/testing`}>
              Open testing workspace
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
