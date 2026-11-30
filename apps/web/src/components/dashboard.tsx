'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { CreateProjectInput, ProjectEnvironment, ProjectSummary } from '@webpilot/shared'

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1'
const navigation = [
  ['Overview', '▦', '/'],
  ['Projects', '▰', '/projects'],
  ['Test cases', '☷', '/test-cases'],
  ['Test runs', '▶', '/test-runs'],
  ['Reports', '▥', '/reports'],
  ['Schedules', '◷', '/schedules'],
  ['Runners', '▤', '/runners'],
]

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const request = () =>
    fetch(`${apiBase}${path}`, {
      ...init,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  let response = await request()
  if (response.status === 401 && !['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'].includes(path)) {
    const refreshed = await fetch(`${apiBase}/auth/refresh`, { method: 'POST', credentials: 'include' })
    if (refreshed.ok) response = await request()
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message
    throw new Error(message ?? 'The API request failed.')
  }
  return response.json() as Promise<T>
}

export default function Dashboard({ initialProjects }: { initialProjects: ProjectSummary[] }) {
  const [projects, setProjects] = useState(initialProjects)
  const [active, setActive] = useState('Overview')
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [apiOnline, setApiOnline] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [account, setAccount] = useState<{ displayName: string; email: string } | null>(null)

  useEffect(() => {
    let mounted = true
    apiRequest<{ user: { displayName: string; email: string } }>('/auth/me')
      .then((result) => {
        if (mounted) {
          setAccount(result.user)
          setAuthenticated(true)
          return apiRequest<ProjectSummary[]>('/projects')
        }
        return [] as ProjectSummary[]
      })
      .then((rows) => {
        if (mounted) {
          setProjects(rows)
          setApiOnline(true)
        }
      })
      .catch((cause) => {
        if (mounted) {
          setApiOnline(true)
          if (cause instanceof Error && /Authentication|required|expired/i.test(cause.message))
            window.location.replace('/login')
          else setApiOnline(false)
        }
      })
    return () => {
      mounted = false
    }
  }, [])

  const filteredProjects = useMemo(
    () =>
      projects.filter((project) =>
        `${project.name} ${project.baseUrl} ${project.environment}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [projects, search],
  )

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const input: CreateProjectInput = {
      name: String(form.get('name') ?? '').trim(),
      baseUrl: String(form.get('baseUrl') ?? '').trim(),
      description: String(form.get('description') ?? '').trim(),
      environment: String(form.get('environment') ?? 'staging') as ProjectEnvironment,
    }
    setSaving(true)
    setError('')
    try {
      const created = await apiRequest<ProjectSummary>('/projects', { method: 'POST', body: JSON.stringify(input) })
      setProjects((current) => [created, ...current])
      formElement.reset()
      setShowCreate(false)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create project.')
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } finally {
      window.location.replace('/login')
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this project? This cannot be undone.')) return
    try {
      await apiRequest(`/projects/${id}`, { method: 'DELETE' })
      setProjects((current) => current.filter((project) => project.id !== id))
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : 'Could not delete project.')
    }
  }

  const stats = [
    { label: 'Projects', value: String(projects.length), hint: 'Websites in this workspace', icon: '▰', tone: 'mint' },
    { label: 'Test cases', value: '—', hint: 'Open a project testing workspace', icon: '☷', tone: 'violet' },
    { label: 'Test executions', value: '—', hint: 'Playwright runner jobs', icon: '▶', tone: 'blue' },
    { label: 'Pass rate', value: '—', hint: 'Available after real executions', icon: '✓', tone: 'orange' },
  ]

  if (!authenticated) return <div className="app-shell loading-shell">Checking your secure session…</div>

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          <span className="brand-mark">↗</span>webpilot
          <i />
        </a>
        <div className="workspace">
          <span className="workspace-avatar">W</span>
          <span>
            <b>My workspace</b>
            <small>Local development</small>
          </span>
          <span className="muted">⌄</span>
        </div>
        <p className="eyebrow">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(([label, icon, path]) =>
            label === 'Runners' ||
            label === 'Overview' ||
            label === 'Projects' ||
            label === 'Test cases' ||
            label === 'Test runs' ||
            label === 'Reports' ||
            label === 'Schedules' ? (
              <a key={label} className="side-nav-link" href={path}>
                <span className="nav-icon">{icon}</span>
                {label}
              </a>
            ) : (
              <button key={label} className={active === label ? 'active' : ''} onClick={() => setActive(label)}>
                <span className="nav-icon">{icon}</span>
                {label}
                {label === 'Projects' && <span className="count">{projects.length}</span>}
              </button>
            ),
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="runner-card">
            <b>✦　Built for your workflow</b>
            <p>
              Your browser. Your environment.
              <br />
              Run tests locally, stay in control.
            </p>
            <button onClick={() => window.location.assign('/runners')}>Set up local runner　→</button>
          </div>
          <button className="plain-link">▤　Documentation</button>
          <button className="plain-link">?　Help & feedback</button>
          <div className="profile">
            <span className="profile-avatar">WP</span>
            <span>
              <b>{account?.displayName ?? 'WebPilot user'}</b>
              <small>{account?.email ?? 'Authenticated session'}</small>
            </span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Workspace</span>
            <b>›</b>
            <strong>{active}</strong>
          </div>
          <div className="top-actions">
            <label className="search">
              <span>⌕</span>
              <input
                aria-label="Search projects"
                placeholder="Search projects..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <span className={`api-status ${apiOnline ? 'online' : 'offline'}`}>
              <i />
              {apiOnline ? 'API connected' : 'API offline'}
            </span>
            <button className="top-avatar" title="Sign out" onClick={() => void handleLogout()}>
              ↪
            </button>
          </div>
        </header>
        <div className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">WORKSPACE OVERVIEW</p>
              <h1>{active === 'Overview' ? 'Good to see you.' : active}</h1>
              <p className="subtitle">Manage your websites and prepare reliable browser tests.</p>
            </div>
            <button
              className="button primary"
              onClick={() => {
                setError('')
                setShowCreate(true)
              }}
            >
              ＋ Add project
            </button>
          </div>
          <section className="stat-grid">
            {stats.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <span className={`stat-icon ${stat.tone}`}>{stat.icon}</span>
                </div>
                <strong>{stat.value}</strong>
                <small>{stat.hint}</small>
              </article>
            ))}
          </section>
          <section className="section-card">
            <div className="section-heading">
              <div>
                <h2>Projects</h2>
                <p>Websites connected to your testing workspace</p>
              </div>
              <button className="button secondary" onClick={() => setShowCreate(true)}>
                ＋ New project
              </button>
            </div>
            {filteredProjects.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>PROJECT</th>
                      <th>BASE URL</th>
                      <th>ENVIRONMENT</th>
                      <th>ADDED</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProjects.map((project) => (
                      <tr key={project.id}>
                        <td>
                          <span className="project-avatar">{project.name.slice(0, 1).toUpperCase()}</span>
                          <span className="project-name">{project.name}</span>
                        </td>
                        <td>
                          <a href={project.baseUrl} target="_blank" rel="noreferrer">
                            {project.baseUrl}
                          </a>
                        </td>
                        <td>
                          <span className={`environment ${project.environment}`}>{project.environment}</span>
                        </td>
                        <td>{new Date(project.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="project-actions">
                            <a className="button secondary" href={`/projects/${project.id}/environments`}>
                              Environments
                            </a>
                            <a className="button secondary" href={`/projects/${project.id}/testing`}>
                              Testing
                            </a>
                            <button
                              className="icon-button"
                              aria-label={`Delete ${project.name}`}
                              onClick={() => void handleDelete(project.id)}
                            >
                              ···
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">▰</div>
                <h3>{search ? 'No matching projects' : 'No projects yet'}</h3>
                <p>
                  {search
                    ? 'Try another search term.'
                    : 'Add a website to start building your automated testing workspace.'}
                </p>
                {!search && (
                  <button className="button primary" onClick={() => setShowCreate(true)}>
                    ＋ Create your first project
                  </button>
                )}
              </div>
            )}
          </section>
          <section className="next-step">
            <div className="next-icon">✦</div>
            <div>
              <b>Testing workflow is ready</b>
              <p>
                Register a local runner, discover website pages, build deterministic test cases, approve a test plan,
                and execute it with Playwright.
              </p>
            </div>
            <a className="phase-tag" href="/runners">
              SET UP RUNNER →
            </a>
          </section>
          <footer>
            WebPilot · Independent Next.js + NestJS application{' '}
            <span>Figma-free · Local-first runner architecture</span>
          </footer>
        </div>
      </main>

      {showCreate && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowCreate(false)
          }}
        >
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">PROJECT SETUP</p>
                <h2 id="modal-title">Add a website</h2>
              </div>
              <button className="icon-button close" onClick={() => setShowCreate(false)} aria-label="Close dialog">
                ×
              </button>
            </div>
            <p className="modal-description">
              Connect a website by entering its base URL. Manage Development, Staging, and Production environments,
              including encrypted variables, after creating your project.
            </p>
            <form onSubmit={handleCreate}>
              <label>
                Project name
                <input name="name" placeholder="My website" minLength={2} maxLength={100} required />
              </label>
              <label>
                Base URL
                <input name="baseUrl" type="url" placeholder="https://example.com" maxLength={2048} required />
              </label>
              <label>
                Description <span className="optional">(optional)</span>
                <textarea
                  name="description"
                  placeholder="What should we test on this website?"
                  maxLength={500}
                  rows={3}
                />
              </label>
              <label>
                Environment
                <select name="environment" defaultValue="staging">
                  <option value="development">Development</option>
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </select>
              </label>
              {error && <p className="form-error">{error}</p>}
              <div className="modal-actions">
                <button type="button" className="button secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </button>
                <button type="submit" className="button primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Create project'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
